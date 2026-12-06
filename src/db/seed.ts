import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import { products } from "./schema";

// Standalone script (run with `bun run db:seed`): load Next's env file before reading DATABASE_URL.
config({ path: ".env.local" });

const db = drizzle({ client: neon(process.env.DATABASE_URL!) });

// [category, name, brand, price in dollars]
const CATALOG: [string, string, string, number][] = [
  ["womens-fashion", "Air Max Running Sneakers", "Nike", 129],
  ["womens-fashion", "Classic Trefoil Hoodie", "Adidas", 74],
  ["womens-fashion", "Suede Platform Trainers", "Puma", 89],
  ["womens-fashion", "Linen Wrap Dress", "Zara", 59],
  ["womens-fashion", "High-Rise Mom Jeans", "Levi's", 98],
  ["womens-fashion", "Ribbed Knit Cardigan", "H&M", 45],
  ["womens-fashion", "Dri-FIT Training Leggings", "Nike", 55],
  ["womens-fashion", "Leather Crossbody Bag", "Zara", 110],
  ["mens-fashion", "Pegasus Road Shoes", "Nike", 139],
  ["mens-fashion", "Ultraboost Light Trainers", "Adidas", 180],
  ["mens-fashion", "Essentials Logo Tee", "Puma", 28],
  ["mens-fashion", "501 Original Jeans", "Levi's", 85],
  ["mens-fashion", "Merino Crew Sweater", "Uniqlo", 69],
  ["mens-fashion", "Tech Fleece Joggers", "Nike", 100],
  ["mens-fashion", "Three-Stripe Track Jacket", "Adidas", 80],
  ["mens-fashion", "Oxford Button-Down Shirt", "H&M", 39],
  ["electronics", "Galaxy S25 Smartphone", "Samsung", 899],
  ["electronics", "iPhone 16 Pro", "Apple", 1099],
  ["electronics", "AirPods Pro 3", "Apple", 249],
  ["electronics", "Galaxy Buds Live", "Samsung", 149],
  ["electronics", "MacBook Air 13-inch", "Apple", 1199],
  ["electronics", "QLED 4K Smart TV 55-inch", "Samsung", 649],
  ["electronics", "WH-1000XM6 Headphones", "Sony", 399],
  ["electronics", "MX Master 4 Mouse", "Logitech", 99],
  ["home-living", "Linen Duvet Cover Set", "IKEA", 79],
  ["home-living", "Hue Smart Bulb Starter Kit", "Philips", 69],
  ["home-living", "Ceramic Table Lamp", "IKEA", 34],
  ["home-living", "Air Fryer XL 5.5L", "Philips", 119],
  ["home-living", "Wool Blend Area Rug", "West Elm", 229],
  ["home-living", "Stoneware Dinner Set", "West Elm", 96],
  ["home-living", "Cast Iron Dutch Oven", "Le Creuset", 289],
  ["home-living", "Oak Floating Shelf", "IKEA", 24],
  ["beauty-health", "Hydra Boost Moisturiser", "Nivea", 14],
  ["beauty-health", "Vitamin C Brightening Serum", "L'Oreal", 32],
  ["beauty-health", "Daily Sunscreen SPF 50", "La Roche-Posay", 26],
  ["beauty-health", "Sonic Electric Toothbrush", "Philips", 89],
  ["beauty-health", "Argan Repair Hair Mask", "L'Oreal", 21],
  ["beauty-health", "Gentle Cleansing Bar", "Dove", 6],
  ["beauty-health", "Daily Multivitamin 90ct", "Centrum", 19],
  ["beauty-health", "Rose Eau de Parfum", "Dior", 135],
  ["sports-outdoors", "Mercurial Football Boots", "Nike", 119],
  ["sports-outdoors", "Predator Training Ball", "Adidas", 29],
  ["sports-outdoors", "Velocity Nitro Running Shoes", "Puma", 125],
  ["sports-outdoors", "Trail 40L Hiking Backpack", "Decathlon", 79],
  ["sports-outdoors", "Non-Slip Yoga Mat", "Decathlon", 22],
  ["sports-outdoors", "Adjustable Dumbbell Pair", "Bowflex", 349],
  ["sports-outdoors", "Insulated Steel Bottle 1L", "Hydro Flask", 38],
  ["sports-outdoors", "Pro Tennis Racket", "Wilson", 159],
];

const PALETTE = ["#111827", "#e5e7eb", "#1d4ed8", "#dc2626", "#16a34a", "#f59e0b", "#9333ea", "#0ea5e9"];

// Small deterministic PRNG so re-seeding always produces the same catalog.
const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const random = mulberry32(2026);
const randomInt = (low: number, high: number) => Math.floor(random() * (high - low + 1)) + low;

const rows = CATALOG.map(([category, name, brand, price]) => {
  const onSale = random() < 0.35;
  const priceInCents = price * 100;
  const roll = random();
  return {
    name,
    category,
    brand,
    description: `${name} by ${brand}.`,
    priceInCents,
    // Original price is a whole-dollar amount 15-50% above the sale price.
    originalPriceInCents: onSale ? Math.round((priceInCents * (1.15 + random() * 0.35)) / 100) * 100 : null,
    colors: [...PALETTE].sort(() => random() - 0.5).slice(0, randomInt(1, 4)),
    rating: Math.round((3.2 + random() * 1.8) * 10) / 10,
    reviewCount: randomInt(12, 2400),
    badge: onSale ? ("sale" as const) : roll < 0.2 ? ("new" as const) : roll < 0.4 ? ("bestseller" as const) : null,
    salesCount: randomInt(20, 5000),
    createdAt: new Date(Date.now() - randomInt(0, 120) * 24 * 60 * 60 * 1000),
  };
});

// Replaces the catalog so the script can be re-run safely.
await db.delete(products);
await db.insert(products).values(rows);
console.log(`Seeded ${rows.length} products.`);
