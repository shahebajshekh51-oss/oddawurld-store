import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Star,
  Heart,
  ShoppingBag,
  Zap,
  ShieldCheck,
  RotateCcw,
  Truck,
  MapPin,
  Tag,
  Coins,
  CheckCircle2,
  GitCompareArrows,
  BadgeCheck,
  Plus,
  Minus,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';

export default function ProductDetailModal({
  product,
  onClose,
  onBuyNowDirect,
}) {
  const {
    products,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    addToCart,
    pincode,
    setPincode,
    addReview,
  } = useStore();

  const liveProduct = product
    ? products.find((p) => p.id === product.id) || product
    : null;

  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedVariant, setSelectedVariant] = useState('');
  const [qty, setQty] = useState(1);
  const [pinInput, setPinInput] = useState(pincode);
  const [pinResult, setPinResult] = useState(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [revForm, setRevForm] = useState({
    author: '',
    rating: 5,
    title: '',
    comment: '',
  });

  useEffect(() => {
    if (liveProduct) {
      setActiveImage(0);
      setSelectedColor(liveProduct.colors?.[0]?.name || 'Standard');
      setSelectedVariant(liveProduct.variants?.[0]?.label || 'Standard');
      setQty(1);
      setPinInput(pincode || '');
      setPinResult(null);
      setReviewOpen(false);
    }
  }, [liveProduct?.id]);

  if (!liveProduct) return null;

  const variantObj = liveProduct.variants?.find(
    (v) => v.label === selectedVariant
  );
  const delta = variantObj?.delta || 0;
  const price = liveProduct.price + delta;
  const mrp = liveProduct.mrp + delta;
  const isWishlisted = wishlist.includes(liveProduct.id);
  const isCompared = compareIds.includes(liveProduct.id);

  const checkPincode = (e) => {
    e.preventDefault();
    const cleaned = pinInput.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setPinResult({ ok: false, msg: 'Enter a valid 6-digit Indian pincode.' });
      return;
    }
    setPincode(cleaned);
    const days = Number(cleaned[0]) <= 4 ? 2 : 4;
    const dt = new Date(Date.now() + days * 86400000).toLocaleDateString(
      'en-GB',
      { day: '2-digit', month: 'short', weekday: 'short' }
    );
    setPinResult({
      ok: true,
      msg: `Free delivery by ${dt} · Cash on Delivery available`,
    });
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!revForm.author.trim() || !revForm.comment.trim()) return;
    addReview(liveProduct.id, revForm);
    setRevForm({ author: '', rating: 5, title: '', comment: '' });
    setReviewOpen(false);
  };

  const ratingBars = [
    { star: 5, pct: 74 },
    { star: 4, pct: 16 },
    { star: 3, pct: 6 },
    { star: 2, pct: 2 },
    { star: 1, pct: 2 },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl emerald-glass-strong border border-[#c7f464]/25 shadow-2xl"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="sticky top-4 float-right mr-4 z-20 w-9 h-9 rounded-full bg-[#061812]/90 border border-white/20 text-white hover:border-[#c7f464] hover:text-[#c7f464] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X size={18} />
          </button>

          <div className="p-5 sm:p-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Gallery Column */}
            <div className="lg:col-span-5 space-y-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#0a231a] border border-[#c7f464]/20">
                <img
                  src={liveProduct.images[activeImage] || liveProduct.images[0]}
                  alt={liveProduct.name}
                  className="w-full h-full object-cover product-studio-blend"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#c7f464] text-[#061812] text-xs font-extrabold uppercase">
                  {liveProduct.discount}% OFF
                </span>
                <button
                  type="button"
                  onClick={() => toggleWishlist(liveProduct.id)}
                  className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center backdrop-blur border cursor-pointer transition-all ${
                    isWishlisted
                      ? 'bg-[#c7f464] text-[#061812] border-[#c7f464]'
                      : 'bg-[#061812]/75 text-white border-white/20'
                  }`}
                >
                  <Heart
                    size={17}
                    className={isWishlisted ? 'fill-current' : ''}
                  />
                </button>
              </div>

              {/* Thumbnails */}
              {liveProduct.images.length > 1 && (
                <div className="flex gap-3">
                  {liveProduct.images.map((img, i) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setActiveImage(i)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                        activeImage === i
                          ? 'border-[#c7f464]'
                          : 'border-white/15 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Quantity Selector (Flipkart-style multi-unit ordering!) */}
              <div className="p-3 rounded-2xl bg-[#071f17]/80 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">
                    Quantity
                  </span>
                  <span className="text-[11px] text-[#9cb3a8]">
                    Total:{' '}
                    <strong className="text-[#c7f464]">
                      {formatINR(price * qty)}
                    </strong>
                  </span>
                </div>
                <div className="inline-flex items-center rounded-xl bg-[#0b241c] border border-[#c7f464]/30">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2 text-white hover:text-[#c7f464] cursor-pointer"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="px-4 text-sm font-extrabold text-white">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(10, q + 1))
                    }
                    aria-label="Increase quantity"
                    className="p-2 text-white hover:text-[#c7f464] cursor-pointer"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              {/* Primary CTA Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(liveProduct, {
                      color: selectedColor,
                      variant: selectedVariant,
                      qty,
                    });
                  }}
                  className="py-3.5 rounded-xl bg-white text-[#061812] hover:bg-[#edf5f1] font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <ShoppingBag size={17} />
                  <span>Add ({qty})</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onBuyNowDirect(liveProduct, {
                      color: selectedColor,
                      variant: selectedVariant,
                      price,
                      mrp,
                      qty,
                    })
                  }
                  className="lime-button py-3.5 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Zap size={17} className="fill-current" />
                  <span>Buy Now</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleCompare(liveProduct.id)}
                className="w-full py-2.5 rounded-xl border border-white/15 text-xs font-semibold text-white/85 hover:border-[#c7f464] hover:text-[#c7f464] flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <GitCompareArrows size={14} />
                <span>
                  {isCompared ? 'Added to Compare List' : 'Add to Compare'}
                </span>
              </button>
            </div>

            {/* Right Details Column */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#c7f464] font-semibold uppercase tracking-wider mb-1.5">
                  <span>{liveProduct.brand}</span>
                  <span className="text-white/30">•</span>
                  <span className="capitalize">{liveProduct.category}</span>
                  {liveProduct.isBestseller && (
                    <span className="px-2 py-0.5 rounded bg-[#c7f464]/15 border border-[#c7f464]/35 text-[10px]">
                      ODDA Assured
                    </span>
                  )}
                </div>

                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-tight">
                  {liveProduct.name}
                </h2>
                <p className="text-sm text-[#9cb3a8] mt-1">
                  {liveProduct.tagline}
                </p>

                {/* Rating & SuperCoins */}
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#c7f464] text-[#061812] text-xs font-extrabold">
                    {liveProduct.rating}
                    <Star size={12} className="fill-current" />
                  </span>
                  <span className="text-xs text-[#b7cbc2]">
                    {liveProduct.reviewCount.toLocaleString('en-IN')} Ratings &amp;{' '}
                    {(liveProduct.reviews?.length || 0) + 128} Reviews
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-amber-300 font-semibold">
                    <Coins size={13} />+{liveProduct.superCoins} SuperCoins
                  </span>
                </div>
              </div>

              {/* Price Box */}
              <div className="p-4 rounded-2xl bg-[#071f17]/80 border border-[#c7f464]/18">
                <div className="flex items-baseline flex-wrap gap-3">
                  <span className="font-display font-extrabold text-3xl text-white">
                    {formatINR(price)}
                  </span>
                  <span className="text-base text-[#8ea59a] line-through">
                    {formatINR(mrp)}
                  </span>
                  <span className="text-sm font-bold text-[#c7f464]">
                    {liveProduct.discount}% off
                  </span>
                </div>
                <div className="mt-1 text-xs text-[#a3b8ae]">
                  Inclusive of all taxes · No Cost EMI from{' '}
                  <strong className="text-white">
                    {formatINR(Math.round(price / 12))}/month
                  </strong>
                </div>
              </div>

              {/* Color Swatches */}
              {liveProduct.colors?.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-[#9cb3a8] mb-2">
                    Color:{' '}
                    <span className="text-white font-bold">{selectedColor}</span>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {liveProduct.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-all ${
                          selectedColor === c.name
                            ? 'border-[#c7f464] bg-[#c7f464]/15 text-white'
                            : 'border-white/15 bg-white/5 text-white/80 hover:border-white/35'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/30"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Variant Selector */}
              {liveProduct.variants?.length > 1 && (
                <div>
                  <div className="text-xs font-semibold text-[#9cb3a8] mb-2">
                    Edition / Storage
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {liveProduct.variants.map((v) => (
                      <button
                        key={v.label}
                        type="button"
                        onClick={() => setSelectedVariant(v.label)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-all ${
                          selectedVariant === v.label
                            ? 'border-[#c7f464] bg-[#c7f464]/18 text-[#c7f464]'
                            : 'border-white/15 bg-white/5 text-white/80 hover:border-white/35'
                        }`}
                      >
                        {v.label}{' '}
                        {v.delta !== 0 && (
                          <span className="opacity-80">
                            ({v.delta > 0 ? '+' : ''}
                            {formatINR(v.delta)})
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Available Bank Offers */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Tag size={13} className="text-[#c7f464]" />
                  Available Offers
                </div>
                <ul className="space-y-1.5">
                  {liveProduct.bankOffers.map((offer) => (
                    <li
                      key={offer}
                      className="text-xs text-[#c7dbd2] flex items-start gap-2"
                    >
                      <CheckCircle2
                        size={14}
                        className="text-[#c7f464] shrink-0 mt-0.5"
                      />
                      <span>{offer}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Pincode Delivery Checker */}
              <div className="p-4 rounded-2xl bg-[#071f17]/75 border border-white/10">
                <form
                  onSubmit={checkPincode}
                  className="flex flex-wrap items-center gap-2.5"
                >
                  <MapPin size={16} className="text-[#c7f464]" />
                  <span className="text-xs font-semibold text-white">
                    Deliver to:
                  </span>
                  <input
                    type="text"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Enter 6-digit pincode"
                    className="bg-[#0b241c] border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-[#c7f464] w-36"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-[#c7f464] text-[#061812] text-xs font-bold cursor-pointer"
                  >
                    Check
                  </button>
                </form>
                {pinResult ? (
                  <div
                    className={`mt-2 text-xs font-medium ${
                      pinResult.ok ? 'text-[#c7f464]' : 'text-rose-300'
                    }`}
                  >
                    {pinResult.msg}
                  </div>
                ) : (
                  <div className="mt-2 text-[11px] text-[#9cb3a8] flex items-center gap-1.5">
                    <Truck size={12} /> Free Express Delivery in 2–4 days · COD available
                  </div>
                )}
              </div>

              {/* Highlights + Warranty + Seller */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-white mb-2">
                    Highlights
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#b7cbc2] list-disc pl-4">
                    {liveProduct.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2.5">
                    <ShieldCheck size={16} className="text-[#c7f464]" />
                    <span>{liveProduct.warranty}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2.5">
                    <RotateCcw size={16} className="text-[#c7f464]" />
                    <span>{liveProduct.replacement}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-[#9cb3a8]">Seller: </span>
                      <span className="font-semibold text-white">
                        {liveProduct.seller}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[#c7f464]/20 text-[#c7f464] font-bold">
                      {liveProduct.sellerRating} ★
                    </span>
                  </div>
                </div>
              </div>

              {/* Specifications Table */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-white mb-2.5">
                  Specifications
                </div>
                <div className="rounded-xl overflow-hidden border border-white/10 divide-y divide-white/10">
                  {Object.entries(liveProduct.specs).map(([k, v]) => (
                    <div
                      key={k}
                      className="grid grid-cols-3 text-xs px-3.5 py-2.5 bg-white/[0.02]"
                    >
                      <span className="text-[#9cb3a8]">{k}</span>
                      <span className="col-span-2 text-white font-medium">
                        {v}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ratings & Reviews */}
              <div className="pt-2 border-t border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-base text-white">
                    Ratings &amp; Reviews
                  </h3>
                  <button
                    type="button"
                    onClick={() => setReviewOpen((v) => !v)}
                    className="px-3.5 py-1.5 rounded-full border border-[#c7f464]/45 text-[#c7f464] text-xs font-semibold hover:bg-[#c7f464]/10 cursor-pointer"
                  >
                    {reviewOpen ? 'Cancel' : 'Rate Product'}
                  </button>
                </div>

                {/* Rating Bars */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center mb-4 p-4 rounded-2xl bg-white/[0.03]">
                  <div className="sm:col-span-4 text-center sm:border-r border-white/10">
                    <div className="font-display font-extrabold text-4xl text-white">
                      {liveProduct.rating}
                      <span className="text-[#c7f464] text-2xl ml-1">★</span>
                    </div>
                    <div className="text-xs text-[#9cb3a8] mt-1">
                      {liveProduct.reviewCount.toLocaleString('en-IN')} Verified Ratings
                    </div>
                  </div>
                  <div className="sm:col-span-8 space-y-1.5">
                    {ratingBars.map((b) => (
                      <div
                        key={b.star}
                        className="flex items-center gap-2 text-[11px]"
                      >
                        <span className="w-6 text-white/80">{b.star}★</span>
                        <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-[#c7f464] rounded-full"
                            style={{ width: `${b.pct}%` }}
                          />
                        </div>
                        <span className="w-8 text-right text-[#9cb3a8]">
                          {b.pct}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add Review Form */}
                {reviewOpen && (
                  <form
                    onSubmit={handleReviewSubmit}
                    className="mb-4 p-4 rounded-2xl bg-[#071f17] border border-[#c7f464]/25 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        type="text"
                        placeholder="Your name"
                        value={revForm.author}
                        onChange={(e) =>
                          setRevForm((f) => ({ ...f, author: e.target.value }))
                        }
                        className="bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
                      />
                      <select
                        value={revForm.rating}
                        onChange={(e) =>
                          setRevForm((f) => ({
                            ...f,
                            rating: Number(e.target.value),
                          }))
                        }
                        className="bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n} Stars
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      placeholder="Review title (e.g., Amazing bass!)"
                      value={revForm.title}
                      onChange={(e) =>
                        setRevForm((f) => ({ ...f, title: e.target.value }))
                      }
                      className="w-full bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
                    />
                    <textarea
                      required
                      rows={2}
                      placeholder="Share your experience..."
                      value={revForm.comment}
                      onChange={(e) =>
                        setRevForm((f) => ({ ...f, comment: e.target.value }))
                      }
                      className="w-full bg-[#0b241c] border border-white/15 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#c7f464]"
                    />
                    <button
                      type="submit"
                      className="lime-button px-5 py-2 rounded-lg text-xs font-bold cursor-pointer"
                    >
                      Submit Review
                    </button>
                  </form>
                )}

                {/* Reviews List */}
                <div className="space-y-3">
                  {(liveProduct.reviews || []).length === 0 ? (
                    <p className="text-xs text-[#9cb3a8]">
                      No written reviews yet. Be the first to review!
                    </p>
                  ) : (
                    liveProduct.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-1.5 py-0.5 rounded bg-[#c7f464] text-[#061812] text-[10px] font-bold">
                            {rev.rating} ★
                          </span>
                          <span className="text-xs font-bold text-white">
                            {rev.title || 'Verified Review'}
                          </span>
                        </div>
                        <p className="text-xs text-[#c7dbd2]">{rev.comment}</p>
                        <div className="mt-2 flex items-center gap-2 text-[11px] text-[#9cb3a8]">
                          <BadgeCheck size={12} className="text-[#c7f464]" />
                          <span>{rev.author}</span>
                          <span>•</span>
                          <span>{rev.date}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
