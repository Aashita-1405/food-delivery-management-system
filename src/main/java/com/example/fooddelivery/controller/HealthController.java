package com.example.fooddelivery.controller;

import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api")
@Tag(name = "Health Check", description = "Backend status APIs")
public class HealthController {

    @GetMapping("/health")
    @Operation(
        summary = "Check backend status",
        description = "Checks whether the Food Delivery backend is running"
    )
    public String checkHealth() {

        return "Food Delivery Backend is running!";
    }
}