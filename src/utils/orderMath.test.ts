import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addItemToCart,
  calculateCartTotals,
  filterMenuItems,
  formatWhatsAppOrderText,
  generateOrderNumber,
  getItemMinPrice,
  removeCartItem,
  updateCartQuantity,
  validateCheckoutForm,
} from './orderMath';
import { DEFAULT_MENU_ITEMS } from '../data/seedMenu';

test('addItemToCart merges matching item + variant and keeps separate variants distinct', () => {
  let cart = addItemToCart([], {
    itemId: 'pizza-chicken-ranch',
    name: 'تشيكن رانش',
    categoryId: 'pizza',
    variantLabel: 'وسط',
    unitPrice: 145,
    imageKey: 'pizza',
  });
  cart = addItemToCart(cart, {
    itemId: 'pizza-chicken-ranch',
    name: 'تشيكن رانش',
    categoryId: 'pizza',
    variantLabel: 'وسط',
    unitPrice: 145,
    imageKey: 'pizza',
  });
  cart = addItemToCart(cart, {
    itemId: 'pizza-chicken-ranch',
    name: 'تشيكن رانش',
    categoryId: 'pizza',
    variantLabel: 'كبير',
    unitPrice: 170,
    imageKey: 'pizza',
  });

  assert.equal(cart.length, 2);
  assert.equal(cart[0].quantity, 2);
  assert.equal(cart[1].quantity, 1);
});

test('updateCartQuantity increments, decrements, and removes item at 0', () => {
  const initial = addItemToCart([], {
    itemId: 'burger-smash-single',
    name: 'سماش برجر',
    categoryId: 'burger',
    variantLabel: 'سنجل',
    unitPrice: 115,
    imageKey: 'burger',
  });

  const incremented = updateCartQuantity(initial, initial[0].key, 2);
  assert.equal(incremented[0].quantity, 3);

  const removed = updateCartQuantity(incremented, initial[0].key, -3);
  assert.equal(removed.length, 0);

  const directRemoved = removeCartItem(incremented, incremented[0].key);
  assert.equal(directRemoved.length, 0);
});

test('calculateCartTotals applies delivery fee below threshold and waives it above threshold or pickup', () => {
  const settings = { deliveryFee: 25, freeDeliveryMin: 350 };
  const smallCart = addItemToCart([], {
    itemId: 'burger-smash-single',
    name: 'سماش برجر',
    categoryId: 'burger',
    variantLabel: 'سنجل',
    unitPrice: 115,
    imageKey: 'burger',
  });

  const deliveryTotals = calculateCartTotals(smallCart, 'delivery', settings);
  assert.equal(deliveryTotals.subtotal, 115);
  assert.equal(deliveryTotals.deliveryFee, 25);
  assert.equal(deliveryTotals.total, 140);
  assert.equal(deliveryTotals.qualifiesForFreeDelivery, false);
  assert.equal(deliveryTotals.remainingForFreeDelivery, 235);

  const pickupTotals = calculateCartTotals(smallCart, 'pickup', settings);
  assert.equal(pickupTotals.deliveryFee, 0);
  assert.equal(pickupTotals.total, 115);

  const largeCart = addItemToCart(smallCart, {
    itemId: 'pizza-mix-meats',
    name: 'ميكس لحوم',
    categoryId: 'pizza',
    variantLabel: 'عائلي',
    unitPrice: 260,
    imageKey: 'pizza',
  });
  const freeTotals = calculateCartTotals(largeCart, 'delivery', settings);
  assert.equal(freeTotals.subtotal, 375);
  assert.equal(freeTotals.deliveryFee, 0);
  assert.equal(freeTotals.total, 375);
  assert.equal(freeTotals.qualifiesForFreeDelivery, true);
});

test('validateCheckoutForm rejects empty required fields and accepts valid delivery/pickup inputs', () => {
  const invalid = validateCheckoutForm({
    customerName: 'أ',
    customerPhone: '123',
    deliveryType: 'delivery',
    address: '',
    notes: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.customerPhone);
  assert.ok(invalid.errors.address);

  const validPickup = validateCheckoutForm({
    customerName: 'أحمد محمد',
    customerPhone: '01031335150',
    deliveryType: 'pickup',
    address: '',
    notes: 'بدون بصل',
  });
  assert.equal(validPickup.valid, true);
  assert.deepEqual(validPickup.errors, {});
});

test('filterMenuItems filters by category and Arabic search term', () => {
  const pizzas = filterMenuItems(DEFAULT_MENU_ITEMS, 'pizza', '');
  assert.equal(pizzas.length, 15);

  const ranchResults = filterMenuItems(DEFAULT_MENU_ITEMS, 'all', 'رانش');
  assert.ok(ranchResults.length >= 3);
  assert.ok(ranchResults.every((item) => item.name.includes('رانش') || item.description.includes('رانش')));

  assert.equal(getItemMinPrice(pizzas[0]), 90);
});

test('generateOrderNumber and formatWhatsAppOrderText produce clean Arabic order summary', () => {
  const orderNumber = generateOrderNumber(17000012345);
  assert.match(orderNumber, /^FRZ-\d{5}$/);

  const cart = addItemToCart([], {
    itemId: 'burger-smash-single',
    name: 'سماش برجر',
    categoryId: 'burger',
    variantLabel: 'سنجل',
    unitPrice: 115,
    imageKey: 'burger',
  });
  const msg = formatWhatsAppOrderText({
    orderNumber,
    customerName: 'محمود علي',
    customerPhone: '01031335150',
    deliveryType: 'delivery',
    address: 'شارع النيل عمارة 4',
    notes: '',
    items: cart,
    subtotal: 115,
    deliveryFee: 25,
    total: 140,
  });
  assert.ok(msg.includes(orderNumber));
  assert.ok(msg.includes('سماش برجر'));
  assert.ok(msg.includes('140 ج.م'));
});
