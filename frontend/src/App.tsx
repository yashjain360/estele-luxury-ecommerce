import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { SearchModal } from './components/common/SearchModal';
import { HeroSlider } from './components/home/HeroSlider';
import { CategoryGrid } from './components/home/CategoryGrid';
import { TrustBadges } from './components/home/TrustBadges';
import { ProductCard } from './components/shop/ProductCard';
import { ShopPage } from './components/shop/ShopPage';
import { ProductDetailModal } from './components/shop/ProductDetailModal';
import { WishlistPage } from './components/shop/WishlistPage';
import { CartDrawer } from './components/cart/CartDrawer';
import { CheckoutModal } from './components/cart/CheckoutModal';
import { AuthModal } from './components/auth/AuthModal';
import { ResetPasswordModal } from './components/auth/ResetPasswordModal';
import { StoreLocatorModal } from './components/storelocator/StoreLocatorModal';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminLoginGate } from './components/admin/AdminLoginGate';
import { UserOrdersPage } from './components/user/UserOrdersPage';
import { Product, Banner, Collection, StoreLocation, Order } from './types';
import { api } from './services/api';
import { useAuth } from './context/AuthContext';
import { Sparkles, ArrowRight, Star, Heart, Camera } from 'lucide-react';

function MainApp() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [currentView, setCurrentView] = useState<'home' | 'shop' | 'admin' | 'orders' | 'wishlist'>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Modals
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isStoreLocatorOpen, setIsStoreLocatorOpen] = useState(false);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);

  // Data
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [stores, setStores] = useState<StoreLocation[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    const [pData, bData, cData, sData, statsData] = await Promise.all([
      api.getProducts(),
      api.getBanners(),
      api.getCollections(),
      api.getStores(),
      api.getAdminStats(),
    ]);

    setProducts(pData.products || []);
    setBanners(bData || []);
    setCollections(cData || []);
    setStores(sData || []);
    setOrders(statsData?.recent_orders || []);
  };

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
  };

  if (currentView === 'admin') {
    if (!isAuthenticated || !isAdmin) {
      return <AdminLoginGate onBackToStore={() => setCurrentView('home')} />;
    }

    return (
      <AdminLayout
        onBackToStore={() => setCurrentView('home')}
        products={products}
        orders={orders}
        onRefreshProducts={loadAllData}
        onRefreshOrders={loadAllData}
      />
    );
  }

  // Home Bestsellers and New Arrivals slices
  const bestsellers = products.filter((p) => p.is_bestseller).slice(0, 8);
  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 8);
  const hasliCollection = products.filter((p) => p.category_name?.toLowerCase().includes('necklace') || p.title.toLowerCase().includes('hasli')).slice(0, 4);

  return (
    <div className="min-h-screen bg-[#faf8f5] flex flex-col justify-between">
      {/* HEADER */}
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenStoreLocator={() => setIsStoreLocatorOpen(true)}
        onSelectCategory={handleSelectCategory}
        currentView={currentView}
        setCurrentView={setCurrentView as any}
      />

      {/* BODY CONTENT BASED ON CURRENT VIEW */}
      <main className="flex-1">
        {currentView === 'shop' && (
          <ShopPage
            products={products}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentView === 'wishlist' && (
          <WishlistPage
            onBackToStore={() => setCurrentView('home')}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentView === 'orders' && (
          <UserOrdersPage
            onBackToStore={() => setCurrentView('home')}
            onSelectProduct={handleSelectProduct}
            onExploreCollections={() => handleSelectCategory('all')}
          />
        )}

        {currentView === 'home' && (
          <div className="space-y-12">
            {/* 1. HERO SLIDER */}
            <HeroSlider
              banners={banners}
              onSelectCategory={handleSelectCategory}
              setCurrentView={setCurrentView as any}
            />

            {/* 2. CIRCULAR CATEGORY SHOWCASE */}
            <CategoryGrid
              onSelectCategory={handleSelectCategory}
              setCurrentView={setCurrentView as any}
            />

            {/* 3. SITAARA & HASLI SPOTLIGHT BANNER */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="relative rounded-3xl overflow-hidden shadow-xl bg-stone-900 border border-stone-800">
                <div className="grid grid-cols-1 md:grid-cols-2 items-center">
                  <div className="p-8 sm:p-14 text-white space-y-4">
                    <span className="text-xs font-extrabold uppercase tracking-[3px] text-[#cb6b88] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" /> ROYAL HASLI EDITION
                    </span>
                    <h2 className="font-serif-luxury text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
                      Crafted for Queenly Grace
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-300 leading-relaxed max-w-md">
                      Celebrate timeless Indian heritage with handcrafted Hasli statement neckpieces, 24Kt micro-gold plating, and brilliant cubic zirconia crystals.
                    </p>
                    <div className="pt-2">
                      <button
                        onClick={() => handleSelectCategory('hasli-collection')}
                        className="bg-[#cb6b88] hover:bg-[#ad3d5f] text-white font-bold text-xs sm:text-sm tracking-wider uppercase px-7 py-3 rounded-xl shadow-lg transition-all hover:scale-105 cursor-pointer"
                      >
                        EXPLORE HASLI COLLECTION
                      </button>
                    </div>
                  </div>
                  <div className="h-72 sm:h-96 md:h-full relative overflow-hidden">
                    <img
                      src="https://estele.co/cdn/shop/files/Hasli_Collection_Banner-2_jpg.jpg"
                      alt="Hasli Collection"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 4. BESTSELLERS SHOWCASE */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-3 border-b border-stone-200 gap-2">
                <div>
                  <span className="text-xs uppercase font-bold text-[#cb6b88] tracking-widest">Customer Favorites</span>
                  <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
                    TOP BESTSELLERS
                  </h2>
                </div>
                <button
                  onClick={() => handleSelectCategory('bestseller')}
                  className="text-xs font-bold text-gray-900 hover:text-[#cb6b88] flex items-center gap-1 cursor-pointer"
                >
                  <span>VIEW ALL BESTSELLERS</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {bestsellers.map((p) => (
                  <ProductCard key={p.id} product={p} onSelect={handleSelectProduct} />
                ))}
              </div>
            </section>

            {/* 5. NEW ARRIVALS LUXURY GRID */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-3 border-b border-stone-200 gap-2">
                <div>
                  <span className="text-xs uppercase font-bold text-[#cb6b88] tracking-widest">Fresh In Store</span>
                  <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
                    NEW ARRIVALS 2026
                  </h2>
                </div>
                <button
                  onClick={() => handleSelectCategory('new-arrivals')}
                  className="text-xs font-bold text-gray-900 hover:text-[#cb6b88] flex items-center gap-1 cursor-pointer"
                >
                  <span>VIEW ALL NEW ARRIVALS</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {newArrivals.map((p) => (
                  <ProductCard key={p.id} product={p} onSelect={handleSelectProduct} />
                ))}
              </div>
            </section>

            {/* 6. TRUST PILLARS & WARRANTY */}
            <TrustBadges />

            {/* 7. INSTAGRAM & COMMUNITY GALLERY */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center space-y-6">
              <div>
                <span className="text-xs uppercase font-bold text-[#cb6b88] tracking-widest flex items-center justify-center gap-1.5">
                  <Camera className="w-4 h-4" /> @ESTELEOFFICIAL
                </span>
                <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
                  Styled by You #EsteleQueens
                </h2>
                <p className="text-xs text-gray-500 mt-1">Tag us in your festive & wedding looks on Instagram to get featured.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="aspect-square rounded-2xl overflow-hidden relative group">
                  <img src="https://cdn.shopify.com/s/files/1/2436/4429/products/491-710-3ER.jpg" alt="UGC 1" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold">
                    @meera_style
                  </div>
                </div>
                <div className="aspect-square rounded-2xl overflow-hidden relative group">
                  <img src="https://cdn.shopify.com/s/files/1/2436/4429/files/AD-104-703ER.jpg" alt="UGC 2" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold">
                    @ananya.royal
                  </div>
                </div>
                <div className="aspect-square rounded-2xl overflow-hidden relative group">
                  <img src="https://cdn.shopify.com/s/files/1/2436/4429/files/1_c6187433-84a4-47f1-8c52-105b1ff904ba.jpg" alt="UGC 3" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold">
                    @priya_diaries
                  </div>
                </div>
                <div className="aspect-square rounded-2xl overflow-hidden relative group">
                  <img src="https://cdn.shopify.com/s/files/1/2436/4429/files/Let_Your_Jewellery_Talk-02_4c15a2c9-d33b-4e88-b4e7-9c7cfc3b6d98.jpg" alt="UGC 4" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold">
                    @shreya.trends
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <Footer
        onOpenStoreLocator={() => setIsStoreLocatorOpen(true)}
        onSelectCategory={handleSelectCategory}
        setCurrentView={setCurrentView as any}
      />

      {/* GLOBAL MODALS */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        products={products}
        onSelectProduct={handleSelectProduct}
        onSelectCategory={handleSelectCategory}
      />

      <StoreLocatorModal
        isOpen={isStoreLocatorOpen}
        onClose={() => setIsStoreLocatorOpen(false)}
        stores={stores}
      />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onSelectRelated={handleSelectProduct}
      />

      <CartDrawer />
      <CheckoutModal />
      <AuthModal />
      <ResetPasswordModal isOpen={isResetPasswordOpen} onClose={() => setIsResetPasswordOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <MainApp />
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
