package com.example.fooddelivery;

import com.example.fooddelivery.dto.FoodResponse;
import com.example.fooddelivery.entity.Food;
import com.example.fooddelivery.repository.FoodRepository;
import com.example.fooddelivery.service.FoodService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FoodServiceTest {

    @Mock
    private FoodRepository foodRepository;

    @InjectMocks
    private FoodService foodService;

    @Test
    void shouldFindFoodById() {

        Food food = new Food();
        food.setId(1L);
        food.setName("Pizza");

        when(foodRepository.findById(1L))
                .thenReturn(Optional.of(food));

        FoodResponse result = foodService.getFoodById(1L);

        assertEquals("Pizza", result.getName());

        verify(foodRepository).findById(1L);
    }
}