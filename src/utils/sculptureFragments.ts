export interface FragmentConfig {
  id: number;
  /** Unit normal pointing outward from stone center */
  normal: [number, number, number];
  /** Assembled shell radius around the obsidian core */
  assembledRadius: number;
  /** Shattered orbit radius when VFX reveal is active */
  explodedRadius: number;
  /** Vertical offset during shattered orbit */
  explodedYOffset: number;
  /** Base scale of this beveled crystal shard */
  scale: [number, number, number];
  /** Deterministic tumble speed during shatter */
  spinRate: [number, number, number];
  /** Cropped portrait UV tile [uMin, vMin, uMax, vMax] focused on the subject */
  uvRect: [number, number, number, number];
  /** Slight phase offset for organic floating shimmer */
  phase: number;
}

/**
 * Generates deterministic 3D crystal fragment coordinates around a sculptural shell,
 * mapping each fragment's front facet to a distinct subject-focused mosaic slice
 * of the 3:4 portrait so every rotating shard visibly displays part of the portrait.
 */
export function computeFragmentConfigs(count = 12): FragmentConfig[] {
  const configs: FragmentConfig[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  // Subject-focused UV window (avoids pure black outer margins so every shard shows rich detail)
  const cols = 4;
  const rows = Math.max(1, Math.ceil(count / cols));
  const uStart = 0.16;
  const uEnd = 0.84;
  const vStart = 0.12;
  const vEnd = 0.86;
  const tileW = (uEnd - uStart) / cols;
  const tileH = (vEnd - vStart) / rows;

  for (let i = 0; i < count; i++) {
    // Fibonacci sphere distribution slightly compressed vertically for balanced coverage
    const y = 1 - ((i + 0.5) / count) * 2;
    const radial = Math.sqrt(Math.max(0.05, 1 - y * y));
    const theta = goldenAngle * i + 0.35;
    const nx = Math.cos(theta) * radial;
    const ny = y * 0.92;
    const nz = Math.sin(theta) * radial;
    const len = Math.hypot(nx, ny, nz) || 1;
    const ux = nx / len;
    const uy = ny / len;
    const uz = nz / len;

    const col = i % cols;
    const row = Math.floor(i / cols);
    // Overlap tile slightly (+0.04) so every shard shows a clear portrait slice
    const uMin = Math.max(0, uStart + col * tileW - 0.02);
    const uMax = Math.min(1, uMin + tileW + 0.04);
    const vMin = Math.max(0, vStart + (rows - 1 - row) * tileH - 0.02);
    const vMax = Math.min(1, vMin + tileH + 0.04);

    // Push shattered fragments into a clean perimeter ring framing the revealed center portrait
    const sideSign = ux >= 0 ? 1 : -1;
    const ringRadius = 2.35 + (i % 3) * 0.24;

    configs.push({
      id: i,
      normal: [ux, uy, uz],
      assembledRadius: 1.34 + (i % 2) * 0.08,
      explodedRadius: ringRadius,
      explodedYOffset: uy * 1.45 + (i % 2 === 0 ? 0.12 : -0.12) * sideSign * 0.2,
      scale: [
        0.54 + (i % 3) * 0.07,
        0.62 + ((i + 1) % 3) * 0.07,
        0.14 + (i % 2) * 0.04,
      ],
      spinRate: [
        (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 4) * 0.14),
        (i % 3 === 0 ? -1 : 1) * (0.52 + (i % 3) * 0.18),
        (i % 2 === 0 ? -1 : 1) * (0.3 + (i % 5) * 0.09),
      ],
      uvRect: [uMin, vMin, uMax, vMax],
      phase: i * 0.73,
    });
  }

  return configs;
}

/**
 * Frame-rate independent exponential damping step for shatter/reassemble VFX transitions.
 */
export function dampVfxValue(
  current: number,
  target: number,
  lambda: number,
  dt: number
): number {
  const safeDt = Math.max(0, Math.min(dt, 0.25));
  const factor = 1 - Math.exp(-lambda * safeDt);
  const next = current + (target - current) * factor;
  return Math.abs(target - next) < 0.0005 ? target : next;
}
