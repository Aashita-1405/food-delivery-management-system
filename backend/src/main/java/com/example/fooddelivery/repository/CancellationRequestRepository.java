package com.example.fooddelivery.repository;

import com.example.fooddelivery.entity.CancellationRequest;
import com.example.fooddelivery.entity.CancellationStatus;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CancellationRequestRepository
        extends JpaRepository<CancellationRequest, Long> {

    boolean existsByOrder_IdAndStatus(
            Long orderId,
            CancellationStatus status);

    List<CancellationRequest> findByCustomerEmailOrderByRequestedAtDesc(
            String email);

    List<CancellationRequest> findAllByStatusOrderByRequestedAtAsc(
            CancellationStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from CancellationRequest c where c.id = :id")
    Optional<CancellationRequest> findByIdForUpdate(@Param("id") Long id);
}
