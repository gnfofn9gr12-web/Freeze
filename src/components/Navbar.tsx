import React, { useState } from 'react';
import { Menu, ShoppingCart, X } from 'lucide-react';
import { ActiveView } from '../types/restaurant';
import { FreezeLogo } from './BrandIcons';

interface NavbarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_ITEMS: { id: ActiveView; label: string }[] = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'menu', label: 'منيو المطعم' },
  { id: 'offers', label: 'العروض' },
  { id: 'contact', label: 'تواصل معنا' },
  { id: 'admin', label: 'لوحة المدير' },
];

export function Navbar({ activeView, onNavigate, cartCount, onOpenCart }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: ActiveView) => {
    onNavigate(view);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#09090B]/92 backdrop-blur-md border-b border-[#F5820D]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          aria-label="العودة إلى الصفحة الرئيسية لمطعم فريز"
          className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5820D] rounded-lg"
        >
          <FreezeLogo />
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-2 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5820D] rounded ${
                  isActive
                    ? 'text-[#F5820D]'
                    : 'text-stone-200 hover:text-[#FF9F1C]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#F5820D] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`سلة الطلبات (${cartCount} أصناف)`}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-[#F5820D] hover:bg-[#FF9F1C] active:scale-[0.98] text-black font-extrabold text-sm transition-all shadow-[0_6px_20px_-4px_rgba(245,130,13,0.5)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" strokeWidth={2.5} />
            <span>اطلب الآن</span>
            {cartCount > 0 && (
              <span
                data-testid="cart-badge"
                className="min-w-5 h-5 px-1.5 rounded-md bg-black text-[#F5820D] text-xs font-extrabold inline-flex items-center justify-center tabular-nums"
              >
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#F5820D]/35 bg-[#161312] text-white hover:border-[#F5820D] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="قائمة الجوال"
          className="md:hidden border-t border-[#F5820D]/20 bg-[#110F0E] px-4 py-3 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-right px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#F5820D]/15 text-[#F5820D] border border-[#F5820D]/40'
                    : 'text-stone-200 hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
