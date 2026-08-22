import React, { useState, useEffect } from 'react';
import { AlertTriangle, Plus, RefreshCw, Box, Search, CheckCircle2, History } from 'lucide-react';
import { api } from '../../services/api';
import { Product } from '../../types';

interface AdminInventoryViewProps {
  products: Product[];
  onRefresh: () => void;
}

export const AdminInventoryView: React.FC<AdminInventoryViewProps> = ({ products, onRefresh }) => {
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [adjustQty, setAdjustQty] = useState(20);
  const [changeType, setChangeType] = useState('restock');
  const [reason, setReason] = useState('New shipment arrival');
  const [isAdjusting, setIsAdjusting] = useState(false);

  const lowStockItems = products.filter((p) => p.stock_quantity <= (p.low_stock_threshold || 5));
  const displayedItems = filterLowStock ? lowStockItems : products;

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setIsAdjusting(true);

    try {
      await api.adminAdjustStock(selectedProduct.id, {
        change_type: changeType,
        quantity: changeType === 'damage' || changeType === 'adjustment' ? -Math.abs(adjustQty) : Math.abs(adjustQty),
        reason,
      });
      setSelectedProduct(null);
      onRefresh();
    } catch (err: any) {
      alert('Error updating stock: ' + err.message);
    } finally {
      setIsAdjusting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 font-serif-luxury">Warehouse & Stock Inventory</h2>
          <p className="text-xs text-gray-500 mt-0.5">Real-time stock depletion alerts, restock logs, and SKU auditing</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setFilterLowStock(!filterLowStock)}
            className={`text-xs font-bold px-4 py-2.5 rounded-xl border flex items-center gap-1.5 transition-colors cursor-pointer ${
              filterLowStock ? 'bg-red-600 text-white border-red-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            <span>{filterLowStock ? 'Showing Low Stock Only' : `Low Stock Alert (${lowStockItems.length})`}</span>
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#faf8f5] text-gray-500 font-bold uppercase text-[10px] border-b border-gray-200">
              <tr>
                <th className="p-3.5">Item & SKU</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Unit Price</th>
                <th className="p-3.5">Current Stock</th>
                <th className="p-3.5">Inventory Status</th>
                <th className="p-3.5 text-right">Quick Restock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {displayedItems.map((p) => {
                const rawImages = Array.isArray(p.images) ? p.images : [];
                const img = typeof rawImages[0] === 'string' ? rawImages[0] : (rawImages[0] as any)?.image_url || p.primary_image;
                const isLow = p.stock_quantity <= 5;
                return (
                  <tr key={p.id} className="hover:bg-stone-50 transition-colors">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img src={img} alt={p.title} className="w-10 h-10 object-cover rounded-lg border border-gray-200" />
                        <div>
                          <h5 className="font-bold text-gray-900 line-clamp-1">{p.title}</h5>
                          <span className="font-mono text-[10px] text-gray-400">{p.sku}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 text-gray-600">{p.category_name}</td>
                    <td className="p-3.5 font-bold text-gray-900">₹{p.price?.toLocaleString('en-IN')}</td>
                    <td className="p-3.5 font-extrabold text-sm text-gray-900">{p.stock_quantity} units</td>
                    <td className="p-3.5">
                      {isLow ? (
                        <span className="bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded text-[10px] flex items-center gap-1 w-fit">
                          <AlertTriangle className="w-3 h-3" /> LOW STOCK
                        </span>
                      ) : (
                        <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px] flex items-center gap-1 w-fit">
                          <CheckCircle2 className="w-3 h-3" /> HEALTHY
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => setSelectedProduct(p)}
                        className="bg-[#cb6b88] hover:bg-[#ad3d5f] text-white text-[11px] font-bold px-3 py-1.5 rounded-lg cursor-pointer shadow-sm"
                      >
                        Adjust Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 border border-gray-100 space-y-4">
            <div>
              <span className="text-[10px] font-bold uppercase text-[#cb6b88]">Stock Adjustment</span>
              <h3 className="text-base font-bold text-gray-900 font-serif-luxury mt-0.5">{selectedProduct.title}</h3>
              <p className="text-xs text-gray-500">Current Stock: <strong>{selectedProduct.stock_quantity} units</strong></p>
            </div>

            <form onSubmit={handleAdjustStock} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Adjustment Type</label>
                <select
                  value={changeType}
                  onChange={(e) => setChangeType(e.target.value)}
                  className="w-full p-2.5 border border-gray-300 rounded-xl bg-gray-50"
                >
                  <option value="restock">Restock (+ Addition)</option>
                  <option value="adjustment">Manual Count Adjustment</option>
                  <option value="damage">Damage / Scrap (- Deduction)</option>
                  <option value="return">Customer Return (+ Addition)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Quantity</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(Number(e.target.value))}
                  className="w-full p-2.5 border border-gray-300 rounded-xl bg-gray-50 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Reason / Notes</label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full p-2.5 border border-gray-300 rounded-xl bg-gray-50"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="flex-1 bg-gray-200 text-gray-800 font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAdjusting}
                  className="flex-1 bg-[#cb6b88] hover:bg-[#ad3d5f] text-white font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  {isAdjusting ? 'Updating...' : 'Commit Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
