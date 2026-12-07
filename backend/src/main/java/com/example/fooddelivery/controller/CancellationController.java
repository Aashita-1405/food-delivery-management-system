package com.example.fooddelivery.controller;

import com.example.fooddelivery.dto.CancellationApprovalRequest;
import com.example.fooddelivery.dto.CancellationRejectionRequest;
import com.example.fooddelivery.dto.CancellationRequestCreateRequest;
import com.example.fooddelivery.dto.CancellationRequestResponse;
import com.example.fooddelivery.service.CancellationService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cancellations")
@SecurityRequirement(name = "Bearer Authentication")
public class CancellationController {

    private final CancellationService cancellationService;

    public CancellationController(CancellationService cancellationService) {
        this.cancellationService = cancellationService;
    }

    @PostMapping("/{orderId}")
    public ResponseEntity<CancellationRequestResponse> requestCancellation(
            @PathVariable Long orderId,
            @Valid @RequestBody CancellationRequestCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(cancellationService.requestCancellation(orderId, request));
    }

    @GetMapping("/my-requests")
    public ResponseEntity<List<CancellationRequestResponse>> getMyRequests() {
        return ResponseEntity.ok(cancellationService.getMyRequests());
    }

    @GetMapping
    public ResponseEntity<List<CancellationRequestResponse>> getPendingRequests() {
        return ResponseEntity.ok(cancellationService.getPendingRequests());
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<CancellationRequestResponse> approve(
            @PathVariable Long id,
            @Valid @RequestBody CancellationApprovalRequest review) {
        return ResponseEntity.ok(cancellationService.approve(id, review));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<CancellationRequestResponse> reject(
            @PathVariable Long id,
            @Valid @RequestBody(required = false)
            CancellationRejectionRequest request) {
        String adminRemark = request == null ? null : request.getAdminRemark();
        return ResponseEntity.ok(cancellationService.reject(id, adminRemark));
    }
}
