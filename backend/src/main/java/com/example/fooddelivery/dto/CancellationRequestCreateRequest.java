package com.example.fooddelivery.dto;

import com.example.fooddelivery.entity.CancellationReason;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class CancellationRequestCreateRequest {

    @NotNull(message = "Cancellation reason is required")
    private CancellationReason reason;

    @Size(max = 1000, message = "Explanation must be at most 1000 characters")
    private String explanation;

    public CancellationReason getReason() {
        return reason;
    }

    public void setReason(CancellationReason reason) {
        this.reason = reason;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }
}
