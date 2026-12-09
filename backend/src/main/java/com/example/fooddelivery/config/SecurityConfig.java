
package com.example.fooddelivery.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.http.HttpMethod;
import java.util.List;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                .authorizeHttpRequests(auth -> auth

                        // PUBLIC ENDPOINTS
                        .requestMatchers(
                                "/api/auth/register",
                                "/api/auth/login",
                                "/api/auth/refresh",
                                "/swagger-ui/**",
                                "/v3/api-docs/**")
                        .permitAll()

                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // FOOD MANAGEMENT

                        // CUSTOMER and ADMIN can view food
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/foods",
                                "/api/foods/**")
                        .permitAll()

                        // Only ADMIN can manage food
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/foods",
                                "/api/foods/**")
                        .hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/foods",
                                "/api/foods/**")
                        .hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/foods",
                                "/api/foods/**")
                        .hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/api/foods/**")
                        .hasRole("ADMIN")

                        // ORDER MANAGEMENT

                        // CUSTOMER: Place an order
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/orders")
                        .hasRole("CUSTOMER")

                        // CUSTOMER: View their own orders
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/orders/my-orders",
                                "/api/orders/my-orders/**")
                        .hasRole("CUSTOMER")

                        // ADMIN: View all orders
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/orders")
                        .hasRole("ADMIN")

                        // ADMIN: View any order by ID
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/orders/*")
                        .hasRole("ADMIN")

                        // ADMIN: Update order status
                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/api/orders/*/status")
                        .hasRole("ADMIN")

                        // CUSTOMER: Submit and view their own cancellation requests
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/cancellations/*")
                        .hasRole("CUSTOMER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/cancellations/my-requests")
                        .hasRole("CUSTOMER")

                        // ADMIN: Review cancellation requests
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/cancellations")
                        .hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/cancellations/*/approve",
                                "/api/cancellations/*/reject")
                        .hasRole("ADMIN")

                        // ALL OTHER ENDPOINTS
                        .anyRequest().authenticated())

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of(
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://localhost:5500",
                "http://127.0.0.1:5500"));
        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(
                List.of("Authorization", "Content-Type"));
        configuration.setAllowCredentials(false);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
