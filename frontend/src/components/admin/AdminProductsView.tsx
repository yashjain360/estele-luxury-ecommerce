import React, { useState } from 'react';
import { Product } from '../../types';
import { Plus, Search, Edit3, Trash2, CheckCircle, AlertCircle, X, Sparkles, Image as ImageIcon } from 'lucide-react';
import { api } from '../../services/api';

interface AdminProductsViewProps {
  products: Product[];
  onRefresh: () => void;
}

export const AdminProductsView: React.FC<AdminProductsViewProps> = ({ products, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [categoryName, setCategoryName] = useState('Earrings');
  const [price, setPrice] = useState('');
  const [comparePrice, setComparePrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('50');
  const [sku, setSku] = useState('');
  const [material, setMaterial] = useState('High-Grade Alloy');
  const [plating, setPlating] = useState('24Kt Gold Plated');
  const [occasion, setOccasion] = useState('Festive & Wedding');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredProducts = products.filter((p) => {
    if (selectedCategory !== 'all' && !p.category_name?.toLowerCase().includes(selectedCategory.toLowerCase())) {
      return false;
    }
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return p.title.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    }
    return true;
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setTitle('');
    setCategoryName('Earrings');
    setPrice('999');
    setComparePrice('1499');
    setStockQuantity('50');
    setSku('EST-' + Math.floor(1000 + Math.random() * 9000));
    setMaterial('High-Grade Alloy');
    setPlating('24Kt Gold Plated');
    setOccasion('Festive');
    setImageUrl('https://estele.co/cdn/shop/files/banner.jpg_3.jpg');
    setDescription('Handcrafted luxury jewelry with durable gold polish and skin-friendly finish.');
    setIsModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setTitle(p.title);
    setCategoryName(p.category_name || 'Earrings');
    setPrice(String(p.price));
    setComparePrice(String(p.compare_at_price || ''));
    setStockQuantity(String(p.stock_quantity || '50'));
    setSku(p.sku);
    setMaterial(p.material || 'High-Grade Alloy');
    setPlating(p.plating || '24Kt Gold Plated');
    setOccasion(p.occasion || 'Festive');
    const rawImages = Array.isArray(p.images) ? p.images : [];
    const img = typeof rawImages[0] === 'string' ? rawImages[0] : (rawImages[0] as any)?.image_url || p.primary_image;
    setImageUrl(img || '');
    setDescription(p.description || '');
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        title,
        category_name: categoryName,
        price: Number(price),
        compare_at_price: comparePrice ? Number(comparePrice) : Number(price) * 1.4,
        stock_quantity: Number(stockQuantity),
        sku,
        material,
        plating,
        occasion,
        description,
        images: imageUrl ? [imageUrl] : [],
      };

      if (editingProduct) {
        await api.adminUpdateProduct(editingProduct.id, payload);
      } else {
        await api.adminCreateProduct(payload);
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err: any) {
      alert('Error saving product: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this product SKU?')) {
      await api.adminDeleteProduct(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 font-serif-luxury">Product Catalog Management</h2>
          <p className="text-xs text-gray-500 mt-0.5">Manage jewelry specifications, multi-images, pricing, and stock</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-[#cb6b88] hover:bg-[#ad3d5f] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow cursor-pointer uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by title or SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:border-[#cb6b88]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-gray-500 font-semibold">Category:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs font-bold border border-gray-300 rounded-xl px-3 py-2 bg-white focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="Earrings">Earrings</option>
            <option value="Necklaces">Necklaces</option>
            <option value="Hasli">Hasli</option>
            <option value="Rings">Rings</option>
            <option value="Bracelets">Bracelets</option>
            <option value="Deities">Deities</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#faf8f5] text-gray-500 font-bold uppercase text-[10px] border-b border-gray-200">
              <tr>
                <th className="p-3.5">Jewelry Item</th>
                <th className="p-3.5">SKU</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Price</th>
                <th className="p-3.5">Stock</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.map((p) => {
                const rawImages = Array.isArray(p.images) ? p.images : [];
                const img = typeof rawImages[0] === 'string' ? rawImages[0] : (rawImages[0] as any)?.image_url || p.primary_image;
                return (
                  <tr key={p.id} className="hover:bg-stone-50 transition-colors">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img src={img} alt={p.title} className="w-10 h-10 object-cover rounded-lg border border-gray-200 flex-shrink-0" />
                        <div>
                          <h4 className="font-bold text-gray-900 line-clamp-1">{p.title}</h4>
                          <span className="text-[10px] text-gray-400">{p.plating || 'Gold Plated'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 font-mono text-gray-600 font-bold">{p.sku}</td>
                    <td className="p-3.5">
                      <span className="bg-pink-50 text-[#cb6b88] font-bold px-2 py-0.5 rounded text-[10px]">
                        {p.category_name}
                      </span>
                    </td>
                    <td className="p-3.5 font-bold text-gray-900">₹{p.price?.toLocaleString('en-IN')}</td>
                    <td className="p-3.5">
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                          p.stock_quantity <= 5
                            ? 'bg-red-100 text-red-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {p.stock_quantity} units
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-1.5 text-gray-600 hover:text-black bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden border border-gray-100 max-h-[90vh] flex flex-col">
            <div className="p-4 bg-[#faf8f5] border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-serif-luxury text-lg font-bold text-gray-900">
                {editingProduct ? 'Edit Product SKU' : 'Add New Jewelry Product'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-gray-400 hover:text-black">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">SKU Code</label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-xl font-mono bg-gray-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Category</label>
                  <select
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white"
                  >
                    <option value="Earrings">Earrings</option>
                    <option value="Necklaces">Necklaces</option>
                    <option value="Hasli">Hasli</option>
                    <option value="Rings">Rings</option>
                    <option value="Bracelets">Bracelets</option>
                    <option value="Deities">Deities</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Selling Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">MRP / Compare (₹)</label>
                  <input
                    type="number"
                    value={comparePrice}
                    onChange={(e) => setComparePrice(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Initial Stock</label>
                  <input
                    type="number"
                    required
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Metal Material</label>
                  <input
                    type="text"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Plating</label>
                  <input
                    type="text"
                    value={plating}
                    onChange={(e) => setPlating(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Occasion</label>
                  <input
                    type="text"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">High-Res Image URL</label>
                <input
                  type="url"
                  placeholder="https://estele.co/cdn/shop/files/..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full p-2.5 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Description & Specifications</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#cb6b88] hover:bg-[#ad3d5f] text-white font-bold py-3 rounded-xl shadow cursor-pointer uppercase tracking-wider"
              >
                {isSubmitting ? 'SAVING...' : 'SAVE PRODUCT SKU'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
