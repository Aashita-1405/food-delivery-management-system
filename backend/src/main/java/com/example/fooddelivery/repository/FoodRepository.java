
package com.example.fooddelivery.repository;

import com.example.fooddelivery.entity.Food;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FoodRepository extends JpaRepository<Food, Long> {

}
