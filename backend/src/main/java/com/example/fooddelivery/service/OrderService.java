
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

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    // Place a new order
    @Transactional
    public OrderResponse placeOrder(OrderRequest request) {

        User user = getCurrentUser();

        FoodOrder order = new FoodOrder();

        order.setUser(user);
        order.setCustomerName(user.getName());
        order.setDeliveryAddress(request.getDeliveryAddress());
        order.setStatus("PLACED");

        double totalAmount = 0.0;

        for (OrderRequest.OrderItemRequest itemRequest
                : request.getItems()) {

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

            totalAmount += food.getPrice()
                    * itemRequest.getQuantity();
        }

        order.setTotalAmount(totalAmount);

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

    // Convert entity into response DTO
    private OrderResponse convertToResponse(FoodOrder order) {

        List<OrderResponse.OrderItemResponse> items =
                order.getItems().stream()
                        .map(item ->
                                new OrderResponse.OrderItemResponse(
                                        item.getFood().getId(),
                                        item.getFood().getName(),
                                        item.getQuantity(),
                                        item.getUnitPrice(),
                                        item.getUnitPrice()
                                                * item.getQuantity()
                                ))
                        .toList();

        return new OrderResponse(
                order.getId(),
                order.getCustomerName(),
                order.getDeliveryAddress(),
                order.getTotalAmount(),
                order.getStatus(),
                items
        );
    }
}
