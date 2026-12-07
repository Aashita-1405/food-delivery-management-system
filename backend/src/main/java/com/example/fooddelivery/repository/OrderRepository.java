package com.example.fooddelivery.repository;

import com.example.fooddelivery.entity.FoodOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

public interface OrderRepository
        extends JpaRepository<FoodOrder, Long> {

    // Find all orders belonging to a customer
    List<FoodOrder> findByUserEmail(String email);

    // Find a specific order belonging to a customer
    Optional<FoodOrder> findByIdAndUserEmail(Long id, String email);

    // Check whether the customer has placed any previous order
    boolean existsByUserEmail(String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from FoodOrder o where o.id = :id and o.user.email = :email")
    Optional<FoodOrder> findByIdAndUserEmailForUpdate(
            @Param("id") Long id,
            @Param("email") String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from FoodOrder o where o.id = :id")
    Optional<FoodOrder> findByIdForUpdate(@Param("id") Long id);
}
