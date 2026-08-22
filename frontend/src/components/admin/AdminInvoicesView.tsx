import React, { useState } from 'react';
import { Invoice, Order } from '../../types';
import { Printer, Mail, CheckCircle2, Download, Search } from 'lucide-react';
import { api } from '../../services/api';

interface AdminInvoicesViewProps {
  orders: Order[];
}

export const AdminInvoicesView: React.FC<AdminInvoicesViewProps> = ({ orders }) => {
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(orders[0] || null);
  const [emailStatus, setEmailStatus] = useState<string | null>(null);

  const handleSendEmail = async (orderId: number) => {
    setEmailStatus('Dispatching invoice via SMTP...');
    await api.adminSendInvoiceEmail(orderId);
    setEmailStatus('GST Tax Invoice successfully dispatched to customer inbox via SMTP!');
    setTimeout(() => setEmailStatus(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 font-serif-luxury">Financial & Invoicing Repository</h2>
        <p className="text-xs text-gray-500 mt-0.5">GST-compliant invoice generation, email dispatching, and accounting ledger</p>
      </div>

      {emailStatus && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{emailStatus}</span>
        </div>
      )}

      {/* Grid: Invoice List & Live Printable Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoice List */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4 space-y-2.5 max-h-[70vh] overflow-y-auto">
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2">Issued Invoices</h4>
          {orders.map((ord) => (
            <div
              key={ord.id}
              onClick={() => setSelectedInvoiceOrder(ord)}
              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                selectedInvoiceOrder?.id === ord.id
                  ? 'bg-pink-50/50 border-[#cb6b88] shadow-sm'
                  : 'bg-white border-gray-200 hover:bg-stone-50'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs font-bold text-gray-900">
                  {ord.invoice?.invoice_number || `EST-INV-2026-${ord.id}`}
                </span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">PAID</span>
              </div>
              <p className="text-xs font-semibold text-gray-700 mt-1">{ord.customer_name}</p>
              <p className="text-[11px] font-extrabold text-[#cb6b88] mt-0.5">₹{ord.total_amount?.toLocaleString('en-IN')}</p>
            </div>
          ))}
        </div>

        {/* Live Tax Invoice Preview */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 shadow-sm p-6 space-y-5">
          {selectedInvoiceOrder ? (
            <div className="border border-gray-200 rounded-2xl p-6 bg-[#faf8f5] space-y-4 text-xs" id="admin-invoice-print">
              <div className="flex justify-between border-b border-gray-200 pb-4">
                <div>
                  <h3 className="font-serif-luxury text-xl font-bold text-gray-900">ESTELE JEWELLERY INDIA</h3>
                  <p className="text-[10px] text-gray-500">Official Tax Invoice | GSTIN: 27AABCT3920M1ZX</p>
                  <p className="text-[10px] text-gray-500">Corporate Hub: Mindspace Madhapur, Hyderabad - 500081</p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-xs text-gray-800">
                    {selectedInvoiceOrder.invoice?.invoice_number || `EST-INV-2026-${selectedInvoiceOrder.id}`}
                  </span>
                  <p className="text-[10px] text-gray-500">Date: {new Date().toLocaleDateString('en-IN')}</p>
                  <p className="text-[10px] font-bold text-emerald-700">STATUS: PAID</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-[11px] text-gray-700">
                <div>
                  <strong className="text-gray-900 block mb-0.5">Billed To (Customer):</strong>
                  {selectedInvoiceOrder.customer_name}<br />
                  {selectedInvoiceOrder.customer_email}<br />
                  {selectedInvoiceOrder.shipping_address?.address_line1}<br />
                  {selectedInvoiceOrder.shipping_address?.city}, {selectedInvoiceOrder.shipping_address?.state}
                </div>
                <div>
                  <strong className="text-gray-900 block mb-0.5">Order Logistics:</strong>
                  Order Ref: #{selectedInvoiceOrder.order_number}<br />
                  Payment Gateway: {selectedInvoiceOrder.payment_method?.toUpperCase()}<br />
                  Tracking Carrier: {selectedInvoiceOrder.tracking_number}
                </div>
              </div>

              <div className="pt-2">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-100 text-gray-500 font-bold uppercase text-[10px]">
                      <th className="p-2">Description</th>
                      <th className="p-2 text-center">HSN</th>
                      <th className="p-2 text-center">Qty</th>
                      <th className="p-2 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {selectedInvoiceOrder.items?.map((it, i) => (
                      <tr key={i}>
                        <td className="p-2 font-semibold text-gray-900">{it.product_name}</td>
                        <td className="p-2 text-center text-gray-500">7117</td>
                        <td className="p-2 text-center font-bold">{it.quantity}</td>
                        <td className="p-2 text-right font-bold">₹{it.total_price?.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-gray-200 pt-3 space-y-1 text-right font-semibold">
                <div className="flex justify-between text-gray-600">
                  <span>Taxable Subtotal:</span>
                  <span>₹{selectedInvoiceOrder.subtotal?.toLocaleString('en-IN')}</span>
                </div>
                {selectedInvoiceOrder.discount_amount ? (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount Applied:</span>
                    <span>-₹{selectedInvoiceOrder.discount_amount.toLocaleString('en-IN')}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-gray-600">
                  <span>GST (3%):</span>
                  <span>₹{selectedInvoiceOrder.tax_amount?.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-2 border-t border-gray-200">
                  <span>Grand Total Paid:</span>
                  <span>₹{selectedInvoiceOrder.total_amount?.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex gap-3 pt-3 border-t border-gray-200">
                <button
                  onClick={() => window.print()}
                  className="flex-1 bg-gray-900 hover:bg-black text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print PDF Invoice</span>
                </button>

                <button
                  onClick={() => handleSendEmail(selectedInvoiceOrder.id)}
                  className="flex-1 bg-[#cb6b88] hover:bg-[#ad3d5f] text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <Mail className="w-4 h-4" />
                  <span>Dispatch Email to Customer</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-20 text-gray-400 text-xs">Select an invoice from the left.</div>
          )}
        </div>
      </div>
    </div>
  );
};
