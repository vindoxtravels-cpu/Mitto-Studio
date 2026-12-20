/* Claude client. Two ways to connect, no matter which you pick the tools behave the same:
 *   • Sign in: the local helper runs YOUR signed-in Claude Code (your Claude plan, no API key).
 *   • API key: your key goes straight from this browser to Anthropic.
 * Powers: script import, scene direction and "make one like this".
 * Other AI directors: OpenRouter (OAuth), and through the helper Codex, Cursor, Antigravity and local model servers.
 */
(() => {
  "use strict";
  const KEY = "rs_ai",
    PREF = "rs_ai_pref",
    URL = "https://api.anthropic.com/v1/messages";
  const MODELS = [
    ["claude-sonnet-5-5", "Sonnet 5.5: balanced (recommended)"],
    ["claude-haiku-5-5", "Haiku 5.5: fastest and cheapest"],
    ["claude-opus-5-5", "Opus 5.5: best quality, costs more"],
  ];
  const ALIASES = [
    ["sonnet", "Sonnet: balanced (recommended)"],
    ["haiku", "Haiku: fastest"],
    ["opus", "Opus: best quality, uses more of your plan"],
  ];
  const MOTIFS = [
    "chart",
    "coin",
    "flame",
    "bolt",
    "target",
    "clock",
    "heart",
    "check",
  ];
  /* "Sign in with Claude" runs Claude Code on your own computer, so it can only work from localhost. */
  const HOSTED = !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  /* AI tools on your own computer that the helper can ask (bridge/providers.py) */
  const TOOLS = { cursor: "Cursor", antigravity: "Antigravity", local: "Local model" };
  const state = {
    tool: {}, // id -> the last status the helper reported
    toolModel: {}, // id -> chosen model
    mode: HOSTED ? "key" : "signin", // a deployed site starts on the API key until it is paired with the helper
    key: "",
    model: MODELS[0][0],
    alias: "sonnet",
    remembered: false,
    ready: false,
    claude: null,
    orKey: "",
    orModel: "",
    codex: null,
    codexReady: false,
    cx: { provider: "openai", base: "", model: "" }, // "Any LLM": any OpenAI-compatible provider
    cxKey: "",
    cxRemember: false,
  };
  /* Any LLM that speaks the OpenAI chat format. Model names change often, so none is picked for you: type one or
   * press "List models". Local ones (Ollama, LM Studio) need no key. */
  const CX_PROVIDERS = [
    {
      id: "openai",
      name: "OpenAI (ChatGPT)",
      base: "https://api.openai.com/v1",
      hint: "gpt-…",
    },
    {
      id: "gemini",
      name: "Google Gemini",
      base: "https://generativelanguage.googleapis.com/v1beta/openai",
      hint: "gemini-…",
    },
    {
      id: "groq",
      name: "Groq",
      base: "https://api.groq.com/openai/v1",
      hint: "llama-…",
    },
    {
      id: "deepseek",
      name: "DeepSeek",
      base: "https://api.deepseek.com/v1",
      hint: "deepseek-chat",
    },
    {
      id: "mistral",
      name: "Mistral",
      base: "https://api.mistral.ai/v1",
      hint: "mistral-…",
    },
    {
      id: "xai",
      name: "xAI Grok",
      base: "https://api.x.ai/v1",
      hint: "grok-…",
    },
    {
      id: "together",
      name: "Together AI",
      base: "https://api.together.xyz/v1",
      hint: "meta-llama/…",
    },
    {
      id: "perplexity",
      name: "Perplexity",
      base: "https://api.perplexity.ai",
      hint: "sonar",
    },
    {
      id: "ollama",
      name: "Ollama on this computer",
      base: "http://localhost:11434/v1",
      hint: "llama3.1",
      local: true,
    },
    {
      id: "lmstudio",
      name: "LM Studio on this computer",
      base: "http://localhost:1234/v1",
      hint: "the loaded model",
      local: true,
    },
    {
      id: "custom",
      name: "Other (OpenAI-compatible URL)",
      base: "",
      hint: "model name",
    },
  ];
  const CX_KEY = "rs_cx_key";
  const cxProvider = () =>
    CX_PROVIDERS.find((p) => p.id === state.cx.provider) || CX_PROVIDERS[0];
  const cxBase = () =>
    String(state.cx.base || cxProvider().base || "").replace(/\/+$/, "");
  /* https anywhere, or plain http only to this computer */
  function cxBaseOk(b) {
    try {
      const u = new window.URL(b);
      return (
        (u.protocol === "https:" && u.hostname.includes(".")) ||
        (u.protocol === "http:" &&
          /^(localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname))
      );
    } catch (e) {
      return false;
    }
  }
  const cxLocal = () => {
    try {
      return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(
        new window.URL(cxBase()).hostname,
      );
    } catch (e) {
      return false;
    }
  };
  const OR_KEY = "rs_or_key",
    OR_PENDING = "rs_or_pending",
    OR_BASE = "https://openrouter.ai";

  class AIError extends Error {
    constructor(m, info) {
      super(m);
      this.name = "AIError";
      Object.assign(this, info || {});
    }
  }

  (function load() {
    try {
      const p = JSON.parse(localStorage.getItem(PREF) || "{}");
      if (p.mode) state.mode = p.mode;
      if (p.model) state.model = p.model;
      if (p.alias) state.alias = p.alias;
      if (p.orModel) state.orModel = p.orModel;
      if (p.toolModel) state.toolModel = p.toolModel;
      if (p.cx && typeof p.cx === "object")
        state.cx = Object.assign(state.cx, {
          provider: String(p.cx.provider || "openai"),
          base: String(p.cx.base || ""),
          model: String(p.cx.model || ""),
        });
    } catch (e) {
      /* storage blocked */
    }
    try {
      state.orKey = localStorage.getItem(OR_KEY) || "";
    } catch (e) {
      /* storage blocked */
    }
    try {
      const k = localStorage.getItem(CX_KEY) || sessionStorage.getItem(CX_KEY);
      if (k) {
        state.cxKey = k;
        state.cxRemember = !!localStorage.getItem(CX_KEY);
      }
    } catch (e) {
      /* storage blocked */
    }
    for (const store of [sessionStorage, localStorage]) {
      try {
        const s = store.getItem(KEY);
        if (s) {
          state.key = JSON.parse(s).key || "";
          state.remembered = store === localStorage;
          return;
        }
      } catch (e) {
        /* storage blocked */
      }
    }
  })();
  function persist() {
    try {
      localStorage.setItem(
        PREF,
        JSON.stringify({
          mode: state.mode,
          model: state.model,
          alias: state.alias,
          orModel: state.orModel,
          toolModel: state.toolModel,
          cx: state.cx,
        }),
      );
      sessionStorage.removeItem(KEY);
      localStorage.removeItem(KEY);
      if (state.key)
        (state.remembered ? localStorage : sessionStorage).setItem(
          KEY,
          JSON.stringify({ key: state.key }),
        );
    } catch (e) {
      /* storage blocked */
    }
  }

  function friendly(status, msg) {
    if (status === 401)
      return "Claude rejected the API key. Check that you copied it fully (it starts with sk-ant-).";
    if (status === 403) return "This API key is not allowed to use that model.";
    if (status === 404)
      return "That model name was not found for your account. Pick another model.";
    if (status === 429)
      return "Claude says you are sending too many requests. Wait a minute and try again.";
    if (status === 529 || status === 503)
      return "Claude is busy right now. Try again in a moment.";
    if (status === 400 && /credit|balance/i.test(msg))
      return "Your Anthropic account is out of credit. Add credit at console.anthropic.com.";
    return msg || "Claude returned an error (HTTP " + status + ").";
  }
  function extractJson(text) {
    const a = text.indexOf("{"),
      b = text.lastIndexOf("}");
    if (a < 0 || b < a)
      throw new AIError("Claude replied in an unexpected format. Try again.");
    try {
      return JSON.parse(text.slice(a, b + 1));
    } catch (e) {
      throw new AIError("Claude replied in an unexpected format. Try again.");
    }
  }

  /* ---------- connection state ---------- */
  const toolReady = (id) =>
    !!(state.tool[id] && state.tool[id].installed && state.tool[id].loggedIn);
  /** The model to ask: the one chosen, if the tool still offers it, else the first (Claude models are listed first). */
  function toolModel(id) {
    const rows = (state.tool[id] && state.tool[id].models) || [],
      saved = state.toolModel[id];
    return rows.some((m) => m.id === saved) ? saved : rows[0] ? rows[0].id : "";
  }
  async function refreshTool(id) {
    try {
      state.tool[id] = await Helper.call("/api/tool/" + id + "/status");
    } catch (e) {
      state.tool[id] = null;
    }
  }
  async function refresh() {
    const s = await Helper.session(true);
    if (!s.available) {
      state.claude = null;
      state.ready = false;
      state.codex = null;
      state.codexReady = false;
      state.tool = {};
      return status();
    }
    /* only the tool in use: some of these take a few seconds to answer */
    if (TOOLS[state.mode]) await refreshTool(state.mode);
    try {
      const cx = await Helper.call("/api/codex/status");
      state.codex = cx;
      state.codexReady = !!(cx.installed && cx.loggedIn);
    } catch (e) {
      state.codex = null;
      state.codexReady = false;
    }
    try {
      const c = await Helper.call("/api/claude/status");
      state.claude = c;
      state.ready = !!(c.installed && c.loggedIn);
      /* a deployed site that has just been paired with a signed-in helper uses it unless you chose an API key */
      if (HOSTED && state.ready && !state.key && state.mode === "key")
        state.mode = "signin";
    } catch (e) {
      state.claude = null;
      state.ready = false;
    }
    return status();
  }
  function status() {
    const h = Helper.info();
    return {
      mode: state.mode,
      ready: configured(),
      helper: !!(h && h.available),
      reachable: !!(h && h.reachable),
      paired: !!(h && h.paired),
      claude: state.claude,
      codex: state.codex,
      tool: state.tool,
      hasKey: !!state.key,
      orConnected: !!state.orKey,
      orModel: state.orModel,
      alias: state.alias,
      model: state.model,
    };
  }
  const configured = () =>
    TOOLS[state.mode]
      ? toolReady(state.mode)
      : state.mode === "signin"
        ? state.ready
        : state.mode === "codex"
          ? state.codexReady
          : state.mode === "openrouter"
            ? !!state.orKey
            : state.mode === "compat"
              ? !!state.cx.model &&
                cxBaseOk(cxBase()) &&
                (!!state.cxKey || cxLocal())
              : !!state.key;
  const label = () =>
    TOOLS[state.mode]
      ? TOOLS[state.mode] +
        (toolModel(state.mode)
          ? " · " + toolModel(state.mode).split("|").pop().split("/").pop()
          : "")
      : state.mode === "codex"
        ? "Codex"
        : state.mode === "openrouter"
          ? "OpenRouter · " + (state.orModel || "pick a model").split("/").pop()
          : state.mode === "compat"
            ? cxProvider().name.split(" (")[0] +
              " · " +
              (state.cx.model || "pick a model").split("/").pop()
            : state.mode === "signin"
              ? state.claude && state.claude.email
                ? "Signed in · " + state.alias
                : "Signed in with Claude"
              : state.model;

  /* ---------- one request ---------- */
  async function viaHelper(system, user) {
    try {
      return (
        await Helper.call("/api/claude/ask", {
          method: "POST",
          body: { system, user, model: state.alias },
        })
      ).text;
    } catch (e) {
      throw new AIError(e.message, { offline: e.offline, status: e.status });
    }
  }
  async function viaCodex(system, user) {
    try {
      return (
        await Helper.call("/api/codex/ask", {
          method: "POST",
          body: { system, user },
        })
      ).text;
    } catch (e) {
      throw new AIError(e.message, { offline: e.offline, status: e.status });
    }
  }
  async function viaTool(system, user, max, images) {
    const id = state.mode;
    try {
      return (
        await Helper.call("/api/tool/" + id + "/ask", {
          method: "POST",
          body: { system, user, max, images, model: toolModel(id) },
        })
      ).text;
    } catch (e) {
      throw new AIError(e.message, { offline: e.offline, status: e.status });
    }
  }
  async function needTool() {
    const id = state.mode;
    if (toolReady(id)) return;
    await refresh();
    if (!toolReady(id))
      throw new AIError(
        id === "local"
          ? "Start a model server on your computer first."
          : "Sign in with " + TOOLS[id] + " first.",
        { nokey: true },
      );
  }
  async function viaKey(system, user, max, images) {
    let res;
    const content =
      images && images.length
        ? [
            ...images.map((data) => ({
              type: "image",
              source: { type: "base64", media_type: "image/jpeg", data },
            })),
            { type: "text", text: user },
          ]
        : user;
    try {
      res = await fetch(URL, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": state.key,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: state.model,
          max_tokens: max,
          system,
          messages: [{ role: "user", content }],
        }),
      });
    } catch (e) {
      throw new AIError("Could not reach Claude. Check your connection.", {
        network: true,
      });
    }
    let j;
    try {
      j = await res.json();
    } catch (e) {
      throw new AIError(
        "Unexpected reply from Claude (HTTP " + res.status + ").",
      );
    }
    if (!res.ok || j.type === "error")
      throw new AIError(friendly(res.status, j.error && j.error.message), {
        status: res.status,
      });
    return (j.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");
  }
  /** One request to any OpenAI-compatible provider (OpenAI, Gemini, Groq, DeepSeek, Mistral, Ollama…). */
  async function cxFetch(path, body) {
    const base = cxBase();
    if (!cxBaseOk(base))
      throw new AIError(
        "Set the provider's address (https://…, or http://localhost for a model on this computer).",
        { nokey: true },
      );
    const headers = { "content-type": "application/json" };
    if (state.cxKey) headers.authorization = "Bearer " + state.cxKey;
    try {
      return await fetch(
        base + path,
        body
          ? { method: "POST", headers, body: JSON.stringify(body) }
          : { headers },
      );
    } catch (e) {
      throw new AIError(
        cxLocal()
          ? "Couldn't reach the model on this computer. Check it is running, and for Ollama start it with OLLAMA_ORIGINS set to this site's address."
          : `${cxProvider().name} didn't answer from the browser. Check the address, or use OpenRouter, which reaches most models from here.`,
        { offline: true },
      );
    }
  }
  async function viaCompat(system, user, max, images) {
    if (!state.cx.model)
      throw new AIError(
        "Type a model name for " + cxProvider().name + " first.",
        { nokey: true },
      );
    const content =
      images && images.length
        ? [
            { type: "text", text: user },
            ...images.map((data) => ({
              type: "image_url",
              image_url: { url: "data:image/jpeg;base64," + data },
            })),
          ]
        : user;
    const body = {
      model: state.cx.model,
      messages: [
        { role: "system", content: system },
        { role: "user", content },
      ],
      max_tokens: max,
    };
    let res = await cxFetch("/chat/completions", body);
    let j = await res.json().catch(() => ({}));
    /* newer OpenAI models take max_completion_tokens instead of max_tokens */
    if (
      res.status === 400 &&
      /max_tokens|max_completion_tokens/i.test(JSON.stringify(j))
    ) {
      delete body.max_tokens;
      body.max_completion_tokens = max;
      res = await cxFetch("/chat/completions", body);
      j = await res.json().catch(() => ({}));
    }
    if (!res.ok) {
      const m = (j.error && (j.error.message || j.error)) || j.message || "";
      throw new AIError(
        res.status === 401 || res.status === 403
          ? `${cxProvider().name} rejected the API key.`
          : res.status === 404
            ? `${cxProvider().name} doesn't have the model “${state.cx.model}”. Press List models to see yours.`
            : res.status === 429
              ? `${cxProvider().name} says you're over your limit or out of credit. Try again later.`
              : `${cxProvider().name}: ${String(m || "error " + res.status).slice(0, 200)}`,
        { status: res.status, nokey: res.status === 401 },
      );
    }
    const msg = j.choices && j.choices[0] && j.choices[0].message;
    const text = msg
      ? typeof msg.content === "string"
        ? msg.content
        : Array.isArray(msg.content)
          ? msg.content.map((c) => c.text || "").join("")
          : ""
      : "";
    if (!text.trim())
      throw new AIError(
        "The model returned an empty answer. Try again or pick another model.",
      );
    return text;
  }
  /** The models a provider offers (GET /models), names only. */
  async function cxModels() {
    const res = await cxFetch("/models");
    const j = await res.json().catch(() => ({}));
    if (!res.ok)
      throw new AIError(
        res.status === 401 || res.status === 403
          ? `${cxProvider().name} rejected the API key.`
          : `${cxProvider().name} didn't list its models (error ${res.status}). Type the model name instead.`,
        { status: res.status },
      );
    const rows = Array.isArray(j.data)
      ? j.data
      : Array.isArray(j.models)
        ? j.models
        : [];
    return rows
      .map((m) => String(m.id || m.name || "").replace(/^models\//, ""))
      .filter(Boolean)
      .sort();
  }
  /** One request through OpenRouter (any model it offers, billed to your OpenRouter credits). */
  async function viaOpenRouter(system, user, max, images) {
    if (!state.orModel)
      throw new AIError("Pick a model for OpenRouter first.", { nokey: true });
    if (!(images && images.length))
      return orCall(state.orModel, system, user, max);
    /* Pictures only work on models that can see them. A text-only model rejects them (or ignores them), so use the
     * best vision model OpenRouter offers for the frames instead of failing. */
    let rows = [];
    try {
      rows = await orModels();
    } catch (e) {
      /* the list is optional here */
    }
    const known = rows.find((m) => m.id === state.orModel),
      isFree = (known && known.free) || /:free$/.test(state.orModel);
    /* someone on a free model must never be billed by a quiet switch to a paid one: use a free vision model, or none */
    const fallback = rows.length
      ? isFree
        ? (rows.find((m) => m.free && m.vision) || { id: "" }).id
        : pickDefaultModel(rows)
      : "";
    if (known && !known.vision) {
      if (fallback && fallback !== state.orModel)
        return orCall(fallback, system, user, max, images);
      return orCall(state.orModel, system, user, max); // text only: this model cannot see the frames
    }
    try {
      return await orCall(state.orModel, system, user, max, images);
    } catch (e) {
      const unseen =
        /image|vision|modalit|multimodal|input|support/i.test(
          e.message || "",
        ) ||
        e.status === 404 ||
        e.status === 400 ||
        /empty answer/i.test(e.message || "");
      if (!unseen) throw e;
      if (fallback && fallback !== state.orModel)
        return orCall(fallback, system, user, max, images);
      if (isFree) return orCall(state.orModel, system, user, max);
      throw e;
    }
  }
  /** One request; a free model that is busy, rate limited or has no provider right now is swapped for another free one. */
  async function orCall(model, system, user, max, images) {
    try {
      return await orCallOnce(model, system, user, max, images);
    } catch (e) {
      const busy =
        [429, 404, 500, 502, 503].includes(e.status) ||
        /empty answer/i.test(e.message || "");
      let rows = [];
      try {
        rows = await orModels();
      } catch (e2) {
        /* no list, no alternatives */
      }
      const me = rows.find((m) => m.id === model),
        free = (me && me.free) || /:free$/.test(model);
      if (!busy || !free) throw e;
      const alts = rows
        .filter(
          (m) =>
            m.free && m.id !== model && (!images || !images.length || m.vision),
        )
        .slice(0, 3);
      for (const alt of alts) {
        try {
          return await orCallOnce(alt.id, system, user, max, images);
        } catch (e3) {
          /* try the next free model */
        }
      }
      throw new AIError(
        e.message +
          " Every free model is busy right now. Wait a minute, or pick another free model.",
        { status: e.status },
      );
    }
  }
  async function orCallOnce(model, system, user, max, images) {
    const content =
      images && images.length
        ? [
            ...images.map((data) => ({
              type: "image_url",
              image_url: { url: "data:image/jpeg;base64," + data },
            })),
            { type: "text", text: user },
          ]
        : user;
    let res;
    try {
      res = await fetch(OR_BASE + "/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer " + state.orKey,
          "X-Title": "VVISA Studio",
        },
        body: JSON.stringify({
          model,
          max_tokens: max,
          messages: [
            { role: "system", content: system },
            { role: "user", content },
          ],
        }),
      });
    } catch (e) {
      throw new AIError("Could not reach OpenRouter. Check your connection.", {
        network: true,
      });
    }
    let j = null;
    try {
      j = await res.json();
    } catch (e) {
      /* not json */
    }
    if (!res.ok || !j || j.error) {
      const msg = (j && j.error && (j.error.message || j.error)) || "";
      if (res.status === 401)
        throw new AIError(
          "OpenRouter rejected the sign-in. Sign in with OpenRouter again.",
          { status: 401, nokey: true },
        );
      if (res.status === 402)
        throw new AIError(
          "This model needs OpenRouter credits. Pick a free model (tick Free models only), or add credits at openrouter.ai/credits.",
          { status: 402 },
        );
      if (
        res.status === 404 ||
        /no endpoints|not a valid model/i.test(String(msg))
      )
        throw new AIError(
          "OpenRouter has no available provider for that model right now. Pick another model.",
          { status: 404 },
        );
      if (res.status === 429)
        throw new AIError(
          "OpenRouter says you are sending too many requests. Wait a minute and try again.",
          { status: 429 },
        );
      throw new AIError(
        String(msg).slice(0, 300) ||
          "OpenRouter returned an error (HTTP " + res.status + ").",
        { status: res.status },
      );
    }
    const m = j.choices && j.choices[0] && j.choices[0].message;
    const text = !m
      ? ""
      : Array.isArray(m.content)
        ? m.content.map((p) => p.text || "").join("")
        : String(m.content || "");
    if (!text)
      throw new AIError(
        "The model returned an empty answer. Try again or pick another model.",
      );
    return text;
  }
  async function ask({ system, user, max = 1500, json = false }) {
    if (TOOLS[state.mode]) {
      await needTool();
      const t = await viaTool(system, user, max);
      return json ? extractJson(t) : t;
    }
    if (state.mode === "signin") {
      if (!state.ready) {
        await refresh();
        if (!state.ready)
          throw new AIError("Sign in with Claude first.", { nokey: true });
      }
    } else if (state.mode === "codex") {
      if (!state.codexReady) {
        await refresh();
        if (!state.codexReady)
          throw new AIError("Sign in with Codex first.", { nokey: true });
      }
    } else if (state.mode === "openrouter") {
      if (!state.orKey)
        throw new AIError("Sign in with OpenRouter first.", { nokey: true });
    } else if (state.mode === "compat") {
      if (!configured())
        throw new AIError(
          "Finish setting up your LLM first (provider, key and model).",
          { nokey: true },
        );
    } else if (!state.key)
      throw new AIError("Add your Claude API key first.", { nokey: true });
    const text =
      state.mode === "signin"
        ? await viaHelper(system, user)
        : state.mode === "codex"
          ? await viaCodex(system, user)
          : state.mode === "openrouter"
            ? await viaOpenRouter(system, user, max)
            : state.mode === "compat"
              ? await viaCompat(system, user, max)
              : await viaKey(system, user, max);
    return json ? extractJson(text) : text;
  }

  /** Like ask(), but Claude also sees images (JPEG frames as base64). */
  async function askVision({ system, user, images, max = 3500, json = false }) {
    if (TOOLS[state.mode]) {
      await needTool();
      const t = await viaTool(system, user, max, images);
      return json ? extractJson(t) : t;
    }
    if (state.mode === "signin") {
      if (!state.ready) {
        await refresh();
        if (!state.ready)
          throw new AIError("Sign in with Claude first.", { nokey: true });
      }
    } else if (state.mode === "openrouter") {
      if (!state.orKey)
        throw new AIError("Sign in with OpenRouter first.", { nokey: true });
    } else if (state.mode === "compat") {
      if (!configured())
        throw new AIError(
          "Finish setting up your LLM first (provider, key and model).",
          { nokey: true },
        );
    } else if (state.mode === "codex")
      throw new AIError(
        "Codex can't look at pictures. Choose Claude or OpenRouter (a model marked 👁) for this.",
      );
    else if (!state.key)
      throw new AIError("Connect Claude first.", { nokey: true });
    let text;
    if (state.mode === "signin") {
      try {
        text = (
          await Helper.call("/api/claude/vision", {
            method: "POST",
            body: { system, user, images, model: state.alias },
          })
        ).text;
      } catch (e) {
        throw new AIError(e.message, { offline: e.offline, status: e.status });
      }
    } else if (state.mode === "openrouter")
      text = await viaOpenRouter(system, user, max, images);
    else if (state.mode === "compat")
      text = await viaCompat(system, user, max, images);
    else text = await viaKey(system, user, max, images);
    return json ? extractJson(text) : text;
  }

  /* ---------- Sign in with OpenRouter (OAuth PKCE): a key of your own, billed to your OpenRouter credits ---------- */
  const b64u = (bytes) =>
    btoa(String.fromCharCode(...new Uint8Array(bytes)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  async function orSignIn() {
    const verifier = b64u(crypto.getRandomValues(new Uint8Array(32))),
      st = b64u(crypto.getRandomValues(new Uint8Array(12))),
      challenge = b64u(
        await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(verifier),
        ),
      );
    sessionStorage.setItem(OR_PENDING, JSON.stringify({ verifier, state: st }));
    const u = new window.URL(OR_BASE + "/auth"); // (URL is the name of the Anthropic address in this file)
    u.searchParams.set("callback_url", location.origin + "/");
    u.searchParams.set("code_challenge", challenge);
    u.searchParams.set("code_challenge_method", "S256");
    u.searchParams.set("state", st);
    u.searchParams.set("key_label", "VVISA Studio");
    location.assign(u.toString());
  }
  /** Finish a sign-in when OpenRouter sends the browser back with ?code=… Returns true if it handled one. */
  async function orInit() {
    const q = new URLSearchParams(location.search),
      code = q.get("code"),
      st = q.get("state");
    if (!code || !st) return false;
    let p = null;
    try {
      p = JSON.parse(sessionStorage.getItem(OR_PENDING) || "null");
    } catch (e) {
      p = null;
    }
    if (!p || p.state !== st) return false; // not ours
    sessionStorage.removeItem(OR_PENDING);
    history.replaceState(null, "", location.pathname);
    let res;
    try {
      res = await fetch(OR_BASE + "/api/v1/auth/keys", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          code,
          code_verifier: p.verifier,
          code_challenge_method: "S256",
        }),
      });
    } catch (e) {
      throw new AIError("Could not reach OpenRouter to finish signing in.");
    }
    const j = await res.json().catch(() => ({}));
    if (!res.ok || !j.key)
      throw new AIError(
        (j.error && (j.error.message || j.error)) ||
          "OpenRouter did not give a key. Try signing in again.",
      );
    state.orKey = j.key;
    try {
      localStorage.setItem(OR_KEY, j.key);
    } catch (e) {
      /* storage blocked */
    }
    state.mode = "openrouter";
    persist();
    return true;
  }
  /** Use an OpenRouter API key you made yourself (openrouter.ai/keys): checked with OpenRouter, then kept in this browser. */
  async function orSetKey(key) {
    key = String(key || "").trim();
    if (!/^sk-or-[A-Za-z0-9_\-]{10,}$/.test(key))
      throw new AIError(
        "That doesn't look like an OpenRouter key. It starts with sk-or-.",
      );
    let res;
    try {
      res = await fetch(OR_BASE + "/api/v1/key", {
        headers: { authorization: "Bearer " + key },
      });
    } catch (e) {
      throw new AIError("Could not reach OpenRouter to check the key.");
    }
    if (res.status === 401 || res.status === 403)
      throw new AIError(
        "OpenRouter rejected that key. Check that you copied all of it and that it is not revoked.",
      );
    if (!res.ok)
      throw new AIError(
        "OpenRouter could not check the key (HTTP " +
          res.status +
          "). Try again.",
      );
    state.orKey = key;
    try {
      localStorage.setItem(OR_KEY, key);
    } catch (e) {
      /* storage blocked */
    }
    state.mode = "openrouter";
    persist();
    return true;
  }
  function orSignOut() {
    state.orKey = "";
    try {
      localStorage.removeItem(OR_KEY);
    } catch (e) {
      /* storage blocked */
    }
    if (state.mode === "openrouter") state.mode = HOSTED ? "key" : "signin";
    persist();
  }
  let orList = null;
  /** The models OpenRouter offers: those that can see pictures first (the director can then watch reference videos). */
  async function orModels() {
    if (orList) return orList;
    let j;
    try {
      j = await (await fetch(OR_BASE + "/api/v1/models")).json();
    } catch (e) {
      throw new AIError(
        "Could not load OpenRouter's model list. Check your connection.",
        { network: true },
      );
    }
    const first = [
      "anthropic",
      "openai",
      "google",
      "x-ai",
      "meta-llama",
      "mistralai",
      "deepseek",
      "qwen",
    ];
    const rows = (j.data || [])
      .filter(
        (m) =>
          m &&
          m.id &&
          !/:extended$/.test(m.id) &&
          /* chat models only: music, image and audio generators also list a price of zero */
          (!m.architecture ||
            !Array.isArray(m.architecture.output_modalities) ||
            m.architecture.output_modalities.every((x) => x === "text")),
      )
      .map((m) => {
        const mods = (m.architecture && m.architecture.input_modalities) || [];
        return {
          id: m.id,
          name: m.name || m.id,
          vision: mods.includes("image"),
          free:
            /:free$/.test(m.id) ||
            (!!m.pricing &&
              m.pricing.prompt !== undefined &&
              +m.pricing.prompt === 0 &&
              +m.pricing.completion === 0),
          created: m.created || 0,
          vendor: m.id.split("/")[0],
        };
      })
      .filter((m) => first.includes(m.vendor) || m.free)
      .sort((a, b) => {
        const ra = first.indexOf(a.vendor),
          rb = first.indexOf(b.vendor);
        return (ra < 0 ? 99 : ra) - (rb < 0 ? 99 : rb) || b.created - a.created;
      });
    return (orList = rows);
  }
  /** The model chosen for someone who has not picked one: a free one when OpenRouter offers any, so nothing is billed. */
  const pickDefaultModel = (rows) => {
    const free = rows.filter((m) => m.free);
    const fv = free.filter((m) => m.vision);
    /* openrouter/free picks whichever free model is available, so a busy one never blocks you */
    const auto = free.find((m) => m.id === "openrouter/free");
    if (auto) return auto.id;
    if (fv.length || free.length) return (fv[0] || free[0]).id;
    const a = rows.filter((m) => m.vendor === "anthropic" && m.vision);
    return (
      a.find((m) => /sonnet/i.test(m.id)) ||
      a[0] ||
      rows.find((m) => m.vision) ||
      rows[0] || { id: "" }
    ).id;
  };

  const arr = (v) =>
    Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : [];
  const SYS =
    "You are a short-form video scriptwriter. You reply with only a JSON object, no prose and no code fences.";
  const DSYS =
    "You are a motion designer and illustrator for short vertical videos. You reply with only a JSON object, no prose and no code fences.";

  /** Turn a caption or transcript into a fresh script in the creator's own words. */
  /** Scripts written by itself from what has worked: each one follows a hook pattern chosen by the learning loop and comes with
   * several candidate hooks. `plan` = [{ id, label, guide, example }], one per script. */
  async function autoScripts({
    niche,
    docs,
    brand,
    topic,
    plan,
    winners,
    avoid,
  }) {
    const notes = (docs || [])
      .map(
        (d, i) =>
          `### Note ${i + 1}: ${d.title}\n${String(d.text).slice(0, 6000)}`,
      )
      .join("\n\n")
      .slice(0, 20000);
    const n = plan.length;
    const j = await ask({
      json: true,
      max: Math.min(4000, 900 * n + 500),
      system: SYS,
      user: `Write ${n} different spoken scripts for short vertical videos${niche ? " for " + niche : ""}.
${notes ? "Use ONLY the facts in the knowledge base below. Never invent prices, statistics, names, dates or guarantees that are not in the notes; if a number is missing, write the idea without a number.\n" : "There are no notes, so write evergreen, useful advice and do not state any statistic, price or guarantee as a fact.\n"}${brand && brand.audience ? "Audience: " + brand.audience + "\n" : ""}${brand && brand.tone ? "Tone: " + brand.tone + "\n" : ""}${topic ? "Focus on this idea or angle: " + topic + "\n" : ""}
HOOK PATTERNS, one per script (the hook is the most important line, because it decides whether people keep watching):
${plan.map((p, i) => `Script ${i + 1}: ${p.label}. ${p.guide} Shape, not wording: "${p.example}"`).join("\n")}
${winners && winners.length ? "Hooks that earned this creator the most engagement (learn what they have in common; never copy them):\n" + winners.map((h) => "- " + h).join("\n") + "\n" : ""}${avoid && avoid.length ? "Do not repeat or closely resemble these recent hooks:\n" + avoid.map((h) => "- " + h).join("\n") + "\n" : ""}
Rules: for each script give FIVE different candidate hooks, all following that script's pattern, each ONE line under 12 words, concrete, spoken, about the viewer, no filler such as "Hey" or "Today". Body: 4 to 7 lines, each ONE idea under 20 words, building on the strongest hook. End with one comment call-to-action line (for example: Comment "GUIDE" and follow for more). Plain text only, no emojis or hashtags.
Return {"scripts": [{"title": "...", "hooks": ["...","...","...","...","..."], "body": ["..."], "comment": "..."}]}.
${notes ? "\nKNOWLEDGE BASE:\n" + notes : ""}`,
    });
    const list = (Array.isArray(j.scripts) ? j.scripts : []).filter(
      (x) => x && (arr(x.hooks).length || x.hook),
    );
    if (!list.length)
      throw new AIError("Claude did not return any scripts. Try again.");
    return list.slice(0, n).map((x, i) => ({
      pattern: plan[i].id,
      title: String(x.title || "").trim(),
      hooks: arr(x.hooks).length ? arr(x.hooks) : [String(x.hook).trim()],
      body: arr(x.body),
      comment: String(x.comment || "").trim(),
    }));
  }
  /** Scripts written only from the user's own notes (their knowledge base). Resolves an array of { title, hook, body, comment }. */
  async function fromKnowledge({ docs, brand, topic, count, niche }) {
    const notes = docs
      .map(
        (d, i) =>
          `### Note ${i + 1}: ${d.title}\n${String(d.text).slice(0, 8000)}`,
      )
      .join("\n\n")
      .slice(0, 24000);
    const n = Math.max(1, Math.min(5, count || 3));
    const j = await ask({
      json: true,
      max: Math.min(4000, 700 * n + 500),
      system: SYS,
      user: `Write ${n} different spoken scripts for short vertical videos${niche ? " for " + niche : ""}, using ONLY the facts in the knowledge base below. Never invent prices, statistics, names, dates or guarantees that are not in the notes; if a number is missing, write the idea without a number. Each script takes a different angle.
${brand && brand.audience ? "Audience: " + brand.audience + "\n" : ""}${brand && brand.tone ? "Tone: " + brand.tone + "\n" : ""}${topic ? "Focus on this idea or angle: " + topic + "\n" : ""}Rules for each script: the hook is ONE line, under 12 words, with a number from the notes or a bold claim the notes support. Each body line is ONE idea, under 20 words. 4 to 7 body lines. End with one comment call-to-action line (for example: Comment "GUIDE" and follow for more). Plain text only, no emojis or hashtags.
Return {"scripts": [{"title": "...", "hook": "...", "body": ["..."], "comment": "..."}]}.

KNOWLEDGE BASE:
${notes}`,
    });
    const list = (Array.isArray(j.scripts) ? j.scripts : []).filter(
      (x) => x && x.hook,
    );
    if (!list.length)
      throw new AIError("Claude did not return any scripts. Try again.");
    return list.slice(0, n).map((x) => ({
      title: String(x.title || "").trim(),
      hook: String(x.hook).trim(),
      body: arr(x.body),
      comment: String(x.comment || "").trim(),
    }));
  }
  async function scriptFromText({ text, niche }) {
    const j = await ask({
      json: true,
      max: 1400,
      system: SYS,
      user: `Rewrite this reel's caption or transcript as a spoken script for a short vertical video${niche ? " for " + niche : ""}. Keep the same idea and structure but use completely original wording; do not copy sentences.
Rules: the hook is ONE line, under 12 words, with a number or a bold claim. Each body line is ONE idea, under 20 words. End with one comment call-to-action line (for example: Comment "GUIDE" and follow for more). 4 to 7 body lines. Plain text only, no emojis or hashtags.
Return {"title": "...", "hook": "...", "body": ["..."], "comment": "..."}.

SOURCE TEXT:
${String(text).slice(0, 6000)}`,
    });
    if (!j.hook) throw new AIError("Claude did not return a hook. Try again.");
    return {
      title: String(j.title || "").trim(),
      hook: String(j.hook).trim(),
      body: arr(j.body),
      comment: String(j.comment || "").trim(),
    };
  }

  /** Choose icons, emphasis words, style and effects for each scene. */
  /** Watch a cartoon clip (a handful of frames) and describe it so scenes can be matched to it. */
  async function analyseClip({ frames, name, duration, settings, poses }) {
    const j = await askVision({
      json: true,
      max: 900,
      images: frames.map((f) => f.jpeg),
      system:
        "You describe cartoon video clips for a video editor. You reply with only a JSON object, no prose and no code fences.",
      user: `These ${frames.length} frames come from a cartoon clip called "${name}", ${Math.round(duration)} seconds long, in time order. Frame times in seconds: ${frames.map((f) => f.t).join(", ")}.
Describe it for an editor who will pick it as footage for a script.
- "setting": one of ${settings.join(" | ")}.
- "pose": what the characters mostly do, one of ${poses.join(" | ")}.
- "desc": one sentence: who is there, where, what the joke or situation is. No quotes of on-screen captions.
- "tags": 4 to 8 lowercase keywords an editor might search for (place, objects, mood, topic such as visa, documents, interview, refund).
- "mood": one word (funny, tense, calm, awkward…).
- "hasEndCard": true if the last frames are a logo or call-to-action card instead of the cartoon scene, else false.
- "endCardStart": if hasEndCard, the second where that card starts (use the frame times), else 0.
- "titleUntil": if a big title or caption is burnt into the top of the first frames, the second where it disappears (use the frame times), else 0.
Return {"setting":"...","pose":"...","desc":"...","tags":["..."],"mood":"...","hasEndCard":false,"endCardStart":0,"titleUntil":0}.`,
    });
    return {
      setting: settings.includes(j.setting) ? j.setting : "other",
      pose: poses.includes(j.pose) ? j.pose : "mixed",
      desc: String(j.desc || "").slice(0, 240),
      tags: arr(j.tags)
        .map((t) => String(t).toLowerCase().slice(0, 24))
        .slice(0, 8),
      mood: String(j.mood || "").slice(0, 20),
      trimStart:
        Number(j.titleUntil) > 0 && Number(j.titleUntil) < duration / 2
          ? Math.round(Number(j.titleUntil) * 10) / 10
          : 0,
      trimEnd:
        j.hasEndCard &&
        Number(j.endCardStart) > 1 &&
        Number(j.endCardStart) < duration
          ? Math.round((duration - Number(j.endCardStart)) * 10) / 10
          : 0,
    };
  }
  /** Choose which clip each scene should show, and where in the clip to start. */
  async function pickClips({ scenes, clips, title }) {
    const lib = clips
      .map(
        (c) =>
          `- id ${c.id}: "${c.name}" · setting ${c.setting} · characters ${c.pose} · ${Math.round(c.usable)} s usable · ${c.desc || "no description"} · tags ${(c.tags || []).join(", ")}`,
      )
      .join("\n");
    const j = await ask({
      json: true,
      max: 900 + scenes.length * 60,
      system: SYS,
      user: `You are the editor of a funny cartoon short titled "${title}". Pick the cartoon clip that should play behind each scene of the script. Match the place and situation the line talks about (beach, metro, street or bus stand, interview window, court, kitchen…). Use different clips for neighbouring scenes when the library allows it, but keep a joke's setup and punchline in the same clip. "start" is the second of the clip to start from (between 0 and its usable length minus 2).
CLIP LIBRARY:
${lib}
SCENES:
${scenes.map((t, i) => `${i}. ${t}`).join("\n")}
Return {"scenes":[{"clip":"<id>","start":0,"why":"..."}]} with exactly ${scenes.length} entries in order.`,
    });
    return (Array.isArray(j.scenes) ? j.scenes : []).map((x) => ({
      clip: String((x && x.clip) || ""),
      start: Math.max(0, Number(x && x.start) || 0),
      why: String((x && x.why) || "").slice(0, 120),
    }));
  }

  /** The director: reads the script, and optionally a reference video and the clip library, and sets the whole look.
   * `catalog` describes every effect so Claude can use all of them. */
  async function direct({
    title,
    blocks,
    themes,
    fx,
    catalog,
    presets,
    format,
    clips,
    frames,
    refNote,
  }) {
    const scenes = blocks
      .map((b, i) => `${i}. [${b.type}] ${b.text}`)
      .join("\n");
    const lib =
      clips && clips.length
        ? "CARTOON CLIPS the video can show behind the scenes:\n" +
          clips
            .map(
              (c) =>
                `- id ${c.id}: ${c.setting} · ${c.pose} · ${Math.round(c.usable)} s · ${c.desc || c.name} · ${(c.tags || []).join(", ")}`,
            )
            .join("\n") +
          "\n"
        : "";
    const G = catalog.graphics || null,
      beatAsk = G
        ? `"beats": the scene's line cut into 1 to 3 short pieces in order, about 3 to 7 words each (1 to 2 seconds of speech), copying the words exactly so the pieces together are the whole line. For each piece give "text"; "graphic", the one big animated graphic that shows what THIS piece says, from: ${G.hero.join(", ")} (choose it from the meaning of the words, not at random: a figure gets counter, donut or gauge, two things set against each other get compare, a process or list gets steps, process or checklist, dates get timeline or calendar, countries get flags, money gets money, growth gets bars or trend, a bold claim gets headline or callout; never the same graphic in two pieces in a row; "none" only when the words alone are stronger); "small", 0 to 2 supporting graphics from: ${G.small.join(", ")}; "focus", the one word in the piece the graphic lands on as it is spoken; "enter", how it comes in: ${G.enters.join(", ")}. Keep the cuts fast and on the meaning, like a punchy reel. `
        : "";
    const body = `Direct the visuals for this short vertical video titled "${title}"${format ? ` (format: ${format})` : ""}.
You are the art director and motion designer. Choose a coherent look; do not pick randomly. Make the hook land hardest, keep the middle varied but consistent, and make the last scene feel like a call to action.
${frames && frames.length ? `A REFERENCE VIDEO is shown as ${frames.length} frames in time order${refNote ? " (" + refNote + ")" : ""}. Match its motion style: where the caption sits, how words are emphasised, what graphics move, how scenes change, the colours, light or dark. Describe what you matched in "styleNote".\n` : ""}${refNote && !(frames && frames.length) ? "STYLE NOTE FROM A REFERENCE VIDEO TO MATCH: " + refNote + "\n" : ""}
PER SCENE give: "motif" (an icon from ${catalog.motifs.join(", ")} or "none"), "emphasis" (1 to 3 words from that scene's text to mark), ${clips && clips.length ? `"clip" (a clip id from the library, matching the place the line talks about) and "start" (second to start from), ` : ""}${beatAsk}and "why" (a few words).
OVERALL give: "theme" (one of ${themes.join(" | ")}), "pace" (Calm | Balanced | Punchy), "fx" using only these allowed values: ${JSON.stringify(fx)}, and "switches": the on/off effects to turn ON from ${catalog.switches.join(", ")} (the rest stay off).
Notes on the effects:
${catalog.notes}
${presets && presets.length ? "Ready-made presets (you may start from one, then adjust): " + presets.join(", ") + ".\n" : ""}${lib}SCENES:
${scenes}
Return {"scenes":[{"motif":"...","emphasis":["..."],${G ? '"beats":[{"text":"...","graphic":"...","small":["..."],"focus":"...","enter":"..."}],' : ""}"clip":"","start":0,"why":"..."}],"theme":"...","pace":"...","fx":{"caption":"...","transition":"...","camera":"...","particles":"...","layout":"...","mark":"...","annot":"...","graphic":"...","orbit":"...","look":"..."},"switches":["..."],"styleNote":"one or two sentences on the look you chose and why"} with exactly ${blocks.length} scenes in order.`;
    const j =
      frames && frames.length
        ? await askVision({
            json: true,
            max: G ? Math.min(8000, 2200 + blocks.length * 280) : 2200,
            images: frames.map((f) => f.jpeg),
            system: SYS,
            user: body,
          })
        : await ask({
            json: true,
            max: G ? Math.min(8000, 2200 + blocks.length * 280) : 2200, // room for the beats of every line
            system: SYS,
            user: body,
          });
    return {
      scenes: Array.isArray(j.scenes) ? j.scenes : [],
      theme: j.theme,
      pace: j.pace,
      fx: j.fx || {},
      switches: Array.isArray(j.switches) ? j.switches.map(String) : [],
      styleNote: String(j.styleNote || "").slice(0, 400),
    };
  }

  /** The motion designer: Claude groups the lines into sets (one idea each), then draws every set as layers the app
   * animates on the spoken words. `theme` = { name, bg, fg, ac, ac2 }, `kit` = ReelVideo.DESIGN. Returns { sets }. */
  async function design({ title, blocks, theme, kit, onStatus }) {
    const lines = blocks.map((b, i) => ({ i, type: b.type, text: String(b.text || "").trim() })).filter((b) => b.text);
    if (!lines.length) return { sets: [] };
    const say = (m) => onStatus && onStatus(m);
    const script = lines.map((b) => `${b.i}. [${b.type}] ${b.text}`).join("\n");
    const pal = `background ${theme.bg}, text ${theme.fg}, accent ${theme.ac}, second accent ${theme.ac2} (the "${theme.name}" template)`;
    say("Claude is planning the scenes…");
    const board = await ask({
      json: true,
      max: 2500,
      system: DSYS,
      user: `Plan the motion graphics for a short vertical video titled "${title}". The voice reads these lines in order:
${script}

Group consecutive lines into SETS. A set is one idea shown as one designed scene that builds up while its lines are spoken (usually one line, at most three short lines that belong together). The call to action is its own set.
For each set give:
- "lines": the line numbers it covers, in order (every line in exactly one set)
- "bg": "dark" or "light". Change it when a new idea starts, like a chapter change.
- "label": a 2 to 5 word chapter heading in plain words (it is shown small at the bottom), or "" for the call to action
- "numeral": a short number to show huge and faint in the background: the step number, or a number the lines say; "" if none fits
- "idea": two or three sentences describing the picture: which concrete objects appear (documents, cards, phones, money, calendars, planes, buildings, simple people, charts...), what each stands for, and how they change on which words (something lands, counts up, is stamped, moves, gets crossed out). Show what the words MEAN, as a visual metaphor a viewer gets instantly. Reuse an object across sets when the story continues.
The colours are ${pal}.
Return {"sets":[{"lines":[0],"bg":"dark","label":"...","numeral":"...","idea":"..."}]}`,
    });
    const used = new Set();
    const plan = (Array.isArray(board.sets) ? board.sets : [])
      .map((s) => ({
        lines: (Array.isArray(s.lines) ? s.lines : []).map(Number).filter((n) => lines.some((l) => l.i === n) && !used.has(n) && used.add(n)),
        bg: s.bg === "light" ? "light" : "dark",
        label: String(s.label || "").slice(0, 48),
        numeral: String(s.numeral || "").slice(0, 4),
        idea: String(s.idea || "").slice(0, 900),
      }))
      .filter((s) => s.lines.length)
      .slice(0, 16);
    lines.forEach((l) => {
      if (!used.has(l.i)) plan.push({ lines: [l.i], bg: "dark", label: "", numeral: "", idea: "" });
    });
    plan.sort((a, b) => a.lines[0] - b.lines[0]);
    const [SW, SH] = kit.stage;
    const drawSet = async (set, k) => {
      const own = lines.filter((l) => set.lines.includes(l.i));
      const j = await ask({
        json: true,
        max: 7000,
        system: DSYS,
        user: `You are the motion designer for one scene of a short vertical video titled "${title}".
Whole script, for context:
${script}

THIS SCENE covers line${own.length > 1 ? "s" : ""} ${own.map((l) => l.i).join(", ")}:
${own.map((l) => `"${l.text}"`).join("\n")}
Plan for it: ${set.idea || "show what the words mean"}
Background: ${set.bg}. Colours: ${pal}. On a ${set.bg} background use colours that stand out against it.

Design the scene as LAYERS on a stage ${SW} wide and ${SH} tall (x right, y down; the captions are shown above the stage, so never repeat the sentence as text). Every layer comes in exactly as one word of these lines is spoken, so the picture builds up with the voice: something new should happen about every second.
Layer fields: "id"; "type"; "x","y" = the CENTRE of the layer on the stage; "w","h" = its size; "rot" = tilt in degrees (small tilts like -8 to 8 look lively); "z" = stacking order; "in": {"at": a word from these lines copied exactly (add "#2" for its second time), "fx": one of ${kit.enters.join(", ")}, "dur": seconds, 0.3 to 0.8}; "idle": how it keeps moving once in, one of ${kit.idles.join(", ")}; optional "out": {"at": word, "fx": one of ${kit.exits.join(", ")}} to make room later.
Types:
- "svg": an illustration you draw, in "svg": a complete <svg viewBox='0 0 w h'>…</svg> with the same w and h as the layer. Use single quotes for every attribute so it fits in the JSON string.
- "counter": a number that rolls up like an odometer, in a chunky 3D box: "from", "to", "prefix" (like "₹" or "$"), "suffix" (a short unit like "days"), "label" (2 to 4 words under it), "size" (font size, 110 to 190), optional "count": {"at": word, "dur": seconds}. Use one for EVERY number the lines say.
- "text": a short bold word or two (not the caption): "text", "size" (40 to 90), "box" (a colour behind it, "ac" or a hex such as "#ef4444" for a warning), "color". Good for stamps like "REFUSED" with in.fx "stamp".
- "arrow": a curved arrow that draws itself: "from":[x,y], "to":[x,y], "bend" (-0.5 to 0.5), "width".
- "bar": a progress bar that fills: "value" 0 to 1, "label", with "w" and "h" (h about 30).
"acts" (optional): later moments on later words: {"at": word, "do": one of ${kit.acts.join(", ")}, "id": layer id}. move takes "to":[x,y]; scale takes "to"; count takes "to" (a counter's next number); focus moves the camera onto a layer ("scale" 1.1 to 1.3) and unfocus goes back; dim fades a layer back when the story moves on; hide takes it away ("fx" like out); burst sprays small squares from a layer.

HOW THE DRAWINGS MUST LOOK (they are what makes the video good):
- Chunky, glossy, slightly 3D flat illustration, like premium app icons and stickers: big simple shapes, rounded corners, linear gradients from light at the top to darker at the bottom, a darker copy of the main shape 8 to 14 units lower behind it for thickness, one soft white highlight. No thin outlines, no tiny details, no photo realism.
- Use the template colours plus white and at most two helper colours (green for right, red for wrong, gold for money). Short labels inside an svg are fine (bold, 18 to 34 units, font-family 'Inter, Arial, sans-serif'), but keep words few.
- No <image>, <use>, <foreignObject>, <script>, links, external fonts or CSS. Gradients and filters are fine; give their ids a prefix unique to this layer.
- Usually 3 to 6 layers. The main object is big (about 260 to 420 wide). Keep every layer inside x 30 to ${SW - 30} and y 30 to ${SH - 30} and lay them out so they do not cover each other, unless one is stamped on another on purpose.
- Never invent facts: no prices, dates, names or figures that the script does not say.
Return {"layers":[...],"acts":[...]}`,
      });
      say(`Claude drew scene ${k + 1} of ${plan.length}`);
      return Object.assign({}, set, {
        layers: Array.isArray(j.layers) ? j.layers.slice(0, 14) : [],
        acts: Array.isArray(j.acts) ? j.acts.slice(0, 30) : [],
      });
    };
    say(`Claude is drawing ${plan.length} scenes…`);
    const out = new Array(plan.length);
    let next = 0,
      failed = 0;
    /* three scenes at a time; a scene that fails keeps the ready-made graphics */
    await Promise.all(
      [0, 1, 2].map(async () => {
        while (next < plan.length) {
          const k = next++;
          try {
            out[k] = await drawSet(plan[k], k);
          } catch (e) {
            failed++;
            if (e && e.nokey) throw e;
          }
        }
      }),
    );
    const sets = out.filter((s) => s && s.layers.length).map(({ idea, ...s }) => s);
    if (!sets.length) throw new AIError("Claude could not design the scenes. Try again.");
    return { sets, failed };
  }

  /** The Day plan style: for every line, the day it is about, a short heading for the top of the screen, which ready-made
   * graphic shows it and the words on that graphic. `kinds` = DayPlan.KINDS. Returns { lines: [{ day, label, kind, items,
   * value, prefix, unit }] } in the order of the blocks (empty objects for empty lines). */
  async function dayplan({ title, blocks, kinds }) {
    const lines = blocks.map((b, i) => ({ i, type: b.type, text: String(b.text || "").trim() })).filter((b) => b.text);
    if (!lines.length) return { lines: [] };
    const j = await ask({
      json: true,
      max: 2500,
      system: DSYS,
      user: `A short vertical video titled "${title}" shows a plan day by day (or step by step). The voice reads these lines:
${lines.map((b) => `${b.i}. [${b.type}] ${b.text}`).join("\n")}

For EVERY line give:
- "i": its number
- "day": the day of the plan the line is about (0 for the intro before day one; the last day for the call to action). If the script names no days, number the body lines as steps 1, 2, 3...
- "label": a 2 to 4 word heading for the top of the screen, in plain words, like "PICK THE RIGHT VISA" or "YOUR MONEY STORY" (never the whole sentence)
- "kind": the graphic that shows the line best, one of: ${kinds.join(", ")}. calendar = the days of the plan as tiles (good for the intro); bars = 2 to 5 options or things in a list, each a chunky bar; chart = one number the line says, with columns climbing; docs = 2 or 3 papers to prepare; talk = speaking to someone (an interview, a call); bar = one action that gets done; cta = the call to action
- "items": the words on the graphic: for bars the options (1 to 3 words each, at most 5), for docs the papers (at most 3), for cta the offer in a few words; otherwise []
- for chart only: "value" (the number), "prefix" (like "₹" or "$", or ""), "unit" (a short unit like "months", or "")
Use only what the line says: never invent numbers, names, prices or documents.
Return {"lines":[{"i":0,"day":0,"label":"...","kind":"calendar","items":[]}]}`,
    });
    const out = blocks.map(() => ({}));
    (Array.isArray(j.lines) ? j.lines : []).forEach((x) => {
      const i = Number(x && x.i);
      if (!Number.isInteger(i) || !out[i] || !lines.some((l) => l.i === i)) return;
      const day = Number(x.day);
      out[i] = {
        day: Number.isFinite(day) && day >= 0 ? Math.min(99, Math.round(day)) : null,
        label: String(x.label || "").slice(0, 30),
        kind: kinds.includes(x.kind) ? x.kind : null,
        items: Array.isArray(x.items) ? x.items.map((v) => String(v).slice(0, 22)).filter(Boolean).slice(0, 5) : [],
        value: x.value != null && x.value !== "" && isFinite(+x.value) ? +x.value : null,
        prefix: String(x.prefix || "").slice(0, 3),
        unit: String(x.unit || "").slice(0, 12),
      };
    });
    if (!out.some((x) => x.kind || x.label)) throw new AIError("Claude could not plan the days. Try again.");
    return { lines: out };
  }

  /** Write a new script that follows the structure of a reel that performed well. */
  async function fromReference({ reference, topic, niche, humour }) {
    const r = reference,
      stats = ["views", "likes", "comments", "shares", "saves"]
        .filter((k) => r[k])
        .map((k) => `${k}: ${r[k]}`)
        .join(", ");
    const j = await ask({
      json: true,
      max: 1500,
      system: SYS,
      user: `A reel did well${niche ? ' in the niche "' + niche + '"' : ""}. Study its structure (how the hook works, the pacing, how it ends) and write a NEW script on ${topic ? 'the topic "' + topic + '"' : "a closely related new topic"} that uses the same structure with completely original wording. Do not reuse its sentences.
REFERENCE CAPTION: ${String(r.caption || r.title || "").slice(0, 3000)}
REFERENCE RESULTS: ${stats || "unknown"}${r.why && r.why.length ? "\nWHY IT WORKED: " + r.why.join("; ") : ""}
${humour ? "This is COMEDY. Write the jokes themselves, not a summary: a setup hook, body lines that escalate beat by beat, and a punchline as the last body line. Every line is something that is said or shown as a subtitle. Never describe the action in the third person.\n" : ""}Rules: ONE-line hook under 12 words; 4 to 7 body lines of one idea each (under 20 words); a final comment call-to-action. Plain text, no emojis.
Return {"title":"...","hook":"...","body":["..."],"comment":"...","rationale":"one sentence on what structure you reused"}.`,
    });
    if (!j.hook) throw new AIError("Claude did not return a hook. Try again.");
    return {
      title: String(j.title || "").trim(),
      hook: String(j.hook).trim(),
      body: arr(j.body),
      comment: String(j.comment || "").trim(),
      rationale: String(j.rationale || "").trim(),
    };
  }

  /** Watch a reel as frames (plus its speech and caption), write the script and describe every frame. */
  async function reelToScript({
    frames,
    transcript,
    caption,
    duration,
    rewrite,
    themes,
    fx,
    niche,
    humour,
  }) {
    const times = frames
      .map((f, i) => `${i + 1}) ${Number(f.t).toFixed(1)}s`)
      .join("   ");
    const segs =
      transcript && transcript.segments && transcript.segments.length
        ? transcript.segments
            .map((x) => `[${x.start}s to ${x.end}s] ${x.text}`)
            .join("\n")
        : "";
    const j = await askVision({
      json: true,
      max: 4000,
      images: frames.map((f) => f.jpeg),
      system:
        "You are a short-form video analyst and scriptwriter. You reply with only a JSON object, no prose and no code fences.",
      user: `You are watching a short vertical video (a Reel)${niche ? ' in the niche "' + niche + '"' : ""}, ${duration ? Math.round(duration) + " seconds long, " : ""}shown as ${frames.length} frames in time order. A frame was cut wherever the picture changes, plus evenly spaced ones. The images are in this order, with their times:
${times}
${caption ? "CAPTION: " + String(caption).slice(0, 2500) : "There is no caption."}
${segs ? "SPEECH (auto-transcribed, may contain small errors):\n" + segs.slice(0, 5000) : "No speech was transcribed (the video may have no speech)."}

Do this:
1. "breakdown": one entry per frame, in order: "t" (its time in seconds), "visual" (what is shown, in one short sentence) and "text" (any on-screen text, copied exactly, or "").
2. ${humour ? "This is a COMEDY / HUMOUR video. Write its script as the jokes themselves, NOT a summary of what happens. Every line is something a viewer would hear or read on screen at that moment: the dialogue, the narration, the subtitles, the caption gag. Keep the comic structure beat by beat: the hook is the setup line, each body line is the next beat (the escalation, the misdirection, the callback), and the LAST body line is the punchline. Keep the voice, timing and attitude of the original; keep lines short (under 14 words); never describe the action in the third person (no 'a man walks in and...'). If a beat is purely visual, write the short on-screen line a creator would add for it. Add a final comment call-to-action only if the original has one." : "Write the script a creator would use to make this video: ONE hook line, body lines (one idea each, under 20 words) and ONE final comment call-to-action. The lines are what the viewer hears or reads, in the speaker's voice, never a description or summary of the video (do not write 'the video shows' or 'this reel is about'). If the on-screen text or the speech spells out the script, follow it. Otherwise infer it from the visuals."}
3. ${rewrite ? "Use completely original wording: same idea, structure and pacing, but do not copy any sentence from the video." : "Stay faithful to the wording on screen and in the speech."}
4. "style": the look that best matches this video. theme must be one of: ${themes.join(" | ")}. pace is Calm, Balanced or Punchy. effects must use only these values: ${JSON.stringify(fx)}.
Return {"title":"...","hook":"...","body":["..."],"comment":"...","breakdown":[{"t":0,"visual":"...","text":"..."}],"style":{"theme":"...","pace":"...","fx":{"caption":"...","transition":"...","camera":"...","particles":"..."}},"notes":"one sentence on what the video is about"}`,
    });
    if (!j.hook)
      throw new AIError(
        "Claude could not find a script in that video. Try pasting the caption too.",
      );
    const bd = Array.isArray(j.breakdown)
      ? j.breakdown.map((b, i) => ({
          t: Number(b.t) || (frames[i] ? frames[i].t : 0),
          visual: String(b.visual || "").slice(0, 260),
          text: String(b.text || "").slice(0, 260),
        }))
      : [];
    return {
      title: String(j.title || "").trim(),
      hook: String(j.hook).trim(),
      body: arr(j.body),
      comment: String(j.comment || "").trim(),
      breakdown: bd,
      style: j.style || {},
      notes: String(j.notes || "").trim(),
    };
  }

  async function test() {
    const t = await ask({
      system: "Reply with the single word OK.",
      user: "ping",
      max: 10,
    });
    return /ok/i.test(t);
  }

  /* ---------- story brief: hook + storyline -> a structured production blueprint (the dialogue is the source of truth) ---------- */
  const GRAPHICS = ["comparison", "number", "steps", "timeline", "map", "question", "list", "quote", "none"];
  const ORIGINS = ["user", "material", "unverified"];
  const wordCount = (t) => (String(t).match(/[^\s]+/g) || []).length;
  /** Clean what Claude returned into a blueprint with times worked out from the dialogue. wps = words spoken per second. */
  function blueprintFrom(j, o = {}) {
    const wps = o.wps || 2.6,
      motifs = o.motifs || MOTIFS;
    let t = 0;
    const scenes = (Array.isArray(j.scenes) ? j.scenes : [])
      .map((s) => {
        const dialogue = String(s.dialogue || "").replace(/\s+/g, " ").trim(),
          words = wordCount(dialogue),
          spoken = words / wps,
          planned = Math.max(1, +s.seconds || 0) || Math.max(1.5, spoken + 0.5),
          dur = Math.max(planned, spoken + 0.3),
          kw = arr(s.keywords).filter((k) => dialogue.toLowerCase().includes(k.toLowerCase())),
          c = s.character && typeof s.character === "object" ? s.character : {};
        const out = {
          purpose: String(s.purpose || "").trim().slice(0, 60),
          dialogue,
          silent: !dialogue,
          visual: String(s.visual || "").trim().slice(0, 300),
          graphic: GRAPHICS.includes(s.graphic) ? s.graphic : "none",
          keywords: kw.slice(0, 3),
          motif: motifs.includes(s.motif) ? s.motif : "",
          camera: String(s.camera || "").trim().slice(0, 40),
          transition: String(s.transition || "").trim().slice(0, 40),
          sfx: (Array.isArray(s.sfx) ? s.sfx : []).map((x) => String(x && x.what ? x.what : x).trim()).filter(Boolean).slice(0, 3),
          character: {
            use: !!c.use,
            position: ["left", "right", "center", "corner"].includes(c.position) ? c.position : "",
            action: String(c.action || "").trim().slice(0, 80),
          },
          start: Math.round(t * 10) / 10,
          seconds: Math.round(dur * 10) / 10,
          words,
          tooLong: spoken > planned * 1.15, // the words need longer than the time the scene was given
        };
        t += dur;
        out.end = Math.round(t * 10) / 10;
        return out;
      })
      .filter((s) => s.dialogue || s.visual);
    scenes.forEach((s, i) => (s.id = "s" + (i + 1)));
    return {
      title: String(j.title || "").trim().slice(0, 90),
      summary: String(j.summary || "").trim().slice(0, 300),
      facts: (Array.isArray(j.facts) ? j.facts : [])
        .map((f) => ({
          text: String(typeof f === "string" ? f : (f && f.text) || "").trim().slice(0, 240),
          origin: ORIGINS.includes(f && f.origin) ? f.origin : "unverified",
        }))
        .filter((f) => f.text)
        .slice(0, 12),
      scenes,
      duration: Math.round(t * 10) / 10,
    };
  }
  const BRIEF_RULES = `RULES
- The user's hook and storyline are the message. Keep their meaning and wording where they are good; do not change what they are saying.
- Write the EXACT words the narrator says in each scene ("dialogue"): natural, conversational, plain, for the audience and tone given. Never describe the visuals instead of speaking. A scene with no narration has an empty dialogue and is an intentional pause.
- Use only as many scenes as the story needs (usually 4 to 8). The first scene is the hook; the last carries the call to action. Do not pad.
- About 2.6 spoken words per second: choose "seconds" so the words fit without rushing.
- FACTS: only use facts the user gave, facts in the SOURCE MATERIAL, or facts that are very well known. Never invent statistics, prices, dates, names or sources. List the facts you rely on in "facts", each with "origin": "user", "material" or "unverified" (anything you are not sure comes from the user or material). If a number is not given, write the idea without a number.
- For each scene pick what the picture shows: "graphic" is one of ${GRAPHICS.join(", ")} (use comparison for two things set against each other, number for a figure, steps for a process, timeline for a sequence, map for places, question for a question; none if no graphic helps), "keywords" (1 to 3 words copied exactly from the dialogue to highlight), "motif" (an icon from ${MOTIFS.join(", ")} or ""), "visual" (one sentence), "camera" and "transition" (short words), "sfx" (0 to 2 short sound ideas, only where they help the story), and "character": {"use": true|false, "position": "left|right|center|corner", "action": "..."} only when a presenter helps.
Return {"title":"...","summary":"one sentence","facts":[{"text":"...","origin":"user"}],"scenes":[{"purpose":"hook","dialogue":"...","seconds":3,"graphic":"none","keywords":["..."],"motif":"","visual":"...","camera":"...","transition":"...","sfx":["..."],"character":{"use":false,"position":"","action":""}}]}.`;
  const briefText = (b) =>
    [
      b.hook && "HOOK: " + b.hook,
      b.storyline && "STORYLINE: " + b.storyline,
      b.topic && "TOPIC: " + b.topic,
      b.message && "MAIN MESSAGE: " + b.message,
      b.audience && "AUDIENCE: " + b.audience,
      b.tone && "TONE: " + b.tone,
      b.duration && "TARGET LENGTH: about " + b.duration + " seconds",
      b.cta && "CALL TO ACTION: " + b.cta,
      b.dialogue && "DIALOGUE THE USER WANTS KEPT:\n" + b.dialogue,
    ]
      .filter(Boolean)
      .join("\n");
  /** The whole blueprint from a brief. brief = { hook, storyline, topic, audience, tone, duration, cta, dialogue }, material = text the user pasted. */
  async function story({ brief, material, wps }) {
    if (!String(brief.hook || "").trim() && !String(brief.storyline || "").trim() && !String(brief.topic || "").trim())
      throw new AIError("Write a hook, a storyline or a topic first.");
    const j = await ask({
      json: true,
      max: 3500,
      system: SYS,
      user: `Plan a short vertical explainer video and write its full spoken dialogue.\n\n${briefText(brief)}\n\n${
        material && material.trim()
          ? "SOURCE MATERIAL (the user's own; facts from here have origin \"material\"):\n" + material.trim().slice(0, 12000) + "\n\n"
          : "There is no source material. Studio cannot browse the web, so do not claim anything was researched.\n\n"
      }${BRIEF_RULES}`,
    });
    const bp = blueprintFrom(j, { wps });
    if (!bp.scenes.length) throw new AIError("Claude did not return any scenes. Try again.");
    return bp;
  }
  /** Rewrite ONE scene (everything else stays). instruction = what to change, or "" for a fresh take. */
  async function storyScene({ brief, blueprint, index, instruction, material, wps }) {
    const s = blueprint.scenes[index],
      others = blueprint.scenes
        .map((x, i) => `${i + 1}. [${x.purpose}] ${x.dialogue || "(silent)"}`)
        .join("\n");
    const j = await ask({
      json: true,
      max: 1200,
      system: SYS,
      user: `A short video has these scenes:\n${others}\n\n${briefText(brief)}\n${material && material.trim() ? "\nSOURCE MATERIAL:\n" + material.trim().slice(0, 8000) + "\n" : ""}\nRewrite ONLY scene ${index + 1} (purpose: ${s.purpose || "-"}). ${instruction ? "Change: " + instruction : "Give a fresh version."} Keep it fitting between scene ${index} and scene ${index + 2}, do not repeat other scenes, and use no facts that are not in the brief or material.\nReturn {"scenes":[ONE scene object]} in this shape: {"purpose":"...","dialogue":"...","seconds":3,"graphic":"none","keywords":[],"motif":"","visual":"...","camera":"...","transition":"...","sfx":[],"character":{"use":false,"position":"","action":""}}`,
    });
    const one = blueprintFrom({ scenes: j.scenes || [j] }, { wps }).scenes[0];
    if (!one) throw new AIError("Claude did not return that scene. Try again.");
    return one;
  }

  window.AI = {
    CX_PROVIDERS,
    cx: () => ({
      provider: state.cx.provider,
      base: state.cx.base,
      model: state.cx.model,
      hasKey: !!state.cxKey,
      remembered: state.cxRemember,
      defaultBase: cxProvider().base,
      local: cxLocal(),
    }),
    setCx(o) {
      if (o.provider != null) {
        state.cx.provider = CX_PROVIDERS.some((p) => p.id === o.provider)
          ? o.provider
          : "custom";
        state.cx.base = "";
      }
      if (o.base != null)
        state.cx.base =
          String(o.base).trim() === cxProvider().base
            ? ""
            : String(o.base).trim();
      if (o.model != null) state.cx.model = String(o.model).trim();
      persist();
    },
    setCxKey(key, remember) {
      state.cxKey = String(key || "").trim();
      state.cxRemember = !!remember;
      try {
        localStorage.removeItem(CX_KEY);
        sessionStorage.removeItem(CX_KEY);
        if (state.cxKey)
          (state.cxRemember ? localStorage : sessionStorage).setItem(
            CX_KEY,
            state.cxKey,
          );
      } catch (e) {
        /* storage blocked */
      }
    },
    cxModels,
    cxBaseOk,
    MODELS,
    ALIASES,
    MOTIFS,
    AIError,
    configured,
    label,
    status,
    refresh,
    hosted: HOSTED,
    mode: () => state.mode,
    setMode(m) {
      state.mode =
        m === "key" ||
        m === "openrouter" ||
        m === "codex" ||
        m === "compat" ||
        TOOLS[m]
          ? m
          : "signin";
      persist();
    },
    TOOLS,
    refreshTool,
    toolModel,
    setToolModel(id, model) {
      state.toolModel[id] = String(model || "");
      persist();
    },
    toolLogin: (id) =>
      Helper.call("/api/tool/" + id + "/login", { method: "POST", body: {} }),
    orSignIn,
    orSetKey,
    codexLogin: () =>
      Helper.call("/api/codex/login", { method: "POST", body: {} }),
    orInit,
    orSignOut,
    orModels,
    pickDefaultModel,
    orModel: () => state.orModel,
    orConnected: () => !!state.orKey,
    setOrModel(id) {
      state.orModel = String(id || "").trim();
      persist();
    },
    alias: () => state.alias,
    setAlias(a) {
      state.alias = a;
      persist();
    },
    model: () => state.model,
    remembered: () => state.remembered,
    setKey(key, model, remember) {
      state.key = String(key || "").trim();
      state.model = model || state.model;
      state.remembered = !!remember;
      persist();
    },
    setOptions(model, remember) {
      state.model = model || state.model;
      state.remembered = !!remember;
      persist();
    },
    clear() {
      state.key = "";
      state.remembered = false;
      persist();
    },
    signIn: () =>
      Helper.call("/api/claude/login", { method: "POST", body: {} }),
    ask,
    askVision,
    scriptFromText,
    fromKnowledge,
    autoScripts,
    direct,
    design,
    dayplan,
    analyseClip,
    pickClips,
    fromReference,
    reelToScript,
    story,
    storyScene,
    blueprintFrom,
    test,
  };
})();
