import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTechnicalSummaryText,
  computeActiveSection,
  filterProjects,
  formatMailtoHref,
  getHighlightedNodeIds,
  validateContactInquiry,
  validateExperienceDraft,
  validatePhotoFile,
  validateProjectDraft,
} from './portfolioLogic';
import {
  DEFAULT_EXPERIENCE,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  TECH_NODES,
} from '../data/portfolioData';

test('computeActiveSection selects section containing the viewport anchor line', () => {
  const sections = [
    { id: 'home' as const, top: 0, height: 900 },
    { id: 'about' as const, top: 900, height: 800 },
    { id: 'projects' as const, top: 1700, height: 1400 },
    { id: 'contact' as const, top: 3100, height: 700 },
  ];

  assert.equal(computeActiveSection(sections, 0, 900), 'home');
  assert.equal(computeActiveSection(sections, 750, 900), 'about');
  assert.equal(computeActiveSection(sections, 1600, 900), 'projects');
  assert.equal(computeActiveSection(sections, 2950, 900), 'contact');
});

test('filterProjects returns all projects or only matching category', () => {
  const all = filterProjects(DEFAULT_PROJECTS, 'All');
  assert.equal(all.length, 3);

  const aiOnly = filterProjects(DEFAULT_PROJECTS, 'AI & Agents');
  assert.equal(aiOnly.length, 1);
  assert.equal(aiOnly[0].id, 'civicaudit-ai');

  const mlOnly = filterProjects(DEFAULT_PROJECTS, 'Data & ML');
  assert.equal(mlOnly.length, 2);
  assert.ok(mlOnly.every((p) => p.category === 'Data & ML'));
});

test('getHighlightedNodeIds highlights category nodes and their cross-stack neighbors', () => {
  const byCategory = getHighlightedNodeIds(TECH_NODES, 'agents-workflows', null);
  assert.equal(byCategory.primaryIds.has('langgraph'), true);
  assert.equal(byCategory.primaryIds.has('langflow'), true);
  assert.equal(byCategory.connectedIds.has('rag'), true);
  assert.equal(byCategory.connectedIds.has('python'), true);

  const byNode = getHighlightedNodeIds(TECH_NODES, 'agents-workflows', 'scikit-learn');
  assert.deepEqual([...byNode.primaryIds], ['scikit-learn']);
  assert.equal(byNode.connectedIds.has('pandas'), true);
  assert.equal(byNode.connectedIds.has('numpy'), true);
});

test('validateContactInquiry rejects invalid fields and accepts valid input', () => {
  const invalid = validateContactInquiry({
    name: 'A',
    email: 'not-an-email',
    scope: '',
    message: 'Too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.scope);
  assert.ok(invalid.errors.message);

  const valid = validateContactInquiry({
    name: 'Elena Vance',
    email: 'elena@studio.dev',
    scope: 'RAG & LangGraph Systems',
    message: 'We are building an autonomous agent evaluation platform and need help.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('formatMailtoHref encodes recipient, subject, and body cleanly', () => {
  const href = formatMailtoHref('hello@example.com', {
    name: 'Alex Rivera',
    email: 'alex@company.io',
    scope: 'Machine Learning / Deep Learning',
    message: 'Let us discuss an interactive WebGL product showcase.',
  });
  assert.ok(href.startsWith('mailto:hello%40example.com?subject='));
  assert.ok(href.includes('Alex%20Rivera'));
});

test('validateProjectDraft parses stack and features and rejects bad URLs', () => {
  const badUrl = validateProjectDraft({
    title: 'Sample System',
    category: 'AI & Agents',
    year: '2026',
    summary: 'Summary copy.',
    problem: 'Detailed problem description here.',
    stackText: 'TypeScript, Python',
    featuresText: 'Feature one\nFeature two',
    liveUrl: 'javascript:alert(1)',
    githubUrl: 'https://github.com/org/repo',
  });
  assert.equal(badUrl.valid, false);

  const good = validateProjectDraft({
    title: 'Obsidian Engine',
    category: 'AI & Agents',
    year: '2026',
    summary: 'Summary copy.',
    problem: 'Detailed problem description that exceeds ten characters.',
    stackText: 'TypeScript, Python, FastAPI',
    featuresText: 'Streaming runtime\nDeterministic replay',
    liveUrl: 'https://obsidian.example.com',
    githubUrl: 'https://github.com/org/obsidian',
  });
  assert.equal(good.valid, true);
  assert.deepEqual(good.parsedStack, ['TypeScript', 'Python', 'FastAPI']);
  assert.deepEqual(good.parsedFeatures, ['Streaming runtime', 'Deterministic replay']);
});

test('validateExperienceDraft enforces required fields', () => {
  assert.equal(
    validateExperienceDraft({
      period: '',
      role: 'AI Engineer',
      organization: 'Studio',
      summary: 'Built production inference systems.',
    }).valid,
    false
  );

  assert.equal(
    validateExperienceDraft({
      period: '2024 — Present',
      role: 'AI Engineer',
      organization: 'Studio',
      summary: 'Built production inference systems and evaluation tooling.',
    }).valid,
    true
  );
});

test('validatePhotoFile accepts valid images and rejects non-images or oversized files', () => {
  assert.equal(
    validatePhotoFile({ type: 'image/jpeg', size: 120_000 }).valid,
    true
  );
  assert.equal(
    validatePhotoFile({ type: 'image/png', size: 2_500_000 }).valid,
    true
  );
  assert.equal(
    validatePhotoFile({ type: 'application/pdf', size: 50_000 }).valid,
    false
  );
  assert.equal(
    validatePhotoFile({ type: 'image/png', size: 12 * 1024 * 1024 }).valid,
    false
  );
});

test('buildTechnicalSummaryText produces grounded portfolio summary export', () => {
  const txt = buildTechnicalSummaryText(
    DEFAULT_PROFILE,
    DEFAULT_PROJECTS,
    DEFAULT_EXPERIENCE,
    TECH_NODES
  );
  assert.ok(txt.includes('Md Sifat Hossen'));
  assert.ok(txt.includes('sifathossen957@gmail.com'));
  assert.ok(txt.includes('LangGraph'));
  assert.ok(txt.includes('FDE (In Progress)'));
});
