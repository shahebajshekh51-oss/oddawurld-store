import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, MousePointer2, Sparkles, ChevronDown } from 'lucide-react';
import * as THREE from 'three';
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
    tag: 'ODDA Pulse Max ANC',
  },
  {
    id: 'watch',
    eyebrow: 'Chapter 02 · Wearables',
    title: 'Built For',
    accent: 'Precision.',
    desc: 'Sapphire AMOLED smartwatch with Dual-Band GPS, aerospace bezel & 14-day marathon battery.',
    price: '₹9,999',
    tag: 'Chrono Edge Ultra 2',
  },
  {
    id: 'phone',
    eyebrow: 'Chapter 03 · Flagship 5G',
    title: 'Power In',
    accent: 'Your Hands.',
    desc: 'Titanium Forest 5G smartphone featuring triple 50MP periscope cameras & 120Hz LTPO OLED.',
    price: '₹68,999',
    tag: 'Vortex 16 Pro 5G',
  },
  {
    id: 'collection',
    eyebrow: 'Chapter 04 · 2026 Drop',
    title: 'ODDAWURLD',
    accent: 'Emerald Edition.',
    desc: 'Every flagship gadget engineered for speed, acoustics & everyday luxury — delivered across India.',
    price: 'Up to 44% OFF',
    tag: 'Full 2026 Collection',
  },
];

/**
 * Interactive 3D + GSAP ScrollTrigger "Watch Collection" Story Reel Modal.
 * - Real Three.js 3D showcase featuring Headphones, Smartwatch & 5G Smartphone
 * - Follows your cursor smoothly in 3D space
 * - Every scroll inside the modal advances the GSAP ScrollTrigger story & camera!
 */
export default function CollectionReelModal({ isOpen, onClose, onExplore }) {
  const scrollerRef = useRef(null);
  const trackRef = useRef(null);
  const canvasHostRef = useRef(null);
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

    const host = canvasHostRef.current;
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    if (!host || !scroller || !track) return undefined;

    // --- THREE.JS 3D SCENE (Headphones + Smartwatch + 5G Phone) ---
    const width = host.clientWidth || 720;
    const height = host.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 7.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    host.appendChild(renderer.domElement);

    // Shared Luxury Materials
    const matteBlack = new THREE.MeshStandardMaterial({
      color: 0x141a18,
      roughness: 0.36,
      metalness: 0.55,
    });
    const deepForest = new THREE.MeshStandardMaterial({
      color: 0x16382b,
      roughness: 0.32,
      metalness: 0.65,
    });
    const copper = new THREE.MeshStandardMaterial({
      color: 0xc87d4b,
      roughness: 0.22,
      metalness: 0.92,
    });
    const limeGlow = new THREE.MeshStandardMaterial({
      color: 0xc7f464,
      emissive: 0xc7f464,
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.1,
    });
    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x091c15,
      emissive: 0x1d4f3a,
      emissiveIntensity: 0.85,
      roughness: 0.12,
      metalness: 0.9,
    });

    // Root Showcase Rig (follows cursor + rotates with GSAP scroll!)
    const rig = new THREE.Group();
    scene.add(rig);

    // Glowing Backdrop Ring
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.35, 0.028, 16, 100),
      limeGlow
    );
    haloRing.position.z = -1.2;
    rig.add(haloRing);

    const haloRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.85, 0.014, 12, 100),
      copper
    );
    haloRing2.position.z = -1.5;
    haloRing2.rotation.set(0.35, 0.4, 0);
    rig.add(haloRing2);

    // 1) 3D HEADPHONES (Left/Center focus in Chapter 1)
    const hpGroup = new THREE.Group();
    hpGroup.position.set(0, 0.15, 0);
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.09, 20, 64, Math.PI * 1.04),
      matteBlack
    );
    arch.rotation.z = -Math.PI * 0.02;
    arch.scale.set(0.95, 1.06, 1.45);
    arch.position.y = 0.22;
    hpGroup.add(arch);

    [-1, 1].forEach((side) => {
      const hinge = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.085, 0.22, 24),
        copper
      );
      hinge.position.set(side * 0.99, -0.02, 0);
      hinge.rotation.z = side * -0.1;
      hpGroup.add(hinge);

      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.44, 0.34, 48),
        matteBlack
      );
      cup.rotation.z = Math.PI / 2;
      cup.scale.set(1.12, 1, 0.94);
      cup.position.set(side * 0.88, -0.52, 0);
      hpGroup.add(cup);

      const led = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.015, 12, 48),
        limeGlow
      );
      led.rotation.y = Math.PI / 2;
      led.position.set(side * 1.06, -0.52, 0);
      hpGroup.add(led);
    });
    rig.add(hpGroup);

    // 2) 3D SMARTWATCH (Focus in Chapter 2)
    const watchGroup = new THREE.Group();
    watchGroup.position.set(2.35, -0.15, -0.4);
    const strap = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 2.35, 0.12),
      matteBlack
    );
    watchGroup.add(strap);
    const watchBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.98, 1.15, 0.26),
      copper
    );
    watchGroup.add(watchBody);
    const watchScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 1.0, 0.06),
      screenMat
    );
    watchScreen.position.z = 0.13;
    watchGroup.add(watchScreen);
    const dialRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.022, 14, 48),
      limeGlow
    );
    dialRing.position.z = 0.17;
    watchGroup.add(dialRing);
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.14, 20),
      copper
    );
    crown.rotation.z = Math.PI / 2;
    crown.position.set(0.55, 0.18, 0);
    watchGroup.add(crown);
    rig.add(watchGroup);

    // 3) 3D 5G SMARTPHONE (Focus in Chapter 3)
    const phoneGroup = new THREE.Group();
    phoneGroup.position.set(-2.35, -0.1, -0.3);
    const phoneBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 2.25, 0.15),
      deepForest
    );
    phoneGroup.add(phoneBody);
    const phoneFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.16, 2.29, 0.1),
      copper
    );
    phoneGroup.add(phoneFrame);
    const phoneScreen = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 2.12, 0.04),
      screenMat
    );
    phoneScreen.position.z = 0.08;
    phoneGroup.add(phoneScreen);
    // Triple Pro Camera bump on back
    const camBump = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.48, 0.08),
      matteBlack
    );
    camBump.position.set(-0.24, 0.72, -0.09);
    phoneGroup.add(camBump);
    [
      [-0.34, 0.82],
      [-0.34, 0.62],
      [-0.14, 0.72],
    ].forEach(([lx, ly]) => {
      const lens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 0.05, 24),
        limeGlow
      );
      lens.rotation.x = Math.PI / 2;
      lens.position.set(lx, ly, -0.14);
      phoneGroup.add(lens);
    });
    rig.add(phoneGroup);

    // Floating Particle Field
    const pCount = 90;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 11;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 6;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        color: 0xc7f464,
        size: 0.045,
        transparent: true,
        opacity: 0.65,
      })
    );
    scene.add(particles);

    // Studio Lighting
    scene.add(new THREE.AmbientLight(0xdff5e9, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 5, 6);
    scene.add(key);
    const limeRim = new THREE.PointLight(0xc7f464, 3.4, 18);
    limeRim.position.set(-4, 2.5, 3.5);
    scene.add(limeRim);
    const warmFill = new THREE.PointLight(0xffb580, 2.2, 16);
    warmFill.position.set(4, -2, 3);
    scene.add(warmFill);

    // --- CURSOR FOLLOW ---
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e) => {
      const rect = host.getBoundingClientRect();
      mouse.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouse.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove);

    // --- GSAP SCROLLTRIGGER STORY TIMELINE ---
    const storyTl = gsap.timeline({
      scrollTrigger: {
        trigger: track,
        scroller,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.65,
        onUpdate: (self) => {
          const p = self.progress;
          setScrollPct(Math.round(p * 100));
          setActiveChapter(Math.min(3, Math.floor(p * 4)));
        },
      },
    });

    // Ch 1 -> Ch 2 (Spotlight Smartwatch)
    storyTl
      .to(hpGroup.position, { x: -2.4, y: 0.2, z: -0.9, duration: 1 }, 0)
      .to(hpGroup.scale, { x: 0.72, y: 0.72, z: 0.72, duration: 1 }, 0)
      .to(watchGroup.position, { x: 0, y: 0.05, z: 0.65, duration: 1 }, 0)
      .to(watchGroup.scale, { x: 1.32, y: 1.32, z: 1.32, duration: 1 }, 0)
      .to(watchGroup.rotation, { y: 0.65, duration: 1 }, 0)
      .to(phoneGroup.position, { x: 2.5, y: -0.1, z: -1.1, duration: 1 }, 0)
      .to(haloRing.rotation, { z: 1.5, duration: 1 }, 0)

      // Ch 2 -> Ch 3 (Spotlight 5G Smartphone)
      .to(watchGroup.position, { x: -2.5, y: -0.15, z: -1.0, duration: 1 }, 1)
      .to(watchGroup.scale, { x: 0.85, y: 0.85, z: 0.85, duration: 1 }, 1)
      .to(phoneGroup.position, { x: 0, y: 0.05, z: 0.8, duration: 1 }, 1)
      .to(phoneGroup.scale, { x: 1.25, y: 1.25, z: 1.25, duration: 1 }, 1)
      .to(phoneGroup.rotation, { y: Math.PI * 1.15, duration: 1 }, 1)
      .to(hpGroup.position, { x: 2.5, y: 0.25, z: -1.2, duration: 1 }, 1)
      .to(haloRing.rotation, { z: 3.1, duration: 1 }, 1)

      // Ch 3 -> Ch 4 (Full Trio Showcase)
      .to(hpGroup.position, { x: 0, y: 0.35, z: -0.25, duration: 1 }, 2)
      .to(hpGroup.scale, { x: 1.02, y: 1.02, z: 1.02, duration: 1 }, 2)
      .to(watchGroup.position, { x: 2.15, y: -0.2, z: 0.25, duration: 1 }, 2)
      .to(watchGroup.scale, { x: 0.96, y: 0.96, z: 0.96, duration: 1 }, 2)
      .to(watchGroup.rotation, { y: -0.35, duration: 1 }, 2)
      .to(phoneGroup.position, { x: -2.15, y: -0.15, z: 0.25, duration: 1 }, 2)
      .to(phoneGroup.scale, { x: 0.96, y: 0.96, z: 0.96, duration: 1 }, 2)
      .to(phoneGroup.rotation, { y: 0.38, duration: 1 }, 2)
      .to(camera.position, { z: 6.9, duration: 1 }, 2);

    // Resize handling
    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 720;
      const h = host.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Render loop
    let rafId;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smooth cursor following
      mouse.x += (mouse.tx - mouse.x) * 0.065;
      mouse.y += (mouse.ty - mouse.y) * 0.065;

      rig.rotation.y = mouse.x * 0.38 + Math.sin(t * 0.4) * 0.08;
      rig.rotation.x = mouse.y * 0.22;
      rig.position.y = Math.sin(t * 1.1) * 0.08;

      haloRing2.rotation.z = -t * 0.28;
      particles.rotation.y = t * 0.06;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      storyTl.scrollTrigger?.kill();
      storyTl.kill();
      cancelAnimationFrame(rafId);
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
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
          className="relative w-full max-w-5xl h-[86vh] max-h-[680px] rounded-[28px] overflow-hidden border border-[#c7f464]/30 shadow-[0_30px_100px_rgba(0,0,0,0.85)] bg-gradient-to-br from-[#0b2a1f] via-[#061812] to-[#030e0a]"
        >
          {/* Ambient Emerald Glow */}
          <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#c7f464]/15 blur-[120px]" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-emerald-500/15 blur-[120px]" />

          {/* Top Bar */}
          <div className="absolute top-0 left-0 right-0 z-30 px-4 sm:px-6 py-4 flex items-center justify-between gap-3 pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#061812]/80 border border-[#c7f464]/30 backdrop-blur text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#c7f464]">
              <Sparkles size={12} />
              <span>2026 3D Story Reel</span>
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

          {/* Sticky 3D Stage + Story Text Overlay */}
          <div className="relative z-10 w-full h-full grid grid-cols-1 lg:grid-cols-12 pointer-events-none">
            {/* Left / Bottom Story Copy (never overflows!) */}
            <div className="lg:col-span-5 order-2 lg:order-1 flex flex-col justify-end lg:justify-center p-5 sm:p-8 lg:pl-10 z-20 pointer-events-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={chapter.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.32 }}
                  className="space-y-3"
                >
                  <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#c7f464]">
                    {chapter.eyebrow}
                  </div>
                  <h3 className="font-display font-extrabold text-3xl sm:text-4xl leading-[1.05] text-white">
                    {chapter.title}
                    <br />
                    <span className="font-script font-normal text-[#c7f464] text-[1.18em]">
                      {chapter.accent}
                    </span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#b7cbc2] leading-relaxed max-w-sm">
                    {chapter.desc}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <span className="px-3 py-1 rounded-full bg-white/8 border border-white/15 text-[11px] font-semibold text-white">
                      {chapter.tag}
                    </span>
                    <span className="font-display font-extrabold text-base text-[#c7f464]">
                      {chapter.price}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* CTA & Scroll Hint */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    onExplore?.();
                  }}
                  className="lime-button px-6 py-3 rounded-full font-display font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                >
                  <span>Explore New Arrivals</span>
                  <ArrowRight size={15} />
                </button>
                {activeChapter < 3 && (
                  <button
                    type="button"
                    onClick={() => jumpToChapter(activeChapter + 1)}
                    className="px-4 py-2.5 rounded-full border border-white/15 bg-black/35 text-xs font-semibold text-white/90 hover:border-[#c7f464] hover:text-[#c7f464] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Next</span>
                    <ChevronDown size={14} />
                  </button>
                )}
              </div>

              {/* Chapter Progress Pills */}
              <div className="mt-6 flex items-center gap-2">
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

            {/* Right Interactive 3D Canvas Stage */}
            <div className="lg:col-span-7 order-1 lg:order-2 relative h-[42%] sm:h-[48%] lg:h-full">
              <div ref={canvasHostRef} className="w-full h-full" />
            </div>
          </div>

          {/* Invisible GSAP ScrollTrigger Track overlay for silky scrolling */}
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
