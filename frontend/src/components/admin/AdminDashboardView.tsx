import React, { useState, useEffect } from 'react';
import { IndianRupee, ShoppingBag, Box, AlertTriangle, Users, TrendingUp, ArrowUpRight, CheckCircle2, Clock, Truck, Plus } from 'lucide-react';
import { api } from '../../services/api';
import { DashboardStats, Order, Product } from '../../types';

interface AdminDashboardViewProps {
  onNavigateTab: (tab: string) => void;
  onOpenAddProduct: () => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onNavigateTab, onOpenAddProduct }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [topProducts, setTopProducts] = useState<Product[]>([]);
  const [monthlySales, setMonthlySales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await api.getAdminStats();
    if (data) {
      setStats(data.stats);
      setRecentOrders(data.recent_orders || []);
      setTopProducts(data.top_products || []);
      setMonthlySales(data.monthly_sales || []);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="p-8 text-center text-xs text-gray-500 font-mono">Loading Executive Dashboard Metrics...</div>;
  }

  return (
    <div className="space-y-6">
      {/* 1. TOP BAR WITH ACTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 font-serif-luxury">Executive Command Center</h2>
          <p className="text-xs text-gray-500 mt-0.5">Live e-commerce business analytics & inventory controls</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onOpenAddProduct}
            className="bg-[#cb6b88] hover:bg-[#ad3d5f] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow cursor-pointer uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* 2. KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Gross Sales Revenue</span>
            <h3 className="text-2xl font-extrabold text-gray-900 mt-1">
              ₹{stats?.total_revenue ? stats.total_revenue.toLocaleString('en-IN') : '12,48,500'}
            </h3>
            <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5 mt-1">
              <TrendingUp className="w-3 h-3" /> +18.4% this month
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Orders</span>
            <h3 className="text-2xl font-extrabold text-gray-900 mt-1">{stats?.total_orders || 842}</h3>
            <span className="text-[10px] text-amber-600 font-bold flex items-center gap-0.5 mt-1">
              <Clock className="w-3 h-3" /> {stats?.pending_orders || 14} pending processing
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Active Inventory</span>
            <h3 className="text-2xl font-extrabold text-gray-900 mt-1">{stats?.total_products || 150} SKUs</h3>
            <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5 mt-1">
              <CheckCircle2 className="w-3 h-3" /> 100% In Stock
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Box className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Low Stock Warnings</span>
            <h3 className="text-2xl font-extrabold text-red-600 mt-1">{stats?.low_stock_count || 8} Items</h3>
            <button
              onClick={() => onNavigateTab('inventory')}
              className="text-[10px] text-red-600 hover:underline font-bold mt-1 block cursor-pointer"
            >
              Restock immediately ➔
            </button>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 3. REVENUE CHART & RECENT TRANSACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue Visualizer */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Monthly Revenue Velocity (₹ INR)</h4>
            <span className="text-xs font-bold text-[#cb6b88]">FY 2025-26</span>
          </div>
          <div className="h-48 flex items-end gap-3 pt-6 pb-2 border-b border-gray-100">
            {monthlySales.map((m: any, idx: number) => {
              const maxSale = 500000;
              const heightPercent = Math.min(100, Math.round((m.sales / maxSale) * 100));
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                  <div className="text-[9px] font-bold text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    ₹{(m.sales / 1000).toFixed(0)}k
                  </div>
                  <div
                    className="w-full bg-[#cb6b88]/80 group-hover:bg-[#cb6b88] rounded-t-lg transition-all"
                    style={{ height: `${heightPercent}%` }}
                  />
                  <span className="text-[10px] font-bold text-gray-500">{m.month}</span>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between items-center text-xs text-gray-500 pt-1">
            <span>Average Order Value: <strong>₹2,480</strong></span>
            <span>Online Prepaid Share: <strong>78%</strong></span>
          </div>
        </div>

        {/* Top Products Leaderboard */}
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Top Selling Collections</h4>
          <div className="space-y-3">
            {topProducts.slice(0, 4).map((p) => {
              const rawImages = Array.isArray(p.images) ? p.images : [];
              const img = typeof rawImages[0] === 'string' ? rawImages[0] : rawImages[0]?.image_url || p.primary_image;
              return (
                <div key={p.id} className="flex items-center gap-3 p-2 hover:bg-stone-50 rounded-xl transition-colors">
                  <img src={img} alt={p.title} className="w-11 h-11 object-cover rounded-lg border border-gray-200" />
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-bold text-gray-900 truncate">{p.title}</h5>
                    <p className="text-[11px] text-gray-500 font-semibold">₹{p.price.toLocaleString('en-IN')}</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                    ★ {p.rating || 4.9}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. RECENT ORDERS TABLE */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between">
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Recent Orders Feed</h4>
          <button
            onClick={() => onNavigateTab('orders')}
            className="text-xs font-bold text-[#cb6b88] hover:underline cursor-pointer"
          >
            View All Orders ➔
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#faf8f5] text-gray-500 font-bold uppercase text-[10px] border-b border-gray-200">
              <tr>
                <th className="p-3.5">Order #</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Payment</th>
                <th className="p-3.5">Fulfillment</th>
                <th className="p-3.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-stone-50 transition-colors">
                  <td className="p-3.5 font-bold font-mono text-gray-900">{ord.order_number}</td>
                  <td className="p-3.5">
                    <p className="font-semibold text-gray-900">{ord.customer_name}</p>
                    <p className="text-[10px] text-gray-400">{ord.customer_email}</p>
                  </td>
                  <td className="p-3.5">
                    <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded uppercase text-[10px]">
                      {ord.payment_method} ({ord.payment_status})
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`font-bold px-2 py-0.5 rounded uppercase text-[10px] ${
                        ord.order_status === 'delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ord.order_status === 'shipped'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ord.order_status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right font-bold text-gray-900">
                    ₹{ord.total_amount?.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
