
package com.example.fooddelivery.service;

import com.example.fooddelivery.dto.RefreshTokenResponse;
import com.example.fooddelivery.entity.RefreshToken;
import com.example.fooddelivery.entity.User;
import com.example.fooddelivery.repository.RefreshTokenRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;

@Service
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtService jwtService;

    @Value("${jwt.refresh-expiration}")
    private long refreshExpiration;

    @Value("${jwt.expiration}")
    private long accessExpiration;

    private final SecureRandom secureRandom = new SecureRandom();

    public RefreshTokenService(
            RefreshTokenRepository refreshTokenRepository,
            JwtService jwtService) {

        this.refreshTokenRepository = refreshTokenRepository;
        this.jwtService = jwtService;
    }

    // Generate a secure random refresh token
    private String generateRawToken() {

        byte[] randomBytes = new byte[64];
        secureRandom.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }

    // Hash refresh token using SHA-256
    private String hashToken(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {
            throw new IllegalArgumentException(
                    "Refresh token is missing");
        }

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    rawToken.getBytes(StandardCharsets.UTF_8));

            return Base64.getEncoder()
                    .encodeToString(hash);

        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(
                    "SHA-256 algorithm unavailable", ex);
        }
    }

    // Create and save refresh token
    @Transactional
    public String createRefreshToken(User user) {

        String rawToken = generateRawToken();

        RefreshToken refreshToken = new RefreshToken();

        // Store only the SHA-256 hash in the database
        refreshToken.setTokenHash(hashToken(rawToken));

        refreshToken.setUser(user);

        refreshToken.setExpiryDate(
                Instant.now().plusMillis(refreshExpiration));

        refreshToken.setRevoked(false);

        refreshTokenRepository.save(refreshToken);

        // Return raw token for the HTTP-only cookie
        return rawToken;
    }

    // Validate refresh token
    @Transactional(readOnly = true)
    public RefreshToken validateRefreshToken(String rawToken) {

        RefreshToken refreshToken = refreshTokenRepository
                .findByTokenHash(hashToken(rawToken))
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid refresh token"));

        if (refreshToken.isRevoked()) {
            throw new IllegalArgumentException(
                    "Refresh token has been revoked");
        }

        if (!refreshToken.getExpiryDate().isAfter(Instant.now())) {
            throw new IllegalArgumentException(
                    "Refresh token has expired");
        }

        return refreshToken;
    }

    // Rotate refresh token and generate new access token
    @Transactional
    public RefreshTokenResponse refreshAccessToken(String rawToken) {

        RefreshToken oldToken = validateRefreshToken(rawToken);

        User user = oldToken.getUser();

        // Revoke old refresh token
        oldToken.setRevoked(true);
        refreshTokenRepository.save(oldToken);

        // Generate new access token
        String newAccessToken = jwtService.generateToken(
                user.getEmail(),
                user.getRole().name()
        );

        // Generate and save new refresh token
        String newRefreshToken = createRefreshToken(user);

        return new RefreshTokenResponse(
                newAccessToken,
                newRefreshToken,
                "Bearer",
                Math.toIntExact(accessExpiration / 1000)
        );
    }

    // Revoke a refresh token
    @Transactional
    public void revokeToken(RefreshToken refreshToken) {

        refreshToken.setRevoked(true);
        refreshTokenRepository.save(refreshToken);
    }

    // Logout and revoke refresh token
    @Transactional
    public void logout(String rawToken) {

        RefreshToken refreshToken = refreshTokenRepository
                .findByTokenHash(hashToken(rawToken))
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid refresh token"));

        if (refreshToken.isRevoked()) {
            return;
        }

        refreshToken.setRevoked(true);
        refreshTokenRepository.save(refreshToken);
    }
}
