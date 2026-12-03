
package com.example.fooddelivery.repository;

import com.example.fooddelivery.entity.FoodOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository
        extends JpaRepository<FoodOrder, Long> {

    // Find all orders belonging to a customer
    List<FoodOrder> findByUserEmail(String email);

    // Find a specific order belonging to a customer
    Optional<FoodOrder> findByIdAndUserEmail(Long id, String email);
}
