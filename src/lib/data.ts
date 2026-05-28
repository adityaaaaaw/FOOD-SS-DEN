export type FoodItem = {
  id: string;
  name: string;
  description: string;
  price: number;           // in ₹
  category: string;
  image: string;
  rating: number;
  prepTime: string;        // e.g. "15–20 mins"
  popular?: boolean;
};

export type OrderType = 'dine-in' | 'delivery';

export type OrderItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  tableNumber?: string | null;
  customerName: string;
  phone: string;
  orderType: OrderType;
  deliveryAddress?: string | null;
  notes?: string | null;
  landmark?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  items: OrderItem[];
  totalItems: number;
  totalAmount: number;      // in ₹
  estimatedPrepTime: string;
  status: 'pending' | 'accepted' | 'preparing' | 'ready' | 'out_for_delivery' | 'completed';
  placedAt: string;         // ISO string
};

export const MOCK_MENU: FoodItem[] = [
  {
    id: 'f1',
    name: 'Truffle Ribeye Steak',
    description: 'Premium 12oz ribeye, grilled to perfection, topped with black truffle butter and micro herbs.',
    price: 1850,
    category: 'Mains',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=800&auto=format&fit=crop',
    rating: 4.9,
    prepTime: '20–25 mins',
    popular: true,
  },
  {
    id: 'f2',
    name: 'Gold Leaf Risotto',
    description: 'Creamy saffron risotto garnished with edible 24k gold leaf and aged parmesan crisps.',
    price: 1450,
    category: 'Mains',
    image: 'https://images.unsplash.com/photo-1633504581786-316c8002b1b9?q=80&w=800&auto=format&fit=crop',
    rating: 4.8,
    prepTime: '20–25 mins',
    popular: true,
  },
  {
    id: 'f3',
    name: 'Wagyu Beef Sliders',
    description: 'Three mini wagyu patties with caramelized onions, truffle mayo and signature sauce.',
    price: 980,
    category: 'Starters',
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=800&auto=format&fit=crop',
    rating: 4.7,
    prepTime: '15–20 mins',
    popular: true,
  },
  {
    id: 'f4',
    name: 'Lobster Bisque',
    description: 'Rich and velvety lobster soup with a hint of cognac, fresh cream and herbs.',
    price: 750,
    category: 'Starters',
    image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?q=80&w=800&auto=format&fit=crop',
    rating: 4.6,
    prepTime: '10–15 mins',
  },
  {
    id: 'f5',
    name: 'Smoked Old Fashioned',
    description: 'Classic bourbon cocktail presented tableside with hickory wood smoke under glass.',
    price: 650,
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=800&auto=format&fit=crop',
    rating: 4.9,
    prepTime: '5–8 mins',
    popular: true,
  },
  {
    id: 'f6',
    name: 'Velvet Chocolate Lava',
    description: 'Decadent dark chocolate cake with a molten center, served with vanilla bean ice cream.',
    price: 580,
    category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=800&auto=format&fit=crop',
    rating: 4.8,
    prepTime: '12–15 mins',
    popular: true,
  },
  {
    id: 'f7',
    name: 'Butter Chicken Naan',
    description: 'Slow-cooked chicken tikka masala in a rich tomato-cream sauce with garlic naan.',
    price: 890,
    category: 'Mains',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=800&auto=format&fit=crop',
    rating: 4.7,
    prepTime: '20–25 mins',
  },
  {
    id: 'f8',
    name: 'Mango Saffron Lassi',
    description: 'Chilled Alphonso mango lassi infused with premium Kashmiri saffron and cardamom.',
    price: 320,
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?q=80&w=800&auto=format&fit=crop',
    rating: 4.8,
    prepTime: '5–8 mins',
  },
  {
    id: 'f9',
    name: 'Prawn Tempura',
    description: 'Crispy golden tiger prawns in light tempura batter, served with yuzu dipping sauce.',
    price: 1150,
    category: 'Starters',
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?q=80&w=800&auto=format&fit=crop',
    rating: 4.6,
    prepTime: '15–20 mins',
  },
  {
    id: 'f10',
    name: 'Tiramisu Royale',
    description: 'Italian classic elevated with single-origin espresso and 70% Belgian dark chocolate curls.',
    price: 490,
    category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?q=80&w=800&auto=format&fit=crop',
    rating: 4.9,
    prepTime: '5 mins',
    popular: true,
  },
];

export const CATEGORIES = ['All', 'Starters', 'Mains', 'Desserts', 'Drinks'];

/** Returns max prep time in minutes from cart items */
export function calcMaxPrepTime(items: { prepTime: string; quantity: number }[]): number {
  let max = 0;
  items.forEach(({ prepTime }) => {
    const nums = prepTime.match(/\d+/g);
    if (nums) {
      const m = Math.max(...nums.map(Number));
      if (m > max) max = m;
    }
  });
  return max;
}

export function formatPrepTimeRange(maxMins: number): string {
  if (maxMins <= 8)  return '5–10 mins';
  if (maxMins <= 15) return '10–15 mins';
  if (maxMins <= 20) return '15–20 mins';
  if (maxMins <= 25) return '20–25 mins';
  return '25–35 mins';
}

let orderCounter = 1020;
export function nextOrderNumber(): string {
  orderCounter += 1;
  return `#${orderCounter}`;
}
