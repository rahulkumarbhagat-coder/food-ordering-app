// One-off seed: fills an EMPTY food collection with the 32 starter dishes, using the
// photos already in ./uploads (named "<timestamp>food_<n>.png").
// Usage (from /backend):  node seed.js
// Safe to re-run: it does nothing if the collection already has dishes.
import "dotenv/config";
import fs from "fs";
import mongoose from "mongoose";
import foodModel from "./models/foodModel.js";

const DESCRIPTION = "Food provides essential nutrients for overall health and well-being";

const DISHES = [
  { n: 1, name: "Greek salad", price: 12, category: "Salad" },
  { n: 2, name: "Veg salad", price: 18, category: "Salad" },
  { n: 3, name: "Clover Salad", price: 16, category: "Salad" },
  { n: 4, name: "Chicken Salad", price: 24, category: "Salad" },
  { n: 5, name: "Lasagna Rolls", price: 14, category: "Rolls" },
  { n: 6, name: "Peri Peri Rolls", price: 12, category: "Rolls" },
  { n: 7, name: "Chicken Rolls", price: 20, category: "Rolls" },
  { n: 8, name: "Veg Rolls", price: 15, category: "Rolls" },
  { n: 9, name: "Ripple Ice Cream", price: 14, category: "Deserts" },
  { n: 10, name: "Fruit Ice Cream", price: 22, category: "Deserts" },
  { n: 11, name: "Jar Ice Cream", price: 10, category: "Deserts" },
  { n: 12, name: "Vanilla Ice Cream", price: 12, category: "Deserts" },
  { n: 13, name: "Chicken Sandwich", price: 12, category: "Sandwich" },
  { n: 14, name: "Vegan Sandwich", price: 18, category: "Sandwich" },
  { n: 15, name: "Grilled Sandwich", price: 16, category: "Sandwich" },
  { n: 16, name: "Bread Sandwich", price: 24, category: "Sandwich" },
  { n: 17, name: "Cup Cake", price: 14, category: "Cake" },
  { n: 18, name: "Vegan Cake", price: 12, category: "Cake" },
  { n: 19, name: "Butterscotch Cake", price: 20, category: "Cake" },
  { n: 20, name: "Sliced Cake", price: 15, category: "Cake" },
  { n: 21, name: "Garlic Mushroom", price: 14, category: "Pure Veg" },
  { n: 22, name: "Fried Cauliflower", price: 22, category: "Pure Veg" },
  { n: 23, name: "Mix Veg Pulao", price: 10, category: "Pure Veg" },
  { n: 24, name: "Rice Zucchini", price: 12, category: "Pure Veg" },
  { n: 25, name: "Cheese Pasta", price: 12, category: "Pasta" },
  { n: 26, name: "Tomato Pasta", price: 18, category: "Pasta" },
  { n: 27, name: "Creamy Pasta", price: 16, category: "Pasta" },
  { n: 28, name: "Chicken Pasta", price: 24, category: "Pasta" },
  { n: 29, name: "Buttter Noodles", price: 14, category: "Noodles" },
  { n: 30, name: "Veg Noodles", price: 12, category: "Noodles" },
  { n: 31, name: "Somen Noodles", price: 20, category: "Noodles" },
  { n: 32, name: "Cooked Noodles", price: 15, category: "Noodles" },
];

await mongoose.connect(process.env.MONGO_URL);

if ((await foodModel.countDocuments()) > 0) {
  console.log("Food collection is not empty, nothing to do.");
  await mongoose.disconnect();
  process.exit(0);
}

const files = fs.readdirSync("uploads");
const docs = DISHES.map(({ n, ...dish }) => {
  const image = files.find((f) => f.endsWith(`food_${n}.png`));
  if (!image) throw new Error(`No photo in uploads/ for food_${n}.png (${dish.name})`);
  return { ...dish, description: DESCRIPTION, image };
});

await foodModel.insertMany(docs);
console.log(`Seeded ${docs.length} dishes.`);
await mongoose.disconnect();
