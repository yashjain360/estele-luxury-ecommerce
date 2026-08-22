import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Sparkles, Tag, Gift, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export const CartDrawer: React.FC = () => {
  const {
    items,
    itemCount,
    subtotal,
    discount,
    shippingFee,
    taxAmount,
    total,
    appliedCoupon,
    isCartDrawerOpen,
    closeCartDrawer,
    openCheckoutModal,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  if (!isCartDrawerOpen) return null;

  // Free shipping threshold = 1499
  const freeShippingThreshold = 1499;
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const amountNeeded = Math.max(0, freeShippingThreshold - subtotal);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setIsApplying(true);
    const res = await applyCoupon(couponInput.trim());
    setIsApplying(false);
    setCouponMessage({ text: res.message, isError: !res.success });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end animate-in fade-in">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
        {/* 1. DRAWER HEADER */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-[#faf8f5]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#cb6b88]" />
            <h3 className="font-serif-luxury text-base font-bold text-gray-900">Your Shopping Bag</h3>
            <span className="bg-black text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              {itemCount}
            </span>
          </div>
          <button
            onClick={closeCartDrawer}
            className="p-1.5 rounded-full text-gray-400 hover:text-black hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. FREE SHIPPING PROGRESS BAR */}
        <div className="bg-pink-50/70 p-3 border-b border-pink-100/60 text-xs">
          <div className="flex items-center justify-between mb-1.5 font-semibold text-gray-800">
            {amountNeeded > 0 ? (
              <span>Add ₹{amountNeeded.toLocaleString('en-IN')} more for <strong>FREE SHIPPING</strong> 🚚</span>
            ) : (
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Congratulations! You unlocked Free Delivery
              </span>
            )}
            <span className="text-[10px] font-bold text-[#cb6b88]">{progressPercent}%</span>
          </div>
          <div className="w-full h-1.5 bg-pink-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#cb6b88] transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* 3. CART ITEMS LIST */}
        <div className="flex-1 overflow-y-auto p-4 divide-y divide-gray-100">
          {items.length > 0 ? (
            items.map(({ product, quantity }) => {
              const rawImages = Array.isArray(product.images) ? product.images : [];
              const imgUrl = typeof rawImages[0] === 'string' ? rawImages[0] : rawImages[0]?.image_url || product.primary_image;

              return (
                <div key={product.id} className="py-3.5 flex gap-3.5 items-center">
                  <img
                    src={imgUrl}
                    alt={product.title}
                    className="w-16 h-16 object-cover rounded-xl border border-gray-100 bg-[#faf8f5] flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[9px] uppercase font-bold text-[#cb6b88] tracking-wider block">
                      {product.category_name}
                    </span>
                    <h4 className="text-xs font-semibold text-gray-900 truncate leading-snug">
                      {product.title}
                    </h4>
                    <p className="text-xs font-bold text-gray-900 mt-1">
                      ₹{product.price.toLocaleString('en-IN')}
                    </p>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50 text-xs">
                        <button
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="px-2 py-0.5 text-gray-600 hover:text-black font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="px-2 font-bold text-gray-800">{quantity}</span>
                        <button
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="px-2 py-0.5 text-gray-600 hover:text-black font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(product.id)}
                        className="text-gray-400 hover:text-red-600 transition-colors p-1 cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-16 space-y-3">
              <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto" />
              <h4 className="font-serif-luxury text-base font-bold text-gray-700">Your bag is empty</h4>
              <p className="text-xs text-gray-400">Discover our handcrafted royal collections and add your favorites.</p>
              <button
                onClick={closeCartDrawer}
                className="bg-[#cb6b88] text-white text-xs font-bold px-6 py-2.5 rounded-xl uppercase tracking-wider cursor-pointer"
              >
                START SHOPPING
              </button>
            </div>
          )}
        </div>

        {/* 4. FOOTER / CHECKOUT BILL */}
        {items.length > 0 && (
          <div className="p-4 bg-[#faf8f5] border-t border-gray-200 space-y-3">
            {/* Promo Code Box */}
            <div>
              {appliedCoupon ? (
                <div className="bg-emerald-50 border border-emerald-200 p-2 rounded-xl flex items-center justify-between text-xs text-emerald-800">
                  <span className="font-bold flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" /> {appliedCoupon} applied (-₹{discount.toLocaleString('en-IN')})
                  </span>
                  <button onClick={removeCoupon} className="text-xs font-bold text-red-600 hover:underline cursor-pointer">
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Coupon Code (e.g. ESTELE20)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="flex-1 text-xs uppercase font-mono px-3 py-2 border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-[#cb6b88]"
                  />
                  <button
                    type="submit"
                    disabled={isApplying}
                    className="bg-gray-900 hover:bg-black text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                  >
                    {isApplying ? '...' : 'APPLY'}
                  </button>
                </form>
              )}
              {couponMessage && (
                <p className={`text-[11px] mt-1 font-medium ${couponMessage.isError ? 'text-red-600' : 'text-emerald-700'}`}>
                  {couponMessage.text}
                </p>
              )}
            </div>

            {/* Price Math */}
            <div className="space-y-1.5 text-xs text-gray-600 pt-1">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount</span>
                  <span>-₹{discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Estimated Shipping</span>
                <span className="font-semibold">{shippingFee === 0 ? <strong className="text-emerald-700 font-bold">FREE</strong> : `₹${shippingFee}`}</span>
              </div>
              <div className="flex justify-between">
                <span>Taxes & GST (3%)</span>
                <span className="font-semibold text-gray-900">₹{taxAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-2 border-t border-gray-200">
                <span>Estimated Total</span>
                <span className="text-base text-gray-900">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              onClick={openCheckoutModal}
              className="w-full bg-[#cb6b88] hover:bg-[#ad3d5f] text-white font-bold text-xs py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
            >
              <span>PROCEED TO CHECKOUT</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
