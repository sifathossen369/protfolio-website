import { useEffect, useMemo, useState } from 'react';
import {
  STACK_CATEGORIES,
  TECH_NODES,
  type StackCategoryId,
  type TechNode,
} from '../data/portfolioData';
import { getHighlightedNodeIds } from '../utils/portfolioLogic';
import { ScrollRevealCopy, ScrollRevealHeading } from './ScrollRevealText';

interface ExpertiseSectionProps {
  externalFocusedNodeId?: string | null;
}

export function ExpertiseSection({
  externalFocusedNodeId = null,
}: ExpertiseSectionProps) {
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<StackCategoryId>('deep-learning-rag');
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);

  useEffect(() => {
    if (!externalFocusedNodeId) return;
    const target = TECH_NODES.find((n) => n.id === externalFocusedNodeId);
    if (target) {
      setSelectedCategoryId(target.categoryId);
      setFocusedNodeId(target.id);
    }
  }, [externalFocusedNodeId]);

  const selectedCategory =
    STACK_CATEGORIES.find((cat) => cat.id === selectedCategoryId) ??
    STACK_CATEGORIES[0];

  const focusedNode: TechNode | null = focusedNodeId
    ? TECH_NODES.find((node) => node.id === focusedNodeId) ?? null
    : null;

  const { primaryIds, connectedIds } = useMemo(
    () => getHighlightedNodeIds(TECH_NODES, selectedCategoryId, focusedNodeId),
    [selectedCategoryId, focusedNodeId]
  );

  // Deduplicated architectural connection edges
  const edges = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ from: TechNode; to: TechNode; key: string }> = [];
    const byId = new Map(TECH_NODES.map((n) => [n.id, n]));

    for (const node of TECH_NODES) {
      for (const targetId of node.connections) {
        const target = byId.get(targetId);
        if (!target) continue;
        const pairKey = [node.id, target.id].sort().join('--');
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);
        list.push({ from: node, to: target, key: pairKey });
      }
    }
    return list;
  }, []);

  const categoryNodes = useMemo(
    () => TECH_NODES.filter((n) => n.categoryId === selectedCategoryId),
    [selectedCategoryId]
  );

  const connectedPartnerNodes = useMemo(() => {
    if (!focusedNode) return [];
    const byId = new Map(TECH_NODES.map((n) => [n.id, n]));
    return focusedNode.connections
      .map((id) => byId.get(id))
      .filter((n): n is TechNode => Boolean(n));
  }, [focusedNode]);

  const handleSelectCategory = (id: StackCategoryId) => {
    setSelectedCategoryId(id);
    setFocusedNodeId(null);
  };

  const handleSelectNode = (node: TechNode) => {
    if (focusedNodeId === node.id) {
      setFocusedNodeId(null);
    } else {
      setSelectedCategoryId(node.categoryId);
      setFocusedNodeId(node.id);
    }
  };

  return (
    <section
      id="expertise"
      aria-labelledby="expertise-heading"
      className="relative scroll-mt-16 border-t border-[#F4F0E8]/[0.08] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <p className="font-mono text-xs tracking-[0.14em] text-[#D69E52]">
              03 · TECHNICAL STACK CONSTELLATION
            </p>
            <ScrollRevealHeading
              id="expertise-heading"
              text="Systems & Stack Graph"
              className="font-display text-[clamp(2rem,4.4vw,3.8rem)] font-bold leading-[1.03] tracking-[-0.03em] text-[#F4F0E8]"
            />
          </div>
          <ScrollRevealCopy>
            <p className="max-w-xl text-sm leading-relaxed text-[#A29D95]">
              Select any domain or technology node to trace how data pipelines,
              ML models, RAG retrieval, and LangGraph orchestration connect.
            </p>
          </ScrollRevealCopy>
        </div>

        {/* 7-Category Interactive Domain Bar */}
        <div
          role="tablist"
          aria-label="Technology stack categories"
          className="mt-10 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7"
        >
          {STACK_CATEGORIES.map((category) => {
            const isSelected = selectedCategoryId === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectCategory(category.id)}
                className={`flex flex-col justify-between gap-2.5 rounded-xl border px-3.5 py-3.5 text-left transition-colors ${
                  isSelected
                    ? 'border-[#D69E52]/60 bg-[#D69E52]/10 text-[#F4F0E8]'
                    : 'border-[#F4F0E8]/[0.08] bg-[#0B0B0F] text-[#A29D95] hover:border-[#F4F0E8]/20 hover:text-[#F4F0E8]'
                }`}
              >
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    isSelected ? 'text-[#D69E52]' : 'text-[#6E6A64]'
                  }`}
                >
                  {category.index}
                </span>
                <span className="text-xs font-semibold leading-snug">
                  {category.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Interactive Constellation + Inspector */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Interactive Spatial Constellation Map */}
          <div className="bento-card relative flex flex-col overflow-hidden rounded-2xl lg:col-span-7">
            <div
              aria-hidden="true"
              className="linear-grid-mask pointer-events-none absolute inset-0 opacity-60"
            />

            <div className="relative min-h-[380px] flex-1 w-full sm:min-h-[460px]">
              {/* Connection filaments SVG */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                {edges.map(({ from, to, key }) => {
                  const isActiveEdge =
                    (primaryIds.has(from.id) &&
                      (primaryIds.has(to.id) || connectedIds.has(to.id))) ||
                    (primaryIds.has(to.id) &&
                      (primaryIds.has(from.id) || connectedIds.has(from.id)));

                  return (
                    <line
                      key={key}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={isActiveEdge ? 'var(--accent)' : 'var(--border)'}
                      strokeWidth={isActiveEdge ? 0.36 : 0.16}
                      strokeOpacity={isActiveEdge ? 0.9 : 0.45}
                    />
                  );
                })}
              </svg>

              {/* Accessible nodes positioned cleanly (right-side nodes flip label left so mobile never clips!) */}
              {TECH_NODES.map((node) => {
                const isPrimary = primaryIds.has(node.id);
                const isConnected = connectedIds.has(node.id);
                const isExactFocus = focusedNodeId === node.id;
                const alignLeft = node.x >= 70;
                const displayLabel = node.shortName || node.name;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => handleSelectNode(node)}
                    aria-pressed={isExactFocus}
                    aria-label={`${node.name} — ${node.role}`}
                    style={{
                      left: `${node.x}%`,
                      top: `${node.y}%`,
                    }}
                    className={`group absolute -translate-y-1/2 px-1.5 py-1 transition-all duration-200 focus-visible:z-30 ${
                      alignLeft ? '-translate-x-[82%]' : '-translate-x-[16%]'
                    } ${
                      isPrimary
                        ? 'z-20 opacity-100'
                        : isConnected
                        ? 'z-10 opacity-85'
                        : 'z-0 opacity-40 hover:opacity-85'
                    }`}
                  >
                    <span
                      className={`flex items-center gap-1.5 whitespace-nowrap ${
                        alignLeft ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`block shrink-0 rotate-45 border transition-all duration-200 ${
                          isExactFocus
                            ? 'h-3 w-3 border-[#F4F0E8] bg-[#D69E52]'
                            : isPrimary
                            ? 'h-2.5 w-2.5 border-[#D69E52] bg-[#D69E52]'
                            : isConnected
                            ? 'h-2 w-2 border-[#D69E52]/80 bg-[#0B0B0F]'
                            : 'h-1.5 w-1.5 border-[#6E6A64] bg-[#0B0B0F]'
                        }`}
                      />
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] sm:text-[11px] transition-colors ${
                          isExactFocus
                            ? 'bg-[#D69E52] font-semibold text-[#070709]'
                            : isPrimary
                            ? 'border border-[#D69E52]/40 bg-[#070709]/90 text-[#F4F0E8]'
                            : isConnected
                            ? 'bg-[#070709]/80 text-[#A29D95]'
                            : 'hidden text-[#6E6A64] sm:inline'
                        }`}
                      >
                        {displayLabel}
                      </span>
                    </span>
                  </button>
                );
              })}

              {/* Constellation Legend Footer */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-[#F4F0E8]/[0.07] bg-[#070709]/90 px-4 py-2.5 font-mono text-[11px] text-[#A29D95]">
                <span>
                  {focusedNode
                    ? `Inspecting: ${focusedNode.name}`
                    : `Layer: ${selectedCategory.title}`}
                </span>
                <span className="text-[#6E6A64]">
                  Click any node to isolate links
                </span>
              </div>
            </div>

            {/* Mobile Quick-Access Node Selector Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto border-t border-[#F4F0E8]/[0.07] bg-[#070709] px-4 py-2.5 sm:hidden">
              {TECH_NODES.map((node) => {
                const active = focusedNodeId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => handleSelectNode(node)}
                    className={`shrink-0 rounded-md border px-2 py-1 font-mono text-[10px] ${
                      active
                        ? 'border-[#D69E52] bg-[#D69E52] text-[#070709]'
                        : 'border-[#F4F0E8]/10 text-[#A29D95]'
                    }`}
                  >
                    {node.shortName || node.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Architectural Detail Panel */}
          <div className="bento-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-5">
            {focusedNode ? (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4 border-b border-[#F4F0E8]/[0.08] pb-4">
                  <div>
                    <p className="font-mono text-xs text-[#D69E52]">
                      {selectedCategory.index} · {selectedCategory.title}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-bold text-[#F4F0E8]">
                      {focusedNode.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFocusedNodeId(null)}
                    className="rounded-lg border border-[#F4F0E8]/15 px-3 py-1.5 font-mono text-[11px] text-[#A29D95] hover:border-[#D69E52] hover:text-[#F4F0E8]"
                  >
                    Back
                  </button>
                </div>

                <div className="space-y-1.5">
                  <p className="font-mono text-[10px] tracking-[0.1em] text-[#6E6A64]">
                    ARCHITECTURAL ROLE
                  </p>
                  <p className="text-sm leading-relaxed text-[#F4F0E8]/90">
                    {focusedNode.role}
                  </p>
                </div>

                <div className="space-y-2.5 border-t border-[#F4F0E8]/[0.08] pt-4">
                  <p className="font-mono text-[10px] tracking-[0.1em] text-[#6E6A64]">
                    DIRECT INTEGRATIONS
                  </p>
                  <div className="divide-y divide-[#F4F0E8]/[0.07]">
                    {connectedPartnerNodes.map((partner) => (
                      <button
                        key={partner.id}
                        type="button"
                        onClick={() => handleSelectNode(partner)}
                        className="flex w-full items-center justify-between py-2.5 text-left transition-colors hover:text-[#D69E52]"
                      >
                        <span className="text-sm font-medium text-[#F4F0E8]">
                          {partner.name}
                        </span>
                        <span className="font-mono text-[11px] text-[#A29D95]">
                          Inspect →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="border-b border-[#F4F0E8]/[0.08] pb-4">
                  <p className="font-mono text-xs text-[#D69E52] tabular-nums">
                    Layer {selectedCategory.index} of 07
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-[#F4F0E8]">
                    {selectedCategory.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#A29D95]">
                    {selectedCategory.focus}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[#F4F0E8]/85">
                  {selectedCategory.architecturalNote}
                </p>

                <div className="space-y-2.5 border-t border-[#F4F0E8]/[0.08] pt-4">
                  <p className="font-mono text-[10px] tracking-[0.1em] text-[#6E6A64]">
                    TECHNOLOGIES IN THIS LAYER
                  </p>
                  <div className="divide-y divide-[#F4F0E8]/[0.07]">
                    {categoryNodes.map((node) => (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => handleSelectNode(node)}
                        className="group flex w-full flex-col gap-1 py-3 text-left"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-sm font-semibold text-[#F4F0E8] group-hover:text-[#D69E52]">
                            {node.name}
                          </span>
                          <span className="font-mono text-[11px] text-[#6E6A64] tabular-nums group-hover:text-[#D69E52]">
                            {node.connections.length} links
                          </span>
                        </div>
                        <span className="text-xs leading-relaxed text-[#A29D95]">
                          {node.role}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 border-t border-[#F4F0E8]/[0.08] pt-4 font-mono text-[11px] text-[#6E6A64]">
              Verified toolkit — depth shown via pipelines &amp; orchestration, never arbitrary percentages.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
