import React from 'react';
import { Order } from '../../types';
import { ShoppingBag, Truck, CheckCircle2, Clock, Printer, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface UserOrdersPageProps {
  orders: Order[];
  onBackToStore: () => void;
}

export const UserOrdersPage: React.FC<UserOrdersPageProps> = ({ orders, onBackToStore }) => {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-stone-200">
        <div>
          <button
            onClick={onBackToStore}
            className="flex items-center gap-1.5 text-xs font-bold text-[#cb6b88] hover:underline cursor-pointer mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Store</span>
          </button>
          <h1 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-gray-900">
            My Orders & Invoices
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">Track your royal jewelry shipments and download GST receipts</p>
        </div>
      </div>

      <div className="space-y-4">
        {orders.length > 0 ? (
          orders.map((ord) => (
            <div key={ord.id} className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-100 gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-gray-900">Order #{ord.order_number}</span>
                  <p className="text-[11px] text-gray-400">Placed on {new Date(ord.created_at || Date.now()).toLocaleDateString('en-IN')}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                      ord.order_status === 'delivered'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {ord.order_status}
                  </span>
                  <span className="text-[10px] font-bold bg-gray-100 text-gray-700 px-2 py-1 rounded-full uppercase">
                    {ord.payment_method} ({ord.payment_status})
                  </span>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2">
                {ord.items?.map((it, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs py-1">
                    <span className="font-semibold text-gray-800">{it.product_name} (x{it.quantity})</span>
                    <span className="font-bold text-gray-900">₹{it.total_price?.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              {/* Total & Action */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
                <div>
                  <span className="text-gray-500">Total Paid: </span>
                  <strong className="text-sm text-gray-900">₹{ord.total_amount?.toLocaleString('en-IN')}</strong>
                </div>
                <button
                  onClick={() => window.print()}
                  className="bg-gray-900 hover:bg-black text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-16 bg-white rounded-3xl border border-stone-200 p-8 space-y-3">
            <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto" />
            <h3 className="font-serif-luxury text-lg font-bold text-gray-700">No orders found</h3>
            <p className="text-xs text-gray-400">You haven't placed any jewelry orders yet.</p>
            <button
              onClick={onBackToStore}
              className="bg-[#cb6b88] text-white text-xs font-bold px-6 py-2.5 rounded-xl uppercase"
            >
              Explore Collections
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
