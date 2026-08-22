import React, { useState } from 'react';
import { X, Star, Heart, ShoppingBag, ShieldCheck, Truck, RefreshCw, CheckCircle2, ChevronRight, Share2, Sparkles, MapPin } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { api } from '../../services/api';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onSelectRelated: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onSelectRelated,
}) => {
  if (!product) return null;

  const { addToCart, openCheckoutModal } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const rawImages = Array.isArray(product.images) ? product.images : [];
  const imageUrls = rawImages.map((img) => (typeof img === 'string' ? img : img.image_url));
  const images = imageUrls.length > 0 ? imageUrls : [product.primary_image || 'https://estele.co/cdn/shop/files/Mask_Group_2221.png'];

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [pincode, setPincode] = useState('');
  const [deliveryStatus, setDeliveryStatus] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'care' | 'reviews'>('specs');

  // Review Form
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerRating, setReviewerRating] = useState(5);
  const [reviewerComment, setReviewerComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const isLiked = isInWishlist(product.id);

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.length === 6) {
      setDeliveryStatus('Delivery by ' + new Date(Date.now() + 3 * 86400000).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' }) + ' | Cash on Delivery Available');
    } else {
      setDeliveryStatus('Please enter a valid 6-digit Indian PIN code.');
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewerName && reviewerComment) {
      await api.addReview(product.id, {
        user_name: reviewerName,
        rating: reviewerRating,
        comment: reviewerComment,
      });
      setReviewSubmitted(true);
      setReviewerName('');
      setReviewerComment('');
    }
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, false);
    onClose();
    openCheckoutModal();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-in fade-in">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-gray-100 relative my-auto max-h-[92vh] flex flex-col">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-700 hover:text-black flex items-center justify-center shadow-md cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="overflow-y-auto p-4 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* 1. LEFT: IMAGE GALLERY */}
          <div className="space-y-4">
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#faf8f5] border border-stone-200/80">
              <img
                src={images[selectedImageIndex]}
                alt={product.title}
                className="w-full h-full object-cover"
              />
              {product.discount_percent > 0 && (
                <span className="absolute top-3 left-3 bg-[#ec0101] text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded shadow">
                  {product.discount_percent}% OFF
                </span>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 cursor-pointer ${
                      idx === selectedImageIndex ? 'border-[#cb6b88] shadow-sm' : 'border-gray-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. RIGHT: PRODUCT DETAILS & PURCHASING */}
          <div className="flex flex-col space-y-4">
            <div>
              <span className="text-xs uppercase font-bold text-[#cb6b88] tracking-widest">
                {product.category_name}
              </span>
              <h1 className="font-serif-luxury text-xl sm:text-2xl font-bold text-gray-900 mt-1 leading-snug">
                {product.title}
              </h1>
              <p className="text-[11px] text-gray-400 font-mono mt-0.5">SKU: {product.sku}</p>
            </div>

            {/* Rating & Reviews Count */}
            <div className="flex items-center gap-2">
              <div className="flex items-center text-amber-400 bg-amber-50 px-2 py-0.5 rounded-full">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span className="text-xs font-bold text-gray-800 ml-1">{product.rating || 4.8}</span>
              </div>
              <span className="text-xs text-gray-500">({product.reviews_count || 28} verified customer ratings)</span>
            </div>

            {/* Pricing Breakdown */}
            <div className="bg-[#faf7f2] p-4 rounded-2xl border border-stone-200/70">
              <div className="flex items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.compare_at_price > product.price && (
                  <>
                    <span className="text-sm text-gray-400 line-through">
                      ₹{product.compare_at_price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      Save ₹{(product.compare_at_price - product.price).toLocaleString('en-IN')} ({product.discount_percent}%)
                    </span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-gray-500 mt-1">Inclusive of all taxes & 3% GST. Free shipping available.</p>
            </div>

            {/* Quantity Selector & Action Buttons */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-700">Quantity:</span>
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-1 text-sm font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-bold">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="px-3 py-1 text-sm font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => addToCart(product, quantity, true)}
                  className="w-full bg-black hover:bg-[#222] text-white text-xs font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md uppercase tracking-wider"
                >
                  <ShoppingBag className="w-4 h-4 text-[#cb6b88]" />
                  <span>ADD TO CART</span>
                </button>

                <button
                  onClick={handleBuyNow}
                  className="w-full bg-[#cb6b88] hover:bg-[#ad3d5f] text-white text-xs font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md uppercase tracking-wider hover:scale-[1.02]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>BUY IT NOW</span>
                </button>
              </div>

              <button
                onClick={() => toggleWishlist(product)}
                className={`w-full py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isLiked ? 'border-[#cb6b88] text-[#cb6b88] bg-pink-50' : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#cb6b88]' : ''}`} />
                <span>{isLiked ? 'Added to Wishlist' : 'Add to Wishlist'}</span>
              </button>
            </div>

            {/* Pincode Delivery Estimator */}
            <div className="pt-2 border-t border-gray-100">
              <form onSubmit={checkPincode} className="flex gap-2">
                <div className="relative flex-1">
                  <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter Delivery Pincode (e.g. 560001)"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-xs pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#cb6b88]"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-gray-900 hover:bg-black text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
                >
                  CHECK
                </button>
              </form>
              {deliveryStatus && (
                <p className="text-[11px] text-emerald-700 font-medium mt-1.5 flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5" />
                  {deliveryStatus}
                </p>
              )}
            </div>

            {/* Specifications & Reviews Tabs */}
            <div className="pt-4 border-t border-gray-100">
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('specs')}
                  className={`pb-2 px-3 text-xs font-bold uppercase tracking-wider cursor-pointer ${
                    activeTab === 'specs' ? 'border-b-2 border-[#cb6b88] text-[#cb6b88]' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Specifications
                </button>
                <button
                  onClick={() => setActiveTab('care')}
                  className={`pb-2 px-3 text-xs font-bold uppercase tracking-wider cursor-pointer ${
                    activeTab === 'care' ? 'border-b-2 border-[#cb6b88] text-[#cb6b88]' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Jewelry Care
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`pb-2 px-3 text-xs font-bold uppercase tracking-wider cursor-pointer ${
                    activeTab === 'reviews' ? 'border-b-2 border-[#cb6b88] text-[#cb6b88]' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Reviews
                </button>
              </div>

              <div className="py-3 text-xs text-gray-700 space-y-2 leading-relaxed">
                {activeTab === 'specs' && (
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div><span className="font-bold text-gray-900">Base Metal:</span> {product.material || 'Premium Alloy'}</div>
                    <div><span className="font-bold text-gray-900">Plating:</span> {product.plating || '24Kt Gold Plated'}</div>
                    <div><span className="font-bold text-gray-900">Occasion:</span> {product.occasion || 'Festive / Wedding'}</div>
                    <div><span className="font-bold text-gray-900">Stone Type:</span> {product.stone_type || 'Austrian Crystals'}</div>
                    <div><span className="font-bold text-gray-900">Stock Availability:</span> {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Out of stock'}</div>
                    <div><span className="font-bold text-gray-900">Warranty:</span> 1 Year Plating Warranty</div>
                  </div>
                )}

                {activeTab === 'care' && (
                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    {product.care_instructions || 'Avoid direct contact with perfumes, deodorants, water and chemicals. Store in airtight ziplock bags after wear.'}
                  </p>
                )}

                {activeTab === 'reviews' && (
                  <div className="space-y-3">
                    {reviewSubmitted ? (
                      <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Thank you! Your verified review has been published.</span>
                      </div>
                    ) : (
                      <form onSubmit={handleAddReview} className="space-y-2 bg-gray-50 p-3 rounded-xl">
                        <h4 className="font-bold text-gray-800 text-xs">Write a Customer Review</h4>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Your Name"
                            value={reviewerName}
                            onChange={(e) => setReviewerName(e.target.value)}
                            className="flex-1 bg-white border border-gray-300 rounded p-1.5 text-xs"
                          />
                          <select
                            value={reviewerRating}
                            onChange={(e) => setReviewerRating(Number(e.target.value))}
                            className="bg-white border border-gray-300 rounded p-1.5 text-xs"
                          >
                            <option value={5}>⭐⭐⭐⭐⭐ (5/5)</option>
                            <option value={4}>⭐⭐⭐⭐ (4/5)</option>
                            <option value={3}>⭐⭐⭐ (3/5)</option>
                          </select>
                        </div>
                        <textarea
                          required
                          placeholder="How did you like the sparkle, shine, and fit?"
                          value={reviewerComment}
                          onChange={(e) => setReviewerComment(e.target.value)}
                          rows={2}
                          className="w-full bg-white border border-gray-300 rounded p-1.5 text-xs"
                        />
                        <button type="submit" className="bg-[#cb6b88] text-white font-bold text-xs px-3 py-1.5 rounded cursor-pointer">
                          SUBMIT REVIEW
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
