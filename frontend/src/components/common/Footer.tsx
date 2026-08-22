import React, { useState } from 'react';
import { Mail, Phone, MapPin, ShieldCheck, RefreshCw, Award, CheckCircle2, ArrowRight } from 'lucide-react';

interface FooterProps {
  onOpenStoreLocator: () => void;
  onSelectCategory: (cat: string) => void;
  setCurrentView: (view: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenStoreLocator, onSelectCategory, setCurrentView }) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setIsSubscribed(true);
      setNewsletterEmail('');
    }
  };

  return (
    <footer className="bg-[#181616] text-[#e0deda] pt-16 pb-10 border-t border-[#333]">
      {/* 1. TRUST PILLARS BAR */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 border-b border-[#2d2a2a]">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-[#cb6b88]/15 text-[#cb6b88] flex items-center justify-center mb-3">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white tracking-wide">100% Skin Friendly</h4>
            <p className="text-xs text-gray-400 mt-1">Lead, Nickel & Cadmium Free hypoallergenic jewelry.</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-amber-400/15 text-amber-300 flex items-center justify-center mb-3">
              <Award className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white tracking-wide">1-Year Plating Warranty</h4>
            <p className="text-xs text-gray-400 mt-1">Guaranteed 24Kt Gold & Rhodium plating retention.</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-emerald-400/15 text-emerald-400 flex items-center justify-center mb-3">
              <RefreshCw className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white tracking-wide">Hassle-Free Returns</h4>
            <p className="text-xs text-gray-400 mt-1">Easy 7-day doorstep replacement & exchange guarantee.</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-purple-400/15 text-purple-300 flex items-center justify-center mb-3">
              <MapPin className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white tracking-wide">45+ Physical Stores</h4>
            <p className="text-xs text-gray-400 mt-1">Experience authentic luxury across premier malls in India.</p>
          </div>
        </div>
      </div>

      {/* 2. MAIN 4-TIER FOOTER COLUMNS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Intro */}
          <div className="lg:col-span-2 space-y-4">
            <span className="font-serif-luxury text-3xl font-bold text-white tracking-wider block">
              Estele
            </span>
            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              Established in 1989, ESTELE is India’s beloved designer fashion jewelry brand curated, manufactured, and sold by women for women. With 100% made-in-India products, we bring royal elegance to everyday style.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#262323] hover:bg-[#cb6b88] text-white flex items-center justify-center transition-colors">
                <span className="font-bold text-xs">IG</span>
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#262323] hover:bg-[#cb6b88] text-white flex items-center justify-center transition-colors">
                <span className="font-bold text-xs">FB</span>
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#262323] hover:bg-[#cb6b88] text-white flex items-center justify-center transition-colors">
                <span className="font-bold text-xs">YT</span>
              </a>
            </div>
          </div>

          {/* Quick Categories */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">Shop By Style</h4>
            <ul className="space-y-2.5 text-xs text-gray-400">
              <li><button onClick={() => { setCurrentView('shop'); onSelectCategory('necklaces'); }} className="hover:text-white transition-colors">Necklace Sets</button></li>
              <li><button onClick={() => { setCurrentView('shop'); onSelectCategory('earrings'); }} className="hover:text-white transition-colors">Earrings & Jhumkas</button></li>
              <li><button onClick={() => { setCurrentView('shop'); onSelectCategory('hasli-collection'); }} className="hover:text-white transition-colors">Hasli Collection</button></li>
              <li><button onClick={() => { setCurrentView('shop'); onSelectCategory('sitara'); }} className="hover:text-white transition-colors">Sitaara Solitaires</button></li>
              <li><button onClick={() => { setCurrentView('shop'); onSelectCategory('rings'); }} className="hover:text-white transition-colors">Statement Rings</button></li>
              <li><button onClick={() => { setCurrentView('shop'); onSelectCategory('bracelets'); }} className="hover:text-white transition-colors">Bracelets & Kadas</button></li>
              <li><button onClick={() => { setCurrentView('shop'); onSelectCategory('deities'); }} className="hover:text-white transition-colors">Spiritual Idols / Deities</button></li>
            </ul>
          </div>

          {/* Customer Care & Policies */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">Customer Care</h4>
            <ul className="space-y-2.5 text-xs text-gray-400">
              <li><button onClick={onOpenStoreLocator} className="hover:text-white transition-colors">Find a Store (45 Locations)</button></li>
              <li><button onClick={() => setCurrentView('orders')} className="hover:text-white transition-colors">Track Your Order</button></li>
              <li><a href="#care" className="hover:text-white transition-colors">Jewelry Care Guide</a></li>
              <li><a href="#shipping" className="hover:text-white transition-colors">Shipping & Delivery Policy</a></li>
              <li><a href="#returns" className="hover:text-white transition-colors">7-Day Returns & Exchanges</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors">Frequently Asked Questions</a></li>
              <li><a href="#privacy" className="hover:text-white transition-colors">Privacy Policy & Terms</a></li>
            </ul>
          </div>

          {/* Newsletter Signup */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">Join Estele VIP Club</h4>
            <p className="text-xs text-gray-400 mb-3">
              Subscribe to get exclusive preview of new collections and ₹500 off on your first order.
            </p>
            {isSubscribed ? (
              <div className="bg-emerald-950/60 border border-emerald-700/50 p-3 rounded-lg flex items-center gap-2 text-xs text-emerald-300">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>You're subscribed! Check your inbox for your welcome voucher.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="Enter your email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="w-full bg-[#242121] border border-[#3b3737] rounded-lg px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#cb6b88]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#cb6b88] hover:bg-[#ad3d5f] text-white text-xs font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                >
                  <span>Subscribe</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
            <div className="mt-4 pt-4 border-t border-[#262323] text-[11px] text-gray-500 space-y-1">
              <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> info@thewebvale.com</p>
              <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> +91 1800 209 8989 (Mon-Sat)</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. COPYRIGHT & PAYMENT BADGES */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-[#2d2a2a] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
        <p>© 2026 Estele Fashion Jewellery. Curated & Engineered with ❤️ by Yash Jain.</p>
        <div className="flex items-center gap-2 text-[11px] text-gray-400">
          <span className="bg-[#242121] px-2 py-0.5 rounded border border-[#333]">UPI / GPay</span>
          <span className="bg-[#242121] px-2 py-0.5 rounded border border-[#333]">Visa / Mastercard</span>
          <span className="bg-[#242121] px-2 py-0.5 rounded border border-[#333]">Netbanking</span>
          <span className="bg-[#242121] px-2 py-0.5 rounded border border-[#333]">Cash On Delivery</span>
        </div>
      </div>
    </footer>
  );
};
