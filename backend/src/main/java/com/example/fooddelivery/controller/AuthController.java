
package com.example.fooddelivery.controller;

import com.example.fooddelivery.dto.AuthResponse;
import com.example.fooddelivery.dto.RegisterRequest;
import com.example.fooddelivery.dto.LoginRequest;
import com.example.fooddelivery.dto.LoginResponse;
import com.example.fooddelivery.dto.RefreshTokenRequest;
import com.example.fooddelivery.dto.RefreshTokenResponse;

import com.example.fooddelivery.service.AuthService;
import com.example.fooddelivery.service.RefreshTokenService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final RefreshTokenService refreshTokenService;

    public AuthController(
            AuthService authService,
            RefreshTokenService refreshTokenService) {

        this.authService = authService;
        this.refreshTokenService = refreshTokenService;
    }

    // REGISTER API
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        AuthResponse response = authService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // LOGIN API
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        LoginResponse response = authService.login(request);

        return ResponseEntity.ok(response);
    }

    // REFRESH TOKEN API
    @PostMapping("/refresh")
    public ResponseEntity<RefreshTokenResponse> refresh(
            @Valid @RequestBody RefreshTokenRequest request) {

        RefreshTokenResponse response =
                refreshTokenService.refreshAccessToken(
                        request.getRefreshToken());

        return ResponseEntity.ok(response);
    }

    // LOGOUT API
    @SecurityRequirement(name = "Bearer Authentication")
    @PostMapping("/logout")
    public ResponseEntity<String> logout(
            @Valid @RequestBody RefreshTokenRequest request) {

        refreshTokenService.logout(request.getRefreshToken());

        return ResponseEntity.ok("Logout successful");
    }

}
