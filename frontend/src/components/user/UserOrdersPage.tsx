import React, { useState, useEffect } from 'react';
import { Order, Product } from '../../types';
import { ShoppingBag, Truck, CheckCircle2, Clock, Printer, ArrowLeft, ShieldCheck, Package, ExternalLink, RefreshCw, Search, Sparkles, MapPin, Tag, ChevronRight, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { api } from '../../services/api';

interface UserOrdersPageProps {
  onBackToStore: () => void;
  onSelectProduct?: (product: Product) => void;
  onExploreCollections?: () => void;
}

export const UserOrdersPage: React.FC<UserOrdersPageProps> = ({ onBackToStore, onExploreCollections }) => {
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const { addToCart } = useCart();
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeStatusTab, setActiveStatusTab] = useState<'all' | 'in_transit' | 'delivered'>('all');
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState<Order | null>(null);

  const fetchUserOrders = async () => {
    if (!isAuthenticated || !user) {
      setUserOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const orders = await api.getUserOrders(user.email, user.id);
      setUserOrders(orders);
    } catch (err) {
      console.error('Failed to load user orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserOrders();
  }, [user, isAuthenticated]);

  const filteredOrders = userOrders.filter((ord) => {
    // Status tab filter
    if (activeStatusTab === 'in_transit' && (ord.order_status === 'delivered' || ord.order_status === 'cancelled')) {
      return false;
    }
    if (activeStatusTab === 'delivered' && ord.order_status !== 'delivered') {
      return false;
    }

    // Search filter
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchNumber = ord.order_number.toLowerCase().includes(q);
      const matchItem = ord.items?.some((it) => it.product_name.toLowerCase().includes(q));
      const matchTrack = ord.tracking_number?.toLowerCase().includes(q);
      return matchNumber || matchItem || matchTrack;
    }
    return true;
  });

  const getStatusStep = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 1;
      case 'processing': return 2;
      case 'shipped': return 3;
      case 'delivered': return 4;
      default: return 1;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* 1. HEADER & BREADCRUMB */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <button
            onClick={onBackToStore}
            className="flex items-center gap-1.5 text-xs font-bold text-[#cb6b88] hover:underline cursor-pointer mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shopping</span>
          </button>
          <div className="flex items-center gap-3">
            <h1 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-gray-900">
              My Orders & Invoices
            </h1>
            {isAuthenticated && userOrders.length > 0 && (
              <span className="text-xs font-bold bg-pink-100 text-[#cb6b88] px-3 py-1 rounded-full">
                {userOrders.length} {userOrders.length === 1 ? 'Order' : 'Orders'}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {isAuthenticated
              ? `Showing verified purchases & shipment tracking for ${user?.email}`
              : 'Sign in to access your personal order history and printable GST tax invoices.'}
          </p>
        </div>

        {isAuthenticated && (
          <button
            onClick={fetchUserOrders}
            className="flex items-center gap-1.5 bg-white border border-gray-300 hover:border-[#cb6b88] text-gray-700 hover:text-[#cb6b88] text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-all cursor-pointer w-fit"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Status</span>
          </button>
        )}
      </div>

      {/* 2. AUTHENTICATION PROMPT IF LOGGED OUT */}
      {!isAuthenticated ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-stone-200 shadow-sm text-center max-w-xl mx-auto space-y-5">
          <div className="w-16 h-16 rounded-full bg-pink-50 text-[#cb6b88] flex items-center justify-center mx-auto shadow-inner">
            <User className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="font-serif-luxury text-xl sm:text-2xl font-bold text-gray-900">
              Sign In to View Your Orders
            </h2>
            <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
              Your orders and tax invoices are linked to your Estele account. Please sign in with your email or 1-click Google login to track packages and view receipts.
            </p>
          </div>
          <button
            onClick={() => openAuthModal('login')}
            className="bg-[#cb6b88] hover:bg-[#ad3d5f] text-white text-xs font-bold px-8 py-3.5 rounded-xl uppercase tracking-wider shadow-md transition-all hover:scale-105 cursor-pointer"
          >
            Sign In with Google / Email
          </button>
        </div>
      ) : (
        /* 3. LOGGED IN CUSTOMER ORDERS FEED */
        <div className="space-y-6">
          {/* Filter & Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl w-full sm:w-auto text-xs font-bold">
              <button
                onClick={() => setActiveStatusTab('all')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeStatusTab === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                All Orders ({userOrders.length})
              </button>
              <button
                onClick={() => setActiveStatusTab('in_transit')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeStatusTab === 'in_transit' ? 'bg-white text-[#cb6b88] shadow-sm' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                In-Transit
              </button>
              <button
                onClick={() => setActiveStatusTab('delivered')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeStatusTab === 'delivered' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Delivered
              </button>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search order #, product..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2 bg-[#faf8f5] border border-gray-300 rounded-xl focus:outline-none focus:border-[#cb6b88]"
              />
            </div>
          </div>

          {/* Orders List */}
          {loading ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-stone-200 p-8 space-y-3">
              <RefreshCw className="w-8 h-8 text-[#cb6b88] animate-spin mx-auto" />
              <p className="text-xs text-gray-500 font-mono">Fetching your orders and carrier tracking info...</p>
            </div>
          ) : filteredOrders.length > 0 ? (
            <div className="space-y-6">
              {filteredOrders.map((ord) => {
                const currentStep = getStatusStep(ord.order_status);

                return (
                  <div
                    key={ord.id}
                    className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden transition-all hover:border-[#cb6b88]/50"
                  >
                    {/* Order Top Bar */}
                    <div className="bg-[#faf8f5] p-5 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-extrabold text-sm text-gray-900">
                            #{ord.order_number}
                          </span>
                          <span
                            className={`font-bold px-2.5 py-0.5 rounded-full uppercase text-[10px] ${
                              ord.order_status === 'delivered'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ord.order_status === 'shipped'
                                ? 'bg-indigo-100 text-indigo-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {ord.order_status}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 mt-1">
                          Placed on {new Date(ord.created_at || Date.now()).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right sm:text-right">
                          <span className="text-[10px] font-bold uppercase text-gray-400 block">Total Paid</span>
                          <span className="text-sm font-extrabold text-gray-900">
                            ₹{ord.total_amount?.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedOrderForInvoice(ord);
                            setTimeout(() => window.print(), 100);
                          }}
                          className="bg-white hover:bg-stone-50 text-gray-800 border border-gray-300 px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Invoice</span>
                        </button>
                      </div>
                    </div>

                    {/* Order Visual Tracking Timeline */}
                    <div className="p-5 sm:p-6 border-b border-gray-100 bg-stone-50/40">
                      <div className="max-w-2xl mx-auto">
                        <div className="grid grid-cols-4 relative text-center text-xs">
                          {/* Progress Line */}
                          <div className="absolute top-4 left-6 right-6 h-1 bg-gray-200 -z-0">
                            <div
                              className="h-full bg-[#cb6b88] transition-all duration-700"
                              style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                            />
                          </div>

                          {/* Step 1: Placed */}
                          <div className="flex flex-col items-center relative z-10">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${currentStep >= 1 ? 'bg-[#cb6b88] text-white shadow' : 'bg-gray-200 text-gray-600'}`}>
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-[11px] mt-1.5 text-gray-800">Order Placed</span>
                          </div>

                          {/* Step 2: Processing */}
                          <div className="flex flex-col items-center relative z-10">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${currentStep >= 2 ? 'bg-[#cb6b88] text-white shadow' : 'bg-gray-200 text-gray-600'}`}>
                              <Package className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-[11px] mt-1.5 text-gray-800">Packed</span>
                          </div>

                          {/* Step 3: Shipped */}
                          <div className="flex flex-col items-center relative z-10">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${currentStep >= 3 ? 'bg-[#cb6b88] text-white shadow' : 'bg-gray-200 text-gray-600'}`}>
                              <Truck className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-[11px] mt-1.5 text-gray-800">In-Transit</span>
                          </div>

                          {/* Step 4: Delivered */}
                          <div className="flex flex-col items-center relative z-10">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${currentStep >= 4 ? 'bg-emerald-600 text-white shadow' : 'bg-gray-200 text-gray-600'}`}>
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-[11px] mt-1.5 text-gray-800">Delivered</span>
                          </div>
                        </div>

                        {ord.tracking_number && (
                          <div className="mt-4 pt-3 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-600 gap-2">
                            <div className="flex items-center gap-2">
                              <Truck className="w-4 h-4 text-[#cb6b88]" />
                              <span>Carrier: <strong>BlueDart Express</strong> (AWB: <span className="font-mono font-bold text-gray-900">{ord.tracking_number}</span>)</span>
                            </div>
                            <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
                              Estimated Delivery: Within 2-3 Business Days
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Order Items Table */}
                    <div className="p-5 sm:p-6 space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Purchased Items ({ord.items?.length || 1})</h4>
                      <div className="divide-y divide-gray-100">
                        {ord.items?.map((it, idx) => (
                          <div key={idx} className="py-3 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5 min-w-0">
                              <img
                                src={it.image_url || 'https://estele.co/cdn/shop/files/banner.jpg_3.jpg'}
                                alt={it.product_name}
                                className="w-14 h-14 object-cover rounded-xl border border-gray-200 bg-[#faf8f5] flex-shrink-0"
                              />
                              <div className="min-w-0">
                                <h5 className="font-bold text-xs text-gray-900 truncate leading-snug">{it.product_name}</h5>
                                <p className="text-[11px] text-gray-500 mt-0.5">
                                  Qty: <strong>{it.quantity}</strong> × ₹{it.unit_price?.toLocaleString('en-IN')}
                                </p>
                              </div>
                            </div>

                            <div className="text-right flex-shrink-0">
                              <span className="text-xs font-extrabold text-gray-900">
                                ₹{it.total_price?.toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Shipping Address & Summary Breakdown */}
                    <div className="bg-[#faf8f5] p-5 sm:p-6 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-600">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Delivered To</span>
                        <p className="font-bold text-gray-900">{ord.customer_name}</p>
                        <p className="text-gray-600 leading-relaxed">
                          {ord.shipping_address?.address_line1}<br />
                          {ord.shipping_address?.city}, {ord.shipping_address?.state} - {ord.shipping_address?.pincode}
                        </p>
                        <p className="text-gray-500 mt-1">Phone: {ord.customer_phone}</p>
                      </div>

                      <div className="space-y-1.5 text-right font-semibold">
                        <div className="flex justify-between text-gray-600">
                          <span>Items Subtotal:</span>
                          <span>₹{ord.subtotal?.toLocaleString('en-IN')}</span>
                        </div>
                        {ord.discount_amount ? (
                          <div className="flex justify-between text-emerald-700">
                            <span>Discount ({ord.coupon_code || 'VOUCHER'}):</span>
                            <span>-₹{ord.discount_amount.toLocaleString('en-IN')}</span>
                          </div>
                        ) : null}
                        <div className="flex justify-between text-gray-600">
                          <span>Shipping Fee:</span>
                          <span>{ord.shipping_fee === 0 ? <strong className="text-emerald-700">FREE</strong> : `₹${ord.shipping_fee}`}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>GST (3%):</span>
                          <span>₹{ord.tax_amount?.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-2 border-t border-gray-200">
                          <span>Grand Total Paid:</span>
                          <span className="text-base text-[#cb6b88]">₹{ord.total_amount?.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* EMPTY ORDERS STATE FOR LOGGED IN USER */
            <div className="text-center py-20 bg-white rounded-3xl border border-stone-200 p-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-pink-50 text-[#cb6b88] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif-luxury text-xl font-bold text-gray-800">
                  No orders found for {user?.name}
                </h3>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  You haven't placed any jewelry orders with this account yet. Discover our handcrafted Hasli and Sitaara collections.
                </p>
              </div>
              <button
                onClick={onBackToStore}
                className="bg-[#cb6b88] hover:bg-[#ad3d5f] text-white text-xs font-bold px-8 py-3 rounded-xl uppercase tracking-wider shadow cursor-pointer transition-all hover:scale-105"
              >
                DISCOVER COLLECTIONS
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
