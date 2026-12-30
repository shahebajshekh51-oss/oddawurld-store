import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Interactive 3D matte-black & copper over-ear wireless headphones
 * built in pure React + Three.js with drag-to-rotate and auto-spin.
 */
export default function Headphones3D({ className = '' }) {
  const containerRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 420;

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 6.2);

    // Renderer with transparent background so emerald studio glow shows through
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Materials (luxury matte black, soft leather, warm copper, neon lime glow)
    const matteBlack = new THREE.MeshStandardMaterial({
      color: 0x161c1a,
      roughness: 0.42,
      metalness: 0.35,
    });

    const satinShell = new THREE.MeshStandardMaterial({
      color: 0x0f1412,
      roughness: 0.28,
      metalness: 0.65,
    });

    const cushionLeather = new THREE.MeshStandardMaterial({
      color: 0x111514,
      roughness: 0.72,
      metalness: 0.08,
    });

    const copperMetal = new THREE.MeshStandardMaterial({
      color: 0xc87d4b,
      roughness: 0.22,
      metalness: 0.92,
    });

    const brushedSteel = new THREE.MeshStandardMaterial({
      color: 0x4b5852,
      roughness: 0.25,
      metalness: 0.85,
    });

    const limeGlow = new THREE.MeshStandardMaterial({
      color: 0xc7f464,
      emissive: 0xc7f464,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.1,
    });

    // Headphone Root Group
    const headphones = new THREE.Group();
    headphones.rotation.set(0.08, -0.45, 0.04);
    scene.add(headphones);

    // 1. Main Headband Arch
    const archGeo = new THREE.TorusGeometry(1.38, 0.115, 28, 96, Math.PI * 1.06);
    const archMesh = new THREE.Mesh(archGeo, matteBlack);
    archMesh.rotation.z = -Math.PI * 0.03;
    archMesh.position.y = 0.22;
    archMesh.scale.set(0.95, 1.08, 1.55);
    headphones.add(archMesh);

    // Soft Inner Headband Cushion
    const innerPadGeo = new THREE.TorusGeometry(
      1.26,
      0.085,
      20,
      72,
      Math.PI * 0.72
    );
    const innerPad = new THREE.Mesh(innerPadGeo, cushionLeather);
    innerPad.rotation.z = Math.PI * 0.14;
    innerPad.position.y = 0.24;
    innerPad.scale.set(0.95, 1.04, 1.3);
    headphones.add(innerPad);

    // Top Copper Trim Line
    const trimGeo = new THREE.TorusGeometry(1.485, 0.018, 12, 72, Math.PI * 0.92);
    const trimMesh = new THREE.Mesh(trimGeo, copperMetal);
    trimMesh.rotation.z = Math.PI * 0.04;
    trimMesh.position.y = 0.22;
    trimMesh.scale.set(0.95, 1.08, 1.2);
    headphones.add(trimMesh);

    // Helper to build each Earcup assembly
    const buildEarcup = (side) => {
      const group = new THREE.Group();
      const xPos = side * 1.28;

      // Vertical Slider Rod
      const sliderGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.58, 24);
      const slider = new THREE.Mesh(sliderGeo, brushedSteel);
      slider.position.set(xPos * 1.01, -0.05, 0);
      slider.rotation.z = side * -0.08;
      group.add(slider);

      // Copper Hinge Collar
      const hingeGeo = new THREE.CylinderGeometry(0.115, 0.105, 0.24, 32);
      const hinge = new THREE.Mesh(hingeGeo, copperMetal);
      hinge.position.set(xPos * 1.02, -0.24, 0);
      hinge.rotation.z = side * -0.1;
      group.add(hinge);

      // Yoke Arm connecting hinge to earcup
      const yokeGeo = new THREE.TorusGeometry(0.46, 0.042, 16, 48, Math.PI);
      const yoke = new THREE.Mesh(yokeGeo, matteBlack);
      yoke.position.set(xPos * 0.99, -0.62, 0);
      yoke.rotation.y = Math.PI / 2;
      yoke.rotation.z = Math.PI / 2;
      yoke.scale.set(1.15, 0.92, 1);
      group.add(yoke);

      // Earcup Container (tilted slightly inward like real headphones)
      const cup = new THREE.Group();
      cup.position.set(side * 1.12, -0.78, 0);
      cup.rotation.z = side * 0.18;
      cup.rotation.y = side * -0.06;

      // Outer Satin Shell
      const outerGeo = new THREE.CylinderGeometry(0.68, 0.58, 0.34, 64);
      const outer = new THREE.Mesh(outerGeo, satinShell);
      outer.rotation.z = Math.PI / 2;
      outer.scale.set(1.16, 1, 0.96);
      outer.position.x = side * 0.12;
      cup.add(outer);

      // Dome Cap
      const domeGeo = new THREE.SphereGeometry(
        0.58,
        48,
        24,
        0,
        Math.PI * 2,
        0,
        Math.PI / 2
      );
      const dome = new THREE.Mesh(domeGeo, matteBlack);
      dome.rotation.z = side * -Math.PI / 2;
      dome.scale.set(0.96, 0.38, 1.16);
      dome.position.x = side * 0.27;
      cup.add(dome);

      // Outer Copper Accent Ring
      const copperRingGeo = new THREE.TorusGeometry(0.48, 0.022, 16, 64);
      const copperRing = new THREE.Mesh(copperRingGeo, copperMetal);
      copperRing.rotation.y = Math.PI / 2;
      copperRing.scale.set(0.95, 1.14, 1);
      copperRing.position.x = side * 0.34;
      cup.add(copperRing);

      // Subtle Neon Lime LED Glow Ring (ODDA signature)
      const ledRingGeo = new THREE.TorusGeometry(0.32, 0.014, 16, 64);
      const ledRing = new THREE.Mesh(ledRingGeo, limeGlow);
      ledRing.rotation.y = Math.PI / 2;
      ledRing.scale.set(0.95, 1.12, 1);
      ledRing.position.x = side * 0.42;
      cup.add(ledRing);

      // Earcup Center Emblem Disc
      const discGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.04, 48);
      const disc = new THREE.Mesh(discGeo, satinShell);
      disc.rotation.z = Math.PI / 2;
      disc.scale.set(1.12, 1, 0.94);
      disc.position.x = side * 0.41;
      cup.add(disc);

      // Plush Memory Foam Ear Cushion (oval torus)
      const padGeo = new THREE.TorusGeometry(0.56, 0.19, 32, 64);
      const pad = new THREE.Mesh(padGeo, cushionLeather);
      pad.rotation.y = Math.PI / 2;
      pad.scale.set(0.94, 1.16, 1.05);
      pad.position.x = side * -0.14;
      cup.add(pad);

      // Inner Acoustic Mesh Plate
      const meshGeo = new THREE.CircleGeometry(0.46, 36);
      const meshMat = new THREE.MeshStandardMaterial({
        color: 0x0b1612,
        roughness: 0.9,
      });
      const mesh = new THREE.Mesh(meshGeo, meshMat);
      mesh.rotation.y = side * (Math.PI / 2);
      mesh.scale.set(0.92, 1.12, 1);
      mesh.position.x = side * -0.04;
      cup.add(mesh);

      // Subtle Power Button / USB-C detail on right earcup
      if (side === 1) {
        const btnGeo = new THREE.BoxGeometry(0.05, 0.14, 0.06);
        const btn = new THREE.Mesh(btnGeo, copperMetal);
        btn.position.set(0.06, -0.66, 0.22);
        cup.add(btn);
      }

      group.add(cup);
      return group;
    };

    headphones.add(buildEarcup(-1));
    headphones.add(buildEarcup(1));

    // Studio Lighting (Key, Fill, Emerald & Lime Rim Lights)
    const ambient = new THREE.AmbientLight(0xdff5e9, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff6e8, 2.2);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const limeRim = new THREE.DirectionalLight(0xc7f464, 2.4);
    limeRim.position.set(-4.5, 2.5, -2.5);
    scene.add(limeRim);

    const copperFill = new THREE.PointLight(0xffb580, 1.8, 12);
    copperFill.position.set(2.5, -1.2, 3.5);
    scene.add(copperFill);

    const bottomGlow = new THREE.PointLight(0xc7f464, 1.2, 10);
    bottomGlow.position.set(0, -3.2, 1.2);
    scene.add(bottomGlow);

    // Subtle floating lime dust particles around the headphones
    const particleCount = 26;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const radius = 1.9 + (i % 5) * 0.26;
      pPositions[i * 3] = Math.cos(angle) * radius;
      pPositions[i * 3 + 1] = ((i % 7) - 3) * 0.48;
      pPositions[i * 3 + 2] = Math.sin(angle) * radius * 0.6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xc7f464,
      size: 0.045,
      transparent: true,
      opacity: 0.6,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Pointer Drag Controls
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = -0.45;
    let targetRotX = 0.08;
    let velX = 0;

    const onPointerDown = (e) => {
      isDragging = true;
      setDragging(true);
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      velX = dx * 0.011;
      targetRotY += dx * 0.011;
      targetRotX = Math.max(-0.55, Math.min(0.65, targetRotX + dy * 0.008));
    };

    const onPointerUp = () => {
      isDragging = false;
      setDragging(false);
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let rafId;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        // Smooth auto-spin with gentle momentum decay
        targetRotY += 0.0065 + velX;
        velX *= 0.92;
      }

      headphones.rotation.y += (targetRotY - headphones.rotation.y) * 0.1;
      headphones.rotation.x += (targetRotX - headphones.rotation.x) * 0.1;
      headphones.position.y = Math.sin(t * 1.45) * 0.12 + 0.05;
      headphones.rotation.z = Math.sin(t * 0.9) * 0.035;

      particles.rotation.y = -t * 0.12;
      particles.position.y = Math.sin(t * 0.8) * 0.08;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full select-none touch-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      } ${className}`}
      title="Drag to rotate 3D Headphones 360°"
    />
  );
}
