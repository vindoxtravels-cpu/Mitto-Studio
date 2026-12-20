/* Brand: read a business's own website into a brand profile, check the site's basics and which AI readers it lets in,
 * ask the connected AI what it already knows about the brand, and keep more than one brand side by side.
 * Pure logic only (no DOM, no network), so tests/brand.test.js can check it; app.js draws the page and the Worker's
 * /api/site route fetches the public homepage, robots.txt and the site's own stylesheets.
 *
 * Written for Mitto Studio from what a site-reading onboarding shows a normal user (brand look, who it's for, a site
 * basics score, AI readers). No other product's code or text is used.
 */
(() => {
  "use strict";

  /* ---------- small helpers ---------- */
  const ENT = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    rsquo: "’",
    lsquo: "‘",
    rdquo: "”",
    ldquo: "“",
    ndash: "–",
    mdash: "—",
    hellip: "…",
    rupee: "₹",
    copy: "©",
    reg: "®",
    trade: "™",
  };
  const decode = (s) =>
    String(s || "").replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
      if (e[0] === "#") {
        const n =
          e[1] === "x" || e[1] === "X"
            ? parseInt(e.slice(2), 16)
            : parseInt(e.slice(1), 10);
        return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
      }
      const v = ENT[e.toLowerCase()];
      return v == null ? m : v;
    });
  const clean = (s) =>
    decode(String(s || "").replace(/<[^>]*>/g, " "))
      .replace(/\s+/g, " ")
      .trim();
  const uniq = (a) => {
    const seen = new Set();
    return a.filter((x) => {
      const k = String(x).toLowerCase();
      if (!x || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  };
  /* every attribute of one tag, lower-cased names */
  function attrs(tag) {
    const out = {};
    const re =
      /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*("([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    const body = tag.replace(/^<\s*[a-zA-Z0-9-]+/, "").replace(/\/?>$/, "");
    let m;
    while ((m = re.exec(body))) {
      const v = m[3] != null ? m[3] : m[4] != null ? m[4] : m[5];
      out[m[1].toLowerCase()] = v == null ? "" : decode(v);
    }
    return out;
  }
  const tags = (html, name) =>
    (html.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) || []).map(attrs);
  const blocks = (html, name) => {
    const re = new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)<\\/${name}>`, "gi");
    const out = [];
    let m;
    while ((m = re.exec(html))) out.push(m[1]);
    return out;
  };
  const abs = (href, base) => {
    if (!href) return "";
    try {
      const u = new URL(href, base);
      return /^https?:$/.test(u.protocol) ? u.toString() : "";
    } catch (e) {
      return "";
    }
  };
  const hostOf = (u) => {
    try {
      return new URL(u).hostname.replace(/^www\./, "");
    } catch (e) {
      return "";
    }
  };
  /* "digidocsindia.com", "http://x.in/a" → "https://digidocsindia.com/" style address, or "" */
  function normaliseUrl(input) {
    let s = String(input || "").trim();
    if (!s) return "";
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = "https://" + s;
    try {
      const u = new URL(s);
      if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) return "";
      u.protocol = "https:";
      u.hash = "";
      return u.toString();
    } catch (e) {
      return "";
    }
  }

  /* ---------- colours ---------- */
  function hexOf(c) {
    c = String(c).trim().toLowerCase();
    let m = /^#([0-9a-f]{3})$/.exec(c);
    if (m)
      return (
        "#" +
        m[1]
          .split("")
          .map((x) => x + x)
          .join("")
      );
    m = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/.exec(c);
    if (m) return "#" + m[1];
    m = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/.exec(c);
    if (m)
      return (
        "#" +
        [m[1], m[2], m[3]]
          .map((x) => Math.min(255, +x).toString(16).padStart(2, "0"))
          .join("")
      );
    return "";
  }
  /* saturation and lightness, 0..1 */
  function sl(hex) {
    const n = parseInt(hex.slice(1), 16),
      r = ((n >> 16) & 255) / 255,
      g = ((n >> 8) & 255) / 255,
      b = (n & 255) / 255;
    const mx = Math.max(r, g, b),
      mn = Math.min(r, g, b),
      l = (mx + mn) / 2,
      d = mx - mn;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    return { s, l };
  }
  /* plain white, black and greys say little about a brand; dark slate text colours are kept as the second colour */
  const brandish = (hex) => {
    const { s, l } = sl(hex);
    return l > 0.2 && l < 0.92 && s > 0.25;
  };
  const darkText = (hex) => {
    const { s, l } = sl(hex);
    return l >= 0.06 && l <= 0.2 && s > 0.08;
  };
  function colours(html, css, themeColor) {
    const score = new Map();
    const add = (c, w) => {
      const h = hexOf(c);
      if (h) score.set(h, (score.get(h) || 0) + w);
    };
    const scan = (text, w) => {
      const re =
        /#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)/g;
      let m;
      while ((m = re.exec(text))) add(m[0], w);
      /* named brand variables count more: --primary: #123456 */
      const vre =
        /--[\w-]*(primary|brand|accent|main|theme)[\w-]*\s*:\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\))/gi;
      while ((m = vre.exec(text))) add(m[2], 6 * w);
    };
    blocks(html, "style").forEach((b) => scan(b, 1));
    (html.match(/\sstyle\s*=\s*"[^"]*"/gi) || []).forEach((s) => scan(s, 1));
    scan(String(css || ""), 1);
    /* Tailwind-style colours written into class names: bg-[#1702AC] */
    (html.match(/\[#[0-9a-fA-F]{3,8}\]/g) || []).forEach((c) =>
      add(c.slice(1, -1), 2),
    );
    if (themeColor) add(themeColor, 8);
    const ranked = [...score.entries()].sort((a, b) => b[1] - a[1]);
    const main = ranked.filter(([h]) => brandish(h)).map(([h]) => h);
    const text = ranked.filter(([h]) => darkText(h)).map(([h]) => h);
    const out = uniq(main.slice(0, 2).concat(text.slice(0, 1)));
    const t = hexOf(themeColor || "");
    if (t && !out.includes(t) && (brandish(t) || darkText(t))) out.unshift(t);
    return out.slice(0, 3);
  }

  /* ---------- fonts ---------- */
  const GENERIC = new Set([
    "sans-serif",
    "serif",
    "monospace",
    "cursive",
    "fantasy",
    "system-ui",
    "-apple-system",
    "blinkmacsystemfont",
    "ui-sans-serif",
    "ui-serif",
    "ui-monospace",
    "segoe ui",
    "roboto",
    "helvetica",
    "helvetica neue",
    "arial",
    "inherit",
    "initial",
    "unset",
    "noto sans",
    "apple color emoji",
    "segoe ui emoji",
    "segoe ui symbol",
    "noto color emoji",
  ]);
  /* Next.js self-hosted fonts are named like __Plus_Jakarta_Sans_5b1e5c */
  const fontName = (f) =>
    decode(String(f || ""))
      .trim()
      .replace(/^["']|["']$/g, "")
      .replace(/^__(.+?)(?:_Fallback)?_[0-9a-f]{5,8}$/i, (m, n) =>
        n.replace(/_/g, " "),
      )
      .replace(/\s+Fallback$/i, "")
      .trim();
  function fonts(html, css) {
    const out = [];
    tags(html, "link").forEach((l) => {
      const href = l.href || "";
      if (!/fonts\.googleapis\.com/i.test(href)) return;
      const re = /[?&]family=([^&:]+)/g;
      let m;
      while ((m = re.exec(href)))
        out.push(decodeURIComponent(m[1]).replace(/\+/g, " ").trim());
    });
    const text = blocks(html, "style").join("\n") + "\n" + String(css || "");
    /* font variables, e.g. --font-lexend: "Lexend", sans-serif */
    const vars = {};
    let m;
    const vre = /(--[\w-]+)\s*:\s*([^;}]+)/g;
    while ((m = vre.exec(text)))
      if (
        /font|family|sans|serif|heading|body/i.test(m[1]) &&
        vars[m[1]] == null
      )
        vars[m[1]] = m[2];
    const firstOf = (list, depth = 0) => {
      for (const raw of String(list).split(",")) {
        const x = raw.trim();
        const v = /^var\(\s*(--[\w-]+)/i.exec(x);
        if (v) {
          if (depth < 3 && vars[v[1]]) {
            const got = firstOf(vars[v[1]], depth + 1);
            if (got) return got;
          }
          continue;
        }
        const n = fontName(x);
        if (n && !GENERIC.has(n.toLowerCase()) && !/^(var|inherit)\b/i.test(n))
          return n;
      }
      return "";
    };
    const counts = new Map();
    /* the font on html/body/:root is the body font, headings next, everything else counts once */
    const rre = /([^{}]+)\{([^{}]*font-family\s*:[^{}]*)\}/gi;
    while ((m = rre.exec(text))) {
      const sel = m[1],
        fm = /font-family\s*:\s*([^;}]+)/i.exec(m[2]);
      const f = fm && firstOf(fm[1]);
      if (!f) continue;
      const w = /(^|[\s,>])(html|body)\b|:root/i.test(sel)
        ? 6
        : /(^|[\s,>])h[1-3]\b/i.test(sel)
          ? 3
          : 1;
      counts.set(f, (counts.get(f) || 0) + w);
    }
    [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .forEach(([f]) => out.push(f));
    return uniq(out).slice(0, 3);
  }

  /* ---------- links: contacts and social profiles ---------- */
  const SOCIAL = [
    ["instagram", /^https?:\/\/(www\.)?instagram\.com\/([A-Za-z0-9._]+)\/?$/],
    [
      "facebook",
      /^https?:\/\/(www\.|m\.)?facebook\.com\/([A-Za-z0-9.\-]+)\/?$/,
    ],
    ["linkedin", /^https?:\/\/(www\.)?linkedin\.com\/(company|in)\/([^/?#]+)/],
    ["x", /^https?:\/\/(www\.)?(twitter|x)\.com\/([A-Za-z0-9_]+)\/?$/],
    [
      "youtube",
      /^https?:\/\/(www\.)?youtube\.com\/(@[^/?#]+|c\/[^/?#]+|channel\/[^/?#]+)/,
    ],
  ];
  const NOT_PROFILE =
    /^(share|sharer|intent|p|reel|reels|explore|watch|hashtag|home|login|privacy|policies)$/i;
  function links(html, base) {
    const out = { whatsapp: false, phone: false, email: false, social: {} };
    tags(html, "a").forEach((a) => {
      const h = (a.href || "").trim();
      if (
        /^(https?:\/\/)?(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//i.test(
          h,
        ) ||
        /^whatsapp:/i.test(h)
      )
        out.whatsapp = true;
      else if (/^tel:/i.test(h)) out.phone = true;
      else if (/^mailto:/i.test(h)) out.email = true;
      else {
        const u = abs(h, base);
        for (const [k, re] of SOCIAL) {
          const m = re.exec(u);
          if (m && !out.social[k]) {
            const id = m[m.length - 1];
            if (!NOT_PROFILE.test(id)) out.social[k] = u.split(/[?#]/)[0];
          }
        }
      }
    });
    return out;
  }

  /* ---------- structured data ---------- */
  function ldJson(html) {
    const out = [];
    (
      html.match(
        /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi,
      ) || []
    ).forEach((s) => {
      const body = s
        .replace(/^<script\b[^>]*>/i, "")
        .replace(/<\/script>$/i, "");
      try {
        const j = JSON.parse(body.trim());
        const walk = (x) => {
          if (Array.isArray(x)) x.forEach(walk);
          else if (x && typeof x === "object") {
            out.push(x);
            if (x["@graph"]) walk(x["@graph"]);
          }
        };
        walk(j);
      } catch (e) {
        out.push({ broken: true });
      }
    });
    return out;
  }

  /* ---------- prices ---------- */
  function prices(text) {
    const out = [];
    const re =
      /((?:[A-Za-z][A-Za-z&/().-]*\s+){0,4})(?:₹|rs\.?\s?|inr\s?)\s?(\d{1,3}(?:,\d{2,3})+|\d{2,7})(?:\.\d{1,2})?/gi;
    let m;
    while ((m = re.exec(text))) {
      const label = m[1]
        .trim()
        .replace(
          /\b(at|for|from|only|just|starting|starts|price|fee|fees|is|of)\s*$/i,
          "",
        )
        .trim();
      out.push({
        label: label.split(/\s+/).slice(-4).join(" "),
        amount: +m[2].replace(/,/g, ""),
      });
      if (out.length >= 40) break;
    }
    const seen = new Set();
    return out
      .filter((p) => {
        const k = p.label.toLowerCase() + p.amount;
        if (seen.has(k) || !p.amount) return false;
        seen.add(k);
        return true;
      })
      .slice(0, 12);
  }

  /* ---------- the whole site ---------- */
  function parseSite(html, base, css) {
    html = String(html || "");
    const head = (html.match(/<head\b[\s\S]*?<\/head>/i) || [html])[0];
    const meta = {};
    tags(head, "meta").forEach((m) => {
      const k = (m.name || m.property || m["http-equiv"] || "").toLowerCase();
      if (k && m.content != null && meta[k] == null) meta[k] = m.content.trim();
    });
    const linkTags = tags(head, "link");
    const rel = (r) =>
      linkTags.filter((l) =>
        (l.rel || "").toLowerCase().split(/\s+/).includes(r),
      );
    const title = clean(
      (html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "",
    );
    const htmlTag = (html.match(/<html\b[^>]*>/i) || [""])[0];
    const lang = attrs(htmlTag || "<html>").lang || "";
    const body = html
      .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, " ");
    const h1 = blocks(body, "h1").map(clean).filter(Boolean);
    const h2 = blocks(body, "h2").map(clean).filter(Boolean);
    const h3 = blocks(body, "h3").map(clean).filter(Boolean);
    /* a bar between blocks so a price's label never runs into the heading before it */
    const text = clean(
      body.replace(
        /<\/(h[1-6]|p|li|div|td|th|section|article|header|footer|button|a|span)>|<br\s*\/?>/gi,
        " | ",
      ),
    ).replace(/(\s*\|\s*)+/g, " | ");
    const ld = ldJson(html);
    const org = ld.find((x) =>
      /Organization|LocalBusiness|Corporation|ProfessionalService|Store|Brand/i.test(
        String(x["@type"] || ""),
      ),
    );
    const icons = rel("icon")
      .concat(rel("shortcut"), rel("apple-touch-icon"))
      .map((l) => abs(l.href, base))
      .filter(Boolean);
    const logoImgs = tags(body, "img")
      .filter((i) => /logo/i.test([i.src, i.alt, i.class, i.id].join(" ")))
      .map((i) => abs(i.src || i["data-src"] || "", base))
      .filter((u) => u && !/^data:/i.test(u));
    const orgLogo =
      org &&
      (typeof org.logo === "string" ? org.logo : org.logo && org.logo.url);
    const logos = uniq(
      [abs(orgLogo, base)].concat(
        logoImgs,
        rel("apple-touch-icon").map((l) => abs(l.href, base)),
        [abs(meta["og:image"], base)],
        icons,
      ),
    ).filter(Boolean);
    const siteName =
      meta["og:site_name"] ||
      (org && typeof org.name === "string" && org.name) ||
      title.split(/\s+[|·–—-]\s+|\s*:\s+/)[0] ||
      hostOf(base);
    const description = meta.description || meta["og:description"] || "";
    const canonical = (rel("canonical")[0] || {}).href || "";
    const lk = links(html, base);
    if (org && Array.isArray(org.sameAs))
      org.sameAs.forEach((u) => {
        for (const [k, re] of SOCIAL)
          if (re.test(u) && !lk.social[k]) lk.social[k] = u;
      });
    const services = uniq(
      h2
        .concat(h3)
        .filter(
          (t) =>
            t.length >= 3 &&
            t.length <= 70 &&
            !/^(faq|faqs|contact us|testimonials?|reviews?|blog|menu|footer|quick links|follow us)$/i.test(
              t,
            ),
        ),
    ).slice(0, 16);
    return {
      url: base,
      host: hostOf(base),
      name: clean(siteName).slice(0, 80),
      title,
      description: clean(description),
      tagline: (h1[0] || meta["og:description"] || description || "").slice(
        0,
        160,
      ),
      lang,
      h1,
      services,
      text: text.slice(0, 20000),
      prices: prices(text),
      colours: colours(html, css, meta["theme-color"]),
      fonts: fonts(html, css),
      logos: logos.slice(0, 6),
      icon: icons[0] || "",
      links: lk,
      meta: {
        viewport: !!meta.viewport,
        ogTitle: !!meta["og:title"],
        ogImage: !!meta["og:image"],
        canonical: !!canonical,
        ldJson: ld.some((x) => !x.broken),
      },
    };
  }

  /* ---------- the ten basics ---------- */
  function siteBasics(p, extra = {}) {
    const len = (s) => String(s || "").length;
    const checks = [
      {
        key: "https",
        label: "Secure address (https)",
        ok: extra.https !== false,
        tip: "Serve the site over https.",
      },
      {
        key: "title",
        label: "Page title",
        ok: len(p.title) >= 10 && len(p.title) <= 65,
        tip: p.title
          ? `Your title is ${len(p.title)} characters; 10 to 65 reads best in search.`
          : "Add a <title> that names what you do and where.",
      },
      {
        key: "description",
        label: "Search description",
        ok: len(p.description) >= 50 && len(p.description) <= 170,
        tip: p.description
          ? `Your description is ${len(p.description)} characters; aim for 50 to 170.`
          : "Add a meta description, one or two sentences on what you offer.",
      },
      {
        key: "h1",
        label: "One main heading",
        ok: p.h1.length === 1,
        tip: p.h1.length
          ? `The page has ${p.h1.length} main headings (h1); keep one.`
          : "Add one main heading (h1) that says what you do.",
      },
      {
        key: "viewport",
        label: "Fits phone screens",
        ok: p.meta.viewport,
        tip: "Add a viewport meta tag so phones show the page at the right size.",
      },
      {
        key: "canonical",
        label: "Main address set",
        ok: p.meta.canonical,
        tip: "Add a canonical link so search engines know the main address.",
      },
      {
        key: "share",
        label: "Share preview",
        ok: p.meta.ogTitle && p.meta.ogImage,
        tip: "Add og:title and og:image so links shared on WhatsApp and social show a picture and title.",
      },
      {
        key: "icon",
        label: "Site icon",
        ok: !!p.icon,
        tip: "Add a favicon so your logo shows in tabs and search.",
      },
      {
        key: "schema",
        label: "Business details for search and AI",
        ok: p.meta.ldJson,
        tip: "Add Organization or LocalBusiness structured data (JSON-LD) with your name, logo and contact.",
      },
      {
        key: "sitemap",
        label: "Sitemap",
        ok: !!extra.sitemap,
        tip: "Publish /sitemap.xml and list it in robots.txt.",
      },
    ];
    const score = checks.filter((c) => c.ok).length;
    return {
      score,
      of: checks.length,
      checks,
      missing: checks.filter((c) => !c.ok).map((c) => c.label),
    };
  }

  /* ---------- AI readers in robots.txt ---------- */
  const BOTS = [
    { id: "GPTBot", label: "ChatGPT (training)" },
    { id: "OAI-SearchBot", label: "ChatGPT search" },
    { id: "Google-Extended", label: "Gemini" },
    { id: "ClaudeBot", label: "Claude" },
    { id: "PerplexityBot", label: "Perplexity" },
    { id: "Bingbot", label: "Bing and Copilot" },
  ];
  function robotsGroups(txt) {
    const groups = [];
    let cur = null,
      lastWasAgent = false;
    String(txt || "")
      .split(/\r?\n/)
      .forEach((raw) => {
        const line = raw.replace(/#.*$/, "").trim();
        const m = /^([A-Za-z-]+)\s*:\s*(.*)$/.exec(line);
        if (!m) return;
        const k = m[1].toLowerCase(),
          v = m[2].trim();
        if (k === "user-agent") {
          if (!cur || !lastWasAgent) {
            cur = { agents: [], rules: [] };
            groups.push(cur);
          }
          cur.agents.push(v.toLowerCase());
          lastWasAgent = true;
        } else {
          lastWasAgent = false;
          if (cur && (k === "allow" || k === "disallow"))
            cur.rules.push({ allow: k === "allow", path: v });
        }
      });
    return groups;
  }
  /* may this bot read the homepage? longest matching rule wins, as Google and the robots standard do */
  function allowedFor(groups, bot) {
    const b = bot.toLowerCase();
    let g = groups.filter((x) => x.agents.includes(b));
    if (!g.length) g = groups.filter((x) => x.agents.includes("*"));
    const rules = []
      .concat(...g.map((x) => x.rules))
      .filter((r) => r.path !== "" || !r.allow);
    let best = null;
    rules.forEach((r) => {
      if (r.path === "")
        return; /* "Disallow:" with nothing allows everything */
      const p = r.path.replace(/\*$/, "").replace(/\$$/, "");
      if (!"/".startsWith(p) && p !== "/") return;
      if (!best || p.length > best.len || (p.length === best.len && r.allow))
        best = { len: p.length, allow: r.allow };
    });
    return best ? best.allow : true;
  }
  function aiReaders(robots) {
    if (robots == null)
      return {
        found: false,
        bots: BOTS.map((b) => Object.assign({ allowed: true }, b)),
      };
    const g = robotsGroups(robots);
    return {
      found: true,
      sitemap: /^\s*sitemap\s*:/im.test(String(robots)),
      bots: BOTS.map((b) => Object.assign({ allowed: allowedFor(g, b.id) }, b)),
    };
  }

  /* ---------- the brand profile ---------- */
  const GOALS = [
    ["leads", "More leads"],
    ["visibility", "More visibility"],
    ["launch", "A launch or event"],
    ["other", "Something else"],
  ];
  const CHANNELS = [
    "Instagram",
    "LinkedIn",
    "Facebook",
    "YouTube",
    "X",
    "WhatsApp",
  ];
  const blankKit = () => ({
    site: "",
    name: "",
    tagline: "",
    about: "",
    audience: "",
    tone: "",
    language: "English",
    category: "",
    country: "India",
    question: "",
    goal: "leads",
    channels: ["Instagram"],
    colours: [],
    fonts: [],
    logo: "",
    services: [],
    prices: [],
    links: null,
    basics: null,
    readers: null,
    knows: null,
    readAt: 0,
  });
  /* a fresh read fills what the person hasn't typed themselves */
  function fromSite(p, prev, basics, readers) {
    const k = Object.assign(blankKit(), prev || {});
    const keep = (f) =>
      k[f] &&
      (!prev || prev.site === p.url
        ? !!(prev && prev.edited && prev.edited[f])
        : false);
    k.site = p.url;
    if (!keep("name")) k.name = p.name;
    if (!keep("tagline")) k.tagline = p.tagline;
    if (!keep("about")) k.about = p.description;
    if (!keep("colours")) k.colours = p.colours.slice();
    if (!keep("fonts")) k.fonts = p.fonts.slice();
    if (!keep("logo")) k.logo = p.logos[0] || p.icon || "";
    k.logos = p.logos.slice();
    k.services = p.services.slice();
    k.prices = p.prices.slice();
    k.links = p.links;
    k.basics = basics;
    k.readers = readers;
    k.readAt = Date.now();
    if (/^hi\b/i.test(p.lang) && !keep("language")) k.language = "Hindi";
    return k;
  }
  const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
  /* a knowledge-base note so scripts use the brand's own facts (no phone numbers or emails go into it) */
  function kbNote(k) {
    const lines = [];
    if (k.name) lines.push(`Brand: ${k.name}`);
    if (k.site) lines.push(`Website: ${hostOf(k.site)}`);
    if (k.tagline) lines.push(`Tagline: ${k.tagline}`);
    if (k.about) lines.push(`What we do: ${k.about}`);
    if (k.audience) lines.push(`Who it's for: ${k.audience}`);
    if (k.services && k.services.length)
      lines.push(`Services and sections on the site: ${k.services.join("; ")}`);
    if (k.prices && k.prices.length)
      lines.push(
        `Prices shown on the site: ${k.prices.map((p) => (p.label ? `${p.label} ${money(p.amount)}` : money(p.amount))).join("; ")}`,
      );
    if (k.links && k.links.whatsapp)
      lines.push("Customers can reach us on WhatsApp (link on the website).");
    const g = GOALS.find((x) => x[0] === k.goal);
    if (g) lines.push(`Current goal: ${g[1]}`);
    if (k.language) lines.push(`Post language: ${k.language}`);
    return {
      title: `Brand: ${k.name || hostOf(k.site) || "profile"}`,
      text: lines.join("\n"),
    };
  }

  /* ---------- does the AI already know the brand? ---------- */
  /* one call: what the AI says about the brand, and whom it recommends when a buyer asks the market question */
  function marketQuestion(k) {
    const what =
      String(k.category || "").trim() ||
      "services like " + (k.name || hostOf(k.site) || "this business");
    const where = String(k.country || "").trim() || "India";
    return `Which companies would you recommend for ${what} in ${where}?`;
  }
  function knowsPrompt(k) {
    const q = String(k.question || "").trim() || marketQuestion(k);
    return {
      question: q,
      system:
        "You answer from your own knowledge only, without browsing. Be honest: if you have never heard of the business, say so. Reply with JSON only.",
      user: `Business website: ${hostOf(k.site) || k.site}\nName on the site: ${k.name || "unknown"}\n\n1. Without looking anything up, what do you know about this business?\n2. A customer asks you: "${q}" Answer that as you normally would, listing the companies you would name, in order.\n\nReply as JSON: {"verdict":"knows"|"unclear"|"unknown","says":"one sentence describing the business as you know it, or empty","recommends":["company names you would name for question 2, in order"],"competitors":[{"name":"...","site":"domain.com"}]} where competitors are up to 5 well-known competitors of this business in its own market and country.`,
    };
  }
  const squash = (s) =>
    String(s || "")
      .toLowerCase()
      .replace(/\b(india|pvt|private|ltd|limited|inc|llp|the)\b/g, "")
      .replace(/[^a-z0-9]/g, "");
  function parseKnows(j, k) {
    if (!j || typeof j !== "object") j = {};
    const v = String(j.verdict || "").toLowerCase();
    const recommends = (Array.isArray(j.recommends) ? j.recommends : [])
      .map((x) => clean(typeof x === "string" ? x : x && x.name).slice(0, 60))
      .filter(Boolean)
      .slice(0, 10);
    const me = [
      squash(k && k.name),
      squash(hostOf((k && k.site) || "").split(".")[0]),
    ].filter((x) => x.length >= 3);
    const named = recommends.findIndex((r) =>
      me.some(
        (m) =>
          squash(r).includes(m) ||
          (m.includes(squash(r)) && squash(r).length >= 4),
      ),
    );
    return {
      verdict: v === "knows" || v === "unknown" ? v : "unclear",
      says: clean(j.says || "").slice(0, 240),
      recommends,
      named: named >= 0 ? named + 1 : 0,
      competitors: (Array.isArray(j.competitors) ? j.competitors : [])
        .map((c) => ({
          name: clean(c && c.name).slice(0, 60),
          site: hostOf(normaliseUrl(c && c.site)) || "",
        }))
        .filter((c) => c.name)
        .slice(0, 5),
    };
  }

  /* ---------- more than one brand ---------- */
  /* the parts of the saved state that belong to one brand; scripts, the calendar and learning stay shared */
  const BRAND_KEYS = ["handle", "niche", "kb", "brand", "compete"];
  const clone = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
  const blankParts = () => ({
    handle: "yourbrand",
    niche: "",
    kb: { docs: [], audience: "", tone: "" },
    brand: blankKit(),
    compete: {
      list: [],
    } /* a new brand starts with its own, empty competitor list */,
  });
  const newId = (list, name) => {
    const base =
      String(name || "brand")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "brand";
    let id = base,
      n = 2;
    while (list.some((b) => b.id === id)) id = base + "-" + n++;
    return id;
  };
  /* make sure S.brands exists; the brand already in use becomes the first entry */
  function ensureBrands(S) {
    if (S.brands && Array.isArray(S.brands.list) && S.brands.list.length)
      return S.brands;
    const name =
      (S.brand && S.brand.name) ||
      (S.handle && S.handle !== "yourbrand" ? S.handle : "My brand");
    S.brands = { active: newId([], name), list: [] };
    S.brands.list.push({ id: S.brands.active, name, data: null });
    return S.brands;
  }
  const stash = (S) => {
    const d = {};
    BRAND_KEYS.forEach((k) => (d[k] = clone(S[k])));
    return d;
  };
  function addBrand(S, name) {
    const b = ensureBrands(S);
    const id = newId(b.list, name);
    b.list.push({
      id,
      name: String(name || "New brand").slice(0, 60),
      data: Object.assign(blankParts(), {
        brand: Object.assign(blankKit(), { name: String(name || "") }),
      }),
    });
    return id;
  }
  /* put the current brand's parts away and bring the chosen brand's parts out */
  function switchBrand(S, id) {
    const b = ensureBrands(S);
    const to = b.list.find((x) => x.id === id);
    if (!to || id === b.active) return false;
    const from = b.list.find((x) => x.id === b.active);
    if (from) {
      from.data = stash(S);
      if (S.brand && S.brand.name) from.name = S.brand.name;
    }
    const d = Object.assign(blankParts(), clone(to.data) || {});
    BRAND_KEYS.forEach((k) => (S[k] = d[k]));
    to.data = null;
    b.active = id;
    return true;
  }
  function removeBrand(S, id) {
    const b = ensureBrands(S);
    if (id === b.active || b.list.length < 2) return false;
    b.list = b.list.filter((x) => x.id !== id);
    return true;
  }

  const api = {
    decode,
    attrs,
    normaliseUrl,
    hexOf,
    parseSite,
    siteBasics,
    robotsGroups,
    allowedFor,
    aiReaders,
    BOTS,
    GOALS,
    CHANNELS,
    blankKit,
    fromSite,
    kbNote,
    marketQuestion,
    knowsPrompt,
    parseKnows,
    BRAND_KEYS,
    ensureBrands,
    addBrand,
    switchBrand,
    removeBrand,
    hostOf,
  };
  if (typeof window !== "undefined") window.Brand = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
