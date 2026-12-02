import React from 'react';
import { Clock, MapPin, Phone } from 'lucide-react';
import { ActiveView, RestaurantSettings } from '../types/restaurant';
import { FreezeLogo } from './BrandIcons';

interface FooterProps {
  settings: RestaurantSettings;
  onNavigate: (view: ActiveView) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const socials = [
    { label: 'فيسبوك', href: settings.facebookUrl },
    { label: 'إنستجرام', href: settings.instagramUrl },
    { label: 'تيك توك', href: settings.tiktokUrl },
  ].filter((s) => s.href && s.href.trim().length > 0);

  return (
    <footer className="border-t border-[#F5820D]/25 bg-[#0D0B0A] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <FreezeLogo />
            <p className="font-body text-sm text-stone-400 leading-relaxed max-w-sm">
              {settings.sloganAr} — نحضّر لك أشهى البيتزا، السماش برجر، الفرايد تشيكن، الكريب والفطائر طازجة عند الطلب.
            </p>
            <p className="font-brand text-xl text-white">
              Freeze <span className="text-[#F5820D]">... Taste The Heat</span>
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h2 className="text-base font-extrabold text-white">روابط سريعة</h2>
            <ul className="space-y-2.5 text-sm font-medium text-stone-300">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="hover:text-[#F5820D] transition-colors cursor-pointer"
                >
                  تصفح المنيو الكامل
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('offers')}
                  className="hover:text-[#F5820D] transition-colors cursor-pointer"
                >
                  العروض والكومبو
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#F5820D] transition-colors cursor-pointer"
                >
                  الموقع وأرقام التواصل
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-[#F5820D] transition-colors cursor-pointer"
                >
                  لوحة تحكم المدير
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Socials */}
          <div className="space-y-4">
            <h2 className="text-base font-extrabold text-white">تواصل مع {settings.nameAr}</h2>
            <div className="space-y-3 text-sm text-stone-300 font-body">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F5820D] shrink-0 mt-1" />
                <span>
                  {settings.address} — {settings.city}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#F5820D] shrink-0" />
                <a
                  href={`tel:${settings.phonePrimary}`}
                  dir="ltr"
                  className="tabular-nums font-bold text-white hover:text-[#F5820D] transition-colors"
                >
                  {settings.phonePrimary}
                </a>
                {settings.phoneSecondary && (
                  <>
                    <span className="text-stone-600">·</span>
                    <a
                      href={`tel:${settings.phoneSecondary}`}
                      dir="ltr"
                      className="tabular-nums font-bold text-white hover:text-[#F5820D] transition-colors"
                    >
                      {settings.phoneSecondary}
                    </a>
                  </>
                )}
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#F5820D] shrink-0" />
                <span>{settings.workingHours}</span>
              </p>
            </div>

            {socials.length > 0 && (
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-bold text-stone-300">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F5820D] underline underline-offset-4 decoration-[#F5820D]/50 transition-colors"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <p>
            © {new Date().getFullYear()} {settings.nameAr} ({settings.nameEn}). جميع الحقوق محفوظة.
          </p>
          <p className="tabular-nums">
            التوصيل خلال {settings.deliveryTimeText}
          </p>
        </div>
      </div>
    </footer>
  );
}
