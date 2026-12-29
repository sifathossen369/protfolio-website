import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { DEFAULT_PORTRAIT_IMAGE } from '../data/portfolioData';
import {
  computeFragmentConfigs,
  dampVfxValue,
} from '../utils/sculptureFragments';

export type SculptureMode = 'obsidian' | 'wireframe' | 'brass';

interface ObsidianSculptureProps {
  className?: string;
  mode?: SculptureMode;
  paused?: boolean;
  photoUrl?: string;
  revealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
}

const FRAGMENT_COUNT = 12;

// Pre-allocated scratch helpers for zero-GC animation & raycasting
const _dummy = new THREE.Object3D();
const _targetLightPos = new THREE.Vector3();
const _mouseNdc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _upVec = new THREE.Vector3(0, 1, 0);
const _lookTarget = new THREE.Vector3();

function detectWebGLSupport(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      return { supported: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

function createObsidianMicroTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#787878';
    ctx.fillRect(0, 0, size, size);

    let seed = 1337;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 420; i++) {
      const y = nextRand() * size;
      const w = 30 + nextRand() * 140;
      const x = nextRand() * size;
      const v = Math.floor(85 + nextRand() * 90);
      ctx.fillStyle = `rgba(${v},${v},${v},0.18)`;
      ctx.fillRect(x, y, w, 1.2);
    }

    for (let i = 0; i < 900; i++) {
      const x = nextRand() * size;
      const y = nextRand() * size;
      const r = 0.6 + nextRand() * 1.8;
      const v = Math.floor(40 + nextRand() * 160);
      ctx.fillStyle = `rgba(${v},${v},${v},0.14)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

function createGroundHaloTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      8,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(214, 158, 82, 0.28)');
    grad.addColorStop(0.45, 'rgba(20, 20, 26, 0.28)');
    grad.addColorStop(1, 'rgba(7, 7, 9, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSculptedCoreGeometry(): THREE.BufferGeometry {
  const geo = new THREE.OctahedronGeometry(0.94, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const wave =
      1 +
      0.08 * Math.sin(y * 3.1 + x * 2.2) +
      0.06 * Math.cos(z * 2.7 - y * 1.9);
    pos.setXYZ(i, x * wave * 0.94, y * wave * 1.06, z * wave * 0.94);
  }
  geo.computeVertexNormals();
  return geo;
}

function createBeveledFinGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.82);
  shape.lineTo(0.22, -0.58);
  shape.lineTo(0.14, 0.72);
  shape.lineTo(0, 0.96);
  shape.lineTo(-0.08, 0.62);
  shape.lineTo(-0.14, -0.62);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

/**
 * Chiseled asymmetrical crystal polygon outline shared by each fragment's obsidian body,
 * UV-mapped portrait facet, and molten-brass perimeter border.
 */
function getShardPolygonPoints(variant: number): Array<[number, number]> {
  const jitter = (variant % 3) * 0.06;
  return [
    [0.0, 0.62 + jitter],
    [0.48 - jitter * 0.5, 0.26],
    [0.44, -0.34],
    [0.04, -0.64],
    [-0.46, -0.28 + jitter * 0.4],
    [-0.49 + jitter * 0.4, 0.3],
  ];
}

function createFragmentBodyGeometry(points: Array<[number, number]>): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  points.forEach(([x, y], idx) => {
    if (idx === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.028,
    bevelSegments: 1,
  });
  geo.center();
  return geo;
}

/**
 * Builds a flat polygonal front face whose UV coordinates sample the exact assigned
 * portrait mosaic crop [uMin, vMin, uMax, vMax] so every stone fragment displays a
 * crisp, undistorted piece of the portrait.
 */
function createFragmentPortraitFaceGeometry(
  points: Array<[number, number]>,
  uvRect: [number, number, number, number]
): THREE.BufferGeometry {
  const [uMin, vMin, uMax, vMax] = uvRect;
  const cx = 0;
  const cy = 0;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];

  const mapPointToUv = (x: number, y: number): [number, number] => {
    const nx = THREE.MathUtils.clamp((x + 0.54) / 1.08, 0, 1);
    const ny = THREE.MathUtils.clamp((y + 0.68) / 1.36, 0, 1);
    return [uMin + nx * (uMax - uMin), vMin + ny * (vMax - vMin)];
  };

  const [cu, cv] = mapPointToUv(cx, cy);
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    const [u1, v1] = mapPointToUv(x1, y1);
    const [u2, v2] = mapPointToUv(x2, y2);

    // Counter-clockwise triangle fan facing +Z
    positions.push(cx, cy, 0, x2, y2, 0, x1, y1, 0);
    normals.push(0, 0, 1, 0, 0, 1, 0, 0, 1);
    uvs.push(cu, cv, u2, v2, u1, v1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

function createFragmentBorderGeometry(points: Array<[number, number]>): THREE.BufferGeometry {
  const verts = points.map(([x, y]) => new THREE.Vector3(x * 1.01, y * 1.01, 0));
  return new THREE.BufferGeometry().setFromPoints(verts);
}

/**
 * Builds a crisp architectural double-bracket brass frame for the revealed studio portrait.
 */
function createPortraitFrameGeometry(width: number, height: number): THREE.BufferGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const pad = 0.08;
  const tick = 0.24;
  const pts: number[] = [];

  const addSeg = (x1: number, y1: number, x2: number, y2: number) => {
    pts.push(x1, y1, 0.02, x2, y2, 0.02);
  };

  // Inner continuous hairline border
  addSeg(-hw, -hh, hw, -hh);
  addSeg(hw, -hh, hw, hh);
  addSeg(hw, hh, -hw, hh);
  addSeg(-hw, hh, -hw, -hh);

  // Outer precision corner L-brackets
  const ow = hw + pad;
  const oh = hh + pad;
  // Top-left
  addSeg(-ow, oh, -ow + tick, oh);
  addSeg(-ow, oh, -ow, oh - tick);
  // Top-right
  addSeg(ow, oh, ow - tick, oh);
  addSeg(ow, oh, ow, oh - tick);
  // Bottom-left
  addSeg(-ow, -oh, -ow + tick, -oh);
  addSeg(-ow, -oh, -ow, -oh + tick);
  // Bottom-right
  addSeg(ow, -oh, ow - tick, -oh);
  addSeg(ow, -oh, ow, -oh + tick);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

export function ObsidianSculpture({
  className = '',
  mode = 'obsidian',
  paused = false,
  photoUrl = DEFAULT_PORTRAIT_IMAGE,
  revealed = false,
  onRevealedChange,
}: ObsidianSculptureProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);
  const [renderMode, setRenderMode] = useState<'initializing' | 'webgl' | 'fallback'>(
    'initializing'
  );
  const [isHoveringShard, setIsHoveringShard] = useState(false);

  const modeRef = useRef<SculptureMode>(mode);
  const pausedRef = useRef<boolean>(paused);
  const revealedRef = useRef<boolean>(revealed);
  const onRevealedChangeRef = useRef(onRevealedChange);
  const triggerRenderRef = useRef<(() => void) | null>(null);
  const triggerShockwaveRef = useRef<(() => void) | null>(null);
  const loadPortraitTextureRef = useRef<((url: string) => void) | null>(null);

  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const dragVelocityRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const pointerDownPosRef = useRef({ x: 0, y: 0 });
  const lastPointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    onRevealedChangeRef.current = onRevealedChange;
  }, [onRevealedChange]);

  useEffect(() => {
    modeRef.current = mode;
    pausedRef.current = paused;
    triggerRenderRef.current?.();
  }, [mode, paused]);

  useEffect(() => {
    if (revealedRef.current !== revealed) {
      revealedRef.current = revealed;
      triggerShockwaveRef.current?.();
      triggerRenderRef.current?.();
    }
  }, [revealed]);

  useEffect(() => {
    loadPortraitTextureRef.current?.(photoUrl);
  }, [photoUrl]);

  useEffect(() => {
    const container = containerRef.current;
    const mountEl = canvasMountRef.current;
    if (!container || !mountEl) return;

    const { supported, isSoftwareGl } = detectWebGLSupport();
    if (!supported) {
      setFallbackActive(true);
      setRenderMode('fallback');
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackActive(true);
      setRenderMode('fallback');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const initialWidth = Math.max(container.clientWidth, 320);
    const initialHeight = Math.max(container.clientHeight, 320);
    renderer.setSize(initialWidth, initialHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');

    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    // Scene & aspect-aware camera
    const scene = new THREE.Scene();
    const initialAspect = initialWidth / initialHeight;
    const computeCameraZ = (aspect: number) =>
      THREE.MathUtils.clamp(aspect < 1.05 ? 8.5 / Math.max(aspect, 0.72) : 8.2, 8.1, 10.8);

    const camera = new THREE.PerspectiveCamera(35, initialAspect, 0.1, 100);
    let baseCameraZ = computeCameraZ(initialAspect);
    camera.position.set(0, 0.18, baseCameraZ);

    // Studio PBR environment reflections via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // Balanced 3-point warm/cool gallery lighting
    const hemiLight = new THREE.HemisphereLight(0xaec6e2, 0x18130e, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.55);
    keyLight.position.set(4.5, 5.5, 4.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 18;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const coolRimLight = new THREE.DirectionalLight(0x93b2d9, 1.35);
    coolRimLight.position.set(-5.2, -1.8, -4.0);
    scene.add(coolRimLight);

    // Mouse-responsive + VFX-flashing molten-brass studio accent light
    const brassPointerLight = new THREE.PointLight(0xd69e52, 9.5, 18, 1.65);
    brassPointerLight.position.set(2.2, 1.2, 3.2);
    scene.add(brassPointerLight);

    // Disposable resource tracking
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const microTex = createObsidianMicroTexture();
    microTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    textures.push(microTex);

    const haloTex = createGroundHaloTexture();
    textures.push(haloTex);

    // Core PBR materials
    const obsidianCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x101116,
      metalness: 0.78,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      bumpMap: microTex,
      bumpScale: 0.028,
      roughnessMap: microTex,
      envMapIntensity: 1.45,
      flatShading: true,
    });
    materials.push(obsidianCoreMat);

    const matteBasaltMat = new THREE.MeshStandardMaterial({
      color: 0x1b1c22,
      metalness: 0.32,
      roughness: 0.68,
      bumpMap: microTex,
      bumpScale: 0.035,
      envMapIntensity: 0.9,
    });
    materials.push(matteBasaltMat);

    const brushedBrassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd69e52,
      metalness: 0.96,
      roughness: 0.19,
      anisotropy: 0.75,
      clearcoat: 0.4,
      emissive: 0x3b2308,
      emissiveIntensity: 0.35,
      envMapIntensity: 1.6,
    });
    materials.push(brushedBrassMat);

    const gunmetalRingMat = new THREE.MeshPhysicalMaterial({
      color: 0x454954,
      metalness: 0.9,
      roughness: 0.44,
      anisotropy: 0.6,
      envMapIntensity: 1.25,
    });
    materials.push(gunmetalRingMat);

    const wireMat = new THREE.LineBasicMaterial({
      color: 0xd69e52,
      transparent: true,
      opacity: 0.44,
    });
    materials.push(wireMat);

    // Shared portrait material for all 12 crystal fragments (crisp UV-sliced mosaic facets)
    const fragmentPortraitMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.48,
      metalness: 0.14,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.2,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    materials.push(fragmentPortraitMat);

    // Centerpiece VFX Revealed Studio Portrait Material (true sRGB clarity)
    const revealPortraitMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      side: THREE.FrontSide,
      toneMapped: false,
    });
    materials.push(revealPortraitMat);

    const revealFrameMat = new THREE.LineBasicMaterial({
      color: 0xd69e52,
      transparent: true,
      opacity: 0,
    });
    materials.push(revealFrameMat);

    const revealBackMat = new THREE.MeshPhysicalMaterial({
      color: 0x09090c,
      metalness: 0.7,
      roughness: 0.3,
      transparent: true,
      opacity: 0,
    });
    materials.push(revealBackMat);

    const scanBarMat = new THREE.MeshBasicMaterial({
      color: 0xf4d29a,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    materials.push(scanBarMat);

    // Dual golden shockwave ring VFX materials
    const shockwaveMat1 = new THREE.MeshBasicMaterial({
      color: 0xe8b464,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const shockwaveMat2 = new THREE.MeshBasicMaterial({
      color: 0xfff0d4,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    materials.push(shockwaveMat1, shockwaveMat2);

    // Root architectural sculpture group
    const sculptureRoot = new THREE.Group();
    scene.add(sculptureRoot);

    const clickableTargets: THREE.Object3D[] = [];

    // 1. Sculpted volcanic obsidian monolith core
    const coreGeo = createSculptedCoreGeometry();
    geometries.push(coreGeo);
    const coreMesh = new THREE.Mesh(coreGeo, obsidianCoreMat);
    coreMesh.castShadow = !isSoftwareGl;
    coreMesh.receiveShadow = !isSoftwareGl;
    coreMesh.userData = { interactiveKind: 'core' };
    sculptureRoot.add(coreMesh);
    clickableTargets.push(coreMesh);

    // 2. 12 Interactive Crystalline Portrait Fragments orbiting/hugging the obsidian stone
    const fragmentConfigs = computeFragmentConfigs(FRAGMENT_COUNT);
    const fragmentsGroup = new THREE.Group();
    sculptureRoot.add(fragmentsGroup);

    interface FragmentRuntime {
      group: THREE.Group;
      borderMat: THREE.LineBasicMaterial;
      config: (typeof fragmentConfigs)[number];
      baseQuat: THREE.Quaternion;
      hoverAmount: number;
    }

    const fragmentRuntimes: FragmentRuntime[] = [];

    for (let i = 0; i < fragmentConfigs.length; i++) {
      const cfg = fragmentConfigs[i];
      const poly = getShardPolygonPoints(i);
      const fragGroup = new THREE.Group();

      const bodyGeo = createFragmentBodyGeometry(poly);
      geometries.push(bodyGeo);
      const bodyMesh = new THREE.Mesh(
        bodyGeo,
        i % 2 === 0 ? obsidianCoreMat : matteBasaltMat
      );
      bodyMesh.castShadow = !isSoftwareGl;
      bodyMesh.userData = { interactiveKind: 'fragment', fragmentId: cfg.id };
      fragGroup.add(bodyMesh);

      // Front UV-mapped portrait facet embedded cleanly on the crystal front
      const faceGeo = createFragmentPortraitFaceGeometry(poly, cfg.uvRect);
      geometries.push(faceGeo);
      const faceMesh = new THREE.Mesh(faceGeo, fragmentPortraitMat);
      faceMesh.position.z = 0.095;
      faceMesh.userData = { interactiveKind: 'fragment', fragmentId: cfg.id };
      fragGroup.add(faceMesh);
      clickableTargets.push(faceMesh, bodyMesh);

      // Individual hairline molten-brass perimeter border (highlights on hover)
      const borderGeo = createFragmentBorderGeometry(poly);
      geometries.push(borderGeo);
      const borderMat = new THREE.LineBasicMaterial({
        color: 0xd69e52,
        transparent: true,
        opacity: 0.72,
      });
      materials.push(borderMat);
      const borderLoop = new THREE.LineLoop(borderGeo, borderMat);
      borderLoop.position.z = 0.098;
      fragGroup.add(borderLoop);

      // Initial assembled orientation facing radially outward
      const nx = cfg.normal[0];
      const ny = cfg.normal[1];
      const nz = cfg.normal[2];
      fragGroup.position.set(
        nx * cfg.assembledRadius,
        ny * cfg.assembledRadius,
        nz * cfg.assembledRadius
      );
      _lookTarget.set(nx * 4, ny * 4, nz * 4);
      fragGroup.up.copy(_upVec);
      fragGroup.lookAt(_lookTarget);
      const baseQuat = fragGroup.quaternion.clone();

      fragGroup.scale.set(cfg.scale[0], cfg.scale[1], 1);
      fragmentsGroup.add(fragGroup);

      fragmentRuntimes.push({
        group: fragGroup,
        borderMat,
        config: cfg,
        baseQuat,
        hoverAmount: 0,
      });
    }

    // 3. Molten-brass geometric edge lattice
    const latticeBaseGeo = new THREE.IcosahedronGeometry(1.56, 0);
    const latticeEdgesGeo = new THREE.EdgesGeometry(latticeBaseGeo);
    latticeBaseGeo.dispose();
    geometries.push(latticeEdgesGeo);
    const latticeLines = new THREE.LineSegments(latticeEdgesGeo, wireMat);
    sculptureRoot.add(latticeLines);

    // 4. Six beveled architectural basalt monolith fins
    const finsGroup = new THREE.Group();
    const finGeo = createBeveledFinGeometry();
    geometries.push(finGeo);
    const finCount = 6;
    for (let i = 0; i < finCount; i++) {
      const angle = (i / finCount) * Math.PI * 2;
      const fin = new THREE.Mesh(finGeo, i % 2 === 0 ? matteBasaltMat : obsidianCoreMat);
      const radius = 1.72;
      fin.position.set(
        Math.cos(angle) * radius,
        i % 2 === 0 ? 0.18 : -0.18,
        Math.sin(angle) * radius
      );
      fin.rotation.y = -angle + Math.PI / 2;
      fin.rotation.z = i % 2 === 0 ? 0.28 : -0.28;
      fin.scale.setScalar(i % 2 === 0 ? 0.88 : 0.74);
      fin.castShadow = !isSoftwareGl;
      finsGroup.add(fin);
    }
    sculptureRoot.add(finsGroup);

    // 5. Outer precision gunmetal gyroscopic ring + 4 brass anchor cleats
    const outerRingGroup = new THREE.Group();
    const outerRingGeo = new THREE.TorusGeometry(2.18, 0.026, 16, 88);
    geometries.push(outerRingGeo);
    const outerRingMesh = new THREE.Mesh(outerRingGeo, gunmetalRingMat);
    outerRingGroup.add(outerRingMesh);

    const cleatGeo = new THREE.BoxGeometry(0.11, 0.055, 0.09);
    geometries.push(cleatGeo);
    for (let i = 0; i < 4; i++) {
      const theta = (i * Math.PI) / 2;
      const cleat = new THREE.Mesh(cleatGeo, brushedBrassMat);
      cleat.position.set(Math.cos(theta) * 2.18, Math.sin(theta) * 2.18, 0);
      cleat.rotation.z = theta;
      outerRingGroup.add(cleat);
    }
    outerRingGroup.rotation.set(0.68, 0.25, 0.12);
    sculptureRoot.add(outerRingGroup);

    // 6. Inner brushed molten-brass precision ring
    const innerRingGroup = new THREE.Group();
    const innerRingGeo = new THREE.TorusGeometry(1.82, 0.018, 14, 80);
    geometries.push(innerRingGeo);
    const innerRingMesh = new THREE.Mesh(innerRingGeo, brushedBrassMat);
    innerRingGroup.add(innerRingMesh);
    innerRingGroup.rotation.set(-0.82, 0.54, 0.35);
    sculptureRoot.add(innerRingGroup);

    // 7. Instanced orbital micro-shards / golden VFX embers (60 particles)
    const shardCount = 60;
    const shardGeo = new THREE.OctahedronGeometry(0.038, 0);
    geometries.push(shardGeo);
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.9,
      roughness: 0.22,
      emissive: 0x4b2e0a,
      emissiveIntensity: 0.45,
      envMapIntensity: 1.45,
    });
    materials.push(shardMat);
    const shardInstances = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
    shardInstances.frustumCulled = false;

    const shardOrbits: Array<{
      radius: number;
      angle: number;
      speed: number;
      yAmp: number;
      phase: number;
      scale: number;
    }> = [];
    const brassColor = new THREE.Color(0xd69e52);
    const graphiteColor = new THREE.Color(0x6e7382);
    const alabasterColor = new THREE.Color(0xf2e6d0);

    for (let i = 0; i < shardCount; i++) {
      const t = i / shardCount;
      shardOrbits.push({
        radius: 2.34 + (i % 7) * 0.15,
        angle: t * Math.PI * 2,
        speed: (0.09 + (i % 5) * 0.028) * (i % 2 === 0 ? 1 : -1),
        yAmp: 0.48 + (i % 6) * 0.2,
        phase: i * 1.17,
        scale: 0.85 + ((i * 19) % 30) * 0.01,
      });
      shardInstances.setColorAt(
        i,
        i % 3 === 0 ? brassColor : i % 3 === 1 ? alabasterColor : graphiteColor
      );
    }
    if (shardInstances.instanceColor) {
      shardInstances.instanceColor.needsUpdate = true;
    }
    sculptureRoot.add(shardInstances);

    // 8. Centerpiece VFX Revealed Studio Portrait Monolith (camera-aligned in world space)
    const portraitRevealGroup = new THREE.Group();
    portraitRevealGroup.visible = false;
    scene.add(portraitRevealGroup);

    const portraitW = 2.32;
    const portraitH = 3.08;
    const portraitBackGeo = new THREE.PlaneGeometry(portraitW + 0.06, portraitH + 0.06);
    geometries.push(portraitBackGeo);
    const portraitBackMesh = new THREE.Mesh(portraitBackGeo, revealBackMat);
    portraitBackMesh.position.z = -0.025;
    portraitRevealGroup.add(portraitBackMesh);

    const portraitPlaneGeo = new THREE.PlaneGeometry(portraitW, portraitH);
    geometries.push(portraitPlaneGeo);
    const portraitPlaneMesh = new THREE.Mesh(portraitPlaneGeo, revealPortraitMat);
    portraitPlaneMesh.userData = { interactiveKind: 'portrait' };
    portraitRevealGroup.add(portraitPlaneMesh);
    clickableTargets.push(portraitPlaneMesh);

    const portraitFrameGeo = createPortraitFrameGeometry(portraitW, portraitH);
    geometries.push(portraitFrameGeo);
    const portraitFrameLines = new THREE.LineSegments(portraitFrameGeo, revealFrameMat);
    portraitRevealGroup.add(portraitFrameLines);

    const scanBarGeo = new THREE.PlaneGeometry(portraitW, 0.14);
    geometries.push(scanBarGeo);
    const scanBarMesh = new THREE.Mesh(scanBarGeo, scanBarMat);
    scanBarMesh.position.z = 0.03;
    portraitRevealGroup.add(scanBarMesh);

    // 9. Dual expanding VFX shockwave rings centered on the sculpture
    const shockwaveGeo1 = new THREE.RingGeometry(0.92, 1.0, 64);
    const shockwaveGeo2 = new THREE.RingGeometry(0.96, 1.0, 64);
    geometries.push(shockwaveGeo1, shockwaveGeo2);
    const shockwaveRing1 = new THREE.Mesh(shockwaveGeo1, shockwaveMat1);
    const shockwaveRing2 = new THREE.Mesh(shockwaveGeo2, shockwaveMat2);
    shockwaveRing1.visible = false;
    shockwaveRing2.visible = false;
    scene.add(shockwaveRing1);
    scene.add(shockwaveRing2);

    // 10. Soft studio contact shadow / warm ambient ground halo
    const haloGeo = new THREE.CircleGeometry(2.55, 48);
    geometries.push(haloGeo);
    const haloMat = new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    materials.push(haloMat);
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.rotation.x = -Math.PI / 2;
    haloMesh.position.y = -2.36;
    scene.add(haloMesh);

    // Dynamic portrait texture loader (updates fragments + centerpiece without tearing down WebGL)
    const textureLoader = new THREE.TextureLoader();
    let activePortraitTex: THREE.Texture | null = null;
    let loadCounter = 0;

    const loadPortraitTexture = (url: string) => {
      const requestId = ++loadCounter;
      textureLoader.load(
        url,
        (tex) => {
          if (disposed || requestId !== loadCounter) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
          tex.needsUpdate = true;

          const prev = activePortraitTex;
          activePortraitTex = tex;

          fragmentPortraitMat.map = tex;
          fragmentPortraitMat.emissiveMap = tex;
          fragmentPortraitMat.needsUpdate = true;

          revealPortraitMat.map = tex;
          revealPortraitMat.needsUpdate = true;

          if (prev) prev.dispose();
          triggerRenderRef.current?.();
        },
        undefined,
        () => {
          // Graceful fallback if custom photo fails to load
        }
      );
    };

    loadPortraitTextureRef.current = loadPortraitTexture;
    loadPortraitTexture(photoUrl);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    setRenderMode('webgl');

    // Animation, VFX & software-WebGL pacing state
    let disposed = false;
    let isVisible = true;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTimestamp = performance.now();
    let elapsed = 0.6;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let userYaw = 0;
    let userPitch = 0;
    let shatterProgress = revealedRef.current ? 1 : 0;
    let shockwavePhase = 0; // 1 -> 0 countdown after click VFX burst
    let hoveredFragmentId: number | null = null;
    let lastHoverRaycast = 0;

    triggerShockwaveRef.current = () => {
      shockwavePhase = 1.0;
    };

    const applySculptureMode = () => {
      const currentMode = modeRef.current;
      if (currentMode === 'wireframe') {
        obsidianCoreMat.wireframe = true;
        obsidianCoreMat.color.setHex(0xd69e52);
        obsidianCoreMat.emissive.setHex(0x4b2f0b);
        obsidianCoreMat.emissiveIntensity = 0.45;
        matteBasaltMat.wireframe = true;
        matteBasaltMat.color.setHex(0x8e93a4);
        wireMat.opacity = 0.85;
      } else if (currentMode === 'brass') {
        obsidianCoreMat.wireframe = false;
        obsidianCoreMat.color.setHex(0xb8823c);
        obsidianCoreMat.emissive.setHex(0x3a2206);
        obsidianCoreMat.emissiveIntensity = 0.28;
        matteBasaltMat.wireframe = false;
        matteBasaltMat.color.setHex(0x2a241d);
        wireMat.opacity = 0.55;
      } else {
        obsidianCoreMat.wireframe = false;
        obsidianCoreMat.color.setHex(0x101116);
        obsidianCoreMat.emissive.setHex(0x000000);
        obsidianCoreMat.emissiveIntensity = 0;
        matteBasaltMat.wireframe = false;
        matteBasaltMat.color.setHex(0x1b1c22);
        wireMat.opacity = 0.44;
      }
    };

    const updateScene = (dt: number) => {
      applySculptureMode();
      if (!pausedRef.current) {
        elapsed += dt;
      }

      const targetShatter = revealedRef.current ? 1 : 0;
      if (prefersReducedMotion) {
        shatterProgress = targetShatter;
        shockwavePhase = 0;
      } else {
        shatterProgress = dampVfxValue(shatterProgress, targetShatter, 5.2, dt);
        if (shockwavePhase > 0) {
          shockwavePhase = Math.max(0, shockwavePhase - dt * 1.45);
        }
      }

      const easeShatter =
        shatterProgress * shatterProgress * (3 - 2 * shatterProgress);

      const dampFactor = 1 - Math.exp(-5.5 * dt);
      smoothPointerX += (pointerTargetRef.current.x - smoothPointerX) * dampFactor;
      smoothPointerY += (pointerTargetRef.current.y - smoothPointerY) * dampFactor;

      // Apply damped drag momentum
      userYaw += dragVelocityRef.current.x;
      userPitch = THREE.MathUtils.clamp(userPitch + dragVelocityRef.current.y, -0.65, 0.65);
      dragVelocityRef.current.x *= Math.exp(-4.5 * dt);
      dragVelocityRef.current.y *= Math.exp(-4.5 * dt);

      // Sculpture root rotates and recedes slightly into the background during reveal
      // so shattered shards, fins, and golden rings orbit BEHIND the portrait with zero occlusion
      const rotSpeed = THREE.MathUtils.lerp(0.24, 0.08, easeShatter);
      sculptureRoot.rotation.y = elapsed * rotSpeed + smoothPointerX * 0.36 + userYaw;
      sculptureRoot.rotation.x =
        Math.sin(elapsed * 0.35) * 0.07 + smoothPointerY * 0.22 + userPitch;
      sculptureRoot.position.y = Math.sin(elapsed * 0.72) * 0.07;
      sculptureRoot.position.z = THREE.MathUtils.lerp(0, -1.65, easeShatter);

      // Obsidian core compresses and tucks away as the portrait emerges from inside
      const coreScale = THREE.MathUtils.lerp(1.0, 0.05, easeShatter);
      coreMesh.visible = coreScale > 0.08;
      coreMesh.scale.setScalar(coreScale);
      coreMesh.rotation.y = -elapsed * 0.14;

      // Lattice & architectural fins expand outward into an open energy portal behind the portrait
      const portalExpand = THREE.MathUtils.lerp(1.0, 1.48, easeShatter);
      latticeLines.scale.setScalar(portalExpand);
      latticeLines.rotation.y = elapsed * 0.2;
      latticeLines.rotation.z = elapsed * 0.09;
      wireMat.opacity = THREE.MathUtils.lerp(
        modeRef.current === 'wireframe' ? 0.85 : 0.44,
        0.2,
        easeShatter
      );

      finsGroup.scale.setScalar(THREE.MathUtils.lerp(1.0, 1.52, easeShatter));
      finsGroup.rotation.y = elapsed * 0.12;

      outerRingGroup.scale.setScalar(THREE.MathUtils.lerp(1.0, 1.32, easeShatter));
      outerRingGroup.rotation.z = 0.12 + elapsed * 0.18;
      outerRingGroup.rotation.x = 0.68 + Math.sin(elapsed * 0.4) * 0.12;

      innerRingGroup.scale.setScalar(THREE.MathUtils.lerp(1.0, 1.42, easeShatter));
      innerRingGroup.rotation.y = 0.54 - elapsed * 0.28;
      innerRingGroup.rotation.x = -0.82 + Math.cos(elapsed * 0.5) * 0.14;

      // Animate all 12 portrait-infused stone fragments (assembled shell <-> shattered VFX halo)
      for (let i = 0; i < fragmentRuntimes.length; i++) {
        const frag = fragmentRuntimes[i];
        const cfg = frag.config;
        const isHovered = hoveredFragmentId === cfg.id;
        frag.hoverAmount = dampVfxValue(frag.hoverAmount, isHovered ? 1 : 0, 10, dt);

        const breathe = Math.sin(elapsed * 1.4 + cfg.phase) * 0.03;
        const hoverBoost = frag.hoverAmount * 0.18;

        const r =
          THREE.MathUtils.lerp(cfg.assembledRadius, cfg.explodedRadius, easeShatter) +
          breathe +
          hoverBoost;

        const [nx, ny, nz] = cfg.normal;
        const haloX = nx * r * THREE.MathUtils.lerp(1.0, 1.38, easeShatter);
        const haloY =
          THREE.MathUtils.lerp(ny * r, cfg.explodedYOffset * 1.15, easeShatter) +
          Math.sin(elapsed * 0.9 + cfg.phase) * 0.08 * easeShatter;
        const haloZ = nz * r * THREE.MathUtils.lerp(1.0, 0.55, easeShatter);

        frag.group.position.set(haloX, haloY, haloZ);

        frag.group.quaternion.copy(frag.baseQuat);
        if (easeShatter > 0.001) {
          frag.group.rotateX(cfg.spinRate[0] * elapsed * easeShatter * 0.7);
          frag.group.rotateY(cfg.spinRate[1] * elapsed * easeShatter * 0.7);
          frag.group.rotateZ(cfg.spinRate[2] * elapsed * easeShatter * 0.5);
        }

        const fragScaleMult =
          THREE.MathUtils.lerp(1.0, 0.74, easeShatter) * (1 + frag.hoverAmount * 0.1);
        frag.group.scale.set(
          cfg.scale[0] * fragScaleMult,
          cfg.scale[1] * fragScaleMult,
          1
        );

        frag.borderMat.opacity = THREE.MathUtils.clamp(
          0.74 + frag.hoverAmount * 0.26 + shockwavePhase * 0.26,
          0.6,
          1
        );
      }

      // Update instanced golden VFX embers & orbital micro-shards
      const emberBoost = 1 + shockwavePhase * 1.4;
      for (let i = 0; i < shardCount; i++) {
        const o = shardOrbits[i];
        const a = o.angle + elapsed * o.speed * (1 + easeShatter * 0.5);
        const rad = o.radius * THREE.MathUtils.lerp(1.0, 1.36, easeShatter) + shockwavePhase * 0.35;
        _dummy.position.set(
          Math.cos(a) * rad,
          Math.sin(elapsed * 0.55 + o.phase) * o.yAmp * (1 + easeShatter * 0.35),
          Math.sin(a) * rad
        );
        _dummy.rotation.set(a * 0.8, a * 1.1, o.phase);
        _dummy.scale.setScalar(o.scale * emberBoost);
        _dummy.updateMatrix();
        shardInstances.setMatrixAt(i, _dummy.matrix);
      }
      shardInstances.instanceMatrix.needsUpdate = true;

      // Centerpiece Revealed Studio Portrait emerges cleanly IN FRONT of all shattered geometry
      const revealAlpha = THREE.MathUtils.clamp((easeShatter - 0.1) / 0.9, 0, 1);
      portraitRevealGroup.visible = revealAlpha > 0.01;
      if (portraitRevealGroup.visible) {
        const revealScale = THREE.MathUtils.lerp(0.48, 0.78, revealAlpha);
        portraitRevealGroup.scale.setScalar(revealScale);
        portraitRevealGroup.position.set(
          smoothPointerX * 0.06,
          0.08 + Math.sin(elapsed * 1.1) * 0.04,
          2.15 * revealAlpha
        );
        portraitRevealGroup.rotation.y = smoothPointerX * 0.14;
        portraitRevealGroup.rotation.x = smoothPointerY * 0.08;

        revealPortraitMat.opacity = revealAlpha;
        revealBackMat.opacity = revealAlpha * 0.96;
        revealFrameMat.opacity = revealAlpha * 0.95;

        if (shockwavePhase > 0.02 && revealedRef.current) {
          scanBarMesh.visible = true;
          const scanT = 1 - shockwavePhase;
          scanBarMesh.position.y = THREE.MathUtils.lerp(
            portraitH * 0.48,
            -portraitH * 0.48,
            scanT
          );
          scanBarMat.opacity = Math.sin(scanT * Math.PI) * 0.55;
        } else {
          scanBarMesh.visible = false;
          scanBarMat.opacity = 0;
        }
      }

      // Dual expanding VFX shockwave rings on click
      if (shockwavePhase > 0.01) {
        const waveT = 1 - shockwavePhase;
        shockwaveRing1.visible = true;
        shockwaveRing2.visible = true;
        shockwaveRing1.scale.setScalar(0.65 + waveT * 3.1);
        shockwaveRing2.scale.setScalar(0.4 + waveT * 2.45);
        shockwaveRing1.rotation.set(0.18, smoothPointerX * 0.25, waveT * 0.8);
        shockwaveRing2.rotation.set(-0.24, -smoothPointerX * 0.25, -waveT * 1.1);
        shockwaveMat1.opacity = Math.pow(shockwavePhase, 1.4) * 0.85;
        shockwaveMat2.opacity = Math.pow(shockwavePhase, 1.7) * 0.65;
      } else {
        shockwaveRing1.visible = false;
        shockwaveRing2.visible = false;
      }

      // Mouse-responsive studio brass accent light + temporary VFX energy flash
      _targetLightPos.set(
        2.0 + smoothPointerX * 2.8,
        1.1 - smoothPointerY * 2.2,
        3.4
      );
      brassPointerLight.position.lerp(_targetLightPos, dampFactor);
      brassPointerLight.intensity = 9.5 + shockwavePhase * 18.0;

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, smoothPointerX * 0.36, dampFactor);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.18 - smoothPointerY * 0.26, dampFactor);
      camera.lookAt(0, 0.04, 0);
    };

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    };

    const requestSingleRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        updateScene(0.016);
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestSingleRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const tick = () => {
      if (disposed || !isVisible || document.hidden) return;
      const now = performance.now();
      const dt = Math.min((now - lastTimestamp) / 1000, 0.08);
      lastTimestamp = now;
      updateScene(dt);
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed) return;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      lastTimestamp = performance.now();
      if (prefersReducedMotion) {
        requestSingleRender();
      } else {
        tick();
      }
    };

    triggerRenderRef.current = requestSingleRender;

    // Initial render
    updateScene(0.016);
    renderer.render(scene, camera);
    if (!prefersReducedMotion) {
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    const updateNdcFromEvent = (event: PointerEvent): boolean => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const inBounds =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      _mouseNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      _mouseNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      return inBounds;
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      pointerTargetRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTargetRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);

      if (isDraggingRef.current) {
        const dx = event.clientX - lastPointerRef.current.x;
        const dy = event.clientY - lastPointerRef.current.y;
        dragVelocityRef.current.x = dx * 0.0045;
        dragVelocityRef.current.y = dy * 0.0035;
        lastPointerRef.current = { x: event.clientX, y: event.clientY };
      } else {
        // Throttled hover raycast on stone fragments for tactile highlight
        const now = performance.now();
        if (now - lastHoverRaycast >= 45) {
          lastHoverRaycast = now;
          const inside = updateNdcFromEvent(event);
          if (inside) {
            _raycaster.setFromCamera(_mouseNdc, camera);
            const hits = _raycaster.intersectObjects(clickableTargets, false);
            if (hits.length > 0) {
              const first = hits[0].object;
              const fragId =
                typeof first.userData.fragmentId === 'number'
                  ? first.userData.fragmentId
                  : null;
              hoveredFragmentId = fragId;
              setIsHoveringShard(true);
            } else {
              hoveredFragmentId = null;
              setIsHoveringShard(false);
            }
          } else {
            hoveredFragmentId = null;
            setIsHoveringShard(false);
          }
        }
      }

      if (prefersReducedMotion) {
        requestSingleRender();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      isDraggingRef.current = true;
      pointerDownPosRef.current = { x: event.clientX, y: event.clientY };
      lastPointerRef.current = { x: event.clientX, y: event.clientY };
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;

      // Distinguish intentional click (< 7px movement) from spin-drag gesture
      const moved = Math.hypot(
        event.clientX - pointerDownPosRef.current.x,
        event.clientY - pointerDownPosRef.current.y
      );
      if (moved < 7 && updateNdcFromEvent(event)) {
        _raycaster.setFromCamera(_mouseNdc, camera);
        const hits = _raycaster.intersectObjects(clickableTargets, false);
        if (hits.length > 0) {
          const next = !revealedRef.current;
          revealedRef.current = next;
          shockwavePhase = 1.0;
          onRevealedChangeRef.current?.(next);
          if (prefersReducedMotion) {
            requestSingleRender();
          }
        }
      }
    };

    const handleResize = () => {
      if (disposed) return;
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 280);
      const aspect = w / h;
      camera.aspect = aspect;
      baseCameraZ = computeCameraZ(aspect);
      camera.position.z = baseCameraZ;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      if (prefersReducedMotion) {
        requestSingleRender();
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && isVisible && !prefersReducedMotion) {
        startLoop();
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      setFallbackActive(true);
      setRenderMode('fallback');
    };

    const handleContextRestored = () => {
      setFallbackActive(false);
      setRenderMode('webgl');
      startLoop();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && !prefersReducedMotion) {
          startLoop();
        } else {
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      if (activePortraitTex) activePortraitTex.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envRT.dispose();
      renderer.dispose();
      mountEl.innerHTML = '';
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="obsidian-hero-canvas"
      data-render-mode={renderMode}
      data-sculpture-mode={mode}
      data-revealed={revealed ? 'true' : 'false'}
      data-fragment-count={FRAGMENT_COUNT}
      data-cursor={isHoveringShard ? (revealed ? 'REFORM' : 'SHATTER') : undefined}
      className={`relative h-full w-full select-none ${
        isHoveringShard ? 'cursor-pointer' : 'cursor-grab'
      } ${className}`}
    >
      {/* Isolated empty WebGL canvas mount node */}
      <div
        ref={canvasMountRef}
        className={`h-full w-full ${fallbackActive ? 'hidden' : 'block'}`}
      />

      {/* Graceful interactive fallback if WebGL is unavailable */}
      {fallbackActive && (
        <button
          type="button"
          onClick={() => onRevealedChange?.(!revealed)}
          aria-label={revealed ? 'Reassemble obsidian stone' : 'Reveal studio portrait'}
          className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#070709]"
        >
          <img
            src={photoUrl}
            alt="Studio portrait of MD SIFAT HOSSEN"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-top transition-transform duration-700"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/35" />
        </button>
      )}
    </div>
  );
}
