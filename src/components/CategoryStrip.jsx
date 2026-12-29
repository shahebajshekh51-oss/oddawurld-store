import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function CategoryStrip({
  categories,
  activeCategory,
  onSelectCategory,
  onViewAll,
}) {
  return (
    <section className="py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row matching reference */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4 flex-1">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-white whitespace-nowrap">
              Shop By Category
            </h2>
            <span className="hidden sm:block h-[1px] flex-1 max-w-xs bg-gradient-to-r from-white/25 to-transparent" />
          </div>

          <button
            type="button"
            onClick={onViewAll}
            className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#c9dbd3] hover:text-[#c7f464] transition-colors cursor-pointer group shrink-0"
          >
            <span>View All Categories</span>
            <span className="w-6 h-6 rounded-full bg-[#c7f464] text-[#061812] flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
              <ArrowRight size={13} strokeWidth={2.8} />
            </span>
          </button>
        </div>

        {/* 5-Column Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat, idx) => {
            const isSelected = activeCategory === cat.id;
            return (
              <motion.button
                key={cat.id}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                whileHover={{ y: -6 }}
                onClick={() => onSelectCategory(cat.id)}
                className={`group relative rounded-2xl overflow-hidden text-left cursor-pointer border transition-all duration-300 aspect-[4/4.6] flex flex-col justify-end p-4 ${
                  isSelected
                    ? 'border-[#c7f464] shadow-[0_12px_32px_rgba(199,244,100,0.18)]'
                    : 'border-[#c7f464]/15 hover:border-[#c7f464]/50'
                }`}
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover product-studio-blend group-hover:scale-110 transition-transform duration-700"
                />
                {/* Emerald dark studio tint overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#061812] via-[#082118]/55 to-[#0b2a1f]/35 group-hover:via-[#082118]/40 transition-colors" />

                {/* Subtle lime top corner glow */}
                <div className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full bg-[#c7f464]/15 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="relative z-10">
                  <div className="font-display font-bold text-base sm:text-lg text-white group-hover:text-[#c7f464] transition-colors">
                    {cat.name}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-[#b7cbc2] group-hover:text-white transition-colors">
                    <span>Shop Now</span>
                    <ArrowRight
                      size={13}
                      className="text-[#c7f464] group-hover:translate-x-1 transition-transform"
                    />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
