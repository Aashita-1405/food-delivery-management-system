
package com.example.fooddelivery.dto;

public class FoodResponse {

    private Long id;
    private String name;
    private String description;
    private Double price;
    private boolean available;

    public FoodResponse(Long id, String name,
                        String description, Double price,
                        boolean available) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.price = price;
        this.available = available;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public Double getPrice() {
        return price;
    }

    public boolean isAvailable() {
        return available;
    }
}