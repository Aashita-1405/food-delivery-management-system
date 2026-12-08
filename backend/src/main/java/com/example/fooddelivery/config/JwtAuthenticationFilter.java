
package com.example.fooddelivery.config;

import com.example.fooddelivery.entity.User;
import com.example.fooddelivery.repository.UserRepository;
import com.example.fooddelivery.service.JwtService;

import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository) {

        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        // Read Authorization header
        String authHeader = request.getHeader("Authorization");

        // Check whether Bearer token exists
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);
        System.out.println("JWT FILTER: Authorization header received");

        try {
            // Extract email from JWT
            String email = jwtService.extractEmail(token);
            System.out.println("JWT FILTER: Token email = " + email);

            // Authenticate only if not already authenticated
            if (email != null &&
                    SecurityContextHolder.getContext().getAuthentication() == null) {

                // Find user in database
                User user = userRepository.findByEmail(email)
                        .orElse(null);

                if (user != null && jwtService.isTokenValid(token, email)) {

                    // Get JWT issue time
                    Date issuedAt = jwtService.extractIssuedAt(token);

                    if (issuedAt == null) {
                        SecurityContextHolder.clearContext();
                        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                        response.getWriter().write("Invalid access token");
                        return;
                    }

                    // Get user's last logout time
                    LocalDateTime lastLogoutAt = user.getLastLogoutAt();

                    // Check whether token was issued before logout
                    boolean tokenIssuedBeforeLogout = false;

                    if (lastLogoutAt != null) {
                        tokenIssuedBeforeLogout = !issuedAt.toInstant()
                                .isAfter(lastLogoutAt.atZone(
                                        ZoneId.systemDefault()).toInstant());
                    }

                    if (tokenIssuedBeforeLogout) {
                        SecurityContextHolder.clearContext();

                        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                        response.getWriter().write("You have been logged out. Please login again.");
                        return;
                    }

                    // Assign role authority
                    List<SimpleGrantedAuthority> authorities = List.of(new SimpleGrantedAuthority(
                            "ROLE_" + user.getRole().name()));

                    // Create authentication object
                    UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                            user.getEmail(),
                            null,
                            authorities);

                    // Store authentication
                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);
                }
            }

        } catch (JwtException | IllegalArgumentException ex) {
            SecurityContextHolder.clearContext();
        }

        // Continue filter chain
        System.out.println("JWT FILTER: Authentication = " +
                SecurityContextHolder.getContext().getAuthentication());
        filterChain.doFilter(request, response);
    }
}
