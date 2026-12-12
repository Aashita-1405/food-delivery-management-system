import assert from "node:assert/strict";
import test from "node:test";
import { canCancelOrder, canonicalFoodName, foodImage } from "./foodPresentation.js";

test("cancellation availability follows the backend's cancellable order statuses", () => {
  for (const status of ["PLACED", "CONFIRMED", "PREPARING"]) {
    assert.equal(canCancelOrder({ status }), true);
  }
  for (const status of ["READY", "DELIVERED", "CANCELLED"]) {
    assert.equal(canCancelOrder({ status }), false);
  }
  assert.equal(canCancelOrder(null), false);
});

test("known menu items retain their original presentation images", () => {
  assert.equal(foodImage({ id: 1, name: "Pongal" }), "/images/pongal-with-chutney.jpg");
  assert.equal(foodImage({ id: 5, name: "Idly" }), "/images/idli.jpg");
  assert.equal(
    foodImage({ id: 2, name: "Masala Dosa" }),
    "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=85",
  );
  assert.equal(foodImage({ id: 1, name: "Pongal", image: "/unexpected.png" }), "/images/pongal-with-chutney.jpg");
  assert.equal(canonicalFoodName("South Indian Meal"), "Meals");
});
