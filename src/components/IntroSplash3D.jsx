import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';

const BRAND_LETTERS = 'ODDAWURLD'.split('');

/**
 * High-impact 3D opening splash animation (Three.js + Framer Motion).
 * Plays smoothly when the website opens, then zooms away to reveal the site.
 */
export default function IntroSplash3D({ onComplete }) {
  const mountRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  const finishIntro = () => {
    setExiting(true);
    setTimeout(() => {
      onComplete?.();
    }, 650);
  };

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Smooth loading progress counter (~2.2s total)
    const start = performance.now();
    const duration = 2200;
    let progRaf;
    let finished = false;

    const tickProgress = (now) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        progRaf = requestAnimationFrame(tickProgress);
      } else if (!finished) {
        finished = true;
        setTimeout(() => finishIntro(), 220);
      }
    };
    progRaf = requestAnimationFrame(tickProgress);

    // Three.js 3D Scene
    const container = mountRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Central 3D Group
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // Inner Machined Obsidian Core
    const innerGeo = new THREE.IcosahedronGeometry(0.92, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x0d2b20,
      roughness: 0.25,
      metalness: 0.85,
      flatShading: true,
    });
    const innerCore = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerCore);

    // Outer Neon Lime Wireframe Facets
    const wireGeo = new THREE.IcosahedronGeometry(1.18, 0);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xc7f464,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });
    const wireCore = new THREE.Mesh(wireGeo, wireMat);
    coreGroup.add(wireCore);

    // Three Tilted 3D Orbital Rings
    const ringMatLime = new THREE.MeshStandardMaterial({
      color: 0xc7f464,
      emissive: 0xc7f464,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.8,
    });
    const ringMatCopper = new THREE.MeshStandardMaterial({
      color: 0xc87d4b,
      emissive: 0x6b3a1b,
      emissiveIntensity: 0.4,
      roughness: 0.22,
      metalness: 0.95,
    });
    const ringMatSteel = new THREE.MeshStandardMaterial({
      color: 0x8fb3a2,
      roughness: 0.25,
      metalness: 0.9,
    });

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.85, 0.032, 16, 100),
      ringMatLime
    );
    ring1.rotation.set(Math.PI / 2.6, 0.3, 0);
    coreGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.25, 0.025, 16, 100),
      ringMatCopper
    );
    ring2.rotation.set(-Math.PI / 3, -0.5, 0.2);
    coreGroup.add(ring2);

    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.015, 16, 100),
      ringMatSteel
    );
    ring3.rotation.set(0.5, Math.PI / 4, -0.3);
    coreGroup.add(ring3);

    // Orbiting Neon Lime Nodes
    const nodeGeo = new THREE.SphereGeometry(0.065, 16, 16);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0xd4fb79 });
    const node1 = new THREE.Mesh(nodeGeo, nodeMat);
    node1.position.set(1.85, 0, 0);
    ring1.add(node1);
    const node2 = new THREE.Mesh(nodeGeo, nodeMat);
    node2.position.set(-2.25, 0, 0);
    ring2.add(node2);

    // Starfield Depth Particles
    const starCount = 160;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 3.5 + Math.random() * 8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xc7f464,
      size: 0.055,
      transparent: true,
      opacity: 0.72,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Lighting
    scene.add(new THREE.AmbientLight(0xdff5e9, 0.7));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(5, 5, 6);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0xc7f464, 3.2, 20);
    rimLight.position.set(-4, 2, 3);
    scene.add(rimLight);
    const warmLight = new THREE.PointLight(0xffb580, 2, 16);
    warmLight.position.set(4, -3, 2);
    scene.add(warmLight);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation Loop
    let rafId;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      innerCore.rotation.y = t * 0.9;
      innerCore.rotation.x = t * 0.45;
      wireCore.rotation.y = -t * 0.6;
      wireCore.rotation.z = t * 0.35;

      ring1.rotation.z = t * 1.1;
      ring2.rotation.z = -t * 0.85;
      ring3.rotation.y = t * 0.55;

      stars.rotation.z = t * 0.08;
      stars.position.z = Math.sin(t * 0.5) * 0.4;

      // Subtle cinematic camera push-in
      const targetZ = t < 2.2 ? 7.2 - t * 0.85 : 3.2;
      camera.position.z += (targetZ - camera.position.z) * 0.06;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      document.body.style.overflow = prevOverflow;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(progRaf);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="oddawurld-intro-3d"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.12 }}
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#04120d]"
          style={{
            background:
              'radial-gradient(circle at center, rgba(22, 74, 53, 0.65) 0%, #051610 55%, #020a07 100%)',
          }}
        >
          {/* Full-screen 3D Canvas */}
          <div ref={mountRef} className="absolute inset-0 pointer-events-none" />

          {/* Subtle Center Glow */}
          <div className="pointer-events-none absolute w-[420px] h-[420px] rounded-full bg-[#c7f464]/12 blur-[110px]" />

          {/* Skip Button */}
          <button
            type="button"
            onClick={finishIntro}
            className="absolute top-6 right-6 z-20 px-4 py-1.5 rounded-full border border-white/15 bg-black/30 text-xs font-semibold text-white/80 hover:text-[#c7f464] hover:border-[#c7f464]/40 transition-colors cursor-pointer"
          >
            Skip →
          </button>

          {/* Animated 3D Brand Typography */}
          <div className="relative z-10 flex flex-col items-center text-center px-4 mt-40 sm:mt-48">
            <div className="flex items-center gap-1 sm:gap-2 overflow-hidden">
              {BRAND_LETTERS.map((ch, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 36, rotateX: -75 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.15 + i * 0.055,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="font-display font-extrabold text-2xl sm:text-5xl tracking-[0.08em] sm:tracking-[0.16em] text-white drop-shadow-[0_0_25px_rgba(199,244,100,0.28)]"
                >
                  {ch}
                </motion.span>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, letterSpacing: '0.55em' }}
              animate={{ opacity: 1, letterSpacing: '0.32em' }}
              transition={{ duration: 0.7, delay: 0.65 }}
              className="mt-2.5 text-[10px] sm:text-xs font-semibold uppercase text-[#c7f464]"
            >
              Next-Gen Gadgets
            </motion.div>

            {/* Minimal Progress Bar */}
            <div className="mt-6 w-48 sm:w-60 flex items-center gap-3">
              <div className="flex-1 h-[3px] rounded-full bg-white/12 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#a8e43b] to-[#d4fb79] rounded-full transition-all duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-[11px] font-mono font-bold text-[#c7f464] w-9 text-right">
                {progress}%
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
