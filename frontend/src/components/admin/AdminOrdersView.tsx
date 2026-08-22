import React, { useState } from 'react';
import { Order } from '../../types';
import { Eye, Truck, CheckCircle2, Clock, Printer, X, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';

interface AdminOrdersViewProps {
  orders: Order[];
  onRefresh: () => void;
}

export const AdminOrdersView: React.FC<AdminOrdersViewProps> = ({ orders, onRefresh }) => {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const filteredOrders = statusFilter === 'all'
    ? orders
    : orders.filter((o) => o.order_status === statusFilter);

  const handleUpdateStatus = async (orderId: number, newStatus: string) => {
    setUpdatingStatus(true);
    try {
      await api.adminUpdateOrderStatus(orderId, { order_status: newStatus });
      onRefresh();
      if (selectedOrder) {
        setSelectedOrder((prev) => (prev ? { ...prev, order_status: newStatus as any } : null));
      }
    } catch (err: any) {
      alert('Error updating status: ' + err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 font-serif-luxury">Order Fulfillment & Logistics</h2>
          <p className="text-xs text-gray-500 mt-0.5">Manage customer deliveries, statuses, tracking IDs, and invoices</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 font-semibold">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-bold border border-gray-300 rounded-xl px-3 py-2 bg-white focus:outline-none"
          >
            <option value="all">All Orders</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#faf8f5] text-gray-500 font-bold uppercase text-[10px] border-b border-gray-200">
              <tr>
                <th className="p-3.5">Order #</th>
                <th className="p-3.5">Customer & City</th>
                <th className="p-3.5">Payment</th>
                <th className="p-3.5">Status Workflow</th>
                <th className="p-3.5">Total Amount</th>
                <th className="p-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-stone-50 transition-colors">
                  <td className="p-3.5 font-bold font-mono text-gray-900">{ord.order_number}</td>
                  <td className="p-3.5">
                    <p className="font-bold text-gray-900">{ord.customer_name}</p>
                    <p className="text-[10px] text-gray-400">{ord.shipping_address?.city}, {ord.shipping_address?.state}</p>
                  </td>
                  <td className="p-3.5">
                    <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                      {ord.payment_method} ({ord.payment_status})
                    </span>
                  </td>
                  <td className="p-3.5">
                    <select
                      value={ord.order_status}
                      onChange={(e) => handleUpdateStatus(ord.id, e.target.value)}
                      className="text-[11px] font-bold border border-gray-300 rounded-lg px-2 py-1 bg-white cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="p-3.5 font-extrabold text-gray-900">₹{ord.total_amount?.toLocaleString('en-IN')}</td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => setSelectedOrder(ord)}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-800 p-2 rounded-lg cursor-pointer"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl p-6 border border-gray-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#cb6b88]">Order Details</span>
                <h3 className="text-lg font-bold text-gray-900 font-serif-luxury">{selectedOrder.order_number}</h3>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-1 text-gray-400 hover:text-black">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-[#faf8f5] p-4 rounded-2xl border border-stone-200">
              <div>
                <strong className="text-gray-900 block mb-0.5">Customer:</strong>
                {selectedOrder.customer_name}<br />
                {selectedOrder.customer_email}<br />
                {selectedOrder.customer_phone}
              </div>
              <div>
                <strong className="text-gray-900 block mb-0.5">Shipping Address:</strong>
                {selectedOrder.shipping_address?.address_line1}<br />
                {selectedOrder.shipping_address?.city}, {selectedOrder.shipping_address?.state} - {selectedOrder.shipping_address?.pincode}
              </div>
            </div>

            <div className="border border-gray-100 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-2.5">Item</th>
                    <th className="p-2.5 text-center">Qty</th>
                    <th className="p-2.5 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {selectedOrder.items?.map((it, i) => (
                    <tr key={i}>
                      <td className="p-2.5">{it.product_name}</td>
                      <td className="p-2.5 text-center font-bold">{it.quantity}</td>
                      <td className="p-2.5 text-right font-bold">₹{it.total_price?.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl text-xs font-bold">
              <span>Grand Total:</span>
              <span className="text-sm text-[#cb6b88]">₹{selectedOrder.total_amount?.toLocaleString('en-IN')}</span>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full bg-gray-900 hover:bg-black text-white text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow uppercase"
            >
              <Printer className="w-4 h-4" />
              <span>Print Order Receipt</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
