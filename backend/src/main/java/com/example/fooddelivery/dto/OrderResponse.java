
package com.example.fooddelivery.dto;

import java.util.List;

public class OrderResponse {

    private Long id;
    private String message;
    private String customerName;
    private String deliveryAddress;
    private Double subtotal;
    private Double discountPercentage;
    private Double discountAmount;
    private Double totalAmount;
    private String status;
    private List<OrderItemResponse> items;

    public OrderResponse(
            Long id,
            String message,
            String customerName,
            String deliveryAddress,
            Double subtotal,
            Double discountPercentage,
            Double discountAmount,
            Double totalAmount,
            String status,
            List<OrderItemResponse> items) {

        this.id = id;
        this.message = message;
        this.customerName = customerName;
        this.deliveryAddress = deliveryAddress;
        this.subtotal = subtotal;
        this.discountPercentage = discountPercentage;
        this.discountAmount = discountAmount;
        this.totalAmount = totalAmount;
        this.status = status;
        this.items = items;
    }

    public Long getId() {
        return id;
    }

    public String getMessage() {
        return message;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getDeliveryAddress() {
        return deliveryAddress;
    }

    public Double getSubtotal() {
        return subtotal;
    }

    public Double getDiscountPercentage() {
        return discountPercentage;
    }

    public Double getDiscountAmount() {
        return discountAmount;
    }

    public Double getTotalAmount() {
        return totalAmount;
    }

    public String getStatus() {
        return status;
    }

    public List<OrderItemResponse> getItems() {
        return items;
    }

    public static class OrderItemResponse {

        private Long foodId;
        private String foodName;
        private Integer quantity;
        private Double unitPrice;
        private Double subtotal;

        public OrderItemResponse(
                Long foodId,
                String foodName,
                Integer quantity,
                Double unitPrice,
                Double subtotal) {

            this.foodId = foodId;
            this.foodName = foodName;
            this.quantity = quantity;
            this.unitPrice = unitPrice;
            this.subtotal = subtotal;
        }

        public Long getFoodId() {
            return foodId;
        }

        public String getFoodName() {
            return foodName;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public Double getUnitPrice() {
            return unitPrice;
        }

        public Double getSubtotal() {
            return subtotal;
        }
    }
}
