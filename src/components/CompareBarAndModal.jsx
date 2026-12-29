import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GitCompareArrows, X, Star, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';

export default function CompareBarAndModal() {
  const { products, compareIds, toggleCompare, clearCompare, addToCart } =
    useStore();
  const [open, setOpen] = useState(false);

  const items = products.filter((p) => compareIds.includes(p.id));
  if (items.length === 0) return null;

  const allSpecKeys = Array.from(
    new Set(items.flatMap((p) => Object.keys(p.specs || {})))
  );

  return (
    <>
      {/* Floating Compare Bar */}
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 emerald-glass-strong border border-[#c7f464]/40 rounded-full px-4 py-2 shadow-2xl flex items-center gap-3 max-w-[95vw]"
      >
        <div className="flex items-center gap-2">
          <GitCompareArrows size={16} className="text-[#c7f464]" />
          <span className="text-xs font-bold text-white whitespace-nowrap">
            Compare ({items.length}/3)
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {items.map((p) => (
            <div key={p.id} className="relative group">
              <img
                src={p.images[0]}
                alt={p.shortName}
                className="w-8 h-8 rounded-full object-cover border border-[#c7f464]/50"
              />
              <button
                type="button"
                onClick={() => toggleCompare(p.id)}
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center text-[9px] cursor-pointer"
              >
                <X size={9} />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="lime-button px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer"
        >
          Compare Now
        </button>
        <button
          type="button"
          onClick={clearCompare}
          className="text-[#9cb3a8] hover:text-white cursor-pointer"
          aria-label="Clear compare"
        >
          <X size={15} />
        </button>
      </motion.div>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[88vh] overflow-auto rounded-3xl emerald-glass-strong border border-[#c7f464]/25 p-5 sm:p-7"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
                  <GitCompareArrows size={20} className="text-[#c7f464]" />
                  Side-by-Side Comparison
                </h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-2 rounded-full hover:bg-white/10 text-white cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs min-w-[540px]">
                  <thead>
                    <tr>
                      <th className="p-3 text-[#9cb3a8] font-semibold w-32">
                        Feature
                      </th>
                      {items.map((p) => (
                        <th key={p.id} className="p-3 align-top">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="w-24 h-24 rounded-xl object-cover mb-2 border border-white/10"
                          />
                          <div className="font-display font-bold text-sm text-white">
                            {p.shortName}
                          </div>
                          <div className="text-[#c7f464] font-bold mt-1">
                            {formatINR(p.price)}{' '}
                            <span className="text-[#8ea59a] line-through font-normal">
                              {formatINR(p.mrp)}
                            </span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    <tr>
                      <td className="p-3 text-[#9cb3a8]">Rating</td>
                      {items.map((p) => (
                        <td key={p.id} className="p-3 text-white font-semibold">
                          <span className="inline-flex items-center gap-1 text-[#c7f464]">
                            {p.rating} <Star size={11} className="fill-current" />
                          </span>{' '}
                          ({p.reviewCount})
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 text-[#9cb3a8]">Brand</td>
                      {items.map((p) => (
                        <td key={p.id} className="p-3 text-white">
                          {p.brand}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 text-[#9cb3a8]">Warranty</td>
                      {items.map((p) => (
                        <td key={p.id} className="p-3 text-white">
                          {p.warranty}
                        </td>
                      ))}
                    </tr>
                    {allSpecKeys.map((key) => (
                      <tr key={key}>
                        <td className="p-3 text-[#9cb3a8]">{key}</td>
                        {items.map((p) => (
                          <td key={p.id} className="p-3 text-white">
                            {p.specs?.[key] || '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <td className="p-3" />
                      {items.map((p) => (
                        <td key={p.id} className="p-3">
                          <button
                            type="button"
                            onClick={() => addToCart(p)}
                            className="lime-button px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <ShoppingBag size={13} /> Add to Cart
                          </button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
