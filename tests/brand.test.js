/* Tests for the Brand page's logic: reading a homepage into a brand profile, the ten site basics, AI readers in
 * robots.txt, the AI check and switching between brands. Run: node tests/brand.test.js */
const B = require("../brand.js");
let fail = 0;
const ok = (c, m) => {
  console.log((c ? "ok   " : "FAIL ") + m);
  if (!c) fail++;
};

const HTML = `<!doctype html><html lang="en-IN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Papers Done | Government documents, sorted</title>
<meta name="description" content="PAN, Aadhaar, passport and GST help from one Bengaluru team, with flat fees and WhatsApp updates.">
<meta property="og:title" content="Papers Done"><meta property="og:image" content="/og.png">
<meta name="theme-color" content="#1702AC">
<link rel="icon" href="/favicon.ico"><link rel="canonical" href="https://papersdone.in/">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;700&amp;family=Caveat&amp;display=swap" rel="stylesheet">
<style>:root{--brand-primary:#1702ac;--ink:#1E293B} body{font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#1e293b;background:#ffffff}</style>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Papers Done","logo":"https://papersdone.in/logo.svg","sameAs":["https://www.instagram.com/papersdone/"]}</script>
</head><body>
<header><img src="/img/logo.png" alt="Papers Done logo"></header>
<h1>From paperwork chaos to sorted</h1>
<h2>PAN Card</h2><p>New PAN card ₹999 flat.</p>
<h2>Passport</h2><p>Fresh passport Rs. 2,000 all in.</p>
<h3>FAQ</h3>
<a href="https://wa.me/919999999999">Chat on WhatsApp</a>
<a href="https://www.instagram.com/p/abc123/">a post</a>
<a href="https://www.linkedin.com/company/papers-done/">LinkedIn</a>
<script>var x = "#ff0000";</script>
</body></html>`;
const CSS = `.btn{background:#1702AC;color:#fff}.btn:hover{background:#1702ac}.muted{color:#888888}`;

const p = B.parseSite(HTML, "https://papersdone.in/", CSS);
ok(p.name === "Papers Done", "name from og/site data: " + p.name);
ok(p.title.startsWith("Papers Done |"), "title");
ok(
  p.tagline === "From paperwork chaos to sorted",
  "tagline from the main heading",
);
ok(p.colours[0] === "#1702ac", "brand colour first: " + p.colours.join(","));
ok(p.colours.includes("#1e293b"), "dark text colour kept");
ok(!p.colours.includes("#ff0000"), "colours inside scripts ignored");
ok(
  !p.colours.includes("#ffffff") && !p.colours.includes("#888888"),
  "white and grey dropped",
);
ok(
  p.fonts[0] === "Plus Jakarta Sans" && p.fonts.includes("Caveat"),
  "fonts: " + p.fonts.join(","),
);
ok(
  p.logos[0] === "https://papersdone.in/logo.svg",
  "logo from structured data first",
);
ok(
  p.logos.includes("https://papersdone.in/img/logo.png"),
  "logo image on the page found",
);
ok(p.links.whatsapp && !p.links.phone, "WhatsApp link seen");
ok(
  p.links.social.instagram === "https://www.instagram.com/papersdone/",
  "Instagram from sameAs, not a post link",
);
ok(
  p.links.social.linkedin === "https://www.linkedin.com/company/papers-done/",
  "LinkedIn profile",
);
ok(
  p.services.includes("PAN Card") &&
    p.services.includes("Passport") &&
    !p.services.includes("FAQ"),
  "services without FAQ",
);
ok(
  p.prices.some((x) => x.amount === 999 && /PAN card/i.test(x.label)),
  "₹999 PAN price: " + JSON.stringify(p.prices),
);
ok(
  p.prices.some((x) => x.amount === 2000),
  "Rs. 2,000 price",
);
ok(p.lang === "en-IN", "language");

const bs = B.siteBasics(p, { https: true, sitemap: false });
ok(bs.of === 10, "ten basics");
ok(bs.score === 9, "score 9 of 10 (no sitemap): " + bs.score);
ok(
  bs.missing.length === 1 && bs.missing[0] === "Sitemap",
  "missing lists the sitemap",
);
const bare = B.parseSite(
  "<html><body><p>hi</p></body></html>",
  "https://bare.in/",
  "",
);
const bb = B.siteBasics(bare, { https: true, sitemap: false });
ok(bb.score === 1, "bare page scores 1 (https only): " + bb.score);
ok(
  bb.checks.find((c) => c.key === "title").tip.includes("<title>"),
  "tip for a missing title",
);

/* fonts behind variables and Next.js names, Tailwind class colours */
const NEXT = `<html><head><style>:root{--font-lexend:'__Lexend_9e8f1a', '__Lexend_Fallback_9e8f1a'}body{font-family:var(--font-lexend),ui-sans-serif}.hand{font-family:Caveat,cursive}.hand2{font-family:Caveat}h1{font-family:"Caveat"}</style></head><body><div class="bg-[#1702AC] text-white"></div><p class="text-[#1702ac]">x</p><p class="text-[#1702ac]">x</p></body></html>`;
const pn = B.parseSite(NEXT, "https://n.in/", "");
ok(
  pn.fonts[0] === "Lexend",
  "body font through a variable and a Next.js name: " + pn.fonts.join(","),
);
ok(pn.fonts.includes("Caveat"), "accent font kept");
ok(
  pn.colours[0] === "#1702ac",
  "Tailwind class colour counted: " + pn.colours.join(","),
);

/* robots */
const R1 = `User-agent: *\nDisallow: /admin\n\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: ClaudeBot\nUser-agent: PerplexityBot\nDisallow: /\nAllow: /$\n\nSitemap: https://papersdone.in/sitemap.xml`;
const r = B.aiReaders(R1);
const by = (id) => r.bots.find((b) => b.id === id).allowed;
ok(r.found && r.sitemap, "robots found with a sitemap line");
ok(by("GPTBot") === false, "GPTBot blocked");
ok(
  by("ClaudeBot") === true && by("PerplexityBot") === true,
  "Allow: /$ lets the homepage in for a shared group",
);
ok(
  by("Bingbot") === true && by("Google-Extended") === true,
  "others fall back to * (only /admin blocked)",
);
ok(
  B.aiReaders("User-agent: *\nDisallow: /").bots.every((b) => !b.allowed),
  "Disallow: / for everyone blocks all",
);
ok(
  B.aiReaders("User-agent: *\nDisallow:").bots.every((b) => b.allowed),
  "empty Disallow allows all",
);
ok(
  B.aiReaders(null).found === false &&
    B.aiReaders(null).bots.every((b) => b.allowed),
  "no robots.txt lets everyone in",
);

/* addresses */
ok(
  B.normaliseUrl("digidocsindia.com") === "https://digidocsindia.com/",
  "bare domain gets https",
);
ok(
  B.normaliseUrl("http://x.in/a#b") === "https://x.in/a",
  "http upgraded, hash dropped",
);
ok(
  B.normaliseUrl("localhost") === "" && B.normaliseUrl("ftp://a.b") === "",
  "odd addresses refused",
);

/* profile and knowledge note */
const k = B.fromSite(p, null, bs, r);
ok(
  k.name === "Papers Done" && k.logo === p.logos[0] && k.colours.length >= 2,
  "profile filled from the site",
);
k.audience = "Families and small shops";
const n = B.kbNote(k);
ok(n.title === "Brand: Papers Done", "note title");
ok(
  /PAN Card ₹999|PAN card ₹999/i.test(n.text) &&
    /WhatsApp/.test(n.text) &&
    !/9999999999/.test(n.text),
  "note has prices and WhatsApp but no phone number",
);
const k2 = Object.assign({}, k, {
  name: "My own name",
  edited: { name: true },
});
ok(
  B.fromSite(p, k2, bs, r).name === "My own name",
  "a name typed by hand survives a re-read",
);
ok(
  B.fromSite(
    p,
    Object.assign({}, k, { site: "https://other.in/", edited: { name: true } }),
    bs,
    r,
  ).name === "Papers Done",
  "a different site replaces it",
);

/* AI check */
k.category = "government document services";
const pr = B.knowsPrompt(k);
ok(
  pr.question ===
    "Which companies would you recommend for government document services in India?",
  "buyer question",
);
ok(
  pr.user.includes("papersdone.in") && !pr.user.includes("9999"),
  "prompt names the site only",
);
const kn = B.parseKnows(
  {
    verdict: "knows",
    says: "A <b>Bengaluru</b> document helper.",
    recommends: ["IndiaFilings", "Papers Done India", "Vakilsearch"],
    competitors: [
      { name: "IndiaFilings", site: "https://www.indiafilings.com/x" },
      { name: "" },
    ],
  },
  k,
);
ok(
  kn.verdict === "knows" && kn.says === "A Bengaluru document helper.",
  "verdict and cleaned quote",
);
ok(kn.named === 2, "named at #2: " + kn.named);
ok(
  kn.competitors.length === 1 && kn.competitors[0].site === "indiafilings.com",
  "competitors cleaned",
);
ok(
  B.parseKnows({ verdict: "maybe", recommends: ["A", "B"] }, k).named === 0,
  "not named, odd verdict becomes unclear",
);
ok(B.parseKnows(null, k).verdict === "unclear", "empty answer handled");

/* several brands */
const S = {
  handle: "vvisa",
  niche: "visas",
  kb: { docs: [{ id: 1, text: "v" }], audience: "", tone: "" },
  brand: Object.assign(B.blankKit(), { name: "V-Visa" }),
  compete: { list: [{ id: "atlys" }] },
  scripts: [{ id: "s1" }],
};
B.ensureBrands(S);
ok(
  S.brands.list.length === 1 && S.brands.list[0].name === "V-Visa",
  "current brand becomes the first entry",
);
const id = B.addBrand(S, "DigiDocs India");
ok(
  id === "digidocs-india" && S.brand.name === "V-Visa",
  "adding doesn't switch by itself",
);
ok(B.switchBrand(S, id), "switched");
ok(
  S.brand.name === "DigiDocs India" &&
    S.kb.docs.length === 0 &&
    S.compete.list.length === 0 &&
    S.handle === "yourbrand",
  "new brand starts clean",
);
ok(S.scripts.length === 1, "scripts stay shared");
S.kb.docs.push({ id: 2, text: "d" });
ok(B.switchBrand(S, "v-visa"), "switched back");
ok(
  S.brand.name === "V-Visa" &&
    S.kb.docs[0].text === "v" &&
    S.compete.list[0].id === "atlys" &&
    S.handle === "vvisa",
  "V-Visa restored",
);
B.switchBrand(S, id);
ok(S.kb.docs[0].text === "d", "DigiDocs notes kept");
ok(!B.removeBrand(S, id), "can't remove the open brand");
ok(
  B.removeBrand(S, "v-visa") && S.brands.list.length === 1,
  "removed the other one",
);
ok(B.addBrand(S, "DigiDocs India") === "digidocs-india-2", "ids stay unique");

if (fail) {
  console.log(fail + " failed");
  process.exit(1);
}
console.log("all brand tests passed");
