import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface ProjectPreviewCanvasProps {
  projectId: string;
  compact?: boolean;
}

const CIVIC_STREAM_LOGS = [
  { tag: 'PARSER', text: 'Extracted 142 BoQ rows from tender_2026.pdf', tone: 'text-[var(--accent)]' },
  { tag: 'AGENT-1', text: 'Cross-checking PPA 2006 market rate table...', tone: 'text-[var(--muted)]' },
  { tag: 'FLAG', text: 'Server Rack Spec #14 inflated +38% vs median', tone: 'text-amber-400' },
  { tag: 'MCP', text: 'Signed JSON-RPC 2.0 compliance dossier ✓', tone: 'text-emerald-400' },
];

/**
 * Living, animated, theme-aware digital UI previews matching each real GitHub project.
 * Includes live SSE log streaming, pulsing 64-district heat grids, scanlines, and self-drawing SVG curves.
 */
export function ProjectPreviewCanvas({
  projectId,
  compact = false,
}: ProjectPreviewCanvasProps) {
  const [logIdx, setLogIdx] = useState(0);

  useEffect(() => {
    if (projectId !== 'civicaudit-ai') return;
    const id = window.setInterval(() => {
      setLogIdx((prev) => (prev + 1) % CIVIC_STREAM_LOGS.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [projectId]);

  if (projectId === 'civicaudit-ai') {
    const activeLog = CIVIC_STREAM_LOGS[logIdx];

    return (
      <div
        aria-hidden="true"
        className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[var(--bg)] p-4 sm:p-5 select-none"
      >
        <div className="linear-grid-mask pointer-events-none absolute inset-0 opacity-75" />

        {/* Subtle digital scanline beam */}
        <div
          className="animate-scanline pointer-events-none absolute inset-x-0 top-0 z-20 h-16"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, var(--accent-soft) 50%, transparent 100%)',
          }}
        />

        {/* Window Chrome */}
        <div className="relative z-10 flex items-center justify-between gap-2 rounded-t-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-400/75" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400/75" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400/75" />
            <span className="ml-2 truncate font-mono text-[10px] text-[var(--muted)]">
              civic-audit.vercel.app / tribunal
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[9px] font-medium text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            75 CI Tests
          </span>
        </div>

        {/* Multi-Agent Console Body */}
        <div className="relative z-10 flex flex-1 flex-col justify-between gap-3 rounded-b-xl border-x border-b border-[var(--border)] bg-[var(--surface)]/85 p-3.5 sm:p-4">
          {/* Tribunal Status Strip */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { step: '01', name: 'BoQ Parser', state: 'PDF · XLSX', active: logIdx === 0 },
              { step: '02', name: 'Rate Auditor', state: '3 Anomalies', warn: true, active: logIdx === 1 || logIdx === 2 },
              { step: '03', name: 'MCP Verifier', state: 'PPA 2006', active: logIdx === 3 },
            ].map((item) => (
              <motion.div
                key={item.step}
                animate={{
                  scale: item.active ? 1.03 : 1,
                }}
                transition={{ duration: 0.28 }}
                className={`rounded-lg border px-2.5 py-2 transition-colors ${
                  item.active
                    ? 'border-[var(--border-strong)] bg-[var(--accent-soft)]'
                    : item.warn
                    ? 'border-amber-400/35 bg-amber-500/10'
                    : 'border-[var(--border)] bg-[var(--bg)]/80'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[9px]">
                  <span className="text-[var(--subtle)]">{item.step}</span>
                  <span
                    className={
                      item.warn ? 'text-amber-400' : 'text-[var(--accent)]'
                    }
                  >
                    {item.state}
                  </span>
                </div>
                <p className="mt-1 truncate font-display text-[11px] font-semibold text-[var(--fg)]">
                  {item.name}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Animated BoQ Variance Bars */}
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/90 p-3">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-1.5 font-mono text-[9px] text-[var(--subtle)]">
              <span>LINE ITEM · BDT (৳)</span>
              <span>VARIANCE</span>
            </div>
            <div className="mt-2.5 space-y-2.5">
              {[
                { label: 'Server Rack Spec #14', pct: 92, delta: '+38%', risk: true },
                { label: 'Optical Fiber Core (24F)', pct: 46, delta: '+4%', risk: false },
                { label: 'UPS Redundant Kit', pct: 74, delta: '+21%', risk: true },
              ].map((row, idx) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="truncate text-[var(--fg)]">{row.label}</span>
                    <span
                      className={
                        row.risk ? 'font-semibold text-amber-400' : 'text-emerald-400'
                      }
                    >
                      {row.delta}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.8, delay: 0.12 * idx, ease: [0.16, 1, 0.3, 1] }}
                      style={{ width: `${row.pct}%`, transformOrigin: 'left' }}
                      className={`h-full rounded-full ${
                        row.risk ? 'bg-amber-400' : 'bg-[var(--accent)]'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Animated Terminal Log Ticker */}
          <div className="flex items-center gap-2 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-[10px]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)] animate-pulse" />
            <motion.div
              key={logIdx}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="flex min-w-0 items-center gap-2 truncate"
            >
              <span className={`shrink-0 font-semibold ${activeLog.tone}`}>
                [{activeLog.tag}]
              </span>
              <span className="truncate text-[var(--fg)]/90">{activeLog.text}</span>
            </motion.div>
          </div>

          {!compact && (
            <div className="flex items-center justify-between font-mono text-[9px] text-[var(--muted)]">
              <span>FastAPI · SSE Stream · PostgreSQL</span>
              <span className="text-[var(--accent)]">Team Zulfikar</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (projectId === 'dengue-forecasting-64') {
    const intensities = [
      1, 2, 1, 3, 2, 1, 2, 1,
      2, 3, 4, 2, 3, 2, 1, 2,
      1, 4, 5, 4, 2, 3, 2, 1,
      2, 3, 5, 5, 4, 2, 3, 2,
      1, 2, 4, 3, 3, 4, 2, 1,
      2, 3, 2, 4, 3, 2, 1, 1,
      1, 2, 3, 2, 1, 2, 3, 2,
      1, 1, 2, 1, 2, 1, 2, 1,
    ];
    const colorMap = [
      '',
      'bg-sky-500/25',
      'bg-sky-500/45',
      'bg-cyan-400/60',
      'bg-amber-400/75',
      'bg-rose-500/85',
    ];

    return (
      <div
        aria-hidden="true"
        className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[var(--bg)] p-4 sm:p-5 select-none"
      >
        <div className="linear-grid-mask pointer-events-none absolute inset-0 opacity-75" />

        <div className="relative z-10 flex items-center justify-between gap-2 rounded-t-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] font-medium text-[var(--fg)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)] animate-pulse" />
            Bangladesh · 64 Districts Forecast
          </span>
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[9px] font-semibold text-[var(--accent)]">
            −73.1% MAE
          </span>
        </div>

        <div className="relative z-10 grid flex-1 grid-cols-12 gap-3 rounded-b-xl border-x border-b border-[var(--border)] bg-[var(--surface)]/85 p-3.5 sm:p-4">
          {/* Animated 64-District Pulsing Choropleth Grid */}
          <div className="col-span-5 flex flex-col justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)]/85 p-3">
            <span className="font-mono text-[9px] text-[var(--subtle)]">
              64-DISTRICT RISK GRID
            </span>
            <div className="my-2 grid grid-cols-8 gap-1">
              {intensities.map((level, idx) => (
                <div
                  key={idx}
                  className={`aspect-square rounded-[2px] ${colorMap[level]} ${
                    level >= 4 ? 'animate-tile-pulse' : ''
                  }`}
                  style={{
                    animationDelay: `${(idx % 9) * 0.25}s`,
                  }}
                />
              ))}
            </div>
            <div className="flex items-center justify-between font-mono text-[8px] text-[var(--muted)]">
              <span>Low</span>
              <span className="text-[var(--accent)]">63/64 Won</span>
              <span>High</span>
            </div>
          </div>

          {/* Right: Self-Drawing SVG Forecast Curve + Animated TreeSHAP Bars */}
          <div className="col-span-7 flex flex-col justify-between gap-2.5">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/85 p-3">
              <div className="flex items-center justify-between font-mono text-[9px]">
                <span className="text-[var(--subtle)]">50/50 BLEND FORECAST</span>
                <span className="font-semibold text-[var(--accent)]">MAE 8.61</span>
              </div>
              <svg
                viewBox="0 0 220 62"
                className="mt-2 h-14 w-full overflow-visible"
                fill="none"
              >
                <motion.path
                  d="M0 48 L30 42 L60 44 L90 31 L120 23 L150 28 L180 15 L220 10"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1] }}
                  className="text-[var(--accent)]"
                />
                <motion.path
                  d="M0 54 L30 51 L60 49 L90 46 L120 42 L150 40 L180 37 L220 35"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 1.2, delay: 0.2 }}
                  className="text-[var(--subtle)]"
                />
              </svg>
            </div>

            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/85 p-3 space-y-2">
              <span className="block font-mono text-[9px] text-[var(--subtle)]">
                TOP TREESHAP DRIVERS
              </span>
              {[
                { name: 'Persistence Lag', w: 88 },
                { name: 'Rainfall (14d)', w: 66 },
                { name: 'Temp & Humidity', w: 48 },
              ].map((d, i) => (
                <div key={d.name} className="flex items-center gap-2 font-mono text-[9px]">
                  <span className="w-24 shrink-0 truncate text-[var(--muted)]">
                    {d.name}
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--border)]">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.85, delay: 0.15 * i, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-[var(--accent)]"
                      style={{ width: `${d.w}%`, transformOrigin: 'left' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // AgriLoan-Risk ML & Data Science Workbench
  const heatmap = [
    0.9, 0.65, 0.3, 0.72, 0.45,
    0.65, 0.95, 0.55, 0.4, 0.6,
    0.3, 0.55, 0.88, 0.62, 0.78,
    0.72, 0.4, 0.62, 0.92, 0.5,
    0.45, 0.6, 0.78, 0.5, 0.86,
  ];

  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[var(--bg)] p-4 sm:p-5 select-none"
    >
      <div className="linear-grid-mask pointer-events-none absolute inset-0 opacity-75" />

      <div className="relative z-10 flex items-center justify-between gap-2 rounded-t-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
        <span className="inline-flex items-center gap-2 font-mono text-[10px] font-medium text-[var(--fg)]">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          AgriLoan-Risk · ML Notebook Studio
        </span>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-400">
          30,660 Rows
        </span>
      </div>

      <div className="relative z-10 grid flex-1 grid-cols-12 gap-3 rounded-b-xl border-x border-b border-[var(--border)] bg-[var(--surface)]/85 p-3.5 sm:p-4">
        {/* Animated Correlation Matrix */}
        <div className="col-span-5 flex flex-col justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)]/85 p-3">
          <span className="font-mono text-[9px] text-[var(--subtle)]">
            CORRELATION MATRIX
          </span>
          <div className="my-2 grid grid-cols-5 gap-1">
            {heatmap.map((v, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.6 }}
                whileInView={{ opacity: Math.max(0.2, v * 0.92), scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: i * 0.025 }}
                className="aspect-square rounded-[3px] bg-[var(--accent)]"
              />
            ))}
          </div>
          <span className="font-mono text-[8px] text-[var(--muted)]">
            Climate × Soil × Credit
          </span>
        </div>

        {/* Right: Self-Drawing Model Comparison Curves */}
        <div className="col-span-7 flex flex-col justify-between gap-2.5">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/85 p-3">
            <div className="flex items-center justify-between font-mono text-[9px]">
              <span className="text-[var(--subtle)]">MODEL COMPARISON</span>
              <span className="text-emerald-400">3 ML Approaches</span>
            </div>
            <svg viewBox="0 0 200 66" className="mt-2 h-14 w-full" fill="none">
              <motion.path
                d="M0 60 Q40 16, 110 10 T200 6"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
                className="text-emerald-400"
              />
              <motion.path
                d="M0 60 Q60 28, 125 22 T200 14"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="text-[var(--accent)]"
              />
              <path
                d="M0 60 L200 8"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="3 3"
                className="text-[var(--subtle)]"
              />
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Climate', detail: 'Rain · Temp · Wind' },
              { label: 'Agri Risk', detail: 'Soil · Pest · Yield' },
            ].map((chip) => (
              <div
                key={chip.label}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/85 px-2.5 py-2"
              >
                <p className="font-display text-[11px] font-semibold text-[var(--fg)]">
                  {chip.label}
                </p>
                <p className="font-mono text-[9px] text-[var(--muted)]">
                  {chip.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
