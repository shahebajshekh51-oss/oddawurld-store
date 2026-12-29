import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SlidersHorizontal,
  X,
  Star,
  RotateCcw,
  Search,
} from 'lucide-react';
import { CATEGORIES } from '../data/products';
import ProductCard from './ProductCard';

const SORT_OPTIONS = [
  { id: 'featured', label: 'Popularity / Featured' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'rating', label: 'Customer Rating' },
  { id: 'discount', label: 'Biggest Discount' },
  { id: 'new', label: 'Newest First' },
];

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-5k', label: 'Under ₹5,000', min: 0, max: 5000 },
  { id: '5k-10k', label: '₹5,000 – ₹10,000', min: 5000, max: 10000 },
  { id: '10k-35k', label: '₹10,000 – ₹35,000', min: 10000, max: 35000 },
  { id: 'above-35k', label: 'Above ₹35,000', min: 35000, max: Infinity },
];

export default function ShopSection({
  products,
  mode = 'all',
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onSelectProduct,
  onBuyNow,
}) {
  const [sortBy, setSortBy] = useState('featured');
  const [priceRange, setPriceRange] = useState('all');
  const [minRating, setMinRating] = useState(0);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [onlyDeals, setOnlyDeals] = useState(mode === 'deals');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const brands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))),
    [products]
  );

  const toggleBrand = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetFilters = () => {
    onCategoryChange('all');
    onSearchChange('');
    setPriceRange('all');
    setMinRating(0);
    setSelectedBrands([]);
    setOnlyDeals(false);
    setSortBy('featured');
  };

  const filteredProducts = useMemo(() => {
    const range =
      PRICE_RANGES.find((r) => r.id === priceRange) || PRICE_RANGES[0];

    let list = products.filter((p) => {
      if (mode === 'new' && !p.isNew) return false;
      if ((onlyDeals || mode === 'deals') && !p.isDeal) return false;
      if (selectedCategory !== 'all' && p.category !== selectedCategory)
        return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand))
        return false;
      if (p.price < range.min || p.price > range.max) return false;
      if (minRating > 0 && p.rating < minRating) return false;
      if (searchQuery?.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
      case 'discount':
        list = [...list].sort((a, b) => b.discount - a.discount);
        break;
      case 'new':
        list = [...list].sort((a, b) => Number(b.isNew) - Number(a.isNew));
        break;
      default:
        list = [...list].sort(
          (a, b) => Number(b.isBestseller) - Number(a.isBestseller)
        );
    }
    return list;
  }, [
    products,
    mode,
    onlyDeals,
    selectedCategory,
    selectedBrands,
    priceRange,
    minRating,
    searchQuery,
    sortBy,
  ]);

  const titleMap = {
    all: { main: 'Explore All', script: 'Gadgets' },
    deals: { main: 'Big Emerald', script: 'Deals' },
    new: { main: 'New', script: 'Arrivals' },
  };
  const heading = titleMap[mode] || titleMap.all;

  const FilterPanel = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="font-display font-bold text-sm uppercase tracking-wider text-white flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-[#c7f464]" />
          Filters
        </span>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs text-[#c7f464] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw size={12} />
          Clear all
        </button>
      </div>

      {/* Category */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-[#9cb3a8] mb-2.5">
          Category
        </div>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#c7f464] text-[#061812] font-bold'
                : 'text-white/80 hover:bg-white/5'
            }`}
          >
            All Categories ({products.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.id)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex justify-between cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#c7f464] text-[#061812] font-bold'
                  : 'text-white/80 hover:bg-white/5'
              }`}
            >
              <span>{cat.name}</span>
              <span className="opacity-70">
                {products.filter((p) => p.category === cat.id).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-[#9cb3a8] mb-2.5">
          Brand
        </div>
        <div className="space-y-2">
          {brands.map((brand) => {
            const checked = selectedBrands.includes(brand);
            return (
              <label
                key={brand}
                className="flex items-center gap-2.5 text-xs text-white/85 cursor-pointer hover:text-white"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleBrand(brand)}
                  className="accent-[#c7f464] w-3.5 h-3.5 rounded"
                />
                <span>{brand}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-[#9cb3a8] mb-2.5">
          Price Range
        </div>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setPriceRange(r.id)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                priceRange === r.id
                  ? 'bg-[#c7f464]/20 border border-[#c7f464]/50 text-[#c7f464] font-semibold'
                  : 'text-white/80 border border-transparent hover:bg-white/5'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-[#9cb3a8] mb-2.5">
          Customer Rating
        </div>
        <div className="space-y-1.5">
          {[4.5, 4, 0].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setMinRating(val)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                minRating === val
                  ? 'bg-[#c7f464]/20 border border-[#c7f464]/50 text-[#c7f464] font-semibold'
                  : 'text-white/80 border border-transparent hover:bg-white/5'
              }`}
            >
              {val > 0 ? (
                <>
                  <span>{val}</span>
                  <Star size={11} className="fill-current text-[#c7f464]" />
                  <span>&amp; above</span>
                </>
              ) : (
                <span>All Ratings</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Deals Only Toggle */}
      <label className="flex items-center justify-between pt-3 border-t border-white/10 text-xs font-semibold text-white cursor-pointer">
        <span>Flash Deals Only</span>
        <input
          type="checkbox"
          checked={onlyDeals || mode === 'deals'}
          disabled={mode === 'deals'}
          onChange={(e) => setOnlyDeals(e.target.checked)}
          className="accent-[#c7f464] w-4 h-4"
        />
      </label>
    </div>
  );

  return (
    <section id="shop-section" className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Heading + Search + Sort Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
              {heading.main}{' '}
              <span className="font-script font-normal text-[#c7f464] text-[1.2em]">
                {heading.script}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#9cb3a8] mt-1">
              Showing {filteredProducts.length} of {products.length} products
              {searchQuery ? ` for "${searchQuery}"` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Inline Search */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-full emerald-glass border border-[#c7f464]/18">
              <Search size={14} className="text-[#c7f464]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter gadgets..."
                className="bg-transparent outline-none text-xs text-white placeholder:text-[#8ea59a] w-32 sm:w-44"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="text-[#9cb3a8] hover:text-white cursor-pointer"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="px-4 py-2 rounded-full bg-[#0d2a20] border border-[#c7f464]/25 text-xs font-semibold text-white outline-none focus:border-[#c7f464] cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-[#061812]">
                  {opt.label}
                </option>
              ))}
            </select>

            {/* Mobile Filter Button */}
            <button
              type="button"
              onClick={() => setShowFiltersMobile(true)}
              className="lg:hidden px-4 py-2 rounded-full emerald-glass border border-[#c7f464]/30 text-xs font-semibold text-[#c7f464] flex items-center gap-1.5"
            >
              <SlidersHorizontal size={13} />
              Filters
            </button>
          </div>
        </div>

        {/* Category Quick Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-2">
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#c7f464] text-[#061812]'
                : 'emerald-glass text-white/85 hover:border-[#c7f464]/45'
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#c7f464] text-[#061812]'
                  : 'emerald-glass text-white/85 hover:border-[#c7f464]/45'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Main Grid + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block lg:col-span-3 rounded-2xl emerald-glass p-5 sticky top-24">
            <FilterPanel />
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl emerald-glass p-12 text-center">
                <p className="font-display font-bold text-lg text-white">
                  No matching gadgets found
                </p>
                <p className="text-sm text-[#9cb3a8] mt-1">
                  Try clearing some filters or searching a different keyword.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 lime-button px-6 py-2.5 rounded-full text-xs font-bold cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
              >
                {filteredProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={idx}
                    onSelect={onSelectProduct}
                    onBuyNow={onBuyNow}
                  />
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Sheet */}
      <AnimatePresence>
        {showFiltersMobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden flex justify-end"
            onClick={() => setShowFiltersMobile(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="w-80 max-w-[85vw] h-full bg-[#071d15] border-l border-[#c7f464]/20 p-5 overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-4">
                <span className="font-display font-bold text-white">
                  Filter Products
                </span>
                <button
                  type="button"
                  onClick={() => setShowFiltersMobile(false)}
                  className="p-1.5 rounded-full hover:bg-white/10"
                >
                  <X size={18} />
                </button>
              </div>
              <FilterPanel />
              <button
                type="button"
                onClick={() => setShowFiltersMobile(false)}
                className="mt-6 w-full lime-button py-3 rounded-xl text-sm font-bold"
              >
                Show {filteredProducts.length} Results
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
