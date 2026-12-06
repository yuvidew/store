// Brand name shown in the header logo and hero.
export const BRAND_NAME = "Store";

// Main navigation entries (Home and Manage are real pages; the rest are placeholders for later phases).
export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Manage", href: "/manage/products" },
  { label: "Shop", href: "#" },
  { label: "New in", href: "#" },
  { label: "Deals", href: "#" },
] as const;

// Hero brand slides; surface/ink are a semantic colour pair so light/dark themes stay consistent.
export const HERO_SLIDES = [
  {
    id: "delivery",
    title: "Free delivery on orders over $50",
    description: "Everyday essentials at your door in two days.",
    surface: "bg-primary",
    ink: "text-primary-foreground",
  },
  {
    id: "new-season",
    title: "The new season has landed",
    description: "Fresh arrivals, picked weekly.",
    surface: "bg-foreground",
    ink: "text-background",
  },
  {
    id: "members",
    title: "Members save 15% every day",
    description: "Join free and the discount applies at checkout.",
    surface: "bg-secondary",
    ink: "text-secondary-foreground",
  },
] as const;

// Delay between automatic hero slide changes.
export const HERO_AUTOPLAY_MS = 5000;
