import test from 'node:test';
import assert from 'node:assert/strict';
import { PRESET_RAG_SCENARIOS, runRagSimulation } from './ragSimulator';

test('PRESET_RAG_SCENARIOS covers grounded, self-corrective, and ML trace workflows', () => {
  assert.equal(PRESET_RAG_SCENARIOS.length, 3);
  const rerouteScenario = PRESET_RAG_SCENARIOS.find(
    (s) => s.routeKind === 'self_corrective_loop'
  );
  assert.ok(rerouteScenario);
  assert.ok(rerouteScenario.steps.some((step) => step.nodeId === 'fallback_route'));
});

test('runRagSimulation resolves custom queries into realistic LangGraph traces', () => {
  const mlTrace = runRagSimulation('How does Pandas and Scikit-learn prevent leakage?');
  assert.equal(mlTrace.routeKind, 'ml_architecture');
  assert.ok(mlTrace.chunks.length >= 2);

  const ambiguousTrace = runRagSimulation('compare');
  assert.equal(ambiguousTrace.routeKind, 'self_corrective_loop');
  assert.ok(ambiguousTrace.steps.some((s) => s.status === 'rerouted'));
});
