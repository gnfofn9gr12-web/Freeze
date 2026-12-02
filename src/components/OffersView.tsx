import React, { useState } from 'react';
import { Check, Flame, ShoppingCart } from 'lucide-react';
import { Offer } from '../types/restaurant';
import { resolveImageSrc } from '../data/seedMenu';

interface OffersViewProps {
  offers: Offer[];
  onAddOfferToCart: (offer: Offer) => void;
}

export function OffersView({ offers, onAddOfferToCart }: OffersViewProps) {
  const [addedId, setAddedId] = useState<string | null>(null);
  const activeOffers = offers.filter((o) => o.active);

  const handleAdd = (offer: Offer) => {
    onAddOfferToCart(offer);
    setAddedId(offer.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === offer.id ? null : prev));
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="text-center space-y-3">
        <div className="flex items-center justify-center gap-4">
          <span className="freeze-title-line flex-1 max-w-40" aria-hidden="true" />
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            عروض <span className="text-[#F5820D]">مطعم فريز</span>
          </h1>
          <span className="freeze-title-line flex-1 max-w-40" aria-hidden="true" />
        </div>
        <p className="font-body text-sm sm:text-base text-stone-400">
          أقوى وجبات الكومبو والتوفير — اطلب العرض مباشرة بضغطة واحدة
        </p>
      </div>

      {activeOffers.length === 0 ? (
        <div className="rounded-2xl border border-[#F5820D]/25 bg-[#141211] p-12 text-center space-y-2">
          <p className="text-lg font-bold text-white">لا توجد عروض نشطة حالياً</p>
          <p className="text-sm text-stone-400">
            تابعنا قريباً لأقوى عروض التوفير من مطعم فريز.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeOffers.map((offer) => {
            const savings = Math.max(0, offer.originalPrice - offer.offerPrice);
            const isAdded = addedId === offer.id;
            return (
              <article
                key={offer.id}
                className="freeze-card rounded-2xl overflow-hidden flex flex-col justify-between hover:-translate-y-1"
              >
                <div>
                  <div className="relative aspect-[4/3] bg-[#1A1614] overflow-hidden">
                    <img
                      src={resolveImageSrc(offer.imageKey)}
                      alt={offer.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#12100F] via-[#12100F]/35 to-transparent" />
                    {offer.badgeText && (
                      <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#F5820D] text-black text-xs font-black shadow-lg">
                        <Flame className="w-3.5 h-3.5 fill-black" />
                        <span>{offer.badgeText}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-2.5">
                    <h2 className="text-xl font-black text-white">{offer.title}</h2>
                    <p className="font-body text-sm text-stone-300 leading-relaxed">
                      {offer.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 space-y-4">
                  <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
                    <div className="flex items-baseline gap-2.5" dir="ltr">
                      <span className="text-2xl font-black text-[#F5820D] tabular-nums">
                        {offer.offerPrice} EGP
                      </span>
                      {offer.originalPrice > offer.offerPrice && (
                        <span className="text-sm text-stone-500 line-through tabular-nums">
                          {offer.originalPrice} EGP
                        </span>
                      )}
                    </div>
                    {savings > 0 && (
                      <span className="text-xs font-extrabold text-emerald-400 tabular-nums">
                        وفر {savings} ج.م
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAdd(offer)}
                    aria-label={`اطلب ${offer.title} بسعر ${offer.offerPrice} جنيه`}
                    className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-black text-sm transition-all cursor-pointer ${
                      isAdded
                        ? 'bg-emerald-500 text-black'
                        : 'bg-[#F5820D] hover:bg-[#FF9F1C] text-black'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" strokeWidth={2.8} />
                        <span>تمت إضافة العرض للسلة</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4" strokeWidth={2.5} />
                        <span>اطلب العرض الآن</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
