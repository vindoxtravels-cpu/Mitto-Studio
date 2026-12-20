/* Mitto Studio's MCP server: POST /api/mcp (Streamable HTTP, JSON replies, no sessions).
 * Lets Claude, ChatGPT, Cursor or any MCP client use Studio's own tools:
 *  - read_brand_site: read a public homepage into a brand profile, the 10 site basics and the AI readers in robots.txt
 *  - score_hooks: score hook lines 0 to 100 with Studio's hook rules
 *  - send_script_to_studio: turn a script into a link that opens it in Mitto Studio's script library
 * Nothing here reads or changes anyone's saved Studio data (that lives in their own browser), and nothing is stored.
 * If the Worker has an MCP_TOKEN secret, every call needs "Authorization: Bearer <MCP_TOKEN>". */
import Brand from "./brand.js";
import Tools from "./tools.js";

const PROTOCOLS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const SERVER = {
  name: "mitto-studio",
  title: "Mitto Studio",
  version: "1.0.0",
};
const INSTRUCTIONS =
  "Mitto Studio makes short videos and posts for a brand. Use read_brand_site to learn a business from its website (brand profile, site basics, AI readers), score_hooks to pick the strongest opening line, and send_script_to_studio to hand a finished script to the user as a link that opens it in their Studio, where they make the video. Studio keeps each user's data in their own browser, so these tools never see or change it.";
const SCRIPT_MAX = 6000;

const TOOLS = [
  {
    name: "read_brand_site",
    title: "Read a brand's website",
    description:
      "Read a business's public homepage and return its brand profile (name, tagline, description, colours, fonts, logo, services, prices shown in ₹, WhatsApp/phone/email links and social profiles), a 10-point site basics check with tips, and which AI crawlers (ChatGPT, Gemini, Claude, Perplexity, Bing) its robots.txt lets in.",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description:
            "The website, e.g. digidocsindia.com or https://vvisa.in",
        },
      },
      required: ["url"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: true },
  },
  {
    name: "score_hooks",
    title: "Score hook lines",
    description:
      "Score opening lines for a short video from 0 to 100 with Mitto Studio's hook rules (length, a number, speaking to 'you', no filler openers or hype words) and name each one's pattern. Returns them best first.",
    inputSchema: {
      type: "object",
      properties: {
        hooks: {
          type: "array",
          items: { type: "string", maxLength: 300 },
          minItems: 1,
          maxItems: 20,
          description: "The hook lines to compare",
        },
      },
      required: ["hooks"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "send_script_to_studio",
    title: "Send a script to Mitto Studio",
    description:
      "Turn a short-video script into a link. When the user opens it, the script is added to their Mitto Studio library, ready to make into a video. Give the user the link; nothing is saved until they open it.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", maxLength: 120 },
        hook: {
          type: "string",
          maxLength: 300,
          description: "The opening line",
        },
        body: {
          type: "array",
          items: { type: "string", maxLength: 600 },
          minItems: 1,
          maxItems: 20,
          description: "The lines after the hook, one per scene",
        },
        cta: {
          type: "string",
          maxLength: 300,
          description:
            "Optional closing call to action, e.g. Comment CHECK for the checklist",
        },
      },
      required: ["title", "hook", "body"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
];

const str = (v, max) =>
  String(v == null ? "" : v)
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
function b64url(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000)
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
const text = (t, data, isError) => {
  const r = { content: [{ type: "text", text: t }] };
  if (data) r.structuredContent = data;
  if (isError) r.isError = true;
  return r;
};

async function readBrandSite(args, siteData) {
  const url = str(args && args.url, 300);
  if (!url) return text("Give the website, like yourcompany.com.", null, true);
  const d = await siteData(url);
  if (d.error) return text(d.error, null, true);
  const p = Brand.parseSite(d.html, d.url, d.css);
  const basics = Brand.siteBasics(p, { https: d.https, sitemap: d.sitemap });
  const readers = Brand.aiReaders(d.robots);
  const profile = {
    url: p.url,
    name: p.name,
    title: p.title,
    tagline: p.tagline,
    description: p.description,
    language: p.lang,
    colours: p.colours,
    fonts: p.fonts,
    logos: p.logos,
    services: p.services,
    prices: p.prices,
    contact: {
      whatsapp: p.links.whatsapp,
      phone: p.links.phone,
      email: p.links.email,
    },
    social: p.links.social,
  };
  const data = {
    profile,
    siteBasics: {
      score: basics.score,
      of: basics.of,
      checks: basics.checks.map((c) => ({
        check: c.label,
        ok: c.ok,
        tip: c.ok ? "" : c.tip,
      })),
    },
    aiReaders: {
      robotsTxt: readers.found,
      bots: readers.bots.map((b) => ({
        bot: b.id,
        reader: b.label,
        allowed: b.allowed,
      })),
    },
  };
  const lines = [
    `${p.name} (${Brand.hostOf(p.url)})`,
    p.tagline && `Tagline: ${p.tagline}`,
    p.description && `About: ${p.description}`,
    p.colours.length && `Colours: ${p.colours.join(", ")}`,
    p.fonts.length && `Fonts: ${p.fonts.join(", ")}`,
    p.services.length && `Sections: ${p.services.join("; ")}`,
    p.prices.length &&
      `Prices: ${p.prices.map((x) => `${x.label ? x.label + " " : ""}₹${x.amount.toLocaleString("en-IN")}`).join("; ")}`,
    `Site basics: ${basics.score}/${basics.of}${basics.missing.length ? ` (missing: ${basics.missing.join(", ")})` : ""}`,
    `AI readers let in: ${
      readers.bots
        .filter((b) => b.allowed)
        .map((b) => b.label)
        .join(", ") || "none"
    }`,
  ].filter(Boolean);
  return text(lines.join("\n"), data);
}

function scoreHooks(args) {
  const hooks = Array.isArray(args && args.hooks)
    ? args.hooks
        .map((h) => str(h, 300))
        .filter(Boolean)
        .slice(0, 20)
    : [];
  if (!hooks.length) return text("Give at least one hook line.", null, true);
  const rows = hooks
    .map((hook) => ({
      hook,
      score: Tools.scoreHook(hook),
      pattern: Tools.hookPattern(hook),
    }))
    .sort((a, b) => b.score - a.score);
  return text(
    rows
      .map((r, i) => `${i + 1}. ${r.score}/100 (${r.pattern}) ${r.hook}`)
      .join("\n"),
    { hooks: rows },
  );
}

function sendScript(args, origin) {
  const title = str(args && args.title, 120) || "Script from Claude";
  const hook = str(args && args.hook, 300);
  const body = Array.isArray(args && args.body)
    ? args.body
        .map((b) => str(b, 600))
        .filter(Boolean)
        .slice(0, 20)
    : [];
  const cta = str(args && args.cta, 300);
  if (!hook || !body.length)
    return text(
      "A script needs a hook and at least one body line.",
      null,
      true,
    );
  const payload = JSON.stringify({ v: 1, title, hook, body, cta });
  if (payload.length > SCRIPT_MAX)
    return text(
      `That script is too long for a link (over ${SCRIPT_MAX} characters). Shorten it.`,
      null,
      true,
    );
  const link = `${origin}/#import=${b64url(payload)}`;
  return text(
    `Open this link to add "${title}" to Mitto Studio (${body.length + 1 + (cta ? 1 : 0)} lines):\n${link}`,
    { link, title, lines: body.length + 1 + (cta ? 1 : 0) },
  );
}

const rpcError = (id, code, message) => ({
  jsonrpc: "2.0",
  id: id == null ? null : id,
  error: { code, message },
});

async function handleOne(msg, ctx) {
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string")
    return rpcError(msg && msg.id, -32600, "Invalid request");
  const isNote = msg.id === undefined || msg.id === null;
  if (isNote)
    return null; /* notifications (initialized, cancelled) need no answer */
  const ok = (result) => ({ jsonrpc: "2.0", id: msg.id, result });
  const p = msg.params || {};
  switch (msg.method) {
    case "initialize":
      return ok({
        protocolVersion: PROTOCOLS.includes(p.protocolVersion)
          ? p.protocolVersion
          : PROTOCOLS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER,
        instructions: INSTRUCTIONS,
      });
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: TOOLS });
    case "tools/call": {
      const args = p.arguments || {};
      try {
        if (p.name === "read_brand_site")
          return ok(await readBrandSite(args, ctx.siteData));
        if (p.name === "score_hooks") return ok(scoreHooks(args));
        if (p.name === "send_script_to_studio")
          return ok(sendScript(args, ctx.origin));
      } catch (e) {
        return ok(
          text(
            "That tool failed: " +
              (e && e.message ? e.message : "unknown error"),
            null,
            true,
          ),
        );
      }
      return rpcError(msg.id, -32602, "Unknown tool: " + str(p.name, 60));
    }
    default:
      return rpcError(
        msg.id,
        -32601,
        "Method not found: " + str(msg.method, 60),
      );
  }
}

const reply = (body, status = 200, extra = {}) =>
  new Response(body == null ? null : JSON.stringify(body), {
    status,
    headers: Object.assign(
      body == null ? {} : { "content-type": "application/json" },
      { "cache-control": "no-store", "x-content-type-options": "nosniff" },
      extra,
    ),
  });

export async function handleMcp(req, url, env, siteData) {
  if (req.method !== "POST")
    return reply({ error: "Use POST for MCP." }, 405, { allow: "POST" });
  /* a web page on another site may not drive this server from someone's browser */
  const origin = req.headers.get("origin");
  if (origin && origin !== url.origin)
    return reply(rpcError(null, -32000, "Forbidden origin"), 403);
  const token = env && env.MCP_TOKEN;
  if (token && req.headers.get("authorization") !== "Bearer " + token)
    return reply(rpcError(null, -32001, "Unauthorized"), 401, {
      "www-authenticate": 'Bearer realm="mitto-studio"',
    });
  const len = +req.headers.get("content-length") || 0;
  if (len > 256 * 1024)
    return reply(rpcError(null, -32600, "Request too large"), 413);
  let msg;
  try {
    msg = JSON.parse(await req.text());
  } catch (e) {
    return reply(rpcError(null, -32700, "Parse error"), 400);
  }
  const ctx = { siteData, origin: url.origin };
  if (Array.isArray(msg)) {
    const out = (
      await Promise.all(msg.slice(0, 20).map((m) => handleOne(m, ctx)))
    ).filter(Boolean);
    return out.length ? reply(out) : reply(null, 202);
  }
  const out = await handleOne(msg, ctx);
  return out ? reply(out) : reply(null, 202);
}

export const MCP_TOOLS = TOOLS;
