import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Search,
  ShoppingBag,
  Heart,
  User,
  X,
  TrendingUp,
  ChevronRight,
  Sparkles,
  Menu,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'shop', label: 'Shop' },
  { id: 'deals', label: 'Deals' },
  { id: 'new', label: 'New Arrivals' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({
  activeTab,
  onNavigate,
  onOpenCart,
  onOpenWishlist,
  onOpenAccount,
  onSelectProduct,
}) {
  const { products, cartSummary, wishlist, user } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = searchQuery.trim()
    ? products
        .filter((p) => {
          const q = searchQuery.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.tagline.toLowerCase().includes(q)
          );
        })
        .slice(0, 6)
    : products.filter((p) => p.isBestseller).slice(0, 4);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchOpen(false);
    onNavigate('shop', { search: searchQuery.trim() });
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#061812]/88 backdrop-blur-xl border-b border-[#c7f464]/12 py-3'
          : 'bg-transparent pt-5 pb-3'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Wordmark Row (matching reference hero vibe on top of page) */}
        {!scrolled && (
          <div className="flex items-center justify-center mb-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display font-extrabold tracking-[0.22em] text-lg sm:text-xl text-white hover:text-[#c7f464] transition-colors flex items-center gap-2 cursor-pointer"
            >
              <span>ODDAWURLD</span>
            </button>
          </div>
        )}

        {/* Main Bar */}
        <div className="flex items-center justify-between gap-3">
          {/* Brand Compact on scroll / mobile */}
          <div className="flex items-center gap-2 lg:min-w-[160px]">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-full emerald-glass text-white hover:text-[#c7f464]"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`font-display font-extrabold tracking-[0.18em] text-sm sm:text-base text-white hover:text-[#c7f464] transition-all cursor-pointer flex items-center gap-1.5 ${
                !scrolled ? 'lg:opacity-0 lg:pointer-events-none' : 'opacity-100'
              }`}
            >
              <Sparkles size={15} className="text-[#c7f464]" />
              <span>ODDAWURLD</span>
            </button>
          </div>

          {/* Centered White Pill Navigation (signature reference look) */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center bg-white text-[#061812] rounded-full p-1.5 shadow-[0_12px_35px_rgba(0,0,0,0.35)]"
          >
            {NAV_LINKS.map((link) => {
              const active = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className={`relative px-4 py-1.5 rounded-full text-sm font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                    active ? 'text-white' : 'text-[#0a2219] hover:text-[#0d402c]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill-active"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#061812] rounded-full -z-0"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {link.id === 'home' && <Home size={14} />}
                    {link.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Icons (Cart, Wishlist, Account) */}
          <div className="flex items-center gap-2 sm:gap-2.5 lg:min-w-[160px] justify-end">
            {/* Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2.5 rounded-full emerald-glass text-white/90 hover:text-[#c7f464] hover:border-[#c7f464]/40 transition-all cursor-pointer"
              aria-label="Search products"
              title="Search gadgets"
            >
              <Search size={18} />
            </button>

            {/* Cart */}
            <button
              type="button"
              onClick={onOpenCart}
              className="relative p-2.5 rounded-full emerald-glass text-white/90 hover:text-[#c7f464] hover:border-[#c7f464]/40 transition-all cursor-pointer"
              aria-label="Shopping cart"
            >
              <ShoppingBag size={18} />
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={cartSummary.totalItems}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[#c7f464] text-[#061812] text-[11px] font-bold flex items-center justify-center shadow"
                >
                  {cartSummary.totalItems}
                </motion.span>
              </AnimatePresence>
            </button>

            {/* Wishlist */}
            <button
              type="button"
              onClick={onOpenWishlist}
              className="relative p-2.5 rounded-full emerald-glass text-white/90 hover:text-[#c7f464] hover:border-[#c7f464]/40 transition-all cursor-pointer"
              aria-label="Wishlist"
            >
              <Heart size={18} />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-white text-[#061812] text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Account & Orders */}
            <button
              type="button"
              onClick={onOpenAccount}
              className="flex items-center gap-2 p-2.5 sm:px-3 sm:py-2 rounded-full emerald-glass text-white/90 hover:text-[#c7f464] hover:border-[#c7f464]/40 transition-all cursor-pointer"
              aria-label="Account and Orders"
            >
              <User size={18} />
              <span className="hidden xl:inline text-xs font-semibold">
                {user?.name?.split(' ')[0] || 'Account'}
              </span>
            </button>
          </div>
        </div>

        {/* Flipkart-style expandable Live Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              ref={searchRef}
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="mt-3 max-w-2xl mx-auto relative"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center bg-white text-[#061812] rounded-full px-4 py-2.5 shadow-2xl border border-[#c7f464]/40"
              >
                <Search size={18} className="text-[#1a4332] shrink-0 mr-3" />
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search headphones, smartwatches, phones, gaming..."
                  className="w-full bg-transparent outline-none text-sm font-medium placeholder:text-slate-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                )}
                <button
                  type="submit"
                  className="ml-2 px-4 py-1.5 rounded-full bg-[#061812] text-[#c7f464] text-xs font-bold hover:bg-[#102e23] transition-colors cursor-pointer shrink-0"
                >
                  Search
                </button>
              </form>

              {/* Autocomplete Results Dropdown */}
              <div className="absolute left-0 right-0 mt-2 rounded-2xl emerald-glass-strong shadow-2xl overflow-hidden border border-[#c7f464]/20 z-50">
                <div className="px-4 py-2 border-b border-white/10 flex items-center justify-between text-[11px] uppercase tracking-wider text-[#a3b8ae]">
                  <span className="flex items-center gap-1.5">
                    <TrendingUp size={12} className="text-[#c7f464]" />
                    {searchQuery.trim() ? 'Matching Products' : 'Trending Now'}
                  </span>
                  <span>{searchResults.length} results</span>
                </div>
                {searchResults.length === 0 ? (
                  <div className="p-6 text-center text-sm text-[#a3b8ae]">
                    No gadgets found for "{searchQuery}". Try &ldquo;ANC&rdquo;, &ldquo;Watch&rdquo;, or &ldquo;5G&rdquo;.
                  </div>
                ) : (
                  <div className="divide-y divide-white/5">
                    {searchResults.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          onSelectProduct(item);
                        }}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-white/5 transition-colors text-left cursor-pointer"
                      >
                        <img
                          src={item.images[0]}
                          alt={item.name}
                          className="w-11 h-11 rounded-lg object-cover border border-white/10 bg-[#0b241c]"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-white truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-[#a3b8ae] flex items-center gap-2">
                            <span className="capitalize">{item.category}</span>
                            <span>•</span>
                            <span className="text-[#c7f464] font-semibold">
                              {formatINR(item.price)}
                            </span>
                            <span className="line-through opacity-60">
                              {formatINR(item.mrp)}
                            </span>
                          </div>
                        </div>
                        <ChevronRight size={16} className="text-[#c7f464]" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Drawer Nav */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden overflow-hidden mt-3 rounded-2xl emerald-glass-strong p-3"
            >
              <div className="grid grid-cols-2 gap-2">
                {NAV_LINKS.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => {
                      onNavigate(link.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`px-4 py-2.5 rounded-xl text-sm font-semibold text-left transition-all ${
                      activeTab === link.id
                        ? 'bg-[#c7f464] text-[#061812]'
                        : 'text-white/90 hover:bg-white/5'
                    }`}
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
