import type { Order, OrderStatus } from "../types";

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

const timelineFor = (status: OrderStatus, createdAtMinutes: number, stepMinutes = 6): Order["timeline"] => {
  const flow: OrderStatus[] = ["pending", "confirmed", "preparing", "ready_for_pickup", "rider_assigned", "picked_up", "on_the_way", "delivered"];
  const target = flow.indexOf(status);
  if (target < 0) return [{ status: "pending", at: minutesAgo(createdAtMinutes) }, { status: "cancelled", at: minutesAgo(Math.max(0, createdAtMinutes - 4)) }];
  return flow.slice(0, target + 1).map((step, index) => ({
    status: step,
    at: minutesAgo(Math.max(0, createdAtMinutes - index * stepMinutes)),
  }));
};

export interface DemoRider {
  id: string;
  name: string;
  phone: string;
  vehicle: "Motorbike" | "Bicycle" | "Car";
  zone: string;
  cityId: string;
  status: "online" | "busy" | "offline";
  deliveries: number;
  rating: number;
  earnings: number;
  joinedAt: string;
}

export const DEMO_RIDERS: DemoRider[] = [
  { id: "rider_1", name: "Abdi Warsame", phone: "+252 63 400 7788", vehicle: "Motorbike", zone: "Borama Centre", cityId: "city_borama", status: "online", deliveries: 1284, rating: 4.9, earnings: 48200, joinedAt: "2025-03-12" },
  { id: "rider_2", name: "Khadra Ismail", phone: "+252 63 411 2233", vehicle: "Motorbike", zone: "Hawada", cityId: "city_borama", status: "busy", deliveries: 946, rating: 4.8, earnings: 36100, joinedAt: "2025-05-02" },
  { id: "rider_3", name: "Mohamed Ayan", phone: "+252 63 422 9911", vehicle: "Bicycle", zone: "Amoud", cityId: "city_borama", status: "online", deliveries: 412, rating: 4.6, earnings: 15800, joinedAt: "2025-09-18" },
  { id: "rider_4", name: "Hodan Yonis", phone: "+252 63 433 4455", vehicle: "Motorbike", zone: "Sheikh Ali", cityId: "city_borama", status: "offline", deliveries: 688, rating: 4.7, earnings: 27400, joinedAt: "2025-07-04" },
];

export interface DemoMerchant {
  id: string;
  name: string;
  storeId: string;
  owner: string;
  phone: string;
  cityId: string;
  status: "active" | "pending" | "suspended";
  commission: number;
  ordersThisMonth: number;
  revenueThisMonth: number;
  rating: number;
}

export const DEMO_MERCHANTS: DemoMerchant[] = [
  { id: "merchant_amoud", name: "Amoud Grill House", storeId: "store_amoud_grill", owner: "Amina Farah", phone: "+252 63 400 1122", cityId: "city_borama", status: "active", commission: 15, ordersThisMonth: 486, revenueThisMonth: 2140000, rating: 4.8 },
  { id: "merchant_cafe", name: "Cafe Liibaan", storeId: "store_cafe_liibaan", owner: "Liibaan Yusuf", phone: "+252 63 411 7788", cityId: "city_borama", status: "active", commission: 15, ordersThisMonth: 302, revenueThisMonth: 986000, rating: 4.7 },
  { id: "merchant_slice", name: "Slice Borama", storeId: "store_slice", owner: "Sagal Ahmed", phone: "+252 63 422 3344", cityId: "city_borama", status: "active", commission: 18, ordersThisMonth: 274, revenueThisMonth: 1240000, rating: 4.6 },
  { id: "merchant_freshmart", name: "FreshMart Borama", storeId: "store_freshmart", owner: "Yasin Abdi", phone: "+252 63 466 8899", cityId: "city_borama", status: "active", commission: 12, ordersThisMonth: 198, revenueThisMonth: 1680000, rating: 4.7 },
  { id: "merchant_new", name: "Berbera Kitchen", storeId: "store_burger_yard", owner: "Nimco Hassan", phone: "+252 63 477 6611", cityId: "city_borama", status: "pending", commission: 15, ordersThisMonth: 0, revenueThisMonth: 0, rating: 0 },
];

export interface DemoCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  cityId: string;
  orders: number;
  spend: number;
  joinedAt: string;
}

export const DEMO_CUSTOMERS: DemoCustomer[] = [
  { id: "cust_1", name: "Hamza Ali", email: "hamza@example.com", phone: "+252 63 400 1010", cityId: "city_borama", orders: 24, spend: 48600, joinedAt: "2025-02-11" },
  { id: "cust_2", name: "Sahra Muse", email: "sahra@example.com", phone: "+252 63 400 2020", cityId: "city_borama", orders: 18, spend: 31200, joinedAt: "2025-04-22" },
  { id: "cust_3", name: "Abdirahman Nur", email: "abdirahman@example.com", phone: "+252 63 400 3030", cityId: "city_borama", orders: 11, spend: 18400, joinedAt: "2025-08-03" },
  { id: "cust_4", name: "Ifrah Jama", email: "ifrah@example.com", phone: "+252 63 400 4040", cityId: "city_borama", orders: 7, spend: 9600, joinedAt: "2025-11-19" },
  { id: "cust_5", name: "Mustafe Omar", email: "mustafe@example.com", phone: "+252 63 400 5050", cityId: "city_borama", orders: 3, spend: 4200, joinedAt: "2026-01-06" },
];

const baseOrder = {
  cityId: "city_borama",
  currency: "USD" as const,
  paymentMethod: "cash" as const,
  paymentStatus: "pending" as const,
  zoneName: "Borama Centre",
  customerName: "Hamza Ali",
  customerPhone: "+252 63 400 1010",
  address: "Iskaashi Street, house 24, near Al-Nuur mosque",
};

export const DEMO_ORDERS: Order[] = [
  {
    ...baseOrder,
    id: "order_demo_1042",
    code: "SOO-1042",
    storeId: "store_amoud_grill",
    storeName: "Amoud Grill House",
    storeImage: "/images/restaurant-grill.jpg",
    items: [
      { productId: "prod_amoud-mixed-grill", name: "Amoud mixed grill", price: 1450, quantity: 1 },
      { productId: "prod_sabayad-basket", name: "Sabayad basket (4)", price: 250, quantity: 1 },
    ],
    subtotal: 1700,
    deliveryFee: 100,
    discount: 0,
    total: 1800,
    status: "on_the_way",
    createdAt: minutesAgo(18),
    etaMinutes: 9,
    riderName: "Abdi Warsame",
    riderPhone: "+252 63 400 7788",
    timeline: timelineFor("on_the_way", 18),
  },
  {
    ...baseOrder,
    id: "order_demo_1017",
    code: "SOO-1017",
    storeId: "store_freshmart",
    storeName: "FreshMart Borama",
    storeImage: "/images/grocery-fresh.jpg",
    items: [
      { productId: "prod_eggs", name: "Farm eggs (30)", price: 650, quantity: 1 },
      { productId: "prod_bananas", name: "Bananas (1kg)", price: 180, quantity: 2 },
      { productId: "prod_rice-5kg", name: "Basmati rice (5kg)", price: 1200, quantity: 1 },
    ],
    subtotal: 2210,
    deliveryFee: 0,
    discount: 221,
    total: 1989,
    status: "delivered",
    paymentStatus: "paid",
    createdAt: minutesAgo(60 * 26),
    etaMinutes: 0,
    riderName: "Khadra Ismail",
    riderPhone: "+252 63 411 2233",
    rating: 5,
    timeline: timelineFor("delivered", 60 * 26, 9),
  },
  {
    ...baseOrder,
    id: "order_demo_0994",
    code: "SOO-0994",
    storeId: "store_slice",
    storeName: "Slice Borama",
    storeImage: "/images/restaurant-pizza.jpg",
    items: [{ productId: "prod_margherita-pizza", name: "Margherita 12\"", price: 900, quantity: 2 }],
    subtotal: 1800,
    deliveryFee: 150,
    discount: 0,
    total: 1950,
    status: "delivered",
    paymentStatus: "paid",
    createdAt: minutesAgo(60 * 72),
    etaMinutes: 0,
    riderName: "Mohamed Ayan",
    riderPhone: "+252 63 422 9911",
    rating: 4,
    timeline: timelineFor("delivered", 60 * 72, 8),
  },
  {
    ...baseOrder,
    id: "order_demo_0981",
    code: "SOO-0981",
    storeId: "store_sweet_amoud",
    storeName: "Sweet Amoud",
    storeImage: "/images/restaurant-dessert.jpg",
    items: [{ productId: "prod_chocolate-fudge-cake", name: "Chocolate fudge cake", price: 650, quantity: 1 }],
    subtotal: 650,
    deliveryFee: 150,
    discount: 0,
    total: 800,
    status: "cancelled",
    paymentStatus: "refunded",
    createdAt: minutesAgo(60 * 96),
    etaMinutes: 0,
    timeline: timelineFor("cancelled", 60 * 96),
  },
];

/** 14-day gross merchandise value (USD minor units) for the admin revenue chart. */
export const REVENUE_SERIES = [
  { label: "Mon", revenue: 412000, orders: 168 },
  { label: "Tue", revenue: 386000, orders: 152 },
  { label: "Wed", revenue: 451000, orders: 181 },
  { label: "Thu", revenue: 498000, orders: 197 },
  { label: "Fri", revenue: 612000, orders: 244 },
  { label: "Sat", revenue: 705000, orders: 281 },
  { label: "Sun", revenue: 548000, orders: 214 },
  { label: "Mon", revenue: 476000, orders: 186 },
  { label: "Tue", revenue: 433000, orders: 172 },
  { label: "Wed", revenue: 489000, orders: 191 },
  { label: "Thu", revenue: 521000, orders: 208 },
  { label: "Fri", revenue: 648000, orders: 259 },
  { label: "Sat", revenue: 731000, orders: 292 },
  { label: "Sun", revenue: 574000, orders: 226 },
];

export const SUPPORT_TICKETS = [
  { id: "TCK-231", subject: "Order arrived cold", customer: "Sahra Muse", channel: "WhatsApp", priority: "High", status: "open", openedAt: "2h ago" },
  { id: "TCK-230", subject: "Rider could not find address", customer: "Hamza Ali", channel: "In-app chat", priority: "Medium", status: "open", openedAt: "5h ago" },
  { id: "TCK-229", subject: "Refund for cancelled order", customer: "Ifrah Jama", channel: "Email", priority: "High", status: "pending", openedAt: "1d ago" },
  { id: "TCK-228", subject: "How do I become a merchant?", customer: "Yasin Abdi", channel: "Email", priority: "Low", status: "resolved", openedAt: "2d ago" },
  { id: "TCK-227", subject: "Wrong item in grocery bag", customer: "Mustafe Omar", channel: "WhatsApp", priority: "Medium", status: "resolved", openedAt: "3d ago" },
];
