package com.example.fooddelivery.service;

import com.example.fooddelivery.dto.CancellationApprovalRequest;
import com.example.fooddelivery.dto.CancellationRequestCreateRequest;
import com.example.fooddelivery.dto.CancellationRequestResponse;
import com.example.fooddelivery.entity.CancellationReason;
import com.example.fooddelivery.entity.CancellationRequest;
import com.example.fooddelivery.entity.CancellationStatus;
import com.example.fooddelivery.entity.FoodOrder;
import com.example.fooddelivery.repository.CancellationRequestRepository;
import com.example.fooddelivery.repository.OrderRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.Set;

@Service
public class CancellationService {

    private static final Set<String> CANCELLABLE_ORDER_STATUSES =
            Set.of("PLACED", "CONFIRMED", "PREPARING");

    private final CancellationRequestRepository cancellationRequestRepository;
    private final OrderRepository orderRepository;

    public CancellationService(
            CancellationRequestRepository cancellationRequestRepository,
            OrderRepository orderRepository) {
        this.cancellationRequestRepository = cancellationRequestRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional
    public CancellationRequestResponse requestCancellation(
            Long orderId,
            CancellationRequestCreateRequest request) {

        String customerEmail = currentUserEmail();
        FoodOrder order = orderRepository
                .findByIdAndUserEmailForUpdate(orderId, customerEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        ensureOrderCanBeCancelled(order);

        if (cancellationRequestRepository.existsByOrder_IdAndStatus(
                orderId, CancellationStatus.PENDING)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A pending cancellation request already exists for this order");
        }

        CancellationRequest cancellationRequest = new CancellationRequest();
        cancellationRequest.setOrder(order);
        cancellationRequest.setCustomer(order.getUser());
        cancellationRequest.setReason(request.getReason());
        cancellationRequest.setExplanation(request.getExplanation());
        cancellationRequest.setStatus(CancellationStatus.PENDING);
        cancellationRequest.setCancellationFee(BigDecimal.ZERO.setScale(2));

        return toResponse(cancellationRequestRepository.save(cancellationRequest));
    }

    @Transactional(readOnly = true)
    public List<CancellationRequestResponse> getMyRequests() {
        String customerEmail = currentUserEmail();
        return cancellationRequestRepository
                .findByCustomerEmailOrderByRequestedAtDesc(customerEmail)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CancellationRequestResponse> getPendingRequests() {
        return cancellationRequestRepository
                .findAllByStatusOrderByRequestedAtAsc(CancellationStatus.PENDING)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CancellationRequestResponse approve(
            Long requestId,
            CancellationApprovalRequest review) {

        CancellationRequest cancellationRequest = getPendingRequestForUpdate(requestId);
        FoodOrder order = orderRepository
                .findByIdForUpdate(cancellationRequest.getOrder().getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        ensureOrderCanBeCancelled(order);

        Integer feePercentage = review.getFeePercentage();
        if (feePercentage == null
                || (feePercentage != 0 && feePercentage != 5)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cancellation fee percentage must be 0 or 5");
        }

        if (feePercentage == 5
                && !isFivePercentFeeAllowed(cancellationRequest, order, review)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A 5% fee is allowed only for a changed-mind request during preparation "
                            + "or an Other reason documented as misleading");
        }

        Double orderTotal = order.getTotalAmount();
        if (orderTotal == null || !Double.isFinite(orderTotal) || orderTotal < 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Order total is unavailable for fee calculation");
        }

        BigDecimal cancellationFee = BigDecimal.valueOf(orderTotal)
                .multiply(BigDecimal.valueOf(feePercentage))
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        cancellationRequest.setStatus(CancellationStatus.APPROVED);
        cancellationRequest.setCancellationFee(cancellationFee);
        cancellationRequest.setAdminRemark(review.getAdminRemark());
        cancellationRequest.setReviewedAt(Instant.now());
        order.setStatus("CANCELLED");

        orderRepository.save(order);
        return toResponse(cancellationRequestRepository.save(cancellationRequest));
    }

    @Transactional
    public CancellationRequestResponse reject(
            Long requestId,
            String adminRemark) {

        CancellationRequest cancellationRequest = getPendingRequestForUpdate(requestId);
        cancellationRequest.setStatus(CancellationStatus.REJECTED);
        cancellationRequest.setAdminRemark(adminRemark);
        cancellationRequest.setReviewedAt(Instant.now());

        return toResponse(cancellationRequestRepository.save(cancellationRequest));
    }

    private CancellationRequest getPendingRequestForUpdate(Long requestId) {
        CancellationRequest cancellationRequest = cancellationRequestRepository
                .findByIdForUpdate(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Cancellation request not found"));

        if (cancellationRequest.getStatus() != CancellationStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cancellation request has already been reviewed");
        }

        return cancellationRequest;
    }

    private boolean isFivePercentFeeAllowed(
            CancellationRequest cancellationRequest,
            FoodOrder order,
            CancellationApprovalRequest review) {

        if (cancellationRequest.getReason() == CancellationReason.CHANGED_MY_MIND
                && "PREPARING".equals(order.getStatus())) {
            return true;
        }

        return cancellationRequest.getReason() == CancellationReason.OTHER
                && review.getAdminRemark() != null
                && !review.getAdminRemark().isBlank();
    }

    private void ensureOrderCanBeCancelled(FoodOrder order) {
        String orderStatus = order.getStatus();
        if (orderStatus == null || !CANCELLABLE_ORDER_STATUSES.contains(orderStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cancellation is not available for order status "
                            + orderStatus);
        }
    }

    private String currentUserEmail() {
        Authentication authentication = SecurityContextHolder
                .getContext()
                .getAuthentication();
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName() == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication is required");
        }
        return authentication.getName();
    }

    private CancellationRequestResponse toResponse(
            CancellationRequest cancellationRequest) {
        FoodOrder order = cancellationRequest.getOrder();
        return new CancellationRequestResponse(
                cancellationRequest.getId(),
                order.getId(),
                cancellationRequest.getCustomer().getName(),
                cancellationRequest.getCustomer().getEmail(),
                order.getTotalAmount(),
                order.getStatus(),
                cancellationRequest.getReason(),
                cancellationRequest.getExplanation(),
                cancellationRequest.getStatus(),
                cancellationRequest.getCancellationFee(),
                cancellationRequest.getAdminRemark(),
                cancellationRequest.getRequestedAt(),
                cancellationRequest.getReviewedAt());
    }
}
