package com.example.fooddelivery.dto;

import jakarta.validation.constraints.Size;

public class CancellationRejectionRequest {

    @Size(max = 1000, message = "Admin remark must be at most 1000 characters")
    private String adminRemark;

    public String getAdminRemark() {
        return adminRemark;
    }

    public void setAdminRemark(String adminRemark) {
        this.adminRemark = adminRemark;
    }
}
