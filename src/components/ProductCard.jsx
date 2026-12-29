import { motion } from 'framer-motion';
import {
  Heart,
  ShoppingBag,
  Star,
  Zap,
  GitCompareArrows,
  Check,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';

export default function ProductCard({
  product,
  onSelect,
  onBuyNow,
  index = 0,
}) {
  const { wishlist, toggleWishlist, addToCart, compareIds, toggleCompare } =
    useStore();
  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25) }}
      className="group relative rounded-2xl emerald-glass overflow-hidden flex flex-col border border-[#c7f464]/12 hover:border-[#c7f464]/45 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_45px_rgba(0,0,0,0.45)]"
    >
      {/* Image Box */}
      <div
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3.6] overflow-hidden bg-[#0a231a] cursor-pointer"
      >
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover product-studio-blend group-hover:scale-108 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061812]/80 via-transparent to-[#061812]/20" />

        {/* Top Left Badge */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-[#c7f464] text-[#061812] text-[10px] font-extrabold uppercase tracking-wider shadow">
            {product.discount}% OFF
          </span>
          {product.badge && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#061812]/85 border border-[#c7f464]/30 text-white text-[10px] font-semibold backdrop-blur">
              {product.badge}
            </span>
          )}
        </div>

        {/* Top Right Wishlist & Compare */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur border transition-all cursor-pointer ${
              isWishlisted
                ? 'bg-[#c7f464] text-[#061812] border-[#c7f464]'
                : 'bg-[#061812]/70 text-white border-white/15 hover:border-[#c7f464]'
            }`}
          >
            <Heart
              size={14}
              className={isWishlisted ? 'fill-current' : ''}
            />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleCompare(product.id);
            }}
            title={isCompared ? 'Remove from compare' : 'Compare specs'}
            aria-label="Compare product"
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur border transition-all cursor-pointer ${
              isCompared
                ? 'bg-white text-[#061812] border-white'
                : 'bg-[#061812]/70 text-white border-white/15 hover:border-[#c7f464]'
            }`}
          >
            {isCompared ? <Check size={14} /> : <GitCompareArrows size={14} />}
          </button>
        </div>

        {/* Low Stock Alert Pill */}
        {product.stockLeft <= 8 && (
          <div className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[10px] font-semibold backdrop-blur">
            Only {product.stockLeft} left!
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        {/* Brand & Rating Row (Flipkart style) */}
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9cb3a8]">
            {product.brand}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#c7f464]/18 border border-[#c7f464]/35 text-[#c7f464] text-[11px] font-bold">
              {product.rating}
              <Star size={10} className="fill-current" />
            </span>
            <span className="text-[11px] text-[#9cb3a8]">
              ({product.reviewCount.toLocaleString('en-IN')})
            </span>
          </div>
        </div>

        {/* Title */}
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left font-display font-bold text-sm sm:text-base text-white hover:text-[#c7f464] transition-colors line-clamp-2 cursor-pointer"
        >
          {product.name}
        </button>

        <p className="mt-1 text-xs text-[#9cb3a8] line-clamp-1">
          {product.tagline}
        </p>

        {/* Price Block */}
        <div className="mt-3 flex items-baseline flex-wrap gap-2">
          <span className="font-display font-extrabold text-lg sm:text-xl text-white">
            {formatINR(product.price)}
          </span>
          <span className="text-xs text-[#8ea59a] line-through">
            {formatINR(product.mrp)}
          </span>
          <span className="text-[11px] font-semibold text-[#c7f464]">
            Save {formatINR(product.mrp - product.price)}
          </span>
        </div>

        <div className="mt-1 text-[11px] text-[#9cb3a8]">
          Free delivery · EMI {formatINR(product.emiPerMonth)}/mo
        </div>

        {/* Action Buttons */}
        <div className="mt-auto pt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => addToCart(product)}
            className="px-3 py-2 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <ShoppingBag size={13} />
            <span>Add</span>
          </button>
          <button
            type="button"
            onClick={() => onBuyNow(product)}
            className="lime-button px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Zap size={13} className="fill-current" />
            <span>Buy Now</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
