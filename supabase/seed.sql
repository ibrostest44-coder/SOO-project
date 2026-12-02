-- =====================================================================
-- SOO seed data — mirrors the demo catalogue so the app looks identical
-- whether it runs on seeded local data or a live Supabase project.
-- Run after schema.sql.
-- =====================================================================

insert into public.cities (id, slug, name, country, currency_code, currency_symbol, status, lat, lng,
  base_fee_cents, per_km_fee_cents, min_order_cents, max_radius_km, free_delivery_over_cents, launch_note)
values
  ('city_borama',   'borama',   'Borama',   'Somaliland', 'USD', '$', 'active',      9.9361, 43.1828, 100, 25, 300, 12, 2500, 'Live since 2026 · 4 delivery zones'),
  ('city_hargeisa', 'hargeisa', 'Hargeisa', 'Somaliland', 'USD', '$', 'coming_soon', 9.5600, 44.0650, 120, 30, 400, 18, 3000, 'Opening soon · join the waitlist'),
  ('city_berbera',  'berbera',  'Berbera',  'Somaliland', 'USD', '$', 'coming_soon', 10.4396,45.0143, 120, 28, 400, 15, 3000, 'Opening soon · join the waitlist'),
  ('city_mogadishu','mogadishu','Mogadishu','Somalia',    'USD', '$', 'coming_soon', 2.0469, 45.3182, 150, 35, 500, 20, 3500, 'Planned expansion')
on conflict (id) do nothing;

insert into public.delivery_zones (id, city_id, name, fee_cents, min_order_cents, eta_minutes, radius_km) values
  ('zone_borama_center','city_borama','Borama Centre',100,300,22,3),
  ('zone_borama_hawada','city_borama','Hawada',150,400,28,5),
  ('zone_borama_sheikh','city_borama','Sheikh Ali',200,500,34,7),
  ('zone_borama_amac','city_borama','Amoud',250,600,40,10),
  ('zone_hargeisa_center','city_hargeisa','Hargeisa Centre',120,400,25,4),
  ('zone_hargeisa_jigjiga','city_hargeisa','Jigjiga Yar',170,500,30,6),
  ('zone_berbera_center','city_berbera','Berbera Centre',120,400,26,5),
  ('zone_mogadishu_center','city_mogadishu','Hodan',150,500,32,6)
on conflict (id) do nothing;

insert into public.categories (id, slug, name, service, icon, sort) values
  ('dept_restaurants','restaurants','Restaurants','food','UtensilsCrossed',1),
  ('dept_groceries','groceries','Groceries','grocery','ShoppingBasket',2),
  ('dept_fruits','fruits-vegetables','Fruits & Vegetables','grocery','Apple',3),
  ('dept_drinks','drinks','Drinks','grocery','CupSoda',4),
  ('dept_bakery','bakery','Bakery','grocery','Croissant',5),
  ('dept_electronics','electronics','Electronics','shopping','Smartphone',6),
  ('dept_fashion','fashion','Fashion','shopping','Shirt',7),
  ('dept_beauty','beauty','Beauty','shopping','Sparkles',8),
  ('dept_household','household','Household','grocery','SprayCan',9),
  ('dept_pharmacy','pharmacy','Pharmacy','shopping','Pill',10),
  ('dept_gifts','gifts','Gifts','shopping','Gift',11),
  ('dept_general','general-shopping','General Shopping','shopping','ShoppingBag',12),
  ('cat_breakfast','breakfast','Breakfast','food','EggFried',1),
  ('cat_lunch','lunch','Lunch','food','UtensilsCrossed',2),
  ('cat_dinner','dinner','Dinner','food','ChefHat',3),
  ('cat_fastfood','fast-food','Fast Food','food','Sandwich',4),
  ('cat_pizza','pizza','Pizza','food','Pizza',5),
  ('cat_burgers','burgers','Burgers','food','Beef',6),
  ('cat_drinks','menu-drinks','Drinks','food','CupSoda',7),
  ('cat_desserts','desserts','Desserts','food','IceCreamBowl',8),
  ('aisle_fruits','grocery-fruits','Fruits','grocery','Apple',1),
  ('aisle_vegetables','grocery-vegetables','Vegetables','grocery','Carrot',2),
  ('aisle_rice','rice-grains','Rice & Grains','grocery','Wheat',3),
  ('aisle_cooking','cooking-essentials','Cooking Essentials','grocery','CookingPot',4),
  ('aisle_snacks','snacks','Snacks','grocery','Cookie',5),
  ('aisle_drinks','grocery-drinks','Drinks','grocery','Droplets',6),
  ('aisle_dairy','dairy','Dairy','grocery','Milk',7),
  ('aisle_household','household-items','Household Items','grocery','BrushCleaning',8)
on conflict (id) do nothing;

insert into public.merchants (id, name, phone, city_id, commission_pct, status) values
  ('merchant_amoud','Amoud Grill House','+252 63 400 1122','city_borama',15,'active'),
  ('merchant_cafe','Cafe Liibaan','+252 63 411 7788','city_borama',15,'active'),
  ('merchant_slice','Slice Borama','+252 63 422 3344','city_borama',18,'active'),
  ('merchant_freshmart','FreshMart Borama','+252 63 466 8899','city_borama',12,'active'),
  ('merchant_libaax','Libaax Fashion','+252 63 488 5566','city_borama',20,'pending')
on conflict (id) do nothing;

insert into public.stores (id, merchant_id, city_id, slug, name, tagline, description, kind, service,
  image_url, cover_url, rating, reviews_count, prep_minutes, delivery_fee_cents, min_order_cents,
  address, phone, is_open, is_featured, promo_label)
values
  ('store_amoud_grill','merchant_amoud','city_borama','amoud-grill-house','Amoud Grill House',
   'Charcoal grill, family portions','Borama''s evening institution. Slow-grilled goat and chicken with saffron rice.',
   'restaurant','food','/images/restaurant-grill.jpg','/images/restaurant-grill.jpg',4.8,642,25,100,500,
   'Iskaashi Street, Borama Centre','+252 63 400 1122',true,true,'Free delivery over $25'),
  ('store_cafe_liibaan','merchant_cafe','city_borama','cafe-liibaan','Cafe Liibaan',
   'Specialty coffee & all-day breakfast','A calm corner cafe with single-origin beans and fresh malawah.',
   'restaurant','food','/images/restaurant-cafe.jpg','/images/restaurant-cafe.jpg',4.7,388,18,100,300,
   'Amoud Road, opposite the library','+252 63 411 7788',true,true,null),
  ('store_slice','merchant_slice','city_borama','slice-borama','Slice Borama',
   'Stone-baked pizza, 20 minutes','12-inch stone-baked pizzas with a 48-hour dough.',
   'restaurant','food','/images/restaurant-pizza.jpg','/images/restaurant-pizza.jpg',4.6,512,20,150,400,
   'Hawada Junction, Borama','+252 63 422 3344',true,true,'2 for 1 on Tuesdays'),
  ('store_burger_yard',null,'city_borama','burger-yard','Burger Yard',
   'Smash burgers & loaded fries','Fresh-ground beef, house sauce and brioche buns baked every morning.',
   'restaurant','food','/images/restaurant-burger.jpg','/images/restaurant-burger.jpg',4.5,294,22,100,400,
   'Sheikh Ali Road, Borama','+252 63 433 9900',true,true,null),
  ('store_shawarma_house',null,'city_borama','shawarma-house','Shawarma House',
   'Wraps, rolls and fresh juice','Charcoal shawarma with house-pickled vegetables and garlic toum.',
   'restaurant','food','/images/restaurant-shawarma.jpg','/images/restaurant-shawarma.jpg',4.4,208,15,100,300,
   'Borama Centre, next to the bus station','+252 63 444 2211',true,false,null),
  ('store_sweet_amoud',null,'city_borama','sweet-amoud','Sweet Amoud',
   'Cakes, ice cream, halwa','A small bakery and ice-cream parlour with whole cakes to order.',
   'restaurant','food','/images/restaurant-dessert.jpg','/images/restaurant-dessert.jpg',4.9,156,20,150,400,
   'Amoud University gate, Borama','+252 63 455 6677',true,true,null),
  ('store_freshmart','merchant_freshmart','city_borama','freshmart-borama','FreshMart Borama',
   'Groceries in 30 minutes','A neighbourhood supermarket with a full fresh aisle.',
   'grocery','grocery','/images/grocery-fresh.jpg','/images/grocery-fresh.jpg',4.7,421,30,150,500,
   'Iskaashi Street, Borama','+252 63 466 8899',true,true,'Save 10% on first grocery order'),
  ('store_water_depot',null,'city_borama','borama-water-depot','Borama Water Depot',
   'Bottled water & home supplies','Bulk water, cleaning supplies and household basics delivered same day.',
   'grocery','grocery','/images/grocery-water.jpg','/images/grocery-water.jpg',4.6,187,35,200,600,
   'Hawada Road, Borama','+252 63 477 1234',true,false,null),
  ('store_libaax','merchant_libaax','city_borama','libaax-fashion','Libaax Fashion',
   'Modern Somali menswear','Tailored macawiis, linen shirts and accessories from local tailors.',
   'shop','shopping','/images/shop-fashion.jpg','/images/shop-fashion.jpg',4.5,143,45,200,800,
   'Borama Centre, near the post office','+252 63 488 5566',true,true,null),
  ('store_techzone',null,'city_borama','techzone-borama','TechZone Borama',
   'Phones, audio & accessories','Authorised reseller for phones and accessories with genuine warranty.',
   'shop','shopping','/images/shop-tech.jpg','/images/shop-tech.jpg',4.4,96,40,200,1000,
   'Amoud Road, Borama','+252 63 499 2010',true,false,null)
on conflict (id) do nothing;

insert into public.products (id, store_id, category_id, slug, name, description, price_cents, image_url, unit, is_popular) values
  ('prod_amoud-mixed-grill','store_amoud_grill','cat_dinner','amoud-mixed-grill','Amoud mixed grill','Charcoal-grilled goat and chicken with saffron rice, sabayad and two sauces.',1450,'/images/restaurant-grill.jpg',null,true),
  ('prod_goat-bariis','store_amoud_grill','cat_lunch','goat-bariis','Goat bariis','Slow-cooked goat over spiced bariis with raisins and caramelised onion.',950,'/images/restaurant-grill.jpg',null,true),
  ('prod_chicken-suqaar','store_amoud_grill','cat_lunch','chicken-suqaar','Chicken suqaar','Diced chicken sautéed with peppers, cumin and coriander.',780,'/images/restaurant-grill.jpg',null,false),
  ('prod_malawah-plate','store_amoud_grill','cat_breakfast','malawah-plate','Malawah plate','Two sweet malawah with honey and spiced tea.',450,'/images/restaurant-grill.jpg',null,false),
  ('prod_sabayad-basket','store_amoud_grill','cat_lunch','sabayad-basket','Sabayad basket (4)','Flaky flatbread baked to order.',250,'/images/restaurant-grill.jpg',null,true),
  ('prod_flat-white','store_cafe_liibaan','cat_drinks','flat-white','Flat white','Double shot of Ethiopian single origin with silky milk.',320,'/images/restaurant-cafe.jpg',null,true),
  ('prod_avocado-toast','store_cafe_liibaan','cat_breakfast','avocado-toast','Avocado toast','Sourdough, smashed avocado, chilli oil and sesame.',550,'/images/restaurant-cafe.jpg',null,true),
  ('prod_malawah-honey','store_cafe_liibaan','cat_breakfast','malawah-honey','Malawah & honey','Warm malawah folded with honey and cardamom.',380,'/images/restaurant-cafe.jpg',null,false),
  ('prod_spiced-tea','store_cafe_liibaan','cat_drinks','spiced-tea','Somali spiced tea','Black tea steeped with cardamom, cinnamon and ginger.',150,'/images/restaurant-cafe.jpg',null,false),
  ('prod_date-cake-slice','store_cafe_liibaan','cat_desserts','date-cake-slice','Date cake slice','Sticky date cake with a warm caramel glaze.',420,'/images/restaurant-cafe.jpg',null,false),
  ('prod_margherita-pizza','store_slice','cat_fastfood','margherita-pizza','Margherita 12"','San Marzano tomato, fior di latte and basil on 48-hour dough.',900,'/images/restaurant-pizza.jpg',null,true),
  ('prod_chicken-pesto-pizza','store_slice','cat_fastfood','chicken-pesto-pizza','Chicken pesto 12"','Grilled chicken, basil pesto, mozzarella and roasted pepper.',1150,'/images/restaurant-pizza.jpg',null,true),
  ('prod_garlic-knots','store_slice','cat_fastfood','garlic-knots','Garlic knots (6)','Hand-rolled dough knots with garlic butter and parmesan.',350,'/images/restaurant-pizza.jpg',null,false),
  ('prod_caesar-salad','store_slice','cat_lunch','caesar-salad','Caesar salad','Cos lettuce, parmesan, croutons and house dressing.',600,'/images/restaurant-pizza.jpg',null,false),
  ('prod_classic-smash','store_burger_yard','cat_fastfood','classic-smash','Classic smash','Two smashed patties, cheddar, pickles and house sauce.',750,'/images/restaurant-burger.jpg',null,true),
  ('prod_crispy-chicken-burger','store_burger_yard','cat_fastfood','crispy-chicken-burger','Crispy chicken burger','Buttermilk chicken thigh, slaw and chipotle mayo.',700,'/images/restaurant-burger.jpg',null,true),
  ('prod_loaded-fries','store_burger_yard','cat_fastfood','loaded-fries','Loaded fries','Fries with cheese sauce, jalapeños and crispy onion.',450,'/images/restaurant-burger.jpg',null,false),
  ('prod_chicken-shawarma','store_shawarma_house','cat_fastfood','chicken-shawarma','Chicken shawarma','Charcoal chicken, pickles, garlic toum and fries in a warm wrap.',450,'/images/restaurant-shawarma.jpg',null,true),
  ('prod_beef-shawarma-plate','store_shawarma_house','cat_dinner','beef-shawarma-plate','Beef shawarma plate','Sliced beef shawarma with hummus, salad and bread.',750,'/images/restaurant-shawarma.jpg',null,false),
  ('prod_chocolate-fudge-cake','store_sweet_amoud','cat_desserts','chocolate-fudge-cake','Chocolate fudge cake','Four layers of dark chocolate sponge with fudge frosting.',650,'/images/restaurant-dessert.jpg',null,true),
  ('prod_pistachio-ice-cream','store_sweet_amoud','cat_desserts','pistachio-ice-cream','Pistachio ice cream (500ml)','Slow-churned with roasted pistachio and a pinch of salt.',700,'/images/restaurant-dessert.jpg',null,true),
  ('prod_bananas','store_freshmart', 'aisle_fruits','bananas','Bananas (1kg)','Ripe bananas from local farms.',180,'/images/grocery-fresh.jpg','1 kg',true),
  ('prod_tomatoes','store_freshmart', 'aisle_vegetables','tomatoes','Tomatoes (1kg)','Firm vine tomatoes, picked this morning.',150,'/images/grocery-fresh.jpg','1 kg',false),
  ('prod_eggs','store_freshmart', 'aisle_dairy','eggs','Farm eggs (30)','Free-range eggs, tray of 30.',650,'/images/grocery-fresh.jpg','tray of 30',true),
  ('prod_rice-5kg','store_freshmart', 'aisle_rice','rice-5kg','Basmati rice (5kg)','Aged basmati, long grain.',1200,'/images/grocery-fresh.jpg','5 kg',false),
  ('prod_olive-oil','store_freshmart', 'aisle_cooking','olive-oil','Olive oil (1L)','Cold-pressed extra virgin olive oil.',900,'/images/grocery-fresh.jpg','1 L',false),
  ('prod_dish-soap','store_freshmart', 'aisle_household','dish-soap','Dish soap (1L)','Lemon dish soap for everyday washing.',320,'/images/grocery-fresh.jpg','1 L',false),
  ('prod_water-carton','store_water_depot', 'aisle_drinks','water-carton','Mineral water (12 x 1.5L)','Sealed carton of twelve 1.5L bottles.',700,'/images/grocery-water.jpg','carton',true),
  ('prod_water-gallon','store_water_depot', 'aisle_drinks','water-gallon','Refillable gallon (20L)','Returnable 20L gallon, filtered and sealed.',250,'/images/grocery-water.jpg','20 L',true),
  ('prod_laundry-powder','store_water_depot', 'aisle_household','laundry-powder','Laundry powder (3kg)','High-efficiency powder, fresh scent.',850,'/images/grocery-water.jpg','3 kg',false),
  ('prod_linen-shirt','store_libaax', 'dept_fashion','linen-shirt','Linen shirt','Breathable linen in sand, cut for warm evenings.',2200,'/images/shop-fashion.jpg',null,true),
  ('prod_macawiis-print','store_libaax', 'dept_fashion','macawiis-print','Printed macawiis','Tailored cotton macawiis with a modern print.',1500,'/images/shop-fashion.jpg',null,false),
  ('prod_leather-sandals','store_libaax', 'dept_fashion','leather-sandals','Leather sandals','Handmade leather sandals from local artisans.',2600,'/images/shop-fashion.jpg',null,true),
  ('prod_wireless-earbuds','store_techzone', 'dept_electronics','wireless-earbuds','Wireless earbuds','Bluetooth 5.3 earbuds with charging case and 24h battery.',3500,'/images/shop-tech.jpg',null,true),
  ('prod_power-bank','store_techzone', 'dept_electronics','power-bank','Power bank (20,000mAh)','Fast-charge power bank with USB-C and dual USB-A.',2800,'/images/shop-tech.jpg',null,false),
  ('prod_usb-c-cable','store_techzone', 'dept_electronics','usb-c-cable','USB-C cable (2m)','Braided 100W cable, two metres.',450,'/images/shop-tech.jpg',null,false)
on conflict (id) do nothing;

insert into public.promotions (id, code, title, subtitle, kind, value, min_order_cents, city_id, service, expires_at, is_active)
values
  ('5f1b2c3d-0000-4000-8000-000000000001','SOO10','10% off your first order','New to SOO? Use code SOO10 at checkout.','percent',10,500,'city_borama',null,'2027-01-31',true),
  ('5f1b2c3d-0000-4000-8000-000000000002','FREEDEL','Free delivery all week','On grocery orders over $25 across Borama.','free_delivery',0,2500,'city_borama','grocery','2027-01-15',true),
  ('5f1b2c3d-0000-4000-8000-000000000003','SEND5','$1 off courier','Send any document or package across town.','amount',100,0,'city_borama','courier','2027-02-28',true)
on conflict (id) do nothing;

insert into public.platform_settings (id, platform_name, support_email, support_phone, default_city_id)
values (1, 'SOO', 'support@soo.app', '+252 63 000 0000', 'city_borama')
on conflict (id) do nothing;

-- Promote your first operator after signing up:
--   update public.profiles set role = 'admin' where id = '<your-user-uuid>';
