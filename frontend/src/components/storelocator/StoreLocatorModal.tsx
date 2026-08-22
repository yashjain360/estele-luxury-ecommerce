import React, { useState } from 'react';
import { X, MapPin, Phone, Clock, Search, Navigation } from 'lucide-react';
import { StoreLocation } from '../../types';

interface StoreLocatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  stores: StoreLocation[];
}

export const StoreLocatorModal: React.FC<StoreLocatorModalProps> = ({
  isOpen,
  onClose,
  stores,
}) => {
  const [searchCity, setSearchCity] = useState('');
  const [selectedStore, setSelectedStore] = useState<StoreLocation | null>(stores[0] || null);

  if (!isOpen) return null;

  const filteredStores = searchCity
    ? stores.filter(
        (s) =>
          s.city.toLowerCase().includes(searchCity.toLowerCase()) ||
          s.name.toLowerCase().includes(searchCity.toLowerCase()) ||
          s.state.toLowerCase().includes(searchCity.toLowerCase())
      )
    : stores;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-[#faf8f5] border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#cb6b88]" />
            <h3 className="font-serif-luxury text-lg sm:text-xl font-bold text-gray-900">
              Estele Store Locator (45 Locations)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-black hover:bg-gray-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content: Store List & Detail */}
        <div className="grid grid-cols-1 md:grid-cols-2 flex-1 overflow-hidden">
          {/* Store List */}
          <div className="p-4 border-r border-gray-100 flex flex-col overflow-hidden bg-stone-50/50">
            <div className="relative mb-3">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Filter by city (e.g. Mumbai, Bengaluru, Delhi)..."
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-xl focus:outline-none focus:border-[#cb6b88]"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {filteredStores.map((st) => (
                <div
                  key={st.id}
                  onClick={() => setSelectedStore(st)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                    selectedStore?.id === st.id
                      ? 'bg-white border-[#cb6b88] shadow-md'
                      : 'bg-white/80 border-gray-200 hover:bg-white'
                  }`}
                >
                  <span className="text-[10px] font-bold text-[#cb6b88] uppercase tracking-wider">{st.city}, {st.state}</span>
                  <h4 className="text-xs font-bold text-gray-900 mt-0.5">{st.name}</h4>
                  <p className="text-[11px] text-gray-500 mt-1 line-clamp-1">{st.address}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Store Details View */}
          <div className="p-6 flex flex-col justify-between bg-white overflow-y-auto">
            {selectedStore ? (
              <div className="space-y-5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#cb6b88]">
                    Flagship Retail Experience
                  </span>
                  <h2 className="font-serif-luxury text-xl font-bold text-gray-900 mt-1">
                    {selectedStore.name}
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">{selectedStore.city}, {selectedStore.state}</p>
                </div>

                <div className="space-y-3 bg-[#faf8f5] p-4 rounded-2xl border border-stone-200/80 text-xs">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#cb6b88] flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-gray-900 block">Full Address</strong>
                      <span className="text-gray-600">{selectedStore.address}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-[#cb6b88] flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-gray-900 block">Phone Support</strong>
                      <span className="text-gray-600">{selectedStore.phone}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#cb6b88] flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-gray-900 block">Store Timings</strong>
                      <span className="text-gray-600">{selectedStore.hours} (All 7 Days Open)</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-pink-50/60 border border-pink-200 text-xs space-y-2">
                  <h4 className="font-bold text-[#cb6b88]">In-Store Services Available:</h4>
                  <ul className="text-[11px] text-gray-700 space-y-1 list-disc pl-4">
                    <li>Complimentary jewelry ultrasonic polishing & cleaning</li>
                    <li>Bridal trousseau styling consultation</li>
                    <li>Online order pickup & instant exchanges</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-gray-400 text-xs">Select a store location from the left.</div>
            )}

            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(selectedStore?.name + ' ' + selectedStore?.address)}`}
              target="_blank"
              rel="noreferrer"
              className="mt-6 w-full bg-black hover:bg-[#222] text-white text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow uppercase tracking-wider"
            >
              <Navigation className="w-4 h-4" />
              <span>Get Directions on Google Maps</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
