import React, { useMemo, useState } from 'react';
import { Check, LayoutGrid, Plus, Search, ShoppingCart, Table2 } from 'lucide-react';
import { CategoryId, MenuItem } from '../types/restaurant';
import { MENU_CATEGORIES, resolveImageSrc } from '../data/seedMenu';
import { filterMenuItems } from '../utils/orderMath';
import { CategoryIcon } from './BrandIcons';

interface MenuViewProps {
  menuItems: MenuItem[];
  selectedCategory: CategoryId | 'all';
  onSelectCategory: (cat: CategoryId | 'all') => void;
  onAddToCart: (item: MenuItem, variantIndex: number) => void;
}

export function MenuView({
  menuItems,
  selectedCategory,
  onSelectCategory,
  onAddToCart,
}: MenuViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, number>>({});
  const [recentAddedKey, setRecentAddedKey] = useState<string | null>(null);

  const filteredItems = useMemo(
    () => filterMenuItems(menuItems, selectedCategory, searchQuery, false),
    [menuItems, selectedCategory, searchQuery]
  );

  const groupedByCategory = useMemo(() => {
    const groups: { category: (typeof MENU_CATEGORIES)[number]; items: MenuItem[] }[] = [];
    for (const cat of MENU_CATEGORIES) {
      if (selectedCategory !== 'all' && cat.id !== selectedCategory) continue;
      const items = filteredItems.filter((item) => item.categoryId === cat.id);
      if (items.length > 0) {
        groups.push({ category: cat, items });
      }
    }
    return groups;
  }, [filteredItems, selectedCategory]);

  const handleAdd = (item: MenuItem, variantIndex: number) => {
    onAddToCart(item, variantIndex);
    const key = `${item.id}_${variantIndex}`;
    setRecentAddedKey(key);
    window.setTimeout(() => {
      setRecentAddedKey((prev) => (prev === key ? null : prev));
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Header matching Freeze identity */}
      <div className="text-center space-y-3">
        <div className="flex items-center justify-center gap-4">
          <span className="freeze-title-line flex-1 max-w-40" aria-hidden="true" />
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            منيو <span className="text-[#F5820D]">مطعم فريز</span>
          </h1>
          <span className="freeze-title-line flex-1 max-w-40" aria-hidden="true" />
        </div>
        <p className="font-body text-sm sm:text-base text-stone-400">
          اختر الصنف والحجم المناسب وأضفه مباشرة إلى سلة طلبك — جميع الأسعار بالجنيه المصري
        </p>
      </div>

      {/* Controls Toolbar: Search + View Mode Switch */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#141211] border border-[#F5820D]/25 rounded-2xl p-3.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#F5820D] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في المنيو (مثال: تشيكن رانش، سماش، كريب، فطيرة...)"
            aria-label="ابحث في منيو مطعم فريز"
            className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/10 focus:border-[#F5820D] focus:outline-none text-sm text-white placeholder:text-stone-500"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-[#0D0B0A] p-1 rounded-xl border border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              viewMode === 'cards'
                ? 'bg-[#F5820D] text-black'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>عرض البطاقات</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              viewMode === 'table'
                ? 'bg-[#F5820D] text-black'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            <span>جدول الأسعار</span>
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="أقسام المنيو"
        className="flex items-center gap-2 overflow-x-auto pb-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          onClick={() => onSelectCategory('all')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#F5820D] text-black shadow-[0_6px_18px_-4px_rgba(245,130,13,0.5)]'
              : 'bg-[#161312] text-stone-200 border border-[#F5820D]/25 hover:border-[#F5820D]'
          }`}
        >
          الكل ({menuItems.filter((i) => i.available).length})
        </button>

        {MENU_CATEGORIES.map((cat) => {
          const count = menuItems.filter((i) => i.available && i.categoryId === cat.id).length;
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(cat.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#F5820D] text-black shadow-[0_6px_18px_-4px_rgba(245,130,13,0.5)]'
                  : 'bg-[#161312] text-stone-200 border border-[#F5820D]/25 hover:border-[#F5820D]'
              }`}
            >
              <span>{cat.nameAr}</span>
              <span className={`text-xs tabular-nums ${isActive ? 'text-black/75' : 'text-stone-400'}`}>
                ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Empty State */}
      {groupedByCategory.length === 0 ? (
        <div className="rounded-2xl border border-[#F5820D]/25 bg-[#141211] p-12 text-center space-y-3">
          <p className="text-lg font-bold text-white">لم يتم العثور على أصناف مطابقة</p>
          <p className="text-sm text-stone-400">
            جرّب البحث بكلمة أخرى أو عرض جميع أقسام المنيو.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onSelectCategory('all');
            }}
            className="px-5 py-2.5 rounded-xl bg-[#F5820D] text-black font-extrabold text-sm cursor-pointer"
          >
            عرض كل المنيو
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {groupedByCategory.map(({ category, items }) => (
            <section key={category.id} className="space-y-5">
              {/* Category Banner Strip */}
              <div className="relative rounded-2xl overflow-hidden border border-[#F5820D]/35 bg-[#151211] px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-[#0D0B0A] border border-[#F5820D]/40 flex items-center justify-center shrink-0">
                    <CategoryIcon categoryId={category.id} className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-white">
                      {category.nameAr}
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-400 font-body">
                      {category.subtitleAr}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#F5820D] tabular-nums relative z-10 whitespace-nowrap">
                  {items.length} أصناف
                </span>
              </div>

              {/* VIEW MODE 1: CARDS GRID */}
              {viewMode === 'cards' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {items.map((item) => {
                    const activeIdx = selectedVariants[item.id] ?? 0;
                    const safeIdx = Math.min(activeIdx, Math.max(0, item.variants.length - 1));
                    const activeVariant = item.variants[safeIdx] ?? { label: 'عادي', price: 0 };
                    const addedKey = `${item.id}_${safeIdx}`;
                    const isAdded = recentAddedKey === addedKey;

                    return (
                      <article
                        key={item.id}
                        className="freeze-card rounded-2xl overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <div className="relative aspect-[16/10] bg-[#1A1614] overflow-hidden">
                            <img
                              src={resolveImageSrc(item.imageKey)}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#141211] to-transparent" />
                          </div>

                          <div className="p-4 space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                                {item.name}
                              </h3>
                              <div className="text-left shrink-0" dir="ltr">
                                <span className="text-lg font-black text-[#F5820D] tabular-nums">
                                  {activeVariant.price}
                                </span>
                                <span className="text-[11px] font-bold text-stone-400 ml-1">
                                  EGP
                                </span>
                              </div>
                            </div>

                            {item.description && (
                              <p className="font-body text-xs text-stone-400 leading-relaxed line-clamp-2">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="px-4 pb-4 space-y-3">
                          {/* Size / Variant Selector */}
                          {item.variants.length > 1 && (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                              {item.variants.map((v, idx) => {
                                const selected = idx === safeIdx;
                                return (
                                  <button
                                    key={`${item.id}-${v.label}-${idx}`}
                                    type="button"
                                    onClick={() =>
                                      setSelectedVariants((prev) => ({ ...prev, [item.id]: idx }))
                                    }
                                    className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex flex-col items-center justify-center ${
                                      selected
                                        ? 'bg-[#F5820D] text-black'
                                        : 'bg-[#0D0B0A] text-stone-300 border border-white/10 hover:border-[#F5820D]/60'
                                    }`}
                                  >
                                    <span>{v.label}</span>
                                    <span className="tabular-nums text-[11px] font-extrabold">
                                      {v.price}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => handleAdd(item, safeIdx)}
                            aria-label={`أضف ${item.name} (${activeVariant.label}) بسعر ${activeVariant.price} جنيه`}
                            className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-extrabold text-sm transition-all cursor-pointer ${
                              isAdded
                                ? 'bg-emerald-500 text-black'
                                : 'bg-[#F5820D] hover:bg-[#FF9F1C] text-black'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-4 h-4" strokeWidth={2.8} />
                                <span>تمت الإضافة للسلة</span>
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="w-4 h-4" strokeWidth={2.5} />
                                <span>
                                  أضف للطلب
                                  {item.variants.length > 1 ? ` (${activeVariant.label})` : ''}
                                </span>
                              </>
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                /* VIEW MODE 2: AUTHENTIC FREEZE PRICE TABLE (Click any price to add!) */
                <div className="rounded-2xl border border-[#F5820D]/30 bg-[#12100F] overflow-x-auto">
                  <table className="w-full text-right border-collapse">
                    <thead>
                      <tr className="border-b border-[#F5820D]/25 bg-[#191513] text-xs font-extrabold text-[#F5820D]">
                        <th className="py-3.5 px-4">الصنف</th>
                        <th className="py-3.5 px-4">الأحجام والأسعار (اضغط للإضافة للسلة)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8 text-sm">
                      {items.map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-white/[0.03] transition-colors"
                        >
                          <td className="py-3.5 px-4 align-middle">
                            <p className="font-extrabold text-white">{item.name}</p>
                            {item.description && (
                              <p className="text-xs text-stone-400 font-body mt-0.5 max-w-md">
                                {item.description}
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 align-middle">
                            <div className="flex flex-wrap items-center gap-2">
                              {item.variants.map((v, idx) => {
                                const isAdded = recentAddedKey === `${item.id}_${idx}`;
                                return (
                                  <button
                                    key={`${item.id}-tbl-${idx}`}
                                    type="button"
                                    onClick={() => handleAdd(item, idx)}
                                    aria-label={`أضف ${item.name} حجم ${v.label} بسعر ${v.price} جنيه`}
                                    className={`group inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                                      isAdded
                                        ? 'bg-emerald-500 text-black'
                                        : 'bg-[#1D1816] border border-[#F5820D]/40 hover:bg-[#F5820D] hover:text-black text-white'
                                    }`}
                                  >
                                    <span>{v.label}</span>
                                    <span className="tabular-nums font-black text-[#F5820D] group-hover:text-black">
                                      {isAdded ? '✓' : `${v.price} ج.م`}
                                    </span>
                                    {!isAdded && <Plus className="w-3.5 h-3.5" />}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
