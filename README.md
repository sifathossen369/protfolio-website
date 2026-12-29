# MD SIFAT HOSSEN — AI & ML Engineer Portfolio

Ultra-clean Linear/Vercel-inspired dark portfolio featuring an interactive Three.js 3D portrait core, Bento intelligence layout, live LangGraph + RAG workflow simulator, and interactive technology stack constellation.

## Highlights

- **Zero-delay First Paint:** Removed blocking intro splash curtain; lazy-loaded Three.js 3D viewport for faster initial load.
- **Interactive LangGraph + RAG Simulator:** Step-by-step trace of Query Routing, Rewriting, Hybrid Retrieval, Relevance Grading, Self-Correction fallback edges, and Grounded Synthesis.
- **Bento Profile & Stack Graph:** 7-layer interactive constellation (`Python`, `Pandas`, `NumPy`, `Matplotlib`, `Seaborn`, `Scikit-learn`, `Deep Learning`, `RAG`, `LangGraph`, `Langflow`, `HTML`, `CSS`, `FDE`).
- **Visitor-Clean by Default (`?edit=1`):** Public visitors see a clean portfolio with zero placeholder clutter. Open `/?edit=1` locally to customize profile, photo, projects, or experience.
- **Instant Exports & Direct Contact:** Direct FormSubmit AJAX inquiry with WhatsApp/Mailto handoff, `.vcf` vCard download, `.txt` technical summary export, and `⌘K` / `Ctrl+K` command menu.

## Local Development

```bash
npm install
npm run dev
```

## Verification Scripts

- `npm run lint` — TypeScript typecheck (`tsc --noEmit`)
- `npm test` — Run unit tests (`tsx --test src/utils/*.test.ts`)
- `npm run build` — Production Vite bundle to `dist/`
