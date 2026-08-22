import React from 'react';
import { ShieldCheck, Award, HeartHandshake, Sparkles, MapPin } from 'lucide-react';

export const TrustBadges: React.FC = () => {
  return (
    <section className="bg-[#f5f1eb] py-14 border-y border-[#eae4dc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#cb6b88]">Since 1989</span>
          <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
            Why Indian Women Choose Estele
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-2">
            Curated, manufactured and sold with over 35 years of legacy in high-fashion craftsmanship.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/80 flex flex-col items-center">
            <div className="w-14 h-14 rounded-2xl bg-pink-50 text-[#cb6b88] flex items-center justify-center mb-4">
              <Sparkles className="w-7 h-7" />
            </div>
            <h4 className="text-base font-bold text-gray-900">24Kt Gold & Rhodium Finish</h4>
            <p className="text-xs text-gray-600 mt-2 leading-relaxed">
              Every jewelry piece is micro-plated with genuine 24Kt Gold and anti-tarnish protective coating for everlasting sparkle.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/80 flex flex-col items-center">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h4 className="text-base font-bold text-gray-900">Hypoallergenic & 100% Skin Safe</h4>
            <p className="text-xs text-gray-600 mt-2 leading-relaxed">
              Tested stringently to ensure zero lead, nickel, or harmful chemicals, giving complete comfort for all-day festive wear.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/80 flex flex-col items-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <HeartHandshake className="w-7 h-7" />
            </div>
            <h4 className="text-base font-bold text-gray-900">5M+ Happy Customers</h4>
            <p className="text-xs text-gray-600 mt-2 leading-relaxed">
              Trusted nationwide across 45 physical retail locations in premier Indian shopping destinations and online stores.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
