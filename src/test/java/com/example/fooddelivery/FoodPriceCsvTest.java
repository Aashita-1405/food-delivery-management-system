package com.example.fooddelivery;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvFileSource;

import static org.junit.jupiter.api.Assertions.assertEquals;

class FoodPriceCsvTest {

    @ParameterizedTest
    @CsvFileSource(
        resources = "/food-prices.csv",
        numLinesToSkip = 0
    )
    void calculateFoodTotal(
            double price,
            int quantity,
            double expectedTotal) {

        double actualTotal = price * quantity;

        assertEquals(expectedTotal, actualTotal);
    }
}