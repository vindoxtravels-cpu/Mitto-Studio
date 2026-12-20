/* VVISA Studio: discover → script → make → schedule → insights → remix. No build step. */
(() => {
  "use strict";
  const RV = window.ReelVideo,
    IG = window.IG,
    AI = window.AI,
    Tools = window.Tools,
    Voice = window.Voice,
    Helper = window.Helper;
  const THEMES = RV.THEMES,
    themeByName = RV.themeByName;

  /* ---------- icons ---------- */
  const ICON = {
    globe:
      '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
    compass:
      '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M16 4v16M3 9h5M3 15h5M16 9h5M16 15h5"/>',
    calendar:
      '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    heart:
      '<path d="M12 20s-7-4.4-9-9a5 5 0 019-3 5 5 0 019 3c-2 4.6-9 9-9 9z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
    sparkles:
      '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    play: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    refresh: '<path d="M20 11a8 8 0 10-2.3 5.7"/><path d="M20 4v7h-7"/>',
    camera:
      '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".8" fill="currentColor"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
    music:
      '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    users:
      '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 7M18 20a6 6 0 00-2.5-4.9"/>',
    userplus:
      '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0M19 8v6M16 11h6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    flame:
      '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .3 1.4 1 2 2 2 0-3-1-5 1-8z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    film2:
      '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M10 8.5v7l6-3.5z" fill="currentColor"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',
    wand: '<path d="M4 20L16 8M14 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>',
    brain:
      '<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 003 3h1V4zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-3 3h-1V4z"/>',
  };
  const svg = (n, s = 18) =>
    `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

  const STAGES = [
    {
      id: "feed",
      name: "Discover",
      icon: "compass",
      title: "Find what’s winning",
      sub: "Swipe through reels that are working in your niche, or paste a reel link to turn it into a script.",
    },
    {
      id: "script",
      name: "Scripts",
      icon: "pen",
      title: "Write it your way",
      sub: "Rework a winner into your own script. Paste a whole caption into a line and it splits itself.",
    },
    {
      id: "production",
      name: "Studio",
      icon: "film",
      title: "Make the video",
      sub: "Pick a style and effects, let Claude direct the scenes, then render a real video file.",
    },
    {
      id: "calendar",
      name: "Calendar",
      icon: "calendar",
      title: "Plan your week",
      sub: "Schedule each video, then link it to its live reel so Studio learns what works.",
    },
    {
      id: "analytics",
      name: "Insights",
      icon: "chart",
      title: "See what worked",
      sub: "Live numbers from one or many Instagram accounts, compared with the period before.",
    },
    {
      id: "carousels",
      name: "Remix",
      icon: "layers",
      title: "Remix your winners",
      sub: "Turn a winning video into a carousel and a batch of fresh hooks.",
    },
    {
      id: "compete",
      name: "Compete",
      icon: "users",
      title: "See where you stand",
      sub: "Your Instagram and Meta ads next to your competitors, week by week, and what your own ads brought in.",
    },
    {
      id: "brand",
      name: "Brand",
      icon: "globe",
      title: "Set up your brand",
      sub: "Read your website into a brand profile, check what search and AI see, and keep each of your brands separate.",
    },
  ];
  const FEED = [
    {
      id: 1,
      title: "Free trials are killing your SaaS",
      views: "2.4M",
      mult: 31,
      g: ["#0f766e", "#052e2b"],
      why: ["Hook in 1 s", "Names the enemy", "A number up front"],
    },
    {
      id: 2,
      title: "The pricing mistake everyone makes",
      views: "1.1M",
      mult: 14,
      g: ["#8b5cf6", "#2a1260"],
      why: ["Pattern interrupt", "Specific mistake", "Payoff in 10 s"],
    },
    {
      id: 3,
      title: "I replaced my agency with 3 agents",
      views: "880K",
      mult: 11,
      g: ["#d97706", "#3a1a03"],
      why: ["Bold claim", "Concrete number", "Open loop"],
    },
    {
      id: 4,
      title: "Stop selling AI tools. Sell the job.",
      views: "365K",
      mult: 21,
      g: ["#475569", "#0b1220"],
      why: ["Contrarian", "Clear audience", "One idea"],
    },
    {
      id: 5,
      title: "Steal 100 users from your competitor",
      views: "312K",
      mult: 18,
      g: ["#2563eb", "#0b1a4a"],
      why: ["Number up front", "Names the enemy", "Actionable"],
    },
    {
      id: 6,
      title: "Are vibe coded apps making money?",
      views: "174K",
      mult: 9.9,
      g: ["#be185d", "#2a0a1c"],
      why: ["Question hook", "Curiosity gap", "Timely"],
    },
  ];
  const PACES = { Calm: 2.2, Balanced: 2.6, Punchy: 3.2 };
  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const GRADS = [
    ["#8b5cf6", "#1e1b4b"],
    ["#059669", "#022c22"],
    ["#e11d48", "#3b0a16"],
    ["#0ea5e9", "#082f49"],
  ];

  /* ---------- helpers ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) =>
    String(t == null ? "" : t).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const words = Tools.words;
  const fmt = (n) =>
    n >= 1e6
      ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M"
      : n >= 1e3
        ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, "") + "K"
        : String(Math.round(n));
  const mmss = (s) =>
    `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
  const uid = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const slug = (t) =>
    String(t)
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase()
      .slice(0, 40) || "video";
  const ymd = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const parseDay = (s) => new Date(s + "T00:00:00");
  const time12 = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  };
  const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hash = (s) => {
    let h = 7;
    for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 2147483647;
    return h || 1;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shortTitle = (t) =>
    words(String(t).replace(/[.!?:]+$/, ""))
      .slice(0, 7)
      .join(" ") || "Untitled script";
  function toast(m) {
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = m;
    document.body.append(t);
    setTimeout(() => t.remove(), 2800);
  }
  function busy(btn, on, label) {
    if (!btn) return;
    if (on) {
      btn.dataset.label = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<span class="spin"></span> ${label || "Working…"}`;
    } else {
      btn.disabled = false;
      if (btn.dataset.label) btn.innerHTML = btn.dataset.label;
    }
  }

  function confetti(x = innerWidth / 2, y = innerHeight / 3) {
    if (reduced()) return;
    const c = $("#confetti");
    c.width = innerWidth;
    c.height = innerHeight;
    const ctx = c.getContext("2d");
    const cols = ["#8b5cf6", "#ec4899", "#f59e0b", "#22d3ee", "#34d399"];
    const ps = Array.from({ length: 100 }, () => ({
      x,
      y,
      vx: (Math.random() - 0.5) * 15,
      vy: -Math.random() * 15 - 4,
      r: Math.random() * 6 + 3,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.3,
      c: cols[(Math.random() * 5) | 0],
      life: 1,
    }));
    let last = performance.now();
    (function f(now) {
      const dt = Math.min(32, now - last) / 16;
      last = now;
      ctx.clearRect(0, 0, c.width, c.height);
      let alive = false;
      ps.forEach((p) => {
        p.vy += 0.35 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.life -= 0.012 * dt;
        if (p.life > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.c;
          ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
          ctx.restore();
        }
      });
      if (alive) requestAnimationFrame(f);
      else ctx.clearRect(0, 0, c.width, c.height);
    })(last);
  }

  /* ---------- state ---------- */
  const defaultProd = () => ({
    steps: [0, 0, 0, 0],
    render: 0,
    status: "idle",
    log: [],
    videoUrl: null,
  });
  const defaultState = () => ({
    v: 4,
    handle: "yourbrand",
    niche: "SaaS founders",
    stage: 0,
    saved: [],
    selectedSaved: null,
    skipped: [],
    history: [],
    customReels: [],
    scripts: [],
    activeId: null,
    posts: null,
    weekOffset: 0,
    selPost: null,
    statsPost: null,
    settings: { webhook: "", auth: "" },
    range: 30,
    igRange: 30,
    music: true,
    voiceTab: "edge",
    format: "all",
    kb: { docs: [], audience: "", tone: "" },
    insightsAcct: "",
    learn: { arms: {}, log: [] },
    compete: null,
    brand: null,
    brands: null,
  });
  let S;
  try {
    S = Object.assign(
      defaultState(),
      JSON.parse(localStorage.getItem("gr_state") || "{}"),
    );
  } catch (e) {
    S = defaultState();
  }
  if (!S.learn || !S.learn.arms) S.learn = { arms: {}, log: [] };
  /* the parts that belong to one brand (Brand page); run again after switching brands */
  function fixBrandParts() {
    if (!S.compete || typeof S.compete !== "object") S.compete = {};
    S.compete = Object.assign(
      {
        list: null, // null until the page first opens, then the starter list
        history: {},
        last: null,
        tab: "rivals",
        sort: "followers",
        adsAcct: "",
        adAccount: "",
        adAccounts: [],
        days: 7,
        res: null,
      },
      S.compete,
    );
    S.brand = Object.assign(window.Brand.blankKit(), S.brand || {});
    if (!S.kb || !Array.isArray(S.kb.docs))
      S.kb = { docs: [], audience: "", tone: "" };
    if (!S.handle) S.handle = "yourbrand";
  }
  fixBrandParts();
  const wps = (sc) => PACES[sc.style.pace] || 2.6;
  function normalizeScript(sc) {
    sc.style = sc.style || {};
    if (!PACES[sc.style.pace]) sc.style.pace = "Balanced";
    delete sc.style.format;
    if (!themeByName(sc.style.theme)) sc.style.theme = THEMES[0].name;
    sc.style.fx = Object.assign({}, RV.DEFAULT_FX, sc.style.fx || {});
    if (!Array.isArray(sc.dir)) sc.dir = [];
    const keep = sc.prod && sc.prod.status === "done" && sc.prod.videoUrl;
    sc.prod = keep ? sc.prod : defaultProd();
    return sc;
  }
  if (RV.formatById(S.format).id !== S.format) S.format = "all";
  if (!S.kb || !Array.isArray(S.kb.docs))
    S.kb = { docs: [], audience: "", tone: "" };
  const fmtThemes = () => RV.themesFor(S.format);
  /** Keep a script's template inside the chosen format. */
  const themeList = (sc) => {
    const l = fmtThemes();
    const cur = themeByName(sc.style.theme);
    return cur && !l.includes(cur) ? [cur, ...l] : l;
  };
  function fitFormat(sc) {
    const ok = fmtThemes();
    if (!ok.some((t) => t.name === sc.style.theme)) sc.style.theme = ok[0].name;
    if (S.format === "humour" && !sc.humour) applyHumour(sc);
    if (S.format === "motion" && !sc.motion) applyMotion(sc);
  }
  function formatBar(id) {
    return `<div class="formatbar" id="${id}" role="radiogroup" aria-label="Video format">${RV.FORMATS.map((f) => `<button type="button" role="radio" aria-checked="${f.id === S.format}" class="fmt ${f.id === S.format ? "on" : ""}" data-fmt="${f.id}" title="${esc(f.hint)}">${esc(f.name)}</button>`).join("")}</div>`;
  }
  function bindFormat(id, after) {
    document.querySelectorAll("#" + id + " [data-fmt]").forEach(
      (b) =>
        (b.onclick = () => {
          S.format = b.dataset.fmt;
          save();
          document.querySelectorAll(".formatbar [data-fmt]").forEach((x) => {
            const on = x.dataset.fmt === S.format;
            x.classList.toggle("on", on);
            x.setAttribute("aria-checked", on);
          });
          if (S.format === "humour") onHumour();
          if (after) after();
        }),
    );
  }
  /** Picking Cartoon humour: use the clip library on the open script, or ask for clips first. */
  async function onHumour() {
    const lib = await ClipStore.list();
    if (!lib.length) {
      toast("Add your cartoon clips first");
      openClips();
      return;
    }
    if (onStage("production") || onStage("script")) {
      const sc = active();
      applyHumour(sc);
      await assignClips(sc);
      await ensureClips(sc);
      if (onStage("production")) viewProduction();
      else viewScript();
    }
  }
  if (S.script) {
    S.scripts.push(
      Object.assign({ id: uid(), style: {}, prod: null }, S.script),
    );
    S.activeId = S.scripts[S.scripts.length - 1].id;
  }
  delete S.script;
  delete S.prod;
  delete S.schedule;
  if (S.handle === "getripping") S.handle = "yourbrand";
  S.scripts.forEach(normalizeScript);
  const save = () => {
    try {
      localStorage.setItem("gr_state", JSON.stringify(S));
    } catch (e) {
      /* storage blocked, or full: the oldest scene drawings by Claude go first (they are drawn again when needed) */
      const old = S.scripts
        .filter((sc) => sc.design)
        .sort((a, b) => (a.design.at || 0) - (b.design.at || 0));
      while (old.length) {
        delete old.shift().design;
        try {
          localStorage.setItem("gr_state", JSON.stringify(S));
          return;
        } catch (e2) {
          /* still full */
        }
      }
    }
  };
  save();

  const RT = new Map(); // script id → { video, abort }
  const VO = new Map(); // script id → { buffer, name, duration }
  const acct = () => IG.active();
  const handle = () => (acct() && acct().username) || S.handle;
  const allReels = () => [...S.customReels, ...FEED];
  const videoOf = (sc) => {
    const r = RT.get(sc.id);
    if (r && r.video) return r.video;
    return sc.prod.videoUrl
      ? { url: sc.prod.videoUrl, ext: "mp4", external: true }
      : null;
  };
  function revokeVideo(id) {
    const r = RT.get(id);
    if (r && r.video && r.video.url) {
      URL.revokeObjectURL(r.video.url);
      r.video = null;
    }
  }
  function invalidate(sc) {
    revokeVideo(sc.id);
    sc.prod = defaultProd();
    ClipStore.removeRender(sc.id).catch(() => {}); // the saved copy no longer matches
  }
  /** Bring back finished videos saved in this browser. */
  async function restoreRenders() {
    try {
      const ids = await ClipStore.renderIds();
      let any = false;
      for (const sc of S.scripts) {
        if (!ids.includes(sc.id) || videoOf(sc)) continue;
        const r = await ClipStore.getRender(sc.id);
        if (!r || !r.blob) continue;
        RT.set(
          sc.id,
          Object.assign(RT.get(sc.id) || {}, {
            video: {
              url: URL.createObjectURL(r.blob),
              ext: r.ext || "webm",
              size: r.blob.size,
              duration: r.duration || 0,
            },
          }),
        );
        sc.prod = Object.assign(defaultProd(), {
          status: "done",
          steps: [2, 2, 2, 2],
          render: 100,
        });
        any = true;
      }
      if (any) {
        save();
        if (onStage("production")) viewProduction();
      }
    } catch (e) {
      /* storage blocked: videos just are not kept */
    }
  }

  /* ---------- script library ---------- */
  function scriptFrom(blocks, title, source) {
    return normalizeScript({
      id: uid(),
      title: title || "Untitled script",
      source: source || "Blank",
      style: { theme: fmtThemes()[0].name, pace: "Balanced" },
      blocks,
    });
  }
  function newScript(item) {
    return scriptFrom(
      [
        {
          type: "hook",
          text: "If you're giving out a free trial in 2026, you might as well be lighting money on fire.",
        },
        { type: "body", text: "Do this instead." },
        {
          type: "body",
          text: "Most of us are building with AI now, which means every free trial user costs real money in tokens and compute.",
        },
        {
          type: "body",
          text: "So that's not a free trial. You're paying THEM to use your product.",
        },
        {
          type: "comment",
          text: 'And if you want the free $50k per month playbook, comment "PLAYBOOK" and follow for more.',
        },
      ],
      item ? item.title : "Stop giving out free trials",
      item ? "From Discover" : "Blank",
    );
  }
  function addScript(sc) {
    S.scripts.unshift(sc);
    S.activeId = sc.id;
    save();
    return sc;
  }
  function active() {
    let sc = S.scripts.find((x) => x.id === S.activeId);
    if (!sc) sc = S.scripts[0] || addScript(newScript(null));
    S.activeId = sc.id;
    return sc;
  }
  const scriptWords = (sc) => sc.blocks.flatMap((b) => words(b.text));
  const seconds = (sc) => scriptWords(sc).length / wps(sc);
  function checks(sc) {
    const hook = sc.blocks.find((b) => b.type === "hook"),
      body = sc.blocks.filter((b) => b.type === "body"),
      cm = sc.blocks.find((b) => b.type === "comment");
    return [
      [
        "Hook in the first 3 s",
        sc.blocks[0] === hook &&
          !!hook &&
          words(hook.text).length > 0 &&
          words(hook.text).length <= 20,
      ],
      [
        "One idea per line",
        body.length > 0 && body.every((b) => words(b.text).length <= 24),
      ],
      ["Ends on a comment", !!cm && /comment/i.test(cm.text)],
      [
        "Same words on screen",
        sc.blocks.length > 0 && sc.blocks.every((b) => b.text.trim()),
      ],
    ];
  }
  /** Score a script out of 100, from what short-form retention depends on: the hook, the structure, the length, the
   * pace, the call to action and how plain the words are. Each part is scored on its own so the number can be explained.
   * When your own reels are loaded, the hook features that earned you more engagement move the score, and a views
   * range is predicted from your median. Pins each fix to the second it happens. */
  function virality(sc) {
    const fixes = [],
      parts = [];
    let t = 0;
    const at = [];
    sc.blocks.forEach((b) => {
      at.push(t);
      t += words(b.text).length / wps(sc);
    });
    const part = (name, got, max) =>
      parts.push({
        name,
        got: Math.max(0, Math.min(max, Math.round(got))),
        max,
      });
    const fix = (sec, msg, pts) => fixes.push({ t: sec, pts: pts || 0, msg });
    const lines = sc.blocks.filter((b) => b.text.trim()),
      all = lines.flatMap((b) => words(b.text)),
      hi = sc.blocks.findIndex((b) => b.type === "hook");
    /* ---- hook (35) ---- */
    let h = 0;
    const hookText = hi === 0 ? sc.blocks[0].text : "";
    if (hi !== 0)
      fix(0, "Open on the hook. The first line decides the swipe.", 20);
    else {
      const hs = words(hookText).length / wps(sc);
      h += 8;
      h += hs <= 3.5 ? 8 : Math.max(0, 8 - (hs - 3.5) * 3);
      if (hs > 3.5)
        fix(
          0,
          `Hook takes ${hs.toFixed(1)} s to say. Get it under 3.5 s.`,
          Math.round(Math.min(8, (hs - 3.5) * 3)),
        );
      if (/\d|[$€£]/.test(hookText)) h += 5;
      else fix(0, "Put a number in the hook.", 5);
      if (/\b(you|your|you're|you'll)\b/i.test(hookText)) h += 4;
      else fix(0, 'Talk to the viewer. Use "you".', 4);
      if (
        /\b(secret|mistake|nobody|never|stop|why|how|truth|wrong|worst|free|before|only|actually|real|without|instead|dont|don't)\b|\?/i.test(
          hookText,
        )
      )
        h += 5;
      else
        fix(
          0,
          "Open a curiosity gap: a mistake, a secret, a contrast or a question.",
          5,
        );
      if (
        !/^(hey|hi|hello|so|um|okay|today|in this video|welcome)\b/i.test(
          hookText.trim(),
        )
      )
        h += 5;
      else fix(0, "Skip the warm-up. Start on the point.", 5);
    }
    part("Hook", h, 35);
    /* ---- structure (25) ---- */
    const body = lines.filter((b) => b.type === "body"),
      avg = body.length
        ? body.reduce((s, b) => s + words(b.text).length, 0) / body.length
        : 0;
    let st = 0;
    if (body.length >= 3 && body.length <= 9) st += 8;
    else if (body.length >= 2) st += 4;
    if (!body.length) fix(at[1] || 0, "Add body lines. One idea each.", 8);
    else if (body.length > 12)
      fix(
        at[1] || 0,
        `${body.length} lines is a lot. Cut it to the 5 to 8 that carry the idea.`,
        4,
      );
    if (avg >= 5 && avg <= 16) st += 7;
    else if (avg) st += 3;
    if (body.every((b) => words(b.text).length <= 24)) st += 4;
    sc.blocks.forEach((b, i) => {
      if (!b.text.trim()) fix(at[i], "Empty line. Delete it or fill it.", 2);
      else if (b.type === "body" && words(b.text).length > 24)
        fix(
          at[i],
          `${words(b.text).length}-word line. Split it so each line is one idea.`,
          4,
        );
    });
    if (
      body.some((b) =>
        /\b(instead|but|so|because|here's|however|until|then|now)\b/i.test(
          b.text,
        ),
      )
    )
      st += 4;
    else if (body.length)
      fix(
        at[1] || 0,
        'Add a turn ("instead", "but", "so") to keep people watching.',
        4,
      );
    if (body.length && words(body[body.length - 1].text).length >= 4) st += 2;
    part("Structure", st, 25);
    /* ---- length (15) ---- */
    const L = t;
    let ln =
      L >= 18 && L <= 45
        ? 15
        : L > 45 && L <= 60
          ? 12
          : L >= 12 && L < 18
            ? 10
            : L > 60 && L <= 75
              ? 8
              : L > 75 && L <= 90
                ? 4
                : L > 90
                  ? 1
                  : 4;
    if (L > 60)
      fix(
        60,
        `Runs ${mmss(L)}. Under 60 s keeps more of them to the end.`,
        15 - ln,
      );
    else if (L < 12)
      fix(
        L,
        `Only ${mmss(L)} long. Add a payoff before the call-to-action.`,
        15 - ln,
      );
    part("Length", ln, 15);
    /* ---- pace (10): how fast the words come ---- */
    const rate = L ? all.length / L : 0;
    const pc =
      rate >= 2.2 && rate <= 3.2
        ? 10
        : rate > 3.2 && rate <= 3.8
          ? 6
          : rate > 3.8
            ? 2
            : 4;
    if (rate > 3.8)
      fix(
        0,
        "The words come faster than people can read them. Trim some or slow the pace.",
        8,
      );
    part("Pace", pc, 10);
    /* ---- call to action (10) ---- */
    const ci = sc.blocks.findIndex((b) => b.type === "comment"),
      cta = ci >= 0 ? sc.blocks[ci].text : "";
    let ct = 0;
    if (
      /\bcomment\b[^.]*["“'][A-Za-z0-9 ]+["”']/i.test(cta) ||
      /\bcomment [A-Z0-9]{3,}/.test(cta)
    )
      ct = 10;
    else if (/\b(comment|save|share|follow|dm)\b/i.test(cta)) ct = 6;
    if (ct < 10)
      fix(
        L,
        ct
          ? 'Make the call-to-action a keyword: comment "PLAYBOOK".'
          : 'End with a comment call-to-action, e.g. "comment PLAYBOOK".',
        10 - ct,
      );
    part("Call to action", ct, 10);
    /* ---- plain words (5) ---- */
    const wl = all.length
      ? all.reduce((s, w) => s + w.replace(/\W/g, "").length, 0) / all.length
      : 0;
    part("Plain words", wl <= 5.2 ? 5 : wl <= 6 ? 3 : 1, 5);
    let score = parts.reduce((s, p) => s + p.got, 0);
    /* ---- your own results move it ---- */
    let calib = [],
      conf = "structure only",
      pred = null;
    try {
      const reels = typeof liveReels === "function" ? liveReels() : [];
      if (reels.length >= 6 && hookText) {
        conf = reels.length >= 15 ? "high" : "medium";
        const f = Tools.hookFeatures(Tools.firstLine(hookText)),
          lift = Tools.featureLift(reels);
        let adj = 0;
        lift.forEach((x) => {
          if (!f[x.key] || x.withN < 3 || x.withoutN < 3) return;
          const d = Math.max(-4, Math.min(6, (x.lift - 1) * 6));
          if (Math.abs(d) >= 1) {
            adj += d;
            calib.push(
              `${x.label}: ${x.lift.toFixed(1)}× engagement on your reels`,
            );
          }
        });
        adj = Math.max(-8, Math.min(8, adj));
        score += adj;
        const views = reels
          .map((r) => r.views)
          .filter(Boolean)
          .sort((p, q) => p - q);
        if (views.length >= 6) {
          const med = views[views.length >> 1],
            k = Math.max(
              0.5,
              Math.min(
                2.2,
                Math.exp((Math.max(5, Math.min(100, score)) - 60) / 45),
              ),
            );
          pred = {
            med,
            lo: Math.round(med * k * 0.5),
            hi: Math.round(med * k * 1.6),
          };
        }
      }
    } catch (e) {
      /* no reels yet */
    }
    return {
      score: Math.max(5, Math.min(96, Math.round(score))), // nothing about a video is certain, so there is no 100
      fixes: fixes.sort((x, y) => y.pts - x.pts || x.t - y.t),
      length: t,
      parts,
      calib,
      conf,
      pred,
    };
  }
  const scoreClass = (n) => (n >= 80 ? "good" : n >= 60 ? "ok" : "bad");
  function ringHtml(score, size = 120) {
    const r = 52,
      c = 2 * Math.PI * r;
    return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 120 120" role="img" aria-label="Virality score ${score} out of 100">
    <circle cx="60" cy="60" r="${r}" class="ring-bg"/><circle cx="60" cy="60" r="${r}" class="ring-fg ${scoreClass(score)}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - score / 100)}" transform="rotate(-90 60 60)"/>
    <text x="60" y="62" text-anchor="middle" class="ring-n">${score}</text><text x="60" y="84" text-anchor="middle" class="ring-s">/ 100</text></svg>`;
  }

  /* ---------- learning: a bandit over creative choices, rewarded by real engagement ---------- */
  const picksOf = (sc) => ({
    theme: sc.style.theme,
    pace: sc.style.pace,
    caption: sc.style.fx.caption,
    transition: sc.style.fx.transition,
    hook:
      sc.pattern ||
      Tools.hookPattern((sc.blocks[0] && sc.blocks[0].text) || ""),
  });
  /** Learn which hook patterns win from the reels already on your account (each reel counts once). */
  function learnFromReels() {
    const reels = liveReels().filter(
      (r) => (r.views || r.reach) > 0 && r.caption,
    );
    if (reels.length < 3) return 0;
    S.learn.seen = S.learn.seen || {};
    const med = Tools.median(reels.map(Tools.engagement));
    let added = 0;
    reels.forEach((r) => {
      if (S.learn.seen[r.id]) return;
      S.learn.seen[r.id] = 1;
      Tools.learn(
        S.learn.arms,
        { hook: Tools.hookPattern(Tools.firstLine(r.caption)) },
        Tools.rewardFrom(Tools.engagement(r), med),
      );
      added++;
    });
    if (added) save();
    return added;
  }
  const hookLift = () => {
    const reels = liveReels();
    return reels.length >= 4 ? Tools.featureLift(reels) : [];
  };
  const patternLabel = (id) =>
    (Tools.HOOK_PATTERNS.find((p) => p.id === id) || { label: id }).label;
  function learnedPicks() {
    const arms = S.learn.arms;
    if (!Tools.totalResults(arms)) return null;
    const top = (dim, opts) => Tools.rank(arms[dim], opts)[0];
    return {
      theme: top(
        "theme",
        THEMES.map((t) => t.name),
      ),
      pace: top("pace", Object.keys(PACES)),
      caption: top("caption", RV.FX_OPTIONS.caption),
      transition: top("transition", RV.FX_OPTIONS.transition),
    };
  }
  function applyLearned(sc) {
    const l = learnedPicks();
    if (!l) return false;
    sc.style.theme = l.theme.option;
    sc.style.pace = l.pace.option;
    sc.style.fx.caption = l.caption.option;
    sc.style.fx.transition = l.transition.option;
    return true;
  }
  const liveReels = () =>
    IG.list().flatMap((a) => {
      const g = IG.get(a.id);
      return g && g.data
        ? g.data.reels.map((r) => Object.assign({ acctName: a.username }, r))
        : [];
    });

  /** What was measured in the reference video, and the button that makes the new video follow it. */
  function refStylePanel(sc, dis) {
    const r = sc.refStyle;
    return `<div class="refstyle"><div class="lab">Editing style measured from ${esc(sc.refName || "the reference")}</div>
      <div class="chips"><span class="chip">${r.shots} shots · every ${r.shotLen} s</span><span class="chip">${esc(r.pace)} pace</span><span class="chip">${esc(r.transition)} cuts</span><span class="chip">${esc(r.camera)} camera</span>${r.captionPos ? `<span class="chip">captions ${r.captionPos}</span>` : ""}<span class="chip">${r.sfx ? "sound cues" : "no sound cues"}</span>${r.musicBed ? '<span class="chip">music bed</span>' : ""}${(r.palette || []).map((c) => `<span class="chip" title="${esc(c)}"><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${esc(c)};vertical-align:-1px"></i></span>`).join("")}</div>
      <ul class="muted small">${r.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
      <button type="button" class="btn primary wide" id="refApply" ${dis}>${svg("wand", 16)} Create video like reference</button>
      <p class="muted small">Sets the pace, transitions, camera, caption style and place, look and sound cues from the reference. Your words and the reference's pictures and audio are not copied.</p></div>`;
  }
  /** Make the script follow the measured style of its reference video. */
  function applyRefStyle(sc) {
    const r = sc.refStyle;
    if (!r) return;
    const fx = sc.style.fx;
    sc.style.pace = r.pace;
    fx.transition = r.transition;
    fx.camera = r.camera;
    fx.caption = r.caption;
    fx.sfx = r.sfx;
    fx.gfxsfx = r.gfxsfx;
    if (r.graphic) fx.graphic = r.graphic;
    fx.alternate = !!r.alternate;
    if (r.captionBox) fx.capbox = true;
    if (r.theme && themeByName(r.theme)) sc.style.theme = r.theme;
    if (r.captionPos) {
      if (sc.footage) {
        sc.footage.capX = 0.5;
        sc.footage.capY = r.captionY || { top: 0.16, center: 0.5, bottom: 0.8 }[r.captionPos];
      } else fx.layout = r.captionPos;
    }
    invalidate(sc);
    save();
  }
  /* ---------- story brief: hook + storyline -> structured plan with the exact dialogue, then a script in the Studio ---------- */
  const stDlg = document.createElement("dialog");
  stDlg.id = "storyDlg";
  stDlg.className = "sharedlg";
  document.body.appendChild(stDlg);
  stDlg.addEventListener("click", (e) => {
    if (e.target === stDlg) stDlg.close();
  });
  let ST = null;
  const ST_TONES = ["Friendly", "Professional", "Energetic", "Calm and clear", "Funny", "Serious"];
  function openStory() {
    ST = ST || {
      brief: { hook: "", storyline: "", topic: "", audience: S.kb.audience || "", tone: S.kb.tone || "Friendly", duration: 30, cta: "", dialogue: "" },
      material: "",
      bp: null,
      busy: "",
      msg: "",
      bad: false,
    };
    drawStory();
    stDlg.showModal();
  }
  const keepBrief = () => {
    if (!ST || !$("#stHook")) return;
    const g = (id) => ($(id) ? $(id).value : "");
    Object.assign(ST.brief, {
      hook: g("#stHook"),
      storyline: g("#stStory"),
      topic: g("#stTopic"),
      audience: g("#stAud"),
      tone: g("#stTone"),
      duration: +g("#stDur") || 30,
      cta: g("#stCta"),
      dialogue: g("#stDlgText"),
    });
    ST.material = g("#stMat");
  };
  const ORIGIN_LABEL = { user: "from you", material: "from your material", unverified: "not verified" };
  function drawStory() {
    if (!ST) return;
    const b = ST.brief,
      bp = ST.bp,
      ai = AI.configured();
    const form = `<div class="ph"><h3>Story brief</h3><button type="button" class="x" id="stX" aria-label="Close">${svg("x", 15)}</button></div>
      <p class="muted small">Give a hook and a storyline. Claude plans the scenes and writes the exact words to be spoken. You can edit everything before it becomes a script.</p>
      <label>Hook<input id="stHook" value="${esc(b.hook)}" placeholder="The line that stops the scroll"></label>
      <label>Storyline<textarea id="stStory" rows="4" placeholder="What happens, in your own words">${esc(b.storyline)}</textarea></label>
      <div class="row"><label style="flex:1">Topic<input id="stTopic" value="${esc(b.topic)}"></label><label style="flex:1">Audience<input id="stAud" value="${esc(b.audience)}" placeholder="Who is watching"></label></div>
      <div class="row"><label style="flex:1">Tone<select id="stTone">${ST_TONES.map((t) => `<option ${b.tone === t ? "selected" : ""}>${t}</option>`).join("")}</select></label><label style="flex:1">Length<select id="stDur">${[15, 30, 45, 60, 90].map((n) => `<option value="${n}" ${+b.duration === n ? "selected" : ""}>${n} s</option>`).join("")}</select></label><label style="flex:2">Call to action<input id="stCta" value="${esc(b.cta)}" placeholder="Follow, comment GUIDE…"></label></div>
      <details ${ST.material || b.dialogue ? "open" : ""}><summary>Source material and your own dialogue (optional)</summary>
        <label>Source material<textarea id="stMat" rows="4" placeholder="Paste facts, an article or notes. Only these, and well-known facts, are used. Studio does not browse the web.">${esc(ST.material)}</textarea></label>
        <label>Dialogue to keep<textarea id="stDlgText" rows="3" placeholder="Lines you want said exactly">${esc(b.dialogue)}</textarea></label></details>
      ${ai ? "" : `<p class="warn small">Connect Claude first (sign in, or add a key in settings). The plan is written by Claude.</p>`}`;
    let view = "";
    if (bp) {
      const rows = bp.scenes
        .map(
          (s, i) => `<div class="stscene">
        <div class="sthead"><b>${i + 1}. ${esc(s.purpose || "scene")}</b><span class="chip ${s.tooLong ? "bad" : ""}">${mmss(s.start)}–${mmss(s.end)} · ${s.words} words</span></div>
        <textarea data-stdlg="${i}" rows="3" aria-label="Dialogue of scene ${i + 1}" placeholder="No narration: a silent scene">${esc(s.dialogue)}</textarea>
        ${s.tooLong ? `<p class="warn small">These words need more time than the scene has. Shorten them or accept a longer scene.</p>` : ""}
        <p class="muted small">${s.visual ? esc(s.visual) + " · " : ""}${s.graphic !== "none" ? "graphic: " + esc(s.graphic) + " · " : ""}${s.keywords.length ? "highlights: " + esc(s.keywords.join(", ")) + " · " : ""}${s.camera ? "camera: " + esc(s.camera) + " · " : ""}${s.transition ? "transition: " + esc(s.transition) + " · " : ""}${s.sfx.length ? "sound: " + esc(s.sfx.join(", ")) + " · " : ""}${s.character.use ? "presenter " + esc(s.character.position || "") + " " + esc(s.character.action) : ""}</p>
        <div class="row"><input data-stask="${i}" placeholder="Change this scene (optional): shorter, add a number…" style="flex:1"><button type="button" class="btn sm" data-stre="${i}" ${ST.busy ? "disabled" : ""}>Rewrite scene</button></div></div>`,
        )
        .join("");
      view = `<div class="lab">Plan · ${bp.scenes.length} scenes · about ${mmss(bp.duration)}</div>
        ${bp.summary ? `<p class="muted small">${esc(bp.summary)}</p>` : ""}
        <div class="lab">Facts it relies on</div>
        ${bp.facts.length ? `<ul class="muted small">${bp.facts.map((f) => `<li><span class="chip ${f.origin === "unverified" ? "bad" : "good"}">${ORIGIN_LABEL[f.origin]}</span> ${esc(f.text)}</li>`).join("")}</ul>` : '<p class="muted small">No specific facts were used.</p>'}
        ${bp.facts.some((f) => f.origin === "unverified") ? '<p class="warn small">Facts marked “not verified” did not come from you or your material. Check them before you publish.</p>' : ""}
        ${rows}`;
    }
    stDlg.innerHTML = `${form}${view}
      <p class="small ${ST.bad ? "bad" : "okline"}" id="stMsg">${esc(ST.msg)}</p>
      <div class="row end"><button type="button" class="btn ghost" id="stCancel">Close</button>
        <button type="button" class="btn ${bp ? "" : "primary"}" id="stGo" ${ST.busy || !ai ? "disabled" : ""}>${ST.busy === "plan" ? "Claude is planning…" : bp ? "Plan again" : "Plan the video"}</button>
        ${bp ? `<button type="button" class="btn primary" id="stUse">Make the script ${svg("arrow", 16)}</button>` : ""}</div>`;
    $("#stX").onclick = $("#stCancel").onclick = () => {
      keepBrief();
      stDlg.close();
    };
    $("#stGo").onclick = async () => {
      keepBrief();
      ST.busy = "plan";
      ST.msg = "";
      drawStory();
      try {
        ST.bp = await AI.story({ brief: ST.brief, material: ST.material, wps: wps({ style: { pace: "Balanced" } }) });
        ST.msg = "Plan ready. Edit any scene, then make the script.";
        ST.bad = false;
      } catch (e) {
        ST.msg = e.message;
        ST.bad = true;
      }
      ST.busy = "";
      drawStory();
    };
    $$("#storyDlg [data-stdlg]").forEach(
      (t) =>
        (t.onchange = () => {
          keepBrief();
          const i = +t.dataset.stdlg;
          ST.bp.scenes[i].dialogue = t.value;
          ST.bp.scenes[i].keywords = ST.bp.scenes[i].keywords.filter((k) => t.value.toLowerCase().includes(k.toLowerCase()));
          ST.bp = AI.blueprintFrom({ title: ST.bp.title, summary: ST.bp.summary, facts: ST.bp.facts, scenes: ST.bp.scenes.map((s) => Object.assign({}, s, { seconds: 0 })) }, { wps: wps({ style: { pace: "Balanced" } }) });
          drawStory();
        }),
    );
    $$("#storyDlg [data-stre]").forEach(
      (btn) =>
        (btn.onclick = async () => {
          keepBrief();
          const i = +btn.dataset.stre,
            ask = ($(`[data-stask="${i}"]`) || {}).value || "";
          ST.busy = "scene";
          ST.msg = `Rewriting scene ${i + 1}…`;
          ST.bad = false;
          drawStory();
          try {
            const one = await AI.storyScene({ brief: ST.brief, blueprint: ST.bp, index: i, instruction: ask, material: ST.material, wps: wps({ style: { pace: "Balanced" } }) });
            const scenes = ST.bp.scenes.map((s, k) => (k === i ? one : s)); // the other scenes keep your edits
            ST.bp = AI.blueprintFrom({ title: ST.bp.title, summary: ST.bp.summary, facts: ST.bp.facts, scenes }, { wps: wps({ style: { pace: "Balanced" } }) });
            ST.msg = `Scene ${i + 1} rewritten. The others are unchanged.`;
          } catch (e) {
            ST.msg = e.message;
            ST.bad = true;
          }
          ST.busy = "";
          drawStory();
        }),
    );
    const use = $("#stUse");
    if (use)
      use.onclick = () => {
        keepBrief();
        const sc = scriptFromBlueprint(ST.bp, ST.brief);
        if (!sc) {
          ST.msg = "There is no dialogue to make a script from.";
          ST.bad = true;
          drawStory();
          return;
        }
        stDlg.close();
        toast("Script made from the plan. Edit it, then make the video");
        go(1);
      };
  }
  /** The script a blueprint makes: one scene per spoken line, the dialogue exactly as planned. Silent scenes have no words to show, so they are left out. */
  function scriptFromBlueprint(bp, brief) {
    const spoken = bp.scenes.filter((s) => s.dialogue.trim());
    if (!spoken.length) return null;
    const blocks = spoken.map((s, i) => ({
      type: i === 0 ? "hook" : i === spoken.length - 1 && (/cta|call/i.test(s.purpose) || (brief.cta && spoken.length > 2)) ? "comment" : "body",
      text: s.dialogue.trim(),
    }));
    const sc = scriptFrom(blocks, bp.title || shortTitle(blocks[0].text), "Story brief");
    sc.blueprint = {
      summary: bp.summary,
      facts: bp.facts,
      brief: { hook: brief.hook, storyline: brief.storyline, audience: brief.audience, tone: brief.tone, duration: brief.duration, cta: brief.cta },
      scenes: spoken.map((s) => ({ purpose: s.purpose, start: s.start, end: s.end, visual: s.visual, graphic: s.graphic, keywords: s.keywords, camera: s.camera, transition: s.transition, sfx: s.sfx, character: s.character })),
    };
    /* the plan's graphic for each scene goes to the video, not only into the notes */
    const BP_GFX = { comparison: "compare", number: "counter", steps: "steps", timeline: "timeline", map: "flags", question: "callout", list: "process", quote: "headline" };
    sc.dir = spoken.map((s) => ({ motif: s.motif || undefined, emphasis: s.keywords, gfx: BP_GFX[s.graphic] || undefined }));
    fitFormat(sc);
    addScript(sc);
    return sc;
  }
  /** The plan, shown under the script it made. */
  function blueprintHtml(sc) {
    const bp = sc.blueprint;
    if (!bp) return "";
    return `<details class="bpview"><summary>${svg("layers", 14)} Production plan (${bp.scenes.length} scenes)</summary>
      ${bp.summary ? `<p class="muted small">${esc(bp.summary)}</p>` : ""}
      ${bp.facts.length ? `<ul class="muted small">${bp.facts.map((f) => `<li><span class="chip ${f.origin === "unverified" ? "bad" : "good"}">${ORIGIN_LABEL[f.origin]}</span> ${esc(f.text)}</li>`).join("")}</ul>` : ""}
      <ol class="muted small">${bp.scenes.map((s) => `<li><b>${esc(s.purpose || "scene")}</b> ${mmss(s.start)}–${mmss(s.end)}${s.graphic !== "none" ? " · " + esc(s.graphic) + " graphic" : ""}${s.sfx.length ? " · sound: " + esc(s.sfx.join(", ")) : ""}${s.character.use ? " · presenter " + esc(s.character.position) : ""}${s.visual ? "<br>" + esc(s.visual) : ""}</li>`).join("")}</ol>
      <p class="muted small">Lines in the script are the dialogue: the voice and the captions are made from them. Direct with Claude uses this plan when it chooses graphics and sound.</p></details>`;
  }
  /* ---------- the preview player: play, pause, scrub, step frame by frame, hear the original audio or the music ---------- */
  const PVSND = { orig: false, music: false };
  const clock = (t) => {
    const m = Math.floor(t / 60),
      s = t - m * 60;
    return `${m}:${s < 10 ? "0" : ""}${s.toFixed(1)}`;
  };
  function bindPlayer(pv) {
    const seek = $("#pvSeek"),
      pl = $("#pvPlay"),
      tm = $("#pvTime");
    if (!seek || !pl) return;
    const PAUSE =
      '<svg class="i" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
    let drag = false,
      lastTxt = "",
      lastState = null;
    pv.onTick((t, playing) => {
      if (!drag) seek.value = Math.round((t / pv.duration) * 1000);
      if (playing !== lastState) {
        lastState = playing;
        pl.innerHTML = playing ? PAUSE : svg("play", 18);
        pl.title = playing ? "Pause" : "Play";
      }
      const txt = `${clock(t)} / ${mmss(pv.duration)} · frame ${Math.round(t * pv.fps)}`;
      if (txt !== lastTxt) {
        lastTxt = txt;
        tm.textContent = txt;
      }
    });
    pl.onclick = () => pv.toggle();
    seek.oninput = () => {
      drag = true;
      pv.seek((seek.value / 1000) * pv.duration, true);
    };
    seek.onchange = () => {
      drag = false;
      pv.seek((seek.value / 1000) * pv.duration, false);
    };
    $$("#pvbar [data-pvj]").forEach(
      (b) => (b.onclick = () => pv.seek(pv.time() + +b.dataset.pvj, false)),
    );
    /* one frame per press; held down it keeps going, faster the longer it is held */
    $$("#pvbar [data-pvf]").forEach((b) => {
      let to = 0,
        iv = 0;
      const stop = () => {
        clearTimeout(to);
        clearInterval(iv);
      };
      b.onpointerdown = (e) => {
        e.preventDefault();
        stop();
        const d = +b.dataset.pvf,
          t0 = performance.now();
        pv.step(d / pv.fps);
        to = setTimeout(() => {
          iv = setInterval(() => {
            const held = performance.now() - t0;
            pv.step((d * (held > 1800 ? 6 : held > 1000 ? 3 : 1)) / pv.fps);
          }, 70);
        }, 350);
      };
      ["pointerup", "pointerleave", "pointercancel", "blur"].forEach(
        (ev) => (b["on" + ev] = stop),
      );
      b.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pv.step(+b.dataset.pvf / pv.fps);
        }
      };
    });
    const bindSnd = (id, key) => {
      const c = $(id);
      if (!c) return;
      c.onchange = () => {
        PVSND[key] = c.checked;
        pv.setSound({ [key]: c.checked });
        if (c.checked && !pv.isPlaying()) pv.play();
      };
    };
    bindSnd("#pvOrig", "orig");
    bindSnd("#pvMus", "music");
  }

  /* ---------- shell ---------- */
  let previews = [];
  const stopPreviews = () => {
    previews.forEach((p) => p.stop());
    previews = [];
  };
  function buildNav() {
    $("#nav").insertAdjacentHTML(
      "beforeend",
      STAGES.map(
        (s, i) =>
          `<button class="navi" type="button" data-i="${i}"><span class="ic">${svg(s.icon, 18)}</span><span class="nm"><b>${s.name}</b><small>0${i + 1}</small></span><span class="tick">${svg("check", 14)}</span></button>`,
      ).join(""),
    );
    $("#nav").addEventListener("click", (e) => {
      const b = e.target.closest("[data-i]");
      if (b) go(+b.dataset.i);
    });
  }
  function moveGlider() {
    const on = $(".navi.on"),
      g = $("#glider");
    if (!on) return;
    g.style.setProperty("--gx", on.offsetLeft + "px");
    g.style.setProperty("--gy", on.offsetTop + "px");
    g.style.setProperty("--gw", on.offsetWidth + "px");
    g.style.setProperty("--gh", on.offsetHeight + "px");
  }
  function renderRailCards() {
    const c = $("#igCard"),
      list = IG.list(),
      a = IG.active() && list.find((x) => x.id === IG.activeId());
    if (a) {
      c.className = "igcard on";
      c.innerHTML = `<span class="av">${avatarHtml(a.username, a.avatar)}</span>
      <span class="who"><b>@${esc(a.username)}</b><small><i class="dot ${a.status === "error" || a.status === "notoken" ? "bad" : ""}"></i>${a.status === "error" || a.status === "notoken" ? "Needs attention" : "Connected"}${list.length > 1 ? ` · ${list.length} accounts` : ""}</small></span>`;
    } else {
      c.className = "igcard";
      c.innerHTML = `<span class="av ig">${svg("camera", 18)}</span><span class="who"><b>Connect Instagram</b><small>Add one or more accounts</small></span>`;
    }
    const ai = $("#aiCard"),
      on = AI.configured();
    ai.className = "igcard aicard" + (on ? " on" : "");
    ai.innerHTML = `<span class="av">${svg(on ? "sparkles" : "key", 17)}</span><span class="who"><b>${on ? (["signin", "key"].includes(AI.mode()) ? "Claude connected" : "AI connected") : "Connect Claude"}</b><small>${on ? esc(AI.label()) : "Sign in or add a key"}</small></span>`;
  }
  function renderChrome() {
    const st = STAGES[S.stage];
    $$(".navi").forEach((el, i) => {
      el.classList.toggle("on", i === S.stage);
      el.classList.toggle("done", i < S.stage);
      el.setAttribute("aria-current", i === S.stage ? "step" : "false");
    });
    $("#stageLabel").textContent =
      `Step ${S.stage + 1} of ${STAGES.length} · ${st.name}`;
    $("#stepBar").innerHTML = STAGES.map(
      (_, i) =>
        `<i class="${i < S.stage ? "done" : i === S.stage ? "on" : ""}"></i>`,
    ).join("");
    $("#stageTitle").textContent = st.title;
    $("#stageSub").textContent = st.sub;
    const nx = STAGES[S.stage + 1],
      nb = $("#nextBtn");
    nb.style.visibility = nx ? "visible" : "hidden";
    nb.innerHTML = nx ? `${nx.name} ${svg("arrow", 18)}` : "";
    renderRailCards();
    moveGlider();
  }
  function go(i) {
    S.stage = clamp(i, 0, STAGES.length - 1);
    save();
    const v = $("#view");
    v.classList.remove("enter");
    void v.offsetWidth;
    v.classList.add("enter");
    render();
    window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
  }
  function render() {
    stopPreviews();
    renderChrome();
    VIEWS[STAGES[S.stage].id]();
  }
  const onStage = (id) => STAGES[S.stage].id === id;
  function countUps() {
    $$("[data-count]").forEach((el) => {
      const to = +el.dataset.count,
        kind = el.dataset.kind || "compact",
        fm = (v) =>
          (kind === "plus" ? "+" : "") +
          (kind === "int" || kind === "plus"
            ? Math.round(v).toLocaleString()
            : fmt(v));
      if (reduced() || !isFinite(to)) {
        el.textContent = fm(to || 0);
        return;
      }
      const t0 = performance.now(),
        d = 900;
      (function f(now) {
        const k = clamp((now - t0) / d, 0, 1),
          e = 1 - Math.pow(1 - k, 3);
        el.textContent = fm(to * e);
        if (k < 1) requestAnimationFrame(f);
      })(t0);
    });
  }

  /* ---------- reel link import: Claude watches the video as frames and writes the script ---------- */
  const impd = $("#importDialog");
  let impState = null;
  const BD = new Map(); // script id → the cut frames, so the breakdown can show thumbnails this session
  function impStatus(msg, kind) {
    const n = $("#impStatus");
    n.textContent = msg;
    n.className = "note " + (kind || "");
  }
  function setProg(steps) {
    const p = $("#impProg");
    p.hidden = !steps.length;
    p.innerHTML = steps
      .map(
        ([l, st]) =>
          `<li class="${st}"><span class="dotx"></span>${esc(l)}</li>`,
      )
      .join("");
  }
  function renderFrames(v) {
    $("#impFrames").innerHTML = v
      ? v.frames
          .map(
            (f) =>
              `<figure><img src="data:image/jpeg;base64,${f.jpeg}" alt=""><figcaption>${Number(f.t).toFixed(1)}s</figcaption></figure>`,
          )
          .join("")
      : "";
  }
  function dropState() {
    const h = Helper.info() || {};
    $("#impDrop").classList.remove("off");
    $("#impFile").disabled = false;
    $("#impDropText").textContent =
      h.available && h.ffmpeg
        ? "Drop the reel video here, or choose a file. Claude cuts it into frames, listens to it and writes the script."
        : "Drop the reel video here, or choose a file. Frames are cut in your browser and Claude writes the script from them.";
  }
  /** Cut frames with the helper's ffmpeg when it is running, otherwise right in the browser. */
  async function analyzeFile(file, onProgress) {
    const h = Helper.info() || {};
    if (h.available && h.ffmpeg)
      return Helper.upload("/api/reel/analyze", file);
    return Frames.cut(file, { onProgress });
  }
  function applyStyle(sc, st) {
    if (!st) return;
    if (themeByName(st.theme)) sc.style.theme = st.theme;
    if (PACES[st.pace]) sc.style.pace = st.pace;
    Object.entries(st.fx || {}).forEach(([k, v]) => {
      if (RV.FX_OPTIONS[k] && RV.FX_OPTIONS[k].includes(v)) sc.style.fx[k] = v;
    });
  }
  async function resolveReel(parsed) {
    const out = {
      source: "none",
      caption: "",
      thumb: "",
      mediaUrl: "",
      author: "",
      permalink: parsed.url,
    };
    for (const a of IG.list()) {
      if (!a.hasData) {
        try {
          await IG.refresh(a.id, S.igRange);
        } catch (e) {
          /* account unavailable */
        }
      }
      const hit = IG.findByUrl(a.id, parsed.url);
      if (hit) {
        Object.assign(out, {
          source: "own",
          caption: hit.caption,
          thumb: hit.thumb,
          mediaUrl: hit.mediaUrl,
          author: "@" + a.username,
        });
        return out;
      }
    }
    return out;
  }
  async function openImport(url, text) {
    const parsed = Tools.parseReelUrl(url);
    $("#impText").value = text || "";
    $("#impRef").innerHTML = "";
    $("#impFmtHost").innerHTML = formatBar("impFmt");
    bindFormat("impFmt");
    impStatus("");
    setProg([]);
    renderFrames(null);
    $("#impRewrite").checked = AI.configured();
    $("#impRewrite").disabled = !AI.configured();
    $("#impHint").innerHTML = AI.configured()
      ? "Claude rewrites it with original wording, so you are not copying someone else’s script."
      : `Connect Claude to have it watch the video and write the script. <button type="button" class="linkbtn inline" id="impKey">Connect</button>`;
    const k = $("#impKey");
    if (k)
      k.onclick = () => {
        impd.close();
        openApi();
      };
    impState = {
      url: parsed ? parsed.url : "",
      ref: null,
      video: null,
      running: false,
    };
    await Helper.session();
    dropState();
    if (!impd.open) impd.showModal();
    if (!parsed) {
      impStatus(
        url
          ? "That doesn’t look like an Instagram reel link. You can still drop a video or paste text below."
          : "Drop a video file, or paste the caption or what the reel says.",
        url ? "bad" : "",
      );
      return;
    }
    impStatus("Looking up the reel…");
    const mine = impState,
      r = await resolveReel(parsed);
    if (impState !== mine) return;
    mine.ref = r;
    const media = r.mediaUrl
      ? ""
      : r.thumb
        ? `<img src="${esc(r.thumb)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`
        : `<div class="noimg">${svg("film2", 26)}</div>`;
    $("#impRef").innerHTML =
      `${media}<div class="refmeta"><b>${esc(r.author || "Instagram reel")}</b><a href="${esc(r.permalink)}" target="_blank" rel="noopener">Open the original ↗</a><span class="muted small">${r.caption ? esc(r.caption.slice(0, 140)) + (r.caption.length > 140 ? "…" : "") : "No caption loaded"}</span></div>`;
    const h = Helper.info() || {},
      canWatch = !!(h.available && h.ffmpeg && AI.configured());
    if (r.source === "own")
      impStatus(
        `Found in your account ${r.author}. ${r.mediaUrl ? (canWatch ? "Watching the video…" : "Caption loaded. Connect Claude and start the helper to have it watch the video.") : "Caption loaded. Instagram gave no video file for this one, so drop the video below if you have it."}`,
        "ok",
      );
    else
      impStatus(
        "Instagram doesn’t let apps download other people’s reels. Drop the video below if you have it (your own, one you have permission to use, or a screen recording), or paste the caption or what they say.",
      );
    if (r.caption && !$("#impText").value) $("#impText").value = r.caption;
    if (r.mediaUrl && canWatch) watchVideo({ url: r.mediaUrl });
  }
  async function watchVideo(src) {
    if (!impState || impState.running) return;
    const mine = impState;
    mine.running = true;
    renderFrames(null);
    impStatus("");
    setProg([
      [src.file ? "Reading your video" : "Downloading the reel", "run"],
    ]);
    try {
      const v = src.file
        ? await analyzeFile(src.file)
        : await Helper.call("/api/reel/analyze", {
            method: "POST",
            body: { url: src.url },
          });
      if (impState !== mine) return;
      mine.video = v;
      /* no helper to transcribe the speech: do it here, in the browser, so the script uses what is actually said */
      if (
        src.file &&
        !(v.transcript && v.transcript.segments && v.transcript.segments.length)
      ) {
        try {
          setProg([
            [`Cut ${v.frames.length} frames`, "done"],
            ["Listening to the speech…", "run"],
          ]);
          const lines = await Captions.transcribe(src.file, {
            lang: "en",
            onStatus: (t) => impStatus(t),
          });
          v.transcript = {
            segments: lines.map((l) => ({
              start: +l.start.toFixed(1),
              end: +l.end.toFixed(1),
              text: l.text,
            })),
          };
          v.speechAvailable = true;
          impStatus("");
        } catch (e) {
          impStatus("");
        }
      }
      if (impState !== mine) return;
      renderFrames(v);
      const spoken =
        v.transcript && v.transcript.segments && v.transcript.segments.length;
      setProg([
        [`Cut ${v.frames.length} frames from ${v.duration} s`, "done"],
        [
          v.local
            ? "Claude works from the frames and the caption (speech-to-text needs the local helper)"
            : !v.hasAudio
              ? "No audio track"
              : !v.speechAvailable
                ? "Speech-to-text is off (add it with ./bridge/start.sh --speech)"
                : spoken
                  ? "Transcribed the speech"
                  : "No speech found",
          "done",
        ],
      ]);
      if (AI.configured()) await createFromVideo();
      else
        impStatus(
          "The frames are ready. Connect Claude to have it write the script, or press Create script to build one from the speech and caption.",
          "ok",
        );
    } catch (err) {
      if (impState === mine) {
        setProg([]);
        impStatus(err.message, "bad");
      }
    } finally {
      mine.running = false;
    }
  }
  async function createFromVideo() {
    const v = impState.video,
      rewrite = $("#impRewrite").checked && AI.configured(),
      mine = impState;
    const steps = (st) => [
      [`Cut ${v.frames.length} frames`, "done"],
      ["Claude is watching the frames and writing the script…", st],
    ];
    setProg(steps("run"));
    impStatus("");
    try {
      const r = await AI.reelToScript({
        frames: v.frames,
        transcript: v.transcript,
        caption: $("#impText").value.trim(),
        duration: v.duration,
        rewrite,
        themes: fmtThemes().map((t) => t.name),
        fx: RV.FX_OPTIONS,
        niche: S.niche,
        humour: S.format === "humour",
      });
      if (impState !== mine) return;
      const sc = scriptFrom(
        Tools.blocksFrom(r, { addCta: true }),
        r.title || shortTitle(r.hook),
        rewrite ? "Watched and rewritten by Claude" : "Watched by Claude",
      );
      applyStyle(sc, r.style);
      fitFormat(sc);
      sc.breakdown = r.breakdown;
      sc.ref = mine.url;
      BD.set(sc.id, v.frames);
      addScript(sc);
      impd.close();
      toast(`Claude watched ${v.frames.length} frames and wrote the script`);
      go(1);
    } catch (err) {
      if (impState === mine) {
        setProg(steps("fail"));
        impStatus(err.message, "bad");
      }
    }
  }
  $("#impFile").onchange = (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (f) watchVideo({ file: f });
  };
  (() => {
    const dz = $("#impDrop");
    ["dragenter", "dragover"].forEach((ev) =>
      dz.addEventListener(ev, (e) => {
        e.preventDefault();
        if (!dz.classList.contains("off")) dz.classList.add("over");
      }),
    );
    ["dragleave", "drop"].forEach((ev) =>
      dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.remove("over");
      }),
    );
    dz.addEventListener("drop", (e) => {
      if (dz.classList.contains("off")) return;
      const f = e.dataTransfer.files[0];
      if (f && (!f.type || /^video\//.test(f.type))) watchVideo({ file: f });
      else toast("Drop a video file.");
    });
  })();
  $("#impGo").onclick = async (e) => {
    const btn = e.currentTarget,
      v = impState && impState.video;
    if (v && AI.configured() && !impState.running) {
      busy(btn, true, "Claude is watching…");
      await createFromVideo();
      busy(btn, false);
      return;
    }
    let text = $("#impText").value.trim();
    if (v && v.transcript && v.transcript.segments.length)
      text =
        (text ? text + "\n" : "") +
        v.transcript.segments.map((x) => x.text).join(" ");
    if (!text) {
      impStatus(
        "Drop a video, or paste the caption or what the reel says first.",
        "bad",
      );
      return;
    }
    const rewrite = $("#impRewrite").checked && AI.configured();
    busy(btn, true, rewrite ? "Claude is writing…" : "Splitting…");
    try {
      const parts = rewrite
        ? await AI.scriptFromText({ text, niche: S.niche })
        : Tools.splitScript(text);
      if (!parts) throw new Error("Could not find any sentences in that text.");
      const sc = scriptFrom(
        Tools.blocksFrom(parts, { addCta: true }),
        parts.title || shortTitle(parts.hook),
        rewrite ? "Rewritten with Claude" : "From reel link",
      );
      sc.ref = impState && impState.url;
      fitFormat(sc);
      addScript(sc);
      impd.close();
      toast("Script created. Hook and lines are ready to edit");
      go(1);
    } catch (err) {
      impStatus(err.message, "bad");
    } finally {
      busy(btn, false);
    }
  };

  /* ---------- knowledge base: your notes, and scripts written from them ---------- */
  const kbd = $("#kbDialog");
  const kbMsg = (t, k) => noteTo("#kbMsg", t, k);
  function renderKb() {
    const docs = S.kb.docs;
    $("#kbDocs").innerHTML = docs.length
      ? docs
          .map(
            (d) =>
              `<div class="kbdoc"><div><b>${esc(d.title)}</b><small class="muted">${d.text.length.toLocaleString()} characters</small></div><button type="button" class="linkbtn danger" data-kbdel="${esc(d.id)}">Remove</button></div>`,
          )
          .join("")
      : '<p class="muted small">No notes yet. Add your first one below.</p>';
    $$("#kbDocs [data-kbdel]").forEach(
      (b) =>
        (b.onclick = () => {
          S.kb.docs = S.kb.docs.filter((d) => d.id !== b.dataset.kbdel);
          save();
          renderKb();
          if (onStage("feed")) viewFeed();
        }),
    );
    $("#kbAud").value = S.kb.audience || "";
    $("#kbTone").value = S.kb.tone || "";
    $("#kbGo").disabled = false;
    renderKbLearn();
  }
  function renderKbLearn() {
    learnFromReels();
    const arms = S.learn.arms.hook,
      ranked = Tools.rank(
        arms,
        Tools.HOOK_PATTERNS.map((p) => p.id),
      )
        .filter((r) => r.n > 0)
        .slice(0, 4);
    $("#kbLearn").innerHTML = ranked.length
      ? `<div class="lab">What Studio has learned about your hooks</div><div class="chips">${ranked.map((r) => `<span class="chip ${r.mean >= 0.55 ? "good" : ""}" title="${r.n} posts">${esc(patternLabel(r.option))} · ${Math.round(r.mean * 100)}</span>`).join("")}</div><p class="muted small">Each script is written in a hook style chosen from these results, plus one style you have barely tried so it keeps learning.</p>`
      : `<p class="muted small">Studio has no results yet, so it will try different hook styles. Connect Instagram, or link reels on the Calendar, and it learns which styles earn the most engagement, then writes more of those.</p>`;
  }
  function openKb() {
    [dlg, apid, impd, gend, igd].forEach((d) => {
      if (d.open) d.close();
    });
    kbMsg("");
    $("#kbOut").innerHTML = "";
    $("#kbTitle").value = "";
    $("#kbText").value = "";
    renderKb();
    kbd.showModal();
  }
  function addNote(title, text) {
    text = String(text || "").trim();
    if (!text) {
      kbMsg("Add some text first.", "bad");
      return false;
    }
    if (text.length > 20000) {
      kbMsg(
        "That note is over 20,000 characters. Split it into two notes.",
        "bad",
      );
      return false;
    }
    if (
      S.kb.docs.reduce((n, d) => n + d.text.length, 0) + text.length >
      60000
    ) {
      kbMsg(
        "The knowledge base is full (60,000 characters). Remove a note first.",
        "bad",
      );
      return false;
    }
    S.kb.docs.push({
      id: uid(),
      title:
        String(title || "")
          .trim()
          .slice(0, 80) ||
        text.split("\n")[0].slice(0, 60) ||
        "Note",
      text,
    });
    save();
    return true;
  }
  $("#kbAdd").onclick = () => {
    if (addNote($("#kbTitle").value, $("#kbText").value)) {
      $("#kbTitle").value = "";
      $("#kbText").value = "";
      kbMsg("Note added.", "ok");
      renderKb();
      if (onStage("feed")) viewFeed();
    }
  };
  $("#kbFile").onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > 200000) {
      kbMsg(
        "That file is over 200 KB. Paste the important part instead.",
        "bad",
      );
      return;
    }
    const text = await f.text();
    if (/[\u0000-\u0008]/.test(text.slice(0, 2000))) {
      kbMsg(
        "That doesn't look like a text file. Use .txt, .md, .csv or .json.",
        "bad",
      );
      return;
    }
    $("#kbTitle").value = f.name.replace(/\.[^.]+$/, "");
    $("#kbText").value = text.slice(0, 20000);
    kbMsg(
      text.length > 20000
        ? "Imported the first 20,000 characters. Review it, then press Add note."
        : "Imported. Review it, then press Add note.",
      "ok",
    );
  };
  ["#kbAud", "#kbTone"].forEach((sel) =>
    $(sel).addEventListener("change", () => {
      S.kb.audience = $("#kbAud").value.trim();
      S.kb.tone = $("#kbTone").value;
      save();
    }),
  );
  $("#kbGo").onclick = async (e) => {
    if (!AI.configured()) {
      kbd.close();
      openApi();
      return;
    }
    if (
      ($("#kbTitle").value.trim() || $("#kbText").value.trim()) &&
      !addNote($("#kbTitle").value, $("#kbText").value)
    )
      return;
    $("#kbTitle").value = "";
    $("#kbText").value = "";
    renderKb();
    const btn = e.currentTarget;
    busy(btn, true, "Claude is writing…");
    kbMsg("");
    $("#kbOut").innerHTML = "";
    try {
      S.kb.audience = $("#kbAud").value.trim();
      S.kb.tone = $("#kbTone").value;
      learnFromReels();
      const count = +$("#kbCount").value,
        plan = Tools.pickPatterns(S.learn.arms.hook, count),
        reels = liveReels()
          .filter((r) => r.caption)
          .sort((x, y) => Tools.engagement(y) - Tools.engagement(x)),
        winners = reels
          .slice(0, 3)
          .map((r) => Tools.firstLine(r.caption))
          .filter(Boolean),
        avoid = S.scripts
          .slice(0, 12)
          .map((x) => x.blocks[0] && x.blocks[0].text)
          .filter(Boolean);
      const list = await AI.autoScripts({
        docs: S.kb.docs,
        brand: { audience: S.kb.audience, tone: S.kb.tone },
        topic: $("#kbTopic").value.trim(),
        niche: S.niche,
        plan,
        winners,
        avoid,
      });
      const lift = hookLift();
      const made = list.map((parts) => {
        /* of the candidate hooks, keep the one that scores best; keep the others as alternatives */
        const ranked = parts.hooks
          .map((h) => ({ h, s: Tools.scoreHook(h, lift) }))
          .sort((x, y) => y.s - x.s);
        const sc = scriptFrom(
          Tools.blocksFrom(
            { hook: ranked[0].h, body: parts.body, comment: parts.comment },
            { addCta: true },
          ),
          parts.title || shortTitle(ranked[0].h),
          "Written by Studio · " + patternLabel(parts.pattern),
        );
        sc.hooks = ranked.slice(1, 5).map((x) => x.h);
        sc.pattern = parts.pattern;
        applyLearned(sc);
        fitFormat(sc);
        addScript(sc);
        return sc;
      });
      kbMsg(
        `${made.length} script${made.length === 1 ? "" : "s"} added to your library.`,
        "ok",
      );
      $("#kbOut").innerHTML = made
        .map(
          (sc) =>
            `<li><span><b>${esc(sc.title)}</b><small class="muted">${esc(patternLabel(sc.pattern))} · ${esc(sc.blocks[0].text)}</small></span><button type="button" class="btn sm" data-open="${esc(sc.id)}">Open</button></li>`,
        )
        .join("");
      $$("#kbOut [data-open]").forEach(
        (b) =>
          (b.onclick = () => {
            S.activeId = b.dataset.open;
            save();
            kbd.close();
            go(1);
          }),
      );
    } catch (err) {
      kbMsg(err.message, "bad");
    } finally {
      busy(btn, false);
    }
  };

  /* ---------- 01 Discover ---------- */
  function enableDrag(el, decide) {
    let sx = 0,
      dx = 0,
      on = false;
    el.addEventListener("pointerdown", (e) => {
      on = true;
      sx = e.clientX;
      try {
        el.setPointerCapture(e.pointerId);
      } catch (err) {
        /* capture unavailable */
      }
      el.style.transition = "none";
    });
    el.addEventListener("pointermove", (e) => {
      if (!on) return;
      dx = e.clientX - sx;
      el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
      el.style.setProperty("--save", clamp(dx / 110, 0, 1));
      el.style.setProperty("--skip", clamp(-dx / 110, 0, 1));
    });
    const end = () => {
      if (!on) return;
      on = false;
      el.style.transition = "";
      if (Math.abs(dx) > 100) decide(dx > 0 ? "save" : "skip");
      else {
        el.style.transform = "";
        el.style.setProperty("--save", 0);
        el.style.setProperty("--skip", 0);
      }
      dx = 0;
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }
  /* ---------- compress a big video (1, 2 or 3 GB) with the computer's own encoder ---------- */
  const cpd = document.createElement("dialog");
  cpd.id = "cmpDlg";
  cpd.className = "sharedlg";
  document.body.appendChild(cpd);
  cpd.addEventListener("close", () => {
    if (CP && CP.abort && CP.state === "running") CP.abort.abort();
  });
  let CP = null;
  const gb = (n) =>
    n >= 1e9 ? (n / 1e9).toFixed(2) + " GB" : Math.round(n / 1e6) + " MB";
  function openCompress() {
    CP = { state: "pick", preset: "balanced", size: "original" };
    drawCompress();
    cpd.showModal();
  }
  function drawCompress() {
    if (!CP) return;
    const head = `<div class="ph"><h3>Compress a big video</h3><button type="button" class="x" id="cpX" aria-label="Close">${svg("x", 15)}</button></div>`;
    let body = "";
    if (!Compress.supported())
      body = `<p class="warn">This browser cannot compress video. Use Chrome or Edge on a computer.</p>`;
    else if (CP.state === "pick" || CP.state === "error")
      body = `<p class="muted small">Shrinks a 1, 2 or 3 GB video to a fraction of the size at a quality you choose. It runs on your computer with its own video encoder, so nothing is uploaded and the file is never loaded into memory all at once. MP4 and MOV files, H.264 or H.265 pictures with AAC sound.</p>
      ${CP.err ? `<p class="small bad">${esc(CP.err)}</p>` : ""}
      <div class="row end"><button type="button" class="btn ghost" id="cpCancel">Close</button><label class="btn primary filebtn">${svg("download", 15)} Choose a video<input type="file" id="cpFile" accept="video/mp4,video/quicktime,.mp4,.mov,.m4v" hidden></label></div>`;
    else if (CP.state === "ready") {
      const i = CP.opened.info,
        plans = Object.keys(Compress.PRESETS).map((k) => [
          k,
          Compress.planFor(i, k, CP.size),
        ]);
      body = `<div class="cpinfo"><b>${esc(i.name)}</b><span>${i.width}×${i.height} · ${mmss(i.duration)} · ${gb(i.size)} · ${(i.bitrate / 1e6).toFixed(1)} Mbps · ${esc(i.codec.split(".")[0])}</span></div>
      <div class="lab">Quality</div>
      <div class="cmpopts">${plans.map(([k, p]) => `<button type="button" class="cmpopt ${k === CP.preset ? "on" : ""}" data-pre="${k}"><b>${Compress.PRESETS[k].name}</b><span>about ${gb(p.bytes)}</span><em>${Math.round(p.saved * 100)}% smaller</em><small>${Compress.PRESETS[k].note}</small></button>`).join("")}</div>
      <div class="fxrow"><span>Picture size</span><div class="seg" id="cpSize">${[
        ["original", `Keep ${i.width}×${i.height}`],
        ["1080", "1080p"],
        ["720", "720p"],
      ]
        .map(
          ([k, l]) =>
            `<button type="button" data-sz="${k}" class="${k === CP.size ? "on" : ""}">${l}</button>`,
        )
        .join("")}</div></div>
      ${i.audio && !i.audio.aac ? `<p class="warn small">The sound in this file is ${esc(i.audio.codec)}, not AAC, so the compressed video will have no sound.</p>` : ""}
      ${i.rotation ? `<p class="muted small">This is a phone video recorded sideways; it keeps its rotation.</p>` : ""}
      <p class="muted small">${window.showSaveFilePicker ? "You choose where to save it when you press Compress." : "This browser keeps the result in memory, so it works for results under about 1.5 GB."} Keep this tab open while it works.</p>
      <div class="row end"><button type="button" class="btn ghost" id="cpCancel">Close</button><button type="button" class="btn primary" id="cpGo">Compress</button></div>`;
    } else if (CP.state === "running")
      body = `<p class="muted small">Compressing ${esc(CP.opened.info.name)}. Keep this tab open.</p><div class="bar"><i id="cmpBar" style="width:0%"></i></div><p class="small" id="cmpTxt">Starting…</p><div class="row end"><button type="button" class="btn ghost" id="cpStop">Stop</button></div>`;
    else if (CP.state === "done") {
      const r = CP.result,
        size = r.bytes || CP.savedSize || 0,
        was = CP.opened.info.size;
      body = `<div class="state ok">${svg("check", 16)}<div><b>${gb(was)} → ${gb(size)} (${Math.max(0, Math.round((1 - size / was) * 100))}% smaller)</b><span>${r.saved ? "Saved to the file you chose." : "Ready to download."} Took ${Math.round(r.seconds)} s.</span></div></div>
      <div class="row end">${r.blob ? `<a class="btn primary" id="cpDl" download="${esc(CP.opened.info.name.replace(/\.[^.]+$/, ""))}-compressed.mp4" href="${CP.url}">${svg("download", 15)} Download</a>` : ""}<button type="button" class="btn ${r.blob ? "" : "primary"}" id="cpStudio">Edit it in the Studio</button><button type="button" class="btn ghost" id="cpAgain">Compress another</button></div><p class="small bad" id="cpMsg"></p>`;
    }
    cpd.innerHTML = head + body;
    $("#cpX").onclick = () => cpd.close();
    const cc = $("#cpCancel");
    if (cc) cc.onclick = () => cpd.close();
    const f = $("#cpFile");
    if (f)
      f.onchange = async (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;
        CP.err = "";
        $("#cpFile").closest("label").classList.add("busy");
        try {
          CP.opened = await Compress.open(file);
          CP.state = "ready";
        } catch (err) {
          CP.state = "error";
          CP.err = err.message;
        }
        drawCompress();
      };
    $$("#cmpDlg [data-pre]").forEach(
      (b) => (b.onclick = () => ((CP.preset = b.dataset.pre), drawCompress())),
    );
    $$("#cmpDlg [data-sz]").forEach(
      (b) => (b.onclick = () => ((CP.size = b.dataset.sz), drawCompress())),
    );
    const go = $("#cpGo");
    if (go)
      go.onclick = async () => {
        const i = CP.opened.info,
          plan = Compress.planFor(i, CP.preset, CP.size);
        let handle = null;
        if (window.showSaveFilePicker) {
          try {
            handle = await window.showSaveFilePicker({
              suggestedName: i.name.replace(/\.[^.]+$/, "") + "-compressed.mp4",
              types: [
                { description: "MP4 video", accept: { "video/mp4": [".mp4"] } },
              ],
            });
          } catch (err) {
            if (err && err.name === "AbortError") return;
            handle = null;
          }
        }
        CP.state = "running";
        CP.abort = new AbortController();
        drawCompress();
        try {
          const r = await Compress.run(CP.opened, plan, {
            handle,
            signal: CP.abort.signal,
            onProgress: (p, st) => {
              const bar = $("#cmpBar"),
                tx = $("#cmpTxt");
              if (bar) bar.style.width = Math.round(p * 100) + "%";
              if (tx) {
                const el = st.done / Math.max(1, st.fps) || 0,
                  left = p > 0.02 ? (el / p) * (1 - p) : 0;
                tx.textContent = `${Math.round(p * 100)}% · ${st.fps.toFixed(0)} frames a second (${(st.fps / i.fps).toFixed(1)}× faster than playing)${left ? " · about " + (left > 90 ? Math.round(left / 60) + " min" : Math.round(left) + " s") + " left" : ""}`;
              }
            },
          });
          CP.result = r;
          CP.handle = handle;
          if (r.blob) CP.url = URL.createObjectURL(r.blob);
          if (handle) {
            try {
              CP.savedSize = (await handle.getFile()).size;
            } catch (e2) {
              CP.savedSize = 0;
            }
          }
          CP.state = "done";
        } catch (err) {
          CP.state = err.cancelled ? "ready" : "error";
          CP.err = err.cancelled ? "" : err.message;
        }
        if (cpd.open) drawCompress();
      };
    const st = $("#cpStop");
    if (st) st.onclick = () => CP.abort.abort();
    const ag = $("#cpAgain");
    if (ag)
      ag.onclick = () => (
        (CP = { state: "pick", preset: CP.preset, size: CP.size }),
        drawCompress()
      );
    const sd = $("#cpStudio");
    if (sd)
      sd.onclick = async () => {
        const size = CP.result.bytes || CP.savedSize || 0;
        if (size > 1.2e9) {
          $("#cpMsg").textContent =
            "This is too big to keep inside the Studio. Compress to a smaller size or split it into parts first.";
          return;
        }
        try {
          const file = CP.handle
              ? await CP.handle.getFile()
              : new File(
                  [CP.result.blob],
                  CP.opened.info.name.replace(/\.[^.]+$/, "") +
                    "-compressed.mp4",
                  { type: "video/mp4" },
                ),
            sc = await startVideoProject(file);
          cpd.close();
          S.activeId = sc.id;
          save();
          go(2);
        } catch (err) {
          $("#cpMsg").textContent = err.message;
        }
      };
  }

  /* ---------- Discover: edit a real video (upload, folder, link or GitHub) ---------- */
  let vidStatus = "",
    vidBad = false,
    vidList = null,
    vidLinkOpen = false,
    vidLang = "en",
    vidOut = "native",
    vidQ = "";
  const fmtBytes = (n) =>
    n >= 1e6
      ? (n / 1e6).toFixed(1) + " MB"
      : Math.max(1, Math.round(n / 1e3)) + " KB";
  const capLangId = (v) =>
    v === "multi" || v === "en" ? v : Captions.langOf(v).id;
  /** Language, how to write it and how accurate: three small pickers. Read back with capOptsOf(id). */
  const langSel = (id, dis) => {
    const L = Captions.langOf(vidLang),
      opt = (v, l, cur) =>
        `<option value="${v}" ${v === cur ? "selected" : ""}>${l}</option>`;
    return `<span class="langpick"><select id="${id}" ${dis || ""} title="Language spoken in the video">${Captions.LANGS.map((l) => opt(l.id, l.name, L.id)).join("")}</select>
    <select id="${id}Out" ${dis || ""} title="How the captions are written">${[
      ["native", "Write in the language"],
      ["latin", "Write in English letters"],
      ["english", "Translate to English"],
    ]
      .map(([v, l]) => opt(v, l, vidOut))
      .join("")}</select>
    <select id="${id}Q" ${dis || ""} title="Quick is smaller and faster. Accurate is slower and reads regional languages much better.">${[
      ["", "Best for the language"],
      ["fast", "Quick"],
      ["accurate", "Accurate"],
    ]
      .map(([v, l]) => opt(v, l, vidQ))
      .join("")}</select></span>`;
  };
  const capOptsOf = (id) => {
    const g = (s) => ($(s) ? $(s).value : "");
    return {
      lang: g("#" + id) || vidLang,
      out: g("#" + id + "Out") || vidOut,
      quality: g("#" + id + "Q"),
    };
  };
  function pickHtml() {
    return vidList
      ? vidList
          .map(
            (it, i) =>
              `<button type="button" class="vidpickitem" data-i="${i}"><span>${svg("film2", 15)} ${esc(it.name)}</span><small>${fmtBytes(it.size || 0)}</small></button>`,
          )
          .join("")
      : "";
  }
  function videoCardHtml() {
    const sc = S.scripts.find((x) => x.id === S.vidProj && x.footage),
      m = sc && ClipStore.loaded().find((c) => c.id === sc.footage.id);
    return `<section class="panel vidcard" id="vidCard">
    <div class="vidhead"><span class="ic">${svg("film2", 18)}</span><div><b>Edit your own video</b><p class="muted small">Add a video and the studio writes auto captions from its speech, reframes it into a card with graphics above it (or full screen, or graphics only, switching as it goes) and renders it. You can go straight to the Studio, no script needed.</p></div></div>
    <div class="vidactions">
      <label class="btn primary filebtn">${svg("download", 15)} Upload video<input type="file" id="vidFile" accept="video/*" hidden></label>
      <label class="btn filebtn">${svg("layers", 15)} Upload folder<input type="file" id="vidFolder" webkitdirectory multiple hidden></label>
      <button type="button" class="btn" id="vidLinkBtn">${svg("link", 15)} From a link or GitHub</button>
      <button type="button" class="btn" id="vidCompress">${svg("layers", 15)} Compress a big video</button>
      <span class="vidlang">${langSel("vidLang")}</span>
    </div>
    <form class="vidlink" id="vidLinkForm" ${vidLinkOpen ? "" : "hidden"}><input id="vidLink" placeholder="A GitHub repo or file, a Dropbox or Google Drive share link, or a direct video link" autocomplete="off"><button class="btn primary sm" type="submit">Get video</button></form>
    <div class="vidpick" id="vidPick">${pickHtml()}</div>
    <p class="small ${vidBad ? "warn" : "muted"}" id="vidStatus">${esc(vidStatus)}</p>
    ${
      sc && m
        ? `<div class="vidproj"><img alt="" src="${esc(m.thumb || "")}"><div class="vp-info"><b>${esc(m.name)}</b><small>${mmss(m.duration)} · ${sc.captions ? sc.captions.length + " caption lines" : "no captions yet"}${ClipStore.urlOf(sc.footage.id) ? "" : " · loading…"}</small></div>
        <div class="row vp-actions">${langSel("vpLang")}<button type="button" class="btn sm" id="vpCaps">${svg("mic", 14)} ${sc.captions ? "New captions" : "Auto captions"}</button><button type="button" class="btn sm" id="vpDirect">${svg("sparkles", 14)} ${AI.configured() ? "Direct with Claude" : "Connect Claude"}</button><button type="button" class="btn primary sm" id="vpOpen">Open in Studio ${svg("arrow", 14)}</button><button type="button" class="linkbtn danger" id="vpDel">Remove</button></div></div>`
        : ""
    }
  </section>`;
  }
  function bindVideoCard() {
    const say = (t, bad) => {
      vidStatus = t;
      vidBad = !!bad;
      const el = $("#vidStatus");
      if (el) {
        el.textContent = t;
        el.className = "small " + (bad ? "warn" : "muted");
      }
    };
    const back = () => {
      if (onStage("feed")) viewFeed();
    };
    const lang = () => capOptsOf($("#vidLang") ? "vidLang" : "vpLang");
    $("#vidCompress").onclick = openCompress;
    async function addVideoFlow(file) {
      const co = lang();
      vidLang = co.lang;
      vidOut = co.out;
      vidQ = co.quality;
      say("Adding your video…");
      let sc = null;
      try {
        sc = await startVideoProject(file);
        vidList = null;
        say("Video added. Writing auto captions…");
        try {
          await makeCaptions(sc, co, (t) => say(t));
          say(
            `Ready: ${sc.captions.length} caption lines. Open it in the Studio, or direct it with Claude first.`,
          );
        } catch (err) {
          say(err.message + " You can try again with the button below.", true);
        }
      } catch (err) {
        say(err.message, true);
      }
      back();
    }
    async function downloadAndAdd(url, name) {
      say("Downloading… 0%");
      try {
        const file = await Cloud.fetchVideo(url, name, (p) =>
          say("Downloading… " + Math.round(p * 100) + "%"),
        );
        await addVideoFlow(file);
      } catch (err) {
        say(err.message, true);
      }
    }
    const pick = $("#vidPick");
    const bindPick = () =>
      $$("#vidPick [data-i]").forEach(
        (b) =>
          (b.onclick = () => {
            const it = vidList[+b.dataset.i];
            if (it.file) addVideoFlow(it.file);
            else downloadAndAdd(it.url, it.fname || it.name);
          }),
      );
    bindPick();
    const vf = $("#vidFile");
    if (vf)
      vf.onchange = () => {
        const f = vf.files && vf.files[0];
        if (f) addVideoFlow(f);
      };
    const vd = $("#vidFolder");
    if (vd)
      vd.onchange = () => {
        const vids = [...(vd.files || [])].filter(
          (f) => Cloud.VIDEO_RE.test(f.name) || /^video\//.test(f.type),
        );
        if (!vids.length) {
          say("No videos (mp4, mov, webm) in that folder.", true);
          return;
        }
        vidList = vids.map((f) => ({
          name: f.webkitRelativePath || f.name,
          size: f.size,
          file: f,
        }));
        say(
          vids.length === 1
            ? "One video found. Pick it."
            : `${vids.length} videos found. Pick one.`,
        );
        pick.innerHTML = pickHtml();
        bindPick();
      };
    $("#vidLinkBtn").onclick = () => {
      vidLinkOpen = !vidLinkOpen;
      $("#vidLinkForm").hidden = !vidLinkOpen;
      if (vidLinkOpen) $("#vidLink").focus();
    };
    $("#vidLinkForm").onsubmit = async (e) => {
      e.preventDefault();
      try {
        const t = Cloud.parse($("#vidLink").value);
        if (t.kind === "repo") {
          say("Reading the repository…");
          const items = await Cloud.listRepo(t.owner, t.repo, t.ref, t.path);
          if (!items.length) {
            say(
              "No videos (mp4, mov, webm) were found in that repository.",
              true,
            );
            return;
          }
          vidList = items.map((i) => ({
            name: i.path,
            size: i.size,
            url: i.url,
            fname: i.name,
          }));
          say(
            `${items.length} video${items.length === 1 ? "" : "s"} found in the repository. Pick one.`,
          );
          pick.innerHTML = pickHtml();
          bindPick();
        } else await downloadAndAdd(t.url, t.name);
      } catch (err) {
        say(err.message, true);
      }
    };
    const sc = S.scripts.find((x) => x.id === S.vidProj && x.footage);
    if (!sc) return;
    if (!ClipStore.loaded().find((c) => c.id === sc.footage.id)) {
      /* the clip list loads in the background: draw the project once it is here */
      ClipStore.list()
        .then((l) => {
          if (l.find((c) => c.id === sc.footage.id)) back();
        })
        .catch(() => {});
      return;
    }
    ClipStore.list()
      .then(() => ClipStore.ensure([sc.footage.id]))
      .catch(() => {});
    $("#vpCaps").onclick = async (e) => {
      const btn = e.currentTarget;
      const co = capOptsOf("vpLang");
      vidLang = co.lang;
      vidOut = co.out;
      vidQ = co.quality;
      busy(btn, true, "Working…");
      try {
        await makeCaptions(sc, co, (t) => say(t));
        say(`Ready: ${sc.captions.length} caption lines.`);
      } catch (err) {
        say(err.message, true);
      }
      back();
    };
    $("#vpDirect").onclick = (e) =>
      directScript(sc, e.currentTarget, () => {
        say("Claude directed the video. Open it in the Studio.");
        back();
      });
    $("#vpOpen").onclick = () => {
      S.activeId = sc.id;
      save();
      go(2);
    };
    $("#vpDel").onclick = () => {
      if (
        !confirm("Remove this video project, with its saved video and renders?")
      )
        return;
      deleteScript(sc.id);
      vidStatus = "";
      back();
    };
  }
  /* ---------- templates: finished scripts with a look, graphics and sound, ready to fill in ---------- */
  let tplCat = "All";
  const TPL_POSTERS = new Map(); // template id -> small picture
  /** The script a template makes: the filled-in lines, the look, the graphics and the sound. */
  function tplScript(tpl, typed) {
    const sc = scriptFrom(
      Templates.blocksOf(tpl, typed),
      Templates.titleOf(tpl, typed),
      "Template: " + tpl.name,
    );
    if (themeByName(tpl.theme)) sc.style.theme = tpl.theme;
    sc.style.pace = tpl.pace || "Balanced";
    if (tpl.preset && RV.PRESETS[tpl.preset])
      Object.assign(sc.style.fx, RV.PRESETS[tpl.preset]);
    if (tpl.preset === "Motion graphics") sc.motion = true;
    setGfx(
      sc.style.fx,
      Array.isArray(tpl.gfx)
        ? tpl.gfx
        : tpl.gfx === null
          ? RV.GFX.map((g) => g[0])
          : [],
    );
    sc.style.fx.gfxsfx = 0.6;
    if (tpl.mood && tpl.mood !== "off") sc.style.fx.mood = tpl.mood;
    return sc;
  }
  /** A picture of the template: one real frame, drawn by the same renderer that makes the video. */
  async function tplPoster(tpl) {
    if (TPL_POSTERS.has(tpl.id)) return TPL_POSTERS.get(tpl.id);
    let url = "";
    try {
      const sc = tplScript(tpl),
        p = planFor(sc),
        s = p.scenes[Math.min(2, p.scenes.length - 1)],
        big = document.createElement("canvas");
      big.width = RV.W;
      big.height = RV.H;
      RV.draw(big.getContext("2d"), p, s.start + Math.min(1.2, s.dur * 0.75));
      const sm = document.createElement("canvas");
      sm.width = 216;
      sm.height = 384;
      sm.getContext("2d").drawImage(big, 0, 0, 216, 384);
      url = sm.toDataURL("image/jpeg", 0.84);
    } catch (e) {
      url = "";
    }
    TPL_POSTERS.set(tpl.id, url);
    return url;
  }
  const tplShown = () =>
    Templates.LIST.filter(
      (t) =>
        (S.format === "all" || t.fits.includes(S.format)) &&
        (tplCat === "All" || t.cat === tplCat),
    );
  function tplGalleryHtml() {
    const list = tplShown();
    return `<section class="panel tplgal" id="tplGal"><div class="ph"><h3>${svg("layers", 17)} Templates <small class="muted">${list.length} ready to use</small></h3><span class="muted small">Pick one, fill in the blanks, and the script, look, graphics and sound are done.</span></div>
    <div class="tplcats" role="tablist">${Templates.CATS.map((c) => `<button type="button" role="tab" class="chip btnchip ${c === tplCat ? "on" : ""}" data-tcat="${esc(c)}" aria-selected="${c === tplCat}">${esc(c)}</button>`).join("")}</div>
    <div class="tplrow">${list.length ? list.map((t) => `<article class="tplcard"><div class="tplposter" data-poster="${t.id}">${TPL_POSTERS.get(t.id) ? `<img alt="" src="${TPL_POSTERS.get(t.id)}">` : '<span class="tplskel"></span>'}<span class="tplbadge">${esc(t.lang)}</span></div><b>${esc(t.name)}</b><small>${esc(t.blurb)}</small><button type="button" class="btn sm primary" data-use="${t.id}">Use template</button></article>`).join("") : '<p class="muted">No templates in this group for the chosen style. Pick All styles.</p>'}</div></section>`;
  }
  function bindTemplates() {
    $$("#tplGal [data-tcat]").forEach(
      (b) =>
        (b.onclick = () => {
          tplCat = b.dataset.tcat;
          viewFeed();
        }),
    );
    $$("#tplGal [data-use]").forEach(
      (b) => (b.onclick = () => openTemplate(Templates.byId(b.dataset.use))),
    );
    /* the pictures are drawn one at a time so the page stays responsive */
    (async () => {
      for (const t of tplShown()) {
        if (TPL_POSTERS.has(t.id)) continue;
        const u = await tplPoster(t),
          box = $(`#tplGal [data-poster="${t.id}"]`);
        if (!box) return;
        if (u)
          box.querySelector(".tplskel") &&
            box.querySelector(".tplskel").replaceWith(
              Object.assign(document.createElement("img"), {
                src: u,
                alt: "",
              }),
            );
        await sleep(20);
      }
    })();
  }
  const tpd = document.createElement("dialog");
  tpd.id = "tplDlg";
  tpd.className = "sharedlg";
  document.body.appendChild(tpd);
  tpd.addEventListener("click", (e) => {
    if (e.target === tpd) tpd.close();
  });
  function openTemplate(tpl) {
    if (!tpl) return;
    const typed = {};
    const fieldsHtml = tpl.fields
      .map(
        (f) =>
          `<label>${esc(f.label)}<input data-k="${f.k}" type="text" autocomplete="off" placeholder="${esc(f.def)}" value="${esc(f.def)}"></label>`,
      )
      .join("");
    tpd.innerHTML = `<div class="ph"><h3>${esc(tpl.name)}</h3><button type="button" class="x" id="tpX" aria-label="Close">${svg("x", 15)}</button></div>
      <p class="muted">${esc(tpl.blurb)}${tpl.kind === "video" ? "" : ". Replace the examples with your own words."}</p>
      ${tpl.kind === "video" ? `<p class="small">Choose your video. Studio writes captions from its speech in the language you pick, sets this look, and opens it in the Studio.</p><div class="row">${langSel("tplLang")}</div><p class="small muted" id="tplMsg"></p><div class="row end"><button type="button" class="btn ghost" id="tpCancel">Cancel</button><label class="btn primary filebtn">${svg("download", 15)} Choose video<input type="file" id="tpFile" accept="video/*" hidden></label></div>` : `<div class="tplfields">${fieldsHtml}</div><div class="tplprev" id="tplPrev"></div><div class="row end"><button type="button" class="btn ghost" id="tpCancel">Cancel</button><button type="button" class="btn primary" id="tpGo">${svg("sparkles", 15)} Create script</button></div>`}`;
    tpd.showModal();
    $("#tpX").onclick = $("#tpCancel").onclick = () => tpd.close();
    if (tpl.kind === "video") {
      const msg = (t, bad) => {
        const m = $("#tplMsg");
        if (m) {
          m.textContent = t;
          m.className = "small " + (bad ? "bad" : "muted");
        }
      };
      $("#tpFile").onchange = async (e) => {
        const f = e.target.files[0];
        e.target.value = "";
        if (!f) return;
        const co = capOptsOf("tplLang");
        vidLang = co.lang;
        vidOut = co.out;
        vidQ = co.quality;
        try {
          msg("Adding your video…");
          const sc = await startVideoProject(f);
          useVideoLook(sc, tpl);
          try {
            await makeCaptions(sc, co, (t) => msg(t));
          } catch (err) {
            toast(err.message + " You can add captions again in the Studio.");
          }
          tpd.close();
          S.activeId = sc.id;
          save();
          go(2);
        } catch (err) {
          msg(err.message, true);
        }
      };
      return;
    }
    const prev = () => {
      $$("#tplDlg [data-k]").forEach((i) => (typed[i.dataset.k] = i.value));
      $("#tplPrev").innerHTML = Templates.blocksOf(tpl, typed)
        .map(
          (b) =>
            `<p class="${b.type}"><span>${b.type === "hook" ? "Hook" : b.type === "comment" ? "Ending" : "Line"}</span>${esc(b.text)}</p>`,
        )
        .join("");
    };
    $$("#tplDlg [data-k]").forEach((i) => (i.oninput = prev));
    prev();
    $("#tpGo").onclick = () => {
      prev();
      const sc = tplScript(tpl, typed);
      if (S.format !== "all" && !tpl.fits.includes(S.format))
        S.format = tpl.fits[0];
      const learned = false;
      fitFormat(sc);
      addScript(sc);
      tpd.close();
      toast(`${tpl.name} is ready. Edit any line, then make the video.`);
      go(1);
    };
  }
  /** The look of a "your own video" template, on top of the plain video project. */
  function useVideoLook(sc, tpl) {
    const v = tpl.video || {};
    if (themeByName(tpl.theme)) sc.style.theme = tpl.theme;
    if (tpl.preset && RV.PRESETS[tpl.preset])
      Object.assign(sc.style.fx, RV.PRESETS[tpl.preset]);
    sc.footage.reframe = v.reframe || "mixed";
    sc.footage.shape = v.shape || "square";
    Object.assign(sc.style.fx, {
      outline: true,
      layout: v.layout || "bottom",
      labels: false,
      progress: false,
      particles: "none",
      gfxsfx: v.graphics === false ? 0 : 0.6,
    });
    setGfx(
      sc.style.fx,
      v.graphics === false
        ? []
        : Array.isArray(tpl.gfx)
          ? tpl.gfx
          : RV.GFX.map((g) => g[0]),
    );
    if (tpl.mood && tpl.mood !== "off") sc.style.fx.mood = tpl.mood;
    sc.capPosSet = true;
    save();
  }
  function viewFeed() {
    const reels = allReels(),
      rest = reels.filter(
        (f) => !S.saved.includes(f.id) && !S.skipped.includes(f.id),
      );
    const top = rest[0],
      mid = rest[1],
      low = rest[2];
    const sel = reels.find(
      (f) =>
        f.id ===
        (S.selectedSaved != null
          ? S.selectedSaved
          : S.saved[S.saved.length - 1]),
    );
    const card = (
      f,
      cls,
      extra,
    ) => `<div class="reel ${cls}" ${cls === "r1" ? 'id="topReel"' : ""} style="--c1:${f.g[0]};--c2:${f.g[1]}">${extra || ""}<span class="sheen"></span><span class="play">${svg("play", 22)}</span>
    <div class="t">${esc(f.title)}</div><div class="m">${f.mult ? `<span class="mult">${svg("flame", 13)} ${f.mult}× usual</span>` : ""}<span class="views">${svg("eye", 14)} ${esc(f.views)}</span></div></div>`;
    $("#view").innerHTML = `
  <section class="panel kbcard" id="kbCard"><div class="kbtext"><span class="ic">${svg("layers", 18)}</span><div><b>Knowledge base</b><p class="muted small">${S.kb.docs.length ? `${S.kb.docs.length} note${S.kb.docs.length === 1 ? "" : "s"} about your business. Generate scripts that use only your facts.` : "Teach Studio about your business once, then generate scripts from your own facts."}</p></div></div><div class="row"><button type="button" class="btn" id="kbOpen">${S.kb.docs.length ? "Open" : "Add notes"}</button><button type="button" class="btn primary" id="kbQuick" ${S.kb.docs.length ? "" : "disabled"}>${svg("sparkles", 16)} Generate scripts</button></div></section>
  ${videoCardHtml()}
  <form class="importbar panel" id="importBar"><span class="ic">${svg("link", 18)}</span><input id="importUrl" placeholder="Paste an Instagram reel link to turn it into a script…" autocomplete="off"><button class="btn primary" type="submit">Import</button></form>
  <div class="fmtrow"><span class="lab">What kind of video?</span>${formatBar("fmtBar")}</div>
  ${tplGalleryHtml()}
  <div class="toolbar"><span class="chip">${esc(S.niche)}</span><span class="chip hot">${svg("flame", 14)} Winning in your niche</span><span class="spacer"></span>
    <span class="chip">${svg("heart", 14)} Saved ${S.saved.length}</span></div>
  <div class="feed">
    <div class="deck-wrap">
      <div class="deck" id="deck">
        ${low ? card(low, "r3") : ""}${mid ? card(mid, "r2") : ""}
        ${top ? card(top, "r1", '<span class="stamp save">SAVE</span><span class="stamp skip">SKIP</span>') : `<div class="panel empty">You've swiped everything.<button class="btn primary" id="reset" type="button">Reload feed</button></div>`}
      </div>
      <div class="deck-btns">
        <button class="round skip" id="skip" type="button" title="Skip (←)" aria-label="Skip">${svg("x", 22)}</button>
        <button class="round sm" id="undo" type="button" title="Undo" aria-label="Undo">${svg("undo", 18)}</button>
        <button class="round save" id="saveReel" type="button" title="Save (→)" aria-label="Save">${svg("heart", 24)}</button>
      </div>
      <p class="hint">Drag the card, or press ← and → on your keyboard</p>
    </div>
    <aside class="panel side">
      <div class="lab">Saved</div>
      ${
        sel
          ? `<div class="saved-item"><b>${esc(sel.title)}</b><span>${svg("eye", 14)} ${esc(sel.views)}${sel.mult ? ` · <em>${sel.mult}× usual</em>` : ""}${sel.url ? ` · <a href="${esc(sel.url)}" target="_blank" rel="noopener">open ↗</a>` : ""}</span></div>
      <div class="lab">Why it works</div><div class="chips">${sel.why.map((w, i) => `<span class="chip blue" style="--i:${i}">${esc(w)}</span>`).join("")}</div>`
          : '<p class="muted">Save a reel (♥) and the reason it works shows up here.</p>'
      }
      ${
        S.saved.length > 1
          ? `<div class="saved-list">${S.saved
              .map((id) => {
                const f = reels.find((x) => x.id === id);
                return f
                  ? `<button type="button" data-sel="${esc(id)}" class="${sel && sel.id === id ? "sel" : ""}">${esc(f.title)}</button>`
                  : "";
              })
              .join("")}</div>`
          : ""
      }
      <button class="btn primary wide" id="revoice" type="button" ${sel ? "" : "disabled"}>${svg("sparkles", 17)} Draft a script from this</button>
    </aside>
  </div>`;
    bindVideoCard();
    const act = (kind) => {
      const el = $("#topReel");
      if (!el || !top) return;
      el.style.transition = "";
      el.style.opacity = "0";
      el.style.transform =
        kind === "save"
          ? "translateX(560px) rotate(26deg)"
          : "translateX(-560px) rotate(-26deg)";
      el.style.setProperty(kind === "save" ? "--save" : "--skip", 1);
      setTimeout(() => {
        S.history.push({ id: top.id, kind });
        if (kind === "save") {
          S.saved.push(top.id);
          S.selectedSaved = top.id;
        } else S.skipped.push(top.id);
        save();
        if (onStage("feed")) viewFeed();
      }, 300);
    };
    if (top) enableDrag($("#topReel"), act);
    $("#saveReel").onclick = () => act("save");
    $("#skip").onclick = () => act("skip");
    $("#undo").onclick = () => {
      const h = S.history.pop();
      if (!h) return;
      S.saved = S.saved.filter((x) => x !== h.id);
      S.skipped = S.skipped.filter((x) => x !== h.id);
      save();
      viewFeed();
    };
    const r = $("#reset");
    if (r)
      r.onclick = () => {
        S.saved = [];
        S.skipped = [];
        S.history = [];
        save();
        viewFeed();
      };
    $$("[data-sel]").forEach(
      (b) =>
        (b.onclick = () => {
          const id = b.dataset.sel;
          S.selectedSaved = isNaN(id) ? id : +id;
          save();
          viewFeed();
        }),
    );
    bindFormat("fmtBar");
    bindTemplates();
    $("#kbOpen").onclick = openKb;
    $("#kbQuick").onclick = openKb;
    $("#revoice").onclick = () => openImport(sel && sel.url ? sel.url : "");
    $("#importBar").onsubmit = (e) => {
      e.preventDefault();
      const v = $("#importUrl").value.trim();
      if (v) openImport(v);
    };
    $("#importUrl").addEventListener("paste", () =>
      setTimeout(() => {
        const v = $("#importUrl").value.trim();
        if (Tools.parseReelUrl(v)) openImport(v);
      }, 0),
    );
  }

  /* ---------- 02 Scripts ---------- */
  function timelineHtml(sc) {
    const segs = sc.blocks.map((b) => ({
        type: b.type,
        s: Math.max(1.2, words(b.text).length / wps(sc)),
      })),
      tot = segs.reduce((a, s) => a + s.s, 0) || 1;
    return segs
      .map(
        (s) =>
          `<i class="tseg ${s.type}" style="flex:${s.s / tot}" title="${s.type} · ${s.s.toFixed(1)} s"></i>`,
      )
      .join("");
  }
  function breakdownHtml(sc) {
    if (!sc.breakdown || !sc.breakdown.length) return "";
    const frames = BD.get(sc.id) || [];
    return `<details class="breakdown"><summary>${svg("film2", 15)} Reel breakdown · ${sc.breakdown.length} frames</summary><div class="bdlist">${sc.breakdown.map((b, i) => `<div class="bditem">${frames[i] ? `<img src="data:image/jpeg;base64,${frames[i].jpeg}" alt="">` : '<span class="bdno"></span>'}<div><b>${Number(b.t).toFixed(1)}s</b><p>${esc(b.visual)}</p>${b.text ? `<p class="bdtext">“${esc(b.text)}”</p>` : ""}</div></div>`).join("")}</div></details>`;
  }
  function hookAltsHtml(sc) {
    const alts = sc.hooks || [];
    const style =
      sc.blocks[0] && sc.blocks[0].text
        ? patternLabel(Tools.hookPattern(sc.blocks[0].text))
        : "";
    if (!alts.length && !style) return "";
    const lift = hookLift();
    return `<div class="hookalts"><span class="muted small">${svg("flame", 13)} Hook style: <b>${esc(style)}</b>${sc.blocks[0] ? ` · score ${Tools.scoreHook(sc.blocks[0].text, lift)}` : ""}</span>${alts.length ? `<div class="altlist">${alts.map((h, i) => `<button type="button" class="chip btnchip" data-hookalt="${i}" title="Swap this in as the hook (score ${Tools.scoreHook(h, lift)})">${esc(h)}</button>`).join("")}</div>` : ""}</div>`;
  }
  function viewScript() {
    const sc = active();
    const draw = () => {
      $("#view").innerHTML = `
    <div class="scripts">
      <aside class="lib">
        <button class="btn primary wide" id="storyBtn" type="button">${svg("wand", 16)} Story brief → video plan</button>
        <button class="btn wide" id="impBtn" type="button">${svg("link", 16)} Import from reel link</button>
        ${S.scripts.filter(isGenerated).length ? `<button class="btn wide danger-o" id="delGen" type="button">${svg("trash", 15)} Delete generated (${S.scripts.filter(isGenerated).length})</button>` : ""}
        ${S.scripts.map((x) => `<div class="libitem ${x.id === sc.id ? "sel" : ""}"><button type="button" data-open="${x.id}"><b>${esc(x.title || "Untitled")}</b><span>${mmss(seconds(x))} · ${videoOf(x) ? "rendered" : "draft"}</span></button><button type="button" class="x" data-rm="${x.id}" title="Delete script" aria-label="Delete script">${svg("trash", 15)}</button></div>`).join("")}
      </aside>
      <section class="editor panel">
        <div class="ed-head"><input class="title-in" id="sTitle" value="${esc(sc.title)}" aria-label="Script title"><span class="chip" id="dur">${mmss(seconds(sc))}</span><span class="chip blue">${svg("link", 13)} ${esc(sc.source)}</span><button type="button" class="btn sm danger-o" id="delScript">${svg("trash", 14)} Delete</button></div>
        <div class="timeline" id="timeline" aria-hidden="true">${timelineHtml(sc)}</div>
        ${breakdownHtml(sc)}
        ${blueprintHtml(sc)}
        <p class="tip">${svg("sparkles", 14)} Paste a whole caption into the hook line, or the line below it, and it splits into lines. Paste a reel link to import it.</p>
        ${hookAltsHtml(sc)}
        <div id="blocks">${sc.blocks
          .map(
            (b, i) => `
          <div class="blk ${b.type}" style="--i:${i}">${b.type !== "body" ? `<span class="tag">${b.type === "hook" ? "Hook" : "Comment"}</span>` : ""}
            <textarea data-i="${i}" rows="1" aria-label="${b.type} line" placeholder="${b.type === "hook" ? "Start with your hook…" : b.type === "comment" ? "End with a comment call-to-action…" : "One idea per line…"}">${esc(b.text)}</textarea>
            ${b.type === "body" ? `<button class="x" type="button" data-del="${i}" title="Remove line" aria-label="Remove line">${svg("x", 15)}</button>` : ""}</div>`,
          )
          .join("")}
          <button class="btn" id="addLine" type="button">${svg("plus", 15)} Add line</button>
        </div>
      </section>
      <aside class="panel insight">
        <div class="lab">Virality score</div><div id="ringWrap"></div><div id="virParts"></div>
        <div class="lab">Checks</div><ul class="checks" id="checks"></ul>
        <div class="lab">Fixes</div><ul class="fixes" id="fixes"></ul>
        <button class="btn primary wide" id="toProd" type="button">Make the video ${svg("arrow", 16)}</button>
      </aside>
    </div>`;
      const upd = () => {
        $("#checks").innerHTML = checks(sc)
          .map(
            ([l, ok]) =>
              `<li><span class="ck ${ok ? "" : "bad"}">${ok ? svg("check", 12) : ""}</span>${l}</li>`,
          )
          .join("");
        const v = virality(sc);
        $("#ringWrap").innerHTML = ringHtml(v.score, 112);
        const nf = (n) =>
          n >= 1e6
            ? (n / 1e6).toFixed(1) + "M"
            : n >= 1e3
              ? Math.round(n / 1e3) + "K"
              : String(n);
        $("#virParts").innerHTML =
          '<div class="vparts">' +
          v.parts
            .map(
              (p) =>
                `<div class="vp" title="${p.got} of ${p.max}"><span>${p.name}</span><i><b style="width:${(p.got / p.max) * 100}%"></b></i><em>${p.got}/${p.max}</em></div>`,
            )
            .join("") +
          "</div>" +
          (v.pred
            ? `<p class="small vpred">Likely <b>${nf(v.pred.lo)} to ${nf(v.pred.hi)}</b> views, from your median of ${nf(v.pred.med)}. Confidence: ${v.conf}.</p>`
            : `<p class="muted small vpred">Scored from structure only. Connect Instagram and open Insights so Studio can calibrate it to your own reels.</p>`) +
          (v.calib.length
            ? `<p class="muted small">${esc(v.calib.join(" · "))}</p>`
            : "");
        $("#fixes").innerHTML = v.fixes.length
          ? v.fixes
              .map(
                (f) =>
                  `<li><span class="at">${mmss(f.t)}</span><span>${esc(f.msg)}</span></li>`,
              )
              .join("")
          : '<li class="none">No fixes. Ready to make.</li>';
        $("#dur").textContent = mmss(seconds(sc));
        $("#timeline").innerHTML = timelineHtml(sc);
      };
      const grow = (t) => {
        t.style.height = "auto";
        t.style.height = t.scrollHeight + "px";
      };
      $$("#blocks textarea").forEach((t) => {
        grow(t);
        t.oninput = () => {
          sc.blocks[+t.dataset.i].text = t.value;
          if (videoOf(sc) && !sc.prod.videoUrl) invalidate(sc);
          grow(t);
          upd();
          save();
        };
        t.onpaste = (e) => {
          const txt = (e.clipboardData || window.clipboardData).getData("text");
          if (!txt) return;
          if (Tools.parseReelUrl(txt) && words(txt).length === 1) {
            e.preventDefault();
            openImport(txt.trim());
            return;
          }
          const before = sc.blocks.length,
            r = Tools.splitPaste(sc.blocks, +t.dataset.i, txt, {
              start: t.selectionStart,
              end: t.selectionEnd,
            });
          if (!r) return;
          e.preventDefault();
          sc.blocks = r.blocks;
          sc.dir = [];
          invalidate(sc);
          save();
          draw();
          const ta = $$("#blocks textarea")[r.focus];
          if (ta) {
            ta.focus();
            ta.setSelectionRange(ta.value.length, ta.value.length);
          }
          toast(`Spread over ${r.blocks.length - before + 1} lines`);
        };
      });
      $$("[data-del]").forEach(
        (b) =>
          (b.onclick = () => {
            sc.blocks.splice(+b.dataset.del, 1);
            sc.dir = [];
            invalidate(sc);
            save();
            draw();
          }),
      );
      $$("[data-open]").forEach(
        (b) =>
          (b.onclick = () => {
            S.activeId = b.dataset.open;
            save();
            viewScript();
          }),
      );
      $$("[data-rm]").forEach(
        (b) =>
          (b.onclick = () => {
            if (!confirm("Delete this script and its saved video?")) return;
            deleteScript(b.dataset.rm);
            viewScript();
          }),
      );
      const ds = $("#delScript");
      if (ds)
        ds.onclick = () => {
          if (!confirm("Delete this script and its saved video?")) return;
          deleteScript(sc.id);
          viewScript();
        };
      const dg = $("#delGen");
      if (dg)
        dg.onclick = () => {
          const list = S.scripts.filter(isGenerated);
          if (
            !confirm(
              `Delete ${list.length} generated script${list.length === 1 ? "" : "s"} (written by Claude or imported from reels), with their saved videos? Your own blank scripts and video projects stay.`,
            )
          )
            return;
          list.forEach((x) => deleteScript(x.id));
          viewScript();
        };
      $$("[data-hookalt]").forEach(
        (b) =>
          (b.onclick = () => {
            const i = +b.dataset.hookalt,
              old = sc.blocks[0].text;
            sc.blocks[0].text = sc.hooks[i];
            sc.hooks[i] = old;
            sc.pattern = Tools.hookPattern(sc.blocks[0].text);
            sc.prod = defaultProd();
            save();
            viewScript();
          }),
      );
      $("#storyBtn").onclick = () => openStory();
      $("#impBtn").onclick = () => openImport("");
      $("#addLine").onclick = () => {
        const ci = sc.blocks.findIndex((b) => b.type === "comment");
        sc.blocks.splice(ci < 0 ? sc.blocks.length : ci, 0, {
          type: "body",
          text: "",
        });
        sc.dir = [];
        invalidate(sc);
        save();
        draw();
      };
      $("#sTitle").oninput = (e) => {
        sc.title = e.target.value;
        save();
      };
      $("#toProd").onclick = () => go(2);
      upd();
    };
    draw();
  }

  /* ---------- 03 Studio (real video generation) ---------- */
  const PSTEPS = [["Script"], ["Voice"], ["Visuals"], ["Edit"]];
  /* ---------- cartoon clips: matching your clips to the scenes of a script ---------- */
  const SETTING_WORDS = {
    beach:
      /beach|sea\b|sand|coconut|vacation|holiday|island|goa|sun|swim|budget/i,
    metro: /metro|train|station|platform|commute|gap\b|marksheet|travel/i,
    street:
      /\bauto\b|rickshaw|street|road|traffic|fare|biryani|bargain|negotiat|file\b/i,
    "bus stand": /\bbus\b|stand|stop\b|wait/i,
    interview:
      /interview|embassy|window|counter|officer|question|token|answer|appa|statement/i,
    court: /court|judge|appeal|refus|trial|lawyer|reject|deny|denied/i,
    kitchen:
      /home|mother|amma|appa|father|kitchen|family|parents|dinner|refund|childhood|since/i,
    office: /agent|agency|consult|office|sharma|overseas|trial|fees?|policy/i,
  };
  const clipMetas = () => ClipStore.loaded().filter((m) => !m.footage);
  const clipUse = (m) => Object.assign({ usable: ClipStore.usable(m) }, m);
  function clipPlanFor(sc) {
    if (!sc.clips || !sc.clips.length) return null;
    return sc.blocks.map((b, i) => {
      const a = sc.clips[i];
      if (!a || !a.clip) return null;
      const m = clipMetas().find((c) => c.id === a.clip),
        url = m ? ClipStore.urlOf(m.id) : "";
      if (!m || !url) return null;
      const usable = ClipStore.usable(m),
        first = ClipStore.first(m);
      return {
        url,
        start: Math.min(
          Math.max(a.start || 0, first),
          Math.max(first, usable - 2),
        ),
        usable,
        id: m.id,
      };
    });
  }
  /** Load the video files the script uses. Resolves true when something new became ready. */
  async function ensureClips(sc) {
    await ClipStore.list();
    const ids = [
      ...new Set(
        (sc.clips || [])
          .filter(Boolean)
          .map((x) => x.clip)
          .concat(sc.presenter && sc.presenter.on ? keywordClips(sc).filter(Boolean).map((x) => x.clip) : []),
      ),
    ];
    const before = ids.filter((id) => ClipStore.urlOf(id)).length;
    await ClipStore.ensure(ids);
    return ids.filter((id) => ClipStore.urlOf(id)).length > before;
  }
  /** Keyword matching: a quick local fallback when Claude isn't connected. */
  function keywordClips(sc) {
    const lib = clipMetas();
    if (!lib.length) return [];
    const used = {},
      out = [];
    let last = "";
    sc.blocks.forEach((b, i) => {
      if (!b.text.trim()) {
        out[i] = null;
        return;
      }
      const words = b.text.toLowerCase();
      const scored = lib.map((c) => {
        let score = 0;
        if (SETTING_WORDS[c.setting] && SETTING_WORDS[c.setting].test(words))
          score += 3;
        (c.tags || []).forEach((t) => {
          if (t && words.includes(t)) score += 2;
        });
        (c.desc || "")
          .toLowerCase()
          .split(/\W+/)
          .filter((w) => w.length > 4)
          .forEach((w) => {
            if (words.includes(w)) score += 0.5;
          });
        score -= (used[c.id] || 0) * 1.5;
        if (c.id === last && lib.length > 1) score -= 1;
        return { c, score };
      });
      scored.forEach((x) => {
        if (x.c.id === last) x.score -= 2; // not the same clip twice in a row
      });
      scored.sort((x, y) => y.score - x.score);
      const pick = scored[0].c,
        usable = ClipStore.usable(pick);
      out[i] = {
        clip: pick.id,
        start:
          ClipStore.first(pick) +
          Math.round(
            ((used[pick.id] || 0) * 3) %
              Math.max(1, usable - ClipStore.first(pick) - 2),
          ),
      };
      used[pick.id] = (used[pick.id] || 0) + 1;
      last = pick.id;
    });
    return out;
  }
  /** Pick a clip for every scene: Claude when connected (it reads the clip descriptions), keywords otherwise. */
  async function assignClips(sc, opts = {}) {
    await ClipStore.list();
    const lib = clipMetas();
    if (!lib.length) return false;
    let plan = null;
    if (AI.configured() && opts.ai !== false) {
      try {
        const idx = sc.blocks
          .map((b, i) => (b.text.trim() ? i : -1))
          .filter((i) => i >= 0);
        const picks = await AI.pickClips({
          scenes: idx.map((i) => sc.blocks[i].text),
          clips: lib.map(clipUse),
          title: sc.title,
        });
        plan = [];
        idx.forEach((bi, k) => {
          const pk = picks[k];
          plan[bi] =
            pk && lib.some((c) => c.id === pk.clip)
              ? { clip: pk.clip, start: pk.start }
              : null;
        });
        if (!plan.some(Boolean)) plan = null;
      } catch (e) {
        plan = null;
      }
    }
    sc.clips = plan || keywordClips(sc);
    sc.clipsBy = plan ? "Claude" : "keywords";
    invalidate(sc);
    save();
    return true;
  }
  /** The look for the Motion graphics format: animated numbers, charts and steps built from each line. */
  function applyMotion(sc) {
    Object.assign(sc.style.fx, RV.PRESETS["Motion graphics"]);
    sc.motion = true;
  }
  /** The look for the Cartoon humour format: bold subtitles over your clips. */
  function applyHumour(sc) {
    Object.assign(sc.style.fx, RV.PRESETS["Cartoon humour"]);
    sc.style.fx.clips = true;
    if (themeByName("Stick Humour")) sc.style.theme = "Stick Humour";
    sc.humour = true;
  }

  /** The graphics ticked for a script: none unless the scene composer is on. */
  const gfxOn = (fx) =>
    fx.graphic !== "scene" && fx.graphic !== "designed"
      ? []
      : Array.isArray(fx.gset) && fx.gset.length
        ? fx.gset
        : RV.GFX.map((g) => g[0]);
  function setGfx(fx, list) {
    fx.gset = list;
    fx.graphic = list.length ? (fx.graphic === "designed" ? "designed" : "scene") : "none"; // designed lines without a drawing use these
  }
  /** What Claude is told about every effect, so the AI director can use all of them well. */
  const DIRECTOR_CATALOG = () => ({
    motifs: RV.MOTIFS,
    /* the animated graphics the video can build, so Claude picks one for each beat of the script */
    graphics: {
      hero: RV.GFX.filter((g) => g[2] === "hero").map((g) => g[0]),
      small: RV.GFX.filter((g) => g[2] === "small").map((g) => g[0]),
      enters: ["pop", "left", "right", "up", "drop", "flip", "zoom"],
    },
    switches: RV.SWITCHES.map(([k]) => k).filter(
      (k) => k !== "motifs" && k !== "clips",
    ),
    notes: [
      "caption: pop, bounce, spring are friendly and energetic; type and scramble feel techy; stamp, slice and glitch are punchy; wave, blur, rise, flip are smooth and elegant.",
      "layout: center is the default; top puts a small caption at the top with visuals below (explainers, annotated screens); bottom puts bold subtitles over footage or cartoon clips.",
      "mark: how emphasised words are marked: pill (highlight), underline, circle (key term), strike (something wrong or a myth), stamp (proof, warning), tag (label).",
      "annot: reticle, radar and marks add annotation graphics for analysis or investigation topics; none otherwise.",
      "graphic: designed has Claude draw a custom illustrated scene for each idea of the script and animates it on the spoken words (objects land on their words, numbers roll up, stamps, arrows, camera moves): the best choice for faceless explainers and Motion graphics. scene builds a finished illustration for each line in the template's own style (note card, dial, check, stat chips, style props); auto builds a single animated graphic (counting ring, bar chart, versus, steps, shape); none keeps the template's own decoration. Use scene with UI, Claymation, Paper cutouts, Markers and pencils, Chalkboard, Comic book, Pixel art or Retro 80s.",
      "Motion graphics rules (from the Motion Design skill): every scene should transform into the next (use transition morph, not dissolves); keep the subject dead centre; something always moves; fast first, then slow; one idea per scene; short sentence-case captions; light and dark alternating helps. Switch sfx (sound design) on for these: soft pops on scene changes, tonal clicks on steps and counters, whooshes only for movement.",
      "orbit: chips (flags or icons) circling the scene icon, good when countries or tools are listed.",
      "look: a whole-picture style (dither, halftone, riso, pixel, thermal, duotone, xray); none keeps it clean. Avoid it for readable explainers.",
      "transition: ring, zoom, slide, flash, glitch, wipe, spin, blinds, iris, whip, burn, pixels. Use one that fits the energy; whip and pixels suit fast comedy and explainers.",
      "camera: push, drift, shake, still, zoomout, orbit, pulse, handheld, dutch, breathe, punch (bumps the zoom on each emphasised word).",
      "particles: none, sparkles, confetti, bokeh, rain, snow, stars, embers, matrix, dust, flow, squares.",
      "switches: crt and vhs are retro; scratch is silent film; bars is cinema; vignette, leak, shine, glow, grain, chroma, scanlines are finishing touches; alternate swaps light and dark every scene; outline puts a black outline on captions (use it over busy footage or clips).",
    ].join("\n"),
  });

  /* ---------- timeline: trim, cut silences and fillers, split into shorts ---------- */
  const WAVE = new Map(); // clip id -> { peaks, sil } (the loudness of the sound and where it goes quiet)
  async function soundOf(sc) {
    const id = sc.footage.id;
    if (WAVE.has(id)) return WAVE.get(id);
    const out = { peaks: [], sil: [] };
    const blob = await ClipStore.blob(id);
    const AC = window.AudioContext || window.webkitAudioContext;
    let buf = null;
    if (blob && AC) {
      const ac = new AC();
      try {
        buf = await ac.decodeAudioData(await blob.arrayBuffer());
      } catch (e) {
        buf = null;
      } finally {
        if (ac.close) ac.close();
      }
    }
    if (buf) {
      const ch = buf.getChannelData(0),
        step = Math.max(1, Math.floor(buf.sampleRate * 0.05)),
        rms = [];
      for (let i = 0; i + step <= ch.length; i += step) {
        let s = 0,
          n = 0;
        for (let k = 0; k < step; k += 4) {
          s += ch[i + k] * ch[i + k];
          n++;
        }
        rms.push(Math.sqrt(s / n));
      }
      const sorted = [...rms].sort((x, y) => x - y),
        lo = sorted[Math.floor(sorted.length * 0.1)] || 0,
        hi = sorted[Math.floor(sorted.length * 0.95)] || 0.1,
        thr = Math.max(0.004, lo + (hi - lo) * 0.14);
      let st = -1;
      rms.forEach((v, i) => {
        if (v < thr) {
          if (st < 0) st = i;
        } else {
          if (st >= 0 && (i - st) * 0.05 >= 0.3)
            out.sil.push([st * 0.05, i * 0.05]);
          st = -1;
        }
      });
      if (st >= 0 && (rms.length - st) * 0.05 >= 0.3)
        out.sil.push([st * 0.05, rms.length * 0.05]);
      const n = Math.min(400, rms.length),
        per = rms.length / n;
      for (let i = 0; i < n; i++) {
        let mx = 0;
        for (let k = Math.floor(i * per); k < Math.floor((i + 1) * per); k++)
          mx = Math.max(mx, rms[k]);
        out.peaks.push(Math.min(1, mx / (hi * 1.25)));
      }
    }
    WAVE.set(id, out);
    return out;
  }
  const mergeCuts = (cuts) => {
    const sorted = cuts
        .filter((c) => c.b - c.a > 0.03)
        .sort((x, y) => x.a - y.a),
      out = [];
    sorted.forEach((c) => {
      const last = out[out.length - 1];
      if (last && c.a <= last.b + 0.02) last.b = Math.max(last.b, c.b);
      else out.push(Object.assign({}, c));
    });
    return out;
  };
  /** Cut the quiet stretches: every silence of at least minGap seconds, leaving a short natural pause. */
  async function cutSilences(sc, minGap) {
    const snd = await soundOf(sc);
    let gaps = snd.sil;
    if (!gaps.length && sc.captions && sc.captions.length > 1)
      gaps = sc.captions
        .slice(1)
        .map((c, i) => [sc.captions[i].end, c.start])
        .filter((g) => g[1] - g[0] >= 0.3);
    const pad = 0.15,
      add = gaps
        .filter((g) => g[1] - g[0] >= minGap)
        .map((g) => ({ a: g[0] + pad, b: g[1] - pad, k: "silence" }))
        .filter((c) => c.b - c.a > 0.1);
    sc.footage.cuts = mergeCuts(
      (sc.footage.cuts || []).filter((c) => c.k !== "silence").concat(add),
    );
    return add.length;
  }
  const FILLER = /\b(?:u+h+m*|u+m+|e+r+m*|a+h+m*|h+m+|m+h*m+)\b[,.!?]?/gi;
  /** Take "um" and "uh" out of the words, drop stutters, and cut lines that were only filler. */
  function removeFillers(sc) {
    if (!sc.captions) return 0;
    const idx = sc.blocks
      .map((b, i) => (b.text.trim() ? i : -1))
      .filter((i) => i >= 0);
    if (idx.length !== sc.captions.length) return 0;
    let changed = 0;
    const gone = [];
    sc.captions.forEach((c, i) => {
      const b = sc.blocks[idx[i]];
      let t = b.text
        .replace(FILLER, " ")
        .replace(/\b(\w+)(\s+\1\b)+/gi, "$1")
        .replace(/\s+([,.!?])/g, "$1")
        .replace(/^[\s,.\-]+/, "")
        .replace(/\s+/g, " ")
        .trim();
      if (!/[A-Za-z0-9]/.test(t)) gone.push(i);
      else if (t !== b.text.trim()) {
        b.text = t.charAt(0).toUpperCase() + t.slice(1);
        changed++;
      }
    });
    if (gone.length && gone.length < sc.captions.length) {
      const cuts = gone.map((i) => ({
        a: sc.captions[i].start,
        b: sc.captions[i].end,
        k: "filler",
      }));
      sc.footage.cuts = mergeCuts((sc.footage.cuts || []).concat(cuts));
      const dropB = new Set(gone.map((i) => idx[i]));
      sc.blocks = sc.blocks.filter((_, i) => !dropB.has(i));
      sc.captions = sc.captions.filter((_, i) => !gone.includes(i));
      if (sc.blocks.length) sc.blocks[0].type = "hook";
    }
    return changed + gone.length;
  }
  /** Cut a long video into shorts: each part ends where a caption line ends, near the length you asked for. */
  function splitIntoShorts(sc, target) {
    if (sc.footage.more && sc.footage.more.length)
      throw new Error(
        "Split the long video into shorts first, then add more videos to each short.",
      );
    const f = sc.footage,
      m = ClipStore.loaded().find((c) => c.id === f.id);
    if (!m)
      throw new Error("Your video is still loading. Try again in a moment.");
    const keep = keepOfF(f, m.duration),
      total = keepLen(keep),
      n = Math.max(1, Math.ceil(total / target - 0.08));
    if (n < 2)
      throw new Error(
        `It is only ${mmss(total)} long, so it already fits in one short. Pick a shorter length.`,
      );
    const caps = sc.captions || [],
      idx = sc.blocks
        .map((b, i) => (b.text.trim() ? i : -1))
        .filter((i) => i >= 0);
    const ends = caps.map((c) => mapOut(keep, c.end));
    const bounds = [0];
    for (let k = 1; k < n; k++) {
      const ideal = (total * k) / n;
      let best = ideal;
      if (ends.length) {
        const near = ends.filter(
          (e) =>
            Math.abs(e - ideal) < target * 0.25 &&
            e > bounds[bounds.length - 1] + 8,
        );
        if (near.length)
          best = near.reduce((x, y) =>
            Math.abs(y - ideal) < Math.abs(x - ideal) ? y : x,
          );
      }
      bounds.push(best);
    }
    bounds.push(total);
    const made = [];
    for (let k = 0; k < n; k++) {
      const o1 = bounds[k],
        o2 = bounds[k + 1],
        s1 = srcOut(keep, o1),
        s2 = srcOut(keep, o2 - 0.001);
      const part = JSON.parse(JSON.stringify(sc));
      part.id = uid();
      part.title = `${sc.title} · part ${k + 1} of ${n}`;
      part.source = "My video";
      ["prod", "hooks", "dir", "learned"].forEach((x) => delete part[x]);
      part.footage.trim = { a: s1, b: s2 };
      part.footage.cuts = (f.cuts || []).filter((c) => c.b > s1 && c.a < s2);
      if (caps.length && idx.length === caps.length) {
        const pick = caps
          .map((c, i) => (c.start >= s1 - 0.05 && c.start < s2 - 0.05 ? i : -1))
          .filter((i) => i >= 0);
        part.captions = pick.map((i) => Object.assign({}, caps[i]));
        part.blocks = pick.map((i, j) =>
          Object.assign({}, sc.blocks[idx[i]], {
            type: j === 0 ? "hook" : "body",
          }),
        );
        if (!part.blocks.length) part.blocks = [{ type: "hook", text: "" }];
      }
      made.push(normalizeScript(part));
    }
    return made;
  }
  /** The moment of the original video that the output second t shows (the opposite of mapOut). */
  function srcOut(keep, t) {
    let acc = 0;
    for (const [x, y] of keep) {
      if (t < acc + (y - x)) return x + (t - acc);
      acc += y - x;
    }
    return keep.length ? keep[keep.length - 1][1] : 0;
  }
  function joinHtml(sc, dis) {
    const f = sc.footage,
      more = f.more || [],
      f0 = footageFor(sc),
      rows = more
        .map((c, i) => {
          const m = ClipStore.loaded().find((x) => x.id === c.id),
            dur = m ? m.duration : 0,
            lo = c.trim && c.trim.a ? c.trim.a : 0,
            hi = c.trim && c.trim.b ? c.trim.b : dur;
          return `<div class="joinrow"><div class="jh"><img alt="" src="${esc((m && m.thumb) || "")}"><div><b>${esc(m ? m.name : "Video")}</b><small>${mmss(Math.max(0, hi - lo))} of ${mmss(dur)}</small></div><button type="button" class="linkbtn danger" data-jrm="${i}" ${dis}>Remove</button></div>
          <div class="fxrow"><span>Start</span><input type="range" data-jin="${i}" min="0" max="${dur.toFixed(1)}" step="0.1" value="${lo.toFixed(1)}" ${dis}><b>${mmss(lo)}</b></div>
          <div class="fxrow"><span>End</span><input type="range" data-jout="${i}" min="0" max="${dur.toFixed(1)}" step="0.1" value="${hi.toFixed(1)}" ${dis}><b>${mmss(hi)}</b></div></div>`;
        })
        .join("");
    return `<div class="joinbox"><div class="lab">Join videos</div>
      <p class="muted small">Add another video after this one. It plays at the end and has its own start and end.${more.length && f0 ? ` The whole video is ${mmss(f0.duration)}.` : ""}</p>${rows}
      <div class="row tlbtns"><label class="btn sm filebtn">${svg("plus", 14)} Add a video at the end<input type="file" id="moreFile" accept="video/*" hidden ${dis}></label>
      <label class="switch"><input type="checkbox" id="moreCaps" ${sc.captions ? "checked" : ""} ${dis}><span class="knob"></span><span>Write captions for it</span></label></div>
      <p class="small" id="joinMsg"></p></div>`;
  }
  function videoTimelineHtml(sc, dis) {
    const f = sc.footage,
      m = ClipStore.loaded().find((c) => c.id === f.id),
      dur = m ? m.duration : 0;
    if (!dur) return "";
    const keep = keepOfF(f, dur),
      kept = keepLen(keep),
      lo = f.trim && f.trim.a ? f.trim.a : 0,
      hi = f.trim && f.trim.b ? f.trim.b : dur,
      cuts = f.cuts || [];
    return `<div class="tl"><div class="lab">Timeline · trim and cut</div>
      <canvas id="tlCv" width="900" height="110" role="img" aria-label="Timeline of your video: the sound, your captions and the parts that are cut"></canvas>
      <p class="muted small" id="tlNote">Keeping <b>${mmss(kept)}</b> of ${mmss(dur)}${cuts.length ? ` · ${cuts.length} cut${cuts.length > 1 ? "s" : ""}` : ""}. Drag across the picture above to select a stretch, then press Cut selection.</p>
      <div class="fxrow"><span>Start</span><input type="range" id="tlIn" min="0" max="${dur.toFixed(1)}" step="0.1" value="${lo.toFixed(1)}" ${dis}><b id="tlInV">${mmss(lo)}</b></div>
      <div class="fxrow"><span>End</span><input type="range" id="tlOut" min="0" max="${dur.toFixed(1)}" step="0.1" value="${hi.toFixed(1)}" ${dis}><b id="tlOutV">${mmss(hi)}</b></div>
      <div class="row tlbtns"><select id="tlSens" ${dis}><option value="0.8">Long pauses only</option><option value="0.5" selected>Normal</option><option value="0.3">Tight</option></select><button type="button" class="btn sm" id="tlSil" ${dis}>Cut silences</button><button type="button" class="btn sm" id="tlFill" ${dis}>Remove fillers (um, uh)</button><button type="button" class="btn sm" id="tlSel" disabled>Cut selection</button><button type="button" class="linkbtn" id="tlReset" ${dis}>Reset</button></div>
      ${cuts.length ? `<div class="cutlist">${cuts.map((c, i) => `<button type="button" class="chip btnchip" data-uncut="${i}" title="Put this back" ${dis}>${esc(c.k)} ${mmss(c.a)}–${mmss(c.b)} ✕</button>`).join("")}</div>` : ""}
      <div class="row tlbtns"><span class="muted small">Too long?</span><select id="splLen" ${dis}><option value="30">30 s</option><option value="45">45 s</option><option value="60" selected>60 s</option><option value="90">90 s</option></select><button type="button" class="btn sm primary" id="tlSplit" ${dis}>Split into shorts</button></div>
      <p class="small" id="tlMsg"></p></div>`;
  }
  function drawTimeline(sc, sel) {
    const cv = $("#tlCv");
    if (!cv || !sc.footage) return;
    const f = sc.footage,
      m = ClipStore.loaded().find((c) => c.id === f.id),
      dur = m ? m.duration : 0;
    if (!dur) return;
    const x = cv.getContext("2d"),
      W = cv.width,
      H = cv.height,
      X = (t) => (t / dur) * W,
      snd = WAVE.get(f.id),
      css = getComputedStyle(document.body);
    x.clearRect(0, 0, W, H);
    x.fillStyle = "rgba(127,127,160,.12)";
    x.fillRect(0, 0, W, H);
    (sc.captions || []).forEach((c) => {
      x.fillStyle = "rgba(124,92,255,.22)";
      x.fillRect(X(c.start), 0, Math.max(1, X(c.end) - X(c.start)), 16);
    });
    if (snd && snd.peaks.length) {
      x.fillStyle = "rgba(160,160,190,.85)";
      snd.peaks.forEach((p, i) => {
        const h = Math.max(2, p * (H - 30)),
          w = W / snd.peaks.length;
        x.fillRect(i * w, 20 + (H - 24 - h) / 2, Math.max(1, w - 1), h);
      });
    } else {
      x.fillStyle = "rgba(160,160,190,.5)";
      x.font = "13px system-ui";
      x.fillText(
        snd ? "No sound in this video" : "Reading the sound…",
        12,
        H / 2 + 14,
      );
    }
    const lo = f.trim && f.trim.a ? f.trim.a : 0,
      hi = f.trim && f.trim.b ? f.trim.b : dur;
    x.fillStyle = "rgba(10,10,20,.62)";
    x.fillRect(0, 0, X(lo), H);
    x.fillRect(X(hi), 0, W - X(hi), H);
    (f.cuts || []).forEach((c) => {
      x.fillStyle = "rgba(239,68,68,.45)";
      x.fillRect(X(c.a), 0, Math.max(2, X(c.b) - X(c.a)), H);
    });
    if (sel && sel.b - sel.a > 0.05) {
      x.fillStyle = "rgba(56,189,248,.35)";
      x.fillRect(X(sel.a), 0, X(sel.b) - X(sel.a), H);
      x.strokeStyle = "#38bdf8";
      x.strokeRect(X(sel.a) + 0.5, 0.5, X(sel.b) - X(sel.a), H - 1);
    }
    x.fillStyle = css.color || "#fff";
  }
  const REFS = new Map(); // script id -> frames of a reference video (not saved)
  /** The uploaded video for a script, once its file is ready: { url, duration, sound, opacity, scrim }. */
  /** The parts of the video to keep once the trim and the cuts are applied: [[from, to], ...] in seconds. */
  function keepOfF(f, dur) {
    const lo = Math.max(0, f.trim && f.trim.a ? f.trim.a : 0),
      hi = Math.min(dur, f.trim && f.trim.b ? f.trim.b : dur);
    const cuts = (f.cuts || [])
      .map((c) => [Math.max(lo, c.a), Math.min(hi, c.b)])
      .filter((c) => c[1] - c[0] > 0.03)
      .sort((x, y) => x[0] - y[0]);
    const keep = [];
    let cur = lo;
    cuts.forEach(([x, y]) => {
      if (x > cur + 0.05) keep.push([cur, x]);
      cur = Math.max(cur, y);
    });
    if (hi > cur + 0.05) keep.push([cur, hi]);
    return keep.length ? keep : [[lo, Math.max(lo + 0.1, hi)]];
  }
  const keepLen = (k) => k.reduce((s, x) => s + (x[1] - x[0]), 0);
  /** The output second that a moment of the original video lands on. */
  function mapOut(keep, t, clip) {
    clip = clip || 0;
    let acc = 0;
    for (const k of keep) {
      const x = k[0],
        y = k[1],
        j = k[2] || 0;
      if (j < clip) {
        acc += y - x;
        continue;
      }
      if (j > clip || t < x) return acc;
      if (t <= y) return acc + (t - x);
      acc += y - x;
    }
    return acc;
  }
  /** Does a caption line fall inside a part of its video that is kept? */
  const lineKept = (keep, c) =>
    !keep ||
    keep.some(
      (k) =>
        (k[2] || 0) === (c.clip || 0) &&
        Math.min(k[1], c.end) - Math.max(k[0], c.start) >=
          Math.min(0.1, (c.end - c.start) / 2),
    );
  const footageFor = (sc) => {
    const f = sc.footage;
    if (!f) return null;
    const m = ClipStore.loaded().find((c) => c.id === f.id),
      url = ClipStore.urlOf(f.id);
    if (!m || !url) return null;
    /* videos added after this one: each needs to be loaded too */
    const more = (f.more || []).map((c) => ({
      c,
      m: ClipStore.loaded().find((x) => x.id === c.id),
      url: ClipStore.urlOf(c.id),
    }));
    if (more.some((x) => !x.m || !x.url)) return null;
    const cut = f.trim || (f.cuts && f.cuts.length) || more.length;
    const keep = cut
      ? keepOfF(f, m.duration)
          .map((k) => [k[0], k[1], 0])
          .concat(
            more.flatMap((x, i) =>
              keepOfF(x.c, x.m.duration).map((k) => [k[0], k[1], i + 1]),
            ),
          )
      : null;
    const rate = Math.max(0.5, Math.min(2, +f.rate || 1));
    return {
      url,
      rate,
      duration: (keep ? keepLen(keep) : m.duration) / rate,
      keep,
      clips: more.length
        ? [{ url, duration: m.duration }].concat(
            more.map((x) => ({ url: x.url, duration: x.m.duration })),
          )
        : null,
      sound: f.sound !== false,
      opacity: f.opacity || 80,
      opacitySet: !!f.opacitySet,
      gpos: f.gpos || "auto",
      gsize: f.gsize || 1,
      reframe: f.reframe || "full",
      shape: f.shape || "square",
      zoom: f.zoom || 1,
      fx: f.fx == null ? 0.5 : f.fx,
      fy: f.fy == null ? 0.4 : f.fy,
      scrim: f.scrim == null ? 20 : f.scrim,
      capOff: f.capOff === true,
      capX: f.capX == null ? null : f.capX,
      capY: f.capY == null ? null : f.capY,
      labels: f.labels === true,
      name: m.name,
    };
  };
  /** The presenter clip for each scene: only the scenes the plan wants one in (all of them without a plan), a different clip from the one before. */
  function presenterFor(sc) {
    const P = sc.presenter;
    if (!P || !P.on) return null;
    const picks = sc.clips && sc.clips.some(Boolean) ? sc.clips : keywordClips(sc);
    if (!picks || !picks.length) return null;
    const spoken = sc.blocks.map((b, i) => (b.text.trim() ? i : -1)).filter((i) => i >= 0),
      bp = sc.blueprint && sc.blueprint.scenes.length === spoken.length ? sc.blueprint.scenes : null;
    return sc.blocks.map((b, i) => {
      const a = picks[i],
        n = spoken.indexOf(i),
        ch = bp && n >= 0 ? bp[n].character : null;
      if (!b.text.trim() || !a || !a.clip || (bp && !(ch && ch.use))) return null;
      const m = clipMetas().find((c) => c.id === a.clip),
        url = m ? ClipStore.urlOf(m.id) : "";
      if (!m || !url) return null;
      const usable = ClipStore.usable(m),
        first = ClipStore.first(m);
      return {
        url,
        id: m.id,
        usable,
        start: Math.min(Math.max(a.start || 0, first), Math.max(first, usable - 2)),
        side: ch && ["left", "right", "center"].includes(ch.position) ? ch.position : P.side || "right",
      };
    });
  }
  /**
   * Over your own video, every script line is timed to the speech: when its first word is said it comes in, and each of its
   * words (caption highlight, punch zoom, the graphic about it, its sound) lands when that word is said.
   * The lines are matched to the words the speech model heard, so this holds after you edit, merge, split, add or remove
   * lines, not only while the script is exactly the auto captions. Returns null when there is no speech to follow.
   */
  function speechPlan(sc, foot) {
    const caps = (sc.captions || []).filter((c) => c && c.end > c.start);
    if (!caps.length) return null;
    const idx = sc.blocks
      .map((b, i) => (b.text.trim() ? i : -1))
      .filter((i) => i >= 0);
    if (!idx.length) return null;
    const paired = caps.length === idx.length;
    /* the heard words in order; captions written before word times were kept get their line's words spread over it */
    let speech = [];
    caps.forEach((c, k) => {
      const clip = c.clip || 0;
      if (c.words && c.words.length)
        c.words.forEach((x) =>
          speech.push({ w: x.w, a: +x.a, b: +x.b, c: clip }),
        );
      else if (paired) {
        const ws = Tools.words(sc.blocks[idx[k]].text),
          len = ws.map((w) => w.length + 1),
          sum = len.reduce((x, y) => x + y, 0) || 1;
        let acc = 0;
        ws.forEach((w, q) => {
          const a = c.start + ((c.end - c.start) * acc) / sum;
          acc += len[q];
          speech.push({
            w,
            a,
            b: c.start + ((c.end - c.start) * acc) / sum,
            c: clip,
          });
        });
      }
    });
    if (!speech.length) {
      /* old captions with no words, and a script that no longer has one line per caption: the script is spread over the
         stretches where the voice speaks, so it still keeps pace with the speech and pauses with it */
      const total = caps.reduce((x, c) => x + (c.end - c.start), 0),
        ws = idx.flatMap((i) => Tools.words(sc.blocks[i].text)),
        len = ws.map((w) => w.length + 1),
        sum = len.reduce((x, y) => x + y, 0) || 1;
      const at = (f) => {
        let left = f * total;
        for (const c of caps) {
          const d = c.end - c.start;
          if (left <= d) return [c.start + left, c.clip || 0];
          left -= d;
        }
        const l = caps[caps.length - 1];
        return [l.end, l.clip || 0];
      };
      let acc = 0;
      speech = ws.map((w, q) => {
        const [a, clip] = at(acc / sum);
        acc += len[q];
        return { w, a, b: at(acc / sum)[0], c: clip };
      });
    }
    speech.sort((x, y) => x.c - y.c || x.a - y.a);
    const lines = Tools.alignScript(
      idx.map((i) => Tools.words(sc.blocks[i].text)),
      speech,
    );
    lines.forEach((l) => (l.clip = l.at.length ? l.at[0].c || 0 : 0));
    /* lines said in cut or trimmed-away parts are left out of the video, and the first line left becomes the hook */
    let pick = lines
      .map((l, k) => (lineKept(foot.keep, l) ? k : -1))
      .filter((k) => k >= 0);
    if (!pick.length) pick = lines.map((l, k) => k);
    let scp = sc;
    if (pick.length !== lines.length) {
      const keepB = new Set(pick.map((k) => idx[k]));
      scp = Object.assign({}, sc, {
        blocks: sc.blocks
          .filter((b, i) => keepB.has(i))
          .map((b, i) => (i === 0 ? Object.assign({}, b, { type: "hook" }) : b)),
      });
    }
    const rt = foot.rate || 1,
      out = (t, clip) => (foot.keep ? mapOut(foot.keep, t, clip) : t) / rt;
    const timed = pick.map((k) => {
      const l = lines[k],
        /* how forcefully it is said: the caption line it overlaps most */
        best = caps.reduce(
          (acc, c) => {
            const o =
              (c.clip || 0) === l.clip
                ? Math.min(c.end, l.end) - Math.max(c.start, l.start)
                : -1;
            return o > acc.o ? { o, c } : acc;
          },
          { o: 0, c: null },
        );
      return {
        start: out(l.start, l.clip),
        end: out(l.end, l.clip),
        energy: best.c && best.c.energy != null ? best.c.energy : null,
        at: l.at.map((x) => out(x.a, x.c || 0)),
      };
    });
    const tm = Captions.timings(timed, foot.duration);
    let t0 = 0;
    tm.forEach((x, i) => {
      x.at = timed[i].at.map((a) => Math.max(0, Math.min(x.dur - 0.05, a - t0)));
      t0 += x.dur;
    });
    return {
      sc: scp,
      timings: tm,
      energies: timed.every((l) => l.energy != null)
        ? timed.map((l) => l.energy)
        : null,
    };
  }
  const planFor = (sc) => {
    const vo = VO.get(sc.id),
      foot = footageFor(sc),
      /* a voice-over is timed by its own speech; without one, your video's speech times everything */
      sp = foot && !vo ? speechPlan(sc, foot) : null;
    return RV.plan(sp ? sp.sc : sc, {
      clips: foot ? null : clipPlanFor(sc),
      pres: presenterFor(sc),
      footage: foot,
      timings: sp ? sp.timings : null,
      energies: sp ? sp.energies : null,
      noOutro: !!sp,
      handle: handle(),
      wps: wps(sc),
      audioDuration: vo ? vo.duration : foot ? Math.min(foot.duration, 90) : 0,
      sceneDurations: vo && vo.sceneDurations,
    });
  };
  const onProd = (sc) =>
    onStage("production") && S.activeId === sc.id && $("#steps");
  function plog(sc, m) {
    sc.prod.log.push(new Date().toLocaleTimeString() + "  " + m);
    sc.prod.log = sc.prod.log.slice(-30);
    if (onProd(sc)) {
      const l = $("#log");
      l.innerHTML = sc.prod.log.map(esc).join("<br>");
      l.scrollTop = 1e9;
    }
  }
  function paint(sc, eta) {
    if (!onProd(sc)) return;
    const P = sc.prod;
    $$("#steps .step").forEach((el, i) => {
      const st = P.steps[i];
      el.className = "step " + (st === 2 ? "done" : st === 1 ? "run" : "");
    });
    $("#rp").textContent = P.render + "%";
    $("#rm").style.width = P.render + "%";
    $("#rs").textContent =
      P.status === "done"
        ? "Ready"
        : P.status === "running"
          ? eta != null
            ? `Rendering in real time · about ${Math.max(1, Math.ceil(eta))} s left`
            : "Working…"
          : "Not started";
  }
  /** Which script and template a design was drawn for: a changed line or template needs new drawings. */
  const designKey = (sc) =>
    sc.style.theme + "|" + sc.blocks.map((b) => b.text.trim()).join("|");
  const isDayPlan = (sc) => !!(themeByName(sc.style.theme) || {}).dayplan;
  const wantsDesign = (sc) =>
    sc.style.fx.graphic === "designed" && !sc.footage && !isDayPlan(sc) && (!sc.design || sc.design.key !== designKey(sc));
  /** The Day plan style asks Claude once per script for each line's day, heading and graphic (the words decide without it). */
  const wantsDayplan = (sc) =>
    isDayPlan(sc) && !sc.footage && window.DayPlan && (!sc.dayplan || sc.dayplan.key !== DayPlan.keyOf(sc));
  async function dayplanScript(sc) {
    const d = await AI.dayplan({ title: sc.title, blocks: sc.blocks, kinds: DayPlan.KINDS });
    sc.dayplan = { key: DayPlan.keyOf(sc), lines: d.lines, at: Date.now() };
    save();
    return d;
  }
  /** Claude designs each idea of the script as its own animated scene (see AI.design). Lines it could not draw keep the
   * ready-made scene graphics. */
  async function designScript(sc, say) {
    const th = themeByName(sc.style.theme) || RV.THEMES[0];
    const d = await AI.design({
      title: sc.title,
      blocks: sc.blocks,
      theme: { name: th.name, bg: th.bg, fg: th.fg, ac: th.ac, ac2: th.ac2 },
      kit: RV.DESIGN,
      onStatus: say,
    });
    sc.design = { key: designKey(sc), sets: d.sets, at: Date.now() };
    save();
    return d;
  }
  /** Direct the video with Claude: theme, pace, effects and icons for every scene. onDone replaces the redraw of the Studio. */
  async function directScript(sc, btn, onDone) {
    if (!AI.configured()) {
      openApi();
      return false;
    }
    const keepLay = sc.footage ? sc.style.fx.layout : null;
    busy(btn, true, "Claude is directing…");
    try {
      const useClips =
        S.format === "humour" || (sc.clips && sc.clips.some(Boolean));
      await ClipStore.list();
      const d = await AI.direct({
        title: sc.title,
        blocks: sc.blocks,
        themes: fmtThemes().map((t) => t.name),
        fx: RV.FX_OPTIONS,
        catalog: DIRECTOR_CATALOG(),
        presets: Object.keys(RV.PRESETS),
        format: RV.formatById(S.format).name,
        clips: useClips ? clipMetas().map(clipUse) : null,
        frames: REFS.get(sc.id) || null,
        refNote:
          (sc.refNote ||
            (sc.refStyle ? "Measured editing style: " + sc.refStyle.notes.join(" ") : "")) +
          (sc.blueprint
            ? " PLAN FOR THIS VIDEO (follow it when choosing icons, highlights, graphics and pace): " +
              sc.blueprint.scenes.map((s, i) => `scene ${i}: ${s.purpose}${s.graphic !== "none" ? ", " + s.graphic + " graphic" : ""}${s.keywords.length ? ", highlight " + s.keywords.join("/") : ""}`).join("; ")
            : ""),
      });
      sc.dir = sc.blocks.map((b, i) => {
        const s = d.scenes[i] || {};
        return {
          motif: RV.MOTIFS.includes(s.motif)
            ? s.motif
            : s.motif === "none"
              ? "none"
              : null,
          emphasis: Array.isArray(s.emphasis)
            ? s.emphasis
                .slice(0, 3)
                .flatMap((w) => String(w).split(/\s+/))
                .filter(Boolean)
                .slice(0, 5)
            : [],
          /* Claude's beats for this line: short pieces, each with the graphic that shows what it says */
          beats: Array.isArray(s.beats)
            ? s.beats
                .filter((x) => x && typeof x.text === "string" && x.text.trim())
                .slice(0, 4)
                .map((x) => ({
                  text: x.text.slice(0, 200),
                  graphic: String(x.graphic || ""),
                  small: Array.isArray(x.small) ? x.small.map(String).slice(0, 2) : [],
                  focus: String(x.focus || "").slice(0, 40),
                  enter: String(x.enter || ""),
                }))
            : [],
        };
      });
      if (useClips && clipMetas().length) {
        sc.clips = sc.blocks.map((b, i) => {
          const s = d.scenes[i] || {};
          return b.text.trim() && clipMetas().some((c) => c.id === s.clip)
            ? { clip: s.clip, start: Math.max(0, +s.start || 0) }
            : null;
        });
        if (!sc.clips.some(Boolean)) await assignClips(sc);
        else sc.clipsBy = "Claude";
      }
      if (themeByName(d.theme)) sc.style.theme = d.theme;
      if (PACES[d.pace]) sc.style.pace = d.pace;
      Object.entries(d.fx || {}).forEach(([k, val]) => {
        if (RV.FX_OPTIONS[k] && RV.FX_OPTIONS[k].includes(val))
          sc.style.fx[k] = val;
      });
      if (d.switches && d.switches.length) {
        const on = new Set(d.switches);
        RV.SWITCHES.forEach(([k]) => {
          if (k !== "motifs" && k !== "clips") sc.style.fx[k] = on.has(k);
        });
      }
      if (d.styleNote) {
        sc.styleNote = d.styleNote;
        if (REFS.has(sc.id)) sc.refNote = d.styleNote; // later runs keep matching it without the frames
      }
      if (keepLay) sc.style.fx.layout = keepLay;
      if (wantsDesign(sc)) {
        const say = (m) => {
          if (btn) btn.innerHTML = `<span class="spin"></span> ${esc(m)}`;
        };
        say("Claude is designing the scenes…");
        try {
          await designScript(sc, say);
        } catch (err) {
          if (err && err.nokey) throw err;
          toast("Claude could not draw the scenes, so the ready-made graphics are used: " + err.message);
        }
      }
      if (wantsDayplan(sc)) {
        if (btn) btn.innerHTML = `<span class="spin"></span> Claude is planning the days…`;
        try {
          await dayplanScript(sc);
        } catch (err) {
          if (err && err.nokey) throw err;
          toast("Claude could not plan the days, so the words of each line pick the graphics: " + err.message);
        }
      }
      invalidate(sc);
      save();
      await ensureClips(sc);
      toast("Claude directed the video");
      if (onDone) onDone();
      else viewProduction();
      return true;
    } catch (err) {
      busy(btn, false);
      toast(err.message);
      return false;
    }
  }
  /** What is kept of a caption line: its time, how forcefully it is said, and when each of its words is said. */
  const capOf = (l, clip) => {
    const c = { start: l.start, end: l.end, energy: l.energy };
    if (l.words && l.words.length)
      c.words = l.words.map((x) => ({
        w: x.w,
        a: +(+x.a).toFixed(2),
        b: +(+x.b).toFixed(2),
      }));
    if (clip) c.clip = clip;
    return c;
  };
  /** Write the captions of a script from the speech in its own video. */
  async function makeCaptions(sc, lang, say) {
    const opts = typeof lang === "object" ? lang : { lang };
    if (!sc.footage) throw new Error("Add a video first.");
    const blob = await ClipStore.blob(sc.footage.id);
    if (!blob) throw new Error("Your video file is missing. Add it again.");
    const lines = await Captions.transcribe(
      blob,
      Object.assign({}, opts, { onStatus: say }),
    );
    sc.captions = lines.map(capOf);
    if (opts.keepScript && sc.blocks.some((b) => b.text.trim())) {
      /* your own script stays as it is: the speech only tells the studio when each of its words is said */
      invalidate(sc);
      save();
      return;
    }
    sc.blocks = lines.map((l, i) => ({
      type: i === 0 ? "hook" : "body",
      text: l.text,
    }));
    sc.dir = [];
    sc.hooks = [];
    if (!sc.capPosSet) {
      sc.capPosSet = true;
      sc.style.fx.layout = "bottom"; // captions usually sit low on a real video
    }
    invalidate(sc);
    save();
  }
  /** A script for a video of your own: the file is stored, captions and graphics are laid over it. */
  async function startVideoProject(file) {
    const m = await ClipStore.add(file, { footage: true });
    const sc = scriptFrom(
      [{ type: "hook", text: "" }],
      file.name.replace(/\.[^.]+$/, ""),
      "My video",
    );
    sc.footage = {
      id: m.id,
      sound: true,
      opacity: 80,
      scrim: 20,
      reframe: "mixed",
      shape: "square",
      zoom: 1,
      fx: 0.5,
      fy: 0.4,
    };
    sc.style.fx.outline = true;
    sc.style.fx.layout = "bottom";
    sc.style.fx.labels = false;
    sc.style.fx.progress = false;
    sc.style.fx.particles = "none";
    sc.capPosSet = true;
    sc.style.fx.graphic = "scene";
    sc.style.fx.gfxsfx = 0.6;
    sc.style.fx.gset = RV.GFX.map((g) => g[0]);
    addScript(sc);
    S.vidProj = sc.id;
    await ClipStore.ensure([m.id]);
    save();
    return sc;
  }
  /** Remove a script with everything saved for it: its finished video, its uploaded video and its voice-over. */
  function deleteScript(id) {
    const sc = S.scripts.find((x) => x.id === id);
    if (!sc) return;
    revokeVideo(id);
    ClipStore.removeRender(id).catch(() => {});
    if (
      sc.footage &&
      !S.scripts.some(
        (x) => x.id !== id && x.footage && x.footage.id === sc.footage.id,
      )
    )
      ClipStore.remove(sc.footage.id).catch(() => {});
    if (sc.footage)
      (sc.footage.more || []).forEach((c) => {
        if (
          !S.scripts.some(
            (x) =>
              x.id !== id &&
              x.footage &&
              (x.footage.id === c.id ||
                (x.footage.more || []).some((y) => y.id === c.id)),
          )
        )
          ClipStore.remove(c.id).catch(() => {});
      });
    dropVoice(id);
    S.scripts = S.scripts.filter((x) => x.id !== id);
    if (S.vidProj === id) S.vidProj = null;
    if (S.activeId === id) S.activeId = null;
    save();
  }
  const isGenerated = (sc) =>
    !["Blank", "My video", "none"].includes(sc.source);
  function viewProduction() {
    stopPreviews(); // every redraw used to leave the old preview running: they piled up, fought over the video and made everything lag
    const sc0 = active();
    if (
      sc0.footage &&
      (!ClipStore.urlOf(sc0.footage.id) ||
        (sc0.footage.more || []).some((c) => !ClipStore.urlOf(c.id)))
    )
      ClipStore.list()
        .then(() =>
          ClipStore.ensure(
            [sc0.footage.id].concat((sc0.footage.more || []).map((c) => c.id)),
          ),
        )
        .then(() => {
          if (
            ClipStore.urlOf(sc0.footage.id) &&
            (sc0.footage.more || []).every((c) => ClipStore.urlOf(c.id)) &&
            onStage("production")
          )
            viewProduction();
        })
        .catch(() => {});
    if (S.format === "motion" && !sc0.motion) {
      applyMotion(sc0);
      invalidate(sc0);
      save();
    }
    if (S.format === "humour" && !sc0.humour) {
      /* Cartoon humour: set its look and put your clips behind the lines the first time */
      applyHumour(sc0);
      save();
      assignClips(sc0)
        .then(() => ensureClips(sc0))
        .then(() => {
          if (onStage("production")) viewProduction();
        });
    }
    const sc = active(),
      footMeta = sc.footage
        ? ClipStore.loaded().find((c) => c.id === sc.footage.id)
        : null,
      P = sc.prod,
      vo = VO.get(sc.id),
      v = videoOf(sc),
      p = planFor(sc),
      vir = virality(sc),
      running = P.status === "running",
      fx = sc.style.fx;
    const canRec = RV.supported(),
      ai = AI.configured(),
      lrn = learnedPicks(),
      dis = running ? "disabled" : "";
    const seg = (key, label) =>
      `<div class="fxrow"><span>${label}</span><div class="seg" data-fx="${key}">${RV.FX_OPTIONS[key].map((o) => `<button type="button" data-v="${o}" class="${fx[key] === o ? "on" : ""}" ${dis}>${cap(o)}</button>`).join("")}</div></div>`;
    const SPEEDS = [-2, -1.5, -1, 1, 1.25, 1.5, 1.75, 2],
      curSpeed = typeof fx.speed === "number" ? fx.speed : 1;
    const speedRow = () =>
      `<div class="fxrow"><span>Speed</span><div class="seg" id="fxSpeed" title="Speed of effects and motion: 1× to 2× faster, −1× to −2× runs backwards">${SPEEDS.map((v) => `<button type="button" data-speed="${v}" class="${v === curSpeed ? "on" : ""}" ${dis}>${v < 0 ? "−" + Math.abs(v) : v}×</button>`).join("")}</div></div>`;
    const sw = (key, label) =>
      `<label class="switch"><input type="checkbox" data-fxsw="${key}" ${fx[key] ? "checked" : ""} ${dis}><span class="knob"></span><span>${label}</span></label>`;
    $("#view").innerHTML = `
  <div class="studio">
    <div class="stage-phone">
      <div class="phone"><canvas id="pv" width="720" height="1280"></canvas><span class="phone-badge">${running ? "RENDERING" : "LIVE PREVIEW"}</span></div>
      ${
        running
          ? ""
          : `<div class="pvbar" id="pvbar">
        <input type="range" id="pvSeek" min="0" max="1000" value="0" step="1" aria-label="Scrub through the video">
        <div class="pvrow">
          <button type="button" class="pvb" data-pvj="-5" title="Back 5 seconds">−5s</button>
          <button type="button" class="pvb" data-pvf="-1" title="One frame back. Hold to run backwards.">◀▏</button>
          <button type="button" class="pvb main" id="pvPlay" aria-label="Play or pause"></button>
          <button type="button" class="pvb" data-pvf="1" title="One frame forward. Hold to run forwards.">▕▶</button>
          <button type="button" class="pvb" data-pvj="5" title="Forward 5 seconds">+5s</button>
        </div>
        <span class="mini" id="pvTime">0:00 / ${mmss(p.duration)}</span>
        <div class="pvsound">
          ${p.footage ? `<label class="switch"><input type="checkbox" id="pvOrig" ${PVSND.orig ? "checked" : ""}><span class="knob"></span><span>Original audio</span></label>` : ""}
          <label class="switch"><input type="checkbox" id="pvMus" ${PVSND.music ? "checked" : ""}><span class="knob"></span><span>${svg("music", 14)} Music</span></label>
        </div>
      </div>`
      }
      <p class="mini">${mmss(p.duration)} · 9:16 · 720×1280</p>
    </div>
    <div class="studio-col">
      <section class="panel">
        <div class="ph"><h3>${esc(sc.title)}</h3><span class="score-pill ${scoreClass(vir.score)}">Virality ${vir.score}</span></div>
        <div class="lab">Style</div>
        <div class="fmtrow tight">${formatBar("fmtBarS")}</div>
        <div class="themes" id="themes">${themeList(sc)
          .map(
            (t) =>
              `<button type="button" class="theme ${t.name === sc.style.theme ? "on" : ""}" data-theme="${esc(t.name)}" style="--bg:${t.bg};--fg:${t.fg};--ac:${t.ac}" title="${esc(t.name)}" ${dis}><i></i><span>${esc(t.name)}</span></button>`,
          )
          .join("")}</div>
        <div class="opts">
          <div><div class="lab">Pace</div><div class="seg" id="pace">${Object.keys(
            PACES,
          )
            .map(
              (k) =>
                `<button type="button" data-pace="${k}" class="${k === sc.style.pace ? "on" : ""}" ${dis}>${k}</button>`,
            )
            .join("")}</div></div>
          <label class="switch"><input type="checkbox" id="music" ${S.music ? "checked" : ""} ${dis}><span class="knob"></span><span>${svg("music", 15)} Background music</span></label>
          <div class="musicrow"><span class="lab">Music style</span><div class="seg" data-fx="mood">${RV.FX_OPTIONS.mood.map((o) => `<button type="button" data-v="${o}" class="${(fx.mood || "auto") === o ? "on" : ""}" ${dis}>${o === "auto" ? "Auto" : { tech: "Tech", lofi: "Lo-fi", chip: "Chiptune", synth: "Synthwave", funk: "Funk", cine: "Cinematic" }[o]}</button>`).join("")}</div><button type="button" class="btn sm" id="hearMusic">${svg("music", 14)} Hear it</button></div>
        </div>
        <div class="learned">${
          lrn
            ? `<span>${svg("brain", 16)} Learned from your results (${Tools.totalResults(S.learn.arms)} posts): <b>${esc(lrn.theme.option)}</b> · <b>${esc(lrn.pace.option)}</b> · <b>${esc(lrn.caption.option)}</b> captions</span><button type="button" class="btn sm" id="applyLearned" ${dis}>Use these</button>`
            : `<span class="muted">${svg("brain", 16)} Studio learns which styles earn more. After posting, link the live reel on the Calendar.</span>`
        }</div>
      </section>
      <section class="panel">
        <div class="ph"><h3>Effects</h3><div class="row presets">${Object.keys(
          RV.PRESETS,
        )
          .map(
            (n) =>
              `<button type="button" class="chip btnchip" data-preset="${n}" ${dis}>${n}</button>`,
          )
          .join("")}</div></div>
        ${seg("layout", "Caption position")}${seg("mark", "Emphasis")}${seg("annot", "Annotations")}${seg("orbit", "Orbit")}${speedRow()}${seg("look", "Film look")}${seg("caption", "Captions")}${seg("transition", "Transitions")}${seg("camera", "Camera")}${seg("particles", "Particles")}
        <div class="switches">${RV.SWITCHES.map(([k, l]) => sw(k, l)).join("")}</div>
      </section>
      <section class="panel gfxpanel">
        <div class="ph"><h3>${svg("sparkles", 17)} Graphics <small class="muted">${gfxOn(fx).length} on</small></h3><div class="row"><button type="button" class="btn sm" id="gfxShuffle" ${dis} title="Pick a fresh mix of graphics and layouts for every scene">${svg("sparkles", 14)} Shuffle</button><button type="button" class="btn sm" id="gfxAll" ${dis}>All</button><button type="button" class="btn sm" id="gfxNone" ${dis}>None</button></div></div>
        <p class="muted small">Tick the graphics you want. Every line gets its own mix, laid out and animated differently, and the mix changes whenever you edit the script.</p>
        <div class="fxrow"><span>Graphic sounds</span><div class="seg" id="gfxSnd">${[
          [0, "Off"],
          [0.6, "Soft"],
          [1, "Normal"],
          [1.5, "Bold"],
        ]
          .map(
            ([k, l]) =>
              `<button type="button" data-snd="${k}" class="${(fx.gfxsfx || 0) === k ? "on" : ""}" ${dis}>${l}</button>`,
          )
          .join("")}</div></div>
        <p class="muted small">Each graphic plays its own sound in the finished video: ticks for numbers, a coin for money, pops for flags and people, a swish for headlines.</p>
        ${[
          ["hero", "Big graphics"],
          ["small", "Small graphics"],
          ["bg", "Backdrop"],
        ]
          .map(
            ([grp, lab]) =>
              `<div class="gfxgroup"><span class="lab">${lab}</span><div class="gfxgrid">${RV.GFX.filter(
                (g) => g[2] === grp,
              )
                .map(
                  ([k, l]) =>
                    `<label class="gtile"><input type="checkbox" data-gfx="${k}" ${gfxOn(fx).includes(k) ? "checked" : ""} ${dis}><span>${esc(l)}</span></label>`,
                )
                .join("")}</div></div>`,
          )
          .join("")}
      </section>
      <section class="panel footpanel">
        <div class="ph"><h3>${svg("film2", 17)} Your video</h3><label class="btn sm filebtn" title="Add your own video: captions and graphics are laid over it">${svg("download", 14)} ${sc.footage ? "Replace video" : "Add video"}<input type="file" id="footFile" accept="video/*" hidden ${dis}></label></div>
        ${
          sc.footage && footMeta
            ? `<div class="footcard"><img alt="" src="${esc(footMeta.thumb || "")}"><div><b>${esc(footMeta.name)}</b><small>${mmss(footMeta.duration)} · ${footMeta.w}×${footMeta.h}${footageFor(sc) ? "" : " · loading…"}</small></div><button type="button" class="linkbtn danger" id="footClear" ${dis}>Remove</button></div>
        <div class="reframe"><div class="lab">Reframe</div>
          <div class="fxrow"><span>Layout</span><div class="seg" id="footRe">${[
            ["full", "Full screen"],
            ["card", "Card + graphics"],
            ["mixed", "Mixed"],
          ]
            .map(
              ([k, l]) =>
                `<button type="button" data-re="${k}" class="${(sc.footage.reframe || "full") === k ? "on" : ""}" ${dis}>${l}</button>`,
            )
            .join("")}</div></div>
          ${
            (sc.footage.reframe || "full") === "full"
              ? ""
              : `<div class="fxrow"><span>Card shape</span><div class="seg" id="footShape">${[
                  ["square", "Square"],
                  ["tall", "Tall"],
                ]
                  .map(
                    ([k, l]) =>
                      `<button type="button" data-shape="${k}" class="${(sc.footage.shape || "square") === k ? "on" : ""}" ${dis}>${l}</button>`,
                  )
                  .join("")}</div></div>`
          }
          <div class="fxrow"><span>Video speed</span><div class="seg" id="footRate">${[
            0.5, 0.75, 1, 1.25, 1.5, 2,
          ]
            .map(
              (n) =>
                `<button type="button" data-rate="${n}" class="${(+sc.footage.rate || 1) === n ? "on" : ""}" ${dis}>${n}×</button>`,
            )
            .join("")}</div></div>
          <div class="fxrow"><span>Zoom</span><div class="seg" id="footZoom">${[
            1, 1.25, 1.5, 2,
          ]
            .map(
              (n) =>
                `<button type="button" data-zoom="${n}" class="${(sc.footage.zoom || 1) === n ? "on" : ""}" ${dis}>${Math.round(n * 100)}%</button>`,
            )
            .join("")}</div></div>
          <div class="fxrow"><span>Move picture</span><span class="focus"><label>← →<input type="range" id="footFx" min="0" max="100" value="${Math.round((sc.footage.fx == null ? 0.5 : sc.footage.fx) * 100)}" ${dis}></label><label>↑ ↓<input type="range" id="footFy" min="0" max="100" value="${Math.round((sc.footage.fy == null ? 0.4 : sc.footage.fy) * 100)}" ${dis}></label></span></div>
          <p class="muted small">Card + graphics puts your video in a rounded frame low on the screen with the graphics above it. Mixed switches between that, full screen and graphics-only scenes as the script goes on. Zoom in and move the picture to keep a face in the frame.</p>
        </div>
        <div class="fxrow"><span>Graphics position</span><div class="seg" id="footPos">${[
          ["auto", "Auto"],
          ["top", "Top"],
          ["middle", "Middle"],
          ["bottom", "Bottom"],
        ]
          .map(
            ([k, l]) =>
              `<button type="button" data-gp="${k}" class="${(sc.footage.gpos || "auto") === k ? "on" : ""}" ${dis}>${l}</button>`,
          )
          .join("")}</div></div>
        <div class="fxrow"><span>Graphics size</span><div class="seg" id="footSize">${[
          [0.75, "Small"],
          [1, "Normal"],
          [1.15, "Large"],
        ]
          .map(
            ([k, l]) =>
              `<button type="button" data-gsz="${k}" class="${(sc.footage.gsize || 1) === k ? "on" : ""}" ${dis}>${l}</button>`,
          )
          .join("")}</div></div>
        <div class="fxrow"><span>Graphics opacity</span><div class="seg" id="footOp">${[100, 80, 60, 40].map((n) => `<button type="button" data-op="${n}" class="${(sc.footage.opacitySet ? sc.footage.opacity || 80 : 0) === n ? "on" : ""}" ${dis}>${n}%</button>`).join("")}</div></div>
        <div class="fxrow"><span>Dim the video</span><div class="seg" id="footDim">${[0, 20, 35, 50].map((n) => `<button type="button" data-dim="${n}" class="${(sc.footage.scrim == null ? 20 : sc.footage.scrim) === n ? "on" : ""}" ${dis}>${n}%</button>`).join("")}</div></div>
        <div class="switches"><label class="switch"><input type="checkbox" id="footSound" ${sc.footage.sound !== false ? "checked" : ""} ${dis}><span class="knob"></span><span>Keep the video's own sound</span></label></div>
        ${videoTimelineHtml(sc, dis)}
        ${joinHtml(sc, dis)}
        <div class="capbox"><div class="lab">Auto captions</div>
          <p class="muted small">${sc.captions ? `Timed to your video's speech (${sc.captions.length} spoken lines). Edit, merge, split or add lines in Scripts: each line still comes in when it is said, and its zoom, graphic and sound land on its words.` : "Write the captions from the speech in your video. It runs in this browser, so the sound is never uploaded. The first time it downloads a small speech model. Have your own script? Time my script keeps your words and only listens for when each one is said."}</p>
          <div class="row">${langSel("capLang", dis)}<button type="button" class="btn sm primary" id="capGo" ${dis}>${svg("mic", 14)} ${sc.captions ? "Generate again" : "Generate auto captions"}</button>${sc.blocks.some((b) => b.text.trim()) ? `<button type="button" class="btn sm" id="capTime" title="Keep the words of your script; listen to your video only for when each word is said" ${dis}>${svg("mic", 14)} Time my script</button>` : ""}</div>
          <p class="small" id="capNote"></p>
          <div class="switches"><label class="switch"><input type="checkbox" id="capShow" ${sc.footage.capOff ? "" : "checked"} ${dis}><span class="knob"></span><span>Show captions on the video</span></label></div>
          <div class="fxrow"><span>Caption position</span><div class="seg" id="capPos">${[
            ["top", "Top"],
            ["center", "Middle"],
            ["bottom", "Bottom"],
          ]
            .map(
              ([k, l]) =>
                `<button type="button" data-pos="${k}" class="${sc.footage.capY == null && sc.style.fx.layout === k ? "on" : ""}" ${dis}>${l}</button>`,
            )
            .join("")}</div></div>
          <div class="fxrow"><span>Place captions anywhere</span><span class="focus"><label>← →<input type="range" id="capX" min="10" max="90" value="${Math.round((sc.footage.capX == null ? 0.5 : sc.footage.capX) * 100)}" ${dis}></label><label>↑ ↓<input type="range" id="capY" min="8" max="92" value="${Math.round((sc.footage.capY == null ? { top: 0.16, center: 0.5, bottom: 0.8 }[sc.style.fx.layout] || 0.8 : sc.footage.capY) * 100)}" ${dis}></label></span></div>
          <div class="switches"><label class="switch"><input type="checkbox" id="footLabels" ${sc.footage.labels ? "checked" : ""} ${dis}><span class="knob"></span><span>Show LINE labels and @handle</span></label></div></div>`
            : `<p class="muted small">Add your own video and the studio lays captions and see-through graphics over it, timed to your script. The result is as long as your video (up to 90 seconds) unless you add a voice-over.</p>`
        }
        <p class="muted small">Stored only in this browser: your video and your finished renders are kept on this device and never uploaded (they are lost if you clear this site's data). Press Download on a finished video to save a copy to your computer.</p>
      </section>
      <section class="panel clipspanel">
        <div class="ph"><h3>${svg("film2", 17)} Video clips</h3><div class="row"><button type="button" class="btn sm" id="clipsManage">Manage clips (${clipMetas().length})</button><button type="button" class="btn sm primary" id="clipsMatch" ${dis}>${svg("sparkles", 14)} Match scenes</button></div></div>
        <p class="muted small">${clipMetas().length ? (sc.clips && sc.clips.some(Boolean) ? `Your clips play behind the lines${sc.clipsBy ? " (matched by " + sc.clipsBy + ")" : ""}. Change any scene below.` : "Press Match scenes and Studio puts a clip behind each line.") : "Add your cartoon videos and Studio puts them behind your script, with captions and graphics on top."}</p>
        ${
          sc.clips && sc.clips.some(Boolean)
            ? `<div class="clipscenes">${sc.blocks
                .map((b, i) =>
                  b.text.trim()
                    ? `<div class="clipscene"><span>${esc(b.text.length > 46 ? b.text.slice(0, 46) + "…" : b.text)}</span><select data-clipsel="${i}" ${dis}><option value="">No clip</option>${clipMetas()
                        .map(
                          (c) =>
                            `<option value="${esc(c.id)}" ${sc.clips[i] && sc.clips[i].clip === c.id ? "selected" : ""}>${esc(c.name)} · ${esc(c.setting)}</option>`,
                        )
                        .join("")}</select></div>`
                    : "",
                )
                .join("")}</div>`
            : ""
        }
      </section>
      <section class="panel director">
        <div class="ph"><h3>${svg("wand", 17)} AI director</h3>${ai ? `<button type="button" class="btn primary" id="direct" ${dis}>${svg("sparkles", 16)} Direct with Claude</button>` : `<button type="button" class="btn" id="direct">${svg("key", 16)} Connect Claude</button>`}</div>
        <p class="muted">${ai ? "Claude reads your script and picks an icon and highlighted words for every scene, plus the style, pace and effects." : "Without Claude connected, Studio still picks icons from keywords. Connect Claude (sign in with your account, or add an API key) and it directs every scene, imports scripts from reels and writes new ones from your best performers."}</p>
        <div class="fxrow"><span>Presenter in the corner</span><div class="seg" id="presSeg">${[
          ["off", "Off"],
          ["right", "Right"],
          ["left", "Left"],
          ["center", "Centre"],
        ]
          .map(([k, l]) => `<button type="button" data-pres="${k}" class="${(k === "off" ? !(sc.presenter && sc.presenter.on) : sc.presenter && sc.presenter.on && sc.presenter.side === k) ? "on" : ""}" ${dis}>${l}</button>`)
          .join("")}</div></div>
        <p class="muted small">${clipMetas().length ? "Puts one of your cartoon clips in a corner on the scenes the plan wants it (all scenes without a plan), a different clip each time." : "Add cartoon clips in the Clips box first; the presenter is one of them."}</p>
        <div class="refrow"><label class="btn sm filebtn">${svg("film2", 14)} ${REFS.has(sc.id) || sc.refNote ? "Replace reference video" : "Add a reference video"}<input type="file" id="refFile" accept="video/*" hidden ${dis}></label>${REFS.has(sc.id) || sc.refNote ? `<span class="chip">${esc(sc.refName || "reference")}</span><button type="button" class="linkbtn danger" id="refClear">Remove</button>` : '<span class="muted small">Claude watches it and matches its motion and look.</span>'}</div>
        ${sc.styleNote ? `<p class="small okline">${svg("sparkles", 14)} ${esc(sc.styleNote)}</p>` : ""}
        ${sc.refStyle ? refStylePanel(sc, dis) : ""}
        ${sc.dir.some((d) => d && (d.motif || (d.emphasis && d.emphasis.length))) ? `<p class="small okline">${svg("check", 14)} Directed by Claude: ${sc.dir.filter((d) => d && d.motif && d.motif !== "none").length} icons, ${sc.dir.reduce((n, d) => n + ((d && d.emphasis && d.emphasis.length) || 0), 0)} highlighted words.</p>` : ""}
      </section>
      ${voicePanel(sc, vo, dis)}
      <section class="panel">
        <div class="ph"><h3>Render</h3><div class="row"><button class="btn" id="cfg" type="button">${svg("link", 15)} Webhook${S.settings.webhook ? " ✓" : ""}</button>
          ${running ? '<button class="btn danger" id="cancel" type="button">Cancel</button>' : `<button class="btn primary" id="run" type="button" ${canRec || S.settings.webhook ? "" : "disabled"}>${svg("film2", 16)} ${v ? "Render again" : "Render video"}</button>`}</div></div>
        ${ai ? "" : `<div class="nudge">${svg("key", 16)}<span>Tip: <b>connect Claude</b> (sign in, no API key needed) to direct scenes, import scripts and make videos like your best reels.</span><button type="button" class="btn sm" id="nudgeKey">Connect</button></div>`}
        <div id="steps">${PSTEPS.map((s, i) => `<div class="step"><span class="dotx"></span><b>${s[0]}</b><span class="d">${i === 0 ? "Locked, word for word" : i === 1 ? (vo ? "Your voice-over" : S.music ? "Synthesized beat" : "No audio") : i === 2 ? `${p.scenes.length} scenes, ${esc(sc.style.theme)}` : `${cap(fx.caption)} captions, ${fx.transition} cuts`}</span></div>`).join("")}</div>
        <div class="renderbox"><div class="top"><span id="rs"></span><b id="rp">${P.render}%</b></div><div class="meter"><i id="rm" style="width:${P.render}%"></i></div></div>
        ${canRec || S.settings.webhook ? "" : '<p class="warn">This browser cannot record video. Use Chrome, Edge, Firefox or Safari 14.1+, or set a webhook.</p>'}
        <div class="log" id="log">${P.log.map(esc).join("<br>")}</div>
      </section>
      <section class="panel" id="result">${
        v
          ? `
        <div class="ph"><h3>Your video</h3><span class="chip">${(v.ext || "mp4").toUpperCase()}${v.size ? " · " + (v.size / 1e6).toFixed(1) + " MB" : ""}${v.duration ? " · " + mmss(v.duration) : ""}</span></div>
        <div class="res"><video class="result-video" src="${esc(v.url)}" controls playsinline loop></video>
          <div class="res-side"><a class="btn primary wide" href="${esc(v.url)}" download="${slug(sc.title)}.${v.ext || "mp4"}" ${v.external ? 'target="_blank" rel="noopener"' : ""}>${svg("download", 17)} Download</a>
            <button class="btn primary wide" id="sched" type="button">${svg("calendar", 16)} Post or schedule</button>
            <button class="btn wide danger-o" id="delVideo" type="button">${svg("trash", 15)} Delete video</button>
            <p class="muted small">${v.ext === "webm" ? "Your browser saved WebM. Instagram needs MP4: <code>ffmpeg -i video.webm -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4</code>" : v.external ? "Returned by your webhook." : "Saved in this browser. Press Download to keep a copy on your computer."}</p></div></div>`
          : `<div class="ph"><h3>Your video</h3></div><p class="muted">Press <b>Render video</b>. A ${mmss(p.duration)} reel takes about ${mmss(p.duration)} to render, because it is recorded in real time. Keep this tab open.</p>`
      }</section>
    </div>
  </div>`;
    if (!running) {
      const pv = RV.preview($("#pv"), p, {
        orig: PVSND.orig,
        music: PVSND.music,
        audioBuffer: vo ? vo.buffer : null,
      });
      previews.push(pv);
      bindPlayer(pv);
    }
    const change = (fn) => {
      fn();
      invalidate(sc);
      save();
      viewProduction();
    };
    bindFormat("fmtBarS", () => viewProduction());
    $$("#themes [data-theme]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.style.theme = b.dataset.theme;
            /* the Day plan style comes with its motion sounds on */
            if (isDayPlan(sc) && !(sc.style.fx.gfxsfx > 0)) sc.style.fx.gfxsfx = 0.6;
          })),
    );
    $$("#pace [data-pace]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.style.pace = b.dataset.pace;
          })),
    );
    $$("[data-fx] button").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.style.fx[b.parentElement.dataset.fx] = b.dataset.v;
          })),
    );
    $$("[data-gfx]").forEach(
      (i) =>
        (i.onchange = () =>
          change(() => {
            const cur = new Set(gfxOn(sc.style.fx));
            if (i.checked) cur.add(i.dataset.gfx);
            else cur.delete(i.dataset.gfx);
            setGfx(
              sc.style.fx,
              RV.GFX.map((g) => g[0]).filter((k) => cur.has(k)),
            );
          })),
    );
    const gA = $("#gfxAll"),
      gN = $("#gfxNone");
    if (gA)
      gA.onclick = () =>
        change(() =>
          setGfx(
            sc.style.fx,
            RV.GFX.map((g) => g[0]),
          ),
        );
    if (gN) gN.onclick = () => change(() => setGfx(sc.style.fx, []));
    const ff = $("#footFile");
    if (ff)
      ff.onchange = async () => {
        const file = ff.files && ff.files[0];
        if (!file) return;
        toast("Adding your video…");
        try {
          const m = await ClipStore.add(file, { footage: true });
          if (sc.footage) await ClipStore.remove(sc.footage.id);
          sc.footage = { id: m.id, sound: true, opacity: 80, scrim: 20 };
          await ClipStore.ensure([m.id]);
          const fx = sc.style.fx;
          if (fx.graphic === "none")
            setGfx(
              fx,
              RV.GFX.map((g) => g[0]),
            );
          fx.outline = true; // captions stay readable over real footage
          sc.captions = null; // the old video's speech times nothing in this one
          invalidate(sc);
          save();
          toast("Video added · " + mmss(m.duration));
          viewProduction();
          if (sc.blocks.some((b) => b.text.trim())) {
            /* a written script: listen for when each of its words is said, so the edits follow the voice, not a guess */
            try {
              await makeCaptions(
                sc,
                Object.assign({}, capOptsOf("capLang"), { keepScript: true }),
                () => {},
              );
              toast("Your script now follows the voice in the video");
              viewProduction();
            } catch (err) {
              toast(
                "Could not listen to the video (" +
                  err.message +
                  "). Press Time my script to try again.",
              );
            }
          }
        } catch (err) {
          toast(err.message);
        }
      };
    const fc = $("#footClear");
    if (fc)
      fc.onclick = async () => {
        const id = sc.footage && sc.footage.id;
        sc.footage = null;
        invalidate(sc);
        save();
        if (id) await ClipStore.remove(id).catch(() => {});
        viewProduction();
      };
    $$("#footOp [data-op]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.footage.opacity = +b.dataset.op;
            sc.footage.opacitySet = true;
          })),
    );
    $$("#footDim [data-dim]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.footage.scrim = +b.dataset.dim;
          })),
    );
    $$("#capPos [data-pos]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.style.fx.layout = b.dataset.pos;
            sc.footage.capX = sc.footage.capY = null; // a preset puts the captions back in a standard place
          })),
    );
    const capShow = $("#capShow"),
      capLab = $("#footLabels");
    if (capShow)
      capShow.onchange = () =>
        change(() => {
          sc.footage.capOff = !capShow.checked;
        });
    if (capLab)
      capLab.onchange = () =>
        change(() => {
          sc.footage.labels = capLab.checked;
        });
    [
      ["#capX", "capX"],
      ["#capY", "capY"],
    ].forEach(([sel, key]) => {
      const r = $(sel);
      if (r)
        r.onchange = () =>
          change(() => {
            if (sc.footage.capX == null) sc.footage.capX = 0.5;
            if (sc.footage.capY == null)
              sc.footage.capY =
                { top: 0.16, center: 0.5, bottom: 0.8 }[sc.style.fx.layout] ||
                0.8;
            sc.footage[key] = +r.value / 100;
          });
    });
    const ct = $("#capTime");
    if (ct)
      ct.onclick = async () => {
        const note = $("#capNote");
        busy(ct, true, "Listening…");
        try {
          const co = capOptsOf("capLang");
          vidLang = co.lang;
          vidOut = co.out;
          vidQ = co.quality;
          await makeCaptions(
            sc,
            Object.assign({}, co, { keepScript: true }),
            (t) => {
              if (note) note.textContent = t;
            },
          );
          toast("Your script now follows the voice");
          viewProduction();
        } catch (err) {
          busy(ct, false);
          if (note) {
            note.className = "warn small";
            note.textContent = err.message;
          }
        }
      };
    const cg = $("#capGo");
    if (cg)
      cg.onclick = async () => {
        const note = $("#capNote");
        busy(cg, true, "Working…");
        try {
          const co = capOptsOf("capLang");
          vidLang = co.lang;
          vidOut = co.out;
          vidQ = co.quality;
          await makeCaptions(sc, co, (t) => {
            if (note) note.textContent = t;
          });
          toast("Auto captions ready · " + sc.captions.length + " lines");
          viewProduction();
        } catch (err) {
          busy(cg, false);
          if (note) {
            note.className = "warn small";
            note.textContent = err.message;
          }
        }
      };
    $$("#footPos [data-gp]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.footage.gpos = b.dataset.gp;
          })),
    );
    $$("#footSize [data-gsz]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.footage.gsize = +b.dataset.gsz;
          })),
    );
    $$("#footRe [data-re]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.footage.reframe = b.dataset.re;
          })),
    );
    $$("#footShape [data-shape]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.footage.shape = b.dataset.shape;
          })),
    );
    $$("#footRate [data-rate]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.footage.rate = +b.dataset.rate;
          })),
    );
    $$("#footZoom [data-zoom]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.footage.zoom = +b.dataset.zoom;
          })),
    );
    [
      ["#footFx", "fx"],
      ["#footFy", "fy"],
    ].forEach(([sel, key]) => {
      const r = $(sel);
      if (r)
        r.onchange = () =>
          change(() => {
            sc.footage[key] = +r.value / 100;
          });
    });
    $$("#gfxSnd [data-snd]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.style.fx.gfxsfx = +b.dataset.snd;
          })),
    );
    if (sc.footage && $("#tlCv")) {
      let sel = null;
      const cv = $("#tlCv"),
        dur =
          (ClipStore.loaded().find((c) => c.id === sc.footage.id) || {})
            .duration || 1,
        tAt = (e) => {
          const r = cv.getBoundingClientRect();
          return Math.max(
            0,
            Math.min(dur, ((e.clientX - r.left) / r.width) * dur),
          );
        },
        msg = (t, bad) => {
          const el = $("#tlMsg");
          if (el) {
            el.textContent = t;
            el.className = "small " + (bad ? "bad" : "okline");
          }
        };
      soundOf(sc)
        .then(() => drawTimeline(sc, sel))
        .catch(() => drawTimeline(sc, sel));
      drawTimeline(sc, sel);
      let from = null;
      cv.onpointerdown = (e) => {
        from = tAt(e);
        sel = { a: from, b: from };
        cv.setPointerCapture(e.pointerId);
      };
      cv.onpointermove = (e) => {
        if (from == null) return;
        const t = tAt(e);
        sel = { a: Math.min(from, t), b: Math.max(from, t) };
        drawTimeline(sc, sel);
        $("#tlSel").disabled = sel.b - sel.a < 0.15;
      };
      cv.onpointerup = () => {
        from = null;
      };
      $("#tlSel").onclick = () => {
        if (!sel || sel.b - sel.a < 0.15) return;
        change(() => {
          sc.footage.cuts = mergeCuts(
            (sc.footage.cuts || []).concat([{ a: sel.a, b: sel.b, k: "cut" }]),
          );
        });
      };
      const tin = $("#tlIn"),
        tout = $("#tlOut"),
        trimTo = () => {
          const a0 = +tin.value,
            b0 = +tout.value;
          if (b0 - a0 < 1) {
            msg("Keep at least one second.", true);
            return;
          }
          change(() => {
            sc.footage.trim =
              a0 <= 0.05 && b0 >= dur - 0.05 ? null : { a: a0, b: b0 };
            if (!sc.footage.trim) delete sc.footage.trim;
          });
        };
      tin.oninput = () => ($("#tlInV").textContent = mmss(+tin.value));
      tout.oninput = () => ($("#tlOutV").textContent = mmss(+tout.value));
      tin.onchange = trimTo;
      tout.onchange = trimTo;
      $("#tlSil").onclick = async (e) => {
        busy(e.currentTarget, true, "Listening…");
        try {
          const n = await cutSilences(sc, +$("#tlSens").value);
          if (!n) {
            busy(e.currentTarget, false);
            msg("No silences that long. Try Tight.", true);
            return;
          }
          invalidate(sc);
          save();
          viewProduction();
        } catch (err) {
          busy(e.currentTarget, false);
          msg(err.message, true);
        }
      };
      $("#tlFill").onclick = () => {
        const n = removeFillers(sc);
        if (!n) {
          msg(
            sc.captions
              ? "No fillers found in the captions."
              : "Write the auto captions first, then Studio can find the fillers.",
            true,
          );
          return;
        }
        invalidate(sc);
        save();
        viewProduction();
      };
      $("#tlReset").onclick = () =>
        change(() => {
          delete sc.footage.cuts;
          delete sc.footage.trim;
        });
      $$("#view [data-uncut]").forEach(
        (b) =>
          (b.onclick = () =>
            change(() => {
              sc.footage.cuts.splice(+b.dataset.uncut, 1);
            })),
      );
      $("#tlSplit").onclick = () => {
        try {
          const parts = splitIntoShorts(sc, +$("#splLen").value);
          parts.reverse().forEach((p) => S.scripts.unshift(p));
          S.activeId = parts[parts.length - 1].id;
          save();
          toast(
            `Made ${parts.length} shorts. They are in Scripts, all from the same video.`,
          );
          go(1);
        } catch (err) {
          msg(err.message, true);
        }
      };
    }
    if (sc.footage && $("#moreFile")) {
      const jmsg = (t, bad) => {
        const el = $("#joinMsg");
        if (el) {
          el.textContent = t;
          el.className = "small " + (bad ? "bad" : "okline");
        }
      };
      $("#moreFile").onchange = async (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;
        try {
          jmsg("Adding the video…");
          const m = await ClipStore.add(file, { footage: true });
          await ClipStore.ensure([m.id]);
          sc.footage.more = (sc.footage.more || []).concat([{ id: m.id }]);
          const j = sc.footage.more.length;
          if ($("#moreCaps").checked && sc.captions) {
            try {
              const blob = await ClipStore.blob(m.id),
                lines = await Captions.transcribe(blob, {
                  lang: vidLang,
                  out: vidOut,
                  quality: vidQ,
                  onStatus: (t) => jmsg(t),
                });
              lines.forEach((l) => {
                sc.captions.push(capOf(l, j));
                sc.blocks.push({ type: "body", text: l.text });
              });
            } catch (err) {
              toast("Added, but no captions: " + err.message);
            }
          }
          invalidate(sc);
          save();
          viewProduction();
        } catch (err) {
          jmsg(err.message, true);
        }
      };
      const setTrim = (i) => {
        const lo = +$(`[data-jin="${i}"]`).value,
          hi = +$(`[data-jout="${i}"]`).value,
          m = ClipStore.loaded().find((x) => x.id === sc.footage.more[i].id),
          dur = m ? m.duration : hi;
        if (hi - lo < 1) {
          jmsg("Keep at least one second.", true);
          return;
        }
        change(() => {
          sc.footage.more[i].trim =
            lo <= 0.05 && hi >= dur - 0.05 ? null : { a: lo, b: hi };
        });
      };
      $$("#view [data-jin]").forEach(
        (r) => (r.onchange = () => setTrim(+r.dataset.jin)),
      );
      $$("#view [data-jout]").forEach(
        (r) => (r.onchange = () => setTrim(+r.dataset.jout)),
      );
      $$("#view [data-jrm]").forEach(
        (b) =>
          (b.onclick = () => {
            const i = +b.dataset.jrm,
              gone = sc.footage.more[i];
            change(() => {
              if (sc.captions) {
                const idx = sc.blocks
                  .map((x, k) => (x.text.trim() ? k : -1))
                  .filter((k) => k >= 0);
                if (idx.length === sc.captions.length) {
                  const drop = new Set(
                    sc.captions.map((c, k) =>
                      (c.clip || 0) === i + 1 ? idx[k] : -1,
                    ),
                  );
                  sc.blocks = sc.blocks.filter((x, k) => !drop.has(k));
                  sc.captions = sc.captions.filter(
                    (c) => (c.clip || 0) !== i + 1,
                  );
                  sc.captions.forEach((c) => {
                    if ((c.clip || 0) > i + 1) c.clip--;
                  });
                }
              }
              sc.footage.more.splice(i, 1);
              if (!sc.footage.more.length) delete sc.footage.more;
              if (
                !S.scripts.some(
                  (x) =>
                    x.footage &&
                    (x.footage.id === gone.id ||
                      (x.footage.more || []).some((c) => c.id === gone.id)),
                )
              )
                ClipStore.remove(gone.id).catch(() => {});
            });
          }),
      );
    }
    const fs = $("#footSound");
    if (fs)
      fs.onchange = () =>
        change(() => {
          sc.footage.sound = fs.checked;
        });
    const gS = $("#gfxShuffle");
    if (gS)
      gS.onclick = () =>
        change(() => {
          sc.style.fx.gshuffle = (sc.style.fx.gshuffle || 0) + 1;
          if (sc.style.fx.graphic !== "scene" && sc.style.fx.graphic !== "designed")
            setGfx(
              sc.style.fx,
              RV.GFX.map((g) => g[0]),
            );
        });
    let heard = null;
    const hb = $("#hearMusic");
    if (hb)
      hb.onclick = () => {
        if (heard) {
          heard.stop();
          heard = null;
          hb.innerHTML = `${svg("music", 14)} Hear it`;
          return;
        }
        heard = RV.hear(planFor(sc), 16);
        hb.innerHTML = `${svg("music", 14)} Stop`;
        setTimeout(() => {
          if (heard) {
            heard = null;
            if (document.body.contains(hb))
              hb.innerHTML = `${svg("music", 14)} Hear it`;
          }
        }, 16500);
      };
    $$("[data-fxsw]").forEach(
      (i) =>
        (i.onchange = () =>
          change(() => {
            sc.style.fx[i.dataset.fxsw] = i.checked;
          })),
    );
    $("#clipsManage").onclick = openClips;
    $("#clipsMatch").onclick = async (e) => {
      if (!clipMetas().length) {
        openClips();
        return;
      }
      busy(e.currentTarget, true, "Matching…");
      await assignClips(sc);
      await ensureClips(sc);
      viewProduction();
    };
    $$("[data-clipsel]").forEach(
      (b) =>
        (b.onchange = async () => {
          sc.clips = sc.clips || [];
          sc.clips[+b.dataset.clipsel] = b.value
            ? { clip: b.value, start: 0 }
            : null;
          sc.clipsBy = "you";
          invalidate(sc);
          save();
          await ensureClips(sc);
          viewProduction();
        }),
    );
    ensureClips(sc).then((fresh) => {
      if (fresh && onStage("production")) viewProduction();
    });
    const rf = $("#refFile");
    if (rf)
      rf.onchange = async (e) => {
        const f = e.target.files[0];
        e.target.value = "";
        if (!f) return;
        toast("Reading the reference video…");
        try {
          const r = await Frames.cut(f, { keep: 8 });
          REFS.set(sc.id, r.frames);
          sc.refName = f.name.slice(0, 40);
          /* the editing style, measured here: cuts, movement, caption place, colours, sound */
          toast("Measuring its editing style…");
          try {
            const m = await RefStyle.analyze(f);
            sc.refStyle = RefStyle.styleFrom(m, RV.THEMES);
            sc.refStyle.cuts = m.cuts;
            sc.refStyle.duration = m.duration;
            sc.refStyle.looked = m.looked;
          } catch (e2) {
            sc.refStyle = null;
            toast("Could not measure the editing style: " + e2.message);
          }
          save();
          viewProduction();
        } catch (err) {
          toast(err.message);
        }
      };
    $$("#presSeg [data-pres]").forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.pres;
          sc.presenter = k === "off" ? { on: false, side: "right" } : { on: true, side: k };
          invalidate(sc);
          save();
          ensureClips(sc).then(() => viewProduction());
          viewProduction();
        }),
    );
    const ra = $("#refApply");
    if (ra)
      ra.onclick = async () => {
        if (AI.configured()) {
          /* Claude picks icons and highlighted words from the reference; the measured style then has the last word */
          await directScript(sc, ra, () => {});
        }
        applyRefStyle(sc);
        toast("The video now follows the reference's editing style");
        viewProduction();
      };
    const rc = $("#refClear");
    if (rc)
      rc.onclick = () => {
        REFS.delete(sc.id);
        sc.refName = "";
        sc.refNote = "";
        sc.refStyle = null;
        save();
        viewProduction();
      };
    $$("#fxSpeed [data-speed]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            sc.style.fx.speed = parseFloat(b.dataset.speed);
          })),
    );
    $$("[data-preset]").forEach(
      (b) =>
        (b.onclick = () =>
          change(() => {
            Object.assign(sc.style.fx, RV.PRESETS[b.dataset.preset]);
          })),
    );
    const al = $("#applyLearned");
    if (al)
      al.onclick = () =>
        change(() => {
          applyLearned(sc);
          toast("Applied what Studio learned");
        });
    $("#music").onchange = (e) => {
      S.music = e.target.checked;
      save();
      viewProduction();
    };
    $("#direct").onclick = (e) => directScript(sc, e.currentTarget);
    const nk = $("#nudgeKey");
    if (nk) nk.onclick = openApi;
    bindVoicePanel(sc);
    $("#cfg").onclick = openSettings;
    const run = $("#run");
    if (run) run.onclick = () => runPipeline(sc);
    const cn = $("#cancel");
    if (cn)
      cn.onclick = () => {
        const r = RT.get(sc.id);
        if (r && r.abort) r.abort.abort();
      };
    const sh = $("#sched");
    if (sh) sh.onclick = () => openSchedule(sc.id, null);
    const dv = $("#delVideo");
    if (dv)
      dv.onclick = () => {
        if (
          !confirm(
            "Delete this finished video? The script stays, and you can render it again.",
          )
        )
          return;
        invalidate(sc);
        save();
        toast("Video deleted");
        viewProduction();
      };
    paint(sc);
  }
  /* ---------- voice-over (Edge voices, ElevenLabs or your own recording) ---------- */
  function dropVoice(id) {
    const v = VO.get(id);
    if (v && v.wavUrl) URL.revokeObjectURL(v.wavUrl);
    VO.delete(id);
  }
  function voiceCard(sc, vo, dis) {
    return `<div class="vo"><span class="vo-ic">${svg("mic", 18)}</span><div><b>${esc(vo.name)}</b><small>${mmss(vo.duration)} · ${vo.sceneDurations ? "each scene is timed to its line" : "scenes are timed to it"}</small></div>${vo.wavUrl ? `<a class="btn ghost sm" href="${esc(vo.wavUrl)}" download="${slug(sc.title)}-voice.wav" title="Download the voice-over" aria-label="Download the voice-over">${svg("download", 14)}</a>` : ""}<button type="button" class="btn ghost sm" id="voClear" ${dis}>Remove</button></div>${vo.wavUrl ? `<audio class="voplay" controls src="${esc(vo.wavUrl)}"></audio>` : ""}`;
  }
  function voicePanel(sc, vo, dis) {
    const tab = S.voiceTab || "edge",
      P = Voice.prefs;
    const tabs = `<div class="seg" id="voTabs">${[
      ["edge", "Edge voice"],
      ["verba", "Verba TTS"],
      ["eleven", "ElevenLabs"],
      ["upload", "Upload"],
    ]
      .map(
        ([k, l]) =>
          `<button type="button" data-vt="${k}" class="${tab === k ? "on" : ""}" ${dis}>${l}</button>`,
      )
      .join("")}</div>`;
    let body;
    if (tab === "edge")
      body = `<div class="voform"><label>Voice<select id="edVoice" ${dis}><option>Loading voices…</option></select></label><label>Speed<select id="edRate" ${dis}>${[
        ["-15%", "Slower"],
        ["+0%", "Normal"],
        ["+15%", "Faster"],
        ["+30%", "Much faster"],
      ]
        .map(
          ([v, l]) =>
            `<option value="${v}" ${v === P.rate ? "selected" : ""}>${l}</option>`,
        )
        .join("")}</select></label></div>
    <button type="button" class="btn primary wide" id="edGo" ${dis}>${svg("mic", 16)} ${vo ? "Generate again" : "Generate"} with Edge voice</button><p class="muted small" id="edNote">Free. Each line is spoken separately, so every scene is timed to its speech.</p>`;
    else if (tab === "verba")
      body = `<div class="voform"><label>Voice<select id="vbVoice" ${dis}>${Voice.verba.langs
        .map(
          ([c, n]) =>
            `<optgroup label="${esc(n)}">${Voice.verba.voices
              .filter((v) => v.lang === c)
              .map(
                (v) =>
                  `<option value="${v.id}" ${v.id === P.verbaVoice ? "selected" : ""}>${esc(v.name)}</option>`,
              )
              .join("")}</optgroup>`,
        )
        .join("")}</select></label><label>Speed<select id="vbSpeed" ${dis}>${[
        [0.85, "Slower"],
        [1, "Normal"],
        [1.15, "Faster"],
        [1.3, "Much faster"],
      ]
        .map(
          ([v, l]) =>
            `<option value="${v}" ${+v === +P.verbaSpeed ? "selected" : ""}>${l}</option>`,
        )
        .join("")}</select></label></div>
    <button type="button" class="btn primary wide" id="vbGo" ${dis}>${svg("mic", 16)} ${vo ? "Generate again" : "Generate"} with Verba TTS</button><p class="muted small" id="vbNote">Free, in English and 11 Indian languages, by <a href="https://suryatk.in/verba-tts" target="_blank" rel="noopener">Verba TTS</a>. It needs no account and no helper. Your script lines are sent to Verba's server to be spoken.</p>`;
    else if (tab === "eleven")
      body = Voice.eleven.configured()
        ? `<div class="voform"><label>Voice<select id="elVoice" ${dis}><option>Loading your voices…</option></select></label><label>Model<select id="elModel" ${dis}>${Voice.EL_MODELS.map(([v, l]) => `<option value="${v}" ${v === P.model ? "selected" : ""}>${l}</option>`).join("")}</select></label></div>
      <button type="button" class="btn primary wide" id="elGo" ${dis}>${svg("mic", 16)} ${vo ? "Generate again" : "Generate"} with ElevenLabs</button><p class="muted small" id="elNote">Uses your ElevenLabs credits (about one per character).</p>`
        : `<p class="muted">Add your ElevenLabs API key to generate voice-overs with your own voices.</p><button type="button" class="btn" id="elAdd">${svg("key", 16)} Add ElevenLabs key</button>`;
    else
      body = `<p class="muted">Add a recording of you reading the script (MP3, WAV or M4A). The scenes will be timed to your voice.</p><label class="btn upload"><input type="file" id="vo" accept="audio/*" hidden ${dis}>${svg("mic", 16)} Upload voice-over</label>`;
    return `<section class="panel"><div class="ph"><h3>Voice-over</h3>${tabs}</div>${vo ? voiceCard(sc, vo, dis) : ""}<div class="${vo ? "vomore" : ""}">${body}</div></section>`;
  }
  function fillEdgeVoices(sel, list) {
    const dn = new Intl.DisplayNames(["en"], { type: "language" }),
      groups = {};
    list.forEach((v) => (groups[v.locale] = groups[v.locale] || []).push(v));
    const label = (loc) => {
      try {
        return dn.of(loc) || loc;
      } catch (e) {
        return loc;
      }
    };
    const locs = Object.keys(groups).sort(
      (a, b) =>
        b.startsWith("en-") - a.startsWith("en-") ||
        label(a).localeCompare(label(b)),
    );
    sel.innerHTML = locs
      .map(
        (loc) =>
          `<optgroup label="${esc(label(loc))}">${groups[loc]
            .map(
              (v) =>
                `<option value="${esc(v.id)}">${esc(
                  v.id
                    .split("-")
                    .slice(2)
                    .join("-")
                    .replace(/Neural$/, ""),
                )} (${esc(v.gender[0])})</option>`,
            )
            .join("")}</optgroup>`,
      )
      .join("");
    sel.value = Voice.prefs.voice;
    if (!sel.value) sel.selectedIndex = 0;
  }
  async function makeVoice(sc, provider, btn) {
    const items = sc.blocks.filter((b) => b.text.trim());
    if (!items.length) {
      toast("Write the script first.");
      return;
    }
    const opt =
      provider === "eleven"
        ? { provider, voiceId: $("#elVoice").value, model: $("#elModel").value }
        : provider === "verba"
          ? {
              provider,
              voice: $("#vbVoice").value,
              speed: +$("#vbSpeed").value,
            }
          : {
              provider: "edge",
              voice: $("#edVoice").value,
              rate: $("#edRate").value,
            };
    if (provider === "eleven" && !opt.voiceId) {
      toast("Pick a voice first.");
      return;
    }
    Voice.save(
      provider === "eleven"
        ? { provider, voiceId: opt.voiceId, model: opt.model }
        : provider === "verba"
          ? { provider, verbaVoice: opt.voice, verbaSpeed: opt.speed }
          : { provider: "edge", voice: opt.voice, rate: opt.rate },
    );
    busy(btn, true, `Speaking 1/${items.length}…`);
    try {
      const r = await Voice.generate(items, opt, (i, n) => {
        btn.innerHTML = `<span class="spin"></span> Speaking ${i + 1}/${n}…`;
      });
      dropVoice(sc.id);
      VO.set(sc.id, {
        buffer: r.buffer,
        name: r.name,
        duration: r.duration,
        sceneDurations: r.sceneDurations,
        source: provider,
        wavUrl: URL.createObjectURL(Voice.toWav(r.buffer)),
      });
      invalidate(sc);
      toast("Voice-over ready · " + mmss(r.duration));
      viewProduction();
    } catch (err) {
      busy(btn, false);
      toast(err.message);
    }
  }
  function bindVoicePanel(sc) {
    $$("#voTabs [data-vt]").forEach(
      (b) =>
        (b.onclick = () => {
          S.voiceTab = b.dataset.vt;
          save();
          viewProduction();
        }),
    );
    const vc = $("#voClear");
    if (vc)
      vc.onclick = () => {
        dropVoice(sc.id);
        invalidate(sc);
        viewProduction();
      };
    const vi = $("#vo");
    if (vi)
      vi.onchange = async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        try {
          const buf = await Voice.decode(await f.arrayBuffer());
          dropVoice(sc.id);
          VO.set(sc.id, {
            buffer: buf,
            name: f.name,
            duration: buf.duration,
            source: "upload",
            wavUrl: URL.createObjectURL(Voice.toWav(buf)),
          });
          invalidate(sc);
          toast("Voice-over loaded · " + mmss(buf.duration));
          viewProduction();
        } catch (err) {
          toast("Could not read that audio file");
        }
      };
    const vg = $("#vbGo");
    if (vg) vg.onclick = (e) => makeVoice(sc, "verba", e.currentTarget);
    const ea = $("#elAdd");
    if (ea) ea.onclick = openApi;
    const ev = $("#edVoice");
    if (ev) {
      Voice.edge
        .voices()
        .then((list) => {
          const s = $("#edVoice");
          if (s) fillEdgeVoices(s, list);
        })
        .catch((err) => {
          const p = $("#edVoice") && $("#edVoice").closest(".vomore, .panel");
          const f = $(".voform"),
            g = $("#edGo");
          if (f) f.remove();
          if (g) g.remove();
          const n = $("#edNote");
          if (n) {
            n.className = "warn";
            n.textContent = err.message;
          }
        });
      $("#edGo").onclick = (e) => makeVoice(sc, "edge", e.currentTarget);
    }
    const lv = $("#elVoice");
    if (lv) {
      Voice.eleven
        .voices()
        .then((list) => {
          const s = $("#elVoice");
          if (!s) return;
          if (!list.length) {
            $("#elNote").textContent =
              "No voices found on this ElevenLabs account.";
            return;
          }
          s.innerHTML = list
            .map(
              (v) =>
                `<option value="${esc(v.id)}">${esc(v.name)}${v.category && v.category !== "premade" ? " · " + esc(v.category) : ""}</option>`,
            )
            .join("");
          s.value = Voice.prefs.voiceId;
          if (!s.value) s.selectedIndex = 0;
        })
        .catch((err) => {
          const n = $("#elNote");
          if (n) {
            n.className = "warn";
            n.textContent = err.message;
          }
        });
      $("#elGo").onclick = (e) => makeVoice(sc, "eleven", e.currentTarget);
    }
  }

  function buildPayload(sc) {
    const th = themeByName(sc.style.theme);
    return {
      handle: handle(),
      title: sc.title,
      duration: mmss(seconds(sc)),
      script: sc.blocks,
      text: sc.blocks.map((b) => b.text).join("\n"),
      wordCount: scriptWords(sc).length,
      format: "9:16",
      style: {
        theme: th.name,
        pace: sc.style.pace,
        effects: sc.style.fx,
        colors: { bg: th.bg, fg: th.fg, accent: th.ac },
      },
      scenes: sc.dir,
      virality: virality(sc).score,
      createdAt: new Date().toISOString(),
    };
  }
  async function renderLocal(sc) {
    const P = sc.prod,
      vo = VO.get(sc.id),
      rt = RT.get(sc.id) || {};
    RT.set(sc.id, rt);
    rt.abort = new AbortController();
    P.steps = [2, 1, 0, 0];
    paint(sc);
    plog(
      sc,
      vo
        ? "Voice: using your voice-over"
        : S.music
          ? "Voice: synthesizing a beat"
          : "Voice: no audio",
    );
    await sleep(180);
    P.steps = [2, 2, 1, 0];
    if (wantsDesign(sc) && AI.configured()) {
      plog(sc, "Visuals: Claude is designing each scene");
      try {
        await designScript(sc, (m) => plog(sc, "Visuals: " + m));
      } catch (err) {
        plog(sc, "Visuals: Claude could not draw the scenes, so the ready-made graphics are used (" + err.message + ")");
      }
    }
    if (wantsDayplan(sc) && AI.configured()) {
      plog(sc, "Visuals: Claude is planning the days");
      try {
        await dayplanScript(sc);
      } catch (err) {
        plog(sc, "Visuals: the words of each line pick the Day plan graphics (" + err.message + ")");
      }
    }
    const plan = planFor(sc);
    plog(sc, `Visuals: ${plan.scenes.length} scenes in ${sc.style.theme}`);
    paint(sc);
    await sleep(180);
    P.steps = [2, 2, 2, 1];
    plog(sc, `Edit: recording ${mmss(plan.duration)} in real time`);
    paint(sc);
    const pc = $("#pv"),
      pctx = pc && pc.getContext("2d");
    const res = await RV.record(plan, {
      audioBuffer: vo ? vo.buffer : null,
      music: S.music,
      signal: rt.abort.signal,
      onFrame: (c) => {
        if (onProd(sc) && pctx) pctx.drawImage(c, 0, 0);
      },
      onProgress: (f, t) => {
        P.render = Math.min(99, Math.round(f * 100));
        paint(sc, plan.duration - t);
      },
    });
    revokeVideo(sc.id);
    rt.video = {
      url: URL.createObjectURL(res.blob),
      ext: res.ext,
      size: res.blob.size,
      duration: res.duration,
    };
    ClipStore.saveRender(sc.id, res.blob, {
      ext: res.ext,
      duration: res.duration,
    }).catch(() => {});
    P.steps = [2, 2, 2, 2];
    P.render = 100;
    P.status = "done";
    plog(
      sc,
      `Done: ${res.ext.toUpperCase()}, ${(res.blob.size / 1e6).toFixed(1)} MB`,
    );
  }
  async function runPipeline(sc) {
    const P = sc.prod;
    if (P.status === "running") return;
    revokeVideo(sc.id);
    Object.assign(P, defaultProd(), { status: "running" });
    save();
    if (onProd(sc)) viewProduction();
    plog(
      sc,
      `Pipeline started · ${sc.style.theme} · ${sc.style.pace} · ${sc.style.fx.caption} captions`,
    );
    const finish = (ok) => {
      if (!ok) {
        P.status = "idle";
        P.steps = [0, 0, 0, 0];
      }
      save();
      if (onProd(sc)) viewProduction();
      if (ok) confetti();
    };
    const { webhook, auth } = S.settings;
    try {
      if (webhook) {
        try {
          plog(sc, "POST " + webhook);
          P.steps = [2, 1, 0, 0];
          paint(sc);
          const res = await fetch(webhook, {
            method: "POST",
            headers: Object.assign(
              { "Content-Type": "application/json" },
              auth ? { Authorization: auth } : {},
            ),
            body: JSON.stringify(buildPayload(sc)),
          });
          if (!res.ok) throw new Error("HTTP " + res.status);
          let data = {};
          try {
            data = await res.json();
          } catch (e) {
            /* no body */
          }
          plog(
            sc,
            "Webhook accepted" + (data.jobId ? " · job " + data.jobId : ""),
          );
          if (data.videoUrl) {
            P.videoUrl = data.videoUrl;
            P.steps = [2, 2, 2, 2];
            P.render = 100;
            P.status = "done";
            plog(sc, "Video ready");
            finish(true);
            return;
          }
          if (data.statusUrl) {
            await pollStatus(sc, data.statusUrl);
            finish(P.status === "done");
            return;
          }
          plog(sc, "Webhook returned no video URL, rendering here instead");
        } catch (e) {
          plog(
            sc,
            "Webhook failed: " +
              e.message +
              " (CORS or network). Rendering here instead.",
          );
        }
      }
      await renderLocal(sc);
      finish(true);
    } catch (e) {
      plog(
        sc,
        e.message === "aborted" ? "Cancelled" : "Render failed: " + e.message,
      );
      finish(false);
    }
  }
  function pollStatus(sc, url) {
    const P = sc.prod;
    let n = 0;
    return new Promise((resolve) => {
      const t = setInterval(async () => {
        try {
          const d = await (await fetch(url)).json();
          P.render = Math.round(d.progress || 0);
          P.steps = [
            2,
            P.render > 5 ? 2 : 1,
            P.render > 40 ? 2 : P.render > 5 ? 1 : 0,
            P.render > 80 ? 1 : 0,
          ];
          paint(sc);
          plog(sc, "Status: " + (d.status || P.render + "%"));
          if (d.status === "done" || d.videoUrl || P.render >= 100) {
            clearInterval(t);
            if (d.videoUrl) P.videoUrl = d.videoUrl;
            P.status = "done";
            P.steps = [2, 2, 2, 2];
            P.render = 100;
            resolve();
            return;
          }
        } catch (e) {
          plog(sc, "Poll error: " + e.message);
        }
        if (++n > 300) {
          clearInterval(t);
          plog(sc, "Gave up polling");
          P.status = "idle";
          resolve();
        }
      }, 2000);
    });
  }

  /* ---------- 04 Calendar ---------- */
  function weekStart(offset) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - d.getDay() + offset * 7);
    return d;
  }
  const weekOf = (day) =>
    Math.floor(Math.round((parseDay(day) - weekStart(0)) / 864e5) / 7);
  const SEED_TITLES = [
    "Stop giving out free trials",
    "Do you guys wanna get way more users",
    "You can now run Claude on autopilot",
    "10 lazy marketing tips that work",
  ];
  function ensurePosts() {
    if (!S.posts) S.posts = [];
    if (!S.seedClean) {
      /* the calendar used to start with four made-up posts: they are not yours, so they go */
      S.posts = S.posts.filter(
        (p) => !(p.scriptId == null && SEED_TITLES.includes(p.title)),
      );
      S.seedClean = true;
      save();
    }
  }
  function learnBox(sel) {
    const sc = S.scripts.find((x) => x.id === sel.scriptId);
    if (sel.status !== "posted" || !sc) return "";
    if (sel.learned)
      return `<div class="learnbox"><div class="lab">Learning</div><p class="small okline">${svg("brain", 15)} Studio learned from this post. Result score ${sel.reward}/100.</p></div>`;
    const rows = liveReels();
    return `<div class="learnbox"><div class="lab">Teach Studio</div><p class="muted small">Link this video to its live reel so Studio can learn which styles earn more likes, saves and shares.</p>
    ${rows.length ? `<select id="lrReel">${rows.map((r) => `<option value="${esc(r.acct)}|${esc(r.id)}">@${esc(r.acctName)} · ${esc(r.title)}</option>`).join("")}</select>` : '<p class="muted small">Connect an Instagram account and open Insights to load your reels.</p>'}
    <input id="lrUrl" placeholder="…or paste the reel link" autocomplete="off"><button type="button" class="btn primary wide" id="lrGo">${svg("brain", 16)} Learn from this reel</button></div>`;
  }
  function viewCalendar() {
    ensurePosts();
    const ws = weekStart(S.weekOffset),
      days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(ws);
        d.setDate(ws.getDate() + i);
        return d;
      });
    const inWeek = S.posts.filter((p) => days.some((d) => ymd(d) === p.date)),
      posted = inWeek.filter((p) => p.status === "posted").length;
    const sel =
        S.posts.find((p) => p.id === S.selPost && inWeek.includes(p)) ||
        inWeek[0],
      today = ymd(new Date());
    const side = sel
      ? (() => {
          const sc = S.scripts.find((x) => x.id === sel.scriptId),
            capt = sc
              ? sc.blocks.map((b) => b.text).filter(Boolean)
              : [sel.title];
          return `<div class="who-row"><span class="av">${esc((handle()[0] || "y").toUpperCase())}</span><b>@${esc(handle())}</b></div>
      <p class="cap">${esc(capt[0])}</p>
      ${capt.length > 1 ? `<p class="muted small">${esc(capt[capt.length - 1].slice(0, 110))}${capt[capt.length - 1].length > 110 ? "…" : ""}</p>` : ""}
      <div class="trow"><span>Feed</span><button type="button" class="toggle ${sel.feed ? "on" : ""}" id="tFeed" aria-label="Post to feed" aria-pressed="${sel.feed}"></button></div>
      <div class="trow"><span>Trial reel</span><button type="button" class="toggle ${sel.trial ? "on" : ""}" id="tTrial" aria-label="Post as trial reel" aria-pressed="${sel.trial}"></button></div>
      ${sel.status === "posted" ? "" : `<div class="trow"><span>When</span><span class="when"><input type="date" id="pDate" value="${sel.date}"><input type="time" id="pTime" value="${sel.time}"></span></div>`}
      ${netBox(sel)}
      ${sel.platforms && sel.platforms.length && sel.status !== "posted" ? `<button type="button" class="postbtn go" id="postNowNet" ${sel.status === "posting" ? "disabled" : ""}>${sel.status === "posting" ? "Posting…" : sel.status === "scheduled" ? "Post now" : "Try again"}</button>` : `<button type="button" class="postbtn ${sel.status === "posted" ? "done" : "go"}" id="postNow">${sel.status === "posted" ? "✓ Posted " + DAY_NAMES[parseDay(sel.date).getDay()] + " " + time12(sel.time) : "Mark as posted"}</button>`}
      ${learnBox(sel)}
      <button type="button" class="linkbtn" id="rmPost">Remove from calendar</button>`;
        })()
      : `<p class="muted">Nothing scheduled this week.</p><button type="button" class="btn primary wide" id="schedHere">Schedule the active script</button>`;
    $("#view").innerHTML = `
  <div class="toolbar"><button class="round sm" id="prevW" type="button" aria-label="Previous week">‹</button><h2>Week of ${ws.toLocaleDateString("en-US", { month: "short", day: "numeric" })}</h2><button class="round sm" id="nextW" type="button" aria-label="Next week">›</button>
    ${posted ? `<span class="chip good">${posted} posted</span>` : ""}<span class="chip">${inWeek.length - posted} scheduled</span><span class="spacer"></span>${S.weekOffset ? '<button class="btn" id="thisW" type="button">This week</button>' : ""}</div>
  <div class="cal">
    <div class="week">${days
      .map((d, di) => {
        const ps = inWeek
          .filter((p) => p.date === ymd(d))
          .sort((a, b) => a.time.localeCompare(b.time));
        return `<div class="day ${ps.some((p) => sel && p.id === sel.id) ? "sel" : ""} ${ymd(d) === today ? "today" : ""}" style="--i:${di}"><div class="h">${DAY_NAMES[d.getDay()]} <span>${d.getDate()}</span></div>
        ${
          ps
            .map((p) => {
              const sc = S.scripts.find((x) => x.id === p.scriptId),
                th = themeByName(sc ? sc.style.theme : p.theme) || THEMES[0];
              return `<button type="button" class="slot" data-post="${p.id}"><div class="thumb" style="--bg:${th.bg};--fg:${th.fg};--ac:${th.ac}"><span>${esc(p.title)}</span></div>
          <span class="t">${time12(p.time)}</span><span class="chip ${p.status === "posted" ? "good" : p.status === "failed" || p.status === "missed" ? "bad" : ""}">${p.status === "posted" ? (p.learned ? "✓ Posted · learned" : "✓ Posted") : p.status === "posting" ? "Posting…" : p.status === "failed" ? "Failed" : p.status === "missed" ? "Missed" : p.platforms && p.platforms.length ? "Scheduled · " + p.platforms.length + (p.platforms.length > 1 ? " networks" : " network") : p.trial ? "Trial reel" : "Scheduled"}</span></button>`;
            })
            .join("") ||
          `<button type="button" class="slot empty" data-add="${ymd(d)}" aria-label="Add post">+</button>`
        }
      </div>`;
      })
      .join("")}</div>
    <aside class="panel side">${side}</aside>
  </div>`;
    $("#prevW").onclick = () => {
      S.weekOffset--;
      save();
      viewCalendar();
    };
    $("#nextW").onclick = () => {
      S.weekOffset++;
      save();
      viewCalendar();
    };
    const tw = $("#thisW");
    if (tw)
      tw.onclick = () => {
        S.weekOffset = 0;
        save();
        viewCalendar();
      };
    $$("[data-post]").forEach(
      (el) =>
        (el.onclick = () => {
          S.selPost = el.dataset.post;
          save();
          viewCalendar();
        }),
    );
    $$("[data-add]").forEach(
      (el) => (el.onclick = () => openSchedule(active().id, el.dataset.add)),
    );
    const sh = $("#schedHere");
    if (sh) sh.onclick = () => openSchedule(active().id, null);
    if (!sel) return;
    $("#tFeed").onclick = () => {
      sel.feed = !sel.feed;
      save();
      viewCalendar();
    };
    $("#tTrial").onclick = () => {
      sel.trial = !sel.trial;
      save();
      viewCalendar();
    };
    const pd = $("#pDate"),
      pt = $("#pTime");
    if (pd)
      pd.onchange = () => {
        if (!pd.value) return;
        sel.date = pd.value;
        rearm(sel);
        S.weekOffset = weekOf(sel.date);
        save();
        viewCalendar();
      };
    if (pt)
      pt.onchange = () => {
        if (pt.value) {
          sel.time = pt.value;
          rearm(sel);
          save();
          viewCalendar();
        }
      };
    const pn = $("#postNowNet");
    if (pn)
      pn.onclick = async () => {
        pn.disabled = true;
        await publishPost(sel, true);
        viewCalendar();
      };
    if (!$("#postNow")) return afterCalendar(sel);
    $("#postNow").onclick = () => {
      if (sel.status === "posted") return;
      const n = new Date();
      sel.status = "posted";
      sel.date = ymd(n);
      sel.time = `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`;
      S.weekOffset = 0;
      S.statsPost = sel.id;
      save();
      toast("Marked as posted");
      confetti();
      viewCalendar();
    };
    afterCalendar(sel);
  }
  function afterCalendar(sel) {
    $("#rmPost").onclick = () => {
      S.posts = S.posts.filter((p) => p.id !== sel.id);
      S.selPost = null;
      save();
      viewCalendar();
    };
    const lg = $("#lrGo");
    if (lg)
      lg.onclick = () => {
        const sc = S.scripts.find((x) => x.id === sel.scriptId),
          url = $("#lrUrl").value.trim();
        let reel = null,
          aid = null;
        if (url) {
          for (const a of IG.list()) {
            const h = IG.findByUrl(a.id, url);
            if (h) {
              reel = h;
              aid = a.id;
              break;
            }
          }
          if (!reel) {
            toast("That reel isn’t in your connected accounts’ recent posts.");
            return;
          }
        } else {
          const v = $("#lrReel") && $("#lrReel").value;
          if (v) {
            const [ai, ri] = v.split("|"),
              g = IG.get(ai);
            reel = g && g.data && g.data.reels.find((r) => r.id === ri);
            aid = ai;
          }
        }
        if (!reel) {
          toast("Pick a reel or paste its link.");
          return;
        }
        const g = IG.get(aid),
          med = Tools.median(g.data.reels.map(Tools.engagement)),
          reward = Tools.rewardFrom(Tools.engagement(reel), med);
        Tools.learn(S.learn.arms, picksOf(sc), reward);
        sel.learned = true;
        sel.reward = Math.round(reward * 100);
        S.learn.log.push({
          title: sc.title,
          reward: sel.reward,
          at: Date.now(),
          picks: picksOf(sc),
        });
        save();
        toast(`Studio learned from it (score ${sel.reward}/100)`);
        viewCalendar();
      };
  }
  /* ---------- post or schedule: Instagram, LinkedIn, Facebook, X ---------- */
  const netName = (id) =>
    (Social.PLATFORMS.find((p) => p.id === id) || {}).name || id;
  function netBox(sel) {
    if (!sel.platforms || !sel.platforms.length) return "";
    return `<div class="netbox">${sel.platforms
      .map((n) => {
        const r = sel.results && sel.results[n];
        return `<div class="netrow"><span class="chip ${r ? (r.ok ? "good" : "bad") : ""}">${r ? (r.ok ? "✓" : "✕") : "•"} ${esc(netName(n))}</span><small class="muted">${r ? esc(r.msg) : sel.status === "posting" ? "Posting…" : "Waiting for " + time12(sel.time)}</small></div>`;
      })
      .join(
        "",
      )}${sel.status === "scheduled" ? `<p class="muted small">Studio posts it at this time while it is open in your browser. If it is closed, it asks you the next time you open it.</p>` : ""}</div>`;
  }
  const HOSTED_URLS = new Map(); // script id -> { url, at }
  /** Put the finished video where the networks can fetch it, then publish to each chosen network. Returns { net: { ok, msg } }. */
  async function publishPost(p, announce, onProgress) {
    const sc = S.scripts.find((x) => x.id === p.scriptId);
    p.status = "posting";
    p.results = p.results || {};
    save();
    let failed = 0;
    try {
      if (!sc) throw new Error("The script for this post was deleted.");
      if (!IG.signedIn())
        throw new Error("Sign in with Composio first (bottom left, Connect).");
      await Social.refresh();
      const r = await ClipStore.getRender(sc.id);
      if (!r || !r.blob)
        throw new Error(
          "The finished video is not saved in this browser. Render it again.",
        );
      const ext = r.ext || "webm";
      let h = HOSTED_URLS.get(sc.id);
      const need = (p.platforms || []).filter(
        (n) => !(p.results[n] && p.results[n].ok),
      );
      if (need.some((n) => n !== "twitter") && ext !== "mp4")
        throw new Error(
          "Your browser saved the video as WebM. Instagram, LinkedIn and Facebook need MP4.",
        );
      /* the stored file belongs to one Composio session, so it is only reused inside that session */
      if (!h || h.session !== IG.session() || Date.now() - h.at > 2 * 36e5) {
        const file = await Social.upload(r.blob, ext, onProgress);
        h = { file, session: IG.session(), at: Date.now() };
        HOSTED_URLS.set(sc.id, h);
      }
      for (const n of need) {
        try {
          const msg = await Social.publish(n, {
            caption: p.caption || sc.title,
            title: sc.title,
            file: h.file,
            account: (p.accounts || {})[n],
          });
          p.results[n] = { ok: true, msg };
        } catch (err) {
          failed++;
          p.results[n] = { ok: false, msg: err.message || "Failed." };
        }
        save();
      }
      p.error = failed
        ? "Some networks failed. Open the post and press Try again."
        : "";
    } catch (err) {
      failed++;
      p.error = err.message || "Posting failed.";
    }
    p.status = failed ? "failed" : "posted";
    if (!failed) {
      const n = new Date();
      p.date = ymd(n);
      p.time = `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`;
      S.statsPost = p.id;
    }
    save();
    if (announce)
      toast(
        failed ? p.error : "Posted to " + p.platforms.map(netName).join(", "),
      );
    return p;
  }
  let dueBusy = false;
  /** Posts that have come due. Runs every half minute while Studio is open, and once when it opens. */
  /** A post that was failed or missed goes back to waiting when its date or time is changed. */
  function rearm(p) {
    if ((p.status === "failed" || p.status === "missed") && p.platforms && p.platforms.length) {
      p.status = "scheduled";
      p.error = "";
    }
    p.reminded = false;
  }
  async function runDue() {
    if (dueBusy || !S.posts) return;
    const now = Date.now(),
      dueAt = (p) => new Date(p.date + "T" + (p.time || "08:00")).getTime();
    /* a slot saved without a network: Studio cannot post it, so it tells you when the time has come */
    const rem = S.posts.filter(
      (p) =>
        p.status === "scheduled" &&
        !(p.platforms && p.platforms.length) &&
        !p.reminded &&
        dueAt(p) <= now &&
        now - dueAt(p) < 6 * 36e5,
    );
    rem.forEach((p) => {
      p.reminded = true;
      toast(`Time to post “${p.title}”`);
      try {
        if (window.Notification && Notification.permission === "granted")
          new Notification("Time to post", { body: p.title });
      } catch (e) {
        /* notifications not available */
      }
    });
    if (rem.length) {
      save();
      if (onStage("calendar")) viewCalendar();
    }
    const due = S.posts.filter(
        (p) =>
          p.status === "scheduled" &&
          p.platforms &&
          p.platforms.length &&
          new Date(p.date + "T" + (p.time || "08:00")).getTime() <= now,
      );
    if (!due.length) return;
    dueBusy = true;
    try {
      for (const p of due) {
        if (
          now - new Date(p.date + "T" + (p.time || "08:00")).getTime() >
          6 * 36e5
        ) {
          p.status = "missed";
          p.error =
            "Studio was closed when this was due. Press Try again to post it now.";
          save();
          continue;
        }
        await publishPost(p, true);
      }
    } finally {
      dueBusy = false;
      if (onStage("calendar")) viewCalendar();
    }
  }
  setInterval(runDue, 30000);
  setTimeout(runDue, 4000);
  const captionOf = (sc) => {
    const t = sc.blocks.filter((b) => b.text.trim());
    if (!t.length) return sc.title;
    const cta = t.find((b) => b.type === "comment");
    const head = sc.captions
      ? t
          .slice(0, 3)
          .map((b) => b.text.trim())
          .join(" ")
      : t[0].text.trim();
    return head + (cta ? "\n\n" + cta.text.trim() : "");
  };
  const shd = document.createElement("dialog");
  shd.id = "shareDlg";
  shd.className = "sharedlg";
  document.body.appendChild(shd);
  shd.addEventListener("click", (e) => {
    if (e.target === shd) shd.close();
  });
  let SH = null;
  async function openShare(scriptId, date) {
    const sc = S.scripts.find((x) => x.id === scriptId) || active(),
      tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    SH = {
      id: sc.id,
      sel: new Set(),
      acct: {},
      caption: captionOf(sc),
      mode: date ? "later" : "now",
      date: date || ymd(tomorrow),
      time: "08:00",
      msg: "",
      bad: false,
      busy: false,
      info: "",
    };
    drawShare();
    shd.showModal();
    if (IG.signedIn() && videoOf(sc)) {
      try {
        await Social.refresh();
      } catch (e) {
        SH.msg = e.message;
        SH.bad = true;
      }
      if (SH && shd.open) drawShare();
    }
    if (SH && videoOf(sc)) {
      SH.host = await Social.hostReady();
      if (SH && shd.open) drawShare();
    }
  }
  function drawShare() {
    if (!SH) return;
    const sc = S.scripts.find((x) => x.id === SH.id);
    if (!sc) return;
    const v = videoOf(sc),
      signed = IG.signedIn();
    const head = `<div class="ph"><h3>Post or schedule</h3><button type="button" class="x" id="shX" aria-label="Close">${svg("x", 15)}</button></div><p class="muted">${esc(sc.title)}</p>`;
    if (!v) {
      shd.innerHTML = `${head}<p class="warn">This video isn't rendered yet. Render it first, then choose where to post it. Studio only asks you to connect your accounts once there is a video to post.</p>
      <div class="row end"><button type="button" class="linkbtn" id="shReserve">Just reserve a calendar slot</button><button type="button" class="btn primary" id="shStudio">Go to the Studio</button></div>`;
      $("#shX").onclick = () => shd.close();
      $("#shStudio").onclick = () => {
        shd.close();
        S.activeId = sc.id;
        go(2);
      };
      $("#shReserve").onclick = () => {
        shd.close();
        ensurePosts();
        const p = {
          id: uid(),
          scriptId: sc.id,
          title: sc.title,
          date: SH.date,
          time: SH.time,
          status: "scheduled",
          feed: true,
          trial: false,
        };
        S.posts.push(p);
        S.selPost = p.id;
        S.weekOffset = weekOf(p.date);
        save();
        go(3);
      };
      return;
    }
    const webm = v.ext === "webm";
    const rows = Social.PLATFORMS.map((n) => {
      const accs = signed ? Social.accountsOf(n.toolkit) : [],
        ok = accs.length > 0,
        blocked = webm && n.id !== "twitter";
      return `<div class="shnet ${ok ? "" : "off"}"><label><input type="checkbox" data-net="${n.id}" ${SH.sel.has(n.id) && ok && !blocked ? "checked" : ""} ${ok && !blocked ? "" : "disabled"}><b>${esc(n.name)}</b> <small class="muted">${esc(n.note)}</small></label>
        ${ok ? (accs.length > 1 ? `<select data-acc="${n.id}">${accs.map((a) => `<option value="${esc(a.id)}" ${SH.acct[n.id] === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("")}</select>` : `<span class="muted small">${esc(accs[0].name)}</span>`) : signed ? `<button type="button" class="btn sm" data-conn="${n.toolkit}">Connect</button>` : ""}</div>`;
    }).join("");
    shd.innerHTML = `${head}
      <div class="shvid">${svg("check", 14)} Video ready · ${mmss(v.duration || 0)} · ${(v.ext || "").toUpperCase()}${v.size ? " · " + (v.size / 1e6).toFixed(1) + " MB" : ""}</div>
      ${webm ? `<p class="warn small">Your browser saved WebM. Instagram, LinkedIn and Facebook need MP4, so only X is available. Download it and convert: <code>ffmpeg -i video.webm -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4</code></p>` : ""}
      <div class="lab">Where to post</div>
      ${signed ? "" : `<div class="state">${svg("link", 16)}<div><b>Sign in with Composio</b><span>Composio connects your Instagram, LinkedIn, Facebook and X accounts. You sign in once; Studio never sees your passwords.</span></div></div><button type="button" class="btn primary wide" id="shSign">${svg("link", 16)} Sign in with Composio</button>`}
      ${signed ? `<div class="shnets">${rows}</div><div class="row"><button type="button" class="linkbtn" id="shCheck">I connected one: check again</button></div>` : ""}
      ${SH.info ? `<p class="small okline">${esc(SH.info)}</p>` : ""}
      <label>Caption<textarea id="shCap" rows="5" maxlength="2200">${esc(SH.caption)}</textarea></label>
      <div class="seg" id="shMode"><button type="button" data-m="now" class="${SH.mode === "now" ? "on" : ""}">Post now</button><button type="button" data-m="later" class="${SH.mode === "later" ? "on" : ""}">Schedule</button></div>
      ${SH.mode === "later" ? `<div class="row"><label style="flex:1">Date <input id="shDate" type="date" min="${ymd(new Date())}" value="${SH.date}"></label><label style="flex:1">Time <input id="shTime" type="time" value="${SH.time}"></label></div><p class="muted small">${SH.sel.size ? "Studio sends it at that time while it is open in your browser. If it is closed then, it asks you next time." : "No network picked: it is saved in the calendar as a reminder, and Studio tells you when the time comes."} Your time zone: ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone || "this device")}.</p>` : ""}
      <p class="small ${SH.bad ? "bad" : "okline"}" id="shMsg">${esc(SH.msg)}</p>
      <div class="row end"><button type="button" class="btn ghost" id="shCancel">Close</button><button type="button" class="btn primary" id="shGo" ${SH.busy ? "disabled" : ""}>${SH.busy ? "Working…" : SH.mode === "now" ? "Post now" : "Schedule"}</button></div>`;
    $("#shX").onclick = $("#shCancel").onclick = () => shd.close();
    const ss = $("#shSign");
    if (ss)
      ss.onclick = async () => {
        try {
          await IG.signIn();
        } catch (e) {
          SH.msg = e.message;
          SH.bad = true;
          drawShare();
        }
      };
    const keepCap = () => {
      const c = $("#shCap");
      if (c) SH.caption = c.value;
    };
    $$("#shareDlg [data-net]").forEach(
      (c) =>
        (c.onchange = () => {
          if (c.checked) SH.sel.add(c.dataset.net);
          else SH.sel.delete(c.dataset.net);
          if (SH.mode === "later") {
            keepCap(); // the note under the time depends on whether a network is picked
            drawShare();
          }
        }),
    );
    $$("#shareDlg [data-acc]").forEach(
      (s2) => (s2.onchange = () => (SH.acct[s2.dataset.acc] = s2.value)),
    );
    Social.PLATFORMS.forEach((n) => {
      const accs = Social.accountsOf(n.toolkit);
      if (accs.length && !SH.acct[n.id]) SH.acct[n.id] = accs[0].id;
    });
    $$("#shareDlg [data-conn]").forEach(
      (b) =>
        (b.onclick = async () => {
          keepCap();
          busy(b, true, "Getting the link…");
          try {
            const url = await Social.connectLink(b.dataset.conn);
            window.open(url, "_blank", "noopener");
            SH.info =
              "Finish connecting in the tab that opened, then press “I connected one: check again”.";
            SH.msg = "";
          } catch (e) {
            SH.msg = e.message;
            SH.bad = true;
          }
          drawShare();
        }),
    );
    const ck = $("#shCheck");
    if (ck)
      ck.onclick = async () => {
        keepCap();
        busy(ck, true, "Checking…");
        try {
          await Social.refresh();
          SH.info = "";
          SH.msg = "";
        } catch (e) {
          SH.msg = e.message;
          SH.bad = true;
        }
        drawShare();
      };
    $$("#shMode [data-m]").forEach(
      (b) =>
        (b.onclick = () => {
          keepCap();
          SH.mode = b.dataset.m;
          drawShare();
        }),
    );
    const dt = $("#shDate"),
      tm = $("#shTime");
    if (dt) dt.onchange = () => (SH.date = dt.value);
    if (tm) tm.onchange = () => (SH.time = tm.value);
    $("#shGo").onclick = async () => {
      keepCap();
      const nets = [...SH.sel].filter(
        (n) =>
          Social.accountsOf(Social.PLATFORMS.find((p) => p.id === n).toolkit)
            .length,
      );
      const fail = (m) => {
        SH.msg = m;
        SH.bad = true;
        drawShare();
      };
      if (SH.mode === "later") {
        if (!SH.date) return fail("Pick a date.");
        if (!SH.time) return fail("Pick a time.");
        if (
          new Date(SH.date + "T" + SH.time).getTime() <
          Date.now() - 60000
        )
          return fail(
            "That time has already passed. Pick a later one, or choose Post now.",
          );
      }
      if (!nets.length) {
        if (SH.mode !== "later")
          return fail(
            "Pick at least one network. Connect one above if none is listed.",
          );
        /* no network picked: keep the slot in the calendar as a reminder */
        ensurePosts();
        const r = {
          id: uid(),
          scriptId: sc.id,
          title: sc.title,
          date: SH.date,
          time: SH.time,
          status: "scheduled",
          feed: true,
          trial: false,
          caption: SH.caption,
        };
        S.posts.push(r);
        S.selPost = r.id;
        S.weekOffset = weekOf(r.date);
        save();
        shd.close();
        try {
          if (window.Notification && Notification.permission === "default")
            Notification.requestPermission();
        } catch (e) {
          /* notifications not available */
        }
        toast(
          `Saved for ${DAY_NAMES[parseDay(r.date).getDay()]} ${time12(r.time)} as a reminder`,
        );
        go(3);
        return;
      }
      if (!SH.caption.trim()) return fail("Write a caption first.");
      ensurePosts();
      const accounts = {};
      nets.forEach((n) => (accounts[n] = SH.acct[n]));
      const p = {
        id: uid(),
        scriptId: sc.id,
        title: sc.title,
        date: SH.mode === "now" ? ymd(new Date()) : SH.date,
        time: SH.mode === "now" ? "00:00" : SH.time || "08:00",
        status: "scheduled",
        feed: true,
        trial: false,
        platforms: nets,
        accounts,
        caption: SH.caption,
        results: {},
      };
      S.posts.push(p);
      S.selPost = p.id;
      S.weekOffset = weekOf(p.date);
      save();
      if (SH.mode === "later") {
        shd.close();
        toast(
          `Scheduled ${DAY_NAMES[parseDay(p.date).getDay()]} ${time12(p.time)} on ${nets.map(netName).join(", ")}`,
        );
        go(3);
        return;
      }
      SH.busy = true;
      SH.msg = "Sending the video to Composio… keep this tab open.";
      SH.bad = false;
      drawShare();
      await publishPost(p, false, (f, msg) => {
        const el = $("#shMsg");
        if (el) el.textContent = msg + " " + Math.round(f * 100) + "%";
      });
      SH.busy = false;
      const lines = nets.map((n) =>
        p.results[n]
          ? (p.results[n].ok ? "✓ " : "✕ ") +
            netName(n) +
            ": " +
            p.results[n].msg
          : "",
      );
      SH.msg =
        p.status === "posted"
          ? lines.join("  ·  ")
          : (p.error ? p.error + "  " : "") + lines.join("  ·  ");
      SH.bad = p.status !== "posted";
      if (p.status === "posted") {
        const n2 = new Date();
        p.time = `${String(n2.getHours()).padStart(2, "0")}:${String(n2.getMinutes()).padStart(2, "0")}`;
        save();
        confetti();
      }
      drawShare();
    };
  }
  const sdlg = $("#schedule");
  let schedFor = null;
  function openSchedule(scriptId, date) {
    return openShare(scriptId, date);
  }
  function openScheduleOld(scriptId, date) {
    const sc = S.scripts.find((x) => x.id === scriptId) || active();
    schedFor = sc.id;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    $("#schTitle").textContent = sc.title;
    $("#schDate").value = date || ymd(tomorrow);
    $("#schTime").value = "08:00";
    $("#schFeed").checked = true;
    $("#schTrial").checked = false;
    $("#schWarn").hidden = !!videoOf(sc);
    sdlg.showModal();
  }
  sdlg.addEventListener("close", () => {
    if (sdlg.returnValue !== "save" || !schedFor) return;
    const sc = S.scripts.find((x) => x.id === schedFor);
    if (!sc) return;
    ensurePosts();
    const p = {
      id: uid(),
      scriptId: sc.id,
      title: sc.title,
      date: $("#schDate").value,
      time: $("#schTime").value || "08:00",
      status: "scheduled",
      feed: $("#schFeed").checked,
      trial: $("#schTrial").checked,
    };
    S.posts.push(p);
    S.selPost = p.id;
    S.weekOffset = weekOf(p.date);
    save();
    toast(
      `Scheduled ${DAY_NAMES[parseDay(p.date).getDay()]} ${time12(p.time)}`,
    );
    go(3);
  });

  /* ---------- 05 Insights ---------- */
  function series(days, seed, end) {
    const r = rng(seed);
    let v = end * 0.08;
    const out = [];
    for (let i = 0; i < days; i++) {
      const t = i / (days - 1);
      v +=
        (end - v) * (0.05 + 0.04 * r()) +
        (t > 0.55 && t < 0.62 ? end * 0.02 : 0);
      out.push(v);
    }
    out[days - 1] = end;
    return out;
  }
  /* followers vs non-followers, day by day */
  let chartTab = "followers",
    splitBusy = "",
    splitErr = "";
  const CHART_TABS = [
    ["followers", "Follower growth"],
    ["views", "Views"],
    ["reach", "Reach"],
    ["interactions", "Interactions"],
  ];
  const PINK = "#ec4899",
    GREEN = "#34d399";
  function smoothPath(pts) {
    if (pts.length < 2) return "";
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1],
        [x1, y1] = pts[i],
        cx = (x0 + x1) / 2;
      d += ` C${cx.toFixed(1)} ${y0.toFixed(1)} ${cx.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    }
    return d;
  }
  function splitChartSvg(rows) {
    const W = 900,
      H = 240,
      max = Math.max(1, ...rows.flatMap((r) => [r.f, r.n])),
      top = Math.ceil(max * 1.12),
      X = (i) => (i / Math.max(1, rows.length - 1)) * W,
      Y = (v) => H - (v / top) * H;
    const fp = rows.map((r, i) => [X(i), Y(r.f)]),
      np = rows.map((r, i) => [X(i), Y(r.n)]);
    const area = (pts) => `${smoothPath(pts)} L${W} ${H} L0 ${H}Z`;
    const label = (r) =>
      new Date(r.date + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    const ticks = [0, Math.floor((rows.length - 1) / 2), rows.length - 1];
    return `<svg viewBox="0 0 ${W} ${H + 30}" class="areachart splitchart" role="img" aria-label="Followers and non-followers by day">
      <defs><linearGradient id="gsf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PINK}" stop-opacity=".3"/><stop offset="1" stop-color="${PINK}" stop-opacity="0"/></linearGradient>
      <linearGradient id="gsn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GREEN}" stop-opacity=".26"/><stop offset="1" stop-color="${GREEN}" stop-opacity="0"/></linearGradient></defs>
      ${[0, 1, 2, 3].map((i) => `<line x1="0" x2="${W}" y1="${H - (i * H) / 3}" y2="${H - (i * H) / 3}" class="grid"/><text x="0" y="${H - (i * H) / 3 - 5}" class="axis">${fmt((top * i) / 3)}</text>`).join("")}
      <path d="${area(np)}" fill="url(#gsn)"/><path d="${area(fp)}" fill="url(#gsf)"/>
      <path class="line draw" pathLength="1" d="${smoothPath(np)}" fill="none" stroke="${GREEN}" stroke-width="3.5" stroke-linecap="round"/>
      <path class="line draw" pathLength="1" d="${smoothPath(fp)}" fill="none" stroke="${PINK}" stroke-width="3.5" stroke-linecap="round"/>
      ${rows.map((r, i) => `<g class="pt"><circle cx="${X(i).toFixed(1)}" cy="${Y(r.n).toFixed(1)}" r="4" fill="${GREEN}"/><circle cx="${X(i).toFixed(1)}" cy="${Y(r.f).toFixed(1)}" r="4" fill="${PINK}"/><title>${label(r)}: ${r.f.toLocaleString()} from followers · ${r.n.toLocaleString()} from non-followers</title></g>`).join("")}
      ${ticks.map((i) => `<text x="${Math.min(W - 40, Math.max(0, X(i) - 20)).toFixed(0)}" y="${H + 22}" class="axis">${label(rows[i])}</text>`).join("")}
    </svg>`;
  }
  function splitPanel(M, range) {
    const tabs = `<div class="seg charttabs" id="chartTabs" role="tablist">${CHART_TABS.map(([k, l]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${k === chartTab}" class="${k === chartTab ? "on" : ""}">${l}</button>`).join("")}</div>`;
    const acc = M.live ? IG.get(M.id) : null,
      sp = acc && acc.data && acc.data.split && acc.data.split[chartTab];
    if (chartTab === "followers" || !M.live)
      return { tabs: M.live ? tabs : "", body: null };
    if (splitBusy === chartTab)
      return {
        tabs,
        body: `<p class="muted pad">Loading the day-by-day split… this asks Instagram once per day.</p>`,
      };
    if (splitErr)
      return { tabs, body: `<p class="muted pad">${esc(splitErr)}</p>` };
    if (!sp || sp.days !== range)
      return {
        tabs,
        body: `<p class="muted pad">Select the tab again to load the split.</p>`,
      };
    if (sp.noSplit) {
      const tot = sp.rows.reduce((s, r) => s + r.total, 0),
        lab = CHART_TABS.find((t) => t[0] === chartTab)[1];
      return {
        tabs,
        body: `<div class="legendrow"><span class="lg"><i style="background:${GREEN}"></i> All ${lab.toLowerCase()} <b>${tot.toLocaleString()}</b></span><span class="muted small">Instagram doesn't split ${lab.toLowerCase()} by followers, so this shows the total per day, last ${sp.days} days</span></div>${splitChartSvg(sp.rows)}`,
      };
    }
    const tf = sp.rows.reduce((s, r) => s + r.f, 0),
      tn = sp.rows.reduce((s, r) => s + r.n, 0),
      all = tf + tn || 1;
    const label = CHART_TABS.find((t) => t[0] === chartTab)[1];
    return {
      tabs,
      body: `<div class="legendrow"><span class="lg"><i style="background:${PINK}"></i> Followers <b>${tf.toLocaleString()}</b> <em>${Math.round((tf / all) * 100)}%</em></span><span class="lg"><i style="background:${GREEN}"></i> Non-followers <b>${tn.toLocaleString()}</b> <em>${Math.round((tn / all) * 100)}%</em></span><span class="muted small">${label} per day, last ${sp.days} days</span></div>${splitChartSvg(sp.rows)}`,
    };
  }
  function areaPath(vals, w, h, lo, hi, close) {
    const span = hi - lo || 1,
      pts = vals.map((v, i) => [
        (i / Math.max(1, vals.length - 1)) * w,
        h - ((v - lo) / span) * h,
      ]);
    const d =
      "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
    return close ? d + ` L${w} ${h} L0 ${h}Z` : d;
  }
  function postStats(p) {
    const r = rng(hash(p.title)),
      sc = S.scripts.find((x) => x.id === p.scriptId),
      vs = virality(
        sc || {
          blocks: [{ type: "hook", text: p.title }],
          style: { pace: "Balanced" },
        },
      ).score;
    const v = Math.round((8000 + r() * 40000) * (0.6 + vs / 160)),
      d1 = Math.round(v * (0.62 + r() * 0.1)),
      d3 = Math.round(v * (0.8 + r() * 0.08));
    return {
      views: v,
      likes: Math.round(v * (0.02 + r() * 0.02)),
      comments: Math.round(v * (0.004 + r() * 0.005)),
      shares: Math.round(v * (0.012 + r() * 0.01)),
      saves: Math.round(v * (0.03 + r() * 0.02)),
      d1,
      d3,
      watch: (15 + r() * 15).toFixed(1),
    };
  }
  function sampleModel(days) {
    const f = Math.round((15057 * days) / 30),
      ser = series(days, 42 + days, Math.max(f, 1200)),
      views = days === 7 ? 540000 : days === 90 ? 8100000 : 2900000,
      r = rng(7);
    const cells = Array.from({ length: 35 }, (_, i) =>
      i > 31 ? null : i < 26 ? [3, 2, 1][Math.floor(r() * 3)] : 0,
    );
    return {
      live: false,
      ranges: [7, 30, 90],
      handle: S.handle,
      series: ser,
      followers: Math.round(ser[ser.length - 1]),
      gain: Math.round((13752 * days) / 30),
      views,
      reach: Math.round(views * 0.336),
      newFollowers: Math.round((13358 * days) / 30),
      interactions: Math.round(views * 0.12),
      prev: null,
      audience: {
        followers: Math.round(views * 0.053),
        non: Math.round(views * 0.93),
      },
      heat: { cells, daysWith: 26, daysTotal: 31, streak: 3 },
      snapshots: [],
      reels: FEED.map((x, i) => ({
        id: x.id,
        title: x.title,
        caption: x.title,
        g: x.g,
        views: [475e3, 365e3, 312e3, 174e3, 150e3, 107e3][i],
        mult: [27, 21, 18, 9.9, 8.6, 6.1][i],
      })),
      carousels: [
        ["5 pricing page fixes", 38200, 2100, 1600],
        ["Founder tools I actually use", 27400, 1500, 980],
        ["How I got my first 100 users", 19100, 1200, 640],
      ].map(([title, reach, saves, shares], i) => ({
        id: "sc" + i,
        title,
        g: GRADS[i],
        reach,
        saves,
        shares,
        likes: Math.round(reach * 0.04),
      })),
    };
  }
  function liveModel(a) {
    const d = a.data,
      cells = d.heat.cells.map((n) => (n == null ? null : Math.min(3, n)));
    return {
      live: true,
      id: a.id,
      ranges: [7, 14, 30],
      handle: a.username,
      avatar: d.profile.avatar,
      series: d.series,
      followers: d.profile.followers,
      gain: d.newFollowers,
      views: d.views,
      reach: d.reach,
      newFollowers: d.newFollowers,
      interactions: d.interactions,
      prev: d.prev,
      audience: d.audience,
      heat: {
        cells,
        daysWith: d.heat.daysWith,
        daysTotal: d.heat.daysTotal,
        streak: d.heat.streak,
      },
      reels: d.reels,
      carousels: d.carousels,
      notes: d.notes,
      snapshots: d.snapshots,
    };
  }
  const deltaChip = (cur, prev) => {
    if (cur == null || prev == null || !prev) return "";
    const p = ((cur - prev) / prev) * 100;
    return `<span class="dchip ${p >= 0 ? "up" : "down"}">${p >= 0 ? "▲" : "▼"} ${Math.abs(p).toFixed(Math.abs(p) < 10 ? 1 : 0)}%</span>`;
  };
  const avatarHtml = (name, url) =>
    url
      ? `<img src="${esc(url)}" alt="" referrerpolicy="no-referrer" onerror="this.replaceWith(document.createTextNode('${esc((name[0] || "y").toUpperCase())}'))">`
      : esc((name[0] || "y").toUpperCase());
  function spark(vals, w = 180, h = 44) {
    if (!vals || vals.length < 2) return "";
    const lo = Math.min(...vals),
      hi = Math.max(...vals);
    return `<svg viewBox="0 0 ${w} ${h}" class="spark" preserveAspectRatio="none" aria-hidden="true"><path d="${areaPath(vals, w, h - 4, lo, hi)}" fill="none" stroke="url(#gl)" stroke-width="2.5" stroke-linecap="round" transform="translate(0 2)"/></svg>`;
  }
  let statsReel = null,
    kicking = false;
  function kickRefresh(list) {
    if (!list.length || kicking) return;
    kicking = true;
    (async () => {
      for (const a of list) {
        try {
          await IG.refresh(a.id, S.igRange);
        } catch (e) {
          /* shown on the card */
        }
      }
      kicking = false;
      renderRailCards();
      if (onStage("analytics")) viewAnalytics();
    })();
  }
  function whatsWorking(M) {
    const lift = M.live ? Tools.featureLift(M.reels) : [];
    const arms = S.learn.arms,
      n = Tools.totalResults(arms),
      dim = (key, opts) =>
        Tools.rank(arms[key], opts)
          .filter((x) => x.n > 0)
          .slice(0, 3);
    const learnedRows = n
      ? [
          [
            "Style",
            dim(
              "theme",
              THEMES.map((t) => t.name),
            ),
          ],
          ["Pace", dim("pace", Object.keys(PACES))],
          ["Captions", dim("caption", RV.FX_OPTIONS.caption)],
          [
            "Hooks",
            dim(
              "hook",
              Tools.HOOK_PATTERNS.map((p) => p.id),
            ).map((r) =>
              Object.assign({}, r, { option: patternLabel(r.option) }),
            ),
          ],
        ]
      : [];
    return `<div class="dual">
    <div class="panel"><h3>${svg("flame", 16)} What’s working in your hooks</h3>${
      lift.length
        ? lift
            .slice(0, 5)
            .map(
              (f) =>
                `<div class="bar"><span>${esc(f.label)}</span><div><i style="width:${clamp((f.lift / Math.max(...lift.map((x) => x.lift))) * 100, 6, 100)}%"></i></div><b class="${f.lift >= 1 ? "upc" : "downc"}">${f.lift.toFixed(1)}×</b></div>`,
            )
            .join("") +
          '<p class="muted small">How much more engagement reels with this trait earned than reels without it.</p>'
        : `<p class="muted">${M.live ? "Needs at least 4 reels with results to compare hook traits." : "Connect Instagram and Studio compares the hooks of your reels to see which traits win."}</p>`
    }</div>
    <div class="panel"><div class="ph"><h3>${svg("brain", 16)} What Studio has learned</h3>${n ? '<button type="button" class="linkbtn" id="resetLearn" style="margin:0">Reset</button>' : ""}</div>${
      n
        ? learnedRows
            .map(
              ([l, rows]) =>
                `<div class="lrow"><span>${l}</span><div>${rows.map((r) => `<span class="chip ${r.mean >= 0.55 ? "good" : ""}" title="${r.n} posts">${esc(r.option)} · ${Math.round(r.mean * 100)}</span>`).join("")}</div></div>`,
            )
            .join("") +
          `<p class="muted small">Learned from ${n} posted video${n > 1 ? "s" : ""}. Each number is that choice’s result score (0 to 100), nudged toward 50 until there is more data.</p>`
        : '<p class="muted">Nothing yet. Post a video, then link its live reel on the Calendar. Studio scores it by likes, comments, shares and saves per view, and favours the styles that score best.</p>'
    }</div>
  </div>`;
  }
  function viewAnalytics() {
    ensurePosts();
    const accts = IG.list(),
      connected = accts.length > 0;
    if (connected && S.insightsAcct !== "all" && !IG.get(S.insightsAcct))
      S.insightsAcct = IG.activeId();
    if (connected && accts.length === 1) S.insightsAcct = accts[0].id;
    const sel = connected ? S.insightsAcct : null,
      range = connected ? S.igRange : S.range;
    const targets = connected
      ? sel === "all"
        ? accts.map((a) => IG.get(a.id))
        : [IG.get(sel)]
      : [];
    kickRefresh(
      targets.filter(
        (a) =>
          a &&
          (a.status === "idle" ||
            (a.status === "ok" && a.data && a.data.days !== S.igRange)),
      ),
    );
    const loading = targets.some(
      (a) => a && (a.status === "idle" || a.status === "loading"),
    );
    const acctSel =
      connected && accts.length > 1
        ? `<select id="acctSel" aria-label="Account"><option value="all" ${sel === "all" ? "selected" : ""}>All accounts</option>${accts.map((a) => `<option value="${esc(a.id)}" ${a.id === sel ? "selected" : ""}>@${esc(a.username)}</option>`).join("")}</select>`
        : "";
    const stamp =
      targets.length && targets[0] && targets[0].fetchedAt
        ? " · updated " +
          new Date(
            Math.max(...targets.map((a) => a.fetchedAt || 0)),
          ).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
        : "";
    const head = (right) =>
      `<div class="toolbar">${connected ? `<span class="chip live"><i class="dot"></i> Live${stamp}</span>` : '<span class="chip">Sample data</span>'}${acctSel}<span class="spacer"></span>${right}</div>`;
    const bindCommon = () => {
      const as = $("#acctSel");
      if (as)
        as.onchange = (e) => {
          S.insightsAcct = e.target.value;
          if (e.target.value !== "all") IG.setActive(e.target.value);
          save();
          renderRailCards();
          viewAnalytics();
        };
      const rg = $("#range");
      if (rg)
        rg.onchange = (e) => {
          if (connected) S.igRange = +e.target.value;
          else S.range = +e.target.value;
          save();
          viewAnalytics();
        };
      const rf = $("#refresh");
      if (rf)
        rf.onclick = () => {
          targets.forEach((a) => {
            if (a) a.status = "idle";
          });
          viewAnalytics();
        };
      const cc = $("#connectCta");
      if (cc) cc.onclick = openIg;
    };
    if (loading) {
      $("#view").innerHTML =
        head("") +
        `<div class="kpis">${[0, 1, 2, 3].map(() => '<div class="kpi skel"></div>').join("")}</div><div class="an"><div class="panel skel tall"></div><div class="panel skel tall"></div></div>`;
      return;
    }
    const rangeSel = (rs) =>
      `<select id="range" aria-label="Date range">${rs.map((d) => `<option value="${d}" ${d === range ? "selected" : ""}>Last ${d} days</option>`).join("")}</select>`;
    const refreshBtn = `<button class="btn" id="refresh" type="button">${svg("refresh", 16)} Refresh</button>`;

    /* all accounts */
    if (connected && sel === "all") {
      const ok = targets.filter((a) => a && a.data),
        bad = targets.filter((a) => a && !a.data);
      const sum = (k) => ok.reduce((s, a) => s + (a.data[k] || 0), 0),
        sumPrev = (k) =>
          ok.every((a) => a.data.prev && a.data.prev[k] != null)
            ? ok.reduce((s, a) => s + a.data.prev[k], 0)
            : null;
      const followers = ok.reduce((s, a) => s + a.data.profile.followers, 0),
        maxViews = Math.max(1, ...ok.map((a) => a.data.views || 0));
      $("#view").innerHTML =
        head(refreshBtn + rangeSel([7, 14, 30])) +
        `
    <div class="kpis">${[
      ["users", "Followers (all)", followers, null],
      ["eye", "Views", sum("views"), sumPrev("views")],
      ["users", "Accounts reached", sum("reach"), sumPrev("reach")],
      ["heart", "Interactions", sum("interactions"), sumPrev("interactions")],
    ]
      .map(
        ([ic, l, v, pv], i) =>
          `<div class="kpi" style="--i:${i}"><div class="l">${svg(ic, 16)} ${l}</div><div class="v"><span data-count="${v}" data-kind="compact">0</span></div>${pv != null ? `<div class="vs">${deltaChip(v, pv)} <span>vs previous ${S.igRange} days</span></div>` : ""}</div>`,
      )
      .join("")}</div>
    <div class="acards">${ok
      .map((a, i) => {
        const d = a.data;
        return `<div class="acard" style="--i:${i}"><div class="ahead"><span class="av">${avatarHtml(a.username, d.profile.avatar)}</span><div><b>@${esc(a.username)}</b><small class="muted">${fmt(d.profile.followers)} followers</small></div><span class="spacer"></span><button class="btn sm" type="button" data-open="${esc(a.id)}">Open ${svg("arrow", 14)}</button></div>
      <div class="amets"><div><small>Views</small><b>${d.views == null ? "n/a" : fmt(d.views)}</b>${deltaChip(d.views, d.prev && d.prev.views)}</div><div><small>Reach</small><b>${d.reach == null ? "n/a" : fmt(d.reach)}</b>${deltaChip(d.reach, d.prev && d.prev.reach)}</div><div><small>Interactions</small><b>${d.interactions == null ? "n/a" : fmt(d.interactions)}</b>${deltaChip(d.interactions, d.prev && d.prev.interactions)}</div></div>
      ${spark(d.series)}<div class="vbar"><i style="width:${((d.views || 0) / maxViews) * 100}%"></i></div></div>`;
      })
      .join("")}
      ${bad.map((a) => `<div class="acard bad"><div class="ahead"><span class="av">${esc((a.username[0] || "?").toUpperCase())}</span><b>@${esc(a.username)}</b></div><p class="muted small">${esc(a.error || "No data")}</p><button class="btn sm" type="button" id="fixAcct">Manage accounts</button></div>`).join("")}</div>
    <svg width="0" height="0" aria-hidden="true"><defs><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset=".6" stop-color="#ec4899"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs></svg>`;
      bindCommon();
      $$("[data-open]").forEach(
        (b) =>
          (b.onclick = () => {
            S.insightsAcct = b.dataset.open;
            IG.setActive(b.dataset.open);
            save();
            renderRailCards();
            viewAnalytics();
          }),
      );
      const fa = $("#fixAcct");
      if (fa) fa.onclick = openIg;
      countUps();
      return;
    }

    /* one account (or sample data) */
    const A = targets[0];
    if (connected && (!A || !A.data)) {
      $("#view").innerHTML =
        head("") +
        `<div class="panel errbox"><h3>Couldn’t load @${esc(A ? A.username : "account")}</h3><p>${esc((A && A.error) || "No data yet.")}</p><div class="row"><button class="btn primary" id="retry" type="button">${svg("refresh", 16)} Try again</button><button class="btn" id="reconnect" type="button">Manage accounts</button></div></div>`;
      bindCommon();
      $("#retry").onclick = () => {
        if (A) A.status = "idle";
        viewAnalytics();
      };
      $("#reconnect").onclick = openIg;
      return;
    }
    const M = connected ? liveModel(A) : sampleModel(S.range);
    const val = (v, kind) =>
      v == null
        ? '<span class="na" title="Not available for this account">n/a</span>'
        : `<span data-count="${v}" data-kind="${kind || "compact"}">0</span>`;
    const W = 900,
      H = 240;
    let chart;
    if (M.series && M.series.length > 1) {
      const lo = Math.min(...M.series),
        hi = Math.max(...M.series),
        pad = (hi - lo) * 0.12 || 1,
        a = lo - pad,
        b = hi + pad;
      chart = `<svg viewBox="0 0 ${W} ${H + 16}" class="areachart" role="img" aria-label="Follower growth">
      ${[0, 1, 2, 3].map((i) => `<line x1="0" x2="${W}" y1="${H - (i * H) / 3}" y2="${H - (i * H) / 3}" class="grid"/><text x="0" y="${H - (i * H) / 3 - 5}" class="axis">${fmt(a + ((b - a) * i) / 3)}</text>`).join("")}
      <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a78bfa" stop-opacity=".38"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></linearGradient>
      <linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset=".6" stop-color="#ec4899"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs>
      <path class="area" d="${areaPath(M.series, W, H, a, b, true)}" fill="url(#ga)"/><path class="line draw" pathLength="1" d="${areaPath(M.series, W, H, a, b)}" fill="none" stroke="url(#gl)" stroke-width="3.5" stroke-linecap="round"/></svg>`;
    } else
      chart =
        '<p class="muted pad">Follower history needs an account with at least 100 followers.</p>';
    const snaps = M.snapshots || [],
      sinceChip =
        snaps.length > 1
          ? `<span class="chip" title="Saved by Studio each time you refresh">${snaps[snaps.length - 1].followers - snaps[0].followers >= 0 ? "+" : ""}${(snaps[snaps.length - 1].followers - snaps[0].followers).toLocaleString()} since ${snaps[0].date}</span>`
          : "";
    const aud = M.audience,
      pct = aud ? Math.round((aud.non / (aud.non + aud.followers)) * 100) : 0,
      C = 2 * Math.PI * 15.9;
    const heat = `<div class="heatwrap"><div class="heat">${["S", "M", "T", "W", "T", "F", "S"].map((d) => `<em>${d}</em>`).join("")}${M.heat.cells.map((n, i) => (n == null ? '<i class="off"></i>' : `<i class="l${n}" style="--i:${i}"></i>`)).join("")}</div>
    <div class="heatstats"><div><b>${M.heat.daysWith}<small>/${M.heat.daysTotal}</small></b><span>days with a post</span></div><div><b>${M.heat.streak}</b><span>day streak</span></div></div></div>`;
    const reelCards = M.reels
      .slice(0, 6)
      .map(
        (
          x,
          i,
        ) => `<div class="trw" style="--i:${i}"><${x.permalink ? `a href="${esc(x.permalink)}" target="_blank" rel="noopener"` : "div"} class="tr" style="--c1:${x.g ? x.g[0] : "#312e81"};--c2:${x.g ? x.g[1] : "#0b0b1a"}">
    ${x.thumb ? `<img src="${esc(x.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<span class="shade"></span>${x.mult ? `<span class="mult">${x.mult}×</span>` : ""}<span class="vchip">${svg("eye", 13)} ${fmt(x.views)} views</span><div class="cap2">${esc(x.title)}<span class="rstats">${fmt(x.likes)} likes · ${fmt(x.comments)} comments · ${fmt(x.saves)} saves</span></div></${x.permalink ? "a" : "div"}>
    <button class="btn sm" type="button" data-like="${i}">${svg("wand", 14)} Make one like this</button></div>`,
      )
      .join("");
    const carCards = M.carousels
      .slice(0, 6)
      .map(
        (
          x,
          i,
        ) => `<${x.permalink ? `a href="${esc(x.permalink)}" target="_blank" rel="noopener"` : "div"} class="cr" style="--c1:${x.g ? x.g[0] : "#312e81"};--c2:${x.g ? x.g[1] : "#0b0b1a"};--i:${i}">
    ${x.thumb ? `<img src="${esc(x.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<span class="shade"></span><div class="cap2">${esc(x.title)}<span class="cstats"><em>${fmt(x.reach || x.likes)} reach</em><em>${fmt(x.saves)} saves</em><em>${fmt(x.shares)} shares</em></span></div></${x.permalink ? "a" : "div"}>`,
      )
      .join("");
    let stats = "";
    if (M.live) {
      const sr = M.reels.find((r) => r.id === statsReel) || M.reels[0];
      if (sr) {
        const items = [
            ["eye", "Views", sr.views],
            ["heart", "Likes", sr.likes],
            ["sparkles", "Comments", sr.comments],
            ["arrow", "Shares", sr.shares],
            ["download", "Saves", sr.saves],
            ["users", "Reach", sr.reach],
          ],
          mx = Math.max(1, sr.likes, sr.comments, sr.shares, sr.saves);
        stats = `<div class="toolbar"><select id="statsSel" aria-label="Reel">${M.reels.map((r) => `<option value="${esc(r.id)}" ${r.id === sr.id ? "selected" : ""}>${esc(r.title)}</option>`).join("")}</select><span class="spacer"></span><span class="muted">Posted ${new Date(sr.ts).toLocaleDateString("en-US", { month: "short", day: "numeric" })}${sr.avgWatch ? ` · avg. watch ${sr.avgWatch.toFixed(1)} s` : ""}</span></div>
      <div class="kpis six">${items.map(([ic, l, v], i) => `<div class="kpi" style="--i:${i}"><div class="l">${svg(ic, 15)} ${l}</div><div class="v"><span data-count="${v}" data-kind="int">0</span></div></div>`).join("")}</div>
      <div class="panel bars"><h3>Engagement mix</h3>${[
        ["Likes", sr.likes],
        ["Comments", sr.comments],
        ["Shares", sr.shares],
        ["Saves", sr.saves],
      ]
        .map(
          ([l, v]) =>
            `<div class="bar"><span>${l}</span><div><i style="width:${(v / mx) * 100}%"></i></div><b>${v.toLocaleString()}</b></div>`,
        )
        .join("")}</div>`;
      } else
        stats =
          '<div class="panel muted">No reels found in your recent posts.</div>';
    } else {
      const posted = S.posts.filter((p) => p.status === "posted"),
        sp =
          posted.find((p) => p.id === S.statsPost) || posted[posted.length - 1],
        st = sp && postStats(sp);
      stats = st
        ? `<div class="toolbar"><select id="statsPost" aria-label="Video">${posted.map((p) => `<option value="${p.id}" ${p.id === sp.id ? "selected" : ""}>${esc(p.title)}</option>`).join("")}</select><span class="spacer"></span><span class="muted">Posted ${parseDay(sp.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · sample numbers</span></div>
      <div class="kpis five">${[
        ["eye", "Views", st.views],
        ["heart", "Likes", st.likes],
        ["sparkles", "Comments", st.comments],
        ["arrow", "Shares", st.shares],
        ["download", "Saves", st.saves],
      ]
        .map(
          ([ic, l, v], i) =>
            `<div class="kpi" style="--i:${i}"><div class="l">${svg(ic, 15)} ${l}</div><div class="v"><span data-count="${v}" data-kind="int">0</span></div></div>`,
        )
        .join("")}</div>
      <div class="panel"><div class="ph"><h3>Views since posting</h3><span class="muted">Avg. watch ${st.watch} s</span></div>
        <svg viewBox="0 0 900 170" class="areachart" role="img" aria-label="Views since posting"><defs><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22d3ee" stop-opacity=".3"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></linearGradient></defs>
        <path d="M0 160 C80 80 140 40 260 32 S700 24 900 10 V170 H0Z" fill="url(#g2)"/><path class="line draw" pathLength="1" d="M0 160 C80 80 140 40 260 32 S700 24 900 10" fill="none" stroke="#22d3ee" stroke-width="3.5" stroke-linecap="round"/></svg>
        <div class="axisrow"><span>Posted</span><span>Day 1 · ${st.d1.toLocaleString()}</span><span>Day 3 · ${st.d3.toLocaleString()}</span><span>Day 7 · ${st.views.toLocaleString()}</span></div></div>`
        : '<div class="panel muted">Mark a post as posted on the Calendar to see its stats here.</div>';
    }
    const kp = [
      ["eye", "Views", M.views, "compact", M.prev && M.prev.views],
      ["users", "Accounts reached", M.reach, "compact", M.prev && M.prev.reach],
      ["userplus", "New followers", M.newFollowers, "plus", null],
      [
        "heart",
        "Interactions",
        M.interactions,
        "compact",
        M.prev && M.prev.interactions,
      ],
    ];
    $("#view").innerHTML =
      head(
        (M.live
          ? refreshBtn
          : `<button class="btn primary" id="connectCta" type="button">${svg("camera", 16)} Connect Instagram for real numbers</button>`) +
          rangeSel(M.ranges),
      ) +
      `
  ${M.notes && M.notes.length ? `<details class="notes"><summary>${M.notes.length} metric${M.notes.length > 1 ? "s" : ""} unavailable</summary><ul>${M.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></details>` : ""}
  <div class="kpis">${kp.map(([ic, l, v, k, pv], i) => `<div class="kpi" style="--i:${i}"><div class="l">${svg(ic, 16)} ${l}</div><div class="v">${val(v, k)}</div>${M.live && pv != null ? `<div class="vs">${deltaChip(v, pv)} <span>vs previous ${S.igRange} days</span></div>` : ""}</div>`).join("")}</div>
  <div class="an">
    <div class="panel">${(() => {
      const sp = splitPanel(M, range);
      return `<div class="ph chartph"><h3>${sp.body ? "Followers vs non-followers" : "Followers"}</h3>${sp.tabs}</div>${sp.body ? sp.body : `<div class="bigrow"><span class="big" data-count="${M.followers}" data-kind="int">0</span>${M.gain != null ? `<span class="delta ${M.gain < 0 ? "neg" : ""}">${M.gain >= 0 ? "+" : ""}${Math.round(M.gain).toLocaleString()}</span>` : ""}${sinceChip}</div>${chart}`}`;
    })()}</div>
    <div class="stack">
      <div class="panel"><h3>Who’s watching</h3>${
        aud
          ? `<div class="donutwrap"><svg width="132" height="132" viewBox="0 0 42 42" role="img" aria-label="${pct}% non-followers"><circle cx="21" cy="21" r="15.9" class="d-bg"/><circle cx="21" cy="21" r="15.9" class="d-fg" stroke-dasharray="${(C * pct) / 100} ${C}" transform="rotate(-90 21 21)"/><text x="21" y="23.5" text-anchor="middle" class="d-n">${pct}%</text></svg>
        <div class="legend"><div><span><i class="a"></i>Non-followers</span><b>${fmt(aud.non)}</b></div><div><span><i class="b"></i>Followers</span><b>${fmt(aud.followers)}</b></div></div></div>`
          : '<p class="muted">Audience split is not available for this account yet.</p>'
      }</div>
      <div class="panel"><h3>Posting</h3>${heat}</div>
    </div></div>
  <h3 class="sect">${M.live ? "Top reels (last 30 days)" : "Top reels"}</h3>
  ${M.reels.length ? `<div class="top-reels">${reelCards}</div>` : '<div class="panel muted">No reels found in your recent posts.</div>'}
  ${whatsWorking(M)}
  <h3 class="sect">Carousels</h3>
  ${M.carousels.length ? `<div class="carousels">${carCards}</div>` : '<div class="panel muted">No carousels in your recent posts.</div>'}
  <h3 class="sect">${M.live ? "Reel breakdown" : "Latest video"}</h3>${stats}`;
    bindCommon();
    $$("#chartTabs [data-tab]").forEach(
      (b) =>
        (b.onclick = async () => {
          chartTab = b.dataset.tab;
          splitErr = "";
          if (chartTab !== "followers" && M.live) {
            const acc = IG.get(M.id),
              have = acc.data.split && acc.data.split[chartTab];
            if (!have || have.days !== range) {
              splitBusy = chartTab;
              viewAnalytics();
              try {
                await IG.split(M.id, chartTab, range);
              } catch (e) {
                splitErr = e.message;
              }
              splitBusy = "";
            }
          }
          viewAnalytics();
        }),
    );
    $$("[data-like]").forEach(
      (b) => (b.onclick = () => openGen(M.reels[+b.dataset.like], M.live)),
    );
    const rl = $("#resetLearn");
    if (rl)
      rl.onclick = () => {
        if (confirm("Forget everything Studio has learned?")) {
          S.learn = { arms: {}, log: [] };
          S.posts.forEach((p) => {
            delete p.learned;
            delete p.reward;
          });
          save();
          viewAnalytics();
        }
      };
    const ss = $("#statsSel");
    if (ss)
      ss.onchange = (e) => {
        statsReel = e.target.value;
        viewAnalytics();
      };
    const sp2 = $("#statsPost");
    if (sp2)
      sp2.onchange = (e) => {
        S.statsPost = e.target.value;
        save();
        viewAnalytics();
      };
    countUps();
  }

  /* ---------- make one like this ---------- */
  const gend = $("#genDialog");
  let genRef = null;
  function genMsg(m, kind) {
    const n = $("#genMsg");
    n.textContent = m;
    n.className = "note " + (kind || "");
  }
  function openGen(reel, live) {
    if (!reel) return;
    genRef = reel;
    const caption = reel.caption || reel.title,
      f = Tools.hookFeatures(Tools.firstLine(caption)),
      why = Tools.FEATURES.filter(([k]) => f[k]).map(([, l]) => l);
    if (live) {
      const med = Tools.median(liveReels().map(Tools.engagement)),
        e = Tools.engagement(reel);
      if (med && e) why.push(`${(e / med).toFixed(1)}× your median engagement`);
    }
    $("#genRef").innerHTML =
      `${reel.thumb ? `<img src="${esc(reel.thumb)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : `<div class="noimg" style="background:linear-gradient(160deg,${reel.g ? reel.g[0] : "#312e81"},${reel.g ? reel.g[1] : "#0b0b1a"})">${svg("film2", 26)}</div>`}<div class="refmeta"><b>${esc(reel.title)}</b><span class="muted small">${fmt(reel.views)} views${live ? "" : " · sample reel"}</span></div>`;
    $("#genWhy").innerHTML = why.length
      ? why.map((w) => `<span class="chip blue">${esc(w)}</span>`).join("")
      : '<span class="muted small">Claude will study its structure.</span>';
    $("#genTopic").value = "";
    genMsg(
      AI.configured()
        ? ""
        : "Connect Claude to generate. Or copy its structure and rewrite it yourself.",
    );
    $("#genGo").innerHTML = AI.configured()
      ? `${svg("sparkles", 16)} Generate with Claude`
      : `${svg("key", 16)} Connect Claude`;
    gend.showModal();
  }
  function startFromParts(parts, source, ref) {
    const sc = scriptFrom(
      Tools.blocksFrom(parts, { addCta: true }),
      parts.title || shortTitle(parts.hook),
      source,
    );
    sc.ref = ref || "";
    const learned = applyLearned(sc);
    fitFormat(sc);
    addScript(sc);
    gend.close();
    toast(
      learned
        ? "Script created in the style Studio learned works best"
        : "Script created",
    );
    go(1);
  }
  $("#genGo").onclick = async (e) => {
    if (!AI.configured()) {
      gend.close();
      openApi();
      return;
    }
    const btn = e.currentTarget;
    busy(btn, true, "Claude is writing…");
    genMsg("");
    try {
      const r = await AI.fromReference({
        reference: genRef,
        topic: $("#genTopic").value.trim(),
        niche: S.niche,
        humour: S.format === "humour",
      });
      startFromParts(r, "Like " + shortTitle(genRef.title), genRef.permalink);
    } catch (err) {
      genMsg(err.message, "bad");
    } finally {
      busy(btn, false);
    }
  };
  $("#genCopy").onclick = () => {
    const parts = Tools.splitScript(genRef.caption || genRef.title);
    if (!parts) {
      genMsg("There is no caption to copy.", "bad");
      return;
    }
    startFromParts(
      parts,
      "Structure of " + shortTitle(genRef.title),
      genRef.permalink,
    );
  };

  /* ---------- 06 Remix ---------- */
  function slidesFor(sc) {
    const lines = sc.blocks
      .filter((b) => b.text.trim())
      .map((b) => b.text.trim());
    /* a video with captions: the slides follow what is said, a few sentences to a slide */
    if (sc.captions && sc.captions.length && lines.length >= 3) {
      const text = lines.join(" "),
        sent = (text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text])
          .map((x) => x.trim())
          .filter(Boolean),
        total = words(text).length,
        slides = Math.min(8, Math.max(3, Math.ceil(total / 18))),
        per = Math.max(10, Math.min(30, Math.ceil(total / slides)));
      const groups = [];
      let cur = [];
      sent.forEach((x) => {
        const n = words(cur.join(" ")).length;
        if (
          cur.length &&
          n + words(x).length > per * 1.35 &&
          groups.length < slides - 1
        ) {
          groups.push(cur.join(" "));
          cur = [];
        }
        cur.push(x);
      });
      if (cur.length) groups.push(cur.join(" "));
      const first = words(groups[0]);
      return [
        {
          cover: true,
          text:
            sc.title &&
            sc.title !== "My video" &&
            !/^(video|img|mov)[-_ ]?\d/i.test(sc.title)
              ? sc.title
              : first.slice(0, 12).join(" "),
        },
        ...groups.map((g, i) => ({ n: i + 1, text: g })),
      ];
    }
    const body = sc.blocks
      .filter((b) => b.type === "body" && b.text.trim())
      .slice(0, 6);
    return [
      { cover: true, text: sc.title },
      ...body.map((b, i) => ({ n: i + 1, text: b.text })),
    ];
  }
  function hooksFor(sc) {
    const t = sc.title.replace(/[.!?]+$/, ""),
      hook = (sc.blocks.find((b) => b.type === "hook") || {}).text || t;
    const num = ((hook.match(/\$?\d[\d,.]*[k%]?/i) || [])[0] || "").replace(
      /[,.]+$/,
      "",
    );
    return [
      `${t}. Here's what to do instead.`,
      num
        ? `${num}: the number nobody in your niche talks about.`
        : "Nobody in your niche talks about this.",
      `I tried "${t.toLowerCase()}" so you don't have to.`,
      `The mistake behind "${t.toLowerCase()}" (and the fix).`,
    ];
  }
  function drawSlide(slide, sc, total) {
    const th = themeByName(sc.style.theme) || THEMES[0],
      c = document.createElement("canvas");
    c.width = 1080;
    c.height = 1350;
    const x = c.getContext("2d"),
      cover = slide.cover;
    x.fillStyle = cover ? "#14141c" : th.bg;
    x.fillRect(0, 0, 1080, 1350);
    const g = x.createRadialGradient(900, 150, 0, 900, 150, 700);
    g.addColorStop(0, th.ac + "55");
    g.addColorStop(1, th.ac + "00");
    x.fillStyle = g;
    x.fillRect(0, 0, 1080, 1350);
    const ink = cover ? "#ffffff" : th.fg;
    x.fillStyle = cover ? "#9a9ab2" : th.ac;
    x.font = cover
      ? "500 34px ui-monospace,Menlo,monospace"
      : "800 140px Inter,system-ui,sans-serif";
    x.fillText(cover ? "SWIPE →" : String(slide.n), 90, cover ? 140 : 230);
    x.fillStyle = ink;
    const size = cover ? 96 : 72;
    x.font = `800 ${size}px Inter,system-ui,sans-serif`;
    const lines = [];
    let line = "";
    for (const w of words(slide.text)) {
      const tst = line ? line + " " + w : w;
      if (x.measureText(tst).width > 900 && line) {
        lines.push(line);
        line = w;
      } else line = tst;
    }
    if (line) lines.push(line);
    const lh = size * 1.15;
    let y = 1350 - 150 - (lines.length - 1) * lh;
    lines.forEach((l) => {
      x.fillText(l, 90, y);
      y += lh;
    });
    x.fillStyle = ink;
    x.globalAlpha = 0.6;
    x.font = "500 30px Inter,system-ui,sans-serif";
    x.fillText(`@${handle()}`, 90, 1290);
    x.textAlign = "right";
    x.fillText(`${(slide.n || 0) + 1}/${total}`, 990, 1290);
    return c;
  }
  function viewCarousels() {
    ensurePosts();
    const withScript = S.posts.filter(
      (p) =>
        p.status === "posted" && S.scripts.some((x) => x.id === p.scriptId),
    );
    const winner = withScript
      .map((p) => ({ p, s: postStats(p) }))
      .sort((a, b) => b.s.views - a.s.views)[0];
    const sc = winner
        ? S.scripts.find((x) => x.id === winner.p.scriptId)
        : active(),
      slides = slidesFor(sc),
      hooks = hooksFor(sc),
      th = themeByName(sc.style.theme);
    const short = (t) => {
      const w = words(t);
      return w.length > 9 ? w.slice(0, 9).join(" ") + "…" : t;
    };
    $("#view").innerHTML = `
  <div class="toolbar"><span class="chip hot">${svg("flame", 14)} ${winner ? "Winner" : "Active script"}</span><h2>${esc(sc.title)}</h2><span class="spacer"></span>${winner ? `<span class="chip">${svg("eye", 14)} ${winner.s.views.toLocaleString()}</span>` : '<span class="muted">Mark a video as posted to pick a winner automatically</span>'}</div>
  <div class="remix">
    <div class="stage-phone sm"><div class="phone"><canvas id="pv" width="720" height="1280"></canvas><span class="phone-badge">THE VIDEO</span></div></div>
    <div class="remix-col">
      <section class="panel" style="--ac:${th.ac}">
        <div class="ph"><h3>Carousel <small class="muted">${slides.length} slides</small></h3><div class="row"><span class="chip good">${svg("check", 13)} Ready</span><button class="btn primary" id="dl" type="button">${svg("download", 16)} Download PNGs</button></div></div>
        <div class="slides">${slides.map((s, i) => (s.cover ? `<div class="slide cover" style="--i:${i}"><span class="sw">SWIPE →</span>${esc(s.text)}</div>` : `<div class="slide" style="--i:${i};--bg:${th.bg};--fg:${th.fg}"><span class="num">${s.n}</span>${esc(short(s.text))}</div>`)).join("")}</div>
      </section>
      <section class="panel hooks"><h3>New hooks <small class="muted">from the ${winner ? "winner" : "script"}</small></h3>
        ${hooks.map((h, i) => `<div style="--i:${i}"><span>${svg("sparkles", 16)} ${esc(h)}</span><button class="btn sm" type="button" data-h="${i}">New video from this</button></div>`).join("")}</section>
      <div><button class="btn primary" id="again" type="button">Start the next video ${svg("arrow", 16)}</button></div>
    </div>
  </div>`;
    previews.push(RV.preview($("#pv"), planFor(sc)));
    $("#dl").onclick = async () => {
      for (const [i, s] of slides.entries()) {
        const a = document.createElement("a");
        a.href = drawSlide(s, sc, slides.length).toDataURL("image/png");
        a.download = `${slug(sc.title)}-${i + 1}.png`;
        a.click();
        await sleep(250);
      }
      toast(`Downloaded ${slides.length} slides`);
    };
    $$("[data-h]").forEach(
      (b) =>
        (b.onclick = () => {
          const n = JSON.parse(JSON.stringify(sc));
          Object.assign(n, { id: uid(), source: "Remix" });
          normalizeScript(n);
          n.blocks[n.blocks.findIndex((x) => x.type === "hook")].text =
            hooks[+b.dataset.h];
          n.title = hooks[+b.dataset.h].replace(/[.:].*$/, "");
          addScript(n);
          toast("New script created from the hook");
          go(1);
        }),
    );
    $("#again").onclick = () => go(0);
  }

  /* ---------- Compete: you next to your competitors, and your Meta ad results (logic in rivals.js) ---------- */
  const C = () => S.compete;
  let competeBusy = "";
  /* your connected Instagram accounts, once each, the one picked on the left first */
  const ownHandles = () => {
    const a = IG.active(),
      l = Rivals.uniq(
        [a && a.username].concat(IG.list().map((x) => x.username)),
      );
    return l.length
      ? l
      : S.handle && S.handle !== "yourbrand"
        ? Rivals.uniq([S.handle])
        : [];
  };
  function competeList() {
    const c = C();
    if (!Array.isArray(c.list)) {
      c.list = Rivals.starterList(ownHandles());
      save();
      return c.list;
    }
    /* drop repeated rows (one Instagram connected twice gave the same row more than once) and add newly connected accounts */
    const seen = new Set();
    let changed = false;
    c.list = c.list.filter((x) => {
      if (seen.has(x.id)) return (changed = true) && false;
      seen.add(x.id);
      return true;
    });
    const mine = new Set(
      c.list.filter((x) => x.own).map((x) => Rivals.handleOf(x.ig)),
    );
    const add = Rivals.starterList(ownHandles().filter((h) => !mine.has(h)))
      .filter((x) => x.own && !seen.has(x.id))
      .map((x) => Object.assign(x, { why: "Your account" }));
    /* lists saved before websites were added get the suggested competitors' websites */
    Rivals.STARTERS.forEach((st) => {
      const x = c.list.find((y) => y.id === Rivals.slug(st.name));
      if (x && st.site && x.site === undefined) {
        x.site = st.site;
        changed = true;
      }
    });
    if (add.length) {
      const at = c.list.filter((x) => x.own).length;
      c.list.splice(at, 0, ...add);
      changed = true;
    }
    if (changed) save();
    return c.list;
  }
  /* the row the cards at the top are about: the Instagram account picked on the left, else your first own row */
  const meRow = (table) => {
    const a = IG.active(),
      h = a && Rivals.handleOf(a.username);
    return (
      (h && table.find((r) => r.own && Rivals.handleOf(r.ig) === h)) ||
      table.find((r) => r.own)
    );
  };
  const inr = (usd) => "₹" + Math.max(1, Math.round(usd * 90));
  const usCents = (usd) => {
    const c = Math.max(1, Math.round(usd * 100));
    return c + " US cent" + (c > 1 ? "s" : "");
  };
  const pct = (v) =>
    v == null
      ? "n/a"
      : (v >= 10 ? v.toFixed(0) : v.toFixed(v >= 1 ? 1 : 2)) + "%";
  const igLink = (h) =>
    h
      ? `<a href="https://www.instagram.com/${encodeURIComponent(h)}/" target="_blank" rel="noopener">@${esc(h)}</a>`
      : '<span class="muted">no Instagram</span>';
  const signedChange = (v, kind) => {
    if (v == null || v === 0) return "";
    const s =
      kind === "pct"
        ? Math.abs(v).toFixed(1) + " pts"
        : Math.abs(v) >= 1000
          ? fmt(Math.abs(v))
          : Math.round(Math.abs(v)).toLocaleString();
    return `<small class="wk ${v > 0 ? "up" : "down"}">${v > 0 ? "▲" : "▼"} ${s}</small>`;
  };

  function viewCompete() {
    const c = C();
    const tabs = `<div class="seg" role="tablist" aria-label="Compete views"><button type="button" role="tab" data-ctab="rivals" class="${c.tab === "rivals" ? "on" : ""}" aria-selected="${c.tab === "rivals"}">Competitors</button><button type="button" role="tab" data-ctab="results" class="${c.tab === "results" ? "on" : ""}" aria-selected="${c.tab === "results"}">Your ad results</button></div>`;
    if (c.tab === "results") viewResults(tabs);
    else viewRivals(tabs);
    $$("[data-ctab]").forEach(
      (b) =>
        (b.onclick = () => {
          c.tab = b.dataset.ctab;
          save();
          viewCompete();
        }),
    );
  }

  function viewRivals(tabs) {
    const c = C(),
      list = competeList(),
      last = c.last,
      rows = last ? last.rows : [];
    const byId = new Map(rows.map((r) => [r.id, r]));
    /* rows for everyone on the list, with numbers where the last refresh had them and typed-in site visits */
    const table = list.map((x) =>
      Object.assign(
        {
          id: x.id,
          name: x.name,
          ig: x.ig,
          own: !!x.own,
          followers: null,
          perWeek: null,
          engagement: null,
          views: null,
          ads: null,
        },
        byId.get(x.id) || {},
        {
          name: x.name,
          ig: x.ig,
          own: !!x.own,
          why: x.why || "",
        },
      ),
    );
    const prev = Rivals.lastWeek(c.history, last ? last.at : Date.now());
    const prevOf = (id, k) =>
      prev && prev.rows[id] && prev.rows[id][k] != null
        ? prev.rows[id][k]
        : null;
    const ranked = Rivals.rank(table, c.sort);
    const me = meRow(table);
    const stand = me ? Rivals.standing(table, me.id) : null;
    const est = Rivals.estimate(list),
      spent = last && last.lookups ? last.lookups : 0;
    const stamp = last
      ? `<span class="chip live"><i class="dot"></i> Week ${Rivals.weekKey(last.at).split("-W")[1]} · updated ${new Date(last.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>`
      : '<span class="chip">Not refreshed yet</span>';
    const refreshBtn = `<button class="btn primary" id="rvRefresh" type="button" ${competeBusy ? "disabled" : ""}>${competeBusy === "rivals" ? '<span class="spin"></span> Reading…' : `${svg("refresh", 16)} Refresh`}</button>`;
    const head = `<div class="toolbar">${tabs}${stamp}<span class="spacer"></span><span class="muted small cost" title="${esc(`Each refresh looks up every account's profile, latest posts, active ads and site visits: about ${est.lookups} lookups at about $0.001 (₹0.09) each, paid from your Composio wallet. Nothing is charged until you press Refresh.${spent ? ` The last refresh made ${spent} lookups.` : ""}`)}">Each refresh costs about ${inr(est.usd)} (${usCents(est.usd)})</span>${refreshBtn}</div>`;
    const place = (k) =>
      stand && stand[k] && stand[k].place
        ? `<span class="rank">#${stand[k].place}<small> of ${stand[k].of}</small></span>`
        : '<span class="rank na">–</span>';
    const kpis = me
      ? `<div class="kpis cmp">${[
          [
            "users",
            "Followers",
            "followers",
            me.followers != null ? fmt(me.followers) : "n/a",
          ],
          ["heart", "Engagement", "engagement", pct(me.engagement)],
          [
            "pen",
            "Posts a week",
            "perWeek",
            me.perWeek != null ? String(me.perWeek) : "n/a",
          ],
          [
            "flame",
            "Active ads",
            "ads",
            me.ads != null ? String(me.ads) : "n/a",
          ],
        ]
          .map(
            ([ic, l, k, v], i) =>
              `<div class="kpi" style="--i:${i}"><div class="l">${svg(ic, 16)} ${l} · ${esc(me.ig ? "@" + me.ig : me.name)}</div><div class="v">${place(k)}</div><div class="vs"><span>${esc(v)}</span></div></div>`,
          )
          .join("")}</div>`
      : `<div class="panel cnote"><p class="muted">Connect your Instagram (left), or add your own account below with “This is me” ticked, to see where you rank.</p></div>`;
    const maxOf = (k) => Math.max(1, ...table.map((r) => r[k] || 0));
    const bar = (r, k) =>
      r[k] == null
        ? ""
        : `<i class="cbar" style="width:${Math.max(2, (r[k] / maxOf(k)) * 100)}%"></i>`;
    const th = (k, l) =>
      `<th><button type="button" data-sort="${k}" class="${c.sort === k ? "on" : ""}" title="Rank by ${l.toLowerCase()}">${l}${c.sort === k ? " ▾" : ""}</button></th>`;
    const cell = (r, k, text, ch) =>
      `<td class="num ${c.sort === k ? "sorted" : ""}"><span>${text}</span>${ch || ""}${c.sort === k ? bar(r, k) : ""}</td>`;
    const siteBtn = (r, text) =>
      `<button type="button" class="linkish" data-site="${esc(r.id)}" title="Change the website for ${esc(r.name)}">${esc(text)}</button>`;
    const visitsCell = (r) => {
      const site = r.site || "";
      if (r.visits != null)
        return cell(
          r,
          "visits",
          fmt(r.visits),
          signedChange(Rivals.change(r.visits, r.visitsPrev)) +
            `<small>${siteBtn(r, site)}</small>`,
        );
      if (site && last && r.tracked === false)
        return `<td class="num visits"><span class="muted" title="Similarweb has no estimate for ${esc(site)}, usually because it gets too few visits">not tracked</span><br><small>${siteBtn(r, site)}</small></td>`;
      if (site)
        return `<td class="num visits"><span class="muted">n/a</span><br><small>${siteBtn(r, site)}</small></td>`;
      return `<td class="num visits">${siteBtn(r, "add website")}</td>`;
    };
    const body = ranked
      .map((r) => {
        const adsText = r.ads == null ? "n/a" : r.ads + (r.adsMore ? "+" : "");
        return `<tr class="${r.own ? "me" : ""}">
        <td class="pl">${r.place || "–"}</td>
        <td class="who"><b>${esc(r.name)}</b>${r.own ? ' <span class="chip blue tiny">You</span>' : ""}<br><small>${igLink(r.ig)}</small>${r.error ? `<br><small class="err" title="${esc(r.error)}">${esc(r.error.slice(0, 60))}</small>` : ""}</td>
        ${cell(r, "followers", r.followers == null ? "n/a" : fmt(r.followers), signedChange(Rivals.change(r.followers, prevOf(r.id, "followers"))))}
        ${cell(r, "perWeek", r.perWeek == null ? "n/a" : (r.estimate ? "~" : "") + r.perWeek, signedChange(Rivals.change(r.perWeek, prevOf(r.id, "perWeek"))))}
        ${cell(r, "engagement", pct(r.engagement), signedChange(Rivals.change(r.engagement, prevOf(r.id, "engagement")), "pct"))}
        ${cell(r, "views", r.views == null ? "n/a" : fmt(r.views), "")}
        ${cell(r, "ads", adsText, signedChange(Rivals.change(r.ads, prevOf(r.id, "ads"))))}
        ${visitsCell(r)}
        <td class="act"><button class="btn sm ghost" type="button" data-drop="${esc(r.id)}" title="Remove ${esc(r.name)}" aria-label="Remove ${esc(r.name)}">${svg("x", 14)}</button></td></tr>`;
      })
      .join("");
    const empty = !last
      ? `<p class="muted small pad">Press Refresh to read everyone’s public numbers. Each refresh is saved as that week’s snapshot, so next week shows the change.</p>`
      : "";
    $("#view").innerHTML =
      head +
      kpis +
      `<div class="panel cmpt"><div class="ph"><h3>Ranked by ${esc((Rivals.METRICS.find((m) => m.key === c.sort) || {}).label || "")}</h3><span class="muted small">${prev ? "▲▼ change since week " + Rivals.weekKey(prev.at).split("-W")[1] : "Changes show from your second week"}</span></div>${empty}
      <div class="tscroll"><table class="ctable"><thead><tr><th>#</th><th>Account</th>${th("followers", "Followers")}${th("perWeek", "Posts / wk")}${th("engagement", "Engagement")}${th("views", "Avg views")}${th("ads", "Active ads")}${th("visits", "Site visits / mo")}<th></th></tr></thead><tbody>${body}</tbody></table></div></div>
      <div class="an cmpgrid"><div class="panel"><div class="ph"><h3>Add a competitor</h3></div>
      <form id="rvAdd" class="rvadd"><input name="name" placeholder="Name" aria-label="Name" required><input name="ig" placeholder="Instagram @handle or link" aria-label="Instagram"><input name="page" placeholder="Facebook Page id or Ad Library link" aria-label="Facebook Page id"><label class="small"><input type="checkbox" name="own"> This is me</label><button class="btn" type="submit">${svg("plus", 16)} Add</button></form>
      <p class="muted small">The Page id is the number in a Meta Ad Library link (view_all_page_id=…). It lets Studio count their active ads in India.</p></div>
      <div class="panel"><div class="ph"><h3>Where the numbers come from</h3></div><ul class="srcs small muted">
      <li><b>Followers, posts a week, engagement, views:</b> their public Instagram profile and latest 12 posts, through Composio (ScrapeCreators). Engagement is average likes plus comments per post over followers. Posts under a day old are left out of it; “~” means the week was worked out from fewer days.</li>
      <li><b>Active ads:</b> Meta’s public Ad Library for India, by Facebook Page. Studio reads up to ${Rivals.AD_PAGES} pages of ads; “+” means they have more than that.</li>
      <li><b>Site visits / mo:</b> Similarweb’s estimate of monthly visits to their website, with the change from the month before. The website comes from the list, or from the link in their Instagram bio. “Not tracked” means Similarweb has no estimate, usually because the site is small.</li>
      <li><b>Cost:</b> each lookup is about $0.001 (₹0.09) from your Composio wallet, only when you press Refresh.</li></ul>
      <button class="btn sm" type="button" id="rvReset">Start the list again</button></div></div>`;
    $$("[data-sort]").forEach(
      (b) =>
        (b.onclick = () => {
          c.sort = b.dataset.sort;
          save();
          viewCompete();
        }),
    );
    $$("[data-drop]").forEach(
      (b) =>
        (b.onclick = () => {
          c.list = c.list.filter((x) => x.id !== b.dataset.drop);
          save();
          viewCompete();
        }),
    );
    $$("[data-site]").forEach(
      (b) =>
        (b.onclick = () => {
          const x = c.list.find((y) => y.id === b.dataset.site);
          if (!x) return;
          const t = prompt(
            "Website for " +
              x.name +
              " (for site visits). Leave empty to use the link in their Instagram bio.",
            x.site || "",
          );
          if (t == null) return;
          const site = Rivals.siteOf(t);
          if (t.trim() && !site)
            return toast("That doesn’t look like a website");
          x.site = site;
          save();
          toast(site ? "Saved. Press Refresh to read its visits." : "Cleared");
          viewCompete();
        }),
    );
    $("#rvAdd").onsubmit = (e) => {
      e.preventDefault();
      const f = e.target,
        name = f.name.value.trim(),
        ig = Rivals.handleOf(f.ig.value),
        pageId = Rivals.pageIdOf(f.page.value);
      if (!name) return;
      if (f.ig.value.trim() && !ig)
        return toast("That Instagram handle doesn’t look right");
      if (f.page.value.trim() && !pageId)
        return toast("Use the number from the Ad Library link");
      let id = Rivals.slug(name);
      while (c.list.some((x) => x.id === id)) id += "-2";
      c.list.push({ id, name, ig, pageId, own: f.own.checked, why: "" });
      save();
      toast(name + " added. Press Refresh to read their numbers.");
      viewCompete();
    };
    $("#rvReset").onclick = () => {
      if (
        !confirm(
          "Go back to the suggested list? Competitors you added and websites you changed go too.",
        )
      )
        return;
      c.list = null;
      save();
      viewCompete();
    };
    $("#rvRefresh").onclick = refreshRivals;
  }

  async function refreshRivals() {
    const c = C();
    if (!IG.signedIn()) {
      toast("Sign in with Composio first");
      return openIg();
    }
    const list = competeList(),
      jobs = Rivals.jobs(list);
    if (!jobs.length) return toast("Add a competitor first");
    competeBusy = "rivals";
    viewCompete();
    try {
      const out = [];
      for (let i = 0; i < jobs.length; i += 25)
        out.push(...(await IG.market(jobs.slice(i, i + 25))));
      const now = Date.now(),
        rows = Rivals.collectRun(list, out, now);
      c.last = {
        at: now,
        rows,
        lookups: rows.reduce((t, r) => t + (r.lookups || 0), 0),
      };
      c.history = Rivals.remember(c.history, rows, now);
      save();
      const bad = rows.filter((r) => r.error).length;
      toast(
        bad
          ? `Updated. ${bad} account${bad > 1 ? "s" : ""} had a problem; hover the note.`
          : "Updated",
      );
    } catch (e) {
      toast(e.message || "Couldn’t read the numbers");
    }
    competeBusy = "";
    if (onStage("compete")) viewCompete();
  }

  function viewResults(tabs) {
    const c = C(),
      res = c.res,
      cur =
        (c.adAccounts.find((a) => a.id === c.adAccount) || {}).currency ||
        "INR";
    const money = (v) => Rivals.fmtMoney(v, cur);
    const stamp =
      res && res.at
        ? `<span class="chip live"><i class="dot"></i> From Meta · ${new Date(res.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>`
        : '<span class="chip">Not loaded yet</span>';
    const acctSel =
      c.adAccounts.length > 1
        ? `<select id="adAcct" aria-label="Ad account">${c.adAccounts.map((a) => `<option value="${esc(a.id)}" ${a.id === c.adAccount ? "selected" : ""}>${esc(a.name || a.id)}</option>`).join("")}</select>`
        : "";
    const daysSel = `<select id="adDays" aria-label="Date range">${[7, 14, 30].map((d) => `<option value="${d}" ${d === c.days ? "selected" : ""}>Last ${d} days</option>`).join("")}</select>`;
    const btn = `<button class="btn primary" id="adRefresh" type="button" ${competeBusy ? "disabled" : ""}>${competeBusy === "results" ? '<span class="spin"></span> Reading…' : `${svg("refresh", 16)} Refresh`}</button>`;
    const head = `<div class="toolbar">${tabs}${stamp}${acctSel}<span class="spacer"></span>${daysSel}${btn}</div>`;
    let main;
    if (res && res.needsConnect) {
      main = `<div class="panel errbox"><h3>Connect Meta Ads</h3><p>Studio reads your ad spend and leads through Composio, read only. It can’t change ads or budgets.</p><div class="row"><button class="btn primary" id="adConnect" type="button">Connect Meta Ads</button></div></div>`;
    } else if (res && res.error) {
      main = `<div class="panel errbox"><h3>Couldn’t read your ad results</h3><p>${esc(res.error)}</p></div>`;
    } else if (!res || !res.total) {
      main = `<div class="panel cnote"><p class="muted">Press Refresh to read spend, leads and cost per lead from your Meta ad account. This is read only and free.</p></div>`;
    } else {
      const t = res.total,
        ads = res.ads || [],
        daily = res.daily || [];
      const best = ads.find((a) => a.cpl != null);
      const maxS = Math.max(1, ...daily.map((d) => d.spend));
      const maxL = Math.max(1, ...daily.map((d) => d.leads));
      main = `<div class="kpis">${[
        ["chart", "Spent", money(t.spend)],
        ["users", "Leads", String(t.leads)],
        ["flame", "Cost per lead", t.cpl == null ? "n/a" : money(t.cpl)],
        ["heart", "WhatsApp chats", String(t.chats)],
      ]
        .map(
          ([ic, l, v], i) =>
            `<div class="kpi" style="--i:${i}"><div class="l">${svg(ic, 16)} ${l}</div><div class="v"><span class="plain">${esc(v)}</span></div></div>`,
        )
        .join("")}</div>
      <div class="an"><div class="panel"><div class="ph"><h3>Ads, cheapest lead first</h3><span class="muted small">${t.ctr == null ? "" : "Click rate " + t.ctr.toFixed(1) + "%"}</span></div>
      <div class="tscroll"><table class="ctable"><thead><tr><th>Ad</th><th>Spent</th><th>Leads</th><th>Cost per lead</th><th>Clicks</th></tr></thead><tbody>${ads
        .map(
          (a) =>
            `<tr class="${best && a.id === best.id ? "me" : ""}"><td class="who"><b>${esc(a.name)}</b><br><small class="muted">${esc(a.campaign)}</small></td><td class="num">${money(a.spend)}</td><td class="num">${a.leads}</td><td class="num">${a.cpl == null ? "n/a" : money(a.cpl)}</td><td class="num">${a.clicks}</td></tr>`,
        )
        .join("")}</tbody></table></div></div>
      <div class="panel"><div class="ph"><h3>By day</h3><span class="muted small"><i class="key sp"></i> spend <i class="key ld"></i> leads</span></div>
      <div class="days">${daily
        .map(
          (d) =>
            `<div class="day" title="${esc(d.day)}: ${esc(money(d.spend))}, ${d.leads} leads"><div class="bars"><i class="sp" style="height:${(d.spend / maxS) * 100}%"></i><i class="ld" style="height:${(d.leads / maxL) * 100}%"></i></div><small>${esc(d.day.slice(8))}</small></div>`,
        )
        .join(
          "",
        )}</div><p class="muted small">Leads are Meta’s lead form count. They stay in Meta’s Leads Center; Studio reads only the totals.</p></div></div>`;
    }
    $("#view").innerHTML = head + main;
    const as = $("#adAcct");
    if (as)
      as.onchange = (e) => {
        c.adAccount = e.target.value;
        c.res = null;
        save();
        refreshResults();
      };
    $("#adDays").onchange = (e) => {
      c.days = +e.target.value;
      save();
      refreshResults();
    };
    $("#adRefresh").onclick = refreshResults;
    const cn = $("#adConnect");
    if (cn)
      cn.onclick = async () => {
        busy(cn, true, "Opening…");
        try {
          window.open(await IG.linkAds(), "_blank", "noopener");
        } catch (e) {
          toast(e.message);
        }
        busy(cn, false);
      };
  }

  async function refreshResults() {
    const c = C();
    if (!IG.signedIn()) {
      toast("Sign in with Composio first");
      return openIg();
    }
    competeBusy = "results";
    viewCompete();
    try {
      const conns = await IG.adsConnections();
      if (!conns.length) {
        c.res = { needsConnect: true };
      } else {
        if (!conns.some((x) => x.id === c.adsAcct)) c.adsAcct = conns[0].id;
        if (!c.adAccount) {
          const [r] = await IG.read(
            [
              {
                tool: "METAADS_GET_AD_ACCOUNTS",
                args: { fields: "id,name,currency,account_status", limit: 50 },
              },
            ],
            c.adsAcct,
          );
          if (!r.ok) throw new Error(r.error);
          c.adAccounts = Rivals.adAccounts(r.data);
          if (!c.adAccounts.length)
            throw new Error("No ad account came back from Meta.");
          c.adAccount = c.adAccounts[0].id;
        }
        const until = new Date(),
          since = new Date(Date.now() - (c.days - 1) * 86400000);
        const range = { since: ymd(since), until: ymd(until) };
        const [byAd, byDay] = await IG.read(
          [
            {
              tool: "METAADS_GET_INSIGHTS",
              args: {
                object_id: c.adAccount,
                level: "ad",
                fields: [
                  "ad_id",
                  "ad_name",
                  "campaign_name",
                  "spend",
                  "impressions",
                  "clicks",
                  "actions",
                ],
                time_range: range,
                time_increment: "all_days",
                limit: 100,
              },
            },
            {
              tool: "METAADS_GET_INSIGHTS",
              args: {
                object_id: c.adAccount,
                level: "account",
                fields: ["spend", "impressions", "clicks", "actions"],
                time_range: range,
                time_increment: 1,
                limit: 100,
              },
            },
          ],
          c.adsAcct,
        );
        if (!byAd.ok) throw new Error(byAd.error);
        const r = Rivals.results(byAd.data),
          d = byDay.ok ? Rivals.results(byDay.data).ads : [];
        c.res = {
          at: Date.now(),
          total: r.total,
          ads: r.ads,
          daily: d
            .map((x) => ({ day: x.day, spend: x.spend, leads: x.leads }))
            .sort((a, b) => (a.day < b.day ? -1 : 1)),
        };
      }
    } catch (e) {
      c.res = { error: e.message || "Meta didn’t answer." };
    }
    save();
    competeBusy = "";
    if (onStage("compete")) viewCompete();
  }

  /* ---------- Brand: read your website, site basics, AI readers, what AI knows, several brands ---------- */
  let brandBusy = "";
  const B = () => S.brand;
  const KB_TONES = [
    ["", "Balanced"],
    ["friendly and simple", "Friendly"],
    ["confident and direct", "Confident"],
    ["professional and trustworthy", "Professional"],
    ["playful and energetic", "Playful"],
  ];
  function brandSwitcher() {
    const b = window.Brand.ensureBrands(S);
    const opts = b.list
      .map(
        (x) =>
          `<option value="${esc(x.id)}" ${x.id === b.active ? "selected" : ""}>${esc(x.id === b.active ? B().name || x.name : x.name)}</option>`,
      )
      .join("");
    return `<label class="brsel"><span class="muted small">Brand</span><select id="brSel" aria-label="Brand">${opts}</select></label><button type="button" class="btn sm" id="brAdd">${svg("plus", 14)} Add brand</button>${b.list.length > 1 ? `<button type="button" class="btn sm ghost" id="brDel" title="Remove a brand you are not using now">Remove…</button>` : ""}`;
  }
  function basicsPanel(k) {
    const bs = k.basics;
    if (!bs) return "";
    const ring = `<div class="brring" style="--p:${bs.score / bs.of}"><b>${bs.score}</b><small>/${bs.of}</small></div>`;
    const rows = bs.checks
      .map(
        (c) =>
          `<li class="${c.ok ? "ok" : "no"}"><span class="tick">${c.ok ? svg("check", 14) : svg("x", 14)}</span><span><b>${esc(c.label)}</b>${c.ok ? "" : `<small class="muted">${esc(c.tip)}</small>`}</span></li>`,
      )
      .join("");
    return `<section class="panel"><div class="ph"><h3>Site basics</h3>${ring}</div><p class="muted small">${bs.score} of ${bs.of} basics that help search engines and AI read ${esc(window.Brand.hostOf(k.site))}.</p><ul class="brchecks">${rows}</ul></section>`;
  }
  function readersPanel(k) {
    const r = k.readers;
    if (!r) return "";
    const n = r.bots.filter((b) => b.allowed).length;
    return `<section class="panel"><div class="ph"><h3>AI readers</h3><span class="chip ${n === r.bots.length ? "good" : "hot"}">${n} of ${r.bots.length} let in</span></div><p class="muted small">${r.found ? "From your robots.txt: which AI and search crawlers may read your homepage." : "Your site has no robots.txt, so every crawler may read it."}</p><ul class="brchecks">${r.bots
      .map(
        (b) =>
          `<li class="${b.allowed ? "ok" : "no"}"><span class="tick">${b.allowed ? svg("check", 14) : svg("x", 14)}</span><span><b>${esc(b.label)}</b><small class="muted">${esc(b.id)} · ${b.allowed ? "let in" : "blocked"}</small></span></li>`,
      )
      .join("")}</ul></section>`;
  }
  function knowsPanel(k) {
    const kn = k.knows;
    const label = AI.configured() ? AI.label() : "";
    const q = esc(k.question || window.Brand.marketQuestion(k));
    const btn = `<button type="button" class="btn ${kn ? "" : "primary"}" id="brKnows" ${brandBusy ? "disabled" : ""}>${brandBusy === "knows" ? '<span class="spin"></span> Asking…' : `${svg("sparkles", 16)} ${kn ? "Ask again" : "Ask " + (label || "the AI")}`}</button>`;
    const fields = `<div class="row"><label style="flex:2">What you offer <small class="muted">(for the buyer question)</small><input id="brCat" type="text" value="${esc(k.category)}" placeholder="e.g. PAN, passport and GST document services" /></label><label style="flex:1">Country<input id="brCountry" type="text" value="${esc(k.country || "India")}" /></label></div><p class="muted small">Buyer question: “${q}”</p>`;
    let body = "";
    if (kn) {
      const v =
        kn.verdict === "knows"
          ? '<span class="chip good">Knows you</span>'
          : kn.verdict === "unknown"
            ? '<span class="chip hot">Doesn’t know you</span>'
            : '<span class="chip">Knows, unclear</span>';
      const rec = kn.recommends.length
        ? `<div class="lab">Whom it recommends</div><ol class="brrec">${kn.recommends.map((r, i) => `<li class="${kn.named === i + 1 ? "me" : ""}">${esc(r)}</li>`).join("")}</ol><p class="small ${kn.named ? "" : "muted"}">${kn.named ? `You are named at #${kn.named}.` : `${esc(k.name || "You")} isn’t named yet.`}</p>`
        : "";
      const comp = kn.competitors.length
        ? `<div class="lab">Competitors it names</div><div class="brcomp">${kn.competitors.map((c, i) => `<span class="chip">${esc(c.name)}${c.site ? ` <small class="muted">${esc(c.site)}</small>` : ""}<button type="button" class="linkish" data-brcomp="${i}" title="Add to the Compete list">+ Compete</button></span>`).join("")}</div>`
        : "";
      body = `<div class="row">${v}<span class="muted small">${esc(kn.model || "")} · ${new Date(kn.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span></div>${kn.says ? `<p>“${esc(kn.says)}”</p>` : ""}${rec}${comp}`;
    }
    return `<section class="panel brwide"><div class="ph"><h3>What AI says about you</h3>${btn}</div><p class="muted small">Asks your connected AI (${esc(label || "connect an AI on the left")}) what it knows about ${esc(k.name || "your brand")} and whom it recommends for your buyer question. It answers from what it learned, not a live web search, so treat it as a signal.</p>${fields}${body}<p class="note" id="brKnowsMsg"></p></section>`;
  }
  function viewBrand() {
    const k = B();
    const read = !!k.readAt;
    const goals = window.Brand.GOALS.map(
      ([id, l]) =>
        `<button type="button" data-brgoal="${id}" class="${k.goal === id ? "on" : ""}">${esc(l)}</button>`,
    ).join("");
    const chans = window.Brand.CHANNELS.map(
      (c) =>
        `<label class="brchan"><input type="checkbox" data-brchan="${esc(c)}" ${k.channels.includes(c) ? "checked" : ""}/> ${esc(c)}</label>`,
    ).join("");
    const sw = (k.colours.length ? k.colours : ["#6d28d9"])
      .map(
        (c, i) =>
          `<label class="brsw" title="Change this colour"><input type="color" data-brcol="${i}" value="${esc(c)}"/><code>${esc(c)}</code></label>`,
      )
      .join("");
    const logo = k.logo
      ? `<img class="brlogo" src="${esc(k.logo)}" alt="Logo found on the site" referrerpolicy="no-referrer" crossorigin="anonymous" onerror="this.hidden=true"/>`
      : '<div class="brlogo empty muted small">No logo yet</div>';
    const logoPick =
      k.logos && k.logos.length > 1
        ? `<div class="row brlogos">${k.logos.map((u, i) => `<button type="button" class="brlogopick ${u === k.logo ? "on" : ""}" data-brlogo="${i}" title="Use this picture"><img src="${esc(u)}" alt="" referrerpolicy="no-referrer" crossorigin="anonymous" onerror="this.parentNode.hidden=true"/></button>`).join("")}</div>`
        : "";
    const offers =
      read && (k.services.length || k.prices.length)
        ? `<section class="panel"><div class="ph"><h3>What your site offers</h3></div>${k.services.length ? `<div class="lab">Sections and services</div><div class="brcomp">${k.services.map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</div>` : ""}${k.prices.length ? `<div class="lab">Prices on the site</div><ul class="brprices">${k.prices.map((p) => `<li><span>${esc(p.label || "Price")}</span><b>₹${p.amount.toLocaleString("en-IN")}</b></li>`).join("")}</ul>` : ""}${k.links ? `<div class="lab">Ways to reach you</div><p class="small">${[k.links.whatsapp && "WhatsApp", k.links.phone && "Phone", k.links.email && "Email"].filter(Boolean).join(" · ") || '<span class="muted">No WhatsApp, phone or email link found on the homepage.</span>'}${Object.keys(k.links.social || {}).length ? ` · Social: ${Object.keys(k.links.social).map((s) => esc(s)).join(", ")}` : ' · <span class="muted">No social profiles linked</span>'}</p>` : ""}</section>`
        : "";
    $("#view").innerHTML = `
      <div class="toolbar">${brandSwitcher()}<span class="spacer"></span>${read ? `<span class="chip live"><i class="dot"></i> Read ${new Date(k.readAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>` : ""}</div>
      <section class="panel brread">
        <div class="ph"><h3>Your website</h3></div>
        <div class="row"><input id="brSite" type="url" inputmode="url" autocomplete="off" placeholder="yourcompany.com" value="${esc(k.site ? window.Brand.hostOf(k.site) : "")}" style="flex:1;min-width:220px"/><button type="button" class="btn primary" id="brRead" ${brandBusy ? "disabled" : ""}>${brandBusy === "read" ? '<span class="spin"></span> Reading…' : `${svg("globe", 16)} ${read ? "Read again" : "Read my site"}`}</button></div>
        <p class="muted small">Studio reads your public homepage, its stylesheets and robots.txt, then fills in your brand below. Nothing is posted.</p>
        <p class="note" id="brMsg"></p>
      </section>
      <div class="brgrid">
        <section class="panel brwide">
          <div class="ph"><h3>Brand profile</h3><div class="row"><button type="button" class="btn" id="brKb">${svg("layers", 16)} Use in scripts</button><button type="button" class="btn primary" id="brSave">${svg("check", 16)} Save</button></div></div>
          <div class="brkit">
            <div class="brkitlogo">${logo}${logoPick}</div>
            <div class="brkitfields">
              <label>Brand name<input id="brName" type="text" value="${esc(k.name)}"/></label>
              <label>Tagline<input id="brTag" type="text" value="${esc(k.tagline)}"/></label>
              <label>What you do<textarea id="brAbout" rows="2">${esc(k.about)}</textarea></label>
              <div class="row"><label style="flex:2">Who it’s for<input id="brAud" type="text" value="${esc(k.audience || S.kb.audience || "")}" placeholder="e.g. Families and small businesses who need government papers sorted"/></label><label style="flex:1">Tone<select id="brTone">${KB_TONES.map(([v, l]) => `<option value="${esc(v)}" ${(k.tone || S.kb.tone || "") === v ? "selected" : ""}>${l}</option>`).join("")}</select></label></div>
              <div class="row"><label style="flex:1">Post language<input id="brLang" type="text" value="${esc(k.language)}" list="brLangs"/></label><datalist id="brLangs"><option>English</option><option>Hinglish</option><option>Hindi</option><option>Tamil</option><option>Kannada</option><option>Telugu</option><option>Malayalam</option></datalist><label style="flex:1">Fonts<input id="brFonts" type="text" value="${esc(k.fonts.join(", "))}" placeholder="Headings, body"/></label></div>
              <div class="lab">Colours</div><div class="row brsws">${sw}</div>
              <div class="lab">Goal right now</div><div class="seg wrap">${goals}</div>
              <div class="lab">Where you post</div><div class="row">${chans}</div>
            </div>
          </div>
          <p class="note" id="brSaveMsg"></p>
        </section>
        ${offers}
        ${basicsPanel(k)}
        ${readersPanel(k)}
        ${read ? knowsPanel(k) : ""}
      </div>`;
    bindBrand();
  }
  function brandFromForm() {
    const k = B();
    const v = (id) => ($(id) ? $(id).value.trim() : "");
    const ed = (k.edited = k.edited || {});
    [
      ["name", "#brName"],
      ["tagline", "#brTag"],
      ["about", "#brAbout"],
      ["audience", "#brAud"],
      ["language", "#brLang"],
    ].forEach(([f, id]) => {
      const nv = v(id);
      if (nv !== (k[f] || "")) ed[f] = true;
      k[f] = nv;
    });
    k.tone = $("#brTone") ? $("#brTone").value : k.tone;
    const f = v("#brFonts")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 3);
    if (f.join(",") !== k.fonts.join(",")) ed.fonts = true;
    k.fonts = f;
    if ($("#brCat")) k.category = v("#brCat");
    if ($("#brCountry")) k.country = v("#brCountry") || "India";
  }
  function bindBrand() {
    const k = B();
    $("#brSel").onchange = (e) => {
      brandFromForm();
      if (window.Brand.switchBrand(S, e.target.value)) {
        fixBrandParts();
        save();
        render();
        toast(`Now working on ${B().name || "this brand"}`);
      }
    };
    $("#brAdd").onclick = () => {
      const name = prompt("Name of the new brand (for example DigiDocs India)");
      if (!name || !name.trim()) return;
      brandFromForm();
      const id = window.Brand.addBrand(S, name.trim());
      window.Brand.switchBrand(S, id);
      fixBrandParts();
      save();
      render();
      toast(`Added ${name.trim()}. Read its website to fill it in.`);
    };
    if ($("#brDel"))
      $("#brDel").onclick = () => {
        const b = S.brands;
        const others = b.list.filter((x) => x.id !== b.active);
        const name = prompt(
          `Type the name of the brand to remove (it can't be the one open now):\n${others.map((x) => x.name).join("\n")}`,
        );
        const hit = others.find(
          (x) => name && x.name.toLowerCase() === name.trim().toLowerCase(),
        );
        if (!hit) return;
        if (
          confirm(
            `Remove ${hit.name} and its saved profile, notes and competitors from this browser?`,
          ) &&
          window.Brand.removeBrand(S, hit.id)
        ) {
          save();
          viewBrand();
          toast(`Removed ${hit.name}`);
        }
      };
    $("#brRead").onclick = readBrandSite;
    $("#brSite").onkeydown = (e) => {
      if (e.key === "Enter") readBrandSite();
    };
    $$("[data-brgoal]").forEach(
      (b) =>
        (b.onclick = () => {
          brandFromForm();
          k.goal = b.dataset.brgoal;
          save();
          viewBrand();
        }),
    );
    $$("[data-brchan]").forEach(
      (c) =>
        (c.onchange = () => {
          k.channels = $$("[data-brchan]")
            .filter((x) => x.checked)
            .map((x) => x.dataset.brchan);
          save();
        }),
    );
    $$("[data-brcol]").forEach(
      (c) =>
        (c.oninput = () => {
          const i = +c.dataset.brcol;
          if (!k.colours.length) k.colours = ["#6d28d9"];
          k.colours[i] = c.value;
          (k.edited = k.edited || {}).colours = true;
          c.nextElementSibling.textContent = c.value;
          save();
        }),
    );
    $$("[data-brlogo]").forEach(
      (b) =>
        (b.onclick = () => {
          brandFromForm();
          k.logo = k.logos[+b.dataset.brlogo] || k.logo;
          (k.edited = k.edited || {}).logo = true;
          save();
          viewBrand();
        }),
    );
    $("#brSave").onclick = () => {
      brandFromForm();
      save();
      noteTo("#brSaveMsg", "Saved.", "ok");
    };
    $("#brKb").onclick = () => {
      brandFromForm();
      const n = window.Brand.kbNote(k);
      const at = S.kb.docs.findIndex((d) => d.brand === true);
      const doc = { id: at >= 0 ? S.kb.docs[at].id : uid(), title: n.title, text: n.text, brand: true };
      const others = S.kb.docs.reduce((t, d, i) => t + (i === at ? 0 : d.text.length), 0);
      if (others + n.text.length > 60000) {
        noteTo("#brSaveMsg", "The knowledge base is full (60,000 characters). Remove a note first.", "bad");
        return;
      }
      if (at >= 0) S.kb.docs[at] = doc;
      else S.kb.docs.unshift(doc);
      if (k.audience) S.kb.audience = k.audience;
      S.kb.tone = k.tone || "";
      if (k.name && (!S.niche || S.niche === "SaaS founders"))
        S.niche = k.category || k.about.slice(0, 60) || S.niche;
      save();
      noteTo("#brSaveMsg", `Saved. Scripts now use ${k.name || "this brand"}’s profile from the knowledge base.`, "ok");
    };
    if ($("#brKnows")) $("#brKnows").onclick = askBrandKnows;
    if ($("#brCat"))
      $("#brCat").onchange = $("#brCountry").onchange = () => {
        brandFromForm();
        save();
        viewBrand();
      };
    $$("[data-brcomp]").forEach(
      (b) =>
        (b.onclick = () => {
          const c = k.knows.competitors[+b.dataset.brcomp];
          if (!c) return;
          const list = competeList();
          const id = Rivals.slug(c.name);
          if (list.some((x) => x.id === id)) {
            toast(`${c.name} is already on your Compete list`);
            return;
          }
          list.push({ id, name: c.name, ig: "", site: c.site || undefined, why: "Named by AI as a competitor" });
          save();
          b.disabled = true;
          b.textContent = "Added";
          toast(`Added ${c.name} to Compete. Add its Instagram there.`);
        }),
    );
  }
  async function readBrandSite() {
    if (brandBusy) return;
    brandFromForm();
    const site = window.Brand.normaliseUrl($("#brSite").value);
    if (!site) {
      noteTo("#brMsg", "Type your website, like yourcompany.com.", "bad");
      return;
    }
    brandBusy = "read";
    viewBrand();
    try {
      const res = await fetch("/api/site?url=" + encodeURIComponent(site));
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.html)
        throw new Error(
          j.error ||
            (res.status === 404
              ? "Reading a site works on the deployed Studio, not on this local copy yet."
              : "The site didn’t answer."),
        );
      const p = window.Brand.parseSite(j.html, j.url, j.css);
      const basics = window.Brand.siteBasics(p, { https: j.https, sitemap: j.sitemap });
      const readers = window.Brand.aiReaders(j.robots);
      const prevSite = B().site;
      S.brand = window.Brand.fromSite(p, B(), basics, readers);
      if (prevSite && prevSite !== S.brand.site) S.brand.knows = null;
      const b = window.Brand.ensureBrands(S);
      const me = b.list.find((x) => x.id === b.active);
      if (me && S.brand.name) me.name = S.brand.name;
      save();
      brandBusy = "";
      if (onStage("brand")) viewBrand();
      noteTo(
        "#brMsg",
        `Read ${window.Brand.hostOf(j.url)}: ${S.brand.colours.length} colours, ${S.brand.fonts.length} fonts, ${S.brand.services.length} sections, ${S.brand.prices.length} prices. Check the profile, then press Use in scripts.`,
        "ok",
      );
    } catch (e) {
      brandBusy = "";
      if (onStage("brand")) viewBrand();
      noteTo("#brMsg", e.message || "Couldn’t read that site.", "bad");
    }
  }
  async function askBrandKnows() {
    if (brandBusy) return;
    brandFromForm();
    if (!AI.configured()) {
      noteTo("#brKnowsMsg", "Connect an AI first (left side).", "bad");
      return;
    }
    brandBusy = "knows";
    viewBrand();
    const k = B();
    try {
      const pr = window.Brand.knowsPrompt(k);
      const j = await AI.ask({ system: pr.system, user: pr.user, max: 900, json: true });
      k.knows = Object.assign(window.Brand.parseKnows(j, k), {
        at: Date.now(),
        model: AI.label(),
        question: pr.question,
      });
      save();
      brandBusy = "";
      if (onStage("brand")) viewBrand();
    } catch (e) {
      brandBusy = "";
      if (onStage("brand")) viewBrand();
      noteTo("#brKnowsMsg", e.message || "The AI didn’t answer.", "bad");
    }
  }

  const VIEWS = {
    feed: viewFeed,
    script: viewScript,
    production: viewProduction,
    calendar: viewCalendar,
    analytics: viewAnalytics,
    carousels: viewCarousels,
    compete: viewCompete,
    brand: viewBrand,
  };

  /* ---------- dialogs ---------- */
  const dlg = $("#settings");
  function openSettings() {
    $("#setWebhook").value = S.settings.webhook;
    $("#setAuth").value = S.settings.auth;
    $("#setHandle").value = handle();
    $("#setNiche").value = S.niche;
    $("#setHandle").disabled = IG.connected();
    $("#handleNote").textContent = IG.connected()
      ? "Taken from your active Instagram account."
      : "";
    dlg.showModal();
  }
  dlg.addEventListener("close", () => {
    if (dlg.returnValue !== "save") return;
    S.settings.webhook = $("#setWebhook").value.trim();
    S.settings.auth = $("#setAuth").value.trim();
    S.niche = $("#setNiche").value.trim() || "SaaS founders";
    if (!IG.connected())
      S.handle = ($("#setHandle").value.trim() || "yourbrand").replace(
        /^@/,
        "",
      );
    save();
    render();
    toast("Settings saved");
  });
  $("#openSettings").onclick = openSettings;
  $("#resetAll").onclick = () => {
    if (
      confirm("Clear all scripts, posts, learning and settings on this device?")
    ) {
      localStorage.removeItem("gr_state");
      location.reload();
    }
  };

  /* AI & voice: Claude sign-in or API key, Edge voices, ElevenLabs */
  const apid = $("#apiDialog");
  let loginPoll = null;
  const noteTo = (sel, text, kind) => {
    const m = $(sel);
    m.textContent = text;
    m.className = "note " + (kind || "");
  };
  const apiMsg = (t, k) => noteTo("#apiMsg", t, k),
    elMsg = (t, k) => noteTo("#elMsg", t, k);
  function applyAiChange() {
    renderRailCards();
    if (
      onStage("production") ||
      onStage("feed") ||
      onStage("script") ||
      onStage("analytics")
    )
      render();
  }
  /* OpenRouter: sign in once, then pick any model to act as the AI director and writer */
  async function renderOpenRouter() {
    const box = $("#aiOrBox");
    if (!AI.orConnected()) {
      box.innerHTML = `<div class="state">${svg("sparkles", 16)}<div><b>Sign in with OpenRouter</b><span>One click. OpenRouter gives Studio a key of your own and your usage is billed to your OpenRouter credits. Pick any model, such as Claude, GPT or Gemini, to be the AI director. It works on this deployed site and on your computer, with no helper.</span></div></div>
      <button type="button" class="btn primary wide" id="orSignIn">${svg("sparkles", 16)} Sign in with OpenRouter</button>
      <p class="muted small">You can set a spending limit when you approve it, and revoke the key any time at openrouter.ai/keys.</p>
      <details class="how"><summary>Or use an OpenRouter API key</summary>
        <label>OpenRouter API key<input id="orKeyIn" type="password" autocomplete="off" spellcheck="false" placeholder="sk-or-v1-…"></label>
        <div class="row end"><button type="button" class="btn" id="orKeyGo">Use this key</button></div>
        <p class="muted small">Make a key at openrouter.ai/keys. Studio checks it with OpenRouter and keeps it only in this browser. Free models need no credits.</p></details>`;
      $("#orKeyGo").onclick = async (e) => {
        busy(e.currentTarget, true, "Checking the key…");
        try {
          await AI.orSetKey($("#orKeyIn").value);
          apiMsg("Signed in with your OpenRouter key.", "ok");
          renderAiTabs();
          renderRailCards();
          applyAiChange();
        } catch (err) {
          apiMsg(err.message, "bad");
          busy(e.currentTarget, false);
        }
      };
      $("#orSignIn").onclick = async (e) => {
        busy(e.currentTarget, true, "Opening OpenRouter…");
        try {
          await AI.orSignIn();
        } catch (err) {
          apiMsg(err.message, "bad");
          busy(e.currentTarget, false);
        }
      };
      return;
    }
    box.innerHTML = `<div class="state ok">${svg("check", 16)}<div><b>Signed in with OpenRouter</b><span>Studio uses the model below as the AI director, script writer and clip tagger.</span></div></div>
    <label>Model <select id="orModel"><option>Loading models…</option></select></label>
    <label class="switch freeonly"><input type="checkbox" id="orFree"><span class="knob"></span><span>Free models only</span></label>
    <label>Or type a model id <input id="orModelId" type="text" autocomplete="off" spellcheck="false" placeholder="e.g. anthropic/claude-sonnet-4.5" value="${esc(AI.orModel())}"></label>
    <p class="muted small" id="orHint"></p>
    <div class="row end"><button type="button" class="linkbtn danger" id="orOut" style="margin-right:auto">Sign out</button><button type="button" class="btn primary" id="orTest">Test</button></div>`;
    const sel = $("#orModel");
    try {
      const rows = await AI.orModels();
      if (!AI.orModel()) AI.setOrModel(AI.pickDefaultModel(rows));
      const fillModels = () => {
        const freeOnly = $("#orFree").checked,
          list = rows.filter((m) => !freeOnly || m.free);
        sel.innerHTML =
          `<option value="">Choose a model…</option>` +
          list
            .map(
              (m) =>
                `<option value="${esc(m.id)}" ${m.id === AI.orModel() ? "selected" : ""}>${m.free ? "🆓 " : ""}${m.vision ? "👁 " : ""}${esc(m.name)}</option>`,
            )
            .join("");
      };
      fillModels();
      $("#orFree").onchange = fillModels;
      $("#orModelId").value = AI.orModel();
      $("#orHint").textContent =
        "🆓 models cost nothing (OpenRouter limits how many requests a free model answers per day). 👁 means the model can look at pictures, which the director needs to watch reference videos and tag your clips.";
      renderRailCards();
    } catch (err) {
      sel.innerHTML = `<option value="">Could not load the list</option>`;
      $("#orHint").textContent =
        err.message + " You can still type a model id above.";
    }
    sel.onchange = () => {
      AI.setOrModel(sel.value);
      $("#orModelId").value = sel.value;
      renderRailCards();
    };
    $("#orModelId").onchange = (e) => {
      AI.setOrModel(e.target.value);
      renderRailCards();
    };
    $("#orOut").onclick = () => {
      AI.orSignOut();
      renderAiTabs();
      renderRailCards();
      apiMsg("Signed out of OpenRouter.");
      if (onStage("production")) viewProduction();
    };
    $("#orTest").onclick = async (e) => {
      busy(e.currentTarget, true, "Asking the model…");
      apiMsg("Asking the model to say OK…");
      try {
        await AI.test();
        apiMsg("Connected. The model answered.", "ok");
      } catch (err) {
        apiMsg(err.message, "bad");
      } finally {
        busy(e.currentTarget, false);
      }
    };
  }
  /* Codex: your ChatGPT account through the Codex program on your own computer, like Sign in with Claude */
  function renderCodex() {
    const box = $("#aiCodexBox"),
      st = AI.status(),
      c = st.codex;
    let html;
    if (!st.helper)
      html = `<div class="state off">${svg("link", 16)}<div><b>Codex runs through the helper</b><span>Start it in the project folder with <code>./bridge/start.sh${AI.hosted ? " --allow " + esc(location.origin) : ""}</code>, then connect it under Sign in. Codex itself must be installed on that computer.</span></div></div>
      <div class="row end"><button type="button" class="btn" id="cxCheck">Check again</button></div>`;
    else if (!c || !c.installed)
      html = `<div class="state off">${svg("x", 16)}<div><b>Codex isn’t installed on this computer</b><span>Install it with <code>npm install -g @openai/codex</code>, then press Check again.</span></div></div>
      <div class="row end"><button type="button" class="btn" id="cxCheck">Check again</button></div>`;
    else if (!c.loggedIn)
      html = `<div class="state">${svg("key", 16)}<div><b>Sign in with Codex</b><span>Opens the Codex sign-in in your browser. Use your ChatGPT account. Studio then asks Codex to write and direct, with no API key.</span></div></div>
      <button type="button" class="btn primary wide" id="cxSign">${svg("sparkles", 16)} Sign in with Codex</button>
      <div class="row end"><button type="button" class="btn" id="cxCheck">Already signed in? Check again</button></div>`;
    else
      html = `<div class="state ok">${svg("check", 16)}<div><b>Signed in with Codex</b><span>Studio uses Codex for scripts and direction. Codex can’t look at pictures, so reading a reference video’s frames still needs Claude or an OpenRouter model with 👁.</span></div></div>
      <div class="row end"><button type="button" class="btn primary" id="cxTest">Test</button></div>`;
    box.innerHTML = html;
    const chk = $("#cxCheck");
    if (chk)
      chk.onclick = async () => {
        busy(chk, true, "Checking…");
        await AI.refresh();
        busy(chk, false);
        renderCodex();
        renderRailCards();
      };
    const sg = $("#cxSign");
    if (sg)
      sg.onclick = async () => {
        busy(sg, true, "Opening Codex sign-in…");
        try {
          const r = await AI.codexLogin();
          apiMsg(
            r.url
              ? "Finish signing in in the window that opened. If none opened, open this link: " +
                  r.url
              : "Finish signing in in the window that opened, then press Check again.",
          );
          for (let i = 0; i < 40; i++) {
            await sleep(3000);
            await AI.refresh();
            if (AI.status().codex && AI.status().codex.loggedIn) break;
          }
          renderCodex();
          renderRailCards();
        } catch (err) {
          apiMsg(err.message, "bad");
        } finally {
          busy(sg, false);
        }
      };
    const tt = $("#cxTest");
    if (tt)
      tt.onclick = async (e) => {
        busy(e.currentTarget, true, "Asking Codex…");
        try {
          await AI.test();
          apiMsg("Connected. Codex answered.", "ok");
        } catch (err) {
          apiMsg(err.message, "bad");
        } finally {
          busy(e.currentTarget, false);
        }
      };
  }
  /* Cursor, Antigravity and local models: programs on your own computer, reached through the helper */
  const TOOL_HELP = {
    cursor: {
      missing:
        "Install Cursor’s command-line program (now called Grok Build) from x.ai/cli, then press Check again.",
      about:
        "A Terminal window opens on your computer and your browser asks you to sign in to your Cursor account. Then press Check again. Studio never sees your password.",
      ok: "Uses your Cursor plan through its command-line program on this computer, with every tool switched off. The list shows the models your plan offers. It can’t look at pictures.",
    },
    antigravity: {
      missing:
        "Install the Antigravity CLI (agy) from antigravity.google, then press Check again.",
      about:
        "A Terminal window opens on your computer running Antigravity. Choose Google sign-in there, then press Check again. Studio never sees your password.",
      ok: "Uses your Google plan through the Antigravity CLI on this computer, with every tool switched off. It can’t look at pictures.",
    },
    local: {
      missing:
        "Start Ollama, LM Studio (turn on its local server) or llama-server on this computer, then press Check again.",
      ok: "Runs on this computer: nothing is sent to an outside service and nothing is billed. Small models follow instructions less reliably, and looking at pictures needs a vision model.",
    },
  };
  function renderTool() {
    const id = AI.mode(),
      box = $("#aiToolBox");
    if (!AI.TOOLS[id]) return;
    const st = AI.status(),
      t = st.tool[id],
      name = AI.TOOLS[id],
      help = TOOL_HELP[id];
    const state = (cls, icon, title, text) =>
      `<div class="state ${cls}">${svg(icon, 16)}<div><b>${title}</b><span>${text}</span></div></div>`;
    const check = `<div class="row end"><button type="button" class="btn" id="tlCheck">Check again</button></div>`;
    let html;
    if (!st.helper)
      html =
        state(
          "off",
          "link",
          esc(name) + " runs through the helper",
          `Start it in the project folder with <code>./bridge/start.sh${AI.hosted ? " --allow " + esc(location.origin) : ""}</code>, then connect it under Sign in.`,
        ) + check;
    else if (t === undefined) html = state("", "link", "Checking…", "");
    else if (!t)
      html =
        state(
          "off",
          "x",
          "The helper can’t do this yet",
          "Stop it and start <code>./bridge/start.sh</code> again so it picks up the update.",
        ) + check;
    else if (!t.installed)
      html =
        state(
          "off",
          "x",
          id === "local"
            ? "No model server is running"
            : esc(name) + " isn’t installed",
          help.missing,
        ) + check;
    else if (!t.loggedIn)
      html =
        state("", "key", "Sign in with " + esc(name), help.about) +
        `<button type="button" class="btn primary wide" id="tlSign">${svg("sparkles", 16)} Sign in with ${esc(name)}</button>` +
        check;
    else
      html =
        state(
          "ok",
          "check",
          id === "local"
            ? "Model server found"
            : "Signed in with " + esc(name),
          help.ok,
        ) +
        `<label>Model<select id="tlModel">${t.models.map((m) => `<option value="${esc(m.id)}" ${m.id === AI.toolModel(id) ? "selected" : ""}>${esc(m.name)}</option>`).join("")}</select></label>` +
        `<div class="row end"><button type="button" class="btn" id="tlCheck" style="margin-right:auto">Refresh list</button><button type="button" class="btn primary" id="tlTest">Test</button></div>`;
    box.innerHTML = html;
    const again = async () => {
      await AI.refresh();
      renderTool();
      renderRailCards();
      applyAiChange();
    };
    const chk = $("#tlCheck");
    if (chk)
      chk.onclick = async () => {
        busy(chk, true, "Checking…");
        await again();
      };
    const sg = $("#tlSign");
    if (sg)
      sg.onclick = async () => {
        busy(sg, true, "Opening sign-in…");
        try {
          await AI.toolLogin(id);
          apiMsg("Finish signing in, then press Check again.");
        } catch (err) {
          apiMsg(err.message, "bad");
        } finally {
          busy(sg, false);
        }
      };
    const sel = $("#tlModel");
    if (sel)
      sel.onchange = () => {
        AI.setToolModel(id, sel.value);
        renderRailCards();
      };
    const tt = $("#tlTest");
    if (tt)
      tt.onclick = async () => {
        busy(tt, true, "Asking " + name + "…");
        apiMsg("Asking the model to say OK…");
        try {
          await AI.test();
          apiMsg("Connected. The model answered.", "ok");
        } catch (err) {
          apiMsg(err.message, "bad");
        } finally {
          busy(tt, false);
        }
      };
    if (st.helper && t === undefined)
      AI.refreshTool(id).then(() => {
        if (AI.mode() !== id) return;
        renderTool();
        renderRailCards();
      });
  }
  /* Any LLM: OpenAI, Gemini, Groq, DeepSeek, Mistral, Ollama or any OpenAI-compatible address */
  function renderCompat() {
    const c = AI.cx(),
      box = $("#aiCxBox");
    const prov = AI.CX_PROVIDERS.find((p) => p.id === c.provider) || AI.CX_PROVIDERS[0];
    box.innerHTML = `<div class="state ${AI.mode() === "compat" && AI.configured() ? "ok" : ""}">${svg("sparkles", 16)}<div><b>Use any LLM</b><span>Any provider that speaks the OpenAI chat format. Your key stays in this browser and goes only to the provider. For hundreds of models with one sign-in, OpenRouter is easier.</span></div></div>
      <label>Provider<select id="cxProv">${AI.CX_PROVIDERS.map((p) => `<option value="${p.id}" ${p.id === prov.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></label>
      <label>Address<input id="cxBase" type="url" spellcheck="false" autocomplete="off" value="${esc(c.base || c.defaultBase)}" placeholder="https://…/v1"/></label>
      ${prov.local ? '<p class="muted small">Runs on this computer, so no key is needed. Start Ollama with OLLAMA_ORIGINS set to this site\u2019s address so the browser may call it.</p>' : `<label>API key<input id="cxKey" type="password" autocomplete="off" spellcheck="false" placeholder="${c.hasKey ? "Key saved. Paste a new one to replace it." : "Paste your " + esc(prov.name.split(" (")[0]) + " API key"}"/></label><label class="check"><input id="cxRemember" type="checkbox" ${c.remembered ? "checked" : ""}/> Remember this key on this device</label>`}
      <label>Model<input id="cxModel" type="text" list="cxModels" spellcheck="false" autocomplete="off" value="${esc(c.model)}" placeholder="${esc(prov.hint)}"/><datalist id="cxModels"></datalist></label>
      <div class="row end"><button type="button" class="btn" id="cxList">List models</button>${c.hasKey ? '<button type="button" class="btn ghost" id="cxForget">Remove key</button>' : ""}<button type="button" class="btn primary" id="cxTest">Test</button></div>`;
    const saveForm = () => {
      AI.setCx({ base: $("#cxBase").value, model: $("#cxModel").value });
      const k = $("#cxKey");
      if (k && k.value.trim()) {
        AI.setCxKey(k.value, $("#cxRemember").checked);
        k.value = "";
      }
    };
    $("#cxProv").onchange = (e) => {
      AI.setCx({ provider: e.target.value, model: "" });
      apiMsg("");
      renderCompat();
      renderRailCards();
    };
    $("#cxList").onclick = async (e) => {
      saveForm();
      const btn = e.currentTarget;
      busy(btn, true, "Listing…");
      try {
        const names = await AI.cxModels();
        $("#cxModels").innerHTML = names
          .slice(0, 300)
          .map((n) => `<option value="${esc(n)}"></option>`)
          .join("");
        apiMsg(
          names.length
            ? `${names.length} models found. Pick one in the Model box.`
            : "The provider listed no models. Type the model name.",
          names.length ? "ok" : "",
        );
        $("#cxModel").focus();
      } catch (err) {
        apiMsg(err.message, "bad");
      } finally {
        busy(btn, false);
      }
    };
    $("#cxTest").onclick = async (e) => {
      saveForm();
      if (!AI.cxBaseOk($("#cxBase").value.trim() || prov.base)) {
        apiMsg("Set the address: https://… or http://localhost for a model on this computer.", "bad");
        return;
      }
      if (!$("#cxModel").value.trim()) {
        apiMsg("Type a model name, or press List models.", "bad");
        return;
      }
      const btn = e.currentTarget;
      busy(btn, true, "Testing…");
      apiMsg("Asking the model to say OK…");
      try {
        AI.setMode("compat");
        await AI.test();
        apiMsg(`Connected. ${AI.label()} answered.`, "ok");
        renderAiTabs();
        applyAiChange();
      } catch (err) {
        apiMsg(err.message, "bad");
      } finally {
        busy(btn, false);
      }
    };
    if ($("#cxForget"))
      $("#cxForget").onclick = () => {
        AI.setCxKey("", false);
        apiMsg("Key removed from this browser.");
        renderCompat();
        applyAiChange();
      };
  }
  function renderAiTabs() {
    const m = AI.mode();
    $$("#aiTabs [data-mode]").forEach((b) =>
      b.classList.toggle("on", b.dataset.mode === m),
    );
    $("#aiSignin").hidden = m !== "signin";
    $("#aiKeyBox").hidden = m !== "key";
    $("#aiOrBox").hidden = m !== "openrouter";
    $("#aiCxBox").hidden = m !== "compat";
    $("#aiCodexBox").hidden = m !== "codex";
    $("#aiToolBox").hidden = !AI.TOOLS[m];
    if (m === "openrouter") renderOpenRouter();
    if (m === "compat") renderCompat();
    if (m === "codex") renderCodex();
    if (AI.TOOLS[m]) renderTool();
    const hn = $("#aiHostNote");
    hn.hidden = !AI.hosted;
    if (AI.hosted)
      hn.innerHTML = `<div class="state">${svg("link", 16)}<div><b>On this deployed site</b><span>Paste your Claude API key below, or use <b>Sign in</b> to connect through Claude Code running on your own computer.</span></div></div>`;
    $("#apiRemove").hidden = !AI.configured() || m !== "key";
  }
  function renderSignin() {
    const st = AI.status(),
      c = st.claude,
      box = $("#aiSignin");
    let html;
    if (AI.hosted && !st.helper) {
      html = `<div class="state">${svg("sparkles", 16)}<div><b>Sign in with Claude</b><span>This uses your own Claude account through Claude Code on your computer, the same sign-in as the Claude desktop app or claude.ai. No API key.</span></div></div>
    <button type="button" class="btn primary wide" id="aiConnect">${svg("sparkles", 16)} Connect Claude</button>
    <p class="muted small">A small window opens from the helper on your computer and asks you to allow this site. ${!st.reachable ? `The helper needs to be running: in the project folder run <code>./bridge/start.sh</code> (Chrome, Edge or Firefox; Safari blocks it).` : "The helper is running."}</p>
    <details class="how"><summary>Use a pairing code instead</summary>
      <label>Pairing code<input id="aiPairCode" type="text" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX" maxlength="12"></label>
      <div class="row end"><button type="button" class="btn" id="aiPairBtn">Pair</button></div>
      <p class="muted small">Start the helper with <code>./bridge/start.sh --allow ${esc(location.origin)}</code> and type the code it prints.</p></details>`;
    } else if (!st.helper)
      html = `<div class="state off">${svg("link", 16)}<div><b>The helper isn’t running</b><span>In the project folder run <code>./bridge/start.sh</code>, then open the app from <code>http://localhost:5174</code>.</span></div></div>`;
    else if (!c || !c.installed)
      html = `<div class="state off">${svg("x", 16)}<div><b>Claude Code isn’t installed</b><span>Install it from claude.com/claude-code, then reload this page.</span></div></div>`;
    else if (!c.loggedIn)
      html = `<div class="state">${svg("key", 16)}<div><b>Sign in with Claude</b><span>Studio uses Claude Code on this computer, which shares your Claude account. If you are already signed in to the Claude desktop app, press Check again. Otherwise sign in on the web.</span></div></div><button type="button" class="btn primary wide" id="aiSignBtn">${svg("sparkles", 16)} Sign in with Claude (web)</button><div class="row end"><button type="button" class="btn" id="aiRecheck">Already signed in? Check again</button></div>`;
    else
      html = `<div class="state ok">${svg("check", 16)}<div><b>Signed in${c.email ? " as " + esc(c.email) : ""}</b><span>Uses your Claude plan through Claude Code on this computer.</span></div></div>
    <label>Model<select id="aiAlias">${AI.ALIASES.map(([v, l]) => `<option value="${v}" ${v === AI.alias() ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    <div class="row end"><button type="button" class="btn primary" id="aiSignTest">Test</button></div>`;
    box.innerHTML = html;
    const cn = $("#aiConnect");
    if (cn)
      cn.onclick = async () => {
        busy(cn, true, "Waiting for you to allow it…");
        apiMsg("");
        try {
          await Helper.connect();
          await AI.refresh();
          apiMsg("Connected to Claude on your computer.", "ok");
          renderAiTabs();
          renderSignin();
          applyAiChange();
        } catch (err) {
          apiMsg(err.message, "bad");
        } finally {
          busy(cn, false);
        }
      };
    const hc = $("#aiHelperCheck");
    if (hc)
      hc.onclick = async () => {
        busy(hc, true, "Checking…");
        await AI.refresh();
        busy(hc, false);
        renderSignin();
      };
    const pb = $("#aiPairBtn");
    if (pb)
      pb.onclick = async () => {
        const code = $("#aiPairCode").value.trim();
        if (!code) {
          apiMsg("Enter the pairing code first.", "bad");
          return;
        }
        busy(pb, true, "Pairing…");
        apiMsg("");
        try {
          await Helper.pair(code);
          await AI.refresh();
          apiMsg("Paired with your computer.", "ok");
          renderAiTabs();
          renderSignin();
          applyAiChange();
        } catch (err) {
          apiMsg(err.message, "bad");
        } finally {
          busy(pb, false);
        }
      };
    const rk = $("#aiRecheck");
    if (rk)
      rk.onclick = async () => {
        busy(rk, true, "Checking…");
        await AI.refresh();
        busy(rk, false);
        renderSignin();
        renderAiTabs();
        applyAiChange();
        if (!AI.status().claude || !AI.status().claude.loggedIn)
          apiMsg(
            "Not signed in yet. Use Sign in with Claude (web), or sign in to Claude Code first.",
            "bad",
          );
      };
    const sb = $("#aiSignBtn");
    if (sb) sb.onclick = () => startSignIn(sb);
    const al = $("#aiAlias");
    if (al)
      al.onchange = (e) => {
        AI.setAlias(e.target.value);
        renderRailCards();
      };
    const tb = $("#aiSignTest");
    if (tb)
      tb.onclick = async () => {
        busy(tb, true, "Asking Claude…");
        apiMsg("Asking Claude to say OK…");
        try {
          await AI.test();
          apiMsg("Connected. Claude answered.", "ok");
        } catch (err) {
          apiMsg(err.message, "bad");
        } finally {
          busy(tb, false);
        }
      };
  }
  async function startSignIn(btn) {
    busy(btn, true, "Opening sign-in…");
    apiMsg("");
    try {
      const r = await AI.signIn();
      apiMsg(
        r.url
          ? "Finish signing in in your browser. If it did not open, use the link below."
          : "Finish signing in in the browser window that opened.",
      );
      if (r.url)
        $("#aiSignin").insertAdjacentHTML(
          "beforeend",
          `<p class="small"><a href="${esc(r.url)}" target="_blank" rel="noopener">Open the sign-in page ↗</a></p>`,
        );
      pollLogin();
    } catch (err) {
      apiMsg(err.message, "bad");
    } finally {
      busy(btn, false);
    }
  }
  function pollLogin() {
    clearInterval(loginPoll);
    let n = 0;
    loginPoll = setInterval(async () => {
      n++;
      const st = await AI.refresh();
      if (st.claude && st.claude.loggedIn) {
        clearInterval(loginPoll);
        apiMsg("Signed in. Claude is ready.", "ok");
        renderSignin();
        renderAiTabs();
        applyAiChange();
      } else if (n > 72) {
        clearInterval(loginPoll);
        apiMsg("Sign-in did not finish. Try again.", "bad");
      }
    }, 2500);
  }
  async function renderVoiceState() {
    const h = await Helper.session(),
      ec = $("#edgeState"),
      el = $("#elState");
    ec.className = "chip " + (h.available && h.edge ? "good" : "");
    ec.textContent = h.available
      ? h.edge
        ? "Ready"
        : "Needs edge-tts"
      : AI.hosted
        ? "Pair the helper"
        : "Needs the helper";
    const on = Voice.eleven.configured();
    el.className = "chip " + (on ? "good" : "");
    el.textContent = on ? "Key saved" : "No key";
    $("#elRemove").hidden = !on;
    $("#elRemember").checked = Voice.eleven.remembered();
    $("#elKey").placeholder = on
      ? "Key saved. Paste a new one to replace it."
      : "Paste your ElevenLabs key";
  }
  function openApi() {
    [dlg, igd, impd, gend].forEach((d) => {
      if (d.open) d.close();
    });
    $("#apiModel").innerHTML = AI.MODELS.map(
      ([id, label]) =>
        `<option value="${id}" ${id === AI.model() ? "selected" : ""}>${label}</option>`,
    ).join("");
    $("#apiKey").value = "";
    $("#apiKey").placeholder = AI.status().hasKey
      ? "Key saved. Paste a new one to replace it."
      : "sk-ant-…";
    $("#apiRemember").checked = AI.remembered();
    $("#elKey").value = "";
    apiMsg("");
    elMsg("");
    renderAiTabs();
    renderSignin();
    renderVoiceState();
    apid.showModal();
    AI.refresh().then(() => {
      renderSignin();
      renderAiTabs();
      renderRailCards();
    });
  }
  $("#aiCard").onclick = openApi;
  $$("#aiTabs [data-mode]").forEach(
    (b) =>
      (b.onclick = () => {
        AI.setMode(b.dataset.mode);
        renderAiTabs();
        apiMsg("");
        renderRailCards();
      }),
  );
  $("#apiTest").onclick = async (e) => {
    const key = $("#apiKey").value.trim(),
      model = $("#apiModel").value,
      remember = $("#apiRemember").checked,
      had = AI.status().hasKey;
    if (!key && !had) {
      apiMsg("Paste your API key first.", "bad");
      return;
    }
    const btn = e.currentTarget;
    busy(btn, true, "Testing…");
    apiMsg("Asking Claude to say OK…");
    try {
      if (key) AI.setKey(key, model, remember);
      else AI.setOptions(model, remember);
      await AI.test();
      apiMsg("Connected. Claude answered.", "ok");
      $("#apiKey").value = "";
      renderAiTabs();
      applyAiChange();
    } catch (err) {
      if (!had && key) AI.clear();
      apiMsg(err.message, "bad");
    } finally {
      busy(btn, false);
    }
  };
  $("#apiRemove").onclick = () => {
    AI.clear();
    apiMsg("Key removed from this browser.");
    renderAiTabs();
    applyAiChange();
  };
  $("#elTest").onclick = async (e) => {
    const key = $("#elKey").value.trim(),
      had = Voice.eleven.configured(),
      remember = $("#elRemember").checked;
    if (!key && !had) {
      elMsg("Paste your ElevenLabs key first.", "bad");
      return;
    }
    const btn = e.currentTarget;
    busy(btn, true, "Testing…");
    elMsg("Checking with ElevenLabs…");
    try {
      if (key) Voice.eleven.setKey(key, remember);
      else Voice.eleven.setRemember(remember);
      const list = await Voice.eleven.test();
      elMsg(
        `Connected. ${list.length} voice${list.length === 1 ? "" : "s"} available.`,
        "ok",
      );
      $("#elKey").value = "";
      renderVoiceState();
      if (onStage("production")) viewProduction();
    } catch (err) {
      if (!had && key) Voice.eleven.clear();
      elMsg(err.message, "bad");
      renderVoiceState();
    } finally {
      busy(btn, false);
    }
  };
  $("#elRemove").onclick = () => {
    Voice.eleven.clear();
    elMsg("Key removed from this browser.");
    renderVoiceState();
    if (onStage("production")) viewProduction();
  };

  /* ---------- the clip library dialog ---------- */
  const clipd = $("#clipsDialog");
  const clipMsg = (t, k) => noteTo("#clipMsg", t, k);
  async function renderClips() {
    const list = await ClipStore.list();
    $("#clipList").innerHTML = list.length
      ? list
          .map(
            (c) => `<div class="clip" data-id="${esc(c.id)}">
      <img src="${esc(c.thumb)}" alt="" class="clipthumb">
      <div class="clipbody">
        <div class="cliphead"><b>${esc(c.name)}</b><span class="muted small">${c.duration}s${c.trimStart ? ` · first ${c.trimStart}s skipped` : ""}${c.trimEnd ? ` · last ${c.trimEnd}s skipped` : ""}${c.analysed ? " · tagged by Claude" : ""}</span><span class="spacer"></span><button type="button" class="linkbtn" data-clipai="${esc(c.id)}" style="margin:0">Tag with Claude</button><button type="button" class="linkbtn danger" data-clipdel="${esc(c.id)}" style="margin:0">Remove</button></div>
        <div class="row">
          <label>Setting <select data-clipf="setting">${ClipStore.SETTINGS.map((s) => `<option ${s === c.setting ? "selected" : ""}>${s}</option>`).join("")}</select></label>
          <label>Characters <select data-clipf="pose">${ClipStore.POSES.map((s) => `<option ${s === c.pose ? "selected" : ""}>${s}</option>`).join("")}</select></label>
          <label>Skip first (s) <input data-clipf="trimStart" type="number" min="0" max="${Math.max(0, Math.floor(c.duration - 2))}" step="0.5" value="${c.trimStart || 0}" style="width:72px"></label>
          <label>Skip last (s) <input data-clipf="trimEnd" type="number" min="0" max="${Math.max(0, Math.floor(c.duration - 2))}" step="0.5" value="${c.trimEnd || 0}" style="width:72px"></label>
        </div>
        <input data-clipf="desc" type="text" maxlength="240" value="${esc(c.desc || "")}" placeholder="What is happening? (Claude can write this)" aria-label="Description">
      </div></div>`,
          )
          .join("")
      : '<p class="muted small">No clips yet. Add some above.</p>';
    $$("#clipList [data-clipf]").forEach(
      (el) =>
        (el.onchange = async () => {
          const id = el.closest(".clip").dataset.id,
            f = el.dataset.clipf;
          await ClipStore.update(id, {
            [f]:
              f === "trimEnd" || f === "trimStart"
                ? Math.max(0, +el.value || 0)
                : el.value,
          });
        }),
    );
    $$("#clipList [data-clipdel]").forEach(
      (b) =>
        (b.onclick = async () => {
          if (!confirm("Remove this clip from the library?")) return;
          await ClipStore.remove(b.dataset.clipdel);
          S.scripts.forEach((sc) => {
            if (sc.clips)
              sc.clips = sc.clips.map((x) =>
                x && x.clip === b.dataset.clipdel ? null : x,
              );
          });
          save();
          renderClips();
        }),
    );
    $$("#clipList [data-clipai]").forEach(
      (b) => (b.onclick = () => analyseOne(b.dataset.clipai, b)),
    );
  }
  async function analyseOne(id, btn) {
    if (!AI.configured()) {
      clipd.close();
      openApi();
      return false;
    }
    const m = clipMetas().find((c) => c.id === id);
    if (!m) return false;
    if (btn) busy(btn, true, "Watching…");
    try {
      const blob = await ClipStore.blob(id),
        r = await Frames.cut(blob, { keep: 8 }),
        o = await AI.analyseClip({
          frames: r.frames,
          name: m.name,
          duration: m.duration,
          settings: ClipStore.SETTINGS,
          poses: ClipStore.POSES,
        });
      await ClipStore.update(id, {
        setting: o.setting,
        pose: o.pose,
        desc: o.desc,
        tags: o.tags,
        mood: o.mood,
        trimEnd: o.trimEnd || m.trimEnd,
        trimStart: o.trimStart || m.trimStart,
        analysed: true,
      });
      return true;
    } catch (err) {
      clipMsg(`${m.name}: ${err.message}`, "bad");
      return false;
    } finally {
      if (btn) busy(btn, false);
    }
  }
  async function addClipFiles(files) {
    clipMsg("");
    let added = 0;
    for (const f of files) {
      try {
        clipMsg(`Adding ${f.name}…`);
        await ClipStore.add(f);
        added++;
        await renderClips();
      } catch (err) {
        clipMsg(err.message, "bad");
      }
    }
    if (added)
      clipMsg(
        `${added} clip${added === 1 ? "" : "s"} added. Press “Let Claude tag every clip” to fill in the places and what happens.`,
        "ok",
      );
  }
  function openClips() {
    [dlg, apid, impd, gend, igd, kbd].forEach((d) => {
      if (d.open) d.close();
    });
    clipMsg("");
    renderClips();
    clipd.showModal();
  }
  $("#clipFile").onchange = (e) => {
    addClipFiles([...e.target.files]);
    e.target.value = "";
  };
  (() => {
    const dz = $("#clipDrop");
    ["dragenter", "dragover"].forEach((ev) =>
      dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.add("over");
      }),
    );
    ["dragleave", "drop"].forEach((ev) =>
      dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.remove("over");
      }),
    );
    dz.addEventListener("drop", (e) =>
      addClipFiles(
        [...e.dataTransfer.files].filter(
          (f) =>
            /^video\//.test(f.type) || /\.(mp4|mov|webm|m4v)$/i.test(f.name),
        ),
      ),
    );
  })();
  $("#clipAnalyse").onclick = async (e) => {
    const btn = e.currentTarget,
      list = await ClipStore.list();
    if (!list.length) {
      clipMsg("Add some clips first.", "bad");
      return;
    }
    if (!AI.configured()) {
      clipd.close();
      openApi();
      return;
    }
    busy(btn, true, "Claude is watching…");
    let ok = 0;
    for (let i = 0; i < list.length; i++) {
      clipMsg(`Watching ${list[i].name} (${i + 1} of ${list.length})…`);
      if (await analyseOne(list[i].id)) ok++;
      await renderClips();
    }
    clipMsg(`Tagged ${ok} of ${list.length} clips.`, ok ? "ok" : "bad");
    busy(btn, false);
  };
  clipd.addEventListener("close", () => {
    if (onStage("production")) viewProduction();
  });
  ClipStore.list().catch(() => {});

  /* Instagram insights, signed in through Composio */
  const igd = $("#igDialog");
  function igMsg(text, kind) {
    const m = $("#igMsg");
    m.textContent = text;
    m.className = "note " + (kind || "");
  }
  function renderIgList() {
    const list = IG.list(),
      act = IG.activeId(),
      st = IG.setup();
    const state = !st.signedIn
      ? `<div class="state">${svg("key", 16)}<div><b>Sign in with Composio</b><span>One click. Composio keeps your Instagram connection so Studio never holds an Instagram token.</span></div></div>`
      : st.connected === false
        ? `<div class="state off">${svg("camera", 16)}<div><b>No Instagram account connected yet</b><span>Press Connect Instagram and sign in to the Business or Creator account you want to read.</span></div></div>`
        : "";
    $("#igStatus").innerHTML =
      state +
      (st.signedIn && st.hiddenCount
        ? `<p class="small muted">${st.hiddenCount} account${st.hiddenCount === 1 ? "" : "s"} removed from Studio. <button type="button" class="linkbtn inline" id="igShowHidden">Show removed accounts</button></p>`
        : "");
    const sh = $("#igShowHidden");
    if (sh)
      sh.onclick = async () => {
        IG.showHidden();
        await igSync();
      };
    $("#igList").innerHTML = list
      .map(
        (
          a,
        ) => `<div class="acctrow"><span class="av">${avatarHtml(a.username, a.avatar)}</span>
    <div><b>@${esc(a.username)}</b><small class="${a.status === "error" ? "badc" : "muted"}">${a.status === "error" ? esc(a.error || "Needs attention") : a.id === act ? "Active" : "Connected"}</small></div>
    <span class="spacer"></span>${a.id === act ? "" : `<button type="button" class="btn sm" data-use="${esc(a.id)}">Use</button>`}<button type="button" class="btn sm danger" data-hide="${esc(a.id)}" title="Take this account out of Studio. It stays connected in Composio.">Remove</button></div>`,
      )
      .join("");
    $$("#igList [data-hide]").forEach(
      (b) =>
        (b.onclick = () => {
          const acct = IG.get(b.dataset.hide);
          if (
            !confirm(
              `Remove @${acct ? acct.username : "this account"} from Studio? It stays connected in Composio; you can bring it back with “Show removed accounts”.`,
            )
          )
            return;
          IG.hide(b.dataset.hide);
          S.insightsAcct = IG.activeId() || "";
          save();
          renderIgList();
          renderRailCards();
        }),
    );
    $$("#igList [data-use]").forEach(
      (b) =>
        (b.onclick = () => {
          IG.setActive(b.dataset.use);
          S.insightsAcct = b.dataset.use;
          save();
          renderIgList();
          renderRailCards();
          if (onStage("compete")) viewCompete();
        }),
    );
    $("#igMain").textContent = !st.signedIn
      ? "Sign in with Composio"
      : st.connected
        ? "Connect another Instagram"
        : "Connect Instagram";
    $("#igMain").classList.toggle("primary", !st.connected || !st.signedIn);
    $("#igCheck").hidden = !st.signedIn;
    $("#igTest").hidden = !st.signedIn;
    $("#igOut").hidden = !st.signedIn;
  }
  async function igSync(quiet) {
    try {
      await IG.sync();
      if (!quiet) igMsg(st_note());
    } catch (err) {
      if (!quiet || !err.needsLogin)
        igMsg(err.message, err.needsLogin ? "" : "bad");
    }
    if (!IG.activeId() && IG.list()[0]) IG.setActive(IG.list()[0].id);
    if (IG.activeId() && !IG.get(S.insightsAcct))
      S.insightsAcct = IG.activeId();
    renderIgList();
    renderRailCards();
  }
  const st_note = () => IG.setup().note || "";
  function openIg() {
    [dlg, apid, impd, gend].forEach((d) => {
      if (d.open) d.close();
    });
    igMsg("");
    renderIgList();
    igd.showModal();
    if (IG.setup().signedIn) igSync();
  }
  $("#igCard").onclick = openIg;
  $("#igCheck").onclick = async (e) => {
    const btn = e.currentTarget;
    busy(btn, true, "Checking…");
    await igSync();
    busy(btn, false);
    if (IG.connected()) igMsg("Instagram is connected.", "ok");
  };
  $("#igMain").onclick = async (e) => {
    const btn = e.currentTarget;
    busy(btn, true, "Opening…");
    igMsg("");
    try {
      if (!IG.setup().signedIn) {
        await IG.signIn(); // leaves this page for Composio, then returns here
        return;
      }
      const url = await IG.link();
      window.open(url, "_blank", "noopener");
      igMsg(
        "Finish signing in to Instagram in the new tab, then press Check again.",
        "ok",
      );
    } catch (err) {
      igMsg(err.message, "bad");
    } finally {
      busy(btn, false);
    }
  };
  $("#igTest").onclick = async (e) => {
    const btn = e.currentTarget,
      ul = $("#igDiag");
    busy(btn, true, "Checking…");
    ul.hidden = false;
    ul.innerHTML = "<li>Running checks…</li>";
    try {
      const steps = await IG.diagnose();
      ul.innerHTML = steps
        .map(
          (x) =>
            `<li class="${x.ok ? "done" : "fail"}">${svg(x.ok ? "check" : "x", 14)} <span><b>${esc(x.label)}</b>${x.detail ? ` · ${esc(x.detail)}` : ""}</span></li>`,
        )
        .join("");
    } finally {
      busy(btn, false);
    }
  };
  $("#igOut").onclick = () => {
    IG.signOut();
    S.insightsAcct = "";
    save();
    $("#igDiag").hidden = true;
    igMsg(
      "Signed out. Studio forgot your Composio sign-in and your accounts. Press Sign in to use a different Composio account.",
      "ok",
    );
    renderIgList();
    renderRailCards();
    if (onStage("analytics")) viewAnalytics();
  };
  igd.addEventListener("close", () => {
    renderRailCards();
    if (onStage("analytics")) viewAnalytics();
    else if (onStage("production") || onStage("calendar")) render();
  });

  /* ---------- wiring ---------- */
  $("#nextBtn").onclick = () => go(S.stage + 1);
  document.addEventListener("keydown", (e) => {
    if (
      /TEXTAREA|INPUT|SELECT/.test(e.target.tagName) ||
      document.querySelector("dialog[open]") ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    )
      return;
    if (onStage("feed") && $("#topReel")) {
      if (e.key === "ArrowRight") {
        $("#saveReel").click();
        return;
      }
      if (e.key === "ArrowLeft") {
        $("#skip").click();
        return;
      }
    }
    if (e.key === "ArrowRight") go(S.stage + 1);
    if (e.key === "ArrowLeft") go(S.stage - 1);
  });
  addEventListener("resize", moveGlider);
  S.scripts.forEach((sc) => {
    if (sc.prod.status === "running") sc.prod = defaultProd();
    if (sc.footage && !sc.cleanChrome) {
      sc.cleanChrome = true;
      sc.style.fx.labels = false;
      sc.style.fx.progress = false;
      sc.style.fx.particles = "none";
    }
    /* graphics belong to the Motion graphics format (or to ticked graphics): other templates keep their own look */
    if (sc.style && sc.style.fx && sc.style.fx.graphic === "auto")
      sc.style.fx.graphic = sc.motion ? "scene" : "none";
  });
  buildNav();
  restoreRenders();
  {
    const v = $("#view");
    v.classList.add("enter");
    setTimeout(() => v.classList.remove("enter"), 1200);
  }
  render();
  let cameBack = false;
  IG.init()
    .then((back) => {
      cameBack = back;
      if (back) toast("Signed in with Composio");
      return IG.setup().signedIn ? IG.sync() : null;
    })
    .catch((err) => {
      if (err && err.message) toast(err.message);
    })
    .then(() => {
      if (IG.activeId() && !IG.get(S.insightsAcct))
        S.insightsAcct = IG.activeId();
      renderRailCards();
      if (onStage("analytics") || onStage("calendar") || onStage("production"))
        render();
      /* load the profile photo and numbers in the background so the photo shows straight away */
      const first = IG.activeId() && IG.get(IG.activeId());
      if (first && !first.hasData && first.status === "idle")
        IG.refresh(first.id, S.igRange)
          .then(() => {
            renderRailCards();
            if (onStage("analytics")) viewAnalytics();
          })
          .catch(() => {});
      if (cameBack && !IG.connected()) openIg();
    });
  AI.orInit()
    .then((back) => {
      if (back) {
        toast("Signed in with OpenRouter");
        renderRailCards();
        openApi();
      }
    })
    .catch((err) => toast(err.message));
  AI.refresh().then(() => {
    renderRailCards();
    if (AI.configured() && onStage("production")) render();
  });
  /* a script handed over by an AI through Studio's MCP server (send_script_to_studio): /#import=<base64url JSON> */
  (function importFromLink() {
    const m = /^#import=([A-Za-z0-9_-]{8,12000})$/.exec(location.hash || "");
    if (!m) return;
    history.replaceState(null, "", location.pathname + location.search);
    try {
      const bin = atob(m[1].replace(/-/g, "+").replace(/_/g, "/"));
      const j = JSON.parse(
        new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))),
      );
      const line = (t, n) =>
        String(t == null ? "" : t)
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, n);
      const hook = line(j.hook, 300),
        body = (Array.isArray(j.body) ? j.body : [])
          .map((b) => line(b, 600))
          .filter(Boolean)
          .slice(0, 20),
        cta = line(j.cta, 300);
      if (j.v !== 1 || !hook || !body.length) throw new Error("bad");
      const blocks = [{ type: "hook", text: hook }]
        .concat(body.map((t) => ({ type: "body", text: t })))
        .concat(cta ? [{ type: "comment", text: cta }] : []);
      addScript(
        scriptFrom(blocks, line(j.title, 120) || "Script from AI", "From AI (MCP)"),
      );
      go(STAGES.findIndex((x) => x.id === "script"));
      toast("Script added from your AI. Check it, then make the video.");
    } catch (e) {
      toast("That script link couldn’t be read.");
    }
  })();
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(moveGlider);
})();
