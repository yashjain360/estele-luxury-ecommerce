import React from 'react';

interface CategoryGridProps {
  onSelectCategory: (category: string) => void;
  setCurrentView: (view: string) => void;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({ onSelectCategory, setCurrentView }) => {
  const categories = [
    {
      name: 'Hasli Sets',
      slug: 'hasli-collection',
      image: 'https://estele.co/cdn/shop/files/Hasli_Collection_Banner-2_jpg.jpg?width=400',
      badge: 'TRENDING',
    },
    {
      name: 'Earrings & Jhumkas',
      slug: 'earrings',
      image: 'https://cdn.shopify.com/s/files/1/2436/4429/products/491-710-3ER.jpg?width=400',
      badge: 'POPULAR',
    },
    {
      name: 'Necklaces & Chokers',
      slug: 'necklaces',
      image: 'https://cdn.shopify.com/s/files/1/2436/4429/files/AD-104-703ER.jpg?width=400',
      badge: 'HOT',
    },
    {
      name: 'Solitaire Rings',
      slug: 'rings',
      image: 'https://cdn.shopify.com/s/files/1/2436/4429/files/1_c6187433-84a4-47f1-8c52-105b1ff904ba.jpg?width=400',
    },
    {
      name: 'Bracelets & Kadas',
      slug: 'bracelets',
      image: 'https://cdn.shopify.com/s/files/1/2436/4429/files/Let_Your_Jewellery_Talk-02_4c15a2c9-d33b-4e88-b4e7-9c7cfc3b6d98.jpg?width=400',
    },
    {
      name: 'Spiritual Deities',
      slug: 'deities',
      image: 'https://cdn.shopify.com/s/files/1/2436/4429/products/GAN-07_DEITY_1_344decd0-058b-4aed-92f0-35797ec801f1.jpg?width=400',
      badge: 'GIFTING',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h3 className="text-xs uppercase tracking-[3px] text-[#cb6b88] font-bold">Curated Selections</h3>
        <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
          SHOP BY CATEGORY
        </h2>
        <div className="w-12 h-0.5 bg-[#cb6b88] mx-auto mt-2" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
        {categories.map((cat) => (
          <div
            key={cat.slug}
            onClick={() => {
              setCurrentView('shop');
              onSelectCategory(cat.slug);
            }}
            className="flex flex-col items-center group cursor-pointer"
          >
            <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full p-1 border-2 border-transparent group-hover:border-[#cb6b88] transition-all duration-300 shadow-sm overflow-hidden bg-white">
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover rounded-full group-hover:scale-110 transition-transform duration-500"
              />
              {cat.badge && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 bg-[#cb6b88] text-white text-[8px] sm:text-[9px] font-bold px-2 py-0.5 rounded-full shadow">
                  {cat.badge}
                </span>
              )}
            </div>
            <h4 className="text-xs sm:text-sm font-semibold text-gray-800 group-hover:text-[#cb6b88] text-center mt-3 transition-colors">
              {cat.name}
            </h4>
          </div>
        ))}
      </div>
    </section>
  );
};
