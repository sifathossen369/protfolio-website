import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  GitBranch,
  Play,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  GRAPH_NODES,
  PRESET_RAG_SCENARIOS,
  runRagSimulation,
  type GraphNodeId,
  type RagScenario,
} from '../utils/ragSimulator';

export function RagPipelineSimulator() {
  const [scenario, setScenario] = useState<RagScenario>(PRESET_RAG_SCENARIOS[0]);
  const [customQuery, setCustomQuery] = useState(PRESET_RAG_SCENARIOS[0].query);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(
    PRESET_RAG_SCENARIOS[0].steps.length - 1
  );
  const [isPlaying, setIsPlaying] = useState(false);

  // Step-by-step live playback across LangGraph nodes
  useEffect(() => {
    if (!isPlaying) return;
    if (activeStepIdx >= scenario.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveStepIdx((prev) => Math.min(prev + 1, scenario.steps.length - 1));
    }, 360);
    return () => window.clearTimeout(timer);
  }, [isPlaying, activeStepIdx, scenario.steps.length]);

  const startPlayback = (nextScenario: RagScenario) => {
    setScenario(nextScenario);
    setCustomQuery(nextScenario.query);
    setActiveStepIdx(0);
    setIsPlaying(true);
  };

  const handleRunCustom = (e: FormEvent) => {
    e.preventDefault();
    const next = runRagSimulation(customQuery);
    startPlayback(next);
  };

  const visibleSteps = scenario.steps.slice(0, activeStepIdx + 1);
  const currentStep = visibleSteps[visibleSteps.length - 1] ?? scenario.steps[0];
  const isComplete = activeStepIdx >= scenario.steps.length - 1;

  const nodeStatusMap = new Map<GraphNodeId, 'passed' | 'rerouted' | 'active'>();
  visibleSteps.forEach((step, idx) => {
    if (idx === visibleSteps.length - 1 && isPlaying) {
      nodeStatusMap.set(step.nodeId, 'active');
    } else {
      nodeStatusMap.set(step.nodeId, step.status);
    }
  });

  const inspectedNodeMeta =
    GRAPH_NODES.find((n) => n.id === currentStep.nodeId) ?? GRAPH_NODES[0];

  return (
    <div
      id="rag-simulator"
      data-testid="rag-pipeline-simulator"
      className="bento-card overflow-hidden rounded-2xl"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4F0E8]/[0.08] bg-[#0B0B0F] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D69E52]/40 bg-[#D69E52]/10 text-[#D69E52]">
            <GitBranch className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-sm font-bold text-[#F4F0E8]">
              Interactive LangGraph + RAG Pipeline Simulator
            </p>
            <p className="font-mono text-[11px] text-[#A29D95]">
              Click a scenario or run your own query to trace state transitions
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PRESET_RAG_SCENARIOS.map((preset) => {
            const active = scenario.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => startPlayback(preset)}
                className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                  active
                    ? 'border-[#D69E52] bg-[#D69E52]/15 text-[#F4F0E8]'
                    : 'border-[#F4F0E8]/10 bg-[#070709] text-[#A29D95] hover:border-[#F4F0E8]/25 hover:text-[#F4F0E8]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Query Prompt Input */}
      <form
        onSubmit={handleRunCustom}
        className="flex flex-col gap-2 border-b border-[#F4F0E8]/[0.07] bg-[#070709]/60 px-5 py-3.5 sm:flex-row sm:items-center sm:px-6"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-[#F4F0E8]/12 bg-[#0B0B0F] px-3 py-2">
          <Search className="h-3.5 w-3.5 shrink-0 text-[#D69E52]" aria-hidden="true" />
          <label htmlFor="rag-sim-query" className="sr-only">
            Test query for LangGraph RAG simulator
          </label>
          <input
            id="rag-sim-query"
            type="text"
            value={customQuery}
            onChange={(e) => setCustomQuery(e.target.value)}
            placeholder="Ask about RAG hallucinations, Pandas ML pipelines, or test an ambiguous query..."
            className="min-w-0 flex-1 bg-transparent font-mono text-xs text-[#F4F0E8] placeholder:text-[#6E6A64] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#F4F0E8] px-4 py-2 text-xs font-semibold text-[#070709] whitespace-nowrap transition-colors hover:bg-[#D69E52]"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Run Graph</span>
        </button>
      </form>

      {/* Visual State Graph + Live State Trace */}
      <div className="grid grid-cols-1 divide-y divide-[#F4F0E8]/[0.08] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left: Interactive LangGraph Nodes */}
        <div className="p-5 sm:p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-[0.12em] text-[#6E6A64]">
              STATEFUL EXECUTION GRAPH
            </span>
            <span className="font-mono text-[11px] text-[#D69E52] tabular-nums">
              {isComplete ? `${scenario.totalLatencyMs}ms total` : 'Tracing nodes...'}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {GRAPH_NODES.map((node) => {
              const status = nodeStatusMap.get(node.id);
              const matchingStepIndex = scenario.steps.findIndex(
                (s) => s.nodeId === node.id
              );
              const isSelected = currentStep.nodeId === node.id;

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => {
                    if (matchingStepIndex >= 0) {
                      setIsPlaying(false);
                      setActiveStepIdx(matchingStepIndex);
                    }
                  }}
                  className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                    isSelected
                      ? 'border-[#D69E52] bg-[#D69E52]/12'
                      : status === 'rerouted'
                      ? 'border-amber-400/45 bg-amber-500/10'
                      : status === 'passed'
                      ? 'border-emerald-400/35 bg-emerald-500/[0.06]'
                      : 'border-[#F4F0E8]/[0.07] bg-[#070709]/60 opacity-55 hover:opacity-90'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-[#6E6A64]">
                      {node.sublabel}
                    </span>
                    {status === 'active' ? (
                      <RefreshCw className="h-3 w-3 animate-spin text-[#D69E52]" aria-hidden="true" />
                    ) : status === 'rerouted' ? (
                      <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[9px] text-amber-300">
                        RE-ROUTE
                      </span>
                    ) : status === 'passed' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <span className="font-mono text-[9px] text-[#6E6A64]">IDLE</span>
                    )}
                  </div>
                  <p className="mt-2 font-display text-sm font-semibold text-[#F4F0E8]">
                    {node.label}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Inspected Node Trace Box */}
          <div className="mt-4 rounded-xl border border-[#F4F0E8]/[0.08] bg-[#070709] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-medium text-[#D69E52]">
                Node: {inspectedNodeMeta.label}
              </span>
              <span className="font-mono text-[11px] text-[#6E6A64] tabular-nums">
                +{currentStep.latencyMs}ms
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A29D95]">
              {currentStep.note}
            </p>
            <pre className="mt-3 overflow-x-auto rounded-lg border border-[#F4F0E8]/[0.06] bg-[#0B0B0F] p-2.5 font-mono text-[11px] text-[#F4F0E8]/90">
              {JSON.stringify(currentStep.statePatch, null, 2)}
            </pre>
          </div>
        </div>

        {/* Right: Retrieved Chunks + Grounded Answer */}
        <div className="flex flex-col justify-between gap-4 p-5 sm:p-6 lg:col-span-6">
          <div className="space-y-3">
            <span className="block font-mono text-[10px] tracking-[0.12em] text-[#6E6A64]">
              RETRIEVED VECTOR CHUNKS (COSINE SIMILARITY)
            </span>
            <div className="space-y-2.5">
              {scenario.chunks.map((chunk) => (
                <div
                  key={chunk.docId}
                  className="rounded-xl border border-[#F4F0E8]/[0.08] bg-[#070709]/80 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-[#D69E52]">
                      [{chunk.docId}] {chunk.title}
                    </span>
                    <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300 tabular-nums">
                      score {chunk.score.toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A29D95]">
                    {chunk.snippet}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#D69E52]/35 bg-[#D69E52]/[0.07] p-4">
            <div className="flex items-center gap-2 font-mono text-[11px] text-[#D69E52]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GROUNDED SYNTHESIS OUTPUT</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#F4F0E8]">
              {isComplete
                ? scenario.finalAnswer
                : 'Evaluating graph state edges and grounding retrieved context...'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
