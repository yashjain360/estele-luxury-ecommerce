import React, { useState } from 'react';
import { Heart, ShoppingBag, Star, Eye } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [isHovered, setIsHovered] = useState(false);

  const images = Array.isArray(product.images) ? product.images : [];
  const primaryImg = typeof images[0] === 'string' ? images[0] : images[0]?.image_url || product.primary_image;
  const secondaryImg = typeof images[1] === 'string' ? images[1] : images[1]?.image_url || product.secondary_image || primaryImg;

  const isLiked = isInWishlist(product.id);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative bg-white rounded-2xl p-3 border border-stone-200/70 hover:border-[#cb6b88]/40 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
    >
      {/* 1. PRODUCT MEDIA & BADGES */}
      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-[#faf8f5] cursor-pointer" onClick={() => onSelect(product)}>
        <img
          src={isHovered && secondaryImg ? secondaryImg : primaryImg}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Discount Badge */}
        {product.discount_percent > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-[#ec0101] text-white text-[9px] sm:text-[10px] font-extrabold uppercase px-2 py-0.5 rounded shadow">
            {product.discount_percent}% OFF
          </span>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product);
          }}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all ${
            isLiked ? 'bg-[#cb6b88] text-white shadow-md' : 'bg-white/80 text-gray-700 hover:bg-white hover:text-[#cb6b88]'
          }`}
          aria-label="Wishlist"
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-white' : ''}`} />
        </button>

        {/* Quick View Button */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden sm:flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(product);
            }}
            className="w-full bg-white/95 hover:bg-white text-gray-900 text-xs font-bold py-2 rounded-lg shadow-md flex items-center justify-center gap-1.5 backdrop-blur-sm"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>QUICK VIEW</span>
          </button>
        </div>
      </div>

      {/* 2. PRODUCT INFO */}
      <div className="pt-3 pb-1 flex flex-col flex-1">
        <span className="text-[10px] uppercase font-bold text-[#cb6b88] tracking-widest block truncate">
          {product.category_name || 'Jewelry'}
        </span>

        <h3
          onClick={() => onSelect(product)}
          className="text-xs sm:text-sm font-semibold text-gray-900 hover:text-[#cb6b88] transition-colors mt-1 line-clamp-2 cursor-pointer leading-snug min-h-[2.5rem]"
          title={product.title}
        >
          {product.title}
        </h3>

        {/* Rating stars */}
        <div className="flex items-center gap-1 mt-1.5">
          <div className="flex items-center text-amber-400">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span className="text-[11px] font-bold text-gray-700 ml-1">{product.rating || 4.8}</span>
          </div>
          <span className="text-[10px] text-gray-400">({product.reviews_count || 24})</span>
        </div>

        {/* Pricing */}
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-sm sm:text-base font-extrabold text-gray-900">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          {product.compare_at_price > product.price && (
            <span className="text-xs text-gray-400 line-through">
              ₹{product.compare_at_price.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={() => addToCart(product, 1, true)}
          className="mt-3 w-full bg-black hover:bg-[#cb6b88] text-white text-xs font-bold py-2 sm:py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95 uppercase tracking-wider"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>ADD TO CART</span>
        </button>
      </div>
    </div>
  );
};
