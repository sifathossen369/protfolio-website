export type GraphNodeId =
  | 'classify_query'
  | 'rewrite_query'
  | 'retrieve_docs'
  | 'grade_documents'
  | 'fallback_route'
  | 'synthesize_answer';

export interface GraphNodeMeta {
  id: GraphNodeId;
  label: string;
  sublabel: string;
  role: string;
}

export interface RetrievedChunk {
  docId: string;
  title: string;
  score: number;
  snippet: string;
  grounded: boolean;
}

export interface SimulationStep {
  nodeId: GraphNodeId;
  status: 'passed' | 'rerouted';
  latencyMs: number;
  note: string;
  statePatch: Record<string, string | number | boolean>;
}

export interface RagScenario {
  id: string;
  label: string;
  query: string;
  routeKind: 'direct_grounded' | 'self_corrective_loop' | 'ml_architecture';
  steps: SimulationStep[];
  chunks: RetrievedChunk[];
  finalAnswer: string;
  totalLatencyMs: number;
}

export const GRAPH_NODES: GraphNodeMeta[] = [
  {
    id: 'classify_query',
    label: 'Query Router',
    sublabel: 'LangGraph Entry',
    role: 'Determines domain intent (RAG, ML pipeline, or general) and initializes typed GraphState.',
  },
  {
    id: 'rewrite_query',
    label: 'Query Rewriter',
    sublabel: 'Semantic Expansion',
    role: 'Expands acronyms & ambiguous terms into retrieval-ready dense/sparse search queries.',
  },
  {
    id: 'retrieve_docs',
    label: 'Hybrid Retriever',
    sublabel: 'Top-K Vector + BM25',
    role: 'Fetches top-k ranked chunks with cosine similarity scores and source metadata.',
  },
  {
    id: 'grade_documents',
    label: 'Relevance Grader',
    sublabel: 'Conditional Gate',
    role: 'Scores chunk grounding against the user question before allowing synthesis.',
  },
  {
    id: 'fallback_route',
    label: 'Self-Correction Edge',
    sublabel: 'Re-Query / Clarify',
    role: 'Triggered automatically when grounding confidence falls below threshold (< 0.72).',
  },
  {
    id: 'synthesize_answer',
    label: 'Grounded Synthesis',
    sublabel: 'Cited Response',
    role: 'Generates concise answer strictly constrained to verified context with inline citations.',
  },
];

export const PRESET_RAG_SCENARIOS: RagScenario[] = [
  {
    id: 'multi-doc-rag',
    label: 'Multi-Doc RAG Query',
    query: 'How does Sifat prevent LLM hallucinations in multi-step LangGraph RAG pipelines?',
    routeKind: 'direct_grounded',
    totalLatencyMs: 418,
    steps: [
      {
        nodeId: 'classify_query',
        status: 'passed',
        latencyMs: 34,
        note: 'Intent classified as architecture/rag_grounding with high specificity.',
        statePatch: { intent: 'rag_architecture', retry_count: 0 },
      },
      {
        nodeId: 'rewrite_query',
        status: 'passed',
        latencyMs: 62,
        note: 'Expanded query with retrieval keywords: relevance grading, state transitions, citations.',
        statePatch: { search_query: 'LangGraph RAG hallucination control relevance grading citations' },
      },
      {
        nodeId: 'retrieve_docs',
        status: 'passed',
        latencyMs: 118,
        note: 'Retrieved 3 top-k chunks across vector + BM25 index (max cosine: 0.93).',
        statePatch: { top_k: 3, max_similarity: 0.93 },
      },
      {
        nodeId: 'grade_documents',
        status: 'passed',
        latencyMs: 76,
        note: 'All 3 chunks passed grounding threshold (>= 0.72). Routing to synthesis.',
        statePatch: { grade: 'grounded', pass_edge: 'synthesize_answer' },
      },
      {
        nodeId: 'synthesize_answer',
        status: 'passed',
        latencyMs: 128,
        note: 'Generated verified answer with strict [doc-1] and [doc-2] source attribution.',
        statePatch: { citations_attached: 2, hallucination_guard: true },
      },
    ],
    chunks: [
      {
        docId: 'doc-1',
        title: 'langgraph_state_machine.py',
        score: 0.93,
        grounded: true,
        snippet:
          'Conditional edge grade_documents evaluates retrieved context relevance before synthesis; ungrounded chunks route back to rewrite_query.',
      },
      {
        docId: 'doc-2',
        title: 'citation_formatter.py',
        score: 0.88,
        grounded: true,
        snippet:
          'Each output claim binds to an indexed chunk_id and similarity score so downstream evaluators can audit source fidelity.',
      },
    ],
    finalAnswer:
      'Hallucinations are controlled via explicit LangGraph state edges: every retrieved batch passes through a Relevance Grader [doc-1] before generation, and claims are anchored to traceable chunk IDs [doc-2].',
  },
  {
    id: 'self-corrective',
    label: 'Ambiguous Query Re-Route',
    query: 'Compare performance on the new dataset',
    routeKind: 'self_corrective_loop',
    totalLatencyMs: 642,
    steps: [
      {
        nodeId: 'classify_query',
        status: 'passed',
        latencyMs: 31,
        note: 'Detected underspecified prompt missing dataset/metric target.',
        statePatch: { intent: 'ml_eval', ambiguity_flag: true },
      },
      {
        nodeId: 'retrieve_docs',
        status: 'passed',
        latencyMs: 109,
        note: 'Initial retrieval returned diffuse matches (max cosine: 0.58).',
        statePatch: { top_k: 3, max_similarity: 0.58 },
      },
      {
        nodeId: 'grade_documents',
        status: 'rerouted',
        latencyMs: 84,
        note: 'Confidence 0.58 < 0.72 threshold! Triggering self-correction edge.',
        statePatch: { grade: 'ambiguous', pass_edge: 'fallback_route' },
      },
      {
        nodeId: 'fallback_route',
        status: 'rerouted',
        latencyMs: 145,
        note: 'Injected disambiguation context (Scikit-learn CV + RAG Recall@K) and re-queried.',
        statePatch: { retry_count: 1, refined_scope: 'Scikit-learn F1 & RAG Recall@5' },
      },
      {
        nodeId: 'rewrite_query',
        status: 'passed',
        latencyMs: 58,
        note: 'Rewrote query into specific benchmark comparison across validation splits.',
        statePatch: { search_query: 'Scikit-learn cross-validation F1 score RAG Recall@5 benchmark' },
      },
      {
        nodeId: 'synthesize_answer',
        status: 'passed',
        latencyMs: 215,
        note: 'Produced structured response summarizing benchmark metrics & requesting dataset name if custom.',
        statePatch: { citations_attached: 2, self_corrected: true },
      },
    ],
    chunks: [
      {
        docId: 'doc-3',
        title: 'ml_eval_harness.py',
        score: 0.84,
        grounded: true,
        snippet:
          'Tracks stratified k-fold precision, recall, and F1 in Pandas alongside Matplotlib learning curves to prevent data leakage.',
      },
      {
        docId: 'doc-4',
        title: 'rag_eval_metrics.py',
        score: 0.81,
        grounded: true,
        snippet:
          'Benchmarks chunk-size (256 vs 512 tokens) against Top-K retrieval recall and latency budgets.',
      },
    ],
    finalAnswer:
      'Because the initial query lacked a target metric, LangGraph self-corrected via the fallback edge: classical models are validated with stratified k-fold F1 [doc-3], while RAG experiments track Top-K recall across chunk sizes [doc-4].',
  },
  {
    id: 'ml-pipeline',
    label: 'Data & ML Pipeline Trace',
    query: 'Walk through the Python, Pandas, and Scikit-learn preprocessing pipeline.',
    routeKind: 'ml_architecture',
    totalLatencyMs: 392,
    steps: [
      {
        nodeId: 'classify_query',
        status: 'passed',
        latencyMs: 29,
        note: 'Routed to Data Science & Classical ML technical blueprint.',
        statePatch: { intent: 'data_ml_pipeline', domain: 'tabular_ml' },
      },
      {
        nodeId: 'rewrite_query',
        status: 'passed',
        latencyMs: 54,
        note: 'Targeted Pandas cleaning, Seaborn EDA, NumPy vectorization, Scikit-learn ColumnTransformer.',
        statePatch: { search_query: 'Python Pandas NumPy Seaborn Scikit-learn ColumnTransformer pipeline' },
      },
      {
        nodeId: 'retrieve_docs',
        status: 'passed',
        latencyMs: 112,
        note: 'Matched 2 canonical pipeline modules (max cosine: 0.95).',
        statePatch: { top_k: 2, max_similarity: 0.95 },
      },
      {
        nodeId: 'grade_documents',
        status: 'passed',
        latencyMs: 68,
        note: 'High relevance verified (0.95). Passing cleanly to synthesis.',
        statePatch: { grade: 'grounded', pass_edge: 'synthesize_answer' },
      },
      {
        nodeId: 'synthesize_answer',
        status: 'passed',
        latencyMs: 129,
        note: 'Synthesized step-by-step preprocessing workflow with leakage safeguards.',
        statePatch: { citations_attached: 2, pipeline_verified: true },
      },
    ],
    chunks: [
      {
        docId: 'doc-5',
        title: 'eda_diagnostics.py',
        score: 0.95,
        grounded: true,
        snippet:
          'Uses Pandas & NumPy for missing-value audits and Seaborn correlation heatmaps before splitting train/validation sets.',
      },
      {
        docId: 'doc-6',
        title: 'sklearn_pipeline.py',
        score: 0.91,
        grounded: true,
        snippet:
          'Wraps StandardScaler, OneHotEncoder, and estimators inside sklearn.pipeline.Pipeline so transforms fit strictly on training folds.',
      },
    ],
    finalAnswer:
      'Raw tables are audited with Pandas, NumPy, and Seaborn heatmaps [doc-5], then encapsulated inside Scikit-learn ColumnTransformer + Pipeline objects [doc-6] so scaling and encoding never leak validation statistics.',
  },
];

/**
 * Resolves either a preset scenario or synthesizes a deterministic trace for custom queries
 * so visitors can test any prompt inside the Interactive LangGraph Simulator.
 */
export function runRagSimulation(rawQuery: string): RagScenario {
  const q = rawQuery.trim();
  if (!q) return PRESET_RAG_SCENARIOS[0];

  const exact = PRESET_RAG_SCENARIOS.find(
    (s) => s.query.toLowerCase() === q.toLowerCase()
  );
  if (exact) return exact;

  const lower = q.toLowerCase();
  if (
    lower.includes('pandas') ||
    lower.includes('numpy') ||
    lower.includes('scikit') ||
    lower.includes('ml') ||
    lower.includes('data')
  ) {
    return {
      ...PRESET_RAG_SCENARIOS[2],
      id: 'custom-ml',
      label: 'Custom ML Query',
      query: q,
    };
  }

  if (q.length < 18 || lower.includes('compare') || lower.includes('test')) {
    return {
      ...PRESET_RAG_SCENARIOS[1],
      id: 'custom-reroute',
      label: 'Custom Self-Corrective Query',
      query: q,
    };
  }

  return {
    ...PRESET_RAG_SCENARIOS[0],
    id: 'custom-rag',
    label: 'Custom RAG Query',
    query: q,
  };
}
