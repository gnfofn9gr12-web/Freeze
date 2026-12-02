import React from 'react';
import { Clock, ExternalLink, MapPin, MessageCircle, Phone, Truck } from 'lucide-react';
import { RestaurantSettings } from '../types/restaurant';
import { IMAGE_ASSETS } from '../data/seedMenu';

interface ContactViewProps {
  settings: RestaurantSettings;
}

export function ContactView({ settings }: ContactViewProps) {
  const socials = [
    { name: 'فيسبوك', url: settings.facebookUrl },
    { name: 'إنستجرام', url: settings.instagramUrl },
    { name: 'تيك توك', url: settings.tiktokUrl },
  ].filter((s) => s.url && s.url.trim().length > 0);

  const whatsappClean = settings.whatsapp.replace(/[^\d]/g, '');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="text-center space-y-3">
        <div className="flex items-center justify-center gap-4">
          <span className="freeze-title-line flex-1 max-w-40" aria-hidden="true" />
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            تواصل مع <span className="text-[#F5820D]">{settings.nameAr}</span>
          </h1>
          <span className="freeze-title-line flex-1 max-w-40" aria-hidden="true" />
        </div>
        <p className="font-body text-sm sm:text-base text-stone-400">
          يسعدنا استقبال طلباتكم واستفساراتكم يومياً — {settings.workingHours}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Info Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Phones */}
          <div className="freeze-card rounded-2xl p-6 space-y-4">
            <div className="w-11 h-11 rounded-xl bg-[#F5820D]/15 border border-[#F5820D]/40 flex items-center justify-center text-[#F5820D]">
              <Phone className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-extrabold text-white">أرقام الطلبات</h2>
              <a
                href={`tel:${settings.phonePrimary}`}
                dir="ltr"
                className="block text-xl font-black text-[#F5820D] hover:text-[#FF9F1C] tabular-nums text-right"
              >
                {settings.phonePrimary}
              </a>
              {settings.phoneSecondary && (
                <a
                  href={`tel:${settings.phoneSecondary}`}
                  dir="ltr"
                  className="block text-base font-bold text-stone-300 hover:text-white tabular-nums text-right"
                >
                  {settings.phoneSecondary}
                </a>
              )}
            </div>
            {whatsappClean && (
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>تواصل عبر واتساب</span>
              </a>
            )}
          </div>

          {/* Location */}
          <div className="freeze-card rounded-2xl p-6 space-y-4">
            <div className="w-11 h-11 rounded-xl bg-[#F5820D]/15 border border-[#F5820D]/40 flex items-center justify-center text-[#F5820D]">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-extrabold text-white">الموقع والعنوان</h2>
              <p className="font-body text-sm text-stone-300 leading-relaxed">
                {settings.address}
              </p>
              <p className="text-xs font-bold text-stone-400">{settings.city}</p>
            </div>
            {settings.mapsUrl && (
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E1917] border border-[#F5820D]/40 hover:border-[#F5820D] text-[#F5820D] font-bold text-xs transition-colors"
              >
                <span>افتح الموقع على الخريطة</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {/* Hours & Delivery */}
          <div className="freeze-card rounded-2xl p-6 space-y-4">
            <div className="w-11 h-11 rounded-xl bg-[#F5820D]/15 border border-[#F5820D]/40 flex items-center justify-center text-[#F5820D]">
              <Clock className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-extrabold text-white">مواعيد العمل</h2>
              <p className="font-body text-sm text-stone-300">{settings.workingHours}</p>
            </div>
            <div className="pt-2 border-t border-white/10 space-y-1 text-xs text-stone-400">
              <p className="flex items-center gap-2 text-stone-300 font-bold">
                <Truck className="w-4 h-4 text-[#F5820D]" />
                <span>مدة التوصيل: {settings.deliveryTimeText}</span>
              </p>
              <p className="tabular-nums">
                رسوم التوصيل: {settings.deliveryFee} ج.م
                {settings.freeDeliveryMin > 0
                  ? ` · مجاني للطلبات فوق ${settings.freeDeliveryMin} ج.م`
                  : ''}
              </p>
            </div>
          </div>

          {/* Social Media */}
          <div className="freeze-card rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-white">صفحات السوشيال ميديا</h2>
            <p className="font-body text-xs text-stone-400 leading-relaxed">
              تابع أحدث عروض وأصناف {settings.nameAr} على منصات التواصل الاجتماعي.
            </p>
            {socials.length > 0 ? (
              <div className="space-y-2.5 pt-1">
                {socials.map((s) => (
                  <a
                    key={s.name}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#0D0B0A] border border-white/10 hover:border-[#F5820D] text-sm font-bold text-white hover:text-[#F5820D] transition-colors"
                  >
                    <span>{s.name}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-500">لم تتم إضافة روابط سوشيال ميديا بعد.</p>
            )}
          </div>
        </div>

        {/* Authentic Restaurant Image Card */}
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#F5820D]/35 min-h-[340px] bg-black">
          <img
            src={IMAGE_ASSETS.storefront}
            alt="مطعم فريز — فرعنا الرئيسي"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
          <div className="absolute bottom-6 right-6 left-6 space-y-2">
            <p className="font-brand text-2xl text-white">
              Freeze <span className="text-[#F5820D]">... Taste The Heat</span>
            </p>
            <p className="font-body text-sm text-stone-200 leading-relaxed">
              {settings.aboutText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
