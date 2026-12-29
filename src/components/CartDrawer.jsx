import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Bookmark,
  Tag,
  ShieldCheck,
  Coins,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { COUPONS, formatINR } from '../data/products';

export default function CartDrawer({ isOpen, onClose, onCheckout }) {
  const {
    cart,
    savedForLater,
    cartSummary,
    couponCode,
    updateCartQty,
    removeFromCart,
    moveToSavedForLater,
    moveSavedToCart,
    removeSaved,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [codeInput, setCodeInput] = useState('');
  const [couponMsg, setCouponMsg] = useState(null);

  const handleApply = (codeToUse) => {
    const res = applyCoupon(codeToUse ?? codeInput);
    setCouponMsg(res);
    if (res.ok) setCodeInput('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#071d15] border-l border-[#c7f464]/20 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={20} className="text-[#c7f464]" />
                <h2 className="font-display font-bold text-lg text-white">
                  My Cart ({cartSummary.totalItems})
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white/10 text-white cursor-pointer"
                aria-label="Close cart"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto rounded-full bg-[#c7f464]/12 border border-[#c7f464]/25 flex items-center justify-center text-[#c7f464] mb-4">
                    <ShoppingBag size={26} />
                  </div>
                  <p className="font-display font-bold text-white text-lg">
                    Your cart is empty
                  </p>
                  <p className="text-xs text-[#9cb3a8] mt-1">
                    Add gadgets to unlock flash deals &amp; free delivery!
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 lime-button px-6 py-2.5 rounded-full text-xs font-bold cursor-pointer"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <>
                  {/* Free Shipping Progress */}
                  <div className="p-3 rounded-xl bg-[#0b2a1f] border border-[#c7f464]/18 text-xs">
                    {cartSummary.subtotal >= 999 ? (
                      <span className="text-[#c7f464] font-semibold">
                        🎉 Yay! You unlocked Free Express Delivery
                      </span>
                    ) : (
                      <span className="text-[#c7dbd2]">
                        Add{' '}
                        <strong className="text-[#c7f464]">
                          {formatINR(999 - cartSummary.subtotal)}
                        </strong>{' '}
                        more for Free Delivery
                      </span>
                    )}
                    <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-[#c7f464] rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(
                            100,
                            (cartSummary.subtotal / 999) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Cart Items */}
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <motion.div
                        layout
                        key={item.key}
                        className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 flex gap-3"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-20 rounded-xl object-cover bg-[#0b241c] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-white line-clamp-1">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-[#9cb3a8] mt-0.5">
                            {item.color} · {item.variant}
                          </div>
                          <div className="mt-1.5 flex items-baseline gap-2">
                            <span className="font-display font-bold text-sm text-[#c7f464]">
                              {formatINR(item.price * item.qty)}
                            </span>
                            <span className="text-[11px] text-[#8ea59a] line-through">
                              {formatINR(item.mrp * item.qty)}
                            </span>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            {/* Qty Stepper */}
                            <div className="inline-flex items-center rounded-lg bg-[#0b241c] border border-white/15">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.key, -1)}
                                className="p-1.5 text-white hover:text-[#c7f464] cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={12} />
                              </button>
                              <span className="px-2.5 text-xs font-bold text-white">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.key, 1)}
                                className="p-1.5 text-white hover:text-[#c7f464] cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus size={12} />
                              </button>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => moveToSavedForLater(item.key)}
                                className="text-[11px] text-[#b7cbc2] hover:text-[#c7f464] flex items-center gap-1 cursor-pointer"
                                title="Save for later"
                              >
                                <Bookmark size={12} /> Save
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.key)}
                                className="text-[11px] text-rose-300 hover:text-rose-200 cursor-pointer"
                                title="Remove"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Coupon Box */}
                  <div className="p-3.5 rounded-2xl bg-[#0b241c]/90 border border-[#c7f464]/18 space-y-2.5">
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Tag size={13} className="text-[#c7f464]" />
                      Apply Coupon Code
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={codeInput}
                        onChange={(e) => setCodeInput(e.target.value)}
                        placeholder="Enter ODDA10 or FIRSTBUY"
                        className="flex-1 bg-[#061812] border border-white/15 rounded-lg px-3 py-1.5 text-xs uppercase text-white outline-none focus:border-[#c7f464]"
                      />
                      <button
                        type="button"
                        onClick={() => handleApply()}
                        className="px-4 py-1.5 rounded-lg bg-[#c7f464] text-[#061812] text-xs font-bold cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {/* Quick Coupon Chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {Object.values(COUPONS).map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleApply(c.code)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer transition-colors ${
                            couponCode === c.code
                              ? 'bg-[#c7f464] text-[#061812] border-[#c7f464]'
                              : 'border-[#c7f464]/35 text-[#c7f464] hover:bg-[#c7f464]/10'
                          }`}
                        >
                          {c.code}
                        </button>
                      ))}
                    </div>
                    {couponCode && (
                      <div className="flex items-center justify-between text-[11px] text-[#c7f464]">
                        <span>Applied: {couponCode}</span>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          className="underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                    {couponMsg && !couponMsg.ok && (
                      <div className="text-[11px] text-rose-300">
                        {couponMsg.message}
                      </div>
                    )}
                  </div>

                  {/* Flipkart-style Price Details */}
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 text-xs">
                    <div className="font-bold uppercase tracking-wider text-white pb-1.5 border-b border-white/10">
                      Price Details
                    </div>
                    <div className="flex justify-between text-[#c7dbd2]">
                      <span>Price ({cartSummary.totalItems} items)</span>
                      <span>{formatINR(cartSummary.totalMrp)}</span>
                    </div>
                    <div className="flex justify-between text-[#c7f464]">
                      <span>Product Discount</span>
                      <span>−{formatINR(cartSummary.productDiscount)}</span>
                    </div>
                    {cartSummary.couponDiscount > 0 && (
                      <div className="flex justify-between text-[#c7f464]">
                        <span>Coupon ({couponCode})</span>
                        <span>−{formatINR(cartSummary.couponDiscount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#c7dbd2]">
                      <span>Delivery Charges</span>
                      <span
                        className={
                          cartSummary.deliveryFee === 0 ? 'text-[#c7f464]' : ''
                        }
                      >
                        {cartSummary.deliveryFee === 0
                          ? 'FREE'
                          : formatINR(cartSummary.deliveryFee)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-white/10 font-display font-bold text-base text-white">
                      <span>Total Amount</span>
                      <span>{formatINR(cartSummary.total)}</span>
                    </div>
                    <div className="text-[11px] text-[#c7f464] font-semibold pt-1">
                      You will save {formatINR(cartSummary.totalSavings)} on this order
                    </div>
                    <div className="text-[11px] text-amber-300 flex items-center gap-1 pt-0.5">
                      <Coins size={12} /> Earn {cartSummary.superCoinsEarned} SuperCoins
                    </div>
                  </div>
                </>
              )}

              {/* Saved for Later */}
              {savedForLater.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#9cb3a8]">
                    Saved for Later ({savedForLater.length})
                  </div>
                  {savedForLater.map((item) => (
                    <div
                      key={item.key}
                      className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-3"
                    >
                      <img
                        src={item.image}
                        alt=""
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {item.shortName}
                        </div>
                        <div className="text-[11px] text-[#c7f464]">
                          {formatINR(item.price)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => moveSavedToCart(item.key)}
                          className="text-[11px] font-bold text-[#c7f464] hover:underline cursor-pointer"
                        >
                          Move
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSaved(item.key)}
                          className="text-rose-300 cursor-pointer"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Checkout CTA */}
            {cart.length > 0 && (
              <div className="p-4 border-t border-white/10 bg-[#061812] space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#9cb3a8]">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-[#c7f464]" />
                    Safe &amp; Secure Payments
                  </span>
                  <span className="font-display font-bold text-white text-base">
                    {formatINR(cartSummary.total)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onCheckout}
                  className="w-full lime-button py-3.5 rounded-xl font-display font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Place Order</span>
                  <ArrowRight size={17} />
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
