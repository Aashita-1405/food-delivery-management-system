
package com.example.fooddelivery.service;

import com.example.fooddelivery.dto.AuthResponse;
import com.example.fooddelivery.dto.RegisterRequest;
import com.example.fooddelivery.dto.LoginRequest;
import com.example.fooddelivery.dto.LoginResponse;

import com.example.fooddelivery.entity.Role;
import com.example.fooddelivery.entity.User;

import com.example.fooddelivery.repository.UserRepository;

import java.time.LocalDateTime;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

        private final UserRepository userRepository;
        private final PasswordEncoder passwordEncoder;
        private final JwtService jwtService;
        private final RefreshTokenService refreshTokenService;

        public AuthService(
                        UserRepository userRepository,
                        PasswordEncoder passwordEncoder,
                        JwtService jwtService,
                        RefreshTokenService refreshTokenService) {

                this.userRepository = userRepository;
                this.passwordEncoder = passwordEncoder;
                this.jwtService = jwtService;
                this.refreshTokenService = refreshTokenService;
        }

        // USER REGISTRATION
        @Transactional
        public AuthResponse register(RegisterRequest request) {

<<<<<<< HEAD
        user.setName(request.getName());
        user.setEmail(request.getEmail());

        user.setPassword(
                passwordEncoder.encode(request.getPassword()));
=======
                if (userRepository.existsByEmail(request.getEmail())) {
                        throw new IllegalArgumentException(
                                        "Email is already registered");
                }
>>>>>>> 83f084b (Add frontend and update food delivery system)

                User user = new User();

                user.setName(request.getName());
                user.setEmail(request.getEmail());

                user.setPassword(
                                passwordEncoder.encode(request.getPassword()));

                user.setRole(Role.CUSTOMER);

                User savedUser = userRepository.save(user);

                return new AuthResponse(
                                savedUser.getId(),
                                savedUser.getName(),
                                savedUser.getEmail(),
                                savedUser.getRole().name(),
                                "Registration successful");
        }

        // USER LOGIN
        @Transactional
        public LoginResponse login(LoginRequest request) {

<<<<<<< HEAD
        // Generate and store refresh token hash in database
        String refreshToken =
                refreshTokenService.createRefreshToken(user);
=======
                User user = userRepository.findByEmail(request.getEmail())
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Invalid email or password"));
>>>>>>> 83f084b (Add frontend and update food delivery system)

                if (!passwordEncoder.matches(
                                request.getPassword(),
                                user.getPassword())) {

                        throw new IllegalArgumentException(
                                        "Invalid email or password");
                }

                // Generate access token
                String accessToken = jwtService.generateToken(
                                user.getEmail(),
                                user.getRole().name());

                // Generate and store refresh token hash in database
                String refreshToken = refreshTokenService.createRefreshToken(user);

                return new LoginResponse(
                                accessToken,
                                refreshToken,
                                "Bearer",
                                900);
        }

        // USER LOGOUT
        @Transactional
        public void logout(String email) {

                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new IllegalArgumentException("User not found"));

                user.setLastLogoutAt(LocalDateTime.now().withNano(0));

                userRepository.save(user);
        }
}
