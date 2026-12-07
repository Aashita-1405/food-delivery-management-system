package com.example.fooddelivery.dto;

import com.example.fooddelivery.entity.CancellationReason;
import com.example.fooddelivery.entity.CancellationStatus;

import java.math.BigDecimal;
import java.time.Instant;

public class CancellationRequestResponse {

    private final Long id;
    private final Long orderId;
    private final String customerName;
    private final String customerEmail;
    private final Double orderAmount;
    private final String orderStatus;
    private final CancellationReason reason;
    private final String explanation;
    private final CancellationStatus status;
    private final BigDecimal cancellationFee;
    private final String adminRemark;
    private final Instant requestedAt;
    private final Instant reviewedAt;

    public CancellationRequestResponse(
            Long id,
            Long orderId,
            String customerName,
            String customerEmail,
            Double orderAmount,
            String orderStatus,
            CancellationReason reason,
            String explanation,
            CancellationStatus status,
            BigDecimal cancellationFee,
            String adminRemark,
            Instant requestedAt,
            Instant reviewedAt) {
        this.id = id;
        this.orderId = orderId;
        this.customerName = customerName;
        this.customerEmail = customerEmail;
        this.orderAmount = orderAmount;
        this.orderStatus = orderStatus;
        this.reason = reason;
        this.explanation = explanation;
        this.status = status;
        this.cancellationFee = cancellationFee;
        this.adminRemark = adminRemark;
        this.requestedAt = requestedAt;
        this.reviewedAt = reviewedAt;
    }

    public Long getId() {
        return id;
    }

    public Long getOrderId() {
        return orderId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public Double getOrderAmount() {
        return orderAmount;
    }

    public String getOrderStatus() {
        return orderStatus;
    }

    public CancellationReason getReason() {
        return reason;
    }

    public String getExplanation() {
        return explanation;
    }

    public CancellationStatus getStatus() {
        return status;
    }

    public BigDecimal getCancellationFee() {
        return cancellationFee;
    }

    public String getAdminRemark() {
        return adminRemark;
    }

    public Instant getRequestedAt() {
        return requestedAt;
    }

    public Instant getReviewedAt() {
        return reviewedAt;
    }
}
