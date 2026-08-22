import React from 'react';
import { useWishlist } from '../../context/WishlistContext';
import { ProductCard } from './ProductCard';
import { Heart, ArrowLeft } from 'lucide-react';
import { Product } from '../../types';

interface WishlistPageProps {
  onBackToStore: () => void;
  onSelectProduct: (product: Product) => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({ onBackToStore, onSelectProduct }) => {
  const { wishlist } = useWishlist();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-stone-200">
        <div>
          <button
            onClick={onBackToStore}
            className="flex items-center gap-1.5 text-xs font-bold text-[#cb6b88] hover:underline cursor-pointer mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Store</span>
          </button>
          <h1 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-3">
            <span>My Wishlist</span>
            <span className="text-sm font-sans font-bold bg-pink-100 text-[#cb6b88] px-3 py-0.5 rounded-full">
              {wishlist.length} items
            </span>
          </h1>
        </div>
      </div>

      {wishlist.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {wishlist.map((p) => (
            <ProductCard key={p.id} product={p} onSelect={onSelectProduct} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-3xl border border-stone-200 p-8 space-y-3">
          <Heart className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="font-serif-luxury text-lg font-bold text-gray-700">Your wishlist is empty</h3>
          <p className="text-xs text-gray-400">Save items you love by tapping the heart icon on any jewelry piece.</p>
          <button
            onClick={onBackToStore}
            className="bg-[#cb6b88] text-white text-xs font-bold px-6 py-2.5 rounded-xl uppercase tracking-wider"
          >
            DISCOVER COLLECTIONS
          </button>
        </div>
      )}
    </div>
  );
};
