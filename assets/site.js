/* ==========================================================================
   Time Series Agents — All-White Apple Minimalist Companion Engine
   Pure vanilla JS (zero dependencies), light studio Canvas 2D constellation,
   tactile 3D Poker Paper Cards, and live GitHub Stars telemetry.
   ========================================================================== */

(() => {
  const REPO_SLUG = "PoorOtterBob/Time-Series-Agents-Survey";

  const LAYER_META = {
    LLM: {
      name: "LLM Side",
      role: "CALLER · MODEL ADAPTATION",
      color: "#b87e14",
      tint: "rgba(184, 126, 20, 0.12)",
      works: 46,
      modules: 93,
      doubling: "9.2 mo",
      desc: "Modifies the caller via continuous encoders, prefix tokens, instruction tuning, or RL policies. Time series foundation models act as callable harness tools.",
      vocab: ["Representation Alignment (21)", "Instruction & Reasoning (60)", "Workflow Learning (27)"],
      spotlights: ["zhengaeromosaic", "chatts2025", "jin2024timellm", "timer12025"],
    },
    GH: {
      name: "General Harness",
      role: "REUSE · DOMAIN-INDEPENDENT RUNTIME",
      color: "#2558c4",
      tint: "rgba(37, 88, 196, 0.12)",
      works: 62,
      modules: 92,
      doubling: "7.3 mo",
      desc: "Domain-independent runtime scaffolding for execution loops, memory, tool calling, orchestration, and optimization—reusable across domains.",
      vocab: ["Interface & Interaction", "Memory & Context", "Tools & Execution", "Planning & Orchestration", "Optimization"],
      spotlights: ["aion2026", "tsagent2025", "tsreasoner2026", "metacaster2026"],
    },
    GTS: {
      name: "General Time Series Harness",
      role: "ADAPT · SHARED TEMPORAL SEMANTICS",
      color: "#167a72",
      tint: "rgba(22, 122, 114, 0.12)",
      works: 67,
      modules: 97,
      doubling: "5.7 mo",
      desc: "Fastest-growing layer. Enforces temporal order, units, numerical precision workspaces, and point-in-time cutoffs (v ≤ τ) across tasks.",
      vocab: ["Data Management", "Temporal Processing", "Context & Memory", "Temporal Validation (v ≤ τ)"],
      spotlights: ["timeclaw2026harness", "tsflab2026", "timesageev2026", "worldreasoner2026"],
    },
    TSK: {
      name: "Task-Specific Harness",
      role: "REDESIGN · TASK OUTPUT CONTRACT",
      color: "#c0522e",
      tint: "rgba(192, 82, 46, 0.12)",
      works: 138,
      modules: 325,
      doubling: "6.9 mo",
      desc: "Procedures bound to a concrete cell of the 4 × 2 task grid—forecast model selection, anomaly thresholds, diagnosis loops, or decision rules.",
      vocab: ["Regression (15● / 74▶)", "Classification (65● / 15▶)", "Generation (40● / 0▶)", "Decision (0● / 46▶)"],
      spotlights: ["timeseriesscientist2025", "lastmile2026", "castfsr2026", "tradingagents2024"],
    },
  };

  const ROLE_SUIT = {
    feedback_driven_agent: { symbol: "♠", label: "Feedback Agent", short: "Feedback", shape: "circle" },
    fixed_workflow:        { symbol: "♦", label: "Fixed Workflow", short: "Fixed",    shape: "diamond" },
    llm_side_technique:    { symbol: "♣", label: "LLM-Side",       short: "LLM-Side", shape: "hex" },
    resource:              { symbol: "♥", label: "Benchmark / Resource", short: "Resource", shape: "square" },
  };

  const CELL_LABELS = {
    "regression:before":     { mode: "Regression",      dir: "Observed ●", name: "Imputation & estimation" },
    "regression:after":      { mode: "Regression",      dir: "After τ ▶",  name: "Value forecasting" },
    "classification:before": { mode: "Classification",  dir: "Observed ●", name: "Classification & detection" },
    "classification:after":  { mode: "Classification",  dir: "After τ ▶",  name: "Event forecasting" },
    "generation:before":     { mode: "Generation",      dir: "Observed ●", name: "QA, explanation & synthesis" },
    "generation:after":      { mode: "Generation",      dir: "After τ ▶",  name: "Projection" },
    "decision:before":       { mode: "Decision Making", dir: "Observed ●", name: "Hindsight decision" },
    "decision:after":        { mode: "Decision Making", dir: "After τ ▶",  name: "Advisory & control" },
  };

  const CELL_SHORT = {
    "regression:before": "Reg●",
    "regression:after": "Reg▶",
    "classification:before": "Cls●",
    "classification:after": "Cls▶",
    "generation:before": "Gen●",
    "generation:after": "Gen▶",
    "decision:before": "Dec●",
    "decision:after": "Dec▶",
  };

  const CURATED_OPENING_HAND = [
    "zhengaeromosaic",
    "jin2024timellm",
    "chatts2025",
    "timeseriesscientist2025",
    "timeclaw2026harness",
    "aion2026",
    "tsflab2026",
  ];

  const state = {
    cards: [],
    cardMap: new Map(),
    graph: null,
    nodeById: new Map(),
    citesOut: new Map(),
    citesIn: new Map(),
    simAdj: new Map(),

    activeFormulaLayer: "LLM",
    chartMode: "cumulative",

    deckSearch: "",
    deckLayer: "ALL",
    deckCell: null,
    deckView: "hand",
    filteredCards: [],
    handIndices: [],
    handPage: 0,
    flippedIds: new Set(),

    gLayout: "constellation",
    gEdges: "citations",
    gLayer: "ALL",
    gSearch: "",
    gHover: -1,
    gSelected: -1,
    gDragNode: -1,
    gPanning: false,
    gScale: 1,
    gTx: 0,
    gTy: 0,
    gAnim: [],
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function init() {
    initCopyButtons();
    fetchGitHubStats();

    try {
      const [cardsRes, graphRes] = await Promise.all([
        fetch("data/paper_cards.json"),
        fetch("data/paper_graph.json"),
      ]);
      if (!cardsRes.ok || !graphRes.ok) throw new Error("Failed to load JSON data");
      const [cards, graph] = await Promise.all([cardsRes.json(), graphRes.json()]);

      state.cards = cards;
      state.graph = graph;
      cards.forEach((c) => state.cardMap.set(c.citation.key, c));
      graph.nodes.forEach((n) => {
        state.nodeById.set(n.id, n);
        state.citesOut.set(n.idx, []);
        state.citesIn.set(n.idx, []);
        state.simAdj.set(n.idx, []);
      });
      graph.citations.forEach(([u, v]) => {
        state.citesOut.get(u).push(v);
        state.citesIn.get(v).push(u);
      });
      graph.similarities.forEach(([u, v, w]) => {
        state.simAdj.get(u).push({ idx: v, w });
        state.simAdj.get(v).push({ idx: u, w });
      });

      $("#statWorks").textContent = graph.meta.works;
      $("#statModules").textContent = graph.meta.modules;
      $("#statCitations").textContent = graph.meta.citation_edges;
      $("#statLinks").textContent = graph.meta.official_links;

      initFormulaExplorer();
      renderGrowthChart();
      renderEvalRings();
      renderTaskMatrix();
      initDeck();
      initGraph();
    } catch (err) {
      console.error(err);
      $("#deckStatusText").textContent = "Unable to load data/paper_cards.json.";
    }
  }

  async function fetchGitHubStats() {
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO_SLUG}`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) return;
      const repo = await res.json();
      const stars = repo.stargazers_count ?? 0;
      const forks = repo.forks_count ?? 0;
      $("#navStarCount").textContent = stars.toLocaleString();
      $("#heroStarVal").textContent = `★ ${stars.toLocaleString()}`;
      $("#heroStarSub").textContent = `Stars · ${forks.toLocaleString()} Forks`;
    } catch {
      $("#heroStarVal").textContent = "★ Open";
      $("#heroStarSub").textContent = "GitHub";
    }
  }

  function initCopyButtons() {
    document.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-copy]");
      if (!btn) return;
      try {
        await navigator.clipboard.writeText(btn.getAttribute("data-copy"));
        const target = btn.classList.contains("prompt-item") ? btn.querySelector(".prompt-copy") : btn;
        const orig = target.textContent;
        target.textContent = "Copied ✓";
        setTimeout(() => (target.textContent = orig), 1400);
      } catch {
        // Ignore
      }
    });
  }

  /* ------------------------------------------------------------------------
     Formula Explorer
     ------------------------------------------------------------------------ */

  function initFormulaExplorer() {
    $$(".term-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.activeFormulaLayer = chip.dataset.layer;
        $$(".term-chip").forEach((c) => {
          const on = c.dataset.layer === state.activeFormulaLayer;
          c.classList.toggle("active", on);
          c.setAttribute("aria-selected", on ? "true" : "false");
        });
        renderFormulaDetail();
      });
    });
    renderFormulaDetail();
  }

  function renderFormulaDetail() {
    const lay = state.activeFormulaLayer;
    const m = LAYER_META[lay];
    const spotHtml = m.spotlights
      .map((key) => {
        const c = state.cardMap.get(key);
        if (!c) return "";
        return `<button class="spotlight-btn" data-open-card="${esc(key)}"><span style="color:${m.color}">♠</span>${esc(c.work)}</button>`;
      })
      .join("");

    $("#formulaDetail").innerHTML = `
      <div class="fd-left">
        <span class="fd-tag" style="background:${m.tint};color:${m.color}">${esc(m.role)}</span>
        <h3>${esc(m.name)}</h3>
        <p>${esc(m.desc)}</p>
        <div class="chip-row">
          ${m.vocab.map((v) => `<span class="soft-tag">${esc(v)}</span>`).join("")}
        </div>
      </div>
      <div class="fd-right">
        <div class="fd-kpis">
          <div class="fd-kpi"><strong style="color:${m.color}">${m.works}</strong><span>Works</span></div>
          <div class="fd-kpi"><strong>${m.modules}</strong><span>Modules</span></div>
          <div class="fd-kpi"><strong>${m.doubling}</strong><span>Doubling</span></div>
        </div>
        <div class="chip-row">${spotHtml}</div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     Light-Mode SVG Growth Chart, Eval Rings, Task Grid
     ------------------------------------------------------------------------ */

  function renderGrowthChart() {
    const q = state.graph.quarterly;
    const wrap = $("#growthChartWrap");
    const legend = $("#growthChartLegend");

    $$("#chartModeToggle .seg-btn").forEach((btn) => {
      btn.onclick = () => {
        state.chartMode = btn.dataset.mode;
        $$("#chartModeToggle .seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderGrowthChart();
      };
    });

    const W = 720, H = 232;
    const pad = { l: 38, r: 20, t: 16, b: 28 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;
    const n = q.labels.length;

    if (state.chartMode === "cumulative") {
      legend.style.display = "flex";
      const maxY = 150;
      const xAt = (i) => pad.l + (i / (n - 1)) * pw;
      const yAt = (v) => pad.t + ph - (v / maxY) * ph;

      const gridLines = [0, 50, 100, 150]
        .map(
          (v) => `
          <line x1="${pad.l}" y1="${yAt(v)}" x2="${W - pad.r}" y2="${yAt(v)}" stroke="rgba(0,0,0,0.08)" stroke-dasharray="3 4"/>
          <text x="${pad.l - 8}" y="${yAt(v) + 4}" text-anchor="end" fill="#86868b" font-size="11">${v}</text>
        `
        )
        .join("");

      const xLabels = q.labels
        .map((lab, i) =>
          i % 2 === 0 || i === n - 1
            ? `<text x="${xAt(i)}" y="${H - 6}" text-anchor="middle" fill="#86868b" font-size="10.5">${lab}</text>`
            : ""
        )
        .join("");

      const series = [
        { key: "LLM", color: "#b87e14" },
        { key: "GH", color: "#2558c4" },
        { key: "GTS", color: "#167a72" },
        { key: "TSK", color: "#c0522e" },
      ];

      const paths = series
        .map(({ key, color }) => {
          const vals = q.cumulative[key];
          const pts = vals.map((v, i) => `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`).join(" L ");
          const lastX = xAt(n - 1);
          const lastY = yAt(vals[n - 1]);
          return `
            <path d="M ${pts}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="${lastX}" cy="${lastY}" r="4.2" fill="${color}" stroke="#ffffff" stroke-width="2"/>
          `;
        })
        .join("");

      wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;overflow:visible">${gridLines}${xLabels}${paths}</svg>`;
    } else {
      legend.style.display = "none";
      const maxY = 35;
      const bw = (pw / n) * 0.62;
      const xAt = (i) => pad.l + (i + 0.5) * (pw / n);
      const yAt = (v) => pad.t + ph - (v / maxY) * ph;

      const gridLines = [0, 10, 20, 30]
        .map(
          (v) => `
          <line x1="${pad.l}" y1="${yAt(v)}" x2="${W - pad.r}" y2="${yAt(v)}" stroke="rgba(0,0,0,0.08)" stroke-dasharray="3 4"/>
          <text x="${pad.l - 8}" y="${yAt(v) + 4}" text-anchor="end" fill="#86868b" font-size="11">${v}</text>
        `
        )
        .join("");

      const bars = q.new_works
        .map((v, i) => {
          const x = xAt(i) - bw / 2;
          const y = yAt(v);
          const h = pad.t + ph - y;
          return `
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(h, 1).toFixed(1)}" rx="6" fill="url(#barGrad)"/>
            <text x="${xAt(i).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" fill="#1d1d1f" font-size="10.5" font-weight="600">${v}</text>
            <text x="${xAt(i).toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="#86868b" font-size="10">${q.labels[i]}</text>
          `;
        })
        .join("");

      wrap.innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;overflow:visible">
          <defs>
            <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0071e3"/>
              <stop offset="100%" stop-color="#167a72"/>
            </linearGradient>
          </defs>
          ${gridLines}${bars}
        </svg>
      `;
    }
  }

  function renderEvalRings() {
    const items = [
      { label: "Task", pct: 95, count: "155", color: "#2558c4" },
      { label: "Temporal", pct: 64, count: "105", color: "#167a72" },
      { label: "Process", pct: 40, count: "66", color: "#b87e14" },
      { label: "Decision", pct: 20, count: "32", color: "#c0522e" },
    ];
    const r = 19, c = 2 * Math.PI * r;
    $("#evalRings").innerHTML = items
      .map((it) => {
        const dash = ((it.pct / 100) * c).toFixed(1);
        return `
          <div class="ring-item">
            <svg class="ring-svg" viewBox="0 0 50 50">
              <circle cx="25" cy="25" r="${r}" fill="none" stroke="rgba(0,0,0,0.08)" stroke-width="5"/>
              <circle cx="25" cy="25" r="${r}" fill="none" stroke="${it.color}" stroke-width="5"
                stroke-linecap="round" stroke-dasharray="${dash} ${c.toFixed(1)}" transform="rotate(-90 25 25)"/>
            </svg>
            <div class="ring-meta">
              <strong style="color:${it.color}">${it.pct}%</strong>
              <span>${esc(it.label)}</span>
              <small>${it.count} / 163</small>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderTaskMatrix() {
    const counts = state.graph.cell_counts;
    const rows = [
      ["regression", "Regression"],
      ["classification", "Classification"],
      ["generation", "Generation"],
      ["decision", "Decision"],
    ];

    let html = `
      <div class="tm-head">Mode</div>
      <div class="tm-head">Observed (●)</div>
      <div class="tm-head">After τ (▶)</div>
    `;

    for (const [mode, label] of rows) {
      html += `<div class="tm-row-label">${label}</div>`;
      for (const dir of ["before", "after"]) {
        const key = `${mode}:${dir}`;
        const n = counts[key] ?? 0;
        const meta = CELL_LABELS[key];
        const empty = n === 0;
        html += `
          <button class="tm-cell ${empty ? "is-empty" : ""}" data-cell-jump="${key}" ${empty ? "disabled" : ""}>
            <span class="tm-cell-name">${esc(meta.name)}</span>
            <span class="tm-cell-count">${empty ? "0 · Open" : n}</span>
          </button>
        `;
      }
    }

    $("#taskMatrix").innerHTML = html;
    $$("[data-cell-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.deckCell = btn.dataset.cellJump;
        state.deckLayer = "ALL";
        state.deckSearch = "";
        $("#deckSearch").value = "";
        $$("#layerFilters .seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.layer === "ALL"));
        applyDeckFilter(false);
        $("#deck").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Poker-Style Paper Card Deck
     ------------------------------------------------------------------------ */

  function initDeck() {
    $("#deckSearch").addEventListener("input", (e) => {
      state.deckSearch = e.target.value.trim().toLowerCase();
      applyDeckFilter(false);
    });

    $$("#layerFilters .seg-btn").forEach((b) => {
      b.addEventListener("click", () => {
        state.deckLayer = b.dataset.layer;
        $$("#layerFilters .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
        applyDeckFilter(false);
      });
    });

    $$("#deckViewToggle .seg-btn").forEach((b) => {
      b.addEventListener("click", () => {
        state.deckView = b.dataset.view;
        $$("#deckViewToggle .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
        renderDeck();
      });
    });

    $("#btnShuffle").addEventListener("click", () => {
      state.flippedIds.clear();
      const pool = state.filteredCards.map((_, i) => i);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      state.handIndices = pool.slice(0, 7);
      renderDeck();
    });

    $("#btnFlipAll").addEventListener("click", () => {
      const visible = getVisibleCards();
      const allFlipped = visible.every((c) => state.flippedIds.has(c.citation.key));
      visible.forEach((c) => (allFlipped ? state.flippedIds.delete(c.citation.key) : state.flippedIds.add(c.citation.key)));
      renderDeck();
    });

    $("#btnPrevHand").addEventListener("click", () => {
      const pages = Math.max(1, Math.ceil(state.filteredCards.length / 7));
      state.handPage = (state.handPage - 1 + pages) % pages;
      state.handIndices = [];
      state.flippedIds.clear();
      renderDeck();
    });

    $("#btnNextHand").addEventListener("click", () => {
      const pages = Math.max(1, Math.ceil(state.filteredCards.length / 7));
      state.handPage = (state.handPage + 1) % pages;
      state.handIndices = [];
      state.flippedIds.clear();
      renderDeck();
    });

    document.addEventListener("click", (e) => {
      const openBtn = e.target.closest("[data-open-card]");
      if (openBtn) {
        e.stopPropagation();
        openCardModal(openBtn.dataset.openCard);
      }
    });

    $("#cardModal").addEventListener("click", (e) => {
      if (e.target === $("#cardModal")) closeCardModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeCardModal();
    });

    applyDeckFilter(true);
  }

  function applyDeckFilter(useCuratedOpening) {
    const q = state.deckSearch;
    const lay = state.deckLayer;
    const cell = state.deckCell;

    state.filteredCards = state.cards
      .filter((c) => {
        const nd = state.nodeById.get(c.citation.key);
        if (lay !== "ALL" && !(nd && nd.layers.includes(lay))) return false;
        if (cell && !(nd && nd.cells.includes(cell))) return false;
        if (q) {
          const mods = c.module_level_contributions.modules;
          const hay = [
            c.work,
            c.citation.key,
            c.citation.title,
            nd ? nd.venue : "",
            c.claim.summary,
            ...mods.map((m) => `${m.name} ${(m.evidence || []).map((ev) => ev.quote).join(" ")}`),
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ma = a.publication.public_month || "";
        const mb = b.publication.public_month || "";
        return mb !== ma ? mb.localeCompare(ma) : a.work.localeCompare(b.work);
      });

    state.handPage = 0;
    state.flippedIds.clear();

    if (useCuratedOpening && !q && lay === "ALL" && !cell) {
      const idxMap = new Map(state.filteredCards.map((c, i) => [c.citation.key, i]));
      state.handIndices = CURATED_OPENING_HAND.map((k) => idxMap.get(k)).filter((v) => v !== undefined);
    } else {
      state.handIndices = [];
    }

    renderDeck();
  }

  function getVisibleCards() {
    if (state.deckView === "grid") return state.filteredCards;
    if (state.handIndices.length) return state.handIndices.map((i) => state.filteredCards[i]).filter(Boolean);
    const start = state.handPage * 7;
    return state.filteredCards.slice(start, start + 7);
  }

  function renderDeck() {
    const stage = $("#cardStage");
    const total = state.filteredCards.length;
    const visible = getVisibleCards();

    const cellWrap = $("#activeCellWrap");
    if (state.deckCell) {
      const meta = CELL_LABELS[state.deckCell];
      cellWrap.innerHTML = `<button class="active-cell-chip" id="clearCellBtn">${esc(meta.mode)} · ${esc(meta.dir)} ✕</button>`;
      $("#clearCellBtn").onclick = () => {
        state.deckCell = null;
        applyDeckFilter(false);
      };
    } else {
      cellWrap.innerHTML = "";
    }

    if (state.deckView === "hand") {
      stage.className = "poker-hand";
      const pages = Math.max(1, Math.ceil(total / 7));
      $("#deckStatusText").textContent = state.handIndices.length
        ? `${visible.length} of ${total} works`
        : `Hand ${state.handPage + 1} / ${pages} · ${total} works`;
    } else {
      stage.className = "deck-grid";
      $("#deckStatusText").textContent = `${total} works`;
    }

    if (!visible.length) {
      stage.innerHTML = `<div style="padding:56px 20px;text-align:center;color:#86868b">No matching Paper Cards.</div>`;
      return;
    }

    const mid = (visible.length - 1) / 2;
    stage.innerHTML = visible
      .map((card, i) => {
        const key = card.citation.key;
        const nd = state.nodeById.get(key) || {
          primary_layer: "TSK",
          layers: ["TSK"],
          cells: [],
          venue: "",
          in_citations: 0,
        };
        const layColor = (LAYER_META[nd.primary_layer] || LAYER_META.TSK).color;
        const suit = ROLE_SUIT[card.role_of_work] || ROLE_SUIT.feedback_driven_agent;
        const mods = card.module_level_contributions.modules;
        const flipped = state.flippedIds.has(key);

        const delta = i - mid;
        const fanRot = (delta * 4.5).toFixed(1);
        const arcY = (Math.abs(delta) * Math.abs(delta) * 4.6).toFixed(1);

        const ev = card.evaluation_evidence || {};
        const evalOrder = ["process_validity", "temporal_validity", "task_performance", "decision_utility"];
        const dots = evalOrder
          .map((ek) => `<i class="eval-dot ${ev[ek] && ev[ek].present ? "on" : ""}"></i>`)
          .join("");

        const firstQuote = mods.find((m) => m.evidence && m.evidence[0] && m.evidence[0].quote)?.evidence[0];
        const repo = (card.official_resources || []).find((r) => r.kind === "repository") || (card.official_resources || [])[0];
        const cleanTitle = card.citation.title.replace(/[{}]/g, "");

        return `
          <div class="pcard-slot ${flipped ? "is-flipped" : ""}"
               data-card-key="${esc(key)}"
               style="--fan-rot:${fanRot}deg;--arc-y:${arcY}px;--z:${i + 1}">
            <div class="pcard-inner">
              <div class="pcard-face pcard-front">
                <div class="pcard-accent" style="background:${layColor}"></div>
                <div class="pcard-sheen"></div>
                <div class="pcard-corner">
                  <span class="suit-badge" style="color:${layColor}">
                    <span class="suit-symbol">${suit.symbol}</span>
                    <span>${mods.length}M</span>
                  </span>
                  <span class="pcard-date">${esc(card.publication.public_month || "")}</span>
                </div>
                <div class="pcard-work">${esc(card.work)}</div>
                <div class="pcard-venue">${esc(nd.venue || "Preprint")}</div>
                <div class="pcard-title">${esc(cleanTitle)}</div>
                <div class="pcard-tags">
                  ${nd.layers.map((l) => `<span class="layer-chip ${l}">${l}</span>`).join("")}
                  ${nd.cells.slice(0, 2).map((cl) => `<span class="cell-mini">${CELL_SHORT[cl] || cl}</span>`).join("")}
                </div>
                <div class="pcard-foot">
                  <span class="eval-dots">${dots}</span>
                  <span>${nd.in_citations > 0 ? `${nd.in_citations} cites` : "Flip ↻"}</span>
                </div>
              </div>

              <div class="pcard-face pcard-back">
                <div class="pcard-accent" style="background:${layColor}"></div>
                <div class="pcard-back-head">
                  <span class="pcard-back-name">${esc(card.work)}</span>
                  <span class="layer-chip ${nd.primary_layer}">${nd.primary_layer}</span>
                </div>
                <div class="pcard-back-claim">${esc(card.claim.summary)}</div>
                <div class="pcard-back-mods">
                  ${mods
                    .slice(0, 3)
                    .map(
                      (m) => `
                    <div class="pcard-mod-line">
                      <span class="layer-chip ${m.layer}" style="padding:1px 5px;font-size:9.5px">${m.layer}</span>
                      <span>${esc(m.name)}</span>
                    </div>`
                    )
                    .join("")}
                </div>
                ${firstQuote ? `<div class="pcard-back-quote">"${esc(firstQuote.quote.slice(0, 110))}…"</div>` : ""}
                <div class="pcard-back-actions">
                  <button class="pcard-btn accent" data-open-card="${esc(key)}">Full Card</button>
                  ${card.citation.landing_url ? `<a class="pcard-btn" href="${esc(card.citation.landing_url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Paper ↗</a>` : ""}
                  ${repo ? `<a class="pcard-btn" href="${esc(repo.url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Code ↗</a>` : ""}
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    $$(".pcard-slot", stage).forEach((slot) => {
      slot.addEventListener("click", (e) => {
        if (e.target.closest("a, button")) return;
        const k = slot.dataset.cardKey;
        if (state.flippedIds.has(k)) {
          state.flippedIds.delete(k);
          slot.classList.remove("is-flipped");
        } else {
          state.flippedIds.add(k);
          slot.classList.add("is-flipped");
        }
      });

      slot.addEventListener("mousemove", (e) => {
        const rect = slot.getBoundingClientRect();
        slot.style.setProperty("--mx", `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
        slot.style.setProperty("--my", `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Full Paper Card Inspector Modal
     ------------------------------------------------------------------------ */

  function openCardModal(key) {
    const card = state.cardMap.get(key);
    if (!card) return;
    const nd = state.nodeById.get(key);
    const suit = ROLE_SUIT[card.role_of_work] || ROLE_SUIT.feedback_driven_agent;
    const mods = card.module_level_contributions.modules;
    const ev = card.evaluation_evidence || {};
    const cleanTitle = card.citation.title.replace(/[{}]/g, "");

    const cites = nd ? (state.citesOut.get(nd.idx) || []).map((i) => state.graph.nodes[i]) : [];
    const citedBy = nd ? (state.citesIn.get(nd.idx) || []).map((i) => state.graph.nodes[i]) : [];

    const evalLabels = [
      ["process_validity", "Process Validity"],
      ["temporal_validity", "Temporal Validity"],
      ["task_performance", "Task Performance"],
      ["decision_utility", "Decision Utility"],
    ];

    const labelMap = {
      repository: "Code Repository",
      dataset: "Dataset",
      project: "Project Page",
      leaderboard: "Leaderboard",
      benchmark: "Benchmark",
      model: "Model Weights",
    };

    const cliCmd = `python3 scripts/query_cards.py --work ${key}`;

    $("#cardModalSheet").innerHTML = `
      <div class="modal-header">
        <div>
          <div class="modal-meta">
            <span class="layer-chip ${nd ? nd.primary_layer : "TSK"}">${suit.symbol} ${esc(suit.label)}</span>
            <span class="cell-mini">${esc(card.publication.public_month || "")}</span>
            ${nd && nd.venue ? `<span class="cell-mini">${esc(nd.venue)}</span>` : ""}
            <span class="cell-mini" style="font-family:var(--mono)">${esc(key)}</span>
          </div>
          <h3 class="modal-title" id="modalTitle">${esc(card.work)}</h3>
          <p class="modal-paper-title">${esc(cleanTitle)}</p>
        </div>
        <button class="modal-close" id="btnCloseModal" aria-label="Close">✕</button>
      </div>

      <div class="modal-links">
        ${card.citation.landing_url ? `<a class="btn btn-sm btn-primary" href="${esc(card.citation.landing_url)}" target="_blank" rel="noopener">Open Paper ↗</a>` : ""}
        ${(card.official_resources || [])
          .map((r) => {
            const lbl = labelMap[r.kind] || r.kind.replace(/_/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
            return `<a class="btn btn-sm btn-outline" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(lbl)} ↗</a>`;
          })
          .join("")}
        <button class="btn btn-sm btn-outline" data-copy="${esc(cliCmd)}">Copy CLI</button>
        ${nd ? `<button class="btn btn-sm btn-outline" id="btnJumpGraph">Show in Graph</button>` : ""}
      </div>

      <div class="modal-section">
        <h4>Summary</h4>
        <p class="modal-claim">${esc(card.claim.summary)}</p>
      </div>

      <div class="modal-section">
        <h4>Modules (${mods.length})</h4>
        <div class="module-list">
          ${mods
            .map((m) => {
              const tags = [
                ...(m.dimensions || []),
                ...(m.functions || []).map((f) => f.replace("_", " ")),
                ...(m.llm_route || []).map((r) => r.replace("_", " ")),
              ];
              const reuse =
                m.reuse_evidence && m.reuse_evidence.level && m.reuse_evidence.level !== "not_applicable"
                  ? `<span class="cell-mini">reuse: ${esc(m.reuse_evidence.level)}</span>`
                  : "";
              const ev0 = (m.evidence || [])[0];
              return `
                <div class="module-box">
                  <div class="module-box-top">
                    <span class="layer-chip ${m.layer}">${m.layer}</span>
                    <span class="module-box-name">${esc(m.name)}</span>
                    ${reuse}
                    <span class="module-box-id">${esc(m.id)}</span>
                  </div>
                  ${tags.length ? `<div class="pcard-tags" style="margin:0 0 7px">${tags.map((t) => `<span class="cell-mini">${esc(t)}</span>`).join("")}</div>` : ""}
                  ${m.scope_reason ? `<p class="module-reason">${esc(m.scope_reason)}</p>` : ""}
                  ${ev0 && ev0.quote ? `<blockquote class="module-quote">"${esc(ev0.quote)}"<cite>— ${esc(ev0.locator || "Source")}</cite></blockquote>` : ""}
                </div>
              `;
            })
            .join("")}
        </div>
      </div>

      <div class="modal-section">
        <h4>Evaluation Evidence</h4>
        <div class="eval-grid">
          ${evalLabels
            .map(([ek, label]) => {
              const item = ev[ek] || {};
              const on = !!item.present;
              return `
                <div class="eval-box ${on ? "present" : ""}">
                  <strong><span>${label}</span><span>${on ? "✓ Recorded" : "—"}</span></strong>
                  ${on && item.quote ? `<div style="color:#515154">${esc(item.quote.slice(0, 160))}${item.quote.length > 160 ? "…" : ""}</div>` : ""}
                </div>
              `;
            })
            .join("")}
        </div>
      </div>

      ${
        cites.length || citedBy.length
          ? `
        <div class="modal-section">
          <h4>In-Corpus Citations (${cites.length} Cites · ${citedBy.length} Cited By)</h4>
          <div class="modal-links">
            ${cites.map((n) => `<button class="btn btn-sm btn-outline" data-open-card="${esc(n.id)}">→ ${esc(n.work)}</button>`).join("")}
            ${citedBy.map((n) => `<button class="btn btn-sm btn-outline" data-open-card="${esc(n.id)}">← ${esc(n.work)}</button>`).join("")}
          </div>
        </div>
      `
          : ""
      }
    `;

    $("#btnCloseModal").onclick = closeCardModal;
    const jumpBtn = $("#btnJumpGraph");
    if (jumpBtn && nd) {
      jumpBtn.onclick = () => {
        closeCardModal();
        focusGraphNode(nd.idx);
        $("#connections").scrollIntoView({ behavior: "smooth" });
      };
    }

    $("#cardModal").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeCardModal() {
    $("#cardModal").classList.remove("open");
    document.body.style.overflow = "";
  }

  /* ------------------------------------------------------------------------
     Paper Connection Graph (Pure White Architectural Studio Canvas)
     ------------------------------------------------------------------------ */

  function initGraph() {
    const canvas = $("#paperGraphCanvas");
    const wrap = $("#graphCanvasWrap");
    const ctx = canvas.getContext("2d");
    const nodes = state.graph.nodes;

    state.gAnim = nodes.map((n) => ({ x: n.cx, y: n.cy }));

    let width = 1000, height = 610, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(300, rect.width);
      height = Math.max(400, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const worldToScreen = (wx, wy) => ({
      x: width / 2 + wx * width * 0.43 * state.gScale + state.gTx,
      y: height / 2 + wy * height * 0.40 * state.gScale + state.gTy,
    });

    const screenToWorld = (sx, sy) => ({
      x: (sx - width / 2 - state.gTx) / (width * 0.43 * state.gScale),
      y: (sy - height / 2 - state.gTy) / (height * 0.40 * state.gScale),
    });

    const nodeRadius = (nd) => 5.2 + Math.min(12.5, Math.sqrt(nd.in_citations) * 2.1 + nd.n_modules * 0.32);

    const drawShape = (x, y, r, shape) => {
      ctx.beginPath();
      if (shape === "circle") {
        ctx.arc(x, y, r, 0, Math.PI * 2);
      } else if (shape === "diamond") {
        const s = r * 1.26;
        ctx.moveTo(x, y - s);
        ctx.lineTo(x + s, y);
        ctx.lineTo(x, y + s);
        ctx.lineTo(x - s, y);
        ctx.closePath();
      } else if (shape === "hex") {
        const s = r * 1.14;
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k - Math.PI / 6;
          const px = x + s * Math.cos(a);
          const py = y + s * Math.sin(a);
          k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else {
        const s = r * 0.94;
        ctx.roundRect(x - s, y - s, s * 2, s * 2, 3.5);
      }
    };

    const hitTest = (sx, sy) => {
      let best = -1, bestD = Infinity;
      for (let i = nodes.length - 1; i >= 0; i--) {
        const p = worldToScreen(state.gAnim[i].x, state.gAnim[i].y);
        const r = nodeRadius(nodes[i]) * Math.max(0.85, Math.min(1.3, state.gScale)) + 5;
        const d = Math.hypot(sx - p.x, sy - p.y);
        if (d <= r && d < bestD) {
          bestD = d;
          best = i;
        }
      }
      return best;
    };

    const drawArrowCurve = (x1, y1, x2, y2, color, lineWidth, dashed, withArrow) => {
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const dx = x2 - x1, dy = y2 - y1;
      const dist = Math.hypot(dx, dy) || 1;
      const bend = Math.min(32, dist * 0.14);
      const cx = mx - (dy / dist) * bend;
      const cy = my + (dx / dist) * bend;

      ctx.save();
      ctx.beginPath();
      if (dashed) ctx.setLineDash([4, 4]);
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.stroke();

      if (withArrow && dist > 18) {
        const t = 0.84;
        const ax = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
        const ay = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
        const ang = Math.atan2(y2 - cy, x2 - cx);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax - 7 * Math.cos(ang - 0.42), ay - 7 * Math.sin(ang - 0.42));
        ctx.lineTo(ax - 7 * Math.cos(ang + 0.42), ay - 7 * Math.sin(ang + 0.42));
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.restore();
    };

    function renderFrame() {
      for (let i = 0; i < nodes.length; i++) {
        if (i === state.gDragNode) continue;
        const tx = state.gLayout === "timeline" ? nodes[i].tx : nodes[i].cx;
        const ty = state.gLayout === "timeline" ? nodes[i].ty : nodes[i].cy;
        state.gAnim[i].x += (tx - state.gAnim[i].x) * 0.12;
        state.gAnim[i].y += (ty - state.gAnim[i].y) * 0.12;
      }

      ctx.clearRect(0, 0, width, height);

      // Subtle architectural dot grid on white studio canvas
      if (state.gLayout === "timeline") {
        ctx.save();
        const bands = [
          ["LLM Side", -0.68, "#b87e14"],
          ["General Harness", -0.22, "#2558c4"],
          ["General TS", 0.22, "#167a72"],
          ["Task-Specific", 0.68, "#c0522e"],
        ];
        for (const [label, by, col] of bands) {
          const p = worldToScreen(-0.95, by);
          ctx.strokeStyle = "rgba(0,0,0,0.06)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, p.y);
          ctx.lineTo(width, p.y);
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.font = "600 11px -apple-system, sans-serif";
          ctx.fillText(label, 14, p.y - 10);
        }
        const yrs = [
          ["2023", -0.84],
          ["2024", -0.45],
          ["2025", 0.02],
          ["2026", 0.48],
        ];
        for (const [yr, bx] of yrs) {
          const p = worldToScreen(bx, -0.95);
          ctx.strokeStyle = "rgba(0,0,0,0.06)";
          ctx.beginPath();
          ctx.moveTo(p.x, 18);
          ctx.lineTo(p.x, height - 42);
          ctx.stroke();
          ctx.fillStyle = "#86868b";
          ctx.font = "600 11px -apple-system, sans-serif";
          ctx.fillText(yr, p.x + 6, 28);
        }
        ctx.restore();
      }

      const activeIdx = state.gHover >= 0 ? state.gHover : state.gSelected;
      const neighbors = new Set();
      if (activeIdx >= 0) {
        neighbors.add(activeIdx);
        (state.citesOut.get(activeIdx) || []).forEach((v) => neighbors.add(v));
        (state.citesIn.get(activeIdx) || []).forEach((u) => neighbors.add(u));
        if (state.gEdges !== "citations") {
          (state.simAdj.get(activeIdx) || []).forEach((s) => neighbors.add(s.idx));
        }
      }

      const matchesFilter = (nd) => {
        if (state.gLayer !== "ALL" && !nd.layers.includes(state.gLayer)) return false;
        if (state.gSearch && !`${nd.work} ${nd.title} ${nd.id}`.toLowerCase().includes(state.gSearch)) return false;
        return true;
      };

      const pts = state.gAnim.map((a) => worldToScreen(a.x, a.y));

      // Similarity links
      if (state.gEdges === "both" || state.gEdges === "similarity") {
        for (const [u, v] of state.graph.similarities) {
          const isFocus = activeIdx >= 0 && (u === activeIdx || v === activeIdx);
          if (activeIdx >= 0 && !isFocus) continue;
          drawArrowCurve(
            pts[u].x,
            pts[u].y,
            pts[v].x,
            pts[v].y,
            isFocus ? "rgba(109, 74, 255, 0.55)" : "rgba(0, 0, 0, 0.06)",
            isFocus ? 1.5 : 0.85,
            true,
            false
          );
        }
      }

      // Citation links
      if (state.gEdges === "citations" || state.gEdges === "both") {
        for (const [u, v] of state.graph.citations) {
          const isOut = activeIdx === u;
          const isIn = activeIdx === v;
          if (activeIdx >= 0 && !isOut && !isIn) continue;
          if (activeIdx < 0) {
            const keep = matchesFilter(nodes[u]) && matchesFilter(nodes[v]);
            ctx.beginPath();
            ctx.moveTo(pts[u].x, pts[u].y);
            ctx.lineTo(pts[v].x, pts[v].y);
            ctx.strokeStyle = keep ? "rgba(29, 29, 31, 0.10)" : "rgba(29, 29, 31, 0.02)";
            ctx.lineWidth = 0.85;
            ctx.stroke();
          } else if (isOut) {
            drawArrowCurve(pts[u].x, pts[u].y, pts[v].x, pts[v].y, "rgba(184, 126, 20, 0.90)", 1.9, false, true);
          } else if (isIn) {
            drawArrowCurve(pts[u].x, pts[u].y, pts[v].x, pts[v].y, "rgba(22, 122, 114, 0.90)", 1.9, false, true);
          }
        }
      }

      // Nodes
      for (let i = 0; i < nodes.length; i++) {
        const nd = nodes[i];
        const p = pts[i];
        const r = nodeRadius(nd) * Math.max(0.82, Math.min(1.32, Math.sqrt(state.gScale)));
        const col = (LAYER_META[nd.primary_layer] || LAYER_META.TSK).color;
        const shape = (ROLE_SUIT[nd.role] || ROLE_SUIT.feedback_driven_agent).shape;

        const pass = matchesFilter(nd);
        const dim = activeIdx >= 0 ? !neighbors.has(i) : !pass;
        const isMain = i === activeIdx;

        ctx.save();
        ctx.globalAlpha = dim ? 0.14 : 1;

        if ((isMain || nd.in_citations >= 8) && !dim) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, r + (isMain ? 8 : 4), 0, Math.PI * 2);
          ctx.fillStyle = `${col}${isMain ? "28" : "16"}`;
          ctx.fill();
        }

        drawShape(p.x, p.y, r, shape);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.lineWidth = isMain ? 2.4 : 1.3;
        ctx.strokeStyle = isMain ? "#1d1d1f" : "#ffffff";
        ctx.stroke();

        const showLabel =
          isMain ||
          (activeIdx >= 0 && neighbors.has(i)) ||
          (state.gSearch && pass) ||
          (activeIdx < 0 && pass && (nd.in_citations >= 7 || nd.id === "zhengaeromosaic"));

        if (showLabel) {
          ctx.font = `${isMain ? "700 12px" : "600 10.5px"} -apple-system, BlinkMacSystemFont, sans-serif`;
          ctx.textAlign = "center";
          // Clean white halo behind dark ink label
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
          ctx.strokeText(nd.work, p.x, p.y - r - 6);
          ctx.fillStyle = isMain ? "#000000" : "#1d1d1f";
          ctx.fillText(nd.work, p.x, p.y - r - 6);
        }
        ctx.restore();
      }

      requestAnimationFrame(renderFrame);
    }

    requestAnimationFrame(renderFrame);

    let dragStart = null;
    let moved = false;

    canvas.addEventListener("pointerdown", (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const hit = hitTest(sx, sy);
      dragStart = { sx, sy, tx: state.gTx, ty: state.gTy };
      moved = false;
      if (hit >= 0) state.gDragNode = hit;
      else state.gPanning = true;
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      if (state.gDragNode >= 0) {
        if (Math.hypot(sx - dragStart.sx, sy - dragStart.sy) > 3) moved = true;
        const w = screenToWorld(sx, sy);
        state.gAnim[state.gDragNode].x = w.x;
        state.gAnim[state.gDragNode].y = w.y;
        if (state.gLayout === "timeline") {
          nodes[state.gDragNode].tx = w.x;
          nodes[state.gDragNode].ty = w.y;
        } else {
          nodes[state.gDragNode].cx = w.x;
          nodes[state.gDragNode].cy = w.y;
        }
      } else if (state.gPanning) {
        if (Math.hypot(sx - dragStart.sx, sy - dragStart.sy) > 3) moved = true;
        state.gTx = dragStart.tx + (sx - dragStart.sx);
        state.gTy = dragStart.ty + (sy - dragStart.sy);
      } else {
        const hit = hitTest(sx, sy);
        state.gHover = hit;
        canvas.style.cursor = hit >= 0 ? "pointer" : "grab";
      }
    });

    canvas.addEventListener("pointerup", (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      if (!moved) {
        const hit = hitTest(sx, sy);
        if (hit >= 0) selectGraphNode(hit);
        else {
          state.gSelected = -1;
          $("#graphInspector").classList.add("is-hidden");
        }
      }
      state.gDragNode = -1;
      state.gPanning = false;
    });

    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        state.gScale = Math.max(0.55, Math.min(3.5, state.gScale * (e.deltaY < 0 ? 1.12 : 0.89)));
      },
      { passive: false }
    );

    $$("#graphLayoutToggle .seg-btn").forEach((b) => {
      b.onclick = () => {
        state.gLayout = b.dataset.layout;
        $$("#graphLayoutToggle .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
      };
    });

    $$("#graphEdgeToggle .seg-btn").forEach((b) => {
      b.onclick = () => {
        state.gEdges = b.dataset.edges;
        $$("#graphEdgeToggle .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
      };
    });

    $$("#graphLayerToggle .seg-btn").forEach((b) => {
      b.onclick = () => {
        state.gLayer = b.dataset.glayer;
        $$("#graphLayerToggle .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
      };
    });

    $("#graphSearch").addEventListener("input", (e) => {
      state.gSearch = e.target.value.trim().toLowerCase();
      if (state.gSearch.length >= 2) {
        const match = nodes.find((n) => `${n.work} ${n.id}`.toLowerCase().includes(state.gSearch));
        if (match) selectGraphNode(match.idx);
      }
    });

    $("#btnZoomIn").onclick = () => (state.gScale = Math.min(3.5, state.gScale * 1.25));
    $("#btnZoomOut").onclick = () => (state.gScale = Math.max(0.55, state.gScale * 0.8));
    $("#btnZoomReset").onclick = () => {
      state.gScale = 1;
      state.gTx = 0;
      state.gTy = 0;
      state.gSelected = -1;
      state.gSearch = "";
      $("#graphSearch").value = "";
      $("#graphInspector").classList.add("is-hidden");
    };
  }

  function focusGraphNode(idx) {
    state.gScale = 1.4;
    state.gTx = 0;
    state.gTy = 0;
    selectGraphNode(idx);
  }

  function selectGraphNode(idx) {
    state.gSelected = idx;
    const nd = state.graph.nodes[idx];
    const curX = state.gLayout === "timeline" ? nd.tx : nd.cx;
    if (curX > 0.35 && state.gTx > -90) state.gTx = -95;

    const card = state.cardMap.get(nd.id);
    const suit = ROLE_SUIT[nd.role] || ROLE_SUIT.feedback_driven_agent;
    const cites = (state.citesOut.get(idx) || []).map((i) => state.graph.nodes[i]);
    const citedBy = (state.citesIn.get(idx) || []).map((i) => state.graph.nodes[i]);
    const peers = (state.simAdj.get(idx) || []).map((s) => state.graph.nodes[s.idx]);

    const box = $("#graphInspector");
    box.innerHTML = `
      <div class="gi-head">
        <div>
          <span class="layer-chip ${nd.primary_layer}">${suit.symbol} ${nd.primary_layer} · ${esc(nd.month)}</span>
          <h4 class="gi-title">${esc(nd.work)}</h4>
        </div>
        <button class="gi-close" id="giCloseBtn" aria-label="Close">✕</button>
      </div>
      <div class="gi-sub">${esc(nd.title)}</div>
      <div class="gi-stats">
        <div class="gi-stat"><strong>${nd.n_modules}</strong><span>Modules</span></div>
        <div class="gi-stat"><strong style="color:var(--llm)">${cites.length}</strong><span>Cites</span></div>
        <div class="gi-stat"><strong style="color:var(--gts)">${citedBy.length}</strong><span>Cited By</span></div>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:6px">
        <button class="pcard-btn accent" data-open-card="${esc(nd.id)}">♠ Full Card</button>
        ${card && card.citation.landing_url ? `<a class="pcard-btn" href="${esc(card.citation.landing_url)}" target="_blank" rel="noopener" style="flex:0 0 auto;padding:0 12px">Paper ↗</a>` : ""}
      </div>
      <div class="gi-neighbors">
        ${cites.length ? `<h5>Cites (${cites.length})</h5><div class="gi-chip-list">${cites.slice(0, 8).map((n) => `<button class="gi-chip" data-gi-jump="${n.idx}">→ ${esc(n.work)}</button>`).join("")}</div>` : ""}
        ${citedBy.length ? `<h5>Cited By (${citedBy.length})</h5><div class="gi-chip-list">${citedBy.slice(0, 8).map((n) => `<button class="gi-chip" data-gi-jump="${n.idx}">← ${esc(n.work)}</button>`).join("")}</div>` : ""}
        ${peers.length ? `<h5>Architecture Peers</h5><div class="gi-chip-list">${peers.slice(0, 5).map((n) => `<button class="gi-chip" data-gi-jump="${n.idx}">≈ ${esc(n.work)}</button>`).join("")}</div>` : ""}
      </div>
    `;
    box.classList.remove("is-hidden");

    $("#giCloseBtn").onclick = () => {
      state.gSelected = -1;
      box.classList.add("is-hidden");
    };
    $$("[data-gi-jump]", box).forEach((b) => {
      b.onclick = () => selectGraphNode(Number(b.dataset.giJump));
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
