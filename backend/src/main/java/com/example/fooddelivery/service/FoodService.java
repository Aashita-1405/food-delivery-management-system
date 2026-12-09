
package com.example.fooddelivery.service;

import com.example.fooddelivery.dto.FoodRequest;
import com.example.fooddelivery.dto.FoodResponse;
import com.example.fooddelivery.entity.Food;
import com.example.fooddelivery.exception.FoodNotFoundException;
import com.example.fooddelivery.repository.FoodRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FoodService {

    private final FoodRepository foodRepository;

    public FoodService(FoodRepository foodRepository) {
        this.foodRepository = foodRepository;
    }

    private FoodResponse convertToResponse(Food food) {
        return new FoodResponse(
                food.getId(),
                food.getName(),
                food.getDescription(),
                food.getPrice(),
                food.isAvailable()
        );
    }

    public FoodResponse addFood(FoodRequest request) {
        Food food = new Food();

        food.setName(request.getName());
        food.setDescription(request.getDescription());
        food.setPrice(request.getPrice());
        food.setAvailable(request.isAvailable());

        Food savedFood = foodRepository.save(food);

        return convertToResponse(savedFood);
    }

    public List<FoodResponse> getAllFoods() {
        return foodRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    public FoodResponse getFoodById(Long id) {
        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new FoodNotFoundException(
                        "Food not found with ID: " + id));

        return convertToResponse(food);
    }

    // PUT - Update existing food
    public FoodResponse updateFood(Long id, FoodRequest request) {

        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new FoodNotFoundException(
                        "Food not found with ID: " + id));

        food.setName(request.getName());
        food.setDescription(request.getDescription());
        food.setPrice(request.getPrice());
        food.setAvailable(request.isAvailable());

        Food updatedFood = foodRepository.save(food);

        return convertToResponse(updatedFood);
    }

    // PATCH - Update food availability only
    public FoodResponse updateAvailability(Long id, boolean available) {

        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new FoodNotFoundException(
                        "Food not found with ID: " + id));

        food.setAvailable(available);

        Food updatedFood = foodRepository.save(food);

        return convertToResponse(updatedFood);
    }

    // DELETE - Remove food
    public void deleteFood(Long id) {

        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new FoodNotFoundException(
                        "Food not found with ID: " + id));

        foodRepository.delete(food);
    }
}
