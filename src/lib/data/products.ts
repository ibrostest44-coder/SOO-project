import type { Product } from "../types";
import { STORES } from "./catalog";

const imageFor = (storeId: string, override?: string) =>
  override ?? STORES.find((store) => store.id === storeId)?.image ?? "/images/restaurant-grill.jpg";

type Extra = Partial<Omit<Product, "id" | "slug" | "storeId" | "name" | "price" | "categoryId" | "image">> & {
  image?: string;
};

const P = (
  storeId: string,
  slug: string,
  name: string,
  price: number,
  categoryId: string,
  description: string,
  extra: Extra = {},
): Product => ({
  id: `prod_${slug}`,
  slug,
  storeId,
  name,
  description,
  categoryId,
  price,
  image: imageFor(storeId, extra.image),
  isPopular: false,
  isAvailable: true,
  rating: 4.6,
  ...extra,
});

export const PRODUCTS: Product[] = [
  // ---------- Amoud Grill House ----------
  P("store_amoud_grill", "amoud-mixed-grill", "Amoud mixed grill", 1450, "cat_dinner", "Charcoal-grilled goat and chicken with saffron rice, sabayad and two sauces.", { isPopular: true, rating: 4.9 }),
  P("store_amoud_grill", "goat-bariis", "Goat bariis", 950, "cat_lunch", "Slow-cooked goat over spiced bariis with raisins and caramelised onion.", { isPopular: true, image: "/images/bariis.jpg", rating: 4.8 }),
  P("store_amoud_grill", "chicken-suqaar", "Chicken suqaar", 780, "cat_lunch", "Diced chicken sautéed with peppers, cumin and coriander. Served with rice.", { image: "/images/fried-chicken.jpg", rating: 4.6 }),
  P("store_amoud_grill", "malawah-plate", "Malawah plate", 450, "cat_breakfast", "Two sweet malawah with honey and a side of spiced tea.", { image: "/images/malawah.jpg", rating: 4.5 }),
  P("store_amoud_grill", "sabayad-basket", "Sabayad basket (4)", 250, "cat_lunch", "Flaky flatbread baked to order, perfect for sharing.", { isPopular: true, image: "/images/bakery.jpg", rating: 4.7 }),

  // ---------- Cafe Liibaan ----------
  P("store_cafe_liibaan", "flat-white", "Flat white", 320, "cat_drinks", "Double shot of Ethiopian single origin with silky steamed milk.", { isPopular: true, rating: 4.8 }),
  P("store_cafe_liibaan", "avocado-toast", "Avocado toast", 550, "cat_breakfast", "Sourdough, smashed avocado, chilli oil and toasted sesame.", { isPopular: true, image: "/images/bakery.jpg", rating: 4.7 }),
  P("store_cafe_liibaan", "malawah-honey", "Malawah & honey", 380, "cat_breakfast", "Warm malawah folded with honey and a dusting of cardamom.", { image: "/images/malawah.jpg", rating: 4.6 }),
  P("store_cafe_liibaan", "spiced-tea", "Somali spiced tea", 150, "cat_drinks", "Black tea steeped with cardamom, cinnamon and ginger.", { image: "/images/iced-coffee.jpg", rating: 4.5 }),
  P("store_cafe_liibaan", "date-cake-slice", "Date cake slice", 420, "cat_desserts", "Sticky date cake with a warm caramel glaze.", { image: "/images/pastry.jpg", rating: 4.8 }),

  // ---------- Slice Borama ----------
  P("store_slice", "margherita-pizza", "Margherita 12\"", 900, "cat_pizza", "San Marzano tomato, fior di latte and fresh basil on a 48-hour dough.", { isPopular: true, rating: 4.8 }),
  P("store_slice", "chicken-pesto-pizza", "Chicken pesto 12\"", 1150, "cat_pizza", "Grilled chicken, basil pesto, mozzarella and roasted pepper.", { isPopular: true, rating: 4.7 }),
  P("store_slice", "garlic-knots", "Garlic knots (6)", 350, "cat_fastfood", "Hand-rolled dough knots with garlic butter and parmesan.", { image: "/images/bakery.jpg", rating: 4.5 }),
  P("store_slice", "caesar-salad", "Caesar salad", 600, "cat_lunch", "Cos lettuce, parmesan, croutons and house caesar dressing.", { image: "/images/produce.jpg", rating: 4.4 }),
  P("store_slice", "tiramisu", "Tiramisu cup", 450, "cat_desserts", "Espresso-soaked sponge with mascarpone cream.", { image: "/images/pastry.jpg", rating: 4.6 }),

  // ---------- Burger Yard ----------
  P("store_burger_yard", "classic-smash", "Classic smash", 750, "cat_burgers", "Two smashed beef patties, cheddar, pickles and house sauce.", { isPopular: true, rating: 4.8 }),
  P("store_burger_yard", "crispy-chicken-burger", "Crispy chicken burger", 700, "cat_burgers", "Buttermilk chicken thigh, slaw and chipotle mayo.", { isPopular: true, image: "/images/fried-chicken.jpg", rating: 4.6 }),
  P("store_burger_yard", "loaded-fries", "Loaded fries", 450, "cat_fastfood", "Fries topped with cheese sauce, jalapeños and crispy onion.", { image: "/images/snacks.jpg", rating: 4.4 }),
  P("store_burger_yard", "halloumi-wrap", "Halloumi wrap", 600, "cat_lunch", "Grilled halloumi, tomato, rocket and mint yoghurt.", { image: "/images/restaurant-shawarma.jpg", rating: 4.3 }),
  P("store_burger_yard", "mango-shake", "Mango shake", 350, "cat_drinks", "Fresh mango blended with milk and a touch of lime.", { image: "/images/juice.jpg", rating: 4.7 }),

  // ---------- Shawarma House ----------
  P("store_shawarma_house", "chicken-shawarma", "Chicken shawarma", 450, "cat_fastfood", "Charcoal chicken, pickles, garlic toum and fries in a warm wrap.", { isPopular: true, rating: 4.6 }),
  P("store_shawarma_house", "beef-shawarma-plate", "Beef shawarma plate", 750, "cat_dinner", "Sliced beef shawarma with hummus, salad and bread.", { image: "/images/bariis.jpg", rating: 4.4 }),
  P("store_shawarma_house", "falafel-roll", "Falafel roll", 350, "cat_lunch", "Crisp falafel, tahini, tomato and parsley.", { image: "/images/produce.jpg", rating: 4.3 }),
  P("store_shawarma_house", "fresh-orange-juice", "Fresh orange juice", 280, "cat_drinks", "Pressed to order, nothing added.", { image: "/images/juice.jpg", rating: 4.8 }),

  // ---------- Sweet Amoud ----------
  P("store_sweet_amoud", "chocolate-fudge-cake", "Chocolate fudge cake", 650, "cat_desserts", "Four layers of dark chocolate sponge with fudge frosting.", { isPopular: true, rating: 4.9 }),
  P("store_sweet_amoud", "pistachio-ice-cream", "Pistachio ice cream (500ml)", 700, "cat_desserts", "Slow-churned with roasted pistachio and a pinch of salt.", { isPopular: true, image: "/images/pastry.jpg", rating: 4.8 }),
  P("store_sweet_amoud", "halwa-box", "Halwa box", 500, "cat_desserts", "Traditional halwa cut into squares, boxed for sharing.", { image: "/images/bakery.jpg", rating: 4.6 }),
  P("store_sweet_amoud", "iced-latte", "Iced latte", 300, "cat_drinks", "Cold espresso with milk over ice.", { image: "/images/iced-coffee.jpg", rating: 4.5 }),

  // ---------- Bariis & Banadir ----------
  P("store_bariis_banadir", "beef-bariis", "Beef bariis", 850, "cat_lunch", "Spiced rice with slow-cooked beef, raisins and shidni.", { isPopular: true, rating: 4.8 }),
  P("store_bariis_banadir", "chicken-bariis", "Chicken bariis", 750, "cat_lunch", "Aged basmati with roast chicken and caramelised onion.", { isPopular: true, image: "/images/fried-chicken.jpg", rating: 4.7 }),
  P("store_bariis_banadir", "fish-bariis", "Fish bariis", 900, "cat_dinner", "Grilled fish over spiced rice with lime and salad.", { image: "/images/fish.jpg", rating: 4.6 }),
  P("store_bariis_banadir", "shidni-side", "Shidni side", 200, "cat_dinner", "Fresh coriander and chilli relish.", { image: "/images/produce.jpg", rating: 4.4 }),

  // ---------- Jazeera Fried Chicken ----------
  P("store_jazeera_chicken", "jazeera-8-pieces", "8-piece bucket", 1200, "cat_fastfood", "Eight pieces of buttermilk chicken with two dips.", { isPopular: true, rating: 4.7 }),
  P("store_jazeera_chicken", "spicy-wings", "Spicy wings (6)", 650, "cat_fastfood", "Chilli-glazed wings with a cooling garlic dip.", { isPopular: true, image: "/images/fried-chicken.jpg", rating: 4.5 }),
  P("store_jazeera_chicken", "chicken-fries", "Chicken loaded fries", 550, "cat_fastfood", "Fries with shredded chicken, cheese sauce and herbs.", { image: "/images/snacks.jpg", rating: 4.4 }),
  P("store_jazeera_chicken", "lemonade", "Fresh lemonade", 250, "cat_drinks", "Hand-pressed lemon with mint.", { image: "/images/juice.jpg", rating: 4.5 }),

  // ---------- Baraawe Fish House ----------
  P("store_baraawe_fish", "grilled-whole-fish", "Grilled whole fish", 1350, "cat_dinner", "Whole fish grilled over charcoal with lemon and herbs.", { isPopular: true, rating: 4.9 }),
  P("store_baraawe_fish", "prawn-rice", "Prawn rice", 1250, "cat_dinner", "Prawns sautéed in garlic over spiced rice.", { isPopular: true, image: "/images/bariis.jpg", rating: 4.7 }),
  P("store_baraawe_fish", "fish-sandwich", "Fish sandwich", 550, "cat_lunch", "Crisp fish, pickles and tartar in a soft roll.", { image: "/images/bakery.jpg", rating: 4.4 }),
  P("store_baraawe_fish", "coastal-salad", "Coastal salad", 350, "cat_lunch", "Tomato, cucumber, onion and lime.", { image: "/images/produce.jpg", rating: 4.5 }),

  // ---------- Malawah Corner ----------
  P("store_malawah_corner", "malawah-classic", "Malawah classic", 250, "cat_breakfast", "Thin malawah with honey, folded warm.", { isPopular: true, rating: 4.8 }),
  P("store_malawah_corner", "malawah-egg", "Malawah & egg", 350, "cat_breakfast", "Malawah wrapped around a soft omelette.", { isPopular: true, image: "/images/malawah.jpg", rating: 4.7 }),
  P("store_malawah_corner", "ful-medames", "Ful medames", 300, "cat_breakfast", "Slow-cooked fava beans with olive oil and bread.", { image: "/images/produce.jpg", rating: 4.5 }),
  P("store_malawah_corner", "morning-tea", "Morning tea", 100, "cat_drinks", "Cardamom tea, served hot.", { image: "/images/iced-coffee.jpg", rating: 4.6 }),

  // ---------- Mango Tree Juice Bar ----------
  P("store_mango_tree", "mango-juice", "Mango juice (500ml)", 280, "cat_drinks", "Ripe mango pressed to order, nothing added.", { isPopular: true, rating: 4.9 }),
  P("store_mango_tree", "avocado-smoothie", "Avocado smoothie", 350, "cat_drinks", "Avocado, milk and a touch of honey.", { isPopular: true, image: "/images/dairy.jpg", rating: 4.7 }),
  P("store_mango_tree", "citrus-cooler", "Citrus cooler", 250, "cat_drinks", "Orange, lemon and mint over ice.", { image: "/images/juice.jpg", rating: 4.6 }),
  P("store_mango_tree", "fruit-cup", "Seasonal fruit cup", 300, "cat_drinks", "Mango, watermelon and pineapple, cut fresh.", { image: "/images/fruit.jpg", rating: 4.8 }),

  // ---------- FreshMart Borama ----------
  P("store_freshmart", "bananas", "Bananas (1kg)", 180, "aisle_fruits", "Ripe bananas from local farms.", { unit: "1 kg", isPopular: true, image: "/images/fruit.jpg", rating: 4.8 }),
  P("store_freshmart", "tomatoes", "Tomatoes (1kg)", 150, "aisle_vegetables", "Firm vine tomatoes, picked this morning.", { unit: "1 kg", image: "/images/produce.jpg", rating: 4.6 }),
  P("store_freshmart", "eggs", "Farm eggs (30)", 650, "aisle_dairy", "Free-range eggs, tray of 30.", { unit: "tray of 30", isPopular: true, image: "/images/dairy.jpg", rating: 4.7 }),
  P("store_freshmart", "rice-5kg", "Basmati rice (5kg)", 1200, "aisle_rice", "Aged basmati, long grain.", { unit: "5 kg", image: "/images/cooking.jpg", rating: 4.6 }),
  P("store_freshmart", "olive-oil", "Olive oil (1L)", 900, "aisle_cooking", "Cold-pressed extra virgin olive oil.", { unit: "1 L", image: "/images/cooking.jpg", rating: 4.5 }),
  P("store_freshmart", "dish-soap", "Dish soap (1L)", 320, "aisle_household", "Lemon dish soap for everyday washing.", { unit: "1 L", image: "/images/household.jpg", rating: 4.4 }),

  // ---------- Borama Water Depot ----------
  P("store_water_depot", "water-carton", "Mineral water (12 x 1.5L)", 700, "aisle_drinks", "Sealed carton of twelve 1.5L bottles.", { isPopular: true, rating: 4.8 }),
  P("store_water_depot", "water-gallon", "Refillable gallon (20L)", 250, "aisle_drinks", "Returnable 20L gallon, filtered and sealed.", { isPopular: true, image: "/images/grocery-water.jpg", rating: 4.7 }),
  P("store_water_depot", "bleach", "Bleach (2L)", 280, "aisle_household", "Household bleach for deep cleaning.", { image: "/images/household.jpg", rating: 4.3 }),
  P("store_water_depot", "laundry-powder", "Laundry powder (3kg)", 850, "aisle_household", "High-efficiency powder, fresh scent.", { unit: "3 kg", image: "/images/household.jpg", rating: 4.5 }),

  // ---------- Borama Fruit Market ----------
  P("store_fruit_market", "mango-box", "Mangoes (2kg box)", 450, "aisle_fruits", "Sweet seasonal mangoes, picked at dawn.", { unit: "2 kg", isPopular: true, rating: 4.9 }),
  P("store_fruit_market", "watermelon", "Watermelon (whole)", 380, "aisle_fruits", "Large, ripe and chilled on request.", { image: "/images/fruit.jpg", rating: 4.7 }),
  P("store_fruit_market", "mixed-veg-box", "Mixed veg box", 520, "aisle_vegetables", "Tomato, onion, pepper, carrot and greens.", { isPopular: true, image: "/images/produce.jpg", rating: 4.8 }),
  P("store_fruit_market", "onions", "Onions (2kg)", 260, "aisle_vegetables", "Red onions, firm and dry.", { unit: "2 kg", image: "/images/produce.jpg", rating: 4.5 }),
  P("store_fruit_market", "limes", "Limes (500g)", 180, "aisle_fruits", "Thin-skinned limes for juice and marinades.", { unit: "500 g", image: "/images/produce.jpg", rating: 4.6 }),

  // ---------- Al-Baraka Mini Mart ----------
  P("store_albaraka_mini", "mixed-nuts", "Mixed nuts (400g)", 480, "aisle_snacks", "Roasted almonds, cashews and peanuts.", { unit: "400 g", isPopular: true, rating: 4.7 }),
  P("store_albaraka_mini", "crisps", "Crisps (6 pack)", 320, "aisle_snacks", "Six small bags, ready for lunchboxes.", { isPopular: true, image: "/images/snacks.jpg", rating: 4.4 }),
  P("store_albaraka_mini", "yoghurt", "Plain yoghurt (1kg)", 380, "aisle_dairy", "Thick natural yoghurt, no sugar.", { unit: "1 kg", image: "/images/dairy.jpg", rating: 4.6 }),
  P("store_albaraka_mini", "milk", "Fresh milk (1L)", 280, "aisle_dairy", "Bottled this morning from Amoud farms.", { unit: "1 L", image: "/images/dairy.jpg", rating: 4.7 }),
  P("store_albaraka_mini", "tomato-paste", "Tomato paste (400g)", 210, "aisle_cooking", "Double concentrated, in a tin.", { unit: "400 g", image: "/images/cooking.jpg", rating: 4.5 }),

  // ---------- Golden Crust Bakery ----------
  P("store_crust_bakery", "sourdough", "Sourdough loaf", 420, "dept_bakery", "Slow-fermented sourdough with a dark crust.", { isPopular: true, rating: 4.9 }),
  P("store_crust_bakery", "sesame-loaf", "Sesame loaf", 300, "dept_bakery", "Soft white loaf topped with sesame.", { image: "/images/bakery.jpg", rating: 4.7 }),
  P("store_crust_bakery", "croissants", "Croissants (4)", 480, "dept_bakery", "Laminated butter croissants, baked at 5am.", { isPopular: true, image: "/images/pastry.jpg", rating: 4.8 }),
  P("store_crust_bakery", "cinnamon-rolls", "Cinnamon rolls (4)", 520, "dept_bakery", "Sticky cinnamon rolls with vanilla glaze.", { image: "/images/pastry.jpg", rating: 4.7 }),

  // ---------- Amoud Dairy & Farm ----------
  P("store_amoud_dairy", "farm-milk", "Farm milk (1L)", 300, "aisle_dairy", "Unhomogenised milk, bottled today.", { isPopular: true, rating: 4.8 }),
  P("store_amoud_dairy", "white-cheese", "White cheese (500g)", 620, "aisle_dairy", "Salted white cheese, sliced to order.", { unit: "500 g", image: "/images/dairy.jpg", rating: 4.6 }),
  P("store_amoud_dairy", "free-range-eggs", "Free-range eggs (12)", 380, "aisle_dairy", "A dozen eggs from Amoud farms.", { image: "/images/dairy.jpg", rating: 4.7 }),
  P("store_amoud_dairy", "farm-honey", "Farm honey (500g)", 750, "aisle_dairy", "Raw honey from the Amoud hills.", { unit: "500 g", image: "/images/malawah.jpg", rating: 4.9 }),

  // ---------- Libaax Fashion ----------
  P("store_libaax", "linen-shirt", "Linen shirt", 2200, "dept_fashion", "Breathable linen in sand, cut for warm evenings.", { isPopular: true, rating: 4.7 }),
  P("store_libaax", "macawiis-print", "Printed macawiis", 1500, "dept_fashion", "Tailored cotton macawiis with a modern print.", { image: "/images/shop-fashion.jpg", rating: 4.6 }),
  P("store_libaax", "leather-sandals", "Leather sandals", 2600, "dept_fashion", "Handmade leather sandals from local artisans.", { isPopular: true, image: "/images/sneakers.jpg", rating: 4.8 }),
  P("store_libaax", "woven-tote", "Woven tote bag", 1200, "dept_fashion", "Handwoven tote, roomy enough for a laptop.", { image: "/images/gifts.jpg", rating: 4.5 }),

  // ---------- TechZone Borama ----------
  P("store_techzone", "wireless-earbuds", "Wireless earbuds", 3500, "dept_electronics", "Bluetooth 5.3 earbuds with charging case and 24h battery.", { isPopular: true, rating: 4.6 }),
  P("store_techzone", "power-bank", "Power bank (20,000mAh)", 2800, "dept_electronics", "Fast-charge power bank with USB-C and dual USB-A.", { isPopular: true, image: "/images/shop-tech.jpg", rating: 4.5 }),
  P("store_techzone", "usb-c-cable", "USB-C cable (2m)", 450, "dept_electronics", "Braided 100W cable, two metres.", { image: "/images/shop-tech.jpg", rating: 4.4 }),
  P("store_techzone", "phone-case", "Silicone phone case", 600, "dept_electronics", "Shock-absorbing case available for most models.", { image: "/images/shop-tech.jpg", rating: 4.3 }),

  // ---------- Audio House ----------
  P("store_audio_house", "studio-headphones", "Studio headphones", 4200, "dept_electronics", "Closed-back over-ear headphones for mixing and travel.", { isPopular: true, rating: 4.8 }),
  P("store_audio_house", "bluetooth-speaker", "Bluetooth speaker", 2600, "dept_electronics", "Portable speaker with 12-hour battery.", { image: "/images/headphones.jpg", rating: 4.6 }),
  P("store_audio_house", "audio-cable", "Audio cable (3m)", 350, "dept_electronics", "Gold-plated 3.5mm jack to jack.", { image: "/images/shop-tech.jpg", rating: 4.4 }),

  // ---------- Nur Beauty Studio ----------
  P("store_nur_beauty", "vitamin-serum", "Vitamin C serum", 1800, "dept_beauty", "Brightening serum with 10% vitamin C.", { isPopular: true, rating: 4.8 }),
  P("store_nur_beauty", "day-cream", "Day cream (50ml)", 1500, "dept_beauty", "Light moisturiser with SPF 20.", { image: "/images/beauty.jpg", rating: 4.6 }),
  P("store_nur_beauty", "lip-colour", "Lip colour", 900, "dept_beauty", "Long-wear matte lipstick in three shades.", { image: "/images/beauty.jpg", rating: 4.5 }),
  P("store_nur_beauty", "makeup-brush-set", "Makeup brush set", 2200, "dept_beauty", "Six soft brushes with a cotton roll.", { image: "/images/gifts.jpg", rating: 4.7 }),

  // ---------- Borama Pharmacy ----------
  P("store_borama_pharmacy", "first-aid-kit", "First aid kit", 1400, "dept_pharmacy", "Plasters, gauze, antiseptic and scissors in a zip case.", { isPopular: true, rating: 4.8 }),
  P("store_borama_pharmacy", "paracetamol", "Paracetamol (24)", 250, "dept_pharmacy", "Pain and fever relief, 500mg tablets.", { image: "/images/pharmacy.jpg", rating: 4.7 }),
  P("store_borama_pharmacy", "rehydration", "Rehydration sachets (6)", 380, "dept_pharmacy", "Oral rehydration salts for dehydration.", { image: "/images/pharmacy.jpg", rating: 4.6 }),
  P("store_borama_pharmacy", "thermometer", "Digital thermometer", 950, "dept_pharmacy", "Fast-read digital thermometer.", { image: "/images/pharmacy.jpg", rating: 4.5 }),

  // ---------- Hodan Gifts & Flowers ----------
  P("store_hodan_gifts", "flower-bouquet", "Seasonal bouquet", 1800, "dept_gifts", "Hand-tied seasonal flowers wrapped in kraft paper.", { isPopular: true, rating: 4.9 }),
  P("store_hodan_gifts", "gift-hamper", "Celebration hamper", 3200, "dept_gifts", "Dates, honey, chocolate and tea in a woven basket.", { isPopular: true, image: "/images/gifts.jpg", rating: 4.8 }),
  P("store_hodan_gifts", "gift-wrap", "Gift wrapping", 300, "dept_gifts", "Kraft paper, ribbon and a handwritten note.", { image: "/images/gifts.jpg", rating: 4.6 }),

  // ---------- Sole Studio ----------
  P("store_sole_studio", "white-sneakers", "Court sneakers", 2900, "dept_fashion", "Clean white leather sneakers, sizes 38–46.", { isPopular: true, rating: 4.6 }),
  P("store_sole_studio", "canvas-trainers", "Canvas trainers", 1900, "dept_fashion", "Lightweight canvas trainers for everyday wear.", { image: "/images/sneakers.jpg", rating: 4.4 }),
  P("store_sole_studio", "slide-sandals", "Slide sandals", 1200, "dept_fashion", "Easy slides for the hot months.", { image: "/images/shop-fashion.jpg", rating: 4.5 }),
];
