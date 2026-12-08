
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
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

        private final AuthService authService;
        private final RefreshTokenService refreshTokenService;

<<<<<<< HEAD
    @Value("${jwt.refresh-expiration}")
    private long refreshExpiration;

    @Value("${jwt.cookie-secure:false}")
    private boolean cookieSecure;

    public AuthController(
            AuthService authService,
            RefreshTokenService refreshTokenService) {
=======
        @Value("${jwt.refresh-expiration}")
        private long refreshExpiration;
>>>>>>> 83f084b (Add frontend and update food delivery system)

        @Value("${jwt.cookie-secure:false}")
        private boolean cookieSecure;

<<<<<<< HEAD
    // Create refresh token cookie
    private ResponseCookie createRefreshCookie(String token) {

        return ResponseCookie.from("refreshToken", token)
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/api/auth")
                .sameSite("Lax")
                .maxAge(refreshExpiration / 1000)
                .build();
    }

    // Delete refresh token cookie
    private ResponseCookie deleteRefreshCookie() {

        return ResponseCookie.from("refreshToken", "")
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/api/auth")
                .sameSite("Lax")
                .maxAge(0)
                .build();
    }

    // REGISTER API
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request) {
=======
        public AuthController(
                        AuthService authService,
                        RefreshTokenService refreshTokenService) {
>>>>>>> 83f084b (Add frontend and update food delivery system)

                this.authService = authService;
                this.refreshTokenService = refreshTokenService;
        }

<<<<<<< HEAD
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response);
    }
=======
        // Create refresh token cookie
        private ResponseCookie createRefreshCookie(String token) {
>>>>>>> 83f084b (Add frontend and update food delivery system)

                return ResponseCookie.from("refreshToken", token)
                                .httpOnly(true)
                                .secure(cookieSecure)
                                .path("/api/auth")
                                .sameSite("Lax")
                                .maxAge(refreshExpiration / 1000)
                                .build();
        }

        // Delete refresh token cookie
        private ResponseCookie deleteRefreshCookie() {

<<<<<<< HEAD
        ResponseCookie cookie =
                createRefreshCookie(response.getRefreshToken());

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(response);
    }

    // REFRESH TOKEN API
    @PostMapping("/refresh")
    public ResponseEntity<RefreshTokenResponse> refresh(
            @CookieValue(
                    name = "refreshToken",
                    required = false) String refreshToken) {

        if (refreshToken == null || refreshToken.isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        RefreshTokenResponse response =
                refreshTokenService.refreshAccessToken(refreshToken);

        ResponseCookie cookie =
                createRefreshCookie(response.getRefreshToken());

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(response);
    }

    // LOGOUT API
    @SecurityRequirement(name = "Bearer Authentication")
    @PostMapping("/logout")
    public ResponseEntity<String> logout(
            @CookieValue(
                    name = "refreshToken",
                    required = false) String refreshToken) {

        try {
            if (refreshToken != null && !refreshToken.isBlank()) {
                refreshTokenService.logout(refreshToken);
            }

            return ResponseEntity.ok()
                    .header(
                            HttpHeaders.SET_COOKIE,
                            deleteRefreshCookie().toString())
                    .body("Logout successful");

        } catch (IllegalArgumentException ex) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .header(
                            HttpHeaders.SET_COOKIE,
                            deleteRefreshCookie().toString())
                    .body("Invalid refresh token");
        }
    }
=======
                return ResponseCookie.from("refreshToken", "")
                                .httpOnly(true)
                                .secure(cookieSecure)
                                .path("/api/auth")
                                .sameSite("Lax")
                                .maxAge(0)
                                .build();
        }

        // REGISTER API
        @PostMapping("/register")
        public ResponseEntity<AuthResponse> register(
                        @Valid @RequestBody RegisterRequest request) {

                AuthResponse response = authService.register(request);

                return ResponseEntity.status(HttpStatus.CREATED)
                                .body(response);
        }

        // LOGIN API
        @PostMapping("/login")
        public ResponseEntity<LoginResponse> login(
                        @Valid @RequestBody LoginRequest request) {

                LoginResponse response = authService.login(request);

                ResponseCookie cookie = createRefreshCookie(response.getRefreshToken());

                return ResponseEntity.ok()
                                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                                .body(response);
        }

        // REFRESH TOKEN API
        @PostMapping("/refresh")
        public ResponseEntity<RefreshTokenResponse> refresh(
                        @CookieValue(name = "refreshToken", required = false) String refreshToken) {

                if (refreshToken == null || refreshToken.isBlank()) {
                        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                                        .build();
                }

                RefreshTokenResponse response = refreshTokenService.refreshAccessToken(refreshToken);

                ResponseCookie cookie = createRefreshCookie(response.getRefreshToken());

                return ResponseEntity.ok()
                                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                                .body(response);
        }

        
        // LOGOUT API
        @SecurityRequirement(name = "Bearer Authentication")
        @PostMapping("/logout")
        public ResponseEntity<String> logout(
                        Authentication authentication,
                        @CookieValue(name = "refreshToken", required = false) String refreshToken) {

                // Invalidate all existing access tokens
                authService.logout(authentication.getName());

                // Revoke refresh token
                if (refreshToken != null && !refreshToken.isBlank()) {
                        refreshTokenService.logout(refreshToken);
                }

                return ResponseEntity.ok()
                                .header(
                                                HttpHeaders.SET_COOKIE,
                                                deleteRefreshCookie().toString())
                                .body("Logout successful");
        }
>>>>>>> 83f084b (Add frontend and update food delivery system)
}
