import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { NEW_ARRIVAL_BANNER_IMAGE } from '../data/products';

export default function NewArrivalBanner({
  bannerImage = NEW_ARRIVAL_BANNER_IMAGE,
  onShopNow,
}) {
  return (
    <section className="py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl overflow-hidden emerald-glass border border-[#c7f464]/20 p-6 sm:p-10 lg:p-12"
        >
          {/* Ambient glow & leaf shadows */}
          <div className="pointer-events-none absolute -left-16 top-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full bg-[#c7f464]/16 blur-[100px]" />
          <div className="pointer-events-none absolute right-0 bottom-0 w-72 h-72 rounded-full bg-[#1e5c42]/25 blur-[90px]" />

          <div className="relative grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left Image Spotlight */}
            <div className="md:col-span-5 flex flex-col items-center">
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full lime-ring opacity-75 pointer-events-none" />
                <div className="relative z-10 w-[86%] h-[86%] rounded-full overflow-hidden border border-[#c7f464]/25 shadow-2xl bg-[#071f17]">
                  <img
                    src={bannerImage}
                    alt="ODDA AirLite Pods Pro"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
              <div className="-mt-4 w-56 h-7 rounded-t-[100%] pedestal-top pointer-events-none" />
            </div>

            {/* Right Text CTA */}
            <div className="md:col-span-7 text-left">
              <div className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c7f464] mb-3">
                New Arrival
              </div>
              <h2 className="font-display font-extrabold text-4xl sm:text-5xl leading-[1.08] text-white">
                Small Size.
                <br />
                Big{' '}
                <span className="font-script font-normal text-[#c7f464] text-[1.18em]">
                  Performance.
                </span>
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#b7cbc2] max-w-md">
                Experience crystal studio sound, 38dB Smart ANC &amp; 38-hour pocket battery like never before. Grab launch offer with ₹500 off code <span className="text-[#c7f464] font-semibold">FIRSTBUY</span>.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onShopNow}
                  className="lime-button px-7 py-3 rounded-full font-display font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2.5 cursor-pointer"
                >
                  <span>Shop Now</span>
                  <ArrowRight size={16} strokeWidth={2.5} />
                </button>
                <div className="text-sm">
                  <span className="font-display font-bold text-white text-lg">
                    ₹4,999
                  </span>{' '}
                  <span className="text-xs text-[#9cb3a8] line-through">
                    ₹8,999
                  </span>{' '}
                  <span className="text-xs font-semibold text-[#c7f464]">
                    44% off
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
