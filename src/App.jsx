import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Info, X, Play } from 'lucide-react';
import { useStore } from './context/StoreContext';
import { CATEGORIES, HERO_PRODUCT_IMAGE } from './data/products';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import CategoryStrip from './components/CategoryStrip';
import NewArrivalBanner from './components/NewArrivalBanner';
import FlashDeals from './components/FlashDeals';
import ShopSection from './components/ShopSection';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import AccountModal from './components/AccountModal';
import AuthModal from './components/AuthModal';
import CompareBarAndModal from './components/CompareBarAndModal';
import IntroSplash3D from './components/IntroSplash3D';
import { AboutSection, ContactSection } from './components/AboutAndContact';
import Footer from './components/Footer';

const MARQUEE_ITEMS = [
  'FREE EXPRESS DELIVERY ₹999+',
  'CODE: ODDA10 FOR 10% OFF',
  'CODE: FIRSTBUY FOR ₹500 OFF',
  'NO-COST EMI AVAILABLE',
  '7-DAY EASY REPLACEMENT',
  'EARN SUPERCOINS ON EVERY ORDER',
];

export default function App() {
  const { products, toasts } = useStore();

  const [activeTab, setActiveTab] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [directCheckoutItem, setDirectCheckoutItem] = useState(null);
  const [accountState, setAccountState] = useState({
    open: false,
    tab: 'orders',
  });
  const [authState, setAuthState] = useState({
    open: false,
    mode: 'login',
  });
  const [showIntro, setShowIntro] = useState(true);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  const handleNavigate = (tab, opts = {}) => {
    setActiveTab(tab);
    if (opts.category) setSelectedCategory(opts.category);
    if (typeof opts.search === 'string') setSearchQuery(opts.search);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (catId) => {
    setSelectedCategory(catId);
    if (activeTab === 'home') {
      const el = document.getElementById('shop-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    setActiveTab('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBuyNow = (product, overrides = {}) => {
    const color = overrides.color || product.colors?.[0]?.name || 'Standard';
    const variant =
      overrides.variant || product.variants?.[0]?.label || 'Standard';
    const price = overrides.price ?? product.price;
    const mrp = overrides.mrp ?? product.mrp;

  const qty = overrides.qty || 1;

    setSelectedProduct(null);
    setDirectCheckoutItem({
      key: `${product.id}__direct`,
      productId: product.id,
      name: product.name,
      image: product.images[0],
      color,
      variant,
      price,
      mrp,
      qty,
      superCoins: product.superCoins,
    });
    setCheckoutOpen(true);
  };

  const openCartCheckout = () => {
    setCartOpen(false);
    setDirectCheckoutItem(null);
    setCheckoutOpen(true);
  };

  const heroProduct = products.find((p) => p.id === 'odda-pulse-anc-pro') || products[0];
  const bannerProduct = products.find((p) => p.id === 'odda-airpods-lite') || products[1];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col text-white">
      {/* 3D Opening Splash Intro */}
      {showIntro && <IntroSplash3D onComplete={() => setShowIntro(false)} />}

      {/* Top Promo Marquee Strip */}
      <div className="w-full max-w-full bg-[#c7f464] text-[#061812] text-[11px] font-extrabold tracking-widest uppercase py-1.5 overflow-hidden">
        <div className="flex whitespace-nowrap animate-marquee w-max">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="mx-6 inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#061812]" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setAccountState({ open: true, tab: 'wishlist' })}
        onOpenAccount={(tab = 'orders') => setAccountState({ open: true, tab })}
        onOpenAuth={(mode = 'login') => setAuthState({ open: true, mode })}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      {/* Main Content */}
      <main className="flex-1 w-full max-w-full overflow-x-clip">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="view-home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <HeroSection
                onShopNow={() => {
                  const el = document.getElementById('shop-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                  else handleNavigate('shop');
                }}
                onWatchCollection={() => setVideoModalOpen(true)}
                onBuyHero={() => setSelectedProduct(heroProduct)}
              />

              <CategoryStrip
                categories={CATEGORIES}
                activeCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
                onViewAll={() => handleNavigate('shop', { category: 'all' })}
              />

              <NewArrivalBanner
                onShopNow={() => setSelectedProduct(bannerProduct)}
              />

              <FlashDeals
                products={products}
                onSelectProduct={(p) => setSelectedProduct(p)}
                onBuyNow={(p) => handleBuyNow(p)}
                onViewAllDeals={() => handleNavigate('deals')}
              />

              <ShopSection
                products={products}
                mode="all"
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onSelectProduct={(p) => setSelectedProduct(p)}
                onBuyNow={(p) => handleBuyNow(p)}
              />
            </motion.div>
          )}

          {(activeTab === 'shop' ||
            activeTab === 'deals' ||
            activeTab === 'new') && (
            <motion.div
              key={`view-${activeTab}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <ShopSection
                products={products}
                mode={activeTab === 'shop' ? 'all' : activeTab}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onSelectProduct={(p) => setSelectedProduct(p)}
                onBuyNow={(p) => handleBuyNow(p)}
              />
            </motion.div>
          )}

          {activeTab === 'about' && (
            <motion.div
              key="view-about"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <AboutSection />
            </motion.div>
          )}

          {activeTab === 'contact' && (
            <motion.div
              key="view-contact"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <ContactSection />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenOrders={() => setAccountState({ open: true, tab: 'orders' })}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onBuyNowDirect={(product, opts) => handleBuyNow(product, opts)}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={openCartCheckout}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={checkoutOpen}
        directItem={directCheckoutItem}
        onClose={() => {
          setCheckoutOpen(false);
          setDirectCheckoutItem(null);
        }}
        onViewOrders={() => setAccountState({ open: true, tab: 'orders' })}
      />

      {/* Account / Orders / Wishlist Modal */}
      <AccountModal
        key={accountState.tab}
        isOpen={accountState.open}
        initialTab={accountState.tab}
        onClose={() => setAccountState((s) => ({ ...s, open: false }))}
        onOpenAuth={(mode = 'login') => setAuthState({ open: true, mode })}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      {/* Login / Sign Up Modal */}
      <AuthModal
        key={authState.mode}
        isOpen={authState.open}
        initialMode={authState.mode}
        onClose={() => setAuthState((s) => ({ ...s, open: false }))}
      />

      {/* Compare Bar + Side-by-side Table */}
      <CompareBarAndModal />

      {/* Watch Collection Showcase Modal */}
      <AnimatePresence>
        {videoModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setVideoModalOpen(false)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl rounded-3xl overflow-hidden emerald-glass-strong border border-[#c7f464]/30 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 text-white hover:text-[#c7f464] cursor-pointer"
              >
                <X size={18} />
              </button>
              <div className="relative aspect-video bg-[#04110c] flex items-center justify-center overflow-hidden">
                <img
                  src={HERO_PRODUCT_IMAGE}
                  alt="ODDAWURLD Collection Showcase"
                  className="w-full h-full object-cover opacity-55 scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#061812] via-[#061812]/30 to-transparent" />
                <div className="relative z-10 text-center px-6 space-y-3">
                  <div className="w-16 h-16 mx-auto rounded-full bg-[#c7f464] text-[#061812] flex items-center justify-center shadow-[0_0_40px_rgba(199,244,100,0.5)]">
                    <Play size={26} className="fill-current ml-1" />
                  </div>
                  <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                    ODDAWURLD 2026 Emerald Edition
                  </h3>
                  <p className="text-xs sm:text-sm text-[#c7dbd2] max-w-md mx-auto">
                    Precision audio, titanium wearables, 5G flagships &amp; pro gaming gear — engineered with studio aesthetics.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setVideoModalOpen(false);
                      handleNavigate('new');
                    }}
                    className="mt-2 lime-button px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Explore New Arrivals
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mount point for Firebase invisible reCAPTCHA (outside modal so it never overlaps buttons) */}
      <div id="recaptcha-container" />

      {/* Toast Notifications */}
      <div className="fixed top-20 right-4 z-[60] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60 }}
              className="pointer-events-auto px-4 py-2.5 rounded-2xl emerald-glass-strong border border-[#c7f464]/40 shadow-2xl flex items-center gap-2 text-xs font-semibold text-white"
            >
              {t.type === 'info' ? (
                <Info size={15} className="text-[#c7f464]" />
              ) : (
                <CheckCircle2 size={15} className="text-[#c7f464]" />
              )}
              <span>{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
