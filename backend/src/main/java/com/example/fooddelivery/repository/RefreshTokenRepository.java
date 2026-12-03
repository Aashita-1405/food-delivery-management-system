
package com.example.fooddelivery.repository;

import com.example.fooddelivery.entity.RefreshToken;
import com.example.fooddelivery.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RefreshTokenRepository
        extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByTokenHash(String tokenHash);

    List<RefreshToken> findAllByUser(User user);

    void deleteAllByUser(User user);
}
