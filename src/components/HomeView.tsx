import React, { useState } from 'react';
import {
  ChefHat,
  Check,
  ChevronLeft,
  Flame,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import {
  ActiveView,
  CategoryId,
  MenuItem,
  Offer,
  RestaurantSettings,
} from '../types/restaurant';
import { IMAGE_ASSETS, MENU_CATEGORIES, resolveImageSrc } from '../data/seedMenu';
import { getItemMinPrice } from '../utils/orderMath';
import { CategoryIcon, HeroBrushUnderline } from './BrandIcons';

interface HomeViewProps {
  settings: RestaurantSettings;
  menuItems: MenuItem[];
  offers: Offer[];
  onNavigate: (view: ActiveView) => void;
  onSelectCategory: (categoryId: CategoryId) => void;
  onQuickAdd: (item: MenuItem, variantIndex?: number) => void;
}

export function HomeView({
  settings,
  menuItems,
  offers,
  onNavigate,
  onSelectCategory,
  onQuickAdd,
}: HomeViewProps) {
  const [addedId, setAddedId] = useState<string | null>(null);

  // Pick up to 3 featured available dishes (matching Image 1's 3 dishes + 1 promo card grid)
  const featuredItems = menuItems
    .filter((m) => m.available && m.featured)
    .slice(0, 3);
  const signatureDishes =
    featuredItems.length >= 3
      ? featuredItems
      : menuItems.filter((m) => m.available).slice(0, 3);

  const activeOffersCount = offers.filter((o) => o.active).length;

  // Split Arabic slogan cleanly for two-tone visual hierarchy (matching Image 1)
  const sloganParts = settings.sloganAr.includes('..')
    ? settings.sloganAr.split('..').map((s) => s.trim())
    : [settings.sloganAr, ''];

  const handleQuickAdd = (item: MenuItem) => {
    onQuickAdd(item, 0);
    setAddedId(item.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === item.id ? null : prev));
    }, 1200);
  };

  return (
    <div className="space-y-14 sm:space-y-18 pb-6">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#F5820D]/25 bg-[#09090B]">
        {/* Full-bleed dark-lit background food visual */}
        <div className="absolute inset-0">
          <img
            src={IMAGE_ASSETS.hero}
            alt="سماش برجر وبيتزا مطعم فريز الساخنة"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-left sm:object-center opacity-80"
          />
          {/* Measured RTL contrast scrim so Arabic headline is razor sharp while burger & pizza shine */}
          <div className="absolute inset-0 bg-gradient-to-l from-[#09090B]/95 via-[#09090B]/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-[#09090B]/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="max-w-xl space-y-6">
            <p className="text-sm font-bold text-[#FF9F1C] tracking-wide">
              {settings.nameAr} · {settings.workingHours}
            </p>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.18] text-balance">
              <span className="block text-white">
                {sloganParts[0]}
                {sloganParts[1] ? ' ..' : ''}
              </span>
              {sloganParts[1] && (
                <span className="block text-[#F5820D] mt-1">
                  {sloganParts[1]}
                </span>
              )}
            </h1>

            <HeroBrushUnderline />

            <p className="font-body text-base sm:text-lg text-stone-300 leading-relaxed max-w-xl">
              بيتزا مخبوزة فريش، سماش برجر لحم صافي، فرايد تشيكن مقرمش، كريب وفطائر شرقي — كلها بتوصلك ساخنة لحد باب البيت.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#F5820D] hover:bg-[#FF9F1C] active:scale-[0.98] text-black font-black text-base transition-all shadow-[0_10px_30px_-6px_rgba(245,130,13,0.65)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ShoppingCart className="w-5 h-5" strokeWidth={2.5} />
                <span>اطلب الآن</span>
              </button>

              <a
                href={`tel:${settings.phonePrimary}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#161312]/90 border border-[#F5820D]/40 hover:border-[#F5820D] text-white font-bold text-sm sm:text-base transition-colors"
              >
                <Phone className="w-4 h-4 text-[#F5820D]" />
                <span dir="ltr" className="tabular-nums">
                  {settings.phonePrimary}
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORY QUICK-JUMP BAR (Directly echoing Freeze visual identity) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-10">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {MENU_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="group freeze-card rounded-2xl px-3 py-4 flex flex-col items-center justify-center gap-2 text-center hover:-translate-y-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5820D]"
            >
              <CategoryIcon
                categoryId={cat.id}
                className="w-9 h-9 transition-transform duration-200 group-hover:scale-110"
              />
              <span className="text-sm font-extrabold text-white group-hover:text-[#FF9F1C] transition-colors whitespace-nowrap">
                {cat.nameAr}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. SIGNATURE DISHES + OFFERS PROMO CARD ("أشهر أطباقنا") */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center justify-center gap-4">
          <span className="freeze-title-line flex-1 max-w-44" aria-hidden="true" />
          <h2 className="text-2xl sm:text-3xl font-black text-[#F5820D] whitespace-nowrap">
            أشهر أطباقنا
          </h2>
          <span className="freeze-title-line flex-1 max-w-44" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {signatureDishes.map((dish) => {
            const minPrice = getItemMinPrice(dish);
            const isAdded = addedId === dish.id;
            return (
              <article
                key={dish.id}
                className="freeze-card rounded-2xl overflow-hidden flex flex-col hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] bg-[#1A1614] overflow-hidden">
                  <img
                    src={resolveImageSrc(dish.imageKey)}
                    alt={dish.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#100E0D] via-[#100E0D]/70 to-transparent" />
                  <h3 className="absolute bottom-2.5 right-4 left-4 text-lg font-extrabold text-white truncate">
                    {dish.name}
                  </h3>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <p className="font-body text-xs text-stone-400 line-clamp-2 leading-relaxed">
                    {dish.description}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(dish)}
                      aria-label={`أضف ${dish.name} إلى الطلب`}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold text-xs transition-all whitespace-nowrap cursor-pointer ${
                        isAdded
                          ? 'bg-emerald-500 text-black'
                          : 'bg-[#F5820D] hover:bg-[#FF9F1C] text-black'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4" strokeWidth={2.8} />
                          <span>تمت الإضافة</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-3.5 h-3.5" strokeWidth={2.5} />
                          <span>اطلب الآن</span>
                        </>
                      )}
                    </button>

                    <div className="text-left" dir="ltr">
                      <span className="text-xl font-black text-[#F5820D] tabular-nums">
                        {minPrice}
                      </span>
                      <span className="text-xs font-bold text-stone-300 ml-1">
                        EGP
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}

          {/* Fiery Promotional Offers Card (Directly mirroring Image 1's brush-splatter card) */}
          <div className="relative rounded-2xl overflow-hidden border border-[#F5820D] bg-gradient-to-br from-[#F5820D] via-[#B45309] to-[#140F0D] p-6 flex flex-col justify-between min-h-[280px] shadow-[0_14px_34px_-10px_rgba(245,130,13,0.45)]">
            <div className="absolute -left-10 -top-10 w-44 h-44 rounded-full bg-black/35 blur-2xl pointer-events-none" />
            <div className="relative space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-black/90">
                <Flame className="w-4 h-4 fill-black" />
                <span>{activeOffersCount} عروض متاحة اليوم</span>
              </div>
              <h3 className="text-3xl font-black text-white leading-tight drop-shadow-sm">
                عروض مميزة
                <span className="block text-xl font-extrabold text-amber-100 mt-1">
                  بأفضل الأسعار
                </span>
              </h3>
              <p className="font-body text-sm text-white/90 leading-relaxed">
                وجبات كومبو فريز للصحاب والعائلة بخصومات حقيقية وطعم لا يُقاوم.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('offers')}
              className="relative mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-black hover:bg-stone-900 text-[#F5820D] font-extrabold text-sm transition-colors cursor-pointer"
            >
              <span>اكتشف العروض</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl border border-[#F5820D]/50 bg-[#161312] hover:bg-[#F5820D] hover:text-black text-white font-extrabold text-sm transition-all cursor-pointer"
          >
            <span>استعرض المنيو الكامل ({menuItems.filter((i) => i.available).length} صنف)</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4. TRUST STRIP & BRAND SLOGAN (Mirroring bottom bar in Image 1) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#F5820D]/35 bg-[#12100F] px-6 py-5 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-6 w-full lg:w-auto">
            <div className="flex items-center justify-center gap-3">
              <Truck className="w-7 h-7 text-[#F5820D] shrink-0" strokeWidth={2} />
              <div>
                <p className="font-extrabold text-white text-sm">توصيل سريع</p>
                <p className="text-xs text-stone-400 tabular-nums">{settings.deliveryTimeText}</p>
              </div>
            </div>
            <span className="hidden sm:block w-px h-9 bg-[#F5820D]/35" aria-hidden="true" />
            <div className="flex items-center justify-center gap-3">
              <ShieldCheck className="w-7 h-7 text-[#F5820D] shrink-0" strokeWidth={2} />
              <div>
                <p className="font-extrabold text-white text-sm">جودة مضمونة</p>
                <p className="text-xs text-stone-400">تحضير فوري عند الطلب</p>
              </div>
            </div>
            <span className="hidden sm:block w-px h-9 bg-[#F5820D]/35" aria-hidden="true" />
            <div className="flex items-center justify-center gap-3">
              <ChefHat className="w-7 h-7 text-[#F5820D] shrink-0" strokeWidth={2} />
              <div>
                <p className="font-extrabold text-white text-sm">مكونات طازجة</p>
                <p className="text-xs text-stone-400">عجينة يومية ولحوم صافية</p>
              </div>
            </div>
          </div>

          <div className="text-center lg:text-left shrink-0" dir="ltr">
            <p className="font-brand text-2xl sm:text-3xl text-white">
              Freeze <span className="text-[#F5820D]">... Taste The Heat</span>
            </p>
          </div>
        </div>
      </section>

      {/* 5. ABOUT FREEZE WITH AUTHENTIC RESTAURANT NIGHT PHOTO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-3xl border border-[#F5820D]/25 bg-[#12100F] overflow-hidden">
          <div className="lg:col-span-5 relative min-h-[280px] bg-black">
            <img
              src={IMAGE_ASSETS.storefront}
              alt="لافتة مطعم فريز والفطير الطازج من الفرن"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-5">
            <p className="text-xs font-extrabold text-[#F5820D] tracking-wide">
              عن {settings.nameAr}
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-white leading-snug text-balance">
              نكهة فريز الأصلية من قلب الفرن لحد سفرتك
            </h2>
            <p className="font-body text-sm sm:text-base text-stone-300 leading-relaxed">
              {settings.aboutText}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10 text-sm">
              <div className="flex items-start gap-2.5 text-stone-300">
                <MapPin className="w-4 h-4 text-[#F5820D] shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-white">العنوان</p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {settings.address} — {settings.city}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-stone-300">
                <Phone className="w-4 h-4 text-[#F5820D] shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-white">للطلبات والاستفسار</p>
                  <p className="text-xs text-[#F5820D] font-bold mt-0.5 tabular-nums" dir="ltr">
                    {settings.phonePrimary}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
