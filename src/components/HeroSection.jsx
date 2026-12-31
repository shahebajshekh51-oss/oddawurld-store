import { motion } from 'framer-motion';
import {
  ArrowRight,
  Play,
  Leaf,
  ShieldCheck,
  Truck,
  Lock,
  Rotate3d,
} from 'lucide-react';
import Headphones3D from './Headphones3D';

const TRUST_BADGES = [
  { icon: Leaf, title: 'Premium', subtitle: 'Quality' },
  { icon: ShieldCheck, title: '1 Year', subtitle: 'Warranty' },
  { icon: Truck, title: 'Free Shipping', subtitle: 'On Orders ₹999+' },
  { icon: Lock, title: 'Secure', subtitle: 'Payments' },
];

export default function HeroSection({
  onShopNow,
  onWatchCollection,
  onBuyHero,
}) {
  return (
    <section className="relative w-full max-w-full overflow-x-clip overflow-y-hidden pt-4 pb-12 sm:pt-6 sm:pb-16">
      {/* Subtle botanical leaf-shadow & ambient glow */}
      <div className="pointer-events-none absolute inset-0 leaf-shadow-overlay opacity-90" />
      <div className="pointer-events-none absolute -top-24 right-1/4 w-[500px] h-[500px] rounded-full bg-[#c7f464]/10 blur-[120px]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center min-h-[500px]">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 z-10 text-left">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-3 mb-4"
            >
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#c7f464]">
                Next-Gen Gadgets
              </span>
              <span className="h-[1px] w-16 bg-gradient-to-r from-[#c7f464]/60 to-transparent" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="font-display font-extrabold text-[2.6rem] sm:text-6xl xl:text-[4.6rem] leading-[1.04] tracking-tight text-white"
            >
              Power Up
              <br />
              Your{' '}
              <span className="relative inline-block font-script font-normal text-[#c7f464] text-[1.22em] pr-2 drop-shadow-[0_0_24px_rgba(199,244,100,0.35)]">
                World.
                <svg
                  viewBox="0 0 220 18"
                  className="absolute -bottom-2 left-0 w-full h-4 text-[#c7f464]"
                  fill="none"
                >
                  <motion.path
                    d="M4 13C62 4 148 3 216 9"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.85, delay: 0.55 }}
                  />
                </svg>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 text-base sm:text-lg text-[#b7cbc2] max-w-md leading-relaxed"
            >
              Smart. Sleek. Reliable.
              <br />
              Flagship gadgets delivered fast with Flipkart-style deals, EMI &amp; live tracking.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-8 flex flex-wrap items-center gap-5"
            >
              <button
                type="button"
                onClick={onShopNow}
                className="lime-button px-7 py-3.5 rounded-full font-display font-bold text-sm tracking-wider uppercase flex items-center gap-3 cursor-pointer"
              >
                <span>Shop Now</span>
                <ArrowRight size={17} strokeWidth={2.5} />
              </button>

              <button
                type="button"
                onClick={onWatchCollection}
                className="group flex items-center gap-3 text-left cursor-pointer"
              >
                <span className="w-12 h-12 rounded-full bg-white text-[#061812] flex items-center justify-center shadow-[0_10px_28px_rgba(255,255,255,0.2)] group-hover:scale-105 group-hover:bg-[#c7f464] transition-all">
                  <Play size={18} className="fill-current ml-0.5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white group-hover:text-[#c7f464] transition-colors">
                    Watch Collection
                  </span>
                  <span className="block text-xs text-[#9cb3a8]">
                    Play 2026 Drop Reel
                  </span>
                </span>
              </button>
            </motion.div>

            {/* Trust Badges Row */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.42 }}
              className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl"
            >
              {TRUST_BADGES.map(({ icon: Icon, title, subtitle }) => (
                <div key={title} className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full border border-[#c7f464]/30 bg-[#0d2a20]/80 flex items-center justify-center text-[#c7f464] shrink-0">
                    <Icon size={16} />
                  </div>
                  <div className="leading-tight">
                    <div className="text-xs font-semibold text-white">
                      {title}
                    </div>
                    <div className="text-[11px] text-[#9cb3a8]">{subtitle}</div>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right Hero Showcase (Glowing Lime Ring + Interactive 3D Headphones + Pedestal) */}
          <div className="lg:col-span-6 relative w-full max-w-full flex flex-col items-center justify-center overflow-hidden sm:overflow-visible">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-[330px] sm:max-w-[490px] aspect-square flex items-center justify-center"
            >
              {/* Outer Glowing Halo Ring */}
              <motion.div
                animate={{ scale: [1, 1.03, 1], opacity: [0.75, 1, 0.75] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-6 sm:inset-9 rounded-full lime-ring pointer-events-none"
              />
              {/* Soft Emerald Radial Backdrop Glow (no harsh yellow box!) */}
              <div className="absolute inset-12 rounded-full bg-gradient-to-tr from-[#c7f464]/18 via-[#19533a]/38 to-transparent blur-2xl pointer-events-none" />

              {/* Real Interactive 3D Headphones (Three.js) */}
              <div className="relative z-10 w-full h-full">
                <Headphones3D />
              </div>

              {/* Interactive 360° Hint Pill */}
              <div className="pointer-events-none absolute top-6 right-2 sm:right-6 z-20 emerald-glass-strong rounded-full px-3 py-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#c7f464] border border-[#c7f464]/35">
                <Rotate3d size={13} />
                <span>Drag 360°</span>
              </div>

              {/* Floating Price Pill (clicks to open product detail) */}
              <motion.button
                type="button"
                onClick={onBuyHero}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.65, duration: 0.5 }}
                whileHover={{ scale: 1.04 }}
                className="absolute -bottom-1 sm:bottom-5 right-2 sm:right-2 z-20 emerald-glass-strong rounded-2xl px-4 py-2.5 shadow-2xl border border-[#c7f464]/40 text-left cursor-pointer"
                title="View ODDA Pulse Max ANC details"
              >
                <div className="text-[10px] uppercase tracking-wider text-[#c7f464] font-semibold">
                  Hero 3D Drop · 35% OFF
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display font-bold text-lg text-white">
                    ₹12,999
                  </span>
                  <span className="text-xs text-[#9cb3a8] line-through">
                    ₹19,999
                  </span>
                </div>
              </motion.button>

              {/* Rating Badge */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.75, duration: 0.5 }}
                className="pointer-events-none absolute top-6 left-0 sm:left-3 z-20 emerald-glass-strong rounded-full px-3.5 py-1.5 shadow-xl flex items-center gap-1.5 text-xs font-semibold"
              >
                <span className="text-[#c7f464]">★ 4.8</span>
                <span className="text-white/80">2.4k+ reviews</span>
              </motion.div>
            </motion.div>

            {/* Studio Pedestal */}
            <div className="relative -mt-8 sm:-mt-10 w-[80%] max-w-[390px] h-12 sm:h-16 rounded-t-[100%] rounded-b-xl pedestal-top pointer-events-none" />
          </div>
        </div>
      </div>
    </section>
  );
}
