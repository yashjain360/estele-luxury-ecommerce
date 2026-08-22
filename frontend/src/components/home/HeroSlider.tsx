import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Banner } from '../../types';

interface HeroSliderProps {
  banners: Banner[];
  onSelectCategory: (cat: string) => void;
  setCurrentView: (view: string) => void;
}

export const HeroSlider: React.FC<HeroSliderProps> = ({ banners, onSelectCategory, setCurrentView }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!banners.length) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (!banners.length) return null;

  const currentBanner = banners[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  return (
    <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 sm:mt-6">
      {/* Outer Banner Card with Rounded Corners matching estele.co */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl shadow-xl aspect-[16/9] sm:aspect-[21/9] max-h-[540px] bg-stone-900 group">
        <picture>
          <source media="(max-width: 640px)" srcSet={currentBanner.mobile_image || currentBanner.image} />
          <img
            src={currentBanner.image}
            alt={currentBanner.title}
            className="w-full h-full object-cover object-center transition-all duration-700 transform group-hover:scale-105"
          />
        </picture>

        {/* Subtle Luxury Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent flex items-center">
          <div className="max-w-lg p-6 sm:p-12 text-white space-y-3">
            {currentBanner.badge && (
              <span className="inline-flex items-center gap-1 bg-[#cb6b88] text-white text-[10px] sm:text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow">
                <Sparkles className="w-3 h-3" />
                {currentBanner.badge}
              </span>
            )}
            <h2 className="font-serif-luxury text-2xl sm:text-4xl md:text-5xl font-bold tracking-wide leading-tight drop-shadow-md">
              {currentBanner.title}
            </h2>
            <p className="text-xs sm:text-sm text-stone-200 line-clamp-2 max-w-md drop-shadow">
              {currentBanner.subtitle}
            </p>
            <div className="pt-2">
              <button
                onClick={() => {
                  setCurrentView('shop');
                  onSelectCategory(currentBanner.link.replace('/collections/', '') || 'all');
                }}
                className="bg-[#c29b61] hover:bg-[#a88248] text-white font-bold text-xs sm:text-sm tracking-wider uppercase px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl shadow-lg transition-all hover:scale-105 cursor-pointer"
              >
                {currentBanner.button_text || 'SHOP NOW'}
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={handlePrev}
          aria-label="Previous Slide"
          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/70 hover:bg-white text-gray-900 flex items-center justify-center backdrop-blur-sm shadow-md transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        <button
          onClick={handleNext}
          aria-label="Next Slide"
          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/70 hover:bg-white text-gray-900 flex items-center justify-center backdrop-blur-sm shadow-md transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
          {banners.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentIndex ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
