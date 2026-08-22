import React, { useState, useMemo } from 'react';
import { Product } from '../../types';
import { ProductCard } from './ProductCard';
import { Filter, SlidersHorizontal, ArrowUpDown, Sparkles, X } from 'lucide-react';

interface ShopPageProps {
  products: Product[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  onSelectProduct: (product: Product) => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  products,
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
}) => {
  const [sortBy, setSortBy] = useState<'featured' | 'price_low' | 'price_high' | 'rating' | 'discount'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [selectedPlating, setSelectedPlating] = useState<string>('all');
  const [selectedOccasion, setSelectedOccasion] = useState<string>('all');
  const [isFilterSidebarOpen, setIsFilterSidebarOpen] = useState(false);

  const categories = [
    { name: 'All Jewelry', slug: 'all' },
    { name: 'Hasli Collection', slug: 'hasli-collection' },
    { name: 'Sitaara Collection', slug: 'sitara' },
    { name: 'Necklaces & Chokers', slug: 'necklaces' },
    { name: 'Earrings & Jhumkas', slug: 'earrings' },
    { name: 'Rings & Bands', slug: 'rings' },
    { name: 'Bracelets & Kadas', slug: 'bracelets' },
    { name: 'Crystal Blooms', slug: 'crystal-blooms' },
    { name: 'Wedding Season', slug: 'wedding-collection' },
    { name: 'Spiritual Deities', slug: 'deities' },
  ];

  const platings = ['all', 'Gold', 'Rose Gold', 'Rhodium', 'Silver'];
  const occasions = ['all', 'Festive', 'Wedding', 'Everyday', 'Party', 'Vacation'];

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category check
      if (selectedCategory && selectedCategory !== 'all' && selectedCategory !== 'bestseller' && selectedCategory !== 'new-arrivals') {
        const matchesCategory =
          p.category_name?.toLowerCase().includes(selectedCategory.toLowerCase()) ||
          p.slug.toLowerCase().includes(selectedCategory.toLowerCase()) ||
          p.title.toLowerCase().includes(selectedCategory.toLowerCase());
        if (!matchesCategory) return false;
      }
      if (selectedCategory === 'bestseller' && !p.is_bestseller) return false;
      if (selectedCategory === 'new-arrivals' && !p.is_new_arrival) return false;

      // Price Filter
      if (p.price > maxPrice) return false;

      // Plating
      if (selectedPlating !== 'all' && !p.plating?.toLowerCase().includes(selectedPlating.toLowerCase())) {
        return false;
      }

      // Occasion
      if (selectedOccasion !== 'all' && !p.occasion?.toLowerCase().includes(selectedOccasion.toLowerCase())) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price_low') return a.price - b.price;
      if (sortBy === 'price_high') return b.price - a.price;
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (sortBy === 'discount') return (b.discount_percent || 0) - (a.discount_percent || 0);
      return (b.id || 0) - (a.id || 0);
    });
  }, [products, selectedCategory, maxPrice, selectedPlating, selectedOccasion, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* 1. HEADER / BREADCRUMB */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <span className="text-xs uppercase font-bold text-[#cb6b88] tracking-widest flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> ESTELE CATALOGUE
          </span>
          <h1 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-gray-900 mt-1 capitalize">
            {selectedCategory.replace(/-/g, ' ')}
          </h1>
          <p className="text-xs text-gray-500 mt-1">Showing {filteredProducts.length} handcrafted jewelry pieces</p>
        </div>

        {/* Sorting Dropdown & Mobile Filter Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsFilterSidebarOpen(!isFilterSidebarOpen)}
            className="lg:hidden flex items-center gap-1.5 bg-white border border-gray-300 px-3.5 py-2 rounded-xl text-xs font-bold text-gray-700 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>

          <div className="flex items-center gap-2 bg-white border border-gray-300 px-3 py-2 rounded-xl text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-gray-500 font-medium">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="font-bold text-gray-800 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured & Trending</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="discount">Biggest Discount</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. MAIN LAYOUT: SIDEBAR + PRODUCT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pt-8">
        {/* Sidebar Filters */}
        <div className={`lg:block ${isFilterSidebarOpen ? 'block' : 'hidden'} space-y-6 bg-white p-6 rounded-2xl border border-stone-200/80 h-fit sticky top-28`}>
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#cb6b88]" />
              Filter Collection
            </h3>
            <button
              onClick={() => {
                onSelectCategory('all');
                setMaxPrice(5000);
                setSelectedPlating('all');
                setSelectedOccasion('all');
              }}
              className="text-[11px] font-semibold text-[#cb6b88] hover:underline cursor-pointer"
            >
              Reset All
            </button>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-bold text-gray-800 mb-2 uppercase tracking-wide">Category</h4>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {categories.map((c) => (
                <button
                  key={c.slug}
                  onClick={() => onSelectCategory(c.slug)}
                  className={`w-full text-left text-xs py-1.5 px-2.5 rounded-lg transition-colors cursor-pointer flex items-center justify-between ${
                    selectedCategory === c.slug ? 'bg-[#cb6b88] text-white font-bold' : 'text-gray-600 hover:bg-stone-50'
                  }`}
                >
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Slider */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">Price Under</h4>
              <span className="text-xs font-extrabold text-[#cb6b88]">₹{maxPrice.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min={299}
              max={5000}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#cb6b88] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>₹299</span>
              <span>₹5,000+</span>
            </div>
          </div>

          {/* Plating */}
          <div>
            <h4 className="text-xs font-bold text-gray-800 mb-2 uppercase tracking-wide">Plating</h4>
            <div className="flex flex-wrap gap-1.5">
              {platings.map((pl) => (
                <button
                  key={pl}
                  onClick={() => setSelectedPlating(pl)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                    selectedPlating === pl ? 'bg-black text-white border-black font-bold' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  {pl}
                </button>
              ))}
            </div>
          </div>

          {/* Occasion */}
          <div>
            <h4 className="text-xs font-bold text-gray-800 mb-2 uppercase tracking-wide">Occasion</h4>
            <div className="flex flex-wrap gap-1.5">
              {occasions.map((occ) => (
                <button
                  key={occ}
                  onClick={() => setSelectedOccasion(occ)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                    selectedOccasion === occ ? 'bg-[#cb6b88] text-white border-[#cb6b88] font-bold' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="lg:col-span-3">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-stone-200 p-8 space-y-3">
              <Sparkles className="w-8 h-8 text-[#cb6b88] mx-auto" />
              <h3 className="font-serif-luxury text-xl font-bold text-gray-800">No items match your filter criteria</h3>
              <p className="text-xs text-gray-500">Try widening your price range or clearing occasion filters.</p>
              <button
                onClick={() => {
                  onSelectCategory('all');
                  setMaxPrice(5000);
                  setSelectedPlating('all');
                  setSelectedOccasion('all');
                }}
                className="bg-black text-white text-xs font-bold px-6 py-2.5 rounded-xl uppercase"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
