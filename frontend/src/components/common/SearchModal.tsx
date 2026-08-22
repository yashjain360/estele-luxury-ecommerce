import React, { useState, useEffect } from 'react';
import { Search, X, ArrowRight, Tag, Sparkles } from 'lucide-react';
import { Product } from '../../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (cat: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  products,
  onSelectProduct,
  onSelectCategory,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  const filteredProducts = searchTerm.trim()
    ? products.filter(
        (p) =>
          p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.category_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.sku.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 8)
    : products.slice(0, 6);

  const trendingTags = ['Hasli', 'Sitaara', 'Choker', 'Jhumkas', 'Solitaire', 'Rose Gold', 'Ganesh Deity', 'Wedding'];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 px-4 animate-in fade-in">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-gray-100 flex items-center gap-3">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            type="text"
            autoFocus
            placeholder="Search jewelry by name, category, SKU, or occasion..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="p-1 text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          )}
          <button onClick={onClose} className="text-xs font-semibold text-gray-500 hover:text-black px-2 py-1 bg-gray-100 rounded">
            ESC
          </button>
        </div>

        {/* Trending Searches */}
        {!searchTerm && (
          <div className="px-4 py-3 bg-[#faf8f5] border-b border-gray-100 flex items-center gap-2 overflow-x-auto scrollbar-none text-xs">
            <span className="text-gray-500 font-semibold flex items-center gap-1 flex-shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-[#cb6b88]" /> Trending:
            </span>
            {trendingTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSearchTerm(tag)}
                className="bg-white border border-gray-200 hover:border-[#cb6b88] hover:text-[#cb6b88] px-2.5 py-1 rounded-full text-gray-700 transition-colors flex-shrink-0"
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {/* Search Results List */}
        <div className="max-h-96 overflow-y-auto p-4 divide-y divide-gray-50">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((p) => {
              const img = typeof p.images[0] === 'string' ? p.images[0] : p.images[0]?.image_url || p.primary_image;
              return (
                <div
                  key={p.id}
                  onClick={() => {
                    onSelectProduct(p);
                    onClose();
                  }}
                  className="py-3 flex items-center gap-4 hover:bg-[#faf7f2] px-2 rounded-xl transition-colors cursor-pointer group"
                >
                  <img src={img} alt={p.title} className="w-14 h-14 object-cover rounded-lg border border-gray-100 bg-white" />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-[#cb6b88] uppercase tracking-wider">{p.category_name}</span>
                    <h4 className="text-xs font-semibold text-gray-900 truncate group-hover:text-[#cb6b88] transition-colors">{p.title}</h4>
                    <p className="text-xs font-bold text-gray-800 mt-0.5">
                      ₹{p.price.toLocaleString('en-IN')}{' '}
                      {p.compare_at_price > p.price && (
                        <span className="text-[11px] font-normal text-gray-400 line-through ml-1">
                          ₹{p.compare_at_price.toLocaleString('en-IN')}
                        </span>
                      )}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-[#cb6b88] transition-colors" />
                </div>
              );
            })
          ) : (
            <div className="text-center py-10 text-gray-500 text-xs">
              No jewelry matches found for "{searchTerm}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
