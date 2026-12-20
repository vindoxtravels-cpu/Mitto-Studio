/* Checks the Worker's sign-in relay with a stand-in for Composio.  Run: node tests/worker.test.mjs */
import worker from "../worker.js";

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log((ok ? "ok   " : "FAIL ") + name + (ok ? "" : "  " + detail));
  if (!ok) failed++;
};
const seen = [];
globalThis.fetch = async (url, init) => {
  seen.push({ url: String(url), init });
  if (
    String(url) ===
    "https://huggingface.co/Xenova/whisper-tiny.en/resolve/main/config.json"
  )
    return new Response('{"model_type":"whisper"}', {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  if (
    String(url).startsWith(
      "https://huggingface.co/Xenova/whisper-tiny.en/resolve/main/onnx/big",
    )
  )
    return new Response(null, {
      status: 302,
      headers: { location: "https://cas-bridge.xethub.hf.co/abc/model.onnx" },
    });
  if (String(url) === "https://cas-bridge.xethub.hf.co/abc/model.onnx")
    return new Response("MODEL", { status: 200 });
  if (String(url).startsWith("https://www.dropbox.com/s/ok/"))
    return new Response("VIDEO", {
      status: 200,
      headers: { "content-type": "video/mp4", "content-length": "5" },
    });
  if (String(url).startsWith("https://www.dropbox.com/s/redir/"))
    return new Response(null, {
      status: 302,
      headers: { location: "https://evil.example/x.mp4" },
    });
  if (String(url) === "https://papersdone.in/")
    return new Response(null, {
      status: 301,
      headers: { location: "https://www.papersdone.in/" },
    });
  if (String(url) === "https://www.papersdone.in/")
    return new Response(
      '<html><head><title>Papers Done</title><link rel="stylesheet" href="/main.css"><link rel="stylesheet" href="https://cdn.other.net/x.css"></head><body><h1>Hi</h1></body></html>',
      { status: 200, headers: { "content-type": "text/html; charset=utf-8" } },
    );
  if (String(url) === "https://www.papersdone.in/main.css")
    return new Response(".a{color:#1702ac}", {
      status: 200,
      headers: { "content-type": "text/css" },
    });
  if (String(url) === "https://www.papersdone.in/robots.txt")
    return new Response("User-agent: GPTBot\nDisallow: /", {
      status: 200,
      headers: { "content-type": "text/plain" },
    });
  if (String(url) === "https://www.papersdone.in/sitemap.xml")
    return new Response('<?xml version="1.0"?><urlset></urlset>', {
      status: 200,
      headers: { "content-type": "application/xml" },
    });
  if (String(url) === "https://jumpy.in/")
    return new Response(null, {
      status: 302,
      headers: { location: "http://169.254.169.254/latest/" },
    });
  if (String(url) === "https://pdf.in/")
    return new Response("%PDF", {
      status: 200,
      headers: { "content-type": "application/pdf" },
    });
  if (String(url) === "https://verba-tts.suryatk.in/api/sessions")
    return new Response(JSON.stringify({ id: "ab12".repeat(16) }), {
      status: 201,
      headers: { "content-type": "application/json" },
    });
  if (String(url).endsWith("/oauth2/register"))
    return new Response(JSON.stringify({ client_id: "client_1" }), {
      status: 201,
      headers: { "content-type": "application/json" },
    });
  return new Response(
    JSON.stringify({ access_token: "at", refresh_token: "rt" }),
    { status: 200, headers: { "content-type": "application/json" } },
  );
};
const ASSETS = { fetch: async () => new Response("<html>app</html>") };
const O = "https://studio.example";
const call = (path, init = {}) =>
  worker.fetch(new Request(O + path, init), { ASSETS });
const post = (path, body, ct, headers = {}) =>
  call(path, {
    method: "POST",
    headers: { "content-type": ct, origin: O, ...headers },
    body,
  });
const form = (o) => new URLSearchParams(o).toString();

let r = await call("/");
check("static pages come from the assets", (await r.text()).includes("app"));
r = await call("/api/anything");
check("other /api paths are 404", r.status === 404);

r = await post(
  "/api/oauth/register",
  JSON.stringify({
    client_name: "VVISA Studio",
    redirect_uris: [O + "/"],
    token_endpoint_auth_method: "client_secret_basic",
    extra: "x",
  }),
  "application/json",
);
check(
  "register returns the client id",
  r.status === 201 && (await r.json()).client_id === "client_1",
);
let sent = JSON.parse(seen.at(-1).init.body);
check(
  "it always registers a public client and forwards only known fields",
  sent.token_endpoint_auth_method === "none" &&
    !("extra" in sent) &&
    seen.at(-1).url === "https://login.composio.dev/oauth2/register",
);
r = await post(
  "/api/oauth/register",
  JSON.stringify({ redirect_uris: ["https://evil.example/"] }),
  "application/json",
);
check("register refuses redirect addresses on other sites", r.status === 400);
r = await post("/api/verba/session", "", "text/plain");
check(
  "the Verba TTS relay returns just a session id",
  r.status === 200 &&
    (await r.json()).id === "ab12".repeat(16) &&
    seen.at(-1).url === "https://verba-tts.suryatk.in/api/sessions",
);
r = await call("/api/verba/session", {
  method: "POST",
  headers: { origin: "https://evil.example" },
});
check("the Verba relay refuses other sites", r.status === 403);
r = await call("/api/verba/session");
check("the Verba relay is POST only", r.status === 405);
r = await call(
  "/api/fetch?url=" + encodeURIComponent("https://www.dropbox.com/s/ok/a.mp4"),
);
check(
  "the link relay fetches a video from an allowed host",
  r.status === 200 && (await r.text()) === "VIDEO",
);
r = await call(
  "/api/fetch?url=" + encodeURIComponent("https://evil.example/a.mp4"),
);
check(
  "the link relay refuses hosts that are not on the list",
  r.status === 400,
);
r = await call(
  "/api/fetch?url=" +
    encodeURIComponent("https://www.dropbox.com/s/redir/a.mp4"),
);
check("it checks every redirect against the list too", r.status === 400);
r = await call(
  "/api/fetch?url=" + encodeURIComponent("https://www.dropbox.com/s/ok/a.mp4"),
  { headers: { origin: "https://evil.example" } },
);
check("the link relay is for this site's own pages", r.status === 403);
r = await call("/api/hf/Xenova/whisper-tiny.en/resolve/main/config.json");
check(
  "the speech model relay passes a Whisper model file through, cached for a year",
  r.status === 200 &&
    (await r.text()).includes("whisper") &&
    /immutable/.test(r.headers.get("cache-control")),
);
r = await call("/api/hf/Xenova/whisper-tiny.en/resolve/main/onnx/big.onnx");
check(
  "it follows a redirect to Hugging Face's own storage",
  r.status === 200 && (await r.text()) === "MODEL",
);
r = await call("/api/hf/someone/other-model/resolve/main/config.json");
check("it only serves Whisper models", r.status === 404);
r = await post("/api/oauth/register", "{nope", "application/json");
check("register refuses bad JSON", r.status === 400);

r = await post(
  "/api/oauth/token",
  form({
    grant_type: "authorization_code",
    code: "c",
    redirect_uri: O + "/",
    client_id: "client_1",
    code_verifier: "v",
    client_secret: "leak",
    scope: "x",
  }),
  "application/x-www-form-urlencoded",
);
check(
  "token exchange returns the token",
  r.status === 200 && (await r.json()).access_token === "at",
);
const fwd = new URLSearchParams(seen.at(-1).init.body);
check(
  "only the allowed fields are forwarded, to Composio only",
  fwd.get("code") === "c" &&
    !fwd.has("client_secret") &&
    !fwd.has("scope") &&
    seen.at(-1).url === "https://login.composio.dev/oauth2/token",
);
r = await post(
  "/api/oauth/token",
  form({
    grant_type: "refresh_token",
    refresh_token: "rt",
    client_id: "client_1",
  }),
  "application/x-www-form-urlencoded",
);
check("refresh works", r.status === 200);
r = await post(
  "/api/oauth/token",
  form({ grant_type: "password", username: "a", password: "b" }),
  "application/x-www-form-urlencoded",
);
check("other grant types are refused", r.status === 400);
r = await post(
  "/api/oauth/token",
  form({
    grant_type: "authorization_code",
    code: "c",
    redirect_uri: "https://evil.example/",
  }),
  "application/x-www-form-urlencoded",
);
check("a redirect address on another site is refused", r.status === 400);

r = await post(
  "/api/oauth/token",
  form({ grant_type: "refresh_token", refresh_token: "r" }),
  "application/x-www-form-urlencoded",
  { origin: "https://evil.example" },
);
check("another website's origin is refused", r.status === 403);
r = await call("/api/oauth/token", {
  method: "POST",
  headers: { "content-type": "application/x-www-form-urlencoded" },
  body: form({ grant_type: "refresh_token", refresh_token: "r" }),
});
check("a request with no origin is refused", r.status === 403);
r = await call("/api/oauth/token");
check("GET is refused", r.status === 405);

/* temporary public links for finished videos */
const bucket = new Map();
const R2 = {
  put: async (k, body, o) =>
    bucket.set(k, {
      data: Buffer.from(await new Response(body).arrayBuffer()),
      o,
    }),
  head: async (k) =>
    bucket.has(k)
      ? {
          size: bucket.get(k).data.length,
          httpMetadata: bucket.get(k).o.httpMetadata,
          customMetadata: bucket.get(k).o.customMetadata,
        }
      : null,
  get: async (k, opt) => {
    const e = bucket.get(k);
    return e ? { body: new Response(e.data).body } : null;
  },
  delete: async (k) => bucket.delete(k),
};
const media = (path, init, env) =>
  worker.fetch(
    new Request("https://studio.test" + path, init),
    env || { MEDIA: R2, ASSETS: { fetch: async () => new Response("asset") } },
  );
r = await media("/api/media", {
  method: "POST",
  headers: {
    origin: "https://studio.test",
    "content-type": "video/mp4",
    "content-length": "5",
  },
  body: "VIDEO",
});
const made = await r.json();
check(
  "a video upload from this site returns a public link",
  r.status === 200 &&
    /^https:\/\/studio\.test\/m\/[a-f0-9]{32}\.mp4$/.test(made.url),
  JSON.stringify(made),
);
r = await media(new URL(made.url).pathname, {});
check(
  "that link serves the video back",
  r.status === 200 &&
    r.headers.get("content-type") === "video/mp4" &&
    (await r.text()) === "VIDEO",
);
r = await media("/api/media", {
  method: "POST",
  headers: {
    origin: "https://evil.example",
    "content-type": "video/mp4",
    "content-length": "5",
  },
  body: "VIDEO",
});
check("an upload from another website is refused", r.status === 403);
r = await media("/api/media", {
  method: "POST",
  headers: {
    origin: "https://studio.test",
    "content-type": "text/html",
    "content-length": "5",
  },
  body: "<b>x",
});
check("only video files are accepted", r.status === 415);
r = await media("/api/media", {
  method: "POST",
  headers: {
    origin: "https://studio.test",
    "content-type": "video/mp4",
    "content-length": String(120 * 1024 * 1024),
  },
  body: "x",
});
check("a video over 100 MB is refused", r.status === 413);
r = await media("/api/media", {
  method: "POST",
  headers: {
    origin: "http://localhost:5174",
    "content-type": "video/mp4",
    "content-length": "5",
  },
  body: "VIDEO",
});
check(
  "the local copy of Studio may upload too",
  r.status === 200 &&
    r.headers.get("access-control-allow-origin") === "http://localhost:5174",
);
r = await media(
  "/api/media",
  {
    method: "POST",
    headers: {
      origin: "https://studio.test",
      "content-type": "video/mp4",
      "content-length": "5",
    },
    body: "VIDEO",
  },
  { ASSETS: {} },
);
check(
  "without a storage bucket it says so instead of failing",
  r.status === 501,
);
r = await media("/api/media", {}, undefined);
let probe = await r.json();
check(
  "the page can ask whether video hosting is on (yes)",
  r.status === 200 && probe.ready === true && probe.maxMB === 100,
);
r = await media("/api/media", {}, { ASSETS: {} });
probe = await r.json();
check(
  "the page can ask whether video hosting is on (no)",
  r.status === 200 && probe.ready === false,
);
const key = Object.keys([...bucket.keys()]).length && [...bucket.keys()][0];
bucket.get(key).o.customMetadata.exp = String(Date.now() - 1000);
r = await media("/m/" + key, {});
check("an expired link is gone", r.status === 410 && !bucket.has(key));
r = await media("/m/not-a-real-id.mp4", {});
check("a made-up path is not found", r.status === 404);

/* Brand page: reading a public homepage */
{
  const before = seen.length;
  let r = await call("/api/site?url=" + encodeURIComponent("papersdone.in"));
  const j = await r.json();
  check(
    "reads a homepage after a redirect, with its own stylesheet, robots and sitemap",
    r.status === 200 &&
      j.url === "https://www.papersdone.in/" &&
      j.html.includes("<h1>Hi</h1>") &&
      j.css.includes("#1702ac") &&
      j.robots.includes("GPTBot") &&
      j.sitemap === true,
    JSON.stringify(j).slice(0, 200),
  );
  check(
    "never fetches another site's stylesheet",
    !seen.slice(before).some((x) => x.url.includes("cdn.other.net")),
  );
  for (const bad of [
    "http://127.0.0.1/",
    "https://localhost/",
    "https://10.0.0.1/",
    "https://[::1]/",
    "https://a.b.internal/",
    "https://user:pw@papersdone.in/",
    "https://papersdone.in:8080/",
    "nodots",
  ]) {
    r = await call("/api/site?url=" + encodeURIComponent(bad));
    check("refuses " + bad, r.status === 400);
  }
  const n = seen.length;
  r = await call("/api/site?url=jumpy.in");
  check(
    "a redirect to a private address is refused before it is followed",
    r.status === 400 && !seen.slice(n).some((x) => x.url.includes("169.254")),
  );
  r = await call("/api/site?url=pdf.in");
  check("a file that isn't a web page is refused", r.status === 415);
  r = await call("/api/site?url=papersdone.in", {
    headers: { "sec-fetch-site": "cross-site" },
  });
  check("other websites can't use the reader", r.status === 403);
  r = await call("/api/site?url=papersdone.in", { method: "POST" });
  check("only GET", r.status === 405);
}

/* MCP server */
{
  const rpc = (body, headers = {}, env = { ASSETS }) =>
    worker.fetch(
      new Request(O + "/api/mcp", {
        method: "POST",
        headers: Object.assign({ "content-type": "application/json" }, headers),
        body: typeof body === "string" ? body : JSON.stringify(body),
      }),
      env,
    );
  let r = await rpc({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "t", version: "1" },
    },
  });
  let j = await r.json();
  check(
    "MCP initialize answers with tools capability",
    r.status === 200 &&
      j.result.protocolVersion === "2025-03-26" &&
      j.result.capabilities.tools &&
      j.result.serverInfo.name === "mitto-studio",
  );
  r = await rpc({ jsonrpc: "2.0", method: "notifications/initialized" });
  check(
    "a notification gets 202 and no body",
    r.status === 202 && (await r.text()) === "",
  );
  r = await rpc({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  j = await r.json();
  check(
    "lists three tools",
    j.result.tools.map((t) => t.name).join(",") ===
      "read_brand_site,score_hooks,send_script_to_studio",
  );
  r = await rpc({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: { name: "read_brand_site", arguments: { url: "papersdone.in" } },
  });
  j = await r.json();
  check(
    "read_brand_site reads the site through the same safe reader",
    !j.result.isError &&
      j.result.structuredContent.profile.url === "https://www.papersdone.in/" &&
      j.result.structuredContent.siteBasics.of === 10 &&
      j.result.structuredContent.aiReaders.bots.find((b) => b.bot === "GPTBot")
        .allowed === false,
    JSON.stringify(j).slice(0, 300),
  );
  r = await rpc({
    jsonrpc: "2.0",
    id: 4,
    method: "tools/call",
    params: {
      name: "read_brand_site",
      arguments: { url: "https://10.0.0.1/" },
    },
  });
  j = await r.json();
  check(
    "read_brand_site refuses a private address as a tool error",
    j.result.isError === true,
  );
  r = await rpc({
    jsonrpc: "2.0",
    id: 5,
    method: "tools/call",
    params: {
      name: "score_hooks",
      arguments: {
        hooks: [
          "Hi everyone, today we talk visas",
          "3 visa mistakes you make before biometrics",
        ],
      },
    },
  });
  j = await r.json();
  check(
    "score_hooks ranks the stronger hook first",
    j.result.structuredContent.hooks[0].hook.startsWith("3 visa") &&
      j.result.structuredContent.hooks[0].score >
        j.result.structuredContent.hooks[1].score,
  );
  r = await rpc({
    jsonrpc: "2.0",
    id: 6,
    method: "tools/call",
    params: {
      name: "send_script_to_studio",
      arguments: {
        title: "Spain visa ✓",
        hook: "Your Spain visa got refused?",
        body: ["Here's why.", "Fix the bank statement."],
        cta: "Comment SPAIN",
      },
    },
  });
  j = await r.json();
  const link = j.result.structuredContent.link;
  const data = JSON.parse(
    Buffer.from(
      link.split("#import=")[1].replace(/-/g, "+").replace(/_/g, "/"),
      "base64",
    ).toString("utf8"),
  );
  check(
    "send_script_to_studio gives a Studio link that carries the script",
    link.startsWith(O + "/#import=") &&
      data.title === "Spain visa ✓" &&
      data.body.length === 2 &&
      data.cta === "Comment SPAIN",
  );
  r = await rpc({
    jsonrpc: "2.0",
    id: 7,
    method: "tools/call",
    params: { name: "nope", arguments: {} },
  });
  j = await r.json();
  check("unknown tool is a JSON-RPC error", j.error && j.error.code === -32602);
  r = await rpc({ jsonrpc: "2.0", id: 8, method: "resources/list" });
  j = await r.json();
  check(
    "unknown method is method-not-found",
    j.error && j.error.code === -32601,
  );
  r = await rpc("{bad json");
  check(
    "bad JSON is a parse error",
    r.status === 400 && (await r.json()).error.code === -32700,
  );
  r = await worker.fetch(new Request(O + "/api/mcp"), { ASSETS });
  check("GET is refused", r.status === 405);
  r = await rpc(
    { jsonrpc: "2.0", id: 9, method: "ping" },
    { origin: "https://evil.example" },
  );
  check("another website's page can't call it", r.status === 403);
  r = await rpc(
    { jsonrpc: "2.0", id: 10, method: "ping" },
    {},
    { ASSETS, MCP_TOKEN: "s3cret" },
  );
  check("with MCP_TOKEN set, a call without it is refused", r.status === 401);
  r = await rpc(
    { jsonrpc: "2.0", id: 11, method: "ping" },
    { authorization: "Bearer s3cret" },
    { ASSETS, MCP_TOKEN: "s3cret" },
  );
  check(
    "with the token it answers",
    r.status === 200 && (await r.json()).result,
  );
}

console.log(failed ? `\n${failed} failed` : "\nall worker checks passed");
process.exit(failed ? 1 : 0);
