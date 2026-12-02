export type CategoryId =
  | 'pizza'
  | 'crepe'
  | 'syrian'
  | 'burger'
  | 'pasta'
  | 'fried-chicken'
  | 'feteer'
  | 'addons';

export interface CategoryMeta {
  id: CategoryId;
  nameAr: string;
  subtitleAr: string;
  imageKey: ImageKey;
  sizeHeaders?: string[];
}

export type ImageKey =
  | 'hero'
  | 'pizza'
  | 'burger'
  | 'shawarma'
  | 'fried-chicken'
  | 'pasta-feteer'
  | 'storefront';

export interface MenuVariant {
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  categoryId: CategoryId;
  name: string;
  description: string;
  variants: MenuVariant[];
  imageKey: string;
  featured: boolean;
  available: boolean;
  sortOrder: number;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  originalPrice: number;
  offerPrice: number;
  badgeText: string;
  imageKey: string;
  active: boolean;
}

export interface RestaurantSettings {
  nameAr: string;
  nameEn: string;
  sloganAr: string;
  sloganEn: string;
  aboutText: string;
  address: string;
  city: string;
  phonePrimary: string;
  phoneSecondary: string;
  whatsapp: string;
  workingHours: string;
  deliveryFee: number;
  freeDeliveryMin: number;
  deliveryTimeText: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  mapsUrl: string;
}

export interface CartItem {
  key: string;
  itemId: string;
  name: string;
  categoryId: CategoryId | 'offer';
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  imageKey: string;
}

export type DeliveryType = 'delivery' | 'pickup';

export type OrderStatus = 'new' | 'preparing' | 'on_the_way' | 'delivered' | 'cancelled';

export interface OrderLineItem {
  itemId: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryType: DeliveryType;
  address: string;
  notes: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAtMs: number;
}

export type ActiveView = 'home' | 'menu' | 'offers' | 'contact' | 'admin';
