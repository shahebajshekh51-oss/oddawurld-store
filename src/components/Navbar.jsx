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
  LogIn,
  LogOut,
  Package,
  Coins,
  ChevronDown,
  ChevronRight as ChevronRightIcon,
  Info,
  Mail,
  Flame,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, formatINR } from '../data/products';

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
  onOpenAuth,
  onSelectProduct,
}) {
  const { products, cartSummary, wishlist, user, logoutUser } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [drawerCatOpen, setDrawerCatOpen] = useState(true);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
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
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#061812]/92 backdrop-blur-xl border-b border-[#c7f464]/12 py-3'
            : 'bg-transparent pt-5 pb-3'
        }`}
      >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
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
        <div className="flex items-center justify-between gap-2 sm:gap-3 min-w-0">
          {/* Brand Compact on scroll / mobile */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 lg:min-w-[160px]">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-full emerald-glass text-white hover:text-[#c7f464] shrink-0"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`font-display font-extrabold tracking-[0.12em] sm:tracking-[0.18em] text-xs sm:text-base text-white hover:text-[#c7f464] transition-all cursor-pointer flex items-center gap-1 sm:gap-1.5 truncate ${
                !scrolled ? 'lg:opacity-0 lg:pointer-events-none' : 'opacity-100'
              }`}
            >
              <Sparkles size={14} className="text-[#c7f464] shrink-0" />
              <span className="truncate">ODDAWURLD</span>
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
          <div className="flex items-center gap-1.5 sm:gap-2.5 lg:min-w-[160px] justify-end shrink-0">
            {/* Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 sm:p-2.5 rounded-full emerald-glass text-white/90 hover:text-[#c7f464] hover:border-[#c7f464]/40 transition-all cursor-pointer"
              aria-label="Search products"
              title="Search gadgets"
            >
              <Search size={17} />
            </button>

            {/* Cart */}
            <button
              type="button"
              onClick={onOpenCart}
              className="relative p-2 sm:p-2.5 rounded-full emerald-glass text-white/90 hover:text-[#c7f464] hover:border-[#c7f464]/40 transition-all cursor-pointer"
              aria-label="Shopping cart"
            >
              <ShoppingBag size={17} />
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={cartSummary.totalItems}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#c7f464] text-[#061812] text-[10px] font-bold flex items-center justify-center shadow"
                >
                  {cartSummary.totalItems}
                </motion.span>
              </AnimatePresence>
            </button>

            {/* Wishlist */}
            <button
              type="button"
              onClick={onOpenWishlist}
              className="relative p-2 sm:p-2.5 rounded-full emerald-glass text-white/90 hover:text-[#c7f464] hover:border-[#c7f464]/40 transition-all cursor-pointer"
              aria-label="Wishlist"
            >
              <Heart size={17} />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-white text-[#061812] text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Account Dropdown OR Login Button */}
            {user ? (
              <div ref={accountRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((v) => !v)}
                  className="flex items-center gap-2 p-1.5 sm:pl-2 sm:pr-3 sm:py-1.5 rounded-full emerald-glass text-white/95 hover:border-[#c7f464]/50 transition-all cursor-pointer"
                  aria-label="Account menu"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.name || 'User'}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover border border-[#c7f464]/60"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-[#c7f464] text-[#061812] text-xs font-extrabold flex items-center justify-center">
                      {user.name?.[0] || 'U'}
                    </span>
                  )}
                  <span className="hidden xl:inline text-xs font-semibold max-w-[96px] truncate">
                    {user.name?.split(' ')[0]}
                  </span>
                  <ChevronDown
                    size={13}
                    className={`hidden sm:block text-[#9cb3a8] transition-transform ${
                      accountMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {accountMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2.5 w-60 rounded-2xl emerald-glass-strong border border-[#c7f464]/25 shadow-2xl overflow-hidden z-50"
                    >
                      <div className="px-4 py-3 border-b border-white/10">
                        <div className="text-xs font-bold text-white truncate">
                          {user.name}
                        </div>
                        <div className="text-[11px] text-[#9cb3a8] truncate">
                          {user.email}
                        </div>
                        <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-amber-300">
                          <Coins size={11} /> {user.superCoins || 0} SuperCoins
                        </div>
                      </div>

                      <div className="p-1.5 space-y-0.5 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onOpenAccount('orders');
                          }}
                          className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-white/90 hover:bg-white/10 cursor-pointer text-left"
                        >
                          <Package size={14} className="text-[#c7f464]" />
                          My Orders &amp; Tracking
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onOpenWishlist();
                          }}
                          className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-white/90 hover:bg-white/10 cursor-pointer text-left"
                        >
                          <Heart size={14} className="text-[#c7f464]" />
                          Wishlist ({wishlist.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onOpenAccount('profile');
                          }}
                          className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-white/90 hover:bg-white/10 cursor-pointer text-left"
                        >
                          <User size={14} className="text-[#c7f464]" />
                          Profile Settings
                        </button>

                        <div className="my-1 border-t border-white/10" />

                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            logoutUser();
                          }}
                          className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-rose-300 hover:bg-rose-500/15 font-semibold cursor-pointer text-left"
                        >
                          <LogOut size={14} />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="lime-button px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-extrabold flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <LogIn size={13} />
                <span>Login</span>
              </button>
            )}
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

      </div>
      </header>

      {/* Smooth GPU-Accelerated Left Slide-In Mobile Drawer (outside header so backdrop-blur never clips it!) */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              {/* Dimmed Backdrop (click outside to close) */}
              <motion.div
                key="drawer-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 z-50 bg-black/70 lg:hidden"
              />

              {/* Left Sliding Panel */}
              <motion.aside
                key="drawer-panel"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{
                  type: 'tween',
                  duration: 0.28,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ willChange: 'transform' }}
                className="fixed top-0 left-0 bottom-0 z-50 w-[82vw] max-w-[330px] bg-[#071f17] border-r border-[#c7f464]/20 shadow-[20px_0_60px_rgba(0,0,0,0.65)] flex flex-col lg:hidden"
                aria-label="Mobile Navigation Drawer"
              >
                {/* Drawer Header with Brand + Close Button */}
                <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#061812]">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('home');
                      setMobileMenuOpen(false);
                    }}
                    className="font-display font-extrabold tracking-[0.2em] text-base text-white flex items-center gap-2 cursor-pointer"
                  >
                    <Sparkles size={16} className="text-[#c7f464]" />
                    <span>ODDAWURLD</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close menu"
                    className="w-9 h-9 rounded-full bg-white/8 hover:bg-[#c7f464] text-white hover:text-[#061812] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Scrollable Menu List */}
                <div className="flex-1 overflow-y-auto px-3 py-3 divide-y divide-white/[0.07]">
                  {/* Primary Links */}
                  <div className="space-y-1 pb-3">
                    {[
                      { id: 'home', label: 'Home', icon: Home },
                      { id: 'shop', label: 'Shop All Gadgets', icon: ShoppingBag },
                      { id: 'deals', label: 'Flash Deals', icon: Flame },
                    ].map(({ id, label, icon: Icon }) => {
                      const active = activeTab === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            onNavigate(id);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full px-3.5 py-3 rounded-xl text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#c7f464] text-[#061812] font-bold'
                              : 'text-white/90 hover:bg-white/[0.06]'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <Icon size={16} />
                            {label}
                          </span>
                          <ChevronRightIcon size={15} className="opacity-60" />
                        </button>
                      );
                    })}
                  </div>

                  {/* Expandable Shop By Category Accordion (like reference) */}
                  <div className="py-2">
                    <button
                      type="button"
                      onClick={() => setDrawerCatOpen((v) => !v)}
                      className="w-full px-3.5 py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-between hover:bg-white/[0.06] cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <Tag size={16} className="text-[#c7f464]" />
                        Categories
                      </span>
                      <ChevronDown
                        size={16}
                        className={`text-[#c7f464] transition-transform duration-200 ${
                          drawerCatOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {drawerCatOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.18 }}
                          className="mt-1 pl-4 pr-1 space-y-0.5"
                        >
                          {CATEGORIES.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                onNavigate('shop', { category: cat.id });
                                setMobileMenuOpen(false);
                              }}
                              className="w-full px-3 py-2.5 rounded-lg text-xs font-medium text-[#c7dbd2] hover:text-[#c7f464] hover:bg-white/[0.05] flex items-center justify-between transition-colors cursor-pointer"
                            >
                              <span>{cat.name}</span>
                              <ChevronRightIcon size={13} className="opacity-50" />
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Highlighted New Arrival + Info Links */}
                  <div className="py-3 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('new');
                        setMobileMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-3 rounded-xl text-sm font-bold text-[#c7f464] hover:bg-[#c7f464]/10 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <Sparkles size={16} />
                        New Arrivals
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#c7f464] text-[#061812] text-[10px] font-extrabold uppercase">
                        Hot
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('about');
                        setMobileMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-3 rounded-xl text-sm font-medium text-white/90 hover:bg-white/[0.06] flex items-center gap-3 cursor-pointer"
                    >
                      <Info size={16} className="text-[#9cb3a8]" />
                      About Us
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('contact');
                        setMobileMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-3 rounded-xl text-sm font-medium text-white/90 hover:bg-white/[0.06] flex items-center gap-3 cursor-pointer"
                    >
                      <Mail size={16} className="text-[#9cb3a8]" />
                      Contact Us
                    </button>
                  </div>

                  {/* Account Actions (My Account, Orders, Wishlist, Register/Login/Logout) */}
                  <div className="pt-3 space-y-1">
                    {user ? (
                      <>
                        <div className="px-3.5 py-2 mb-1 flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-full bg-[#c7f464] text-[#061812] text-xs font-extrabold flex items-center justify-center">
                            {user.name?.[0] || 'U'}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                              {user.name}
                            </div>
                            <div className="text-[10px] text-amber-300 font-semibold flex items-center gap-1">
                              <Coins size={10} /> {user.superCoins || 0} SuperCoins
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            onOpenAccount('orders');
                          }}
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-white/90 hover:bg-white/[0.06] flex items-center gap-3 cursor-pointer"
                        >
                          <Package size={16} className="text-[#c7f464]" />
                          My Orders &amp; Track
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            onOpenWishlist();
                          }}
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-white/90 hover:bg-white/[0.06] flex items-center gap-3 cursor-pointer"
                        >
                          <Heart size={16} className="text-[#c7f464]" />
                          Wishlist ({wishlist.length})
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            logoutUser();
                          }}
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-300 hover:bg-rose-500/15 flex items-center gap-3 cursor-pointer"
                        >
                          <LogOut size={16} />
                          Logout
                        </button>
                      </>
                    ) : (
                      <div className="p-2 space-y-2">
                        <button
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            onOpenAuth('login');
                          }}
                          className="w-full lime-button py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <LogIn size={15} /> Login
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            onOpenAuth('signup');
                          }}
                          className="w-full py-2.5 rounded-xl border border-[#c7f464]/35 text-[#c7f464] text-xs font-bold hover:bg-[#c7f464]/10 cursor-pointer"
                        >
                          Register Now
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>
    </>
  );
}
