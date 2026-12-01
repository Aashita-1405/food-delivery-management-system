 package com.example.fooddelivery;

import org.junit.jupiter.api.*;

import static org.junit.jupiter.api.Assertions.*;

class CalculatorTest {

    @BeforeAll
    static void beforeAll() {
        System.out.println("Starting all tests");
    }

    @BeforeEach
    void beforeEach() {
        System.out.println("Preparing test");
    }

    @Test
    void testAddition() {
        System.out.println("Running addition test");
        assertEquals(30, 10 + 20);
    }

    @Test
    void testSubtraction() {
        System.out.println("Running subtraction test");
        assertEquals(10, 20 - 10);
    }

    @AfterEach
    void afterEach() {
        System.out.println("Cleaning up test");
    }

    @AfterAll
    static void afterAll() {
        System.out.println("All tests completed");
    }
}