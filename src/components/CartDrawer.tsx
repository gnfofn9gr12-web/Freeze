import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { CartItem, DeliveryType, Order, RestaurantSettings } from '../types/restaurant';
import { resolveImageSrc } from '../data/seedMenu';
import {
  calculateCartTotals,
  CheckoutFormInput,
  formatWhatsAppOrderText,
  generateOrderNumber,
  validateCheckoutForm,
} from '../utils/orderMath';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  settings: RestaurantSettings;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onSubmitOrder: (order: Omit<Order, 'id' | 'createdAtMs'>) => Promise<void>;
}

interface ConfirmedReceipt {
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
}

export function CartDrawer({
  open,
  onClose,
  cart,
  settings,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onSubmitOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [form, setForm] = useState<CheckoutFormInput>({
    customerName: '',
    customerPhone: '',
    deliveryType: 'delivery',
    address: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormInput, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ConfirmedReceipt | null>(null);

  const totals = useMemo(
    () => calculateCartTotals(cart, form.deliveryType, settings),
    [cart, form.deliveryType, settings]
  );

  if (!open) return null;

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setReceipt(null);
    }
    onClose();
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateCheckoutForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);

    const orderNumber = generateOrderNumber();
    const orderPayload: Omit<Order, 'id' | 'createdAtMs'> = {
      orderNumber,
      customerName: form.customerName.trim(),
      customerPhone: form.customerPhone.trim(),
      deliveryType: form.deliveryType,
      address: form.deliveryType === 'delivery' ? form.address.trim() : 'استلام من الفرع',
      notes: form.notes.trim(),
      items: cart.map((c) => ({
        itemId: c.itemId,
        name: c.name,
        variantLabel: c.variantLabel,
        unitPrice: c.unitPrice,
        quantity: c.quantity,
      })),
      subtotal: totals.subtotal,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      status: 'new',
    };

    try {
      await onSubmitOrder(orderPayload);
      setReceipt({
        orderNumber,
        customerName: orderPayload.customerName,
        customerPhone: orderPayload.customerPhone,
        deliveryType: orderPayload.deliveryType,
        address: orderPayload.address,
        notes: orderPayload.notes,
        items: [...cart],
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        total: totals.total,
      });
      onClearCart();
      setStep('confirmed');
    } catch (err) {
      console.error('Order submission failed:', err);
      setSubmitError('تعذر إرسال الطلب الآن. يرجى المحاولة مرة أخرى أو الطلب عبر الهاتف.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappClean = settings.whatsapp.replace(/[^\d]/g, '');
  const whatsappUrl = receipt
    ? `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
        formatWhatsAppOrderText(receipt)
      )}`
    : '';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="سلة الطلبات"
    >
      {/* Backdrop click */}
      <button
        type="button"
        aria-label="إغلاق سلة الطلبات"
        onClick={handleClose}
        className="flex-1 cursor-default"
      />

      {/* Drawer Panel */}
      <div className="w-full max-w-md bg-[#110F0E] border-r border-[#F5820D]/35 h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F5820D]" />
            <h2 className="text-lg font-black text-white">
              {step === 'cart' && 'سلة طلباتك'}
              {step === 'checkout' && 'تأكيد بيانات الطلب'}
              {step === 'confirmed' && 'تم تأكيد طلبك بنجاح'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-stone-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* STEP 1: CART */}
          {step === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-[#1A1614] border border-[#F5820D]/30 flex items-center justify-center text-[#F5820D]">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <p className="text-base font-extrabold text-white">سلة الطلبات فارغة حالياً</p>
                  <p className="text-sm text-stone-400 font-body">
                    أضف أشهى الأصناف من منيو مطعم فريز لتبدأ طلبك.
                  </p>
                </div>
              ) : (
                <>
                  {/* Free delivery progress */}
                  {settings.freeDeliveryMin > 0 && form.deliveryType === 'delivery' && (
                    <div className="rounded-xl bg-[#191513] border border-[#F5820D]/25 p-3.5 text-xs space-y-2">
                      {totals.qualifiesForFreeDelivery ? (
                        <p className="font-bold text-emerald-400">
                          ممتاز! طلبك مؤهل للتوصيل المجاني
                        </p>
                      ) : (
                        <p className="text-stone-300 font-medium">
                          أضف أصناف بقيمة{' '}
                          <span className="text-[#F5820D] font-extrabold tabular-nums">
                            {totals.remainingForFreeDelivery} ج.م
                          </span>{' '}
                          للحصول على توصيل مجاني
                        </p>
                      )}
                      <div className="h-1.5 rounded-full bg-black overflow-hidden">
                        <div
                          className="h-full bg-[#F5820D] transition-all duration-300"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round((totals.subtotal / settings.freeDeliveryMin) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Line Items */}
                  <ul className="space-y-3">
                    {cart.map((item) => (
                      <li
                        key={item.key}
                        className="rounded-2xl bg-[#171413] border border-white/10 p-3 flex items-center gap-3"
                      >
                        <img
                          src={resolveImageSrc(item.imageKey)}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-xl object-cover shrink-0 bg-black"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <h3 className="text-sm font-extrabold text-white truncate">
                            {item.name}
                          </h3>
                          <p className="text-xs text-stone-400">
                            {item.variantLabel} ·{' '}
                            <span className="text-[#F5820D] font-bold tabular-nums">
                              {item.unitPrice} ج.م
                            </span>
                          </p>
                          <div className="flex items-center justify-between pt-1">
                            <div className="inline-flex items-center gap-1.5 bg-[#0D0B0A] border border-white/10 rounded-lg p-0.5">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label={`زيادة كمية ${item.name}`}
                                className="w-7 h-7 rounded-md hover:bg-[#F5820D] hover:text-black flex items-center justify-center text-white transition-colors cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-6 text-center text-xs font-black tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label={`إنقاص كمية ${item.name}`}
                                className="w-7 h-7 rounded-md hover:bg-white/10 flex items-center justify-center text-stone-300 transition-colors cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`حذف ${item.name} من السلة`}
                              className="p-1.5 text-stone-500 hover:text-red-400 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}

          {/* STEP 2: CHECKOUT FORM */}
          {step === 'checkout' && (
            <form id="freeze-checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              {/* Delivery vs Pickup */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, deliveryType: 'delivery' }))}
                  className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                    form.deliveryType === 'delivery'
                      ? 'bg-[#F5820D] text-black border-[#F5820D]'
                      : 'bg-[#171413] text-stone-300 border-white/10 hover:border-[#F5820D]/50'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                  <span>توصيل للمنزل</span>
                </button>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, deliveryType: 'pickup' }))}
                  className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                    form.deliveryType === 'pickup'
                      ? 'bg-[#F5820D] text-black border-[#F5820D]'
                      : 'bg-[#171413] text-stone-300 border-white/10 hover:border-[#F5820D]/50'
                  }`}
                >
                  <Store className="w-4 h-4" />
                  <span>استلام من الفرع</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-name" className="block text-xs font-bold text-stone-300">
                  الاسم بالكامل *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={form.customerName}
                  onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
                  placeholder="مثال: أحمد محمود"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] focus:outline-none text-sm text-white"
                />
                {errors.customerName && (
                  <p className="text-xs text-red-400 font-medium">{errors.customerName}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-phone" className="block text-xs font-bold text-stone-300">
                  رقم الموبايل *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  dir="ltr"
                  value={form.customerPhone}
                  onChange={(e) => setForm((f) => ({ ...f, customerPhone: e.target.value }))}
                  placeholder="01012345678"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] focus:outline-none text-sm text-white text-right tabular-nums"
                />
                {errors.customerPhone && (
                  <p className="text-xs text-red-400 font-medium">{errors.customerPhone}</p>
                )}
              </div>

              {form.deliveryType === 'delivery' && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-bold text-stone-300"
                  >
                    عنوان التوصيل بالتفصيل *
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={2}
                    value={form.address}
                    onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                    placeholder="اسم الشارع، رقم العمارة، الدور والشقة..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] focus:outline-none text-sm text-white resize-none"
                  />
                  {errors.address && (
                    <p className="text-xs text-red-400 font-medium">{errors.address}</p>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="checkout-notes" className="block text-xs font-bold text-stone-300">
                  ملاحظات إضافية (اختياري)
                </label>
                <textarea
                  id="checkout-notes"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="مثال: بدون بصل، زيادة صوص..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] focus:outline-none text-sm text-white resize-none"
                />
              </div>

              <div className="rounded-xl bg-[#181412] border border-white/10 p-3.5 text-xs text-stone-300 space-y-1">
                <p className="font-bold text-white">طريقة الدفع: الدفع نقداً عند الاستلام</p>
                <p className="text-stone-400">
                  {form.deliveryType === 'delivery'
                    ? `وقت التوصيل المتوقع: ${settings.deliveryTimeText}`
                    : `الاستلام من: ${settings.address}`}
                </p>
              </div>

              {submitError && (
                <div className="rounded-xl bg-red-950/60 border border-red-500/40 p-3 text-xs text-red-200">
                  {submitError}
                </div>
              )}
            </form>
          )}

          {/* STEP 3: CONFIRMED RECEIPT */}
          {step === 'confirmed' && receipt && (
            <div className="space-y-5 py-3">
              <div className="text-center space-y-2.5">
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-xl font-black text-white">تم استلام طلبك بنجاح!</h3>
                <p className="text-sm text-stone-300">
                  رقم الطلب:{' '}
                  <span className="font-black text-[#F5820D] tabular-nums" dir="ltr">
                    {receipt.orderNumber}
                  </span>
                </p>
              </div>

              <div className="rounded-2xl bg-[#171413] border border-[#F5820D]/30 p-4 space-y-3 text-sm">
                <div className="flex justify-between text-xs text-stone-400 border-b border-white/10 pb-2.5">
                  <span>العميل: {receipt.customerName}</span>
                  <span dir="ltr" className="tabular-nums">
                    {receipt.customerPhone}
                  </span>
                </div>

                {receipt.deliveryType === 'delivery' && (
                  <p className="text-xs text-stone-300 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#F5820D] shrink-0 mt-0.5" />
                    <span>{receipt.address}</span>
                  </p>
                )}

                <ul className="space-y-2 text-xs border-b border-white/10 pb-3">
                  {receipt.items.map((it) => (
                    <li key={it.key} className="flex justify-between gap-2 text-stone-200">
                      <span>
                        {it.name} ({it.variantLabel}) × {it.quantity}
                      </span>
                      <span className="tabular-nums font-bold text-[#F5820D] shrink-0">
                        {it.unitPrice * it.quantity} ج.م
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-stone-400">
                    <span>المجموع الفرعي</span>
                    <span className="tabular-nums">{receipt.subtotal} ج.م</span>
                  </div>
                  <div className="flex justify-between text-stone-400">
                    <span>التوصيل</span>
                    <span className="tabular-nums">
                      {receipt.deliveryFee === 0 ? 'مجاني' : `${receipt.deliveryFee} ج.م`}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-black text-white pt-1.5">
                    <span>الإجمالي</span>
                    <span className="text-[#F5820D] tabular-nums">{receipt.total} ج.م</span>
                  </div>
                </div>
              </div>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>إرسال نسخة الطلب على واتساب المطعم</span>
                </a>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {step !== 'confirmed' && cart.length > 0 && (
          <div className="p-5 border-t border-white/10 bg-[#0D0B0A] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-stone-400">
                <span>المجموع الفرعي ({totals.itemCount} أصناف)</span>
                <span className="tabular-nums font-bold text-stone-200">
                  {totals.subtotal} ج.م
                </span>
              </div>
              <div className="flex justify-between text-stone-400">
                <span>رسوم التوصيل</span>
                <span className="tabular-nums font-bold text-stone-200">
                  {totals.deliveryFee === 0 ? 'مجاني' : `${totals.deliveryFee} ج.م`}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-white pt-2 border-t border-white/10">
                <span>الإجمالي المطلوب</span>
                <span className="text-[#F5820D] tabular-nums">{totals.total} ج.م</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 px-5 rounded-xl bg-[#F5820D] hover:bg-[#FF9F1C] text-black font-black text-sm transition-colors cursor-pointer"
              >
                متابعة لإتمام الطلب
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3.5 rounded-xl bg-[#1A1614] border border-white/15 text-stone-200 font-bold text-xs hover:text-white cursor-pointer"
                >
                  رجوع
                </button>
                <button
                  type="submit"
                  form="freeze-checkout-form"
                  disabled={submitting}
                  className="flex-1 py-3.5 px-5 rounded-xl bg-[#F5820D] hover:bg-[#FF9F1C] disabled:opacity-60 text-black font-black text-sm transition-colors cursor-pointer"
                >
                  {submitting ? 'جاري إرسال الطلب...' : 'تأكيد وإرسال الطلب'}
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'confirmed' && (
          <div className="p-5 border-t border-white/10 bg-[#0D0B0A]">
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-3 px-5 rounded-xl bg-[#F5820D] hover:bg-[#FF9F1C] text-black font-black text-sm transition-colors cursor-pointer"
            >
              العودة للمنيو
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
