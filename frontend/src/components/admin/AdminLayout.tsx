import React, { useState } from 'react';
import { LayoutDashboard, ShoppingBag, Box, Truck, FileText, ArrowLeft, Plus, ShieldCheck, LogOut, User } from 'lucide-react';
import { AdminDashboardView } from './AdminDashboardView';
import { AdminProductsView } from './AdminProductsView';
import { AdminInventoryView } from './AdminInventoryView';
import { AdminOrdersView } from './AdminOrdersView';
import { AdminInvoicesView } from './AdminInvoicesView';
import { Product, Order } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface AdminLayoutProps {
  onBackToStore: () => void;
  products: Product[];
  orders: Order[];
  onRefreshProducts: () => void;
  onRefreshOrders: () => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  onBackToStore,
  products,
  orders,
  onRefreshProducts,
  onRefreshOrders,
}) => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'inventory' | 'orders' | 'invoices'>('dashboard');

  const navTabs = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', name: 'Products & Catalog', icon: ShoppingBag },
    { id: 'inventory', name: 'Stock & Inventory', icon: Box },
    { id: 'orders', name: 'Orders & Deliveries', icon: Truck },
    { id: 'invoices', name: 'Finance & Invoicing', icon: FileText },
  ];

  const handleAdminLogout = () => {
    logout();
    onBackToStore();
  };

  return (
    <div className="min-h-screen bg-[#f4f2ee] flex flex-col">
      {/* Top Admin Bar */}
      <header className="bg-stone-900 text-white px-4 sm:px-8 py-3 flex items-center justify-between border-b border-stone-800 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToStore}
            className="flex items-center gap-1.5 text-xs font-bold bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Storefront</span>
          </button>
          <span className="text-gray-500 font-bold">|</span>
          <div className="flex items-center gap-2">
            <span className="font-serif-luxury text-lg font-bold tracking-wider text-[#d4af37]">ESTELE</span>
            <span className="bg-[#cb6b88] text-white text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
              ADMIN OS
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-gray-300">
          <div className="hidden sm:flex items-center gap-2 bg-stone-800/90 px-3 py-1.5 rounded-xl border border-stone-700">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-gray-300">{user?.email || 'admin@estele.co'}</span>
            <span className="text-[10px] bg-pink-900 text-pink-200 font-bold px-1.5 rounded uppercase">
              {user?.role || 'Admin'}
            </span>
          </div>

          <button
            onClick={handleAdminLogout}
            className="flex items-center gap-1.5 text-xs font-bold bg-red-950/80 hover:bg-red-900 text-red-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer border border-red-800/50"
            title="Sign Out of Admin Session"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Admin Body */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto p-4 sm:p-6 gap-6">
        {/* Sidebar Nav */}
        <aside className="w-full md:w-64 bg-white p-4 rounded-3xl border border-stone-200 shadow-sm h-fit space-y-1">
          <div className="px-3 py-2 text-[10px] font-bold uppercase text-gray-400 tracking-wider">
            Management Suite
          </div>
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#cb6b88] text-white shadow-md'
                    : 'text-gray-600 hover:bg-stone-50 hover:text-black'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </aside>

        {/* Content Area */}
        <main className="flex-1">
          {activeTab === 'dashboard' && (
            <AdminDashboardView
              onNavigateTab={(t) => setActiveTab(t as any)}
              onOpenAddProduct={() => setActiveTab('products')}
            />
          )}
          {activeTab === 'products' && (
            <AdminProductsView products={products} onRefresh={onRefreshProducts} />
          )}
          {activeTab === 'inventory' && (
            <AdminInventoryView products={products} onRefresh={onRefreshProducts} />
          )}
          {activeTab === 'orders' && (
            <AdminOrdersView orders={orders} onRefresh={onRefreshOrders} />
          )}
          {activeTab === 'invoices' && (
            <AdminInvoicesView orders={orders} />
          )}
        </main>
      </div>
    </div>
  );
};
