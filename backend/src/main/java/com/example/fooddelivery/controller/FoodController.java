
package com.example.fooddelivery.controller;

import com.example.fooddelivery.dto.FoodRequest;
import com.example.fooddelivery.dto.FoodResponse;
import com.example.fooddelivery.service.FoodService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@SecurityRequirement(name = "Bearer Authentication")
@RestController
@RequestMapping("/api/foods")
public class FoodController {

    private final FoodService foodService;

    public FoodController(FoodService foodService) {
        this.foodService = foodService;
    }

    // GET all foods
    @GetMapping
    public List<FoodResponse> getAllFoods() {
        return foodService.getAllFoods();
    }

    // GET food by ID
    @GetMapping("/{id}")
    public FoodResponse getFoodById(@PathVariable Long id) {
        return foodService.getFoodById(id);
    }

    // POST - Add new food
    @PostMapping
    public ResponseEntity<FoodResponse> addFood(
            @Valid @RequestBody FoodRequest request) {

        FoodResponse response = foodService.addFood(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // PUT - Update food
    @PutMapping("/{id}")
    public FoodResponse updateFood(
            @PathVariable Long id,
            @Valid @RequestBody FoodRequest request) {

        return foodService.updateFood(id, request);
    }

    // PATCH - Update food availability only
    @PatchMapping("/{id}/availability")
    public FoodResponse updateAvailability(
            @PathVariable Long id,
            @RequestParam boolean available) {

        return foodService.updateAvailability(id, available);
    }

    // DELETE - Remove food
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFood(@PathVariable Long id) {

        foodService.deleteFood(id);

        return ResponseEntity.noContent().build();
    }
}
