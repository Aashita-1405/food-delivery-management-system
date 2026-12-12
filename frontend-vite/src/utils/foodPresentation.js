const originalFoodImages = {
  "Pongal": "/images/pongal-with-chutney.jpg",
  "Masala Dosa": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=85",
  "Samosa": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85",
  "Pav Bhaji": "https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=900&q=85",
  "Idli": "/images/idli.jpg",
  "Paneer Butter Masala": "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=85",
  "Parotta": "https://upload.wikimedia.org/wikipedia/commons/b/ba/Parotta_01.jpg",
  "Meals": "https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=900&q=85",
};

const foodNameAliases = [
  ["Pongal", ["ven pongal", "khara pongal", "pongal rice"]],
  ["Masala Dosa", ["dosa", "masala dosa"]],
  ["Samosa", ["samosa"]],
  ["Pav Bhaji", ["pav bhaji", "pavbaji", "bhaji pav"]],
  ["Idli", ["idli", "idly"]],
  ["Paneer Butter Masala", ["paneer butter masala", "butter paneer", "paneer masala"]],
  ["Parotta", ["parotta", "porotta", "paratha", "barotta"]],
  ["Meals", ["meals", "south indian meal", "thali", "full meals"]],
];

const fallbackImages = [
  "/images/pongal-with-chutney.jpg",
  "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=85",
  "/images/idli.jpg",
  "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=85",
];

function normalizedName(name) {
  return String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function canonicalFoodName(name) {
  const normalized = normalizedName(name);
  for (const [canonical, aliases] of foodNameAliases) {
    if (aliases.some((alias) => normalized === normalizedName(alias))) return canonical;
  }
  return String(name || "").trim();
}

export function foodImage(food) {
  const canonicalName = canonicalFoodName(food?.name);
  return originalFoodImages[canonicalName] || food?.image || fallbackImage(food?.id);
}

export function fallbackImage(id) {
  return fallbackImages[Math.abs(Number(id) || 0) % fallbackImages.length];
}

export function canCancelOrder(order) {
  return Boolean(order && ["PLACED", "CONFIRMED", "PREPARING"].includes(order.status));
}
