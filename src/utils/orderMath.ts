import {
  CartItem,
  CategoryId,
  DeliveryType,
  MenuItem,
  OrderStatus,
  RestaurantSettings,
} from '../types/restaurant';

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  qualifiesForFreeDelivery: boolean;
  remainingForFreeDelivery: number;
}

export interface CheckoutFormInput {
  customerName: string;
  customerPhone: string;
  deliveryType: DeliveryType;
  address: string;
  notes: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutFormInput, string>>;
}

export function buildCartKey(itemId: string, variantLabel: string): string {
  return `${itemId}__${variantLabel}`;
}

export function addItemToCart(
  cart: CartItem[],
  item: {
    itemId: string;
    name: string;
    categoryId: CategoryId | 'offer';
    variantLabel: string;
    unitPrice: number;
    imageKey: string;
  },
  quantity = 1
): CartItem[] {
  const safeQty = Math.max(1, Math.min(50, Math.floor(quantity)));
  const key = buildCartKey(item.itemId, item.variantLabel);
  const existing = cart.find((c) => c.key === key);
  if (existing) {
    return cart.map((c) =>
      c.key === key ? { ...c, quantity: Math.min(50, c.quantity + safeQty) } : c
    );
  }
  return [...cart, { ...item, key, quantity: safeQty }];
}

export function updateCartQuantity(cart: CartItem[], key: string, delta: number): CartItem[] {
  return cart
    .map((item) => {
      if (item.key !== key) return item;
      const nextQty = item.quantity + delta;
      if (nextQty <= 0) return null;
      return { ...item, quantity: Math.min(50, nextQty) };
    })
    .filter((item): item is CartItem => item !== null);
}

export function removeCartItem(cart: CartItem[], key: string): CartItem[] {
  return cart.filter((item) => item.key !== key);
}

export function calculateCartTotals(
  cart: CartItem[],
  deliveryType: DeliveryType,
  settings: Pick<RestaurantSettings, 'deliveryFee' | 'freeDeliveryMin'>
): CartTotals {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  if (subtotal === 0) {
    return {
      itemCount: 0,
      subtotal: 0,
      deliveryFee: 0,
      total: 0,
      qualifiesForFreeDelivery: false,
      remainingForFreeDelivery: settings.freeDeliveryMin,
    };
  }

  const qualifiesForFreeDelivery =
    deliveryType === 'pickup' ||
    (settings.freeDeliveryMin > 0 && subtotal >= settings.freeDeliveryMin);

  const deliveryFee =
    deliveryType === 'pickup' || qualifiesForFreeDelivery ? 0 : Math.max(0, settings.deliveryFee);

  const remainingForFreeDelivery =
    deliveryType === 'pickup' || settings.freeDeliveryMin <= 0
      ? 0
      : Math.max(0, settings.freeDeliveryMin - subtotal);

  return {
    itemCount,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    qualifiesForFreeDelivery,
    remainingForFreeDelivery,
  };
}

export function validateCheckoutForm(input: CheckoutFormInput): ValidationResult {
  const errors: Partial<Record<keyof CheckoutFormInput, string>> = {};
  const trimmedName = input.customerName.trim();
  const cleanedPhone = input.customerPhone.replace(/[\s\-+]/g, '');
  const trimmedAddress = input.address.trim();

  if (trimmedName.length < 2) {
    errors.customerName = 'يرجى إدخال الاسم بالكامل (حرفان على الأقل)';
  }
  if (!/^[0-9]{8,15}$/.test(cleanedPhone)) {
    errors.customerPhone = 'يرجى إدخال رقم هاتف صحيح (مثال: 01012345678)';
  }
  if (input.deliveryType === 'delivery' && trimmedAddress.length < 5) {
    errors.address = 'يرجى إدخال عنوان التوصيل بالتفصيل';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterMenuItems(
  items: MenuItem[],
  categoryId: CategoryId | 'all',
  searchQuery: string,
  includeUnavailable = false
): MenuItem[] {
  const q = searchQuery.trim().toLowerCase();
  return items
    .filter((item) => {
      if (!includeUnavailable && !item.available) return false;
      if (categoryId !== 'all' && item.categoryId !== categoryId) return false;
      if (q.length > 0) {
        const matchName = item.name.toLowerCase().includes(q);
        const matchDesc = item.description.toLowerCase().includes(q);
        return matchName || matchDesc;
      }
      return true;
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getItemMinPrice(item: MenuItem): number {
  if (!item.variants || item.variants.length === 0) return 0;
  return Math.min(...item.variants.map((v) => v.price));
}

export function generateOrderNumber(now = Date.now()): string {
  const suffix = String(now % 100000).padStart(5, '0');
  return `FRZ-${suffix}`;
}

export function formatWhatsAppOrderText(params: {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryType: DeliveryType;
  address: string;
  notes: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}): string {
  const lines = [
    `طلب جديد من موقع مطعم فريز #${params.orderNumber}`,
    `العميل: ${params.customerName}`,
    `الهاتف: ${params.customerPhone}`,
    `نوع الطلب: ${params.deliveryType === 'delivery' ? 'توصيل للمنزل' : 'استلام من الفرع'}`,
  ];
  if (params.deliveryType === 'delivery' && params.address) {
    lines.push(`العنوان: ${params.address}`);
  }
  if (params.notes.trim()) {
    lines.push(`ملاحظات: ${params.notes.trim()}`);
  }
  lines.push('--- الأصناف ---');
  for (const item of params.items) {
    lines.push(
      `• ${item.name} (${item.variantLabel}) × ${item.quantity} = ${item.unitPrice * item.quantity} ج.م`
    );
  }
  lines.push(`المجموع الفرعي: ${params.subtotal} ج.م`);
  lines.push(`التوصيل: ${params.deliveryFee === 0 ? 'مجاني' : `${params.deliveryFee} ج.م`}`);
  lines.push(`الإجمالي: ${params.total} ج.م`);
  return lines.join('\n');
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'طلب جديد',
  preparing: 'جاري التحضير',
  on_the_way: 'في الطريق',
  delivered: 'تم التوصيل',
  cancelled: 'ملغي',
};
