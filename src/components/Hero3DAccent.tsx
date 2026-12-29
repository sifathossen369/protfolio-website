import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Hero3DAccentProps {
  accentHex?: string;
  secondaryHex?: string;
}

/**
 * Lightweight, mouse-reactive Three.js 3D floating geometric centerpiece
 * tailored to the Warm Stone & Forest Olive organic editorial palette.
 */
export function Hero3DAccent({
  accentHex = '#445A32',
  secondaryHex = '#C4A46A',
}: Hero3DAccentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const accentRef = useRef(accentHex);
  const secondaryRef = useRef(secondaryHex);

  useEffect(() => {
    accentRef.current = accentHex;
    secondaryRef.current = secondaryHex;
  }, [accentHex, secondaryHex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      return;
    }

    const w = Math.max(container.clientWidth, 240);
    const h = Math.max(container.clientHeight, 240);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    // Balanced studio lighting for organic clay/sage-glass look
    scene.add(new THREE.HemisphereLight(0xfafaf7, 0x2e3e22, 1.35));
    const keyLight = new THREE.DirectionalLight(0xfffdf5, 2.1);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xc4a46a, 1.1);
    rimLight.position.set(-4, -2, -3);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Outer frosted wireframe lattice
    const icoGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const edgeGeo = new THREE.EdgesGeometry(icoGeo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(accentRef.current),
      transparent: true,
      opacity: 0.48,
    });
    const lattice = new THREE.LineSegments(edgeGeo, edgeMat);
    group.add(lattice);

    // Inner sculpted metallic core
    const coreGeo = new THREE.OctahedronGeometry(0.95, 2);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(accentRef.current),
      roughness: 0.32,
      metalness: 0.25,
      transmission: 0.22,
      thickness: 0.6,
      transparent: true,
      opacity: 0.85,
      flatShading: true,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // Two orbiting precision rings
    const ringGeo1 = new THREE.TorusGeometry(2.25, 0.025, 16, 80);
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: new THREE.Color(secondaryRef.current),
      metalness: 0.65,
      roughness: 0.28,
      transparent: true,
      opacity: 0.72,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.set(Math.PI / 3.2, 0.35, 0);
    group.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.55, 0.014, 12, 80);
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentRef.current),
      metalness: 0.4,
      roughness: 0.45,
      transparent: true,
      opacity: 0.45,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.set(-Math.PI / 4, -0.5, 0.4);
    group.add(ring2);

    // Subtle floating orbital nodes
    const nodeCount = 24;
    const nodeGeo = new THREE.SphereGeometry(0.045, 12, 12);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(secondaryRef.current),
      roughness: 0.25,
      metalness: 0.5,
    });
    const inst = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const dummy = new THREE.Object3D();
    const seeds = Array.from({ length: nodeCount }, (_, i) => ({
      angle: (i / nodeCount) * Math.PI * 2,
      radius: 2.0 + (i % 4) * 0.28,
      yAmp: 0.6 + (i % 5) * 0.22,
      phase: i * 0.85,
      speed: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 3) * 0.04),
    }));
    group.add(inst);

    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let disposed = false;
    let visible = true;
    let rafId = 0;
    let elapsed = 0;
    let last = performance.now();

    const onMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };

    const onResize = () => {
      if (disposed) return;
      const nw = Math.max(container.clientWidth, 240);
      const nh = Math.max(container.clientHeight, 240);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    const renderFrame = (dt: number) => {
      if (!prefersReduced) elapsed += dt;
      const damp = 1 - Math.exp(-4.5 * dt);
      smoothX += (pointerX - smoothX) * damp;
      smoothY += (pointerY - smoothY) * damp;

      // Sync live theme colors smoothly
      edgeMat.color.lerp(new THREE.Color(accentRef.current), 0.12);
      coreMat.color.lerp(new THREE.Color(accentRef.current), 0.12);
      ringMat1.color.lerp(new THREE.Color(secondaryRef.current), 0.12);
      ringMat2.color.lerp(new THREE.Color(accentRef.current), 0.12);
      nodeMat.color.lerp(new THREE.Color(secondaryRef.current), 0.12);

      group.rotation.y = elapsed * 0.22 + smoothX * 0.45;
      group.rotation.x = Math.sin(elapsed * 0.35) * 0.14 + smoothY * 0.28;
      core.rotation.y = -elapsed * 0.38;
      ring1.rotation.z = elapsed * 0.18;
      ring2.rotation.y = -elapsed * 0.24;

      for (let i = 0; i < nodeCount; i++) {
        const s = seeds[i];
        const a = s.angle + elapsed * s.speed;
        dummy.position.set(
          Math.cos(a) * s.radius,
          Math.sin(elapsed * 0.6 + s.phase) * s.yAmp,
          Math.sin(a) * s.radius
        );
        dummy.scale.setScalar(0.8 + Math.sin(elapsed * 1.4 + s.phase) * 0.25);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed || !visible || document.hidden) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.06);
      last = now;
      renderFrame(dt);
      rafId = requestAnimationFrame(tick);
    };

    renderFrame(0.016);
    if (!prefersReduced) {
      rafId = requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible && !prefersReduced) {
          cancelAnimationFrame(rafId);
          last = performance.now();
          rafId = requestAnimationFrame(tick);
        } else {
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      icoGeo.dispose();
      edgeGeo.dispose();
      coreGeo.dispose();
      ringGeo1.dispose();
      ringGeo2.dispose();
      nodeGeo.dispose();
      edgeMat.dispose();
      coreMat.dispose();
      ringMat1.dispose();
      ringMat2.dispose();
      nodeMat.dispose();
      renderer.dispose();
      container.innerHTML = '';
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none h-full w-full"
    />
  );
}
