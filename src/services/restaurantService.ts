import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  MenuItem,
  Offer,
  Order,
  OrderStatus,
  RestaurantSettings,
} from '../types/restaurant';
import { DEFAULT_MENU_ITEMS, DEFAULT_OFFERS, DEFAULT_SETTINGS } from '../data/seedMenu';

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function clampNumber(value: number, min: number, max: number): number {
  const n = Number.isFinite(value) ? value : min;
  return Math.max(min, Math.min(max, n));
}

export function subscribeSettings(
  onData: (settings: RestaurantSettings) => void,
  onError?: (err: unknown) => void
) {
  const ref = doc(db, 'settings', 'restaurant');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        onData({
          ...DEFAULT_SETTINGS,
          nameAr: typeof d.nameAr === 'string' ? d.nameAr : DEFAULT_SETTINGS.nameAr,
          nameEn: typeof d.nameEn === 'string' ? d.nameEn : DEFAULT_SETTINGS.nameEn,
          sloganAr: typeof d.sloganAr === 'string' ? d.sloganAr : DEFAULT_SETTINGS.sloganAr,
          sloganEn: typeof d.sloganEn === 'string' ? d.sloganEn : DEFAULT_SETTINGS.sloganEn,
          aboutText: typeof d.aboutText === 'string' ? d.aboutText : DEFAULT_SETTINGS.aboutText,
          address: typeof d.address === 'string' ? d.address : DEFAULT_SETTINGS.address,
          city: typeof d.city === 'string' ? d.city : DEFAULT_SETTINGS.city,
          phonePrimary:
            typeof d.phonePrimary === 'string' ? d.phonePrimary : DEFAULT_SETTINGS.phonePrimary,
          phoneSecondary:
            typeof d.phoneSecondary === 'string'
              ? d.phoneSecondary
              : DEFAULT_SETTINGS.phoneSecondary,
          whatsapp: typeof d.whatsapp === 'string' ? d.whatsapp : DEFAULT_SETTINGS.whatsapp,
          workingHours:
            typeof d.workingHours === 'string' ? d.workingHours : DEFAULT_SETTINGS.workingHours,
          deliveryFee:
            typeof d.deliveryFee === 'number' ? d.deliveryFee : DEFAULT_SETTINGS.deliveryFee,
          freeDeliveryMin:
            typeof d.freeDeliveryMin === 'number'
              ? d.freeDeliveryMin
              : DEFAULT_SETTINGS.freeDeliveryMin,
          deliveryTimeText:
            typeof d.deliveryTimeText === 'string'
              ? d.deliveryTimeText
              : DEFAULT_SETTINGS.deliveryTimeText,
          facebookUrl:
            typeof d.facebookUrl === 'string' ? d.facebookUrl : DEFAULT_SETTINGS.facebookUrl,
          instagramUrl:
            typeof d.instagramUrl === 'string' ? d.instagramUrl : DEFAULT_SETTINGS.instagramUrl,
          tiktokUrl: typeof d.tiktokUrl === 'string' ? d.tiktokUrl : DEFAULT_SETTINGS.tiktokUrl,
          mapsUrl: typeof d.mapsUrl === 'string' ? d.mapsUrl : DEFAULT_SETTINGS.mapsUrl,
        });
      } else {
        onData(DEFAULT_SETTINGS);
      }
    },
    (error) => {
      if (onError) onError(error);
      else console.error('Settings subscription error:', error);
    }
  );
}

export function subscribeMenuItems(
  includeUnavailable: boolean,
  onData: (items: MenuItem[], fromFirestore: boolean) => void,
  onError?: (err: unknown) => void
) {
  const ref = includeUnavailable
    ? collection(db, 'menuItems')
    : query(collection(db, 'menuItems'), where('available', '==', true));
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.empty) {
        onData(DEFAULT_MENU_ITEMS, false);
        return;
      }
      const items: MenuItem[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          categoryId: d.categoryId,
          name: d.name,
          description: d.description ?? '',
          variants: Array.isArray(d.variants) ? d.variants : [],
          imageKey: d.imageKey ?? 'pizza',
          featured: Boolean(d.featured),
          available: Boolean(d.available),
          sortOrder: typeof d.sortOrder === 'number' ? d.sortOrder : 999,
        };
      });
      items.sort((a, b) => a.sortOrder - b.sortOrder);
      onData(items, true);
    },
    (error) => {
      if (onError) onError(error);
      else console.error('Menu subscription error:', error);
    }
  );
}

export function subscribeOffers(
  includeInactive: boolean,
  onData: (offers: Offer[], fromFirestore: boolean) => void,
  onError?: (err: unknown) => void
) {
  const ref = includeInactive
    ? collection(db, 'offers')
    : query(collection(db, 'offers'), where('active', '==', true));
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.empty) {
        onData(DEFAULT_OFFERS, false);
        return;
      }
      const offers: Offer[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          title: d.title,
          description: d.description ?? '',
          originalPrice: Number(d.originalPrice) || 0,
          offerPrice: Number(d.offerPrice) || 0,
          badgeText: d.badgeText ?? '',
          imageKey: d.imageKey ?? 'burger',
          active: Boolean(d.active),
        };
      });
      onData(offers, true);
    },
    (error) => {
      if (onError) onError(error);
      else console.error('Offers subscription error:', error);
    }
  );
}

export function subscribeOrders(
  onData: (orders: Order[]) => void,
  onError?: (err: unknown) => void
) {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const orders: Order[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        const ts = d.createdAt instanceof Timestamp ? d.createdAt.toMillis() : Date.now();
        return {
          id: docSnap.id,
          orderNumber: d.orderNumber,
          customerName: d.customerName,
          customerPhone: d.customerPhone,
          deliveryType: d.deliveryType,
          address: d.address ?? '',
          notes: d.notes ?? '',
          items: Array.isArray(d.items) ? d.items : [],
          subtotal: Number(d.subtotal) || 0,
          deliveryFee: Number(d.deliveryFee) || 0,
          total: Number(d.total) || 0,
          status: d.status as OrderStatus,
          createdAtMs: ts,
        };
      });
      onData(orders);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, 'orders');
    }
  );
}

export async function checkIsUserAdmin(uid: string, email: string | null): Promise<boolean> {
  if (email === 'gnfofn9gr12@gmail.com') return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

export async function saveSettingsToFirestore(settings: RestaurantSettings): Promise<void> {
  const path = 'settings/restaurant';
  try {
    await setDoc(doc(db, 'settings', 'restaurant'), {
      nameAr: clampString(settings.nameAr, 80) || DEFAULT_SETTINGS.nameAr,
      nameEn: clampString(settings.nameEn, 80) || DEFAULT_SETTINGS.nameEn,
      sloganAr: clampString(settings.sloganAr, 140) || DEFAULT_SETTINGS.sloganAr,
      sloganEn: clampString(settings.sloganEn, 140) || DEFAULT_SETTINGS.sloganEn,
      aboutText: clampString(settings.aboutText, 800) || DEFAULT_SETTINGS.aboutText,
      address: clampString(settings.address, 250) || DEFAULT_SETTINGS.address,
      city: clampString(settings.city, 80) || DEFAULT_SETTINGS.city,
      phonePrimary: clampString(settings.phonePrimary, 30) || DEFAULT_SETTINGS.phonePrimary,
      phoneSecondary: clampString(settings.phoneSecondary || '', 30),
      whatsapp: clampString(settings.whatsapp, 30) || DEFAULT_SETTINGS.whatsapp,
      workingHours: clampString(settings.workingHours, 120) || DEFAULT_SETTINGS.workingHours,
      deliveryFee: clampNumber(settings.deliveryFee, 0, 500),
      freeDeliveryMin: clampNumber(settings.freeDeliveryMin, 0, 5000),
      deliveryTimeText:
        clampString(settings.deliveryTimeText, 80) || DEFAULT_SETTINGS.deliveryTimeText,
      facebookUrl: clampString(settings.facebookUrl || '', 300),
      instagramUrl: clampString(settings.instagramUrl || '', 300),
      tiktokUrl: clampString(settings.tiktokUrl || '', 300),
      mapsUrl: clampString(settings.mapsUrl || '', 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveMenuItemToFirestore(item: MenuItem): Promise<void> {
  const safeId = item.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) || `item-${Date.now()}`;
  const path = `menuItems/${safeId}`;
  const cleanedVariants = item.variants.slice(0, 6).map((v) => ({
    label: clampString(v.label, 40) || 'عادي',
    price: clampNumber(v.price, 1, 10000),
  }));

  try {
    await setDoc(doc(db, 'menuItems', safeId), {
      id: safeId,
      categoryId: item.categoryId,
      name: clampString(item.name, 100),
      description: clampString(item.description || '', 300),
      variants: cleanedVariants.length > 0 ? cleanedVariants : [{ label: 'عادي', price: 50 }],
      imageKey: clampString(item.imageKey || 'pizza', 300),
      featured: Boolean(item.featured),
      available: Boolean(item.available),
      sortOrder: clampNumber(item.sortOrder, 0, 10000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMenuItemFromFirestore(itemId: string): Promise<void> {
  const path = `menuItems/${itemId}`;
  try {
    await deleteDoc(doc(db, 'menuItems', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveOfferToFirestore(offer: Offer): Promise<void> {
  const safeId = offer.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) || `offer-${Date.now()}`;
  const path = `offers/${safeId}`;
  try {
    await setDoc(doc(db, 'offers', safeId), {
      id: safeId,
      title: clampString(offer.title, 100),
      description: clampString(offer.description, 300),
      originalPrice: clampNumber(offer.originalPrice, 1, 20000),
      offerPrice: clampNumber(offer.offerPrice, 1, 20000),
      badgeText: clampString(offer.badgeText || '', 40),
      imageKey: clampString(offer.imageKey || 'burger', 300),
      active: Boolean(offer.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteOfferFromFirestore(offerId: string): Promise<void> {
  const path = `offers/${offerId}`;
  try {
    await deleteDoc(doc(db, 'offers', offerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitOrderToFirestore(
  order: Omit<Order, 'id' | 'createdAtMs'>
): Promise<string> {
  const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `orders/${orderId}`;
  const cleanedItems = order.items.slice(0, 30).map((it) => ({
    itemId: clampString(it.itemId, 80),
    name: clampString(it.name, 100),
    variantLabel: clampString(it.variantLabel, 40),
    unitPrice: clampNumber(it.unitPrice, 1, 20000),
    quantity: Math.max(1, Math.min(50, Math.round(it.quantity))),
  }));

  try {
    await setDoc(doc(db, 'orders', orderId), {
      orderNumber: clampString(order.orderNumber, 30),
      customerName: clampString(order.customerName, 100),
      customerPhone: clampString(order.customerPhone, 30),
      deliveryType: order.deliveryType,
      address: clampString(order.address || '', 300),
      notes: clampString(order.notes || '', 400),
      items: cleanedItems,
      subtotal: clampNumber(order.subtotal, 1, 100000),
      deliveryFee: clampNumber(order.deliveryFee, 0, 500),
      total: clampNumber(order.total, 1, 100500),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function seedInitialCatalogToFirestore(
  items: MenuItem[],
  offers: Offer[],
  settings: RestaurantSettings
): Promise<void> {
  const batch = writeBatch(db);
  batch.set(doc(db, 'settings', 'restaurant'), {
    ...settings,
    updatedAt: serverTimestamp(),
  });
  for (const item of items) {
    batch.set(doc(db, 'menuItems', item.id), {
      ...item,
      updatedAt: serverTimestamp(),
    });
  }
  for (const offer of offers) {
    batch.set(doc(db, 'offers', offer.id), {
      ...offer,
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}
