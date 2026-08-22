import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, Order } from '../types';
import { api } from '../services/api';
import confetti from 'canvas-confetti';

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  taxAmount: number;
  total: number;
  appliedCoupon: string | null;
  isCartDrawerOpen: boolean;
  isCheckoutModalOpen: boolean;
  recentPlacedOrder: Order | null;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  openCheckoutModal: () => void;
  closeCheckoutModal: () => void;
  addToCart: (product: Product, quantity?: number, openDrawer?: boolean) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
  setRecentOrder: (order: Order | null) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('estele_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [recentPlacedOrder, setRecentPlacedOrder] = useState<Order | null>(null);

  useEffect(() => {
    localStorage.setItem('estele_cart', JSON.stringify(items));
  }, [items]);

  const itemCount = items.reduce((acc, it) => acc + it.quantity, 0);
  const subtotal = items.reduce((acc, it) => acc + it.product.price * it.quantity, 0);

  // Free shipping on orders >= 1499
  const shippingFee = (subtotal - discountAmount) >= 1499 || items.length === 0 ? 0 : 99;
  const taxAmount = Math.round((subtotal - discountAmount) * 0.03); // 3% GST
  const total = Math.max(0, subtotal - discountAmount + shippingFee + taxAmount);

  const openCartDrawer = () => setIsCartDrawerOpen(true);
  const closeCartDrawer = () => setIsCartDrawerOpen(false);

  const openCheckoutModal = () => {
    setIsCartDrawerOpen(false);
    setIsCheckoutModalOpen(true);
  };
  const closeCheckoutModal = () => setIsCheckoutModalOpen(false);

  const addToCart = (product: Product, quantity = 1, openDrawer = true) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { product, quantity }];
    });

    if (openDrawer) {
      setIsCartDrawerOpen(true);
    }
  };

  const removeFromCart = (productId: number) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
    setDiscountAmount(0);
    localStorage.removeItem('estele_cart');
  };

  const applyCoupon = async (code: string) => {
    try {
      const res = await api.applyCoupon(code, subtotal);
      if (res.success) {
        setAppliedCoupon(code.toUpperCase());
        setDiscountAmount(res.discount);
        try {
          confetti({ particleCount: 60, spread: 60, origin: { y: 0.8 } });
        } catch {}
        return { success: true, message: res.message };
      }
      return { success: false, message: 'Invalid coupon code.' };
    } catch (e: any) {
      return { success: false, message: e.message || 'Could not apply coupon' };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        discount: discountAmount,
        shippingFee,
        taxAmount,
        total,
        appliedCoupon,
        isCartDrawerOpen,
        isCheckoutModalOpen,
        recentPlacedOrder,
        openCartDrawer,
        closeCartDrawer,
        openCheckoutModal,
        closeCheckoutModal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyCoupon,
        removeCoupon,
        setRecentOrder: setRecentPlacedOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
