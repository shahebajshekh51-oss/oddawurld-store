import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Clock, ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard';

export default function FlashDeals({
  products,
  onSelectProduct,
  onBuyNow,
  onViewAllDeals,
}) {
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 19);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 6 * 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const dealProducts = products.filter((p) => p.isDeal).slice(0, 4);

  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c7f464]/15 border border-[#c7f464]/35 text-[#c7f464] text-[11px] font-bold uppercase tracking-wider mb-3">
              <Flame size={13} className="fill-current" />
              <span>Flash Deals · Big Savings</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
              Deals of the{' '}
              <span className="font-script font-normal text-[#c7f464] text-[1.22em]">
                Day
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Live Countdown Timer */}
            <div className="flex items-center gap-2 px-4 py-2 rounded-full emerald-glass border border-[#c7f464]/25 text-xs">
              <Clock size={14} className="text-[#c7f464]" />
              <span className="text-[#b7cbc2]">Ends in</span>
              <span className="font-mono font-bold text-[#c7f464] tracking-wider">
                {hours}:{mins}:{secs}
              </span>
            </div>

            <button
              type="button"
              onClick={onViewAllDeals}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white hover:text-[#c7f464] transition-colors cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {dealProducts.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              index={idx}
              onSelect={onSelectProduct}
              onBuyNow={onBuyNow}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
