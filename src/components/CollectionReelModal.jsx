import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ArrowRight,
  MousePointer2,
  Sparkles,
  ChevronsUp,
  ChevronDown,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const STORY_CHAPTERS = [
  {
    id: 'audio',
    eyebrow: 'Chapter 01 · Audio',
    title: 'Studio Sound.',
    accent: 'Zero Noise.',
    desc: '48dB Adaptive ANC headphones sculpted with brushed copper hinges, titanium drivers & 60H battery.',
    price: '₹12,999',
    mrp: '₹19,999',
    tag: 'ODDA Pulse Max ANC',
    image: './images/reel-headphones.jpg',
    spec: '60H Battery · Hi-Res LDAC',
  },
  {
    id: 'watch',
    eyebrow: 'Chapter 02 · Wearables',
    title: 'Built For',
    accent: 'Precision.',
    desc: 'Sapphire AMOLED smartwatch with Dual-Band GPS, titanium copper bezel & 14-day marathon battery.',
    price: '₹9,999',
    mrp: '₹16,999',
    tag: 'Chrono Edge Ultra 2',
    image: './images/reel-smartwatch.jpg',
    spec: '1.96" AMOLED · 5ATM',
  },
  {
    id: 'phone',
    eyebrow: 'Chapter 03 · Flagship 5G',
    title: 'Power In',
    accent: 'Your Hands.',
    desc: 'Titanium Forest 5G smartphone featuring triple 50MP periscope cameras & 120Hz LTPO OLED.',
    price: '₹68,999',
    mrp: '₹79,999',
    tag: 'Vortex 16 Pro 5G',
    image: './images/reel-phone.jpg',
    spec: '5x Optical Zoom · 100W Charge',
  },
  {
    id: 'collection',
    eyebrow: 'Chapter 04 · 2027 Drop',
    title: 'ODDAWURLD',
    accent: 'Emerald Edition.',
    desc: 'Every flagship gadget engineered for speed, acoustics & everyday luxury — delivered across India.',
    price: 'Up to 44% OFF',
    mrp: null,
    tag: 'Full 2027 Collection',
    image: './images/share-banner.jpg',
    spec: '1 Year Warranty · Express COD',
  },
];

/**
 * Real-Photo Interactive 3D + GSAP ScrollTrigger "Watch Collection" Reel Modal.
 * - Uses genuine luxury studio product photography (no cartoon shapes!)
 * - 3D perspective stage & parallax layers smoothly follow your cursor
 * - Every scroll moves the GSAP ScrollTrigger story forward chapter by chapter
 */
export default function CollectionReelModal({ isOpen, onClose, onExplore }) {
  const scrollerRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const cardRef = useRef(null);
  const ringOuterRef = useRef(null);
  const ringInnerRef = useRef(null);
  const glareRef = useRef(null);
  const imgRefs = useRef([]);

  const [activeChapter, setActiveChapter] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);

    const scroller = scrollerRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const card = cardRef.current;
    const ringOuter = ringOuterRef.current;
    const ringInner = ringInnerRef.current;
    const glare = glareRef.current;
    if (!scroller || !track || !stage || !card) return undefined;

    // --- 3D CURSOR-FOLLOWING PERSPECTIVE PARALLAX ---
    const target = { rx: 0, ry: 0, gx: 50, gy: 50 };
    const current = { rx: 0, ry: 0, gx: 50, gy: 50 };

    const onPointerMove = (e) => {
      const rect = stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      target.ry = Math.max(-14, Math.min(14, nx * 13));
      target.rx = Math.max(-11, Math.min(11, -ny * 10));
      target.gx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      target.gy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    };

    const onPointerLeave = () => {
      target.rx = 0;
      target.ry = 0;
      target.gx = 50;
      target.gy = 50;
    };

    window.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerleave', onPointerLeave);

    let rafId;
    const animate3D = () => {
      rafId = requestAnimationFrame(animate3D);
      current.rx += (target.rx - current.rx) * 0.08;
      current.ry += (target.ry - current.ry) * 0.08;
      current.gx += (target.gx - current.gx) * 0.08;
      current.gy += (target.gy - current.gy) * 0.08;

      card.style.transform = `perspective(1200px) rotateX(${current.rx.toFixed(
        2
      )}deg) rotateY(${current.ry.toFixed(2)}deg) translateZ(24px)`;

      if (ringOuter) {
        ringOuter.style.transform = `perspective(1200px) rotateX(${(
          current.rx * 0.55
        ).toFixed(2)}deg) rotateY(${(current.ry * 0.55).toFixed(
          2
        )}deg) translateZ(-30px)`;
      }
      if (ringInner) {
        ringInner.style.transform = `perspective(1200px) rotateX(${(
          current.rx * 0.9
        ).toFixed(2)}deg) rotateY(${(current.ry * 0.9).toFixed(
          2
        )}deg) translateZ(48px)`;
      }
      if (glare) {
        glare.style.background = `radial-gradient(circle at ${current.gx.toFixed(
          1
        )}% ${current.gy.toFixed(
          1
        )}%, rgba(199, 244, 100, 0.22), transparent 55%)`;
      }
    };
    animate3D();

    // --- GSAP SCROLLTRIGGER STORY REEL (drives active chapter cleanly — zero ghost overlap!) ---
    const storyTl = gsap.timeline({
      scrollTrigger: {
        trigger: track,
        scroller,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.45,
        onUpdate: (self) => {
          const p = self.progress;
          setScrollPct(Math.round(p * 100));
          setActiveChapter(
            Math.min(
              STORY_CHAPTERS.length - 1,
              Math.floor(p * STORY_CHAPTERS.length)
            )
          );
        },
      },
    });

    if (ringOuter) {
      storyTl.to(ringOuter, { rotation: 180, duration: 3 }, 0);
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      cancelAnimationFrame(rafId);
      storyTl.scrollTrigger?.kill();
      storyTl.kill();
    };
  }, [isOpen]);

  const jumpToChapter = (idx) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const maxScroll = scroller.scrollHeight - scroller.clientHeight;
    scroller.scrollTo({
      top: (idx / (STORY_CHAPTERS.length - 1)) * maxScroll,
      behavior: 'smooth',
    });
  };

  if (!isOpen) return null;

  const chapter = STORY_CHAPTERS[activeChapter] || STORY_CHAPTERS[0];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-5"
      >
        <motion.div
          initial={{ scale: 0.93, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl h-[90vh] max-h-[700px] rounded-[28px] overflow-hidden border border-[#c7f464]/30 shadow-[0_30px_100px_rgba(0,0,0,0.85)] bg-gradient-to-br from-[#0b2a1f] via-[#061812] to-[#030e0a]"
        >
          {/* Ambient Emerald Glow */}
          <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#c7f464]/15 blur-[120px]" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-emerald-500/15 blur-[120px]" />

          {/* Top Bar */}
          <div className="absolute top-0 left-0 right-0 z-30 px-4 sm:px-6 py-4 flex items-center justify-between gap-3 pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#061812]/80 border border-[#c7f464]/30 backdrop-blur text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#c7f464]">
              <Sparkles size={12} />
              <span>2027 3D Story Reel</span>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/45 border border-white/15 text-[11px] text-[#c7dbd2]">
                <MousePointer2 size={12} className="text-[#c7f464]" />
                Move cursor · Scroll story
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close collection reel"
                className="w-9 h-9 rounded-full bg-black/60 hover:bg-[#c7f464] border border-white/20 text-white hover:text-[#061812] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Main Responsive Layout (Desktop: Left Details | Center Slide-Up Hint | Right 3D Product) */}
          <div
            ref={stageRef}
            className="relative z-10 w-full h-full flex flex-col lg:grid lg:grid-cols-12 pointer-events-none"
          >
            {/* Left Copy Column */}
            <div className="lg:col-span-5 order-3 lg:order-1 flex-1 flex flex-col justify-center px-5 pb-6 pt-1 sm:p-8 lg:pl-10 z-20 pointer-events-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={chapter.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-2 sm:space-y-3"
                >
                  <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#c7f464]">
                    {chapter.eyebrow}
                  </div>
                  <h3 className="font-display font-extrabold text-2xl sm:text-4xl leading-[1.05] text-white">
                    {chapter.title}
                    <br />
                    <span className="font-script font-normal text-[#c7f464] text-[1.18em]">
                      {chapter.accent}
                    </span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#b7cbc2] leading-relaxed max-w-sm">
                    {chapter.desc}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-0.5">
                    <span className="px-2.5 py-1 rounded-full bg-white/8 border border-white/15 text-[10px] sm:text-[11px] font-semibold text-white">
                      {chapter.tag}
                    </span>
                    <span className="font-display font-extrabold text-sm sm:text-base text-[#c7f464]">
                      {chapter.price}
                    </span>
                    {chapter.mrp && (
                      <span className="text-[11px] sm:text-xs text-[#8ea59a] line-through">
                        {chapter.mrp}
                      </span>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* CTA & Next Chapter */}
              <div className="mt-4 sm:mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    onExplore?.();
                  }}
                  className="lime-button px-5 py-2.5 sm:px-6 sm:py-3 rounded-full font-display font-bold text-[11px] sm:text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                >
                  <span>Explore New Arrivals</span>
                  <ArrowRight size={14} />
                </button>
                {activeChapter < STORY_CHAPTERS.length - 1 && (
                  <button
                    type="button"
                    onClick={() => jumpToChapter(activeChapter + 1)}
                    className="px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full border border-white/15 bg-black/35 text-[11px] sm:text-xs font-semibold text-white/90 hover:border-[#c7f464] hover:text-[#c7f464] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Next</span>
                    <ChevronDown size={14} />
                  </button>
                )}
              </div>

              {/* Chapter Progress Pills */}
              <div className="mt-4 sm:mt-5 flex items-center gap-2">
                {STORY_CHAPTERS.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => jumpToChapter(idx)}
                    aria-label={`Jump to ${c.eyebrow}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      activeChapter === idx
                        ? 'w-9 bg-[#c7f464]'
                        : 'w-3 bg-white/25 hover:bg-white/50'
                    }`}
                  />
                ))}
                <span className="ml-2 text-[10px] font-mono text-[#9cb3a8]">
                  {scrollPct}%
                </span>
              </div>
            </div>

            {/* Center Animated Slide-Up Rail (right between Details & Product!) */}
            <div className="lg:col-span-1 order-2 flex lg:flex-col items-center justify-center py-1 lg:py-0 z-20 pointer-events-auto">
              <AnimatePresence>
                {activeChapter < STORY_CHAPTERS.length - 1 && (
                  <motion.button
                    key="center-scroll-hint"
                    type="button"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => jumpToChapter(activeChapter + 1)}
                    aria-label="Slide up for next product"
                    className="group flex lg:flex-col items-center gap-2 lg:gap-2.5 px-3.5 py-1.5 lg:px-2 lg:py-3.5 rounded-full bg-[#061812]/80 border border-[#c7f464]/40 hover:border-[#c7f464] shadow-[0_0_24px_rgba(199,244,100,0.2)] backdrop-blur cursor-pointer transition-colors"
                  >
                    <motion.span
                      animate={{ y: [3, -4, 3] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="text-[#c7f464]"
                    >
                      <ChevronsUp size={16} strokeWidth={2.8} />
                    </motion.span>

                    {/* Animated sliding track dot */}
                    <span className="hidden lg:flex w-1 h-16 rounded-full bg-white/15 relative overflow-hidden justify-center">
                      <motion.span
                        animate={{ y: [50, -6, 50], opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                        className="w-1 h-5 rounded-full bg-[#c7f464]"
                      />
                    </span>

                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#dff2ea] lg:[writing-mode:vertical-rl] lg:rotate-180 whitespace-nowrap">
                      <span className="lg:hidden">Swipe Up</span>
                      <span className="hidden lg:inline">Slide Up</span>
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Right Real-Photo 3D Cursor-Following Showcase (razor-sharp single photo, ZERO ghost overlap!) */}
            <div className="lg:col-span-6 order-1 lg:order-3 relative shrink-0 flex items-center justify-center pt-14 pb-1 lg:pt-0 lg:pb-0 px-5 lg:pr-10 lg:h-full">
              {/* Outer 3D Parallax Halo Ring */}
              <div
                ref={ringOuterRef}
                className="pointer-events-none absolute w-[225px] h-[225px] sm:w-[360px] sm:h-[360px] lg:w-[390px] lg:h-[390px] rounded-full border border-dashed border-[#c7f464]/35 shadow-[0_0_60px_rgba(199,244,100,0.12)]"
              />

              {/* Main 3D Tilt Photo Card */}
              <div
                ref={cardRef}
                style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
                className="relative w-[min(66vw,250px)] sm:w-[330px] lg:w-full lg:max-w-[390px] aspect-square rounded-[24px] sm:rounded-[28px] overflow-hidden border border-[#c7f464]/35 shadow-[0_28px_80px_rgba(0,0,0,0.75)] bg-[#061812]"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={chapter.id}
                    src={chapter.image}
                    alt={chapter.tag}
                    initial={{ opacity: 0, y: 36, scale: 1.06 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -32, scale: 0.95 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className={`absolute inset-0 w-full h-full bg-[#061812] ${
                      chapter.id === 'collection'
                        ? 'object-contain p-1.5'
                        : 'object-contain sm:object-cover'
                    }`}
                  />
                </AnimatePresence>

                {/* Dynamic Cursor Light Glare */}
                <div
                  ref={glareRef}
                  className="pointer-events-none absolute inset-0"
                />

                {/* Bottom Glass Spec Overlay */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 sm:p-4 bg-gradient-to-t from-[#04120d]/92 via-[#04120d]/45 to-transparent">
                  <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-[#c7f464]">
                    {chapter.spec}
                  </div>
                </div>
              </div>

              {/* Floating 3D Spec Badge */}
              <div
                ref={ringInnerRef}
                className="pointer-events-none hidden sm:flex absolute bottom-12 right-12 px-3.5 py-2 rounded-2xl emerald-glass-strong border border-[#c7f464]/40 shadow-2xl items-center gap-2 text-xs font-bold text-white"
              >
                <span className="w-2 h-2 rounded-full bg-[#c7f464] animate-pulse" />
                <span>{chapter.tag}</span>
              </div>
            </div>
          </div>

          {/* Invisible GSAP ScrollTrigger Track */}
          <div
            ref={scrollerRef}
            className="absolute inset-0 z-10 overflow-y-auto no-scrollbar"
          >
            <div ref={trackRef} className="h-[340%] w-full pointer-events-none" />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
