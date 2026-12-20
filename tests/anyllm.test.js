/* Checks "Any LLM": requests to any OpenAI-compatible provider, with a stand-in for the provider.  Run: node tests/anyllm.test.js */
let failed = 0;
const check = (n, ok, d = "") => {
  console.log((ok ? "ok   " : "FAIL ") + n + (ok ? "" : "  " + d));
  if (!ok) failed++;
};
const store = () => {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
};
global.window = { URL };
global.localStorage = store();
global.sessionStorage = store();
global.location = {
  hostname: "studio.workers.dev",
  origin: "https://studio.workers.dev",
  pathname: "/",
  search: "",
  assign: () => {},
};
global.history = { replaceState: () => {} };
global.Helper = {
  session: async () => ({ available: false }),
  info: () => null,
  call: async () => {
    throw new Error("no helper");
  },
};
const seen = [];
let mode = "ok";
global.fetch = async (url, init = {}) => {
  url = String(url);
  seen.push({ url, init });
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status });
  if (url.startsWith("http://localhost:11434") && mode === "down")
    throw new TypeError("Failed to fetch");
  if (url.endsWith("/models"))
    return json({
      data: [{ id: "gemini-2.5-flash" }, { id: "models/gemini-pro" }],
    });
  if (url.endsWith("/chat/completions")) {
    const b = JSON.parse(init.body);
    if (mode === "newparam" && b.max_tokens)
      return json(
        {
          error: {
            message:
              "Unsupported parameter: 'max_tokens'. Use 'max_completion_tokens' instead.",
          },
        },
        400,
      );
    if (mode === "badkey")
      return json({ error: { message: "invalid key" } }, 401);
    return json({ choices: [{ message: { content: '{"ok":true}' } }] });
  }
  return json({}, 404);
};
require("../ai.js");
const AI = global.window.AI;

(async () => {
  check(
    "Any LLM lists its providers",
    AI.CX_PROVIDERS.some((p) => p.id === "gemini") &&
      AI.CX_PROVIDERS.some((p) => p.id === "ollama" && p.local),
  );
  AI.setMode("compat");
  check("not ready before a key and model", AI.configured() === false);
  AI.setCx({ provider: "gemini" });
  AI.setCxKey("g-key", false);
  check("still not ready without a model", AI.configured() === false);
  const names = await AI.cxModels();
  check(
    "lists the provider's models (prefix dropped)",
    names.join(",") === "gemini-2.5-flash,gemini-pro",
    names.join(","),
  );
  check(
    "asks the provider's own address with the key",
    seen[0].url ===
      "https://generativelanguage.googleapis.com/v1beta/openai/models" &&
      seen[0].init.headers.authorization === "Bearer g-key",
  );
  AI.setCx({ model: "gemini-2.5-flash" });
  check("ready with provider, key and model", AI.configured() === true);
  check(
    "label names the provider and model",
    AI.label() === "Google Gemini · gemini-2.5-flash",
    AI.label(),
  );
  const j = await AI.ask({ system: "s", user: "u", json: true, max: 50 });
  const last = JSON.parse(seen[seen.length - 1].init.body);
  check(
    "ask goes to /chat/completions in the OpenAI format",
    j.ok === true &&
      last.model === "gemini-2.5-flash" &&
      last.messages[0].role === "system" &&
      last.max_tokens === 50,
  );
  check(
    "the key is kept for this session only unless remembered",
    sessionStorage.getItem("rs_cx_key") === "g-key" &&
      localStorage.getItem("rs_cx_key") === null,
  );
  await AI.askVision({ system: "s", user: "look", images: ["AAAA"], max: 20 });
  const v = JSON.parse(seen[seen.length - 1].init.body);
  check(
    "pictures go as image_url parts",
    v.messages[1].content[1].image_url.url === "data:image/jpeg;base64,AAAA",
  );
  mode = "newparam";
  AI.setCx({ provider: "openai" });
  AI.setCx({ model: "gpt-new" });
  await AI.ask({ system: "s", user: "u", max: 30 });
  const retry = JSON.parse(seen[seen.length - 1].init.body);
  check(
    "retries with max_completion_tokens for newer OpenAI models",
    retry.max_completion_tokens === 30 && retry.max_tokens === undefined,
  );
  check(
    "switching provider uses its address",
    seen[seen.length - 1].url === "https://api.openai.com/v1/chat/completions",
  );
  mode = "badkey";
  try {
    await AI.ask({ system: "s", user: "u" });
    check("a bad key is reported", false);
  } catch (e) {
    check(
      "a bad key is reported",
      /rejected the API key/.test(e.message),
      e.message,
    );
  }
  mode = "ok";
  AI.setCx({ provider: "ollama" });
  AI.setCxKey("", false);
  AI.setCx({ model: "llama3.1" });
  check("a model on this computer needs no key", AI.configured() === true);
  mode = "down";
  try {
    await AI.ask({ system: "s", user: "u" });
    check("Ollama not running is explained", false);
  } catch (e) {
    check(
      "Ollama not running is explained",
      /OLLAMA_ORIGINS/.test(e.message),
      e.message,
    );
  }
  AI.setCx({ provider: "custom" });
  AI.setCx({ base: "http://evil.example/v1", model: "x" });
  AI.setCxKey("k", true);
  check(
    "plain http to another computer is refused",
    AI.configured() === false &&
      AI.cxBaseOk("http://evil.example/v1") === false,
  );
  check(
    "a remembered key is kept on the device",
    localStorage.getItem("rs_cx_key") === "k",
  );
  AI.setCx({ base: "https://llm.example.com/v1" });
  check("any https address works", AI.configured() === true);
  console.log(failed ? `\n${failed} failed` : "\nall any-LLM checks passed");
  process.exit(failed ? 1 : 0);
})();
