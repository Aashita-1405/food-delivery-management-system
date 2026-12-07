package com.example.fooddelivery.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class CancellationApprovalRequest {

    @NotNull(message = "Cancellation fee percentage must be selected")
    @Min(value = 0, message = "Cancellation fee must be 0 or 5 percent")
    @Max(value = 5, message = "Cancellation fee must be 0 or 5 percent")
    private Integer feePercentage;

    @Size(max = 1000, message = "Admin remark must be at most 1000 characters")
    private String adminRemark;

    public Integer getFeePercentage() {
        return feePercentage;
    }

    public void setFeePercentage(Integer feePercentage) {
        this.feePercentage = feePercentage;
    }

    public String getAdminRemark() {
        return adminRemark;
    }

    public void setAdminRemark(String adminRemark) {
        this.adminRemark = adminRemark;
    }
}
