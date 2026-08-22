import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, ShieldCheck, QrCode, CreditCard, Banknote, Sparkles, Printer, Download, ArrowRight, Truck, Lock, User as UserIcon, Loader2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Order, User } from '../../types';
import confetti from 'canvas-confetti';

export const CheckoutModal: React.FC = () => {
  const { isCheckoutModalOpen, closeCheckoutModal, items, subtotal, discount, shippingFee, taxAmount, total, appliedCoupon, clearCart } = useCart();
  const { user, isAuthenticated, setSession } = useAuth();

  const [step, setStep] = useState<'details' | 'success'>('details');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [addressLine1, setAddressLine1] = useState(user?.address_line1 || '');
  const [city, setCity] = useState(user?.city || '');
  const [state, setState] = useState(user?.state || 'Maharashtra');
  const [pincode, setPincode] = useState(user?.pincode || '');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'razorpay' | 'cod'>('upi');

  // Account detection & dynamic password creation
  const [password, setPassword] = useState('');
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [userExists, setUserExists] = useState<boolean | null>(null);
  const [accountMessage, setAccountMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName(user.name || '');
      setCustomerEmail(user.email || '');
      setCustomerPhone(user.phone || '');
      setAddressLine1(user.address_line1 || '');
      setCity(user.city || '');
      setState(user.state || 'Maharashtra');
      setPincode(user.pincode || '');
      setUserExists(true);
    }
  }, [user]);

  if (!isCheckoutModalOpen) return null;

  const handleEmailBlur = async () => {
    if (isAuthenticated || !customerEmail || !customerEmail.includes('@') || !customerEmail.includes('.')) {
      return;
    }

    setIsCheckingEmail(true);
    try {
      const res = await api.checkEmail(customerEmail.trim());
      setUserExists(res.exists);
      if (res.exists) {
        setAccountMessage(`Welcome back${res.name ? ` ${res.name}` : ''}! Existing account found. We'll link your order.`);
        if (res.name && !customerName) setCustomerName(res.name);
        if (res.phone && !customerPhone) setCustomerPhone(res.phone);
        if (res.address_line1 && !addressLine1) setAddressLine1(res.address_line1);
        if (res.city && !city) setCity(res.city);
        if (res.state && !state) setState(res.state);
        if (res.pincode && !pincode) setPincode(res.pincode);
      } else {
        setAccountMessage('New to Estele? Set a password below to create your account and track orders easily.');
      }
    } catch {
      setUserExists(false);
    } finally {
      setIsCheckingEmail(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const orderPayload = {
        user_id: user?.id,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        password: !isAuthenticated && userExists === false ? password : password || undefined,
        shipping_address: {
          address_line1: addressLine1,
          city,
          state,
          pincode,
        },
        items: items.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
          price: i.product.price,
          title: i.product.title,
          image_url: typeof i.product.images[0] === 'string' ? i.product.images[0] : (i.product.images[0] as any)?.image_url,
        })),
        coupon_code: appliedCoupon,
        payment_method: paymentMethod,
      };

      const res = await api.checkout(orderPayload);
      if (res.success && res.order) {
        // Auto-login the user after confirmation
        if (res.user) {
          setSession(res.user, res.token || 'auth_token_' + Date.now());
        } else if (!isAuthenticated && customerEmail) {
          const newUser: User = {
            id: Date.now(),
            name: customerName,
            email: customerEmail,
            role: 'customer',
            phone: customerPhone,
            address_line1: addressLine1,
            city,
            state,
            pincode,
          };
          setSession(newUser, 'auth_token_' + Date.now());
        }

        setPlacedOrder(res.order);
        setStep('success');
        clearCart();
        try {
          confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
        } catch {}
      }
    } catch (err: any) {
      alert('Error placing order: ' + (err.message || 'Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-gray-100 relative my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-[#faf8f5]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#cb6b88]" />
            <h3 className="font-serif-luxury text-base font-bold text-gray-900">
              {step === 'details' ? 'Secure Checkout' : 'Order Placed & Confirmed!'}
            </h3>
          </div>
          <button
            onClick={closeCheckoutModal}
            className="p-1.5 rounded-full text-gray-400 hover:text-black hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-8 overflow-y-auto flex-1">
          {step === 'details' ? (
            <form onSubmit={handleSubmitOrder} className="space-y-6">
              {/* Customer Contact */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">1. Contact & Delivery Info</h4>
                  {isAuthenticated && (
                    <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" /> Signed in as {user?.email}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kavita Sharma"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full text-xs p-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:border-[#cb6b88]"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-semibold text-gray-600">Email Address</label>
                      {isCheckingEmail && (
                        <span className="text-[10px] text-gray-500 flex items-center gap-1">
                          <Loader2 className="w-3 h-3 animate-spin text-[#cb6b88]" /> Checking...
                        </span>
                      )}
                    </div>
                    <input
                      type="email"
                      required
                      placeholder="kavita@gmail.com"
                      value={customerEmail}
                      onChange={(e) => {
                        setCustomerEmail(e.target.value);
                        if (userExists !== null) {
                          setUserExists(null);
                          setAccountMessage(null);
                        }
                      }}
                      onBlur={handleEmailBlur}
                      className="w-full text-xs p-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:border-[#cb6b88]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Mobile Phone (for delivery SMS/OTP)</label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full text-xs p-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:border-[#cb6b88]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">PIN Code</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="400001"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                      className="w-full text-xs p-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:border-[#cb6b88]"
                    />
                  </div>

                  {/* Account feedback banner if existing user */}
                  {!isAuthenticated && userExists === true && accountMessage && (
                    <div className="sm:col-span-2 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>{accountMessage}</span>
                    </div>
                  )}

                  {/* Dynamic Password Field if user does NOT exist */}
                  {!isAuthenticated && userExists === false && (
                    <div className="sm:col-span-2 bg-pink-50/70 p-3.5 rounded-2xl border border-pink-200/80 space-y-1.5 animate-in fade-in">
                      <div className="flex items-center justify-between">
                        <label className="block text-[11px] font-bold text-gray-900 flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-[#cb6b88]" />
                          Create Password for Your New Account
                        </label>
                        <span className="text-[10px] text-[#cb6b88] font-bold bg-white px-2 py-0.5 rounded-full border border-pink-200">
                          Auto-Login on Order
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-600">
                        New to Estele! Set a secure password to track your shipment and 1-click login anytime.
                      </p>
                      <input
                        type="password"
                        required
                        minLength={6}
                        placeholder="Choose password (min. 6 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-gray-300 rounded-xl focus:outline-none focus:border-[#cb6b88]"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">Street Address / Flat / Building</label>
                  <input
                    type="text"
                    required
                    placeholder="B-402, Royal Palms, Off LBS Marg"
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    className="w-full text-xs p-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:border-[#cb6b88]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">City</label>
                    <input
                      type="text"
                      required
                      placeholder="Mumbai"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full text-xs p-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:border-[#cb6b88]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">State</label>
                    <input
                      type="text"
                      required
                      placeholder="Maharashtra"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full text-xs p-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:border-[#cb6b88]"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">2. Payment Method</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-3 rounded-2xl border-2 cursor-pointer flex flex-col items-center justify-center text-center transition-all ${
                      paymentMethod === 'upi' ? 'border-[#cb6b88] bg-pink-50/50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <QrCode className="w-6 h-6 text-[#cb6b88] mb-1.5" />
                    <span className="text-xs font-bold text-gray-800">Instant UPI / QR</span>
                    <span className="text-[10px] text-emerald-700 font-semibold">Extra 5% Discount</span>
                  </div>

                  <div
                    onClick={() => setPaymentMethod('razorpay')}
                    className={`p-3 rounded-2xl border-2 cursor-pointer flex flex-col items-center justify-center text-center transition-all ${
                      paymentMethod === 'razorpay' ? 'border-[#cb6b88] bg-pink-50/50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <CreditCard className="w-6 h-6 text-indigo-600 mb-1.5" />
                    <span className="text-xs font-bold text-gray-800">Card / NetBanking</span>
                    <span className="text-[10px] text-gray-500">Secure Razorpay</span>
                  </div>

                  <div
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-3 rounded-2xl border-2 cursor-pointer flex flex-col items-center justify-center text-center transition-all ${
                      paymentMethod === 'cod' ? 'border-[#cb6b88] bg-pink-50/50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Banknote className="w-6 h-6 text-amber-600 mb-1.5" />
                    <span className="text-xs font-bold text-gray-800">Cash on Delivery</span>
                    <span className="text-[10px] text-gray-500">Pay at Doorstep</span>
                  </div>
                </div>

                {paymentMethod === 'upi' && (
                  <div className="bg-[#fcf8f2] p-4 rounded-2xl border border-amber-200 text-center space-y-2">
                    <p className="text-xs font-bold text-gray-800">Scan & Pay ₹{total.toLocaleString('en-IN')}</p>
                    <div className="w-36 h-36 bg-white p-2 border border-gray-300 rounded-xl mx-auto flex items-center justify-center shadow-inner">
                      {/* Stylized QR simulation */}
                      <img
                        src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=info@thewebvale.com&pn=Estele%20Jewelry&am=100"
                        alt="UPI QR Code"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <p className="text-[11px] text-gray-500 font-mono">UPI ID: info@thewebvale.com</p>
                  </div>
                )}
              </div>

              {/* Bill Summary */}
              <div className="bg-[#faf8f5] p-4 rounded-2xl border border-gray-200 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span>Items Subtotal ({items.length} items)</span>
                  <span className="font-semibold text-gray-900">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Coupon Discount</span>
                    <span>-₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping Fee</span>
                  <span className="font-semibold">{shippingFee === 0 ? <strong className="text-emerald-700">FREE</strong> : `₹${shippingFee}`}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST & Tax (3%)</span>
                  <span className="font-semibold text-gray-900">₹{taxAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-2 border-t border-gray-200">
                  <span>Amount to Pay</span>
                  <span className="text-base text-[#cb6b88]">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#cb6b88] hover:bg-[#ad3d5f] text-white font-bold text-xs py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
              >
                {isSubmitting ? (
                  <span>CONFIRMING ORDER...</span>
                ) : (
                  <>
                    <span>CONFIRM & PLACE ORDER (₹{total.toLocaleString('en-IN')})</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* ORDER SUCCESS & INVOICE SCREEN */
            <div className="text-center py-4 space-y-5" id="printable-invoice">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <span className="text-xs uppercase font-bold text-[#cb6b88] tracking-widest">Order Confirmed</span>
                <h2 className="font-serif-luxury text-2xl font-bold text-gray-900 mt-1">
                  Thank You, {placedOrder?.customer_name}!
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Your order <strong>#{placedOrder?.order_number}</strong> has been successfully booked.
                </p>
                <p className="text-xs text-gray-400">A tax invoice and confirmation receipt have been dispatched to {placedOrder?.customer_email}.</p>
                
                <div className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Account Active: You are now logged in as {placedOrder?.customer_email}</span>
                </div>
              </div>

              {/* Invoice Breakdown Card */}
              <div className="bg-[#faf8f5] p-5 rounded-2xl border border-stone-200 text-left text-xs space-y-3">
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <div>
                    <h5 className="font-bold text-gray-900 text-sm font-serif-luxury">ESTELE JEWELLERY</h5>
                    <p className="text-[10px] text-gray-500">GSTIN: 27AABCT3920M1ZX | HSN: 7117</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-gray-500">Invoice: #{placedOrder?.invoice?.invoice_number || 'EST-INV-2026-9041'}</span>
                    <p className="text-[10px] text-emerald-700 font-bold">STATUS: {placedOrder?.payment_status?.toUpperCase()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-[11px] text-gray-600">
                  <div>
                    <strong className="text-gray-900 block mb-0.5">Ship To:</strong>
                    {placedOrder?.customer_name}<br />
                    {placedOrder?.shipping_address?.address_line1}<br />
                    {placedOrder?.shipping_address?.city}, {placedOrder?.shipping_address?.state} - {placedOrder?.shipping_address?.pincode}
                  </div>
                  <div>
                    <strong className="text-gray-900 block mb-0.5">Order Metadata:</strong>
                    Date: {new Date().toLocaleDateString('en-IN')}<br />
                    Payment: {placedOrder?.payment_method?.toUpperCase()}<br />
                    Tracking: {placedOrder?.tracking_number}
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-200">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[10px] font-bold text-gray-400 uppercase">
                        <th className="pb-1">Item</th>
                        <th className="pb-1 text-center">Qty</th>
                        <th className="pb-1 text-right">Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {placedOrder?.items?.map((it, i) => (
                        <tr key={i} className="text-gray-800">
                          <td className="py-1.5">{it.product_name}</td>
                          <td className="py-1.5 text-center">{it.quantity}</td>
                          <td className="py-1.5 text-right">₹{it.total_price.toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="border-t border-gray-200 pt-2 space-y-1 text-right font-semibold">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal:</span>
                    <span>₹{placedOrder?.subtotal?.toLocaleString('en-IN')}</span>
                  </div>
                  {placedOrder?.discount_amount ? (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount Applied:</span>
                      <span>-₹{placedOrder.discount_amount.toLocaleString('en-IN')}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-gray-600">
                    <span>GST (3%):</span>
                    <span>₹{placedOrder?.tax_amount?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-1 border-t border-gray-200">
                    <span>Grand Total:</span>
                    <span>₹{placedOrder?.total_amount?.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* Print & Return Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={handlePrintInvoice}
                  className="flex-1 bg-gray-900 hover:bg-black text-white text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <Printer className="w-4 h-4" />
                  <span>PRINT TAX INVOICE</span>
                </button>

                <button
                  onClick={closeCheckoutModal}
                  className="flex-1 bg-[#cb6b88] hover:bg-[#ad3d5f] text-white text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <span>CONTINUE SHOPPING</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
