import React, { useState } from 'react';
import { Search, Heart, ShoppingBag, User as UserIcon, MapPin, Menu, X, ChevronDown, Sparkles, LayoutDashboard, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenStoreLocator: () => void;
  onSelectCategory: (catSlug: string) => void;
  currentView: string;
  setCurrentView: (view: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  onOpenStoreLocator,
  onSelectCategory,
  currentView,
  setCurrentView,
}) => {
  const { user, isAuthenticated, isAdmin, openAuthModal, logout } = useAuth();
  const { itemCount, subtotal, openCartDrawer } = useCart();
  const { wishlistCount } = useWishlist();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  const navLinks = [
    { name: 'HASLI COLLECTION', slug: 'hasli-collection', badge: 'NEW' },
    { name: 'CRYSTAL BLOOMS', slug: 'crystal-blooms' },
    { name: 'RAKHI GIFT GUIDE', slug: 'rakhi-gifting-guide', badge: 'SPECIAL' },
    { name: 'NEW ARRIVALS', slug: 'new-arrivals' },
    { name: 'SITARA COLLECTION', slug: 'sitara' },
    { name: 'WEDDING SEASON', slug: 'wedding-collection' },
    { name: 'NECKLACES', slug: 'necklaces' },
    { name: 'CATEGORIES', slug: 'all' },
    { name: 'BEST SELLER', slug: 'bestseller' },
    { name: 'COLLECTIONS', slug: 'collections' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-sm border-b border-[#eee]">
      {/* 1. TOP PROMOTIONAL ANNOUNCEMENT TICKERS */}
      <div className="bg-[#cb6b88] text-white text-xs font-semibold py-1.5 px-4 text-center tracking-wider flex items-center justify-center gap-2 uppercase">
        <Sparkles className="w-3.5 h-3.5" />
        <span>RAKHI'S SALE | BUY 2 GET 20% OFF | BUY 3 GET 30% OFF — SITEWIDE</span>
        <button
          onClick={() => {
            setCurrentView('shop');
            onSelectCategory('all');
          }}
          className="underline hover:text-amber-200 ml-2 font-bold cursor-pointer"
        >
          SHOP NOW
        </button>
      </div>

      <div className="bg-[#ad3d5f] text-white text-[11px] font-medium py-1 px-4 text-center tracking-wide hidden sm:flex items-center justify-center gap-4">
        <span>✨ Free luxury gift packaging on orders above ₹1,499</span>
        <span>•</span>
        <span>🚚 Extra 5% instant discount on all prepaid UPI & card orders</span>
      </div>

      {/* 2. MAIN HEADER BAR */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        {/* Left: Store Locator & Mobile Menu */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-1.5 text-gray-700 hover:text-black cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <button
            onClick={onOpenStoreLocator}
            className="hidden lg:flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-[#cb6b88] transition-colors cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-[#cb6b88]" />
            <span>Store Locator (45)</span>
          </button>
        </div>

        {/* Center: Estele Cursive Luxury Brand Logo */}
        <div className="flex flex-col items-center">
          <button
            onClick={() => {
              setCurrentView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="group cursor-pointer text-center"
          >
            <span className="font-serif-luxury text-3xl sm:text-4xl tracking-wider text-[#1a1a1a] group-hover:text-[#cb6b88] transition-colors font-bold">
              Estele
            </span>
            <span className="block text-[9px] uppercase tracking-[3px] text-gray-500 font-semibold mt-[-4px]">
              TRUSTED SINCE 1989
            </span>
          </button>
        </div>

        {/* Right: Search, Wishlist, Cart, Account */}
        <div className="flex items-center gap-3 sm:gap-5">
          {/* Predictive Search Bar */}
          <button
            onClick={onOpenSearch}
            className="hidden md:flex items-center gap-2 bg-[#f4f2ee] hover:bg-[#ede8e1] px-3.5 py-1.5 rounded-full text-xs text-gray-600 transition-colors cursor-pointer w-48 lg:w-64"
          >
            <Search className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-gray-500 truncate">Search jewellery, idols...</span>
            <kbd className="ml-auto text-[10px] bg-white border border-gray-200 px-1.5 py-0.5 rounded text-gray-400">
              ⌘K
            </kbd>
          </button>

          <button
            onClick={onOpenSearch}
            className="md:hidden p-2 text-gray-700 hover:text-black cursor-pointer"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Wishlist */}
          <button
            onClick={() => {
              setCurrentView('wishlist');
            }}
            className="relative p-2 text-gray-700 hover:text-[#cb6b88] transition-colors cursor-pointer"
            aria-label="Wishlist"
            title="My Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-1 bg-[#cb6b88] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* My Orders Direct Link */}
          <button
            onClick={() => {
              setCurrentView('orders');
            }}
            className="hidden sm:flex items-center gap-1 p-2 text-gray-700 hover:text-[#cb6b88] transition-colors cursor-pointer"
            aria-label="My Orders"
            title="Track My Orders & Invoices"
          >
            <Package className="w-5 h-5" />
            <span className="text-xs font-semibold">Orders</span>
          </button>

          {/* Cart Drawer Trigger */}
          <button
            onClick={openCartDrawer}
            className="flex items-center gap-1.5 p-2 bg-[#faf6f0] hover:bg-[#f3ebe0] px-3 py-1.5 rounded-full text-gray-800 transition-colors cursor-pointer"
            aria-label="Shopping Cart"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5 text-[#cb6b88]" />
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-black text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </div>
            <span className="hidden sm:inline text-xs font-semibold">
              ₹{subtotal.toLocaleString('en-IN')}
            </span>
          </button>

          {/* User Account / Admin Menu */}
          <div className="relative">
            {isAuthenticated ? (
              <button
                onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                className="flex items-center gap-1.5 text-xs font-medium text-gray-700 hover:text-black cursor-pointer p-1"
              >
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-7 h-7 rounded-full border border-gold-subtle" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[#cb6b88] text-white flex items-center justify-center font-bold text-xs">
                    {user?.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
              </button>
            ) : (
              <button
                onClick={() => openAuthModal('login')}
                className="flex items-center gap-1 text-xs font-semibold text-gray-700 hover:text-[#cb6b88] cursor-pointer p-1.5"
              >
                <UserIcon className="w-5 h-5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {/* User Dropdown */}
            {isUserDropdownOpen && isAuthenticated && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-4 py-2 border-b border-gray-100">
                  <p className="text-xs text-gray-500">Signed in as</p>
                  <p className="text-sm font-bold text-gray-800 truncate">{user?.name}</p>
                  <span className="inline-block mt-1 text-[10px] font-semibold bg-pink-50 text-[#cb6b88] px-2 py-0.5 rounded-full uppercase">
                    {user?.role}
                  </span>
                </div>

                {isAdmin && (
                  <button
                    onClick={() => {
                      setCurrentView('admin');
                      setIsUserDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-bold text-purple-700 hover:bg-purple-50 flex items-center gap-2 cursor-pointer"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Admin Command Center
                  </button>
                )}

                <button
                  onClick={() => {
                    setCurrentView('orders');
                    setIsUserDropdownOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  My Orders & Invoices
                </button>

                <button
                  onClick={() => {
                    setCurrentView('profile');
                    setIsUserDropdownOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Saved Addresses & Profile
                </button>

                <div className="border-t border-gray-100 mt-1">
                  <button
                    onClick={() => {
                      logout();
                      setCurrentView('home');
                      setIsUserDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. CATEGORY NAVIGATION BAR */}
      <nav className="border-t border-[#f0ece5] hidden lg:block bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="flex items-center justify-center gap-7 py-2.5">
            {navLinks.map((link) => (
              <li key={link.slug}>
                <button
                  onClick={() => {
                    setCurrentView('shop');
                    onSelectCategory(link.slug);
                  }}
                  className="relative text-[12px] font-semibold text-gray-800 hover:text-[#cb6b88] tracking-wider transition-colors uppercase py-1 cursor-pointer flex items-center gap-1.5"
                >
                  {link.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                        link.badge === 'NEW'
                          ? 'bg-emerald-600 text-white'
                          : link.badge === 'SPECIAL'
                          ? 'bg-[#cb6b88] text-white'
                          : 'bg-amber-500 text-white'
                      }`}
                    >
                      {link.badge}
                    </span>
                  )}
                  <span>{link.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* 4. MOBILE DRAWER MENU */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-200 bg-white px-4 pt-3 pb-6 space-y-3 shadow-lg">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <MapPin className="w-4 h-4 text-[#cb6b88]" />
            <button onClick={onOpenStoreLocator} className="text-xs font-semibold text-gray-700">
              View All 45 Physical Stores
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => (
              <button
                key={link.slug}
                onClick={() => {
                  setCurrentView('shop');
                  onSelectCategory(link.slug);
                  setIsMobileMenuOpen(false);
                }}
                className="text-left text-xs font-semibold text-gray-800 hover:text-[#cb6b88] py-2 border-b border-gray-50 flex items-center justify-between"
              >
                <span>{link.name}</span>
                {link.badge && (
                  <span className="text-[9px] bg-[#cb6b88] text-white px-1.5 rounded font-bold">
                    {link.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {isAdmin && (
            <button
              onClick={() => {
                setCurrentView('admin');
                setIsMobileMenuOpen(false);
              }}
              className="w-full mt-3 bg-purple-900 text-white text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-2"
            >
              <LayoutDashboard className="w-4 h-4" />
              Open Admin Command Center
            </button>
          )}
        </div>
      )}
    </header>
  );
};
