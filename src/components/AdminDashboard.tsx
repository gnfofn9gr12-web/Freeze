import React, { useMemo, useState } from 'react';
import {
  Check,
  Database,
  Edit3,
  Eye,
  Flame,
  Lock,
  LogOut,
  Plus,
  Save,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  CategoryId,
  MenuItem,
  MenuVariant,
  Offer,
  Order,
  OrderStatus,
  RestaurantSettings,
} from '../types/restaurant';
import { MENU_CATEGORIES } from '../data/seedMenu';
import { ORDER_STATUS_LABELS } from '../utils/orderMath';

interface AdminDashboardProps {
  user: User | null;
  isAdmin: boolean;
  previewMode: boolean;
  onEnablePreviewMode: () => void;
  onDisablePreviewMode: () => void;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  menuItems: MenuItem[];
  offers: Offer[];
  settings: RestaurantSettings;
  orders: Order[];
  hasFirestoreCatalog: boolean;
  onSeedCatalog: () => Promise<void>;
  onSaveMenuItem: (item: MenuItem) => Promise<void>;
  onDeleteMenuItem: (itemId: string) => Promise<void>;
  onSaveOffer: (offer: Offer) => Promise<void>;
  onDeleteOffer: (offerId: string) => Promise<void>;
  onSaveSettings: (settings: RestaurantSettings) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
}

const IMAGE_PRESETS = [
  { key: 'pizza', label: 'صورة بيتزا' },
  { key: 'burger', label: 'صورة سماش برجر' },
  { key: 'fried-chicken', label: 'صورة فرايد تشيكن' },
  { key: 'shawarma', label: 'صورة كريب / شاورما' },
  { key: 'pasta-feteer', label: 'صورة فطائر / باستا' },
];

type AdminTab = 'menu' | 'offers' | 'settings' | 'orders';

export function AdminDashboard({
  user,
  isAdmin,
  previewMode,
  onEnablePreviewMode,
  onDisablePreviewMode,
  onSignInGoogle,
  onSignOut,
  menuItems,
  offers,
  settings,
  orders,
  hasFirestoreCatalog,
  onSeedCatalog,
  onSaveMenuItem,
  onDeleteMenuItem,
  onSaveOffer,
  onDeleteOffer,
  onSaveSettings,
  onUpdateOrderStatus,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('menu');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Menu Item Editor state
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [confirmDeleteItemId, setConfirmDeleteItemId] = useState<string | null>(null);

  // Offer Editor state
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [confirmDeleteOfferId, setConfirmDeleteOfferId] = useState<string | null>(null);

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<RestaurantSettings>(settings);

  // Sync settings draft when switching to settings tab
  const openSettingsTab = () => {
    setSettingsDraft(settings);
    setActiveTab('settings');
  };

  const notify = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const canAccessPanel = isAdmin || previewMode;

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems
      .filter((item) => {
        if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) return false;
        if (q && !item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [menuItems, categoryFilter, searchQuery]);

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setBusy(true);
    try {
      await onSignInGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'تعذر تسجيل الدخول بحساب Google. حاول مرة أخرى.'
      );
    } finally {
      setBusy(false);
    }
  };

  const openNewMenuItem = () => {
    const defaultCat: CategoryId = categoryFilter === 'all' ? 'pizza' : categoryFilter;
    const catMeta = MENU_CATEGORIES.find((c) => c.id === defaultCat);
    setEditingItem({
      id: `item-${Date.now()}`,
      categoryId: defaultCat,
      name: '',
      description: '',
      variants: [{ label: 'عادي', price: 100 }],
      imageKey: catMeta?.imageKey ?? 'pizza',
      featured: false,
      available: true,
      sortOrder: menuItems.length + 1,
    });
  };

  const handleSaveItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name.trim()) return;
    setBusy(true);
    try {
      await onSaveMenuItem({
        ...editingItem,
        name: editingItem.name.trim(),
        description: editingItem.description.trim(),
        variants: editingItem.variants.filter((v) => v.label.trim() && v.price > 0),
      });
      setEditingItem(null);
      notify('تم حفظ الصنف وتحديث المنيو بنجاح');
    } catch {
      notify('حدث خطأ أثناء حفظ الصنف');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOffer || !editingOffer.title.trim()) return;
    setBusy(true);
    try {
      await onSaveOffer({
        ...editingOffer,
        title: editingOffer.title.trim(),
        description: editingOffer.description.trim(),
      });
      setEditingOffer(null);
      notify('تم حفظ العرض بنجاح');
    } catch {
      notify('حدث خطأ أثناء حفظ العرض');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSaveSettings(settingsDraft);
      notify('تم حفظ بيانات المطعم والسوشيال ميديا بنجاح');
    } catch {
      notify('حدث خطأ أثناء حفظ بيانات المطعم');
    } finally {
      setBusy(false);
    }
  };

  // --- AUTH GATE ---
  if (!canAccessPanel) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 sm:py-24">
        <div className="freeze-card rounded-3xl p-8 space-y-6 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F5820D]/15 border border-[#F5820D]/50 flex items-center justify-center text-[#F5820D]">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-black text-white">لوحة تحكم مدير مطعم فريز</h1>
            <p className="font-body text-sm text-stone-400 leading-relaxed">
              سجّل الدخول بحساب المدير لتعديل أسماء الأصناف، الأسعار، العروض، العنوان، أرقام الهاتف، وصفحات السوشيال ميديا ومتابعة طلبات العملاء.
            </p>
          </div>

          {user && !isAdmin && (
            <div className="rounded-xl bg-amber-950/50 border border-[#F5820D]/40 p-3.5 text-xs text-amber-200 space-y-2">
              <p>
                الحساب الحالي ({user.email}) غير مصرح له بصلاحيات المدير في قاعدة البيانات.
              </p>
              <button
                type="button"
                onClick={onSignOut}
                className="underline font-bold text-[#F5820D] cursor-pointer"
              >
                تسجيل الخروج وتبديل الحساب
              </button>
            </div>
          )}

          {authError && (
            <div className="rounded-xl bg-red-950/60 border border-red-500/40 p-3 text-xs text-red-200">
              {authError}
            </div>
          )}

          <div className="space-y-3 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleLogin}
              className="w-full py-3.5 px-5 rounded-xl bg-[#F5820D] hover:bg-[#FF9F1C] disabled:opacity-60 text-black font-black text-sm transition-colors cursor-pointer"
            >
              {busy ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول بحساب المدير (Google)'}
            </button>

            <button
              type="button"
              onClick={onEnablePreviewMode}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#1A1614] border border-[#F5820D]/35 hover:border-[#F5820D] text-stone-200 hover:text-white font-bold text-xs transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4 text-[#F5820D]" />
              <span>دخول وضع المعاينة والتجربة الفورية</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED / PREVIEW DASHBOARD ---
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
      {/* Dashboard Header */}
      <div className="rounded-2xl border border-[#F5820D]/35 bg-[#141211] p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold text-[#F5820D]">
            {isAdmin ? `حساب المدير: ${user?.email}` : 'وضع المعاينة المحلية (تغييرات فورية للجلسة)'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            لوحة تحكم {settings.nameAr}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && !hasFirestoreCatalog && (
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await onSeedCatalog();
                  notify('تم رفع المنيو الافتراضي الكامل إلى قاعدة البيانات');
                } finally {
                  setBusy(false);
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span>رفع المنيو الكامل لقاعدة البيانات</span>
            </button>
          )}

          {previewMode && !isAdmin && (
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="px-4 py-2.5 rounded-xl bg-[#F5820D] hover:bg-[#FF9F1C] text-black font-extrabold text-xs cursor-pointer"
            >
              ربط بحساب المدير للحفظ الدائم
            </button>
          )}

          <button
            type="button"
            onClick={isAdmin ? onSignOut : onDisablePreviewMode}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1D1816] border border-white/15 hover:border-red-400 text-stone-300 hover:text-red-300 font-bold text-xs transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {statusNotice && (
        <div
          role="status"
          className="rounded-xl bg-emerald-950/70 border border-emerald-500/40 px-4 py-3 text-sm font-bold text-emerald-300 flex items-center gap-2"
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="freeze-card rounded-2xl p-4">
          <p className="text-xs text-stone-400 font-bold">إجمالي أصناف المنيو</p>
          <p className="text-2xl font-black text-white mt-1 tabular-nums">{menuItems.length}</p>
        </div>
        <div className="freeze-card rounded-2xl p-4">
          <p className="text-xs text-stone-400 font-bold">العروض النشطة</p>
          <p className="text-2xl font-black text-[#F5820D] mt-1 tabular-nums">
            {offers.filter((o) => o.active).length}
          </p>
        </div>
        <div className="freeze-card rounded-2xl p-4">
          <p className="text-xs text-stone-400 font-bold">الطلبات الواردة</p>
          <p className="text-2xl font-black text-white mt-1 tabular-nums">{orders.length}</p>
        </div>
        <div className="freeze-card rounded-2xl p-4">
          <p className="text-xs text-stone-400 font-bold">رسوم التوصيل الحالية</p>
          <p className="text-2xl font-black text-[#F5820D] mt-1 tabular-nums">
            {settings.deliveryFee} ج.م
          </p>
        </div>
      </div>

      {/* Dashboard Navigation Tabs */}
      <div
        role="tablist"
        aria-label="أقسام لوحة المدير"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'menu'}
          onClick={() => setActiveTab('menu')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer ${
            activeTab === 'menu'
              ? 'bg-[#F5820D] text-black'
              : 'bg-[#161312] text-stone-300 border border-[#F5820D]/25 hover:border-[#F5820D]'
          }`}
        >
          <UtensilsCrossed className="w-4 h-4" />
          <span>إدارة المنيو والأسعار</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'offers'}
          onClick={() => setActiveTab('offers')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer ${
            activeTab === 'offers'
              ? 'bg-[#F5820D] text-black'
              : 'bg-[#161312] text-stone-300 border border-[#F5820D]/25 hover:border-[#F5820D]'
          }`}
        >
          <Flame className="w-4 h-4" />
          <span>إدارة العروض</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'settings'}
          onClick={openSettingsTab}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-[#F5820D] text-black'
              : 'bg-[#161312] text-stone-300 border border-[#F5820D]/25 hover:border-[#F5820D]'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>بيانات المطعم والسوشيال ميديا</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'orders'}
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer ${
            activeTab === 'orders'
              ? 'bg-[#F5820D] text-black'
              : 'bg-[#161312] text-stone-300 border border-[#F5820D]/25 hover:border-[#F5820D]'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>الطلبات الواردة ({orders.length})</span>
        </button>
      </div>

      {/* TAB 1: MENU MANAGEMENT */}
      {activeTab === 'menu' && (
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-[#141211] border border-[#F5820D]/25 rounded-2xl p-3.5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#F5820D] absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن صنف لتعديل اسمه أو سعره..."
                  aria-label="بحث في أصناف المنيو"
                  className="w-full pr-9 pl-3 py-2 rounded-xl bg-[#0D0B0A] border border-white/10 focus:border-[#F5820D] focus:outline-none text-sm text-white"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as CategoryId | 'all')}
                aria-label="تصفية حسب القسم"
                className="px-3.5 py-2 rounded-xl bg-[#0D0B0A] border border-white/10 focus:border-[#F5820D] text-sm text-white font-bold"
              >
                <option value="all">جميع الأقسام</option>
                {MENU_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameAr}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={openNewMenuItem}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#F5820D] hover:bg-[#FF9F1C] text-black font-black text-xs sm:text-sm whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة صنف جديد</span>
            </button>
          </div>

          {/* Menu Items Management Table */}
          <div className="rounded-2xl border border-[#F5820D]/30 bg-[#12100F] overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-[#F5820D]/25 bg-[#191513] text-xs font-extrabold text-[#F5820D]">
                  <th className="py-3.5 px-4">الصنف</th>
                  <th className="py-3.5 px-4">القسم</th>
                  <th className="py-3.5 px-4">الأحجام والأسعار</th>
                  <th className="py-3.5 px-4">الحالة</th>
                  <th className="py-3.5 px-4 text-left">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-sm">
                {filteredMenu.map((item) => {
                  const catName =
                    MENU_CATEGORIES.find((c) => c.id === item.categoryId)?.nameAr ??
                    item.categoryId;
                  return (
                    <tr key={item.id} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 px-4">
                        <p className="font-extrabold text-white">{item.name}</p>
                        {item.featured && (
                          <span className="text-[11px] font-bold text-[#F5820D]">
                            ★ يظهر في أشهر أطباقنا
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-stone-300 font-bold text-xs whitespace-nowrap">
                        {catName}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-2 text-xs">
                          {item.variants.map((v, i) => (
                            <span
                              key={`${item.id}-var-${i}`}
                              className="text-stone-300 tabular-nums"
                            >
                              {v.label}:{' '}
                              <strong className="text-[#F5820D]">{v.price} ج.م</strong>
                              {i < item.variants.length - 1 ? ' · ' : ''}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-extrabold ${
                            item.available ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {item.available ? 'متاح' : 'غير متاح'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-left whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingItem({ ...item, variants: [...item.variants] })}
                            aria-label={`تعديل ${item.name}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D1816] border border-[#F5820D]/40 hover:bg-[#F5820D] hover:text-black text-white text-xs font-bold transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>تعديل</span>
                          </button>

                          {confirmDeleteItemId === item.id ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await onDeleteMenuItem(item.id);
                                setConfirmDeleteItemId(null);
                                notify(`تم حذف "${item.name}" من المنيو`);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                            >
                              تأكيد الحذف
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteItemId(item.id)}
                              aria-label={`حذف ${item.name}`}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-red-400 hover:bg-red-950/40 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: OFFERS MANAGEMENT */}
      {activeTab === 'offers' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-white">العروض والكومبو الحالية</h2>
            <button
              type="button"
              onClick={() =>
                setEditingOffer({
                  id: `offer-${Date.now()}`,
                  title: '',
                  description: '',
                  originalPrice: 250,
                  offerPrice: 199,
                  badgeText: 'عرض خاص',
                  imageKey: 'burger',
                  active: true,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5820D] hover:bg-[#FF9F1C] text-black font-black text-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة عرض جديد</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="freeze-card rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-extrabold ${
                        offer.active ? 'text-emerald-400' : 'text-stone-500'
                      }`}
                    >
                      {offer.active ? 'نشط' : 'متوقف'}
                    </span>
                    <span className="text-xs font-bold text-[#F5820D]">{offer.badgeText}</span>
                  </div>
                  <h3 className="text-lg font-black text-white">{offer.title}</h3>
                  <p className="text-xs text-stone-400 font-body">{offer.description}</p>
                  <p className="text-sm font-extrabold text-[#F5820D] tabular-nums">
                    {offer.offerPrice} ج.م{' '}
                    <span className="text-xs text-stone-500 line-through">
                      {offer.originalPrice} ج.م
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setEditingOffer({ ...offer })}
                    className="flex-1 py-2 rounded-xl bg-[#1D1816] border border-[#F5820D]/40 hover:bg-[#F5820D] hover:text-black text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    تعديل العرض
                  </button>
                  {confirmDeleteOfferId === offer.id ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await onDeleteOffer(offer.id);
                        setConfirmDeleteOfferId(null);
                        notify('تم حذف العرض');
                      }}
                      className="px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                    >
                      تأكيد
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteOfferId(offer.id)}
                      aria-label={`حذف ${offer.title}`}
                      className="p-2 rounded-xl text-stone-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: RESTAURANT INFO & SOCIAL MEDIA */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettingsSubmit}
          className="rounded-2xl border border-[#F5820D]/30 bg-[#141211] p-6 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="set-name-ar" className="block text-xs font-bold text-stone-300">
                اسم المطعم (بالعربية)
              </label>
              <input
                id="set-name-ar"
                type="text"
                value={settingsDraft.nameAr}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, nameAr: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-name-en" className="block text-xs font-bold text-stone-300">
                اسم المطعم (بالإنجليزية)
              </label>
              <input
                id="set-name-en"
                type="text"
                dir="ltr"
                value={settingsDraft.nameEn}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, nameEn: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white text-right"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-slogan-ar" className="block text-xs font-bold text-stone-300">
                الشعار الرئيسي (Hero Slogan)
              </label>
              <input
                id="set-slogan-ar"
                type="text"
                value={settingsDraft.sloganAr}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, sloganAr: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-hours" className="block text-xs font-bold text-stone-300">
                مواعيد العمل
              </label>
              <input
                id="set-hours"
                type="text"
                value={settingsDraft.workingHours}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, workingHours: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-phone1" className="block text-xs font-bold text-stone-300">
                رقم الهاتف الأساسي
              </label>
              <input
                id="set-phone1"
                type="text"
                dir="ltr"
                value={settingsDraft.phonePrimary}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, phonePrimary: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white text-right tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-phone2" className="block text-xs font-bold text-stone-300">
                رقم هاتف إضافي (اختياري)
              </label>
              <input
                id="set-phone2"
                type="text"
                dir="ltr"
                value={settingsDraft.phoneSecondary}
                onChange={(e) =>
                  setSettingsDraft((s) => ({ ...s, phoneSecondary: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white text-right tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-whatsapp" className="block text-xs font-bold text-stone-300">
                رقم واتساب الطلبات (بكود الدولة مثال: 201031335150)
              </label>
              <input
                id="set-whatsapp"
                type="text"
                dir="ltr"
                value={settingsDraft.whatsapp}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, whatsapp: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white text-right tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-city" className="block text-xs font-bold text-stone-300">
                المدينة / المحافظة
              </label>
              <input
                id="set-city"
                type="text"
                value={settingsDraft.city}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, city: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="set-address" className="block text-xs font-bold text-stone-300">
                العنوان التفصيلي للمطعم
              </label>
              <input
                id="set-address"
                type="text"
                value={settingsDraft.address}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, address: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-delivery-fee" className="block text-xs font-bold text-stone-300">
                رسوم التوصيل (ج.م)
              </label>
              <input
                id="set-delivery-fee"
                type="number"
                min={0}
                max={500}
                value={settingsDraft.deliveryFee}
                onChange={(e) =>
                  setSettingsDraft((s) => ({ ...s, deliveryFee: Number(e.target.value) || 0 }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-free-min" className="block text-xs font-bold text-stone-300">
                الحد الأدنى للتوصيل المجاني (ج.م)
              </label>
              <input
                id="set-free-min"
                type="number"
                min={0}
                max={5000}
                value={settingsDraft.freeDeliveryMin}
                onChange={(e) =>
                  setSettingsDraft((s) => ({ ...s, freeDeliveryMin: Number(e.target.value) || 0 }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white tabular-nums"
              />
            </div>

            {/* Social Media Links */}
            <div className="space-y-1.5">
              <label htmlFor="set-facebook" className="block text-xs font-bold text-stone-300">
                رابط صفحة فيسبوك
              </label>
              <input
                id="set-facebook"
                type="url"
                dir="ltr"
                value={settingsDraft.facebookUrl}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, facebookUrl: e.target.value }))}
                placeholder="https://facebook.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white text-right"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-instagram" className="block text-xs font-bold text-stone-300">
                رابط صفحة إنستجرام
              </label>
              <input
                id="set-instagram"
                type="url"
                dir="ltr"
                value={settingsDraft.instagramUrl}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, instagramUrl: e.target.value }))}
                placeholder="https://instagram.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white text-right"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-tiktok" className="block text-xs font-bold text-stone-300">
                رابط صفحة تيك توك
              </label>
              <input
                id="set-tiktok"
                type="url"
                dir="ltr"
                value={settingsDraft.tiktokUrl}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, tiktokUrl: e.target.value }))}
                placeholder="https://tiktok.com/@..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white text-right"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-maps" className="block text-xs font-bold text-stone-300">
                رابط خرائط جوجل (Google Maps)
              </label>
              <input
                id="set-maps"
                type="url"
                dir="ltr"
                value={settingsDraft.mapsUrl}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, mapsUrl: e.target.value }))}
                placeholder="https://maps.google.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white text-right"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="set-about" className="block text-xs font-bold text-stone-300">
                نبذة عن المطعم
              </label>
              <textarea
                id="set-about"
                rows={3}
                value={settingsDraft.aboutText}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, aboutText: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#F5820D] hover:bg-[#FF9F1C] disabled:opacity-60 text-black font-black text-sm cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{busy ? 'جاري الحفظ...' : 'حفظ بيانات المطعم'}</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: INCOMING ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-[#F5820D]/25 bg-[#141211] p-12 text-center space-y-2">
              <p className="text-base font-extrabold text-white">لا توجد طلبات واردة بعد</p>
              <p className="text-xs text-stone-400">
                بمجرد أن يقوم العميل بإتمام طلب من المنيو سيظهر هنا فوراً مع تفاصيله.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="freeze-card rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                    <div>
                      <p className="text-sm font-black text-[#F5820D] tabular-nums" dir="ltr">
                        {order.orderNumber}
                      </p>
                      <h3 className="text-base font-extrabold text-white mt-0.5">
                        {order.customerName} ·{' '}
                        <span className="text-stone-300 tabular-nums" dir="ltr">
                          {order.customerPhone}
                        </span>
                      </h3>
                      <p className="text-xs text-stone-400 mt-0.5">
                        {order.deliveryType === 'delivery'
                          ? `توصيل: ${order.address}`
                          : 'استلام من الفرع'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <select
                        value={order.status}
                        aria-label={`تغيير حالة الطلب ${order.orderNumber}`}
                        onChange={async (e) => {
                          await onUpdateOrderStatus(order.id, e.target.value as OrderStatus);
                          notify(`تم تحديث حالة الطلب ${order.orderNumber}`);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#0D0B0A] border border-[#F5820D]/40 text-xs font-extrabold text-white"
                      >
                        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                          <option key={st} value={st}>
                            {ORDER_STATUS_LABELS[st]}
                          </option>
                        ))}
                      </select>

                      <span className="text-lg font-black text-[#F5820D] tabular-nums whitespace-nowrap">
                        {order.total} ج.م
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-1.5 text-xs text-stone-300">
                    {order.items.map((it, idx) => (
                      <li key={`${order.id}-${idx}`} className="flex justify-between">
                        <span>
                          • {it.name} ({it.variantLabel}) × {it.quantity}
                        </span>
                        <span className="tabular-nums font-bold">
                          {it.unitPrice * it.quantity} ج.م
                        </span>
                      </li>
                    ))}
                  </ul>

                  {order.notes && (
                    <p className="text-xs text-amber-200/90 bg-black/40 rounded-lg px-3 py-2">
                      ملاحظات العميل: {order.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL: EDIT / CREATE MENU ITEM */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="تعديل صنف في المنيو"
        >
          <form
            onSubmit={handleSaveItemSubmit}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#141211] border border-[#F5820D]/50 p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-black text-white">
                {menuItems.some((m) => m.id === editingItem.id)
                  ? 'تعديل صنف في المنيو'
                  : 'إضافة صنف جديد'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                aria-label="إغلاق نافذة التعديل"
                className="p-1.5 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="edit-item-name" className="block text-xs font-bold text-stone-300">
                  اسم الصنف *
                </label>
                <input
                  id="edit-item-name"
                  type="text"
                  required
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="edit-item-cat" className="block text-xs font-bold text-stone-300">
                  القسم
                </label>
                <select
                  id="edit-item-cat"
                  value={editingItem.categoryId}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, categoryId: e.target.value as CategoryId })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white font-bold"
                >
                  {MENU_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameAr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="edit-item-desc" className="block text-xs font-bold text-stone-300">
                  الوصف والمكونات
                </label>
                <textarea
                  id="edit-item-desc"
                  rows={2}
                  value={editingItem.description}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="edit-item-img" className="block text-xs font-bold text-stone-300">
                  صورة الصنف
                </label>
                <select
                  id="edit-item-img"
                  value={editingItem.imageKey}
                  onChange={(e) => setEditingItem({ ...editingItem, imageKey: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 focus:border-[#F5820D] text-sm text-white"
                >
                  {IMAGE_PRESETS.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-5 pt-5">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-stone-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.available}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, available: e.target.checked })
                    }
                    className="accent-[#F5820D] w-4 h-4"
                  />
                  <span>متاح للطلب</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-stone-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.featured}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, featured: e.target.checked })
                    }
                    className="accent-[#F5820D] w-4 h-4"
                  />
                  <span>في أشهر أطباقنا</span>
                </label>
              </div>
            </div>

            {/* Variants (Sizes & Prices) */}
            <div className="space-y-3 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#F5820D]">
                  الأحجام والأسعار (ج.م)
                </span>
                {editingItem.variants.length < 6 && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditingItem({
                        ...editingItem,
                        variants: [...editingItem.variants, { label: 'كبير', price: 150 }],
                      })
                    }
                    className="text-xs font-bold text-[#F5820D] hover:underline cursor-pointer"
                  >
                    + إضافة حجم
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {editingItem.variants.map((variant: MenuVariant, idx: number) => (
                  <div key={idx} className="flex items-center gap-2.5">
                    <input
                      type="text"
                      value={variant.label}
                      aria-label={`اسم الحجم ${idx + 1}`}
                      onChange={(e) => {
                        const next = [...editingItem.variants];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setEditingItem({ ...editingItem, variants: next });
                      }}
                      placeholder="الحجم (مثال: وسط)"
                      className="flex-1 px-3 py-2 rounded-xl bg-[#0D0B0A] border border-white/15 text-sm text-white"
                    />
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={variant.price}
                      aria-label={`سعر الحجم ${idx + 1}`}
                      onChange={(e) => {
                        const next = [...editingItem.variants];
                        next[idx] = { ...next[idx], price: Number(e.target.value) || 0 };
                        setEditingItem({ ...editingItem, variants: next });
                      }}
                      className="w-28 px-3 py-2 rounded-xl bg-[#0D0B0A] border border-white/15 text-sm text-white tabular-nums"
                    />
                    {editingItem.variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = editingItem.variants.filter((_, i) => i !== idx);
                          setEditingItem({ ...editingItem, variants: next });
                        }}
                        aria-label={`حذف الحجم ${idx + 1}`}
                        className="p-2 text-stone-400 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2.5 rounded-xl bg-[#1D1816] text-stone-300 text-xs font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-6 py-2.5 rounded-xl bg-[#F5820D] hover:bg-[#FF9F1C] text-black font-black text-xs cursor-pointer"
              >
                حفظ التعديلات
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: EDIT / CREATE OFFER */}
      {editingOffer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="تعديل عرض"
        >
          <form
            onSubmit={handleSaveOfferSubmit}
            className="w-full max-w-lg rounded-2xl bg-[#141211] border border-[#F5820D]/50 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-black text-white">بيانات العرض</h2>
              <button
                type="button"
                onClick={() => setEditingOffer(null)}
                aria-label="إغلاق"
                className="p-1.5 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="offer-title" className="block text-xs font-bold text-stone-300 mb-1">
                  عنوان العرض *
                </label>
                <input
                  id="offer-title"
                  type="text"
                  required
                  value={editingOffer.title}
                  onChange={(e) => setEditingOffer({ ...editingOffer, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="offer-desc" className="block text-xs font-bold text-stone-300 mb-1">
                  محتويات العرض *
                </label>
                <textarea
                  id="offer-desc"
                  rows={2}
                  required
                  value={editingOffer.description}
                  onChange={(e) =>
                    setEditingOffer({ ...editingOffer, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/15 text-sm text-white resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="offer-orig" className="block text-xs font-bold text-stone-300 mb-1">
                    السعر قبل الخصم
                  </label>
                  <input
                    id="offer-orig"
                    type="number"
                    min={1}
                    value={editingOffer.originalPrice}
                    onChange={(e) =>
                      setEditingOffer({
                        ...editingOffer,
                        originalPrice: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#0D0B0A] border border-white/15 text-sm text-white tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="offer-price" className="block text-xs font-bold text-stone-300 mb-1">
                    سعر العرض (ج.م)
                  </label>
                  <input
                    id="offer-price"
                    type="number"
                    min={1}
                    value={editingOffer.offerPrice}
                    onChange={(e) =>
                      setEditingOffer({
                        ...editingOffer,
                        offerPrice: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#0D0B0A] border border-white/15 text-sm text-white tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="offer-badge" className="block text-xs font-bold text-stone-300 mb-1">
                    نص الشارة (مثال: وفر 50 ج.م)
                  </label>
                  <input
                    id="offer-badge"
                    type="text"
                    value={editingOffer.badgeText}
                    onChange={(e) =>
                      setEditingOffer({ ...editingOffer, badgeText: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#0D0B0A] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label htmlFor="offer-img" className="block text-xs font-bold text-stone-300 mb-1">
                    الصورة
                  </label>
                  <select
                    id="offer-img"
                    value={editingOffer.imageKey}
                    onChange={(e) => setEditingOffer({ ...editingOffer, imageKey: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0D0B0A] border border-white/15 text-sm text-white"
                  >
                    {IMAGE_PRESETS.map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-stone-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={editingOffer.active}
                  onChange={(e) => setEditingOffer({ ...editingOffer, active: e.target.checked })}
                  className="accent-[#F5820D] w-4 h-4"
                />
                <span>عرض نشط ويظهر للعملاء</span>
              </label>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setEditingOffer(null)}
                className="px-4 py-2.5 rounded-xl bg-[#1D1816] text-stone-300 text-xs font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-6 py-2.5 rounded-xl bg-[#F5820D] hover:bg-[#FF9F1C] text-black font-black text-xs cursor-pointer"
              >
                حفظ العرض
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
