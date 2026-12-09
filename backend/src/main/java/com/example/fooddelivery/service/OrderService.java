
package com.example.fooddelivery.service;

import com.example.fooddelivery.dto.OrderRequest;
import com.example.fooddelivery.dto.OrderResponse;
import com.example.fooddelivery.entity.Food;
import com.example.fooddelivery.entity.FoodOrder;
import com.example.fooddelivery.entity.OrderItem;
import com.example.fooddelivery.entity.User;
import com.example.fooddelivery.exception.FoodNotFoundException;
import com.example.fooddelivery.repository.FoodRepository;
import com.example.fooddelivery.repository.OrderRepository;
import com.example.fooddelivery.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class OrderService {

        private final FoodRepository foodRepository;
        private final OrderRepository orderRepository;
        private final UserRepository userRepository;

        public OrderService(
                        FoodRepository foodRepository,
                        OrderRepository orderRepository,
                        UserRepository userRepository) {

                this.foodRepository = foodRepository;
                this.orderRepository = orderRepository;
                this.userRepository = userRepository;
        }

        // Get the currently authenticated user
        private User getCurrentUser() {

                String email = SecurityContextHolder
                                .getContext()
                                .getAuthentication()
                                .getName();

                return userRepository.findByEmail(email)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Authenticated user not found"));
        }

        // Place a new order with first-order discount
        @Transactional
        public OrderResponse placeOrder(OrderRequest request) {

                User user = getCurrentUser();

                // Check whether this customer has ordered before
                boolean hasPreviousOrder = orderRepository.existsByUserEmail(user.getEmail());

                FoodOrder order = new FoodOrder();

                order.setUser(user);
                order.setCustomerName(user.getName());
                order.setDeliveryAddress(request.getDeliveryAddress());
                order.setStatus("PLACED");

                BigDecimal subtotal = BigDecimal.ZERO;

                for (OrderRequest.OrderItemRequest itemRequest : request.getItems()) {

                        Food food = foodRepository
                                        .findById(itemRequest.getFoodId())
                                        .orElseThrow(() -> new FoodNotFoundException(
                                                        "Food not found with ID: "
                                                                        + itemRequest.getFoodId()));

                        if (!food.isAvailable()) {
                                throw new IllegalArgumentException(
                                                food.getName() + " is currently unavailable");
                        }

                        OrderItem item = new OrderItem();

                        item.setFood(food);
                        item.setQuantity(itemRequest.getQuantity());
                        item.setUnitPrice(food.getPrice());

                        order.addItem(item);

                        BigDecimal itemTotal = BigDecimal.valueOf(food.getPrice())
                                        .multiply(BigDecimal.valueOf(itemRequest.getQuantity()));

                        subtotal = subtotal.add(itemTotal);
                }

                // Round subtotal to two decimal places
                subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);

                // Calculate discount
                double discountPercentage = hasPreviousOrder ? 0.0 : 10.0;

                BigDecimal discountAmount;

                if (discountPercentage > 0) {
                        discountAmount = subtotal
                                        .multiply(BigDecimal.valueOf(10))
                                        .divide(BigDecimal.valueOf(100), 2,
                                                        RoundingMode.HALF_UP);
                } else {
                        discountAmount = BigDecimal.ZERO.setScale(2);
                }

                // Calculate final payable amount
                BigDecimal finalAmount = subtotal.subtract(discountAmount)
                                .setScale(2, RoundingMode.HALF_UP);

                // Store all amounts in the order
                order.setSubtotal(subtotal.doubleValue());
                order.setDiscountPercentage(discountPercentage);
                order.setDiscountAmount(discountAmount.doubleValue());
                order.setTotalAmount(finalAmount.doubleValue());

                FoodOrder savedOrder = orderRepository.save(order);

                return convertToResponse(savedOrder);
        }

        // CUSTOMER: View only their own orders
        @Transactional(readOnly = true)
        public List<OrderResponse> getMyOrders() {

                User user = getCurrentUser();

                return orderRepository.findByUserEmail(user.getEmail())
                                .stream()
                                .map(this::convertToResponse)
                                .toList();
        }

        // CUSTOMER: View one of their own orders
        @Transactional(readOnly = true)
        public OrderResponse getMyOrderById(Long id) {

                User user = getCurrentUser();

                FoodOrder order = orderRepository
                                .findByIdAndUserEmail(id, user.getEmail())
                                .orElseThrow(() -> new RuntimeException(
                                                "Order not found with ID: " + id));

                return convertToResponse(order);
        }

        // ADMIN: Retrieve all orders
        @Transactional(readOnly = true)
        public List<OrderResponse> getAllOrders() {

                return orderRepository.findAll()
                                .stream()
                                .map(this::convertToResponse)
                                .toList();
        }

        // ADMIN: Retrieve any order by ID
        @Transactional(readOnly = true)
        public OrderResponse getOrderById(Long id) {

                FoodOrder order = orderRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException(
                                                "Order not found with ID: " + id));

                return convertToResponse(order);
        }

        // ADMIN: Update order status
        @Transactional
        public OrderResponse updateOrderStatus(
                        Long orderId,
                        String newStatus) {

                // Lock the order while updating to avoid conflicting updates
                FoodOrder order = orderRepository.findByIdForUpdate(orderId)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Order not found with ID: " + orderId));

                String currentStatus = order.getStatus();

                String expectedNextStatus;

                switch (currentStatus) {
                        case "PLACED":
                                expectedNextStatus = "CONFIRMED";
                                break;

                        case "CONFIRMED":
                                expectedNextStatus = "PREPARING";
                                break;

                        case "PREPARING":
                                expectedNextStatus = "READY";
                                break;

                        case "READY":
                                expectedNextStatus = "DELIVERED";
                                break;

                        default:
                                throw new ResponseStatusException(
                                                HttpStatus.CONFLICT,
                                                "Order cannot be updated from status: " + currentStatus);
                }

                // Allow only the next valid status
                if (!expectedNextStatus.equals(newStatus)) {
                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "Invalid status transition. Next allowed status is: "
                                                        + expectedNextStatus);
                }

                order.setStatus(newStatus);

                return convertToResponse(order);
        }

        // Convert entity into response DTO
        private OrderResponse convertToResponse(FoodOrder order) {

                List<OrderResponse.OrderItemResponse> items = order.getItems().stream()
                                .map(item -> new OrderResponse.OrderItemResponse(
                                                item.getFood().getId(),
                                                item.getFood().getName(),
                                                item.getQuantity(),
                                                item.getUnitPrice(),
                                                item.getUnitPrice()
                                                                * item.getQuantity()))
                                .toList();

                double subtotal = order.getSubtotal() != null
                                ? order.getSubtotal()
                                : order.getTotalAmount();

                double discountPercentage = order.getDiscountPercentage() != null
                                ? order.getDiscountPercentage()
                                : 0.0;

                double discountAmount = order.getDiscountAmount() != null
                                ? order.getDiscountAmount()
                                : 0.0;

                String message = discountAmount > 0
                                ? "Congratulations! You received a 10% discount on your first order."
                                : "Welcome back! First-order discount is not applicable.";

                return new OrderResponse(
                                order.getId(),
                                message,
                                order.getCustomerName(),
                                order.getDeliveryAddress(),
                                subtotal,
                                discountPercentage,
                                discountAmount,
                                order.getTotalAmount(),
                                order.getStatus(),
                                items);
        }
}
