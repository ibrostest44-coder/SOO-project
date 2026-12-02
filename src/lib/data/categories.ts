import type { Category } from "../types";

/**
 * Three category layers, one table:
 *  - department : the twelve browse tiles on /categories and the nav
 *  - menu       : restaurant menu sections
 *  - grocery    : grocery aisles
 * Slugs are unique across all layers, so a URL never becomes ambiguous.
 */
export const CATEGORIES: Category[] = [
  // ---------- departments (browse tiles) ----------
  { id: "dept_restaurants", slug: "restaurants", name: "Restaurants", service: "food", icon: "UtensilsCrossed", image: "/images/restaurant-grill.jpg", description: "Local kitchens and cafés", order: 1, group: "department" },
  { id: "dept_groceries", slug: "groceries", name: "Groceries", service: "grocery", icon: "ShoppingBasket", image: "/images/grocery-fresh.jpg", description: "Everyday supermarket runs", order: 2, group: "department" },
  { id: "dept_fruits", slug: "fruits-vegetables", name: "Fruits & Vegetables", service: "grocery", icon: "Apple", image: "/images/produce.jpg", description: "Picked fresh this morning", order: 3, group: "department" },
  { id: "dept_drinks", slug: "drinks", name: "Drinks", service: "grocery", icon: "CupSoda", image: "/images/juice.jpg", description: "Juice, water, coffee, tea", order: 4, group: "department" },
  { id: "dept_bakery", slug: "bakery", name: "Bakery", service: "grocery", icon: "Croissant", image: "/images/bakery.jpg", description: "Bread, pastries and cakes", order: 5, group: "department" },
  { id: "dept_electronics", slug: "electronics", name: "Electronics", service: "shopping", icon: "Smartphone", image: "/images/shop-tech.jpg", description: "Phones, audio, accessories", order: 6, group: "department" },
  { id: "dept_fashion", slug: "fashion", name: "Fashion", service: "shopping", icon: "Shirt", image: "/images/shop-fashion.jpg", description: "Clothing and footwear", order: 7, group: "department" },
  { id: "dept_beauty", slug: "beauty", name: "Beauty", service: "shopping", icon: "Sparkles", image: "/images/beauty.jpg", description: "Skincare and cosmetics", order: 8, group: "department" },
  { id: "dept_household", slug: "household", name: "Household", service: "grocery", icon: "SprayCan", image: "/images/household.jpg", description: "Cleaning and home care", order: 9, group: "department" },
  { id: "dept_pharmacy", slug: "pharmacy", name: "Pharmacy", service: "shopping", icon: "Pill", image: "/images/pharmacy.jpg", description: "Health and first aid", order: 10, group: "department" },
  { id: "dept_gifts", slug: "gifts", name: "Gifts", service: "shopping", icon: "Gift", image: "/images/gifts.jpg", description: "Flowers, hampers, wrapping", order: 11, group: "department" },
  { id: "dept_general", slug: "general-shopping", name: "General Shopping", service: "shopping", icon: "ShoppingBag", image: "/images/grocery-fresh.jpg", description: "Everything else in town", order: 12, group: "department" },

  // ---------- restaurant menu sections ----------
  { id: "cat_breakfast", slug: "breakfast", name: "Breakfast", service: "food", icon: "EggFried", description: "Slow mornings, warm plates", order: 1, group: "menu" },
  { id: "cat_lunch", slug: "lunch", name: "Lunch", service: "food", icon: "UtensilsCrossed", description: "Midday favourites", order: 2, group: "menu" },
  { id: "cat_dinner", slug: "dinner", name: "Dinner", service: "food", icon: "ChefHat", description: "Family-style evenings", order: 3, group: "menu" },
  { id: "cat_fastfood", slug: "fast-food", name: "Fast Food", service: "food", icon: "Sandwich", description: "Quick and hot", order: 4, group: "menu" },
  { id: "cat_pizza", slug: "pizza", name: "Pizza", service: "food", icon: "Pizza", description: "Stone-baked pies", order: 5, group: "menu" },
  { id: "cat_burgers", slug: "burgers", name: "Burgers", service: "food", icon: "Beef", description: "Smash patties and buns", order: 6, group: "menu" },
  { id: "cat_drinks", slug: "menu-drinks", name: "Drinks", service: "food", icon: "CupSoda", description: "Juice, coffee, tea", order: 7, group: "menu" },
  { id: "cat_desserts", slug: "desserts", name: "Desserts", service: "food", icon: "IceCreamBowl", description: "Something sweet", order: 8, group: "menu" },

  // ---------- grocery aisles ----------
  { id: "aisle_fruits", slug: "grocery-fruits", name: "Fruits", service: "grocery", icon: "Apple", description: "Fresh fruit", order: 1, group: "grocery" },
  { id: "aisle_vegetables", slug: "grocery-vegetables", name: "Vegetables", service: "grocery", icon: "Carrot", description: "Market vegetables", order: 2, group: "grocery" },
  { id: "aisle_rice", slug: "rice-grains", name: "Rice & Grains", service: "grocery", icon: "Wheat", description: "Rice, flour, pasta", order: 3, group: "grocery" },
  { id: "aisle_cooking", slug: "cooking-essentials", name: "Cooking Essentials", service: "grocery", icon: "CookingPot", description: "Oil, spices, tins", order: 4, group: "grocery" },
  { id: "aisle_snacks", slug: "snacks", name: "Snacks", service: "grocery", icon: "Cookie", description: "Crisps, nuts, chocolate", order: 5, group: "grocery" },
  { id: "aisle_drinks", slug: "grocery-drinks", name: "Drinks", service: "grocery", icon: "Droplets", description: "Water, juice, soft drinks", order: 6, group: "grocery" },
  { id: "aisle_dairy", slug: "dairy", name: "Dairy", service: "grocery", icon: "Milk", description: "Milk, yoghurt, cheese", order: 7, group: "grocery" },
  { id: "aisle_household", slug: "household-items", name: "Household Items", service: "grocery", icon: "BrushCleaning", description: "Cleaning and laundry", order: 8, group: "grocery" },
];

export const DEPARTMENTS = CATEGORIES.filter((category) => category.group === "department").sort((a, b) => a.order - b.order);
export const MENU_CATEGORIES = CATEGORIES.filter((category) => category.group === "menu").sort((a, b) => a.order - b.order);
export const GROCERY_CATEGORIES = CATEGORIES.filter((category) => category.group === "grocery").sort((a, b) => a.order - b.order);
