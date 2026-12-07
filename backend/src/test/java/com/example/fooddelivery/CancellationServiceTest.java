package com.example.fooddelivery;

import com.example.fooddelivery.dto.CancellationApprovalRequest;
import com.example.fooddelivery.dto.CancellationRequestCreateRequest;
import com.example.fooddelivery.dto.CancellationRequestResponse;
import com.example.fooddelivery.entity.CancellationReason;
import com.example.fooddelivery.entity.CancellationRequest;
import com.example.fooddelivery.entity.CancellationStatus;
import com.example.fooddelivery.entity.FoodOrder;
import com.example.fooddelivery.entity.Role;
import com.example.fooddelivery.entity.User;
import com.example.fooddelivery.repository.CancellationRequestRepository;
import com.example.fooddelivery.repository.OrderRepository;
import com.example.fooddelivery.service.CancellationService;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CancellationServiceTest {

    private static final String CUSTOMER_EMAIL = "customer@example.com";

    @Mock
    private CancellationRequestRepository cancellationRequestRepository;

    @Mock
    private OrderRepository orderRepository;

    private CancellationService cancellationService;

    @BeforeEach
    void setUp() {
        cancellationService = new CancellationService(
                cancellationRequestRepository, orderRepository);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        CUSTOMER_EMAIL, "n/a", List.of()));
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void customerCanRequestCancellationForTheirPlacedOrder() {
        FoodOrder order = order(10L, "PLACED", 80.00);
        when(orderRepository.findByIdAndUserEmailForUpdate(
                10L, CUSTOMER_EMAIL)).thenReturn(Optional.of(order));
        when(cancellationRequestRepository.existsByOrder_IdAndStatus(
                10L, CancellationStatus.PENDING)).thenReturn(false);
        when(cancellationRequestRepository.save(any(CancellationRequest.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        CancellationRequestCreateRequest request = new CancellationRequestCreateRequest();
        request.setReason(CancellationReason.DUPLICATE_ORDER);

        CancellationRequestResponse response =
                cancellationService.requestCancellation(10L, request);

        assertEquals(CancellationStatus.PENDING, response.getStatus());
        assertEquals(BigDecimal.ZERO.setScale(2), response.getCancellationFee());
        verify(cancellationRequestRepository).save(any(CancellationRequest.class));
    }

    @Test
    void customerCannotRequestCancellationForAnotherCustomersOrder() {
        when(orderRepository.findByIdAndUserEmailForUpdate(
                10L, CUSTOMER_EMAIL)).thenReturn(Optional.empty());

        CancellationRequestCreateRequest request = new CancellationRequestCreateRequest();
        request.setReason(CancellationReason.ORDERED_BY_MISTAKE);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> cancellationService.requestCancellation(10L, request));

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
        verifyNoInteractions(cancellationRequestRepository);
    }

    @Test
    void preventsDuplicatePendingRequest() {
        FoodOrder order = order(10L, "PLACED", 80.00);
        when(orderRepository.findByIdAndUserEmailForUpdate(
                10L, CUSTOMER_EMAIL)).thenReturn(Optional.of(order));
        when(cancellationRequestRepository.existsByOrder_IdAndStatus(
                10L, CancellationStatus.PENDING)).thenReturn(true);

        CancellationRequestCreateRequest request = new CancellationRequestCreateRequest();
        request.setReason(CancellationReason.DUPLICATE_ORDER);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> cancellationService.requestCancellation(10L, request));

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        verify(cancellationRequestRepository, never())
                .save(any(CancellationRequest.class));
    }

    @Test
    void approvalWithFivePercentFeeUpdatesOrderAndRequestAtomically() {
        User customer = customer();
        FoodOrder order = spy(order(10L, "PREPARING", 100.00));
        doReturn(10L).when(order).getId();
        order.setUser(customer);
        CancellationRequest cancellationRequest =
                cancellationRequest(order, customer, CancellationReason.CHANGED_MY_MIND);
        when(cancellationRequestRepository.findByIdForUpdate(20L))
                .thenReturn(Optional.of(cancellationRequest));
        when(orderRepository.findByIdForUpdate(10L))
                .thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);
        when(cancellationRequestRepository.save(cancellationRequest))
                .thenReturn(cancellationRequest);

        CancellationApprovalRequest review = new CancellationApprovalRequest();
        review.setFeePercentage(5);

        CancellationRequestResponse response =
                cancellationService.approve(20L, review);

        assertEquals("CANCELLED", order.getStatus());
        assertEquals(CancellationStatus.APPROVED, response.getStatus());
        assertEquals(new BigDecimal("5.00"), response.getCancellationFee());
        verify(orderRepository).save(order);
        verify(cancellationRequestRepository).save(cancellationRequest);
    }

    @Test
    void fivePercentFeeIsRejectedForAReasonNotEligibleForTheFee() {
        User customer = customer();
        FoodOrder order = spy(order(10L, "PLACED", 100.00));
        doReturn(10L).when(order).getId();
        CancellationRequest cancellationRequest =
                cancellationRequest(order, customer, CancellationReason.DUPLICATE_ORDER);
        when(cancellationRequestRepository.findByIdForUpdate(20L))
                .thenReturn(Optional.of(cancellationRequest));
        when(orderRepository.findByIdForUpdate(10L))
                .thenReturn(Optional.of(order));

        CancellationApprovalRequest review = new CancellationApprovalRequest();
        review.setFeePercentage(5);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> cancellationService.approve(20L, review));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        assertEquals("PLACED", order.getStatus());
        assertEquals(CancellationStatus.PENDING, cancellationRequest.getStatus());
        verify(orderRepository, never()).save(any(FoodOrder.class));
        verify(cancellationRequestRepository, never())
                .save(any(CancellationRequest.class));
    }

    @Test
    void rejectionLeavesOrderStatusUnchanged() {
        User customer = customer();
        FoodOrder order = order(10L, "CONFIRMED", 100.00);
        CancellationRequest cancellationRequest =
                cancellationRequest(order, customer, CancellationReason.OTHER);
        when(cancellationRequestRepository.findByIdForUpdate(20L))
                .thenReturn(Optional.of(cancellationRequest));
        when(cancellationRequestRepository.save(cancellationRequest))
                .thenReturn(cancellationRequest);

        CancellationRequestResponse response =
                cancellationService.reject(20L, "Cancellation not justified");

        assertEquals("CONFIRMED", order.getStatus());
        assertEquals(CancellationStatus.REJECTED, response.getStatus());
        assertEquals("Cancellation not justified", response.getAdminRemark());
        verifyNoInteractions(orderRepository);
    }

    private FoodOrder order(Long id, String status, double amount) {
        FoodOrder order = new FoodOrder();
        order.setStatus(status);
        order.setTotalAmount(amount);
        order.setUser(customer());
        return order;
    }

    private User customer() {
        User user = new User();
        user.setName("Customer");
        user.setEmail(CUSTOMER_EMAIL);
        user.setRole(Role.CUSTOMER);
        return user;
    }

    private CancellationRequest cancellationRequest(
            FoodOrder order,
            User customer,
            CancellationReason reason) {
        CancellationRequest cancellationRequest = new CancellationRequest();
        cancellationRequest.setOrder(order);
        cancellationRequest.setCustomer(customer);
        cancellationRequest.setReason(reason);
        cancellationRequest.setStatus(CancellationStatus.PENDING);
        cancellationRequest.setCancellationFee(BigDecimal.ZERO.setScale(2));
        return cancellationRequest;
    }
}
