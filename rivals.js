/* Compete: your Instagram and Meta ads next to the visa consultancies you compete with, week by week, and what your
 * own Meta ads brought in. Pure logic only (no DOM), so tests/rivals.test.js can check it; app.js draws the page.
 *
 * Where the numbers come from (all through Composio, signed in as you, nothing through our Worker):
 *  - Followers, posts per week, engagement and views: ScrapeCreators' public Instagram profile and posts tools.
 *  - Active ads: ScrapeCreators' copy of Meta's public Ad Library, by Facebook Page id.
 *  - Your spend, leads and cost per lead: Meta's own insights for your ad account (the metaads toolkit), read only.
 *  - Site visits a month: Similarweb's estimate for their website (GETANYAPI_SIMILARWEB_OVERVIEW), when Similarweb tracks it.
 * A refresh is one Composio sandbox run of a fixed script (script() below), because Composio cuts long replies to a short
 * preview when tools are run straight from the page, which dropped followers and most posts. Each refresh is saved as
 * that week's snapshot, so next week shows the change.
 */
(() => {
  "use strict";
  const DAY = 86400000;

  /* Indian visa consultancies running Meta ads in India on 17 Dec 2026 (Ad Library search for "visa consultant",
   * "schengen visa" and "visitor visa"), chosen for tourist and visit visas, the part of the market V-Visa sells in.
   * Everyone can change the list in the app; this is only where it starts. */
  const STARTERS = [
    {
      name: "Atlys",
      site: "atlys.com",
      ig: "atlys",
      pageId: "109060671022070",
      why: "Online visa app selling the same tourist visas (Schengen, UK, Dubai) with heavy Meta ads",
    },
    {
      name: "Easy Visa Consultants",
      site: "easyvisaconsultants.com",
      ig: "easyvisaconsultants",
      pageId: "440143152764212",
      why: "Tourist and study visas, posts several reels a day, large following",
    },
    {
      name: "Akash Immigrations",
      ig: "akashimmigrations",
      pageId: "2168626393460933",
      why: "Visitor visa approval stories, the same kind of proof content you post",
    },
    {
      name: "Y-Axis",
      site: "y-axis.com",
      ig: "yaxisoverseas",
      pageId: "176561792197869",
      why: "The biggest overseas consultancy brand; the benchmark for reach",
    },
    {
      name: "Gloviso",
      site: "gloviso.com",
      ig: "glovisotravels",
      pageId: "135565456307297",
      why: "Delhi tourist visa experts (USA, UK, Europe), close to your size and offer",
    },
    {
      name: "The Visa Street",
      ig: "thevisastreet",
      pageId: "104905085947984",
      why: "Visitor visa ads for Schengen and Australia aimed at first-time travellers",
    },
    {
      name: "Travanya",
      site: "travanya.com",
      ig: "travanya.india",
      pageId: "150058135471047",
      why: "Travel agency with visa ads; shows what a travel brand spends on visas",
    },
    {
      name: "Oneway Visa Consultant",
      ig: "",
      pageId: "102114799282245",
      why: "Most active visa advertiser in the search (13 ads); no public Instagram found",
    },
  ];
  const PRICE = 0.001; // US$ per lookup on Composio's instant account, Dec 2026 (ScrapeCreators $0.000994, Similarweb ~$0.0008)
  const INR_PER_USD = 90; // rough, only to show the cost in rupees
  const AD_PAGES = 4; // Ad Library pages read per Page; more than that shows as "N+"

  /* ---------- reading Composio replies ---------- */
  const num = (v) => {
    const n = typeof v === "string" ? parseFloat(v) : v;
    return typeof n === "number" && isFinite(n) ? n : null;
  };
  const inner = (d) => (d && d.data && d.data.user ? d.data : d) || {};
  /** SCRAPECREATORS_GET_INSTAGRAM_PROFILE → { handle, name, followers, posts } */
  function parseProfile(d) {
    const u = inner(d).user || {};
    if (!u.username) return null;
    return {
      handle: u.username,
      name: u.full_name || u.username,
      followers: num(u.follower_count),
      posts: num(u.timeline_media_count),
      avatar: u.profile_pic_url || "",
    };
  }
  /** SCRAPECREATORS_LIST_INSTAGRAM_USER_POSTS → [{ code, t, likes, comments, views }] */
  function parsePosts(d) {
    const items = (d && (d.items || (d.data && d.data.items))) || [];
    return items
      .map((p) => {
        const t = p.created_at
          ? Date.parse(p.created_at)
          : num(p.taken_at)
            ? p.taken_at * 1000
            : null;
        return {
          code: p.code || "",
          t,
          likes: num(p.like_count) || 0,
          comments: num(p.comment_count) || 0,
          views: num(p.ig_play_count) || num(p.play_count),
        };
      })
      .filter((p) => p.t);
  }
  /** SCRAPECREATORS_LIST_FACEBOOK_COMPANY_ADS → { count, more } (one page holds up to 30 ads) */
  function parseAds(d) {
    const items = (d && (d.items || (d.data && d.data.items))) || [];
    const active = items.filter((a) => a.is_active !== false);
    return { count: active.length, more: !!(d && d.has_more) };
  }

  /* ---------- the weekly numbers ---------- */
  /** Followers, posts per week, engagement and average views from one page of recent posts.
   *  Pinned posts come first and are old, so anything more than 30 days old is left out. When all the posts we have
   *  are newer than a week and fill the page (accounts that post many times a day), posts per week is worked out from their spread and
   *  marked as an estimate. Engagement leaves out posts under a day old when there are enough others. */
  function stats(posts, followers, now = Date.now()) {
    const recent = (posts || [])
      .filter((p) => p.t <= now && now - p.t <= 30 * DAY)
      .sort((a, b) => b.t - a.t);
    let perWeek = null,
      estimate = false;
    if (recent.length) {
      const oldest = recent[recent.length - 1].t;
      /* a short page (under 10 posts) that doesn't reach back a week is simply all they posted */
      if (
        now - oldest >= 7 * DAY ||
        recent.length < (posts || []).length ||
        recent.length < 10
      )
        perWeek = recent.filter((p) => now - p.t <= 7 * DAY).length;
      else {
        const span = Math.max((now - oldest) / DAY, 1);
        perWeek = Math.round((recent.length / span) * 7);
        estimate = true;
      }
    } else if (posts && posts.length) perWeek = 0;
    const settled = recent.filter((p) => now - p.t >= DAY);
    const use = settled.length >= 3 ? settled : recent;
    const avg = (xs) =>
      xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null;
    const inter = avg(use.map((p) => p.likes + p.comments));
    const views = use.filter((p) => p.views != null).map((p) => p.views);
    const best = use.slice().sort((a, b) => b.likes - a.likes)[0] || null;
    return {
      followers: followers == null ? null : followers,
      perWeek,
      estimate,
      engagement:
        inter == null || !followers ? null : (inter / followers) * 100,
      interactions: inter == null ? null : Math.round(inter),
      views: views.length ? Math.round(avg(views)) : null,
      sample: use.length,
      best: best && best.code ? best.code : "",
    };
  }

  /* ---------- ranking ---------- */
  const METRICS = [
    { key: "followers", label: "Followers", up: true },
    { key: "perWeek", label: "Posts / week", up: true },
    { key: "engagement", label: "Engagement", up: true },
    { key: "views", label: "Avg views", up: true },
    { key: "ads", label: "Active ads", up: true },
    { key: "visits", label: "Site visits / mo", up: true },
  ];
  /** Rows sorted by one metric (missing values last), each with its place. */
  function rank(rows, key) {
    const has = rows.filter((r) => r[key] != null),
      none = rows.filter((r) => r[key] == null);
    has.sort((a, b) => b[key] - a[key]);
    return [...has, ...none].map((r, i) => ({
      ...r,
      place: r[key] == null ? null : i + 1,
    }));
  }
  /** Where you stand on every metric: { key: { place, of } }. */
  function standing(rows, ownId) {
    const out = {};
    METRICS.forEach((m) => {
      const r = rank(rows, m.key),
        me = r.find((x) => x.id === ownId);
      out[m.key] = {
        place: me ? me.place : null,
        of: r.filter((x) => x.place != null).length,
      };
    });
    return out;
  }

  /* ---------- weeks and history ---------- */
  /** ISO week as "2026-W51" (weeks start on Monday). */
  function weekKey(t) {
    const d = new Date(t);
    const day = d.getUTCDay() || 7;
    const thu = new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 4 - day),
    );
    const y = thu.getUTCFullYear();
    const w = Math.ceil(((thu - Date.UTC(y, 0, 1)) / DAY + 1) / 7);
    return y + "-W" + String(w).padStart(2, "0");
  }
  /** Save this week's numbers. History is { "2026-W51": { at, rows: { id: {...} } } }, newest 12 weeks kept. */
  function remember(history, rows, now = Date.now()) {
    const h = Object.assign({}, history || {}),
      k = weekKey(now);
    const keep = {};
    rows.forEach((r) => {
      keep[r.id] = {};
      METRICS.forEach((m) => {
        if (r[m.key] != null) keep[r.id][m.key] = r[m.key];
      });
    });
    h[k] = {
      at: now,
      rows: Object.assign({}, (h[k] && h[k].rows) || {}, keep),
    };
    Object.keys(h)
      .sort()
      .slice(0, -12)
      .forEach((x) => delete h[x]);
    return h;
  }
  /** The latest saved week before this one, for the "vs last week" change. */
  function lastWeek(history, now = Date.now()) {
    const k = weekKey(now),
      ks = Object.keys(history || {})
        .filter((x) => x < k)
        .sort();
    return ks.length ? history[ks[ks.length - 1]] : null;
  }
  const change = (now, then) =>
    now == null || then == null ? null : now - then;

  /* ---------- your Meta ad results ---------- */
  const LEAD_TYPES = [
    "lead",
    "onsite_conversion.lead_grouped",
    "leadgen_grouped",
    "offsite_conversion.fb_pixel_lead",
  ];
  const CHAT_TYPE = "onsite_conversion.messaging_conversation_started_7d";
  const actionOf = (row, types) => {
    const list = (row && row.actions) || [];
    for (const t of types) {
      const a = list.find((x) => x.action_type === t);
      if (a) return num(a.value) || 0;
    }
    return 0;
  };
  /** METAADS_GET_INSIGHTS rows (level ad) → per ad and in total: spend, leads, chats, cost per lead. */
  function results(rows) {
    const list = ((rows && (rows.data || rows)) || []).filter(
      (r) => r && typeof r === "object",
    );
    const ads = list.map((r) => {
      const spend = num(r.spend) || 0,
        leads = actionOf(r, LEAD_TYPES),
        chats = actionOf(r, [CHAT_TYPE]);
      return {
        id: r.ad_id || r.campaign_id || "",
        name: r.ad_name || r.campaign_name || r.date_start || "Ad",
        campaign: r.campaign_name || "",
        day: r.date_start || "",
        spend,
        impressions: num(r.impressions) || 0,
        clicks: num(r.clicks) || 0,
        leads,
        chats,
        cpl: leads ? spend / leads : null,
      };
    });
    const total = ads.reduce(
      (t, a) => ({
        spend: t.spend + a.spend,
        impressions: t.impressions + a.impressions,
        clicks: t.clicks + a.clicks,
        leads: t.leads + a.leads,
        chats: t.chats + a.chats,
      }),
      { spend: 0, impressions: 0, clicks: 0, leads: 0, chats: 0 },
    );
    total.cpl = total.leads ? total.spend / total.leads : null;
    total.ctr = total.impressions
      ? (total.clicks / total.impressions) * 100
      : null;
    ads.sort((a, b) =>
      a.cpl == null ? 1 : b.cpl == null ? -1 : a.cpl - b.cpl,
    );
    return { ads, total };
  }
  /** Ad accounts from METAADS_GET_AD_ACCOUNTS → [{ id: "act_…", name, currency }] */
  function adAccounts(d) {
    const list =
      (d && (d.data || d.ad_accounts || d.accounts || d.items)) || [];
    return (Array.isArray(list) ? list : [])
      .map((a) => ({
        id: String(a.id || a.account_id || "").replace(/^(?!act_)/, "act_"),
        name: a.name || a.account_name || "",
        currency: a.currency || "",
      }))
      .filter((a) => /^act_\d+$/.test(a.id));
  }

  /* ---------- what a refresh asks for ---------- */
  /** A website from a typed link or domain → "example.com" ("" when it doesn't look like one). */
  function siteOf(s) {
    const m = String(s || "")
      .trim()
      .toLowerCase()
      .match(/^(?:https?:\/\/)?([^/?#:\s]+)/);
    const h = (m ? m[1] : "").replace(/^www\./, "");
    return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(h) ? h : "";
  }
  /** What the sandbox script reads for each row. Anything that isn't a plain handle, Page id or domain is dropped, so
   *  nothing typed on the page can reach the script as code. */
  function jobs(list, now = Date.now()) {
    const day = new Date(now).toISOString().slice(0, 10).replace(/-/g, "");
    return (list || [])
      .map((c) => ({
        id: String(c.id || ""),
        ig: handleOf(c.ig),
        page: /^\d{6,20}$/.test(String(c.pageId || "")) ? String(c.pageId) : "",
        site: siteOf(c.site),
        day,
      }))
      .filter(
        (j) => /^[a-z0-9-]{1,80}$/.test(j.id) && (j.ig || j.page || j.site),
      );
  }
  /** Lookups a refresh is likely to make: profile and posts per handle, about two Ad Library pages per Page, and one
   *  site-visits lookup per site (found from the Instagram bio when none is set). */
  function estimate(list) {
    const n = jobs(list).reduce(
      (t, j) =>
        t + (j.ig ? 2 : 0) + (j.page ? 2 : 0) + (j.site || j.ig ? 1 : 0),
      0,
    );
    return { lookups: n, usd: n * PRICE, inr: n * PRICE * INR_PER_USD };
  }
  const b64 = (str) =>
    typeof Buffer !== "undefined"
      ? Buffer.from(str, "utf8").toString("base64")
      : btoa(unescape(encodeURIComponent(str)));
  const MARK = "MITTO_RIVALS:";
  /** The fixed Python script one refresh runs in Composio's sandbox, with the rows as base64 JSON (never as code). It
   *  calls only the read-only tools named in it and prints one line: MITTO_RIVALS: followed by compact JSON. */
  function script(js) {
    const payload = b64(JSON.stringify(js || []));
    return String.raw`import json, base64, re, time, io, contextlib
from concurrent.futures import ThreadPoolExecutor
JOBS = json.loads(base64.b64decode("${payload}").decode("utf-8"))
SKIP = re.compile(r"(^|\.)(linktr\.ee|linkin\.bio|lnk\.bio|beacons\.ai|bio\.link|taplink\.cc|instagram\.com|facebook\.com|fb\.me|fb\.com|wa\.me|whatsapp\.com|youtu\.be|youtube\.com|bit\.ly|tinyurl\.com|docs\.google\.com|forms\.gle|t\.me|linkedin\.com|x\.com|twitter\.com)$")
def host(u):
    m = re.match(r"^(?:https?://)?([^/?#:\s]+)", str(u or "").strip().lower())
    h = m.group(1) if m else ""
    if h.startswith("www."):
        h = h[4:]
    return h if re.match(r"^[a-z0-9.-]+\.[a-z]{2,}$", h) and not SKIP.search(h) else ""
def ms(p):
    t = p.get("taken_at")
    if isinstance(t, (int, float)) and t > 0:
        return int(t * 1000)
    c = p.get("created_at")
    if isinstance(c, str) and len(c) >= 19:
        try:
            return int(time.mktime(time.strptime(c[:19], "%Y-%m-%dT%H:%M:%S")) * 1000 - time.timezone * 1000)
        except Exception:
            return None
    return None
def one(j):
    o = {"id": j["id"], "c": 0}
    def call(slug, args):
        o["c"] += 1
        r, e = run_composio_tool(slug, args)
        if e:
            raise Exception(str(e)[:160])
        return (r or {}).get("data") or {}
    links = []
    if j.get("ig"):
        try:
            d = call("SCRAPECREATORS_GET_INSTAGRAM_PROFILE", {"handle": j["ig"], "trim": True})
            u = (d.get("data") or {}).get("user") or d.get("user") or {}
            o["p"] = {"u": u.get("username"), "n": u.get("full_name"), "f": u.get("follower_count"), "m": u.get("timeline_media_count")}
            links = [u.get("external_url")] + [b.get("url") for b in (u.get("bio_links") or []) if isinstance(b, dict)]
        except Exception as e:
            o["pe"] = str(e)
        try:
            d = call("SCRAPECREATORS_LIST_INSTAGRAM_USER_POSTS", {"handle": j["ig"]})
            items = d.get("items") or (d.get("data") or {}).get("items") or []
            o["s"] = [[x.get("code") or "", ms(x), x.get("like_count") or 0, x.get("comment_count") or 0, x.get("ig_play_count") if x.get("ig_play_count") is not None else x.get("play_count")] for x in items if isinstance(x, dict)]
            f = (d.get("user") or {}).get("follower_count")
            if f is not None:
                o["sf"] = f
        except Exception as e:
            o["se"] = str(e)
    if j.get("page"):
        try:
            n, cur, more = 0, None, False
            for i in range(${AD_PAGES}):
                a = {"page_id": j["page"], "status": "ACTIVE", "country": "IN"}
                if cur:
                    a["cursor"] = cur
                d = call("SCRAPECREATORS_LIST_FACEBOOK_COMPANY_ADS", a)
                n += sum(1 for x in (d.get("items") or []) if isinstance(x, dict) and x.get("is_active") is not False)
                cur = d.get("next_cursor")
                more = bool(d.get("has_more")) and bool(cur)
                if not more:
                    break
            o["a"] = [n, more]
        except Exception as e:
            o["ae"] = str(e)
    site = j.get("site") or next((h for h in map(host, links) if h), "")
    if site:
        o["w"] = site
        try:
            d = call("GETANYAPI_SIMILARWEB_OVERVIEW", {"domain": site, "max_cost_usd": "0.005", "idempotency_key": "mitto-visits-" + site + "-" + j["day"], "jq": "{found, v: .data.monthlyVisits, h: [.data.visitsHistory[]?.visits]}"})
            r = d
            for k in ("output", "data", "result"):
                if isinstance(r, dict) and "v" not in r and isinstance(r.get(k), dict):
                    r = r[k]
            o["v"] = [r.get("v"), r.get("h") or []] if r.get("found") and r.get("v") is not None else None
        except Exception as e:
            o["ve"] = str(e)
    return o
with contextlib.redirect_stdout(io.StringIO()):
    with ThreadPoolExecutor(max_workers=max(1, min(12, len(JOBS)))) as ex:
        OUT = list(ex.map(one, JOBS))
print("${MARK}" + json.dumps(OUT, separators=(",", ":")))`;
  }
  /** The script's printed line → its rows, or null when the line isn't there. Takes the sandbox's stdout, or the whole
   *  reply as text when the stdout came back escaped inside it. */
  function parseRun(text) {
    const t = String(text || ""),
      i = t.lastIndexOf(MARK);
    if (i < 0) return null;
    let rest = t.slice(i + MARK.length);
    try {
      if (rest.startsWith('[{\\"') || rest.startsWith("[]\\"))
        rest = JSON.parse('"' + rest.split("\\n")[0].replace(/"$/, "") + '"');
      else rest = rest.split("\n")[0];
      const v = JSON.parse(rest.trim());
      return Array.isArray(v) ? v : null;
    } catch (e) {
      return null;
    }
  }
  /** Turn the script's rows into table rows, in list order. */
  function collectRun(list, out, now = Date.now()) {
    const by = new Map((out || []).map((o) => [o.id, o]));
    return (list || []).map((c) => {
      const o = by.get(c.id) || {},
        errs = [o.pe, o.se, o.ae, o.ve].filter(Boolean);
      const posts = Array.isArray(o.s)
        ? o.s
            .map(([code, t, likes, comments, views]) => ({
              code: code || "",
              t: num(t),
              likes: num(likes) || 0,
              comments: num(comments) || 0,
              views: num(views),
            }))
            .filter((p) => p.t)
        : null;
      const followers = num(o.p && o.p.f) != null ? num(o.p.f) : num(o.sf);
      const s = posts ? stats(posts, followers, now) : {};
      const h = o.v && Array.isArray(o.v[1]) ? o.v[1].map(num) : [];
      return {
        id: c.id,
        name: c.name,
        ig: c.ig,
        own: !!c.own,
        followers,
        perWeek: s.perWeek == null ? null : s.perWeek,
        estimate: !!s.estimate,
        engagement: s.engagement == null ? null : s.engagement,
        views: s.views == null ? null : s.views,
        best: s.best || "",
        ads: Array.isArray(o.a) ? num(o.a[0]) : null,
        adsMore: Array.isArray(o.a) ? !!o.a[1] : false,
        site: o.w || siteOf(c.site),
        visits: o.v ? num(o.v[0]) : null,
        visitsPrev: h.length > 1 ? h[h.length - 2] : null,
        tracked: o.w ? !!o.v : null,
        lookups: num(o.c) || 0,
        error: errs.join(" · "),
      };
    });
  }

  /* ---------- the competitor list ---------- */
  const slug = (s) =>
    String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "x";
  /** "@name", an instagram.com link or a bare handle → handle. */
  function handleOf(s) {
    const t = String(s || "").trim();
    const m = t.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
    const h = (m ? m[1] : t).replace(/^@/, "");
    return /^[A-Za-z0-9._]{1,30}$/.test(h) ? h.toLowerCase() : "";
  }
  /** A Facebook Page id, or the id in an Ad Library link (view_all_page_id=…). */
  function pageIdOf(s) {
    const t = String(s || "").trim();
    const m = t.match(/view_all_page_id=(\d+)/) || t.match(/^(\d{6,20})$/);
    return m ? m[1] : "";
  }
  /** Your handles once each, in order (the same Instagram can be connected more than once). */
  const uniq = (hs) =>
    (hs || []).map(handleOf).filter((h, i, a) => h && a.indexOf(h) === i);
  function starterList(ownHandles) {
    const own = uniq(ownHandles).map((h, i) => ({
      id: "own-" + slug(h),
      name: "@" + h,
      ig: h,
      pageId: "",
      own: true,
      why: i ? "Your account" : "Your main account",
    }));
    return own.concat(STARTERS.map((c) => ({ id: slug(c.name), ...c })));
  }

  const fmtMoney = (v, cur = "INR") =>
    v == null
      ? "n/a"
      : (cur === "INR" ? "₹" : cur + " ") +
        (v >= 100 ? Math.round(v).toLocaleString("en-IN") : v.toFixed(2));

  const api = {
    STARTERS,
    METRICS,
    PRICE,
    parseProfile,
    parsePosts,
    parseAds,
    stats,
    rank,
    standing,
    weekKey,
    remember,
    lastWeek,
    change,
    results,
    adAccounts,
    AD_PAGES,
    siteOf,
    jobs,
    estimate,
    script,
    parseRun,
    collectRun,
    uniq,
    handleOf,
    pageIdOf,
    starterList,
    slug,
    fmtMoney,
  };
  if (typeof window !== "undefined") window.Rivals = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
