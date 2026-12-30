/* ==========================================================
   Md Sifat Hossen — Portfolio Data, RAG Assistant & Engine
   Dark-only English edition · Synced with github.com/sifathossen369
   ========================================================== */

const PORTFOLIO_DATA = {
  githubUrl: "https://github.com/sifathossen369",
  linkedinUrl: "https://www.linkedin.com/in/md-sifat-hossen-99465b398",
  email: "sifathossen957@gmail.com",
  whatsappNumber: "8801878998648",
  handle: "@sifathossen369",

  projects: [
    {
      id: "civicaudit-ai",
      index: "01",
      category: "team",
      owner: "TeamZulfikar",
      year: "2026",
      title: "CivicAudit AI",
      summary: "Full-stack AI public-procurement audit platform built with Team Zulfikar — combining a Python AI audit backend and a responsive JavaScript web frontend.",
      highlights: [
        "Frontend: CivicAudit-AI-Frontend (JavaScript web interface)",
        "Backend: CivicAudit-AI-Backend (Python AI audit engine)",
        "3 merged pull requests & active commits under Team Zulfikar"
      ],
      tags: ["Python", "JavaScript", "AI Audit"],
      repos: [
        { label: "Live Demo", url: "https://civic-audit.vercel.app/", live: true },
        { label: "Frontend Repo", url: "https://github.com/TeamZulfikar/CivicAudit-AI-Frontend" },
        { label: "Backend Repo", url: "https://github.com/TeamZulfikar/CivicAudit-AI-Backend" }
      ],
      variant: "terminal"
    },
    {
      id: "dengue-prediction",
      index: "02",
      category: "team",
      owner: "TeamZulfikar",
      year: "2026",
      title: "Dengue Prediction (64 Districts)",
      summary: "Full-stack Dengue prediction platform covering all 64 districts of Bangladesh — pairing a JavaScript web client with a Python prediction API server.",
      highlights: [
        "Frontend: Dengue-prediction-client (JavaScript web client)",
        "Backend: Dengue-prediction-server (Python API server)",
        "Covers dengue prediction across all 64 districts of Bangladesh"
      ],
      tags: ["Python", "JavaScript", "64 Districts"],
      repos: [
        { label: "Live Demo", url: "https://dengue-prediction.vercel.app/", live: true },
        { label: "Frontend Repo", url: "https://github.com/TeamZulfikar/Dengue-prediction-client" },
        { label: "Backend Repo", url: "https://github.com/TeamZulfikar/Dengue-prediction-server" }
      ],
      variant: "dashboard"
    },
    {
      id: "agri-loan-risk",
      index: "03",
      category: "ai",
      owner: "@sifathossen369",
      year: "2026",
      title: "Agri Loan Risk Prediction",
      summary: "Agricultural loan risk prediction using machine learning, Python, and scikit-learn — built as a real-world data science project focused on Bangladesh.",
      highlights: [
        "Pinned repository on github.com/sifathossen369",
        "End-to-end Jupyter Notebook workflow with scikit-learn",
        "Topics: agriculture, bangladesh, loan-prediction, ML"
      ],
      tags: ["Python", "scikit-learn", "ML"],
      repos: [
        { label: "View Repository", url: "https://github.com/sifathossen369/agri-loan-risk-prediction" }
      ],
      variant: "analytics"
    }
  ],

  milestones: [
    {
      period: "TEAM LEADER",
      role: "Team Zulfikar",
      org: "github.com/TeamZulfikar · AI & ML Projects",
      desc: "Leading collaborative AI and machine learning builds including CivicAudit AI (Frontend & Backend) and the 64-district Dengue Prediction web client & API server."
    },
    {
      period: "2025 — 2026",
      role: "122 Contributions · Pull Shark & YOLO",
      org: "github.com/sifathossen369",
      desc: "Earned Pull Shark and YOLO achievements while shipping 71 commits across 5 repositories in December 2026 alone, plus 3 merged PRs in CivicAudit-AI-Backend."
    }
  ]
};

/* ==========================================================
   Portfolio RAG Knowledge Base
   ========================================================== */

const RAG_KNOWLEDGE = [
  {
    id: "profile",
    source: "RAG · Profile Overview",
    keywords: ["who", "sifat", "about", "bio", "location", "dhaka", "bangladesh", "fde", "forward", "engineer", "introduce"],
    answer: "Md Sifat Hossen (@sifathossen369) is a Web & AI Developer based in Dhaka, Bangladesh. He is the Team Leader of Team Zulfikar and an aspiring Forward Deployed Engineer (FDE), focused on turning data into intelligent solutions.",
    links: [
      { label: "GitHub ↗", url: "https://github.com/sifathossen369" },
      { label: "LinkedIn ↗", url: "https://www.linkedin.com/in/md-sifat-hossen-99465b398" }
    ]
  },
  {
    id: "projects",
    source: "RAG · Selected Work (3 Projects / 5 Repos)",
    keywords: ["project", "projects", "work", "repo", "repository", "repos", "portfolio", "built", "build"],
    answer: "Sifat showcases 3 core projects across 5 repositories: (1) CivicAudit AI (Frontend + Backend), (2) Dengue Prediction covering 64 districts (Client + Server), and (3) Agri Loan Risk Prediction (scikit-learn ML).",
    links: [
      { label: "CivicAudit Frontend", url: "https://github.com/TeamZulfikar/CivicAudit-AI-Frontend" },
      { label: "CivicAudit Backend", url: "https://github.com/TeamZulfikar/CivicAudit-AI-Backend" },
      { label: "Agri Loan Risk", url: "https://github.com/sifathossen369/agri-loan-risk-prediction" }
    ]
  },
  {
    id: "civicaudit",
    source: "RAG · CivicAudit AI",
    keywords: ["civic", "audit", "civicaudit", "procurement", "live", "demo"],
    answer: "CivicAudit AI is a live AI public-procurement audit platform (civic-audit.vercel.app) built under Team Zulfikar, split into a JavaScript frontend (CivicAudit-AI-Frontend) and a Python AI backend (CivicAudit-AI-Backend).",
    links: [
      { label: "Live Demo ↗", url: "https://civic-audit.vercel.app/" },
      { label: "Frontend Repo ↗", url: "https://github.com/TeamZulfikar/CivicAudit-AI-Frontend" },
      { label: "Backend Repo ↗", url: "https://github.com/TeamZulfikar/CivicAudit-AI-Backend" }
    ]
  },
  {
    id: "dengue",
    source: "RAG · Dengue Prediction",
    keywords: ["dengue", "district", "64", "prediction", "health"],
    answer: "Dengue Prediction (64 Districts) is a live full-stack ML application for Bangladesh (dengue-prediction.vercel.app), combining a JavaScript web client (Dengue-prediction-client) with a Python prediction API server (Dengue-prediction-server).",
    links: [
      { label: "Live Demo ↗", url: "https://dengue-prediction.vercel.app/" },
      { label: "Frontend Repo ↗", url: "https://github.com/TeamZulfikar/Dengue-prediction-client" },
      { label: "Backend Repo ↗", url: "https://github.com/TeamZulfikar/Dengue-prediction-server" }
    ]
  },
  {
    id: "agriloan",
    source: "RAG · Agri Loan Risk Prediction",
    keywords: ["agri", "loan", "risk", "agriculture", "scikit", "sklearn"],
    answer: "Agri Loan Risk Prediction is a pinned Machine Learning project using Python, scikit-learn, and Jupyter Notebook to assess agricultural loan risk in Bangladesh.",
    links: [
      { label: "View Repository ↗", url: "https://github.com/sifathossen369/agri-loan-risk-prediction" }
    ]
  },
  {
    id: "rag_stack",
    source: "RAG · AI Agents & Tech Stack",
    keywords: ["rag", "stack", "tech", "skill", "skills", "ai", "agent", "agents", "langgraph", "langchain", "crewai", "langflow", "python", "ml", "deep", "pytorch", "tensorflow", "react", "typescript"],
    answer: "Sifat builds AI Agents and RAG Systems using LangGraph, LangChain, CrewAI, and Langflow — paired with Python, PyTorch, TensorFlow, scikit-learn, Pandas, NumPy, React, JavaScript, and TypeScript.",
    links: []
  },
  {
    id: "zulfikar",
    source: "RAG · Organization & Milestones",
    keywords: ["zulfikar", "team", "leader", "org", "organization", "achievement", "pull", "shark", "yolo", "experience"],
    answer: "Sifat serves as the Team Leader of Team Zulfikar, leading collaborative AI & ML builds. On GitHub, he holds 122 contributions in the last year along with Pull Shark and YOLO achievements.",
    links: [
      { label: "Team Zulfikar ↗", url: "https://github.com/TeamZulfikar" }
    ]
  },
  {
    id: "cv",
    source: "RAG · Curriculum Vitae",
    keywords: ["cv", "resume", "download", "pdf", "biodata"],
    answer: "You can download Md Sifat Hossen’s A4 CV PDF in one click below, or open the interactive resume view.",
    links: [
      { label: "Download CV (PDF) ↓", url: "assets/Md-Sifat-Hossen-CV.pdf", download: "Md-Sifat-Hossen-CV.pdf" },
      { label: "View Resume ↗", url: "resume.html" }
    ]
  },
  {
    id: "whatsapp",
    source: "RAG · Direct Contact",
    keywords: ["whatsapp", "wa", "contact", "message", "chat", "call", "hire", "email", "reach", "connect", "gmail"],
    answer: "You can email Md Sifat Hossen at sifathossen957@gmail.com, connect on LinkedIn, or send a direct WhatsApp message (type \"whatsapp: your message\" here or use the button below).",
    links: [
      { label: "Email ↗", url: "mailto:sifathossen957@gmail.com" },
      { label: "Open WhatsApp ↗", url: `https://wa.me/8801878998648?text=${encodeURIComponent("Hi Md Sifat Hossen, I visited your portfolio and would like to connect!")}` },
      { label: "LinkedIn ↗", url: "https://www.linkedin.com/in/md-sifat-hossen-99465b398" }
    ]
  }
];

/* ==========================================================
   State & Category Labels
   ========================================================== */

let currentFilter = "all";

const CATEGORY_LABEL = {
  team: "TEAM ZULFIKAR",
  ai: "AI & ML"
};

/* ==========================================================
   Abstract Editorial Mockup Markup
   ========================================================== */

function buildMockup(variant, id) {
  if (variant === "terminal") {
    return `
      <div class="mock-frame mock-terminal">
        <div class="mock-topbar mock-terminal__bar">
          <div class="mock-dots"><i class="mock-terminal__dot"></i><i class="mock-terminal__dot"></i><i class="mock-terminal__dot"></i></div>
          <span class="mono mock-terminal__label">${id === "civicaudit-ai" ? "civicaudit-ai · fullstack" : "terminal"}</span>
        </div>
        <div class="mock-body-lines mono mock-terminal__body">
          <div style="opacity:0.7;">$ python audit_engine.py --scan</div>
          <div style="color:#4ade80;">✓ Frontend + Backend synced</div>
          <div style="opacity:0.85;">✓ 3 PRs merged (Dec 2026)</div>
          <div style="opacity:0.6;">→ TeamZulfikar/CivicAudit-AI</div>
        </div>
      </div>`;
  }
  if (variant === "dashboard") {
    return `
      <div class="mock-frame">
        <div class="mock-topbar">
          <div class="mock-dots"><i></i><i></i><i></i></div>
          <div class="mock-pill" style="width: 34%;"></div>
        </div>
        <div class="mock-body-lines">
          <div class="mock-row cols-3">
            <div class="mock-block med dark"></div>
            <div class="mock-block med"></div>
            <div class="mock-block med"></div>
          </div>
          <div class="mock-row cols-2">
            <div class="mock-block tall"></div>
            <div class="mock-block tall"></div>
          </div>
        </div>
      </div>`;
  }
  return `
    <div class="mock-frame">
      <div class="mock-topbar">
        <div class="mock-dots"><i></i><i></i><i></i></div>
        <div class="mock-pill" style="width: 34%;"></div>
      </div>
      <div class="mock-body-lines" style="flex:1; align-items:end;">
        <div style="display:grid; grid-template-columns: repeat(6, 1fr); gap:0.55rem; align-items:end; height: 108px;">
          <div class="mock-block" style="height:40%;"></div>
          <div class="mock-block" style="height:64%;"></div>
          <div class="mock-block dark" style="height:90%;"></div>
          <div class="mock-block" style="height:54%;"></div>
          <div class="mock-block" style="height:76%;"></div>
          <div class="mock-block dark" style="height:84%;"></div>
        </div>
      </div>
    </div>`;
}

/* ==========================================================
   Render Dynamic Sections
   ========================================================== */

function renderProjects() {
  const grid = document.getElementById("projectsGrid");
  if (!grid) return;

  grid.innerHTML = PORTFOLIO_DATA.projects.map((p, idx) => {
    const hiddenClass = currentFilter !== "all" && p.category !== currentFilter ? "is-hidden" : "";
    const delay = idx * 0.12;
    return `
      <article class="project-card reveal ${hiddenClass}" data-id="${p.id}" data-category="${p.category}" style="--delay:${delay}s" tabindex="0" role="button" aria-label="${p.title}">
        <div class="project-visual">
          <span class="project-index mono">${p.index}</span>
          ${buildMockup(p.variant, p.id)}
        </div>
        <div class="project-info">
          <div class="project-head">
            <h3 class="project-title">${p.title}</h3>
            <span class="project-year mono">${p.year}</span>
          </div>
          <p class="project-desc">${p.summary}</p>
          <div class="project-repos">
            ${p.repos.map((r) => `
              <a href="${r.url}" target="_blank" rel="noopener noreferrer" class="repo-pill ${r.live ? "repo-pill--live" : ""}" onclick="event.stopPropagation()">
                ${r.live ? '<span class="live-dot" aria-hidden="true"></span>' : ""}
                <span>${r.label}</span>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>
              </a>`).join("")}
          </div>
          <div class="project-foot">
            <div class="tag-row">
              ${p.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
            </div>
            <span class="project-arrow" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>
            </span>
          </div>
        </div>
      </article>`;
  }).join("");

  const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  grid.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("click", () => openProjectModal(card.dataset.id));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openProjectModal(card.dataset.id);
      }
    });

    if (supportsHover) {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -7;
        const ry = ((x / rect.width) - 0.5) * 7;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
        card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    }
  });

  observeReveals();
}

function renderTimeline() {
  const container = document.getElementById("timeline");
  if (!container) return;

  container.innerHTML = PORTFOLIO_DATA.milestones.map((m, idx) => `
    <article class="timeline-item reveal" style="--delay:${idx * 0.08}s">
      <div class="timeline-period mono">${m.period}</div>
      <div>
        <h3 class="timeline-role">${m.role}</h3>
        <div class="timeline-org">${m.org}</div>
        <p class="timeline-desc">${m.desc}</p>
      </div>
    </article>`).join("");

  observeReveals();
}

/* ==========================================================
   Project Detail Modal
   ========================================================== */

const modal = document.getElementById("projectModal");
const modalClose = document.getElementById("modalClose");

function openProjectModal(id) {
  const p = PORTFOLIO_DATA.projects.find((item) => item.id === id);
  if (!p || !modal) return;

  document.getElementById("modalVisual").innerHTML = buildMockup(p.variant, p.id);
  document.getElementById("modalYear").textContent = p.year;
  document.getElementById("modalCategory").textContent = CATEGORY_LABEL[p.category];
  document.getElementById("modalTitle").textContent = p.title;
  document.getElementById("modalSummary").textContent = p.summary;
  document.getElementById("modalHighlights").innerHTML = p.highlights.map((h) => `<li>${h}</li>`).join("");
  document.getElementById("modalTags").innerHTML = p.tags.map((t) => `<span class="tag">${t}</span>`).join("");

  const actionsEl = document.getElementById("modalActions");
  if (actionsEl) {
    actionsEl.innerHTML = `
      <div class="modal-repo-buttons">
        ${p.repos.map((r, i) => `
          <a href="${r.url}" target="_blank" rel="noopener noreferrer" class="btn ${i === 0 ? "btn-primary" : "btn-ghost"}">
            <span>${r.label}</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>
          </a>`).join("")}
      </div>
      <span class="mono modal-demo-note">${p.owner}</span>`;
  }

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

function closeProjectModal() {
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

modalClose?.addEventListener("click", closeProjectModal);
modal?.addEventListener("click", (e) => {
  if (e.target === modal) closeProjectModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeProjectModal();
});

/* ==========================================================
   RAG Chatbot Engine
   ========================================================== */

function retrieveRagAnswer(query) {
  const clean = query.trim();
  const lower = clean.toLowerCase();

  if (lower.startsWith("whatsapp:") || lower.startsWith("wa:")) {
    const customMsg = clean.replace(/^(whatsapp|wa):/i, "").trim() || "Hi Md Sifat Hossen, I would like to connect!";
    const waUrl = `https://wa.me/${PORTFOLIO_DATA.whatsappNumber}?text=${encodeURIComponent(customMsg)}`;
    return {
      answer: `Ready to send on WhatsApp: "${customMsg}". Click below to open WhatsApp directly.`,
      source: "RAG · WhatsApp Dispatch",
      links: [{ label: "Send on WhatsApp ↗", url: waUrl }]
    };
  }

  const tokens = lower.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  let best = null;
  let bestScore = 0;

  for (const chunk of RAG_KNOWLEDGE) {
    let score = 0;
    for (const kw of chunk.keywords) {
      if (lower.includes(kw)) score += 2;
      if (tokens.includes(kw)) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      best = chunk;
    }
  }

  if (best && bestScore > 0) {
    return best;
  }

  return {
    source: "RAG · Fallback Assistant",
    answer: "I can answer questions about Sifat’s projects (CivicAudit AI, Dengue Prediction, Agri Loan Risk), his RAG & AI Agents stack, Team Zulfikar, or help you send a direct WhatsApp message (try: \"whatsapp: Hi Sifat!\").",
    links: [
      { label: "Message on WhatsApp ↗", url: `https://wa.me/${PORTFOLIO_DATA.whatsappNumber}?text=${encodeURIComponent("Hi Md Sifat Hossen, I visited your portfolio!")}` }
    ]
  };
}

function initChatbot() {
  const bubble = document.getElementById("chatBubble");
  const panel = document.getElementById("chatPanel");
  const closeBtn = document.getElementById("chatClose");
  const messagesEl = document.getElementById("chatMessages");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatInput");

  if (!bubble || !panel || !messagesEl) return;

  function appendMsg(role, text, source = "", links = []) {
    const msg = document.createElement("div");
    msg.className = `chat-msg chat-msg--${role}`;
    msg.textContent = text;

    if (links.length) {
      const linksRow = document.createElement("div");
      linksRow.className = "chat-links";
      links.forEach((l) => {
        const a = document.createElement("a");
        a.className = "chat-link-btn";
        a.href = l.url;
        if (l.download) {
          a.setAttribute("download", l.download);
        } else {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        a.textContent = l.label;
        linksRow.appendChild(a);
      });
      msg.appendChild(linksRow);
    }

    if (source) {
      const src = document.createElement("span");
      src.className = "chat-source";
      src.textContent = source;
      msg.appendChild(src);
    }

    messagesEl.appendChild(msg);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  appendMsg(
    "bot",
    "Hi! I’m Sifat’s portfolio RAG assistant. Ask me about his projects, AI & RAG stack, Team Zulfikar, or message him directly on WhatsApp.",
    "RAG · Ready"
  );

  function toggleChat(forceOpen) {
    const isOpen = forceOpen !== undefined ? forceOpen : !panel.classList.contains("is-open");
    panel.classList.toggle("is-open", isOpen);
    panel.setAttribute("aria-hidden", String(!isOpen));
    bubble.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) setTimeout(() => input?.focus(), 120);
  }

  bubble.addEventListener("click", () => toggleChat());
  closeBtn?.addEventListener("click", () => toggleChat(false));

  function handleQuery(text) {
    if (!text.trim()) return;
    appendMsg("user", text);
    const res = retrieveRagAnswer(text);
    setTimeout(() => {
      appendMsg("bot", res.answer, res.source, res.links || []);
    }, 180);
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = input?.value.trim() || "";
    if (!val) return;
    input.value = "";
    handleQuery(val);
  });

  document.querySelectorAll(".chat-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      handleQuery(chip.dataset.prompt || chip.textContent);
    });
  });
}

/* ==========================================================
   Scroll Reveals & Learning Bars
   ========================================================== */

let revealObserver;

function observeReveals() {
  const items = document.querySelectorAll(".reveal:not(.is-visible)");
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
  }
  items.forEach((el) => revealObserver.observe(el));
}

function observeLearningBars() {
  const bars = document.querySelectorAll(".learning-fill[data-progress]");
  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const bar = entry.target;
      bar.style.width = `${bar.dataset.progress}%`;
      barObserver.unobserve(bar);
    });
  }, { threshold: 0.35 });

  bars.forEach((b) => barObserver.observe(b));
}

/* ==========================================================
   Live Dhaka Clock
   ========================================================== */

function updateClock() {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
  const text = `${formatter.format(new Date())} BDT`;
  const clockEl = document.getElementById("localClock");
  const mobileClock = document.getElementById("mobileClock");
  if (clockEl) clockEl.textContent = text;
  if (mobileClock) mobileClock.textContent = text.slice(0, 5) + " BDT";
}

/* ==========================================================
   Scroll, Magnetic Buttons, Parallax Portrait & Glow
   ========================================================== */

function initScrollEffects() {
  const header = document.getElementById("siteHeader");
  const bar = document.getElementById("scrollProgress");
  window.addEventListener("scroll", () => {
    const scrolled = window.scrollY;
    header?.classList.toggle("is-scrolled", scrolled > 24);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar && max > 0) bar.style.width = `${(scrolled / max) * 100}%`;
  }, { passive: true });
}

function initCursorAndPortrait() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const glow = document.getElementById("cursorGlow");
  window.addEventListener("mousemove", (e) => {
    if (glow) {
      glow.classList.add("is-active");
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    }
  }, { passive: true });

  const frame = document.getElementById("portraitFrame");
  if (frame) {
    frame.addEventListener("mousemove", (e) => {
      const rect = frame.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      frame.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
    });
    frame.addEventListener("mouseleave", () => {
      frame.style.transform = "";
    });
  }

  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.16;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });
}

/* ==========================================================
   Filters, Mobile Menu & WhatsApp Contact Form
   ========================================================== */

function initControls() {
  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      currentFilter = tab.dataset.filter || "all";
      renderProjects();
    });
  });

  const menuToggle = document.getElementById("menuToggle");
  const drawer = document.getElementById("mobileDrawer");
  menuToggle?.addEventListener("click", () => {
    const open = drawer.classList.toggle("is-open");
    menuToggle.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    drawer.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("menu-open", open);
  });
  drawer?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      drawer.classList.remove("is-open");
      menuToggle?.classList.remove("is-open");
      menuToggle?.setAttribute("aria-expanded", "false");
      drawer.setAttribute("aria-hidden", "true");
      document.body.classList.remove("menu-open");
    });
  });

  const copyBtn = document.getElementById("copyEmailBtn");
  const copyBadge = document.getElementById("copyBadge");
  copyBtn?.addEventListener("click", async () => {
    const email = copyBtn.dataset.email || PORTFOLIO_DATA.email;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const tmp = document.createElement("textarea");
      tmp.value = email;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand("copy");
      tmp.remove();
    }
    if (copyBadge) {
      copyBadge.textContent = "COPIED";
      setTimeout(() => {
        copyBadge.textContent = "COPY";
      }, 2000);
    }
  });

  const waDirectBtn = document.getElementById("whatsappDirectBtn");
  const cleanWa = PORTFOLIO_DATA.whatsappNumber.replace(/\D/g, "");
  if (waDirectBtn && cleanWa.length >= 10) {
    waDirectBtn.href = `https://wa.me/${cleanWa}?text=${encodeURIComponent("Hi Md Sifat Hossen, I visited your portfolio and would like to connect!")}`;
  }

  const form = document.getElementById("contactForm");
  const feedback = document.getElementById("formFeedback");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const msg = form.message.value.trim();

    if (!name || !email || !email.includes("@") || msg.length < 4) {
      feedback.className = "form-feedback";
      feedback.textContent = "Please fill in your name, a valid email, and a short message.";
      return;
    }

    const composed = `Hello Md Sifat Hossen,\n\nName: ${name}\nEmail: ${email}\nMessage: ${msg}`;
    const waUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(composed)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");

    feedback.className = "form-feedback is-success";
    feedback.textContent = "Opening WhatsApp with your message...";
    form.reset();
  });
}

/* ==========================================================
   Boot
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("yearNow");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  document.documentElement.setAttribute("data-theme", "dark");
  localStorage.removeItem("sh-theme");

  renderProjects();
  renderTimeline();
  initControls();
  initChatbot();
  initScrollEffects();
  initCursorAndPortrait();
  observeReveals();
  updateClock();
  setInterval(updateClock, 1000);

  const veil = document.getElementById("introVeil");
  setTimeout(() => {
    veil?.classList.add("is-done");
    document.body.classList.add("is-ready");
  }, 550);
});
