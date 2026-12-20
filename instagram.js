/* Instagram professional accounts through Composio, signed in the same way you sign in to Claude: no API key.
 * "Sign in with Composio" is Composio's own OAuth 2.1 sign-in (PKCE, public client, dynamic registration). The
 * browser then talks to Composio's MCP server (connect.composio.dev/mcp) with your access token, and Composio runs
 * read-only Instagram tools for the Instagram account you connected there. Nothing passes through any server of ours.
 */
(() => {
  "use strict";
  const ACTIVE = "rs_ig_active",
    TOKEN = "rs_composio",
    CLIENT = "rs_composio_client",
    PENDING = "rs_composio_pending",
    SNAP = "rs_ig_snap_",
    HIDDEN = "rs_ig_hidden",
    DAY = 86400;
  const ISSUER = "https://connect.composio.dev";
  const MCP = "https://connect.composio.dev/mcp";
  const SCOPE = "openid profile email offline_access";
  /* The only tools this page will ever ask Composio to run. All read-only. */
  const READ_ONLY = new Set([
    "INSTAGRAM_GET_USER_INFO",
    "INSTAGRAM_GET_IG_USER_MEDIA",
    "INSTAGRAM_GET_USER_INSIGHTS",
    "INSTAGRAM_GET_IG_MEDIA_INSIGHTS",
  ]);

  /* The tools used to publish. They only run when you press Post or Schedule on a finished video. */
  const WRITE = new Set([
    "INSTAGRAM_POST_IG_USER_MEDIA",
    "INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH",
    "LINKEDIN_UPLOAD_VIDEO",
    "LINKEDIN_CREATE_VIDEO_POST",
    "FACEBOOK_LIST_MANAGED_PAGES",
    "FACEBOOK_CREATE_VIDEO_POST",
    "TWITTER_CREATION_OF_A_POST",
  ]);

  /* Read-only tools for the Compete page: public Instagram numbers and Meta Ad Library counts for other accounts
   * (ScrapeCreators on Composio's instant account, billed to your Composio wallet at about $0.001 a call), and your
   * own Meta ad results. Nothing here can change an ad, a budget or a post. */
  const MARKET = new Set([
    "SCRAPECREATORS_GET_INSTAGRAM_PROFILE",
    "SCRAPECREATORS_LIST_INSTAGRAM_USER_POSTS",
    "SCRAPECREATORS_LIST_FACEBOOK_COMPANY_ADS",
    "METAADS_GET_AD_ACCOUNTS",
    "METAADS_GET_INSIGHTS",
  ]);

  class IGError extends Error {
    constructor(m, info) {
      super(m);
      this.name = "IGError";
      Object.assign(this, info || {});
    }
  }

  /* ---------- storage ---------- */
  const jget = (store, key) => {
    try {
      const s = store.getItem(key);
      return s ? JSON.parse(s) : null;
    } catch (e) {
      return null;
    }
  };
  const jset = (store, key, v) => {
    try {
      store.setItem(key, JSON.stringify(v));
    } catch (e) {
      /* storage blocked */
    }
  };
  const jdel = (store, key) => {
    try {
      store.removeItem(key);
    } catch (e) {
      /* storage blocked */
    }
  };
  const accounts = new Map();
  /* accounts you removed from Studio (they stay connected in Composio) */
  let hidden = new Set(jget(localStorage, HIDDEN) || []);
  let epoch = 0; // bumped on sign-out, so a request still in flight cannot bring the accounts back
  let activeId = null,
    mcpSession = null,
    tokens = jget(localStorage, TOKEN),
    setup = { signedIn: !!tokens, connected: null, note: "" };
  try {
    activeId = localStorage.getItem(ACTIVE);
  } catch (e) {
    /* storage blocked */
  }
  const saveActive = () => {
    try {
      if (activeId) localStorage.setItem(ACTIVE, activeId);
      else localStorage.removeItem(ACTIVE);
    } catch (e) {
      /* storage blocked */
    }
  };

  /* ---------- sign in with Composio (OAuth 2.1 + PKCE) ---------- */
  const b64url = (bytes) =>
    btoa(String.fromCharCode(...new Uint8Array(bytes)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  const rand = (n) => b64url(crypto.getRandomValues(new Uint8Array(n)));
  const redirectUri = () => location.origin + "/";
  let meta = null;
  async function metadata() {
    if (meta) return meta;
    const r = await fetch(ISSUER + "/.well-known/oauth-authorization-server");
    if (!r.ok) throw new IGError("Could not reach Composio's sign-in.");
    return (meta = await r.json());
  }
  /** Composio's sign-in server doesn't let browsers read its replies, so these two calls go through this site's own
   * relay (worker.js when deployed, the helper on your computer). The relay holds no secret. */
  async function relay(kind, contentType, body) {
    const headers = { "content-type": contentType };
    try {
      const h = window.Helper ? await window.Helper.session() : null;
      if (h && h.available && window.Helper.base === "")
        headers["X-Studio-Token"] = h.token; // only the helper on this computer, never a deployed site
    } catch (e) {
      /* no helper */
    }
    try {
      return await fetch("/api/oauth/" + kind, {
        method: "POST",
        headers,
        body,
      });
    } catch (e) {
      throw new IGError(
        "Could not reach the sign-in relay. Check your connection.",
      );
    }
  }
  async function registerClient(m) {
    const key = CLIENT + ":" + redirectUri(),
      have = jget(localStorage, key);
    if (have && have.client_id) return have.client_id;
    const r = await relay(
      "register",
      "application/json",
      JSON.stringify({
        client_name: "VVISA Studio",
        redirect_uris: [redirectUri()],
      }),
    );
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.client_id)
      throw new IGError("Composio did not accept this app's sign-in request.");
    jset(localStorage, key, { client_id: j.client_id });
    return j.client_id;
  }
  /** Sends the browser to Composio's sign-in page. Comes back to this page with ?code=…, which init() finishes. */
  async function signIn() {
    const m = await metadata(),
      client = await registerClient(m),
      verifier = rand(48),
      state = rand(16);
    const challenge = b64url(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)),
    );
    jset(sessionStorage, PENDING, { verifier, state, client });
    const u = new URL(m.authorization_endpoint);
    Object.entries({
      response_type: "code",
      client_id: client,
      redirect_uri: redirectUri(),
      scope: SCOPE,
      state,
      code_challenge: challenge,
      code_challenge_method: "S256",
      resource: MCP,
      prompt: "login", // always ask, so signing out and in again can switch to another Composio account
    }).forEach(([k, v]) => u.searchParams.set(k, v));
    location.assign(u.toString());
  }
  async function tokenRequest(params) {
    const r = await relay(
      "token",
      "application/x-www-form-urlencoded",
      new URLSearchParams(params).toString(),
    );
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token)
      throw new IGError(j.error_description || "Composio sign-in failed.", {
        needsLogin: true,
      });
    return j;
  }
  function keep(j, client) {
    tokens = {
      access: j.access_token,
      refresh: j.refresh_token || (tokens && tokens.refresh) || "",
      exp: Date.now() + (j.expires_in || 3600) * 1000 - 30000,
      client,
    };
    jset(localStorage, TOKEN, tokens);
    setup.signedIn = true;
  }
  /** Finishes a sign-in when the page was opened by Composio's redirect. Returns true if it handled one. */
  async function init() {
    const q = new URLSearchParams(location.search);
    const code = q.get("code"),
      state = q.get("state");
    if (!code || !state) return false;
    const p = jget(sessionStorage, PENDING);
    if (!p || p.state !== state) return false; // not ours
    jdel(sessionStorage, PENDING);
    history.replaceState(null, "", location.pathname);
    keep(
      await tokenRequest({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri(),
        client_id: p.client,
        code_verifier: p.verifier,
      }),
      p.client,
    );
    return true;
  }
  async function freshToken() {
    if (!tokens)
      throw new IGError("Sign in with Composio first.", { needsLogin: true });
    if (Date.now() < tokens.exp) return tokens.access;
    if (!tokens.refresh) throw signedOut();
    try {
      keep(
        await tokenRequest({
          grant_type: "refresh_token",
          refresh_token: tokens.refresh,
          client_id: tokens.client,
        }),
        tokens.client,
      );
    } catch (e) {
      throw signedOut();
    }
    return tokens.access;
  }
  function signedOut() {
    tokens = null;
    mcpSession = null;
    jdel(localStorage, TOKEN);
    setup.signedIn = false;
    return new IGError("Your Composio sign-in expired. Sign in again.", {
      needsLogin: true,
    });
  }
  function signOut() {
    epoch++;
    tokens = null;
    mcpSession = null;
    jdel(localStorage, TOKEN);
    jdel(sessionStorage, PENDING);
    try {
      /* every saved follower history, not only the accounts loaded right now */
      Object.keys(localStorage)
        .filter((k) => k.startsWith(SNAP))
        .forEach((k) => jdel(localStorage, k));
    } catch (e) {
      /* storage blocked */
    }
    accounts.forEach((a) => jdel(localStorage, SNAP + a.id));
    accounts.clear();
    activeId = null;
    saveActive();
    hidden = new Set();
    jdel(localStorage, HIDDEN);
    setup.signedIn = false;
    setup.connected = null;
    setup.note = "";
  }
  /** Take an account out of Studio. It stays connected in Composio; "showHidden" brings it back. */
  function hide(id) {
    hidden.add(id);
    jset(localStorage, HIDDEN, [...hidden]);
    jdel(localStorage, SNAP + id);
    accounts.delete(id);
    if (activeId === id) activeId = accounts.keys().next().value || null;
    saveActive();
    setup.connected = accounts.size > 0;
  }
  function showHidden() {
    hidden = new Set();
    jdel(localStorage, HIDDEN);
  }

  /* ---------- Composio's MCP server (JSON-RPC over HTTP) ---------- */
  let rpcId = 0;
  async function post(body, withSession) {
    const doFetch = async () => {
      const headers = {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        authorization: "Bearer " + (await freshToken()),
        "mcp-protocol-version": "2025-06-18",
      };
      if (withSession && mcpSession && mcpSession !== "stateless")
        headers["mcp-session-id"] = mcpSession;
      return fetch(MCP, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });
    };
    let res;
    try {
      res = await doFetch();
      if (res.status === 401) {
        if (tokens) tokens.exp = 0; // force a refresh, then try once more
        res = await doFetch();
      }
    } catch (e) {
      if (e instanceof IGError) throw e;
      throw new IGError("Could not reach Composio. Check your connection.", {
        network: true,
      });
    }
    if (res.status === 401) throw signedOut();
    return res;
  }
  /** Reads either a plain JSON reply or a server-sent-events stream and returns the JSON-RPC message with this id. */
  async function readRpc(res, id) {
    const text = await res.text();
    const type = res.headers.get("content-type") || "";
    let msgs = [];
    if (type.includes("text/event-stream")) {
      text.split(/\r?\n\r?\n/).forEach((chunk) => {
        const data = chunk
          .split(/\r?\n/)
          .filter((l) => l.startsWith("data:"))
          .map((l) => l.slice(5).trim())
          .join("");
        if (data) {
          try {
            msgs.push(JSON.parse(data));
          } catch (e) {
            /* not json */
          }
        }
      });
    } else {
      try {
        const j = JSON.parse(text);
        msgs = Array.isArray(j) ? j : [j];
      } catch (e) {
        /* not json */
      }
    }
    const msg = msgs.find((m) => m && m.id === id) || msgs[0];
    if (!msg)
      throw new IGError(`Unexpected reply from Composio (HTTP ${res.status}).`);
    if (msg.error)
      throw new IGError(msg.error.message || "Composio returned an error.");
    return msg.result;
  }
  async function openSession() {
    if (mcpSession) return;
    const id = ++rpcId;
    const res = await post(
      {
        jsonrpc: "2.0",
        id,
        method: "initialize",
        params: {
          protocolVersion: "2025-06-18",
          capabilities: {},
          clientInfo: { name: "VVISA Studio", version: "1.0" },
        },
      },
      false,
    );
    if (!res.ok) throw new IGError(`Composio answered ${res.status}.`);
    await readRpc(res, id);
    mcpSession = res.headers.get("mcp-session-id") || "stateless";
    const note = await post(
      { jsonrpc: "2.0", method: "notifications/initialized" },
      true,
    );
    if (note.body) await note.text().catch(() => {});
  }
  /** Calls one Composio tool and returns what it printed, parsed from JSON. */
  let composioSession = "";
  async function callTool(name, args) {
    await openSession();
    /* the uploaded file lives in the same Composio session as the tools that publish it */
    if (composioSession && /^COMPOSIO_(MULTI_EXECUTE_TOOL|REMOTE_WORKBENCH)$/.test(name) && !(args && args.session_id))
      args = Object.assign({}, args, { session_id: composioSession });
    const id = ++rpcId;
    let res = await post(
      {
        jsonrpc: "2.0",
        id,
        method: "tools/call",
        params: { name, arguments: args },
      },
      true,
    );
    if (res.status === 404 || res.status === 400) {
      mcpSession = null; // the session went away: start a new one and retry once
      await openSession();
      res = await post(
        {
          jsonrpc: "2.0",
          id,
          method: "tools/call",
          params: { name, arguments: args },
        },
        true,
      );
    }
    const result = await readRpc(res, id);
    const text = ((result && result.content) || [])
      .filter((c) => c.type === "text")
      .map((c) => c.text)
      .join("");
    const tryJson = (t) => {
      try {
        const v = JSON.parse(t);
        return v && typeof v === "object" ? v : null;
      } catch (e) {
        return null;
      }
    };
    /* the structured result if the server sends one, else the JSON in the text (also when wrapped in other words) */
    let out =
      (result && result.structuredContent) ||
      tryJson(text) ||
      tryJson(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    /* a failed tool still comes back with a per-tool reason inside: let the caller read it */
    const hasResults = out && out.data && out.data.results;
    if (result && result.isError && !hasResults)
      throw new IGError(
        (out && specific(collectErrors(out)).join(" · ")) ||
          text ||
          "Composio could not do that.",
      );
    if (name === "COMPOSIO_SEARCH_TOOLS" && out) {
      const sid = (out.data && out.data.session_id) || out.session_id;
      if (sid) composioSession = String(sid);
    }
    return out || { raw: text };
  }
  /* ---------- sending the finished video to Composio ----------
   * Composio's publishing tools take a file stored in Composio (an "s3key"). The only door into that storage from a page is
   * Composio's own sandbox, so the video goes in as small pieces, is put back together and checked there (size and SHA-256),
   * and is then stored with Composio's own upload helper. Only these fixed scripts are ever run, never anything else. */
  const CHUNK = 700 * 1024; // bytes per piece (about 930 KB as text)
  const safeName = (n) => String(n || "video.mp4").replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 60) || "video.mp4";
  const uploadCode = {
    piece: (dir, i, b64) =>
      `import base64, os\nos.makedirs('/home/user/${dir}', exist_ok=True)\nopen('/home/user/${dir}/p%05d' % ${i}, 'wb').write(base64.b64decode('${b64}'))\nprint('piece ok ${i}')`,
    finish: (dir, name, size, sha) =>
      `import os, glob, json, hashlib\nparts = sorted(glob.glob('/home/user/${dir}/p*'))\nd = b''.join(open(p, 'rb').read() for p in parts)\nif len(d) != ${size} or hashlib.sha256(d).hexdigest() != '${sha}':\n    print('CHECKFAIL', len(d), len(parts))\nelse:\n    path = '/home/user/${dir}/${name}'\n    open(path, 'wb').write(d)\n    r, e = upload_local_file(path)\n    print('UPLOADRESULT' + json.dumps({'r': r, 'e': e}))\n    for p in parts: os.remove(p)`,
  };
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const b64 = (u8) => {
    let s = "";
    for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const textOf = (o) => {
    try {
      return typeof o === "string" ? o : JSON.stringify(o);
    } catch (e) {
      return String(o);
    }
  };
  /** The stored file's key and link out of what the sandbox printed. */
  function parseUpload(txt) {
    const m = String(txt).match(/UPLOADRESULT(\{.*?\})(?:\\n|"|$)/);
    let r = null;
    if (m) {
      try {
        r = JSON.parse(m[1].replace(/\\"/g, '"'));
      } catch (e) {
        r = null;
      }
    }
    return {
      key: (r && r.r && r.r.s3key) || "",
      url: (r && r.r && r.r.s3_url) || "",
    };
  }
  /** Store a finished video with Composio. Resolves { s3key, name, mimetype, url }. onProgress(0..1, "what is happening"). */
  async function uploadFile(blob, name, onProgress) {
    if (!tokens) throw signedOut();
    const mimetype = (blob.type || "video/mp4").split(";")[0],
      fname = safeName(name),
      dir = "up_" + Math.random().toString(36).slice(2, 10),
      total = Math.ceil(blob.size / CHUNK);
    if (blob.size > 60 * 1024 * 1024)
      throw new IGError("This video is " + Math.round(blob.size / 1048576) + " MB. Sending is limited to 60 MB: compress it first.");
    const sha = hex(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()));
    const say = (done, msg) => onProgress && onProgress(done / (total + 1), msg);
    say(0, "Sending to Composio…");
    for (let i = 0; i < total; i++) {
      const u8 = new Uint8Array(await blob.slice(i * CHUNK, (i + 1) * CHUNK).arrayBuffer());
      let last = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const out = await callTool("COMPOSIO_REMOTE_WORKBENCH", {
            code_to_execute: uploadCode.piece(dir, i, b64(u8)),
            thought: "Receive a piece of the finished video",
            current_step: "UPLOADING_VIDEO",
            current_step_metric: i + 1 + "/" + total + " pieces",
          });
          if (!/piece ok/.test(textOf(out))) throw new IGError("Composio did not confirm piece " + (i + 1) + ": " + snippet(out));
          last = null;
          break;
        } catch (e) {
          last = e;
        }
      }
      if (last) throw new IGError("Sending the video stopped at piece " + (i + 1) + " of " + total + ": " + (last.message || last));
      say(i + 1, "Sending to Composio… " + (i + 1) + "/" + total);
    }
    const out = await callTool("COMPOSIO_REMOTE_WORKBENCH", {
      code_to_execute: uploadCode.finish(dir, fname, blob.size, sha),
      thought: "Put the video together, check it and store it",
      current_step: "STORING_VIDEO",
    });
    const txt = textOf(out);
    if (/CHECKFAIL/.test(txt)) throw new IGError("The video arrived damaged at Composio. Try again.");
    const { key, url } = parseUpload(txt);
    if (!key) throw new IGError("Composio did not store the video: " + snippet(out));
    say(total + 1, "Stored");
    return { s3key: key, name: fname, mimetype, url };
  }
  const snippet = (v) => {
    let t = "";
    try {
      t = typeof v === "string" ? v : JSON.stringify(v);
    } catch (e) {
      t = String(v);
    }
    return t.length > 260 ? t.slice(0, 260) + "…" : t;
  };
  const WRAP = [
    "data",
    "successful",
    "error",
    "composio_execution_message",
    "log_id",
  ];
  /** One result of a batched run → { ok, data, error }, whichever way the reply is wrapped. */
  function normalize(item) {
    if (!item || typeof item !== "object")
      return { ok: false, data: {}, error: "No result came back." };
    const r = item.response || item.result || item;
    /* Composio's server sends the result as "data_preview" (and sometimes "data" or "response_data") */
    let d =
      r.data !== undefined
        ? r.data
        : r.data_preview !== undefined
          ? r.data_preview
          : r.response_data;
    if (d === undefined) d = r;
    let cut = false;
    if (typeof d === "string") {
      try {
        d = JSON.parse(d);
      } catch (e) {
        cut = true; // only the start of a long reply arrived
      }
    }
    for (
      let i = 0;
      i < 3 &&
      d &&
      typeof d === "object" &&
      !Array.isArray(d) &&
      d.data &&
      typeof d.data === "object" &&
      !Array.isArray(d.data) &&
      Object.keys(d).every((k) => WRAP.includes(k));
      i++
    )
      d = d.data;
    /* a long reply comes back as a short preview with "... (N more items)" in place of the rest: never read that as data */
    if (
      !cut &&
      r.data === undefined &&
      r.data_preview !== undefined &&
      /"\.\.\.":|"\.\.\. \(\d+ more/.test(textOf(d))
    )
      cut = true;
    const failed = r.successful === false || !!r.error || cut;
    return {
      ok: !failed && d && typeof d === "object",
      data: d && typeof d === "object" ? d : {},
      error: failed
        ? errText(r.error) ||
          (cut ? "Composio sent only part of a long reply." : "") ||
          specific(collectErrors(item)).join(" · ") ||
          "Instagram refused the request."
        : "",
    };
  }
  /** Runs several read-only Instagram tools in one request. Resolves [{ ok, data, error }] in the same order. */
  async function runMany(calls, account, allow, why) {
    calls.forEach((c) => {
      if (!(allow || READ_ONLY).has(c.tool))
        throw new IGError("That tool is not allowed: " + c.tool);
    });
    const out = await callTool("COMPOSIO_MULTI_EXECUTE_TOOL", {
      tools: calls.map((c) =>
        Object.assign(
          { tool_slug: c.tool, arguments: c.args },
          account ? { account } : {},
        ),
      ),
      sync_response_to_workbench: false,
      memory: {},
      thought:
        why ||
        (allow
          ? "Publish the finished video"
          : "Read Instagram insights for the dashboard"),
    });
    const body = out.data || out;
    let results = body.results || [];
    if (!Array.isArray(results)) results = Object.values(results);
    if (out.successful === false && !results.length)
      throw new IGError(
        (specific(collectErrors(out)).join(" · ") ||
          "Composio could not run that.") +
          " [" +
          snippet(out) +
          "]",
      );
    if (!results.length)
      throw new IGError(
        "Composio sent a reply Studio could not read: " + snippet(out),
      );
    return calls.map((_, i) =>
      normalize(results.find((x) => x && x.index === i) || results[i]),
    );
  }
  /** One Compete refresh: Rivals.script(jobs) run once in Composio's sandbox, so the full replies are read there and only
   *  the numbers come back. Resolves the script's rows ([{ id, p, s, a, w, v, c, … }]). */
  async function market(jobs) {
    if (!tokens) throw signedOut();
    if (!window.Rivals)
      throw new IGError("Studio's Compete code didn't load. Reload the page.");
    const out = await callTool("COMPOSIO_REMOTE_WORKBENCH", {
      code_to_execute: window.Rivals.script(jobs),
      thought: "Read public competitor numbers for the Compete page",
      current_step: "READING_COMPETITORS",
      current_step_metric: jobs.length + " accounts",
    });
    const d = (out && out.data) || out || {};
    const rows =
      window.Rivals.parseRun(typeof d.stdout === "string" ? d.stdout : "") ||
      window.Rivals.parseRun(textOf(out));
    if (!rows)
      throw new IGError(
        d.stderr || d.error
          ? "Composio's sandbox stopped: " + snippet(d.stderr || d.error)
          : "Composio sent a reply Studio could not read: " + snippet(out),
      );
    return rows;
  }
  /** Every error message found anywhere in a reply, so "1 out of 1 tools failed" comes with the real reason. */
  function collectErrors(o, depth = 0, out = []) {
    if (!o || depth > 6 || typeof o !== "object") return out;
    for (const [k, v] of Object.entries(o)) {
      if (
        /^(error|message|error_message|detail|reason|description)$/i.test(k) &&
        typeof v === "string" &&
        v &&
        !out.includes(v)
      )
        out.push(v);
      else if (v && typeof v === "object") collectErrors(v, depth + 1, out);
    }
    return out;
  }
  const generic = /^\d+ out of \d+ tools? failed\.?$/i;
  const specific = (list) =>
    [...list].sort((x, y) => generic.test(x) - generic.test(y));
  const errText = (e) =>
    !e ? "" : typeof e === "string" ? e : e.message || JSON.stringify(e);

  /* ---------- Instagram calls ---------- */
  const spec = {
    profile: (id = "me") => ({
      tool: "INSTAGRAM_GET_USER_INFO",
      args: {
        ig_user_id: id,
        fields:
          "id,username,name,profile_picture_url,followers_count,follows_count,media_count",
      },
    }),
    totals: (metrics, since, until, breakdown, id = "me") => ({
      tool: "INSTAGRAM_GET_USER_INSIGHTS",
      args: Object.assign(
        {
          ig_user_id: id,
          metric: metrics,
          period: "day",
          metric_type: "total_value",
          since,
          until,
        },
        breakdown ? { breakdown } : {},
      ),
    }),
    followers: (since, until, id = "me") => ({
      tool: "INSTAGRAM_GET_USER_INSIGHTS",
      args: {
        ig_user_id: id,
        metric: ["follower_count"],
        period: "day",
        since,
        until,
      },
    }),
    media: (id = "me", limit = 20) => ({
      tool: "INSTAGRAM_GET_IG_USER_MEDIA",
      args: {
        ig_user_id: id,
        limit,
        fields:
          "id,caption,media_type,media_product_type,permalink,thumbnail_url,media_url,timestamp,like_count,comments_count,insights.metric(views,reach,saved,shares,total_interactions)",
      },
    }),
  };
  /** The array of rows in a Graph reply ({ data: [...] }), however deeply the reply is wrapped. */
  function rows(d, depth = 0) {
    if (!d || depth > 3) return [];
    if (Array.isArray(d)) return d;
    return rows(d.data, depth + 1);
  }
  function parseTotals(data) {
    const out = {};
    rows(data).forEach((d) => {
      const tv = d.total_value;
      if (!tv) return;
      const parts = {};
      (
        (tv.breakdowns && tv.breakdowns[0] && tv.breakdowns[0].results) ||
        []
      ).forEach((r) => {
        parts[String((r.dimension_values || [])[0]).toUpperCase()] = r.value;
      });
      out[d.name] = { value: tv.value || 0, parts };
    });
    return out;
  }
  const insightsOf = (m) => {
    const out = {};
    ((m.insights && m.insights.data) || []).forEach((d) => {
      out[d.name] = d.values && d.values[0] ? d.values[0].value : undefined;
    });
    return out;
  };

  /* ---------- shaping ---------- */
  const dayKey = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function buildHeat(media) {
    const counts = {};
    media.forEach((m) => {
      const k = dayKey(new Date(m.timestamp));
      counts[k] = (counts[k] || 0) + 1;
    });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(start.getDate() - start.getDay() - 28);
    const cells = [];
    let daysWith = 0,
      daysTotal = 0;
    for (let i = 0; i < 35; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      if (d > today) {
        cells.push(null);
        continue;
      }
      const n = counts[dayKey(d)] || 0;
      cells.push(n);
      daysTotal++;
      if (n) daysWith++;
    }
    let streak = 0;
    const d = new Date(today);
    if (!counts[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (counts[dayKey(d)]) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return { cells, daysWith, daysTotal, streak };
  }
  /** An address Composio cut short (ends in an ellipsis) can't be loaded, so treat it as missing. */
  const cleanUrl = (u) =>
    typeof u === "string" && /^https?:\/\//.test(u) && !/(\.\.\.|…)$/.test(u)
      ? u
      : "";
  function shape(m, x, acct) {
    x = x || {};
    const caption = m.caption || "";
    return {
      id: m.id,
      acct,
      caption,
      title: (caption.split("\n")[0] || "Untitled").slice(0, 90),
      thumb: cleanUrl(m.thumbnail_url) || cleanUrl(m.media_url) || "",
      mediaUrl: cleanUrl(m.media_url),
      permalink: m.permalink || "",
      ts: m.timestamp,
      type:
        m.media_product_type === "REELS"
          ? "reel"
          : m.media_type === "CAROUSEL_ALBUM"
            ? "carousel"
            : m.media_type === "VIDEO"
              ? "video"
              : "post",
      views: x.views || 0,
      reach: x.reach || 0,
      likes: x.likes != null ? x.likes : m.like_count || 0,
      comments: x.comments != null ? x.comments : m.comments_count || 0,
      shares: x.shares || 0,
      saves: x.saved || 0,
      interactions: x.total_interactions || 0,
      avgWatch: x.ig_reels_avg_watch_time
        ? x.ig_reels_avg_watch_time / 1000
        : 0,
    };
  }
  function snapshots(a, followers) {
    const key = SNAP + a.id,
      s = jget(localStorage, key) || {};
    if (followers) s[dayKey(new Date())] = followers;
    const keys = Object.keys(s).sort().slice(-400),
      out = {};
    keys.forEach((k) => {
      out[k] = s[k];
    });
    jset(localStorage, key, out);
    return keys.map((k) => ({ date: k, followers: out[k] }));
  }

  /* ---------- public: accounts ---------- */
  const view = (a) => ({
    id: a.id,
    username: a.username || a.alias || a.id,
    avatar: (a.profile && a.profile.avatar) || "",
    followers: a.profile ? a.profile.followers : 0,
    status: a.status,
    error: a.error,
    hasData: !!a.data,
    fetchedAt: a.fetchedAt,
  });
  const list = () => [...accounts.values()].map(view);
  const get = (id) => accounts.get(id) || null;
  const active = () => accounts.get(activeId) || null;
  function setActive(id) {
    if (accounts.has(id)) {
      activeId = id;
      saveActive();
    }
  }
  /** Ask Composio which Instagram account is connected to you. */
  async function sync() {
    if (!tokens) {
      setup.signedIn = false;
      throw new IGError("Sign in with Composio first.", { needsLogin: true });
    }
    const ep = epoch;
    const out = await callTool("COMPOSIO_SEARCH_TOOLS", {
      queries: [{ use_case: "Read Instagram account insights and media" }],
      session: { generate_id: true },
    });
    if (ep !== epoch || !tokens)
      throw new IGError("Signed out.", { needsLogin: true });
    const body = out.data || out,
      st = (body.toolkit_connection_statuses || []).find(
        (t) => String(t.toolkit).toLowerCase() === "instagram",
      );
    setup.signedIn = true;
    const all = ((st && st.accounts) || []).filter(
      (a) => !a.status || String(a.status).toUpperCase() === "ACTIVE",
    );
    const found = all.filter((a) => !hidden.has(a.id));
    setup.hiddenCount = all.length - found.length;
    const keepers = new Map(accounts);
    accounts.clear();
    found.forEach((a) => {
      const old = keepers.get(a.id);
      accounts.set(
        a.id,
        Object.assign(
          {
            profile: null,
            status: "idle",
            error: null,
            data: null,
            fetchedAt: 0,
            igRef: "me",
          },
          old || {},
          {
            id: a.id,
            alias: a.alias || "",
            igId: a.user_info && a.user_info.id ? String(a.user_info.id) : "",
            username:
              (a.user_info && a.user_info.username) ||
              (old && old.username) ||
              a.alias ||
              "",
          },
        ),
      );
    });
    setup.connected = found.length > 0 || setup.hiddenCount > 0;
    setup.note = "";
    if (!accounts.has(activeId))
      activeId = accounts.keys().next().value || null;
    saveActive();
    return list();
  }
  /** Your Meta Ads connections in Composio, for the Compete page's results. [{ id, alias }] */
  async function adsConnections() {
    if (!tokens)
      throw new IGError("Sign in with Composio first.", { needsLogin: true });
    const out = await callTool("COMPOSIO_SEARCH_TOOLS", {
      queries: [{ use_case: "Read Meta ads insights for my ad account" }],
      session: { generate_id: true },
    });
    const body = out.data || out,
      st = (body.toolkit_connection_statuses || []).find(
        (t) => String(t.toolkit).toLowerCase() === "metaads",
      );
    return ((st && st.accounts) || [])
      .filter((a) => !a.status || String(a.status).toUpperCase() === "ACTIVE")
      .map((a) => ({ id: a.id, alias: a.alias || "" }));
  }
  /** A link that connects Meta Ads to your Composio account. */
  async function linkAds() {
    const url = findUrl(
      await callTool("COMPOSIO_MANAGE_CONNECTIONS", { toolkits: ["metaads"] }),
    );
    if (!url)
      throw new IGError(
        "Meta Ads is already connected, or Composio gave no link. Press Refresh.",
      );
    return url;
  }
  /** A link that connects Instagram to your Composio account (Instagram's own sign-in). */
  async function link() {
    const out = await callTool("COMPOSIO_MANAGE_CONNECTIONS", {
      toolkits: ["instagram"],
    });
    const url = findUrl(out);
    if (!url)
      throw new IGError(
        "Instagram is already connected, or Composio gave no link. Press Check again.",
      );
    return url;
  }
  function findUrl(o, depth = 0) {
    if (!o || depth > 6) return "";
    if (typeof o === "string")
      return /^https:\/\/[^\s]+$/.test(o) &&
        /composio|instagram|facebook/.test(o)
        ? o
        : "";
    if (typeof o !== "object") return "";
    if (typeof o.redirect_url === "string") return o.redirect_url;
    for (const v of Object.values(o)) {
      const f = findUrl(v, depth + 1);
      if (f) return f;
    }
    return "";
  }

  /** Step-by-step connection check, so a failure says exactly where it stopped. Resolves [{ label, ok, detail }]. */
  async function diagnose() {
    const out = [];
    const step = async (label, fn) => {
      try {
        out.push({ label, ok: true, detail: (await fn()) || "" });
        return true;
      } catch (e) {
        out.push({ label, ok: false, detail: e.message || String(e) });
        return false;
      }
    };
    if (
      !(await step("Reach Composio's sign-in", async () => {
        await metadata();
      }))
    )
      return out;
    if (
      !(await step("Signed in with Composio", async () => {
        if (!tokens) throw new IGError("Not signed in yet.");
        await freshToken();
        return "token valid";
      }))
    )
      return out;
    if (
      !(await step("Open a Composio session", async () => {
        await openSession();
        return mcpSession === "stateless" ? "stateless" : "session started";
      }))
    )
      return out;
    let a = null;
    if (
      !(await step("Find your Instagram account", async () => {
        await sync();
        a = active();
        if (!a)
          throw new IGError(
            "Composio has no active Instagram account for you. Press Connect Instagram.",
          );
        return "@" + (a.username || a.alias || a.id);
      }))
    )
      return out;
    await step("Read the Instagram profile", async () => {
      const refs = ["me", a.igId].filter(
        (x, i, arr) => x && arr.indexOf(x) === i,
      );
      let last = "";
      for (const ref of refs) {
        try {
          const [r] = await runMany([spec.profile(ref)], a.id);
          if (r.ok)
            return `${r.data.username || "?"} · ${r.data.followers_count || 0} followers${ref === "me" ? "" : " (using the account id)"}`;
          last = `${ref === "me" ? "" : "[id " + ref + "] "}${r.error || "Instagram refused the request."}`;
        } catch (e) {
          last = `${ref === "me" ? "" : "[id " + ref + "] "}${e.message}`;
        }
      }
      throw new IGError(last);
    });
    return out;
  }

  /** Daily totals of one metric split into followers and non-followers, one request per day (all in a single batch). */
  const SPLIT_METRIC = {
    views: "views",
    reach: "reach",
    interactions: "total_interactions",
  };
  async function split(id, metric, days) {
    const a = accounts.get(id);
    if (!a || !a.data) throw new IGError("Load the account first.");
    const m = SPLIT_METRIC[metric];
    if (!m) throw new IGError("That metric can't be split.");
    days = Math.min(30, Math.max(2, days || 30));
    const have = a.data.split && a.data.split[metric];
    if (have && have.days === days && Date.now() - have.at < 10 * 60 * 1000)
      return have;
    const today = Math.floor(Date.now() / 1000 / DAY) * DAY,
      starts = Array.from(
        { length: days },
        (_, i) => today - (days - 1 - i) * DAY,
      );
    const ref = a.igRef || "me";
    const res = await runMany(
      starts.map((t0) => spec.totals([m], t0, t0 + DAY, "follow_type", ref)),
      a.id,
    );
    let firstErr = "";
    const rows = res.map((r, i) => {
      if (!r.ok) {
        firstErr = firstErr || r.error;
        return null;
      }
      const t = parseTotals(r.data)[m];
      if (!t) return null;
      const f = t.parts.FOLLOWER || 0,
        n = t.parts.NON_FOLLOWER || 0;
      return {
        date: new Date(starts[i] * 1000).toISOString().slice(0, 10),
        f,
        n,
        total: t.value || f + n,
      };
    });
    let ok = rows.filter(Boolean);
    /* Instagram does not split interactions by followers (it answers with a 500). Show the day's total instead. */
    let noSplit = false;
    if (!ok.length && metric === "interactions") {
      const plain = await runMany(
        starts.map((t0) => spec.totals([m], t0, t0 + DAY, null, ref)),
        a.id,
      );
      ok = plain
        .map((r, i) => {
          const t = r.ok && parseTotals(r.data)[m];
          return t
            ? {
                date: new Date(starts[i] * 1000).toISOString().slice(0, 10),
                f: 0,
                n: t.value || 0,
                total: t.value || 0,
              }
            : null;
        })
        .filter(Boolean);
      noSplit = ok.length > 0;
    }
    if (!ok.length)
      throw new IGError(
        firstErr ||
          "Instagram doesn't split this metric by followers for this account.",
      );
    a.data.split = a.data.split || {};
    return (a.data.split[metric] = {
      days,
      rows: ok,
      at: Date.now(),
      noSplit,
    });
  }

  /* ---------- public: data ---------- */
  async function refresh(id, days) {
    const a = accounts.get(id);
    if (!a) throw new IGError("Account not found.");
    days = Math.min(30, Math.max(1, days || 30)); // Instagram limits these insight windows to 30 days
    a.status = "loading";
    a.error = null;
    const ep = epoch;
    try {
      const now = Math.floor(Date.now() / 1000),
        since = now - days * DAY,
        notes = [];
      /* "me" works for most connections; if the profile read fails, try the account's own Instagram id */
      const batch = (ref) =>
        runMany(
          [
            spec.profile(ref),
            spec.totals(["views"], since, now, "follow_type", ref),
            spec.totals(
              ["reach", "total_interactions"],
              since,
              now,
              undefined,
              ref,
            ),
            spec.followers(since, now, ref),
            spec.media(ref),
            spec.totals(["views"], since - days * DAY, since, undefined, ref),
            spec.totals(
              ["reach", "total_interactions"],
              since - days * DAY,
              since,
              undefined,
              ref,
            ),
          ],
          a.id,
        );
      let res;
      try {
        res = await batch(a.igRef || "me");
      } catch (e) {
        if (!a.igId || a.igRef === a.igId || e.needsLogin || e.network) throw e;
        a.igRef = a.igId;
        res = await batch(a.igRef);
      }
      if (!res[0].ok && a.igId && a.igRef !== a.igId) {
        a.igRef = a.igId;
        res = await batch(a.igRef);
      }
      /* a long list can arrive cut short: ask for fewer posts at once until it fits */
      for (const n of [8, 4]) {
        if (res[4].ok || !/only part/.test(res[4].error)) break;
        try {
          const [again] = await runMany([spec.media(a.igRef || "me", n)], a.id);
          if (again.ok) res[4] = again;
        } catch (e) {
          break;
        }
      }
      const [rProfile, rViews, rOther, rFol, rMedia, rpViews, rpOther] = res;
      if (!rProfile.ok)
        throw new IGError(
          rProfile.error ||
            "Could not read the Instagram profile. Is the account a Business or Creator account?",
        );
      const note = (label, r) => {
        if (!r.ok) notes.push(`${label}: ${r.error || "unavailable"}`);
      };
      const empty = (label, r, ok) => {
        if (r.ok && !ok)
          notes.push(
            `${label}: Instagram returned no data (${snippet(r.data)})`,
          );
      };
      note("Views", rViews);
      note("Reach", rOther);
      note("Followers", rFol);
      note("Media", rMedia);
      const pd = rProfile.data;
      if (pd.username === undefined && pd.followers_count === undefined)
        throw new IGError(
          "Composio's reply for the Instagram profile was not what Studio expected: " +
            snippet(pd),
        );
      const profile = {
        username: pd.username || a.alias || "",
        name: pd.name || "",
        avatar: cleanUrl(pd.profile_picture_url),
        followers: pd.followers_count || 0,
        follows: pd.follows_count || 0,
        mediaCount: pd.media_count || 0,
      };
      a.profile = profile;
      a.username = profile.username || a.username;
      const views = rViews.ok ? parseTotals(rViews.data).views : null,
        other = rOther.ok ? parseTotals(rOther.data) : {},
        reach = other.reach,
        inter = other.total_interactions,
        pViews = rpViews.ok ? parseTotals(rpViews.data).views : null,
        pOther = rpOther.ok ? parseTotals(rpOther.data) : {};
      empty("Views", rViews, views);
      empty("Reach", rOther, reach);
      const fser = rFol.ok
        ? ((rows(rFol.data)[0] && rows(rFol.data)[0].values) || []).map(
            (v) => ({ date: v.end_time, delta: v.value || 0 }),
          )
        : null;
      const list2 = rMedia.ok ? rows(rMedia.data) : [];
      const reelsRaw = list2
        .filter(
          (m) => m.media_product_type === "REELS" || m.media_type === "VIDEO",
        )
        .slice(0, 24);
      const carRaw = list2
        .filter((m) => m.media_type === "CAROUSEL_ALBUM")
        .slice(0, 12);
      /* Composio's reply can leave out the insights nested inside each post: ask for them per post */
      const insMap = new Map();
      list2.forEach((m) => {
        const x = insightsOf(m);
        if (x.views !== undefined || x.reach !== undefined) insMap.set(m.id, x);
      });
      const missing = [...reelsRaw.slice(0, 12), ...carRaw.slice(0, 6)].filter(
        (m) => !insMap.has(m.id),
      );
      if (missing.length) {
        try {
          const rs = await runMany(
            missing.map((m) => ({
              tool: "INSTAGRAM_GET_IG_MEDIA_INSIGHTS",
              args: {
                ig_media_id: m.id,
                metric:
                  m.media_type === "CAROUSEL_ALBUM"
                    ? ["reach", "saved", "shares", "total_interactions"]
                    : [
                        "views",
                        "reach",
                        "saved",
                        "shares",
                        "total_interactions",
                      ],
              },
            })),
            a.id,
          );
          let firstErr = "";
          rs.forEach((r, i) => {
            if (!r.ok) {
              firstErr = firstErr || r.error;
              return;
            }
            const x = {};
            rows(r.data).forEach((d) => {
              x[d.name] =
                d.values && d.values[0]
                  ? d.values[0].value
                  : d.total_value && d.total_value.value;
            });
            insMap.set(missing[i].id, x);
          });
          if (firstErr) notes.push("Post insights: " + firstErr);
        } catch (e) {
          notes.push("Post insights: " + e.message);
        }
      }
      const insFor = (m) => insMap.get(m.id) || insightsOf(m);
      const reels = reelsRaw
        .map((m) => shape(m, insFor(m), a.id))
        .sort((x, y) => y.views - x.views);
      const carousels = carRaw
        .map((m) => shape(m, insFor(m), a.id))
        .sort((x, y) => (y.reach || y.likes) - (x.reach || x.likes));
      const sorted = reels
          .map((r) => r.views)
          .filter(Boolean)
          .sort((x, y) => x - y),
        med = sorted.length ? sorted[sorted.length >> 1] : 0;
      reels.forEach((r) => {
        r.mult = med && r.views ? Math.round((r.views / med) * 10) / 10 : 0;
      });
      let series = null,
        gain = 0;
      if (fser && fser.length) {
        gain = fser.reduce((s2, x) => s2 + x.delta, 0);
        let running = profile.followers;
        const back = [];
        for (let i = fser.length - 1; i >= 0; i--) {
          back.unshift(running);
          running -= fser[i].delta;
        }
        series = back;
      }
      const aud =
        views && views.parts
          ? {
              followers: views.parts.FOLLOWER || 0,
              non: views.parts.NON_FOLLOWER || 0,
            }
          : null;
      if (ep !== epoch) throw new IGError("Signed out.", { needsLogin: true });
      a.data = {
        days,
        profile,
        notes,
        views: views ? views.value : null,
        reach: reach ? reach.value : null,
        interactions: inter ? inter.value : null,
        prev: {
          views: pViews ? pViews.value : null,
          reach: pOther.reach ? pOther.reach.value : null,
          interactions: pOther.total_interactions
            ? pOther.total_interactions.value
            : null,
        },
        newFollowers: fser && fser.length ? gain : null,
        series,
        audience: aud && aud.followers + aud.non ? aud : null,
        heat: buildHeat(list2),
        reels,
        carousels,
        media: list2.map((m) => shape(m, insFor(m), a.id)),
        snapshots: snapshots(a, profile.followers),
      };
      a.status = "ok";
      a.fetchedAt = Date.now();
      return a.data;
    } catch (e) {
      a.status = "error";
      a.error = e.message || String(e);
      a.data = null;
      throw e;
    }
  }
  /** Find one of your own posts from a pasted link. */
  function findByUrl(id, url) {
    const a = accounts.get(id),
      m = String(url).match(/\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/);
    if (!a || !a.data || !m) return null;
    const all = [...a.data.reels, ...a.data.carousels, ...a.data.media];
    return (
      all.find((r) => r.permalink && r.permalink.includes("/" + m[1] + "/")) ||
      null
    );
  }

  window.IG = {
    list,
    get,
    active,
    activeId: () => activeId,
    setActive,
    init,
    signIn,
    signOut,
    sync,
    diagnose,
    hide,
    showHidden,
    split,
    link,
    refresh,
    findByUrl,
    setup: () => setup,
    signedIn: () => !!tokens,
    tool: (name, args) => {
      if (!/^COMPOSIO_(SEARCH_TOOLS|MANAGE_CONNECTIONS)$/.test(name))
        throw new IGError("That tool is not allowed: " + name);
      return callTool(name, args);
    },
    exec: (calls, account) => runMany(calls, account, WRITE),
    read: (calls, account) =>
      runMany(
        calls,
        account,
        MARKET,
        "Read public competitor numbers and my own Meta ad results",
      ),
    market,
    adsConnections,
    linkAds,
    uploadFile,
    session: () => composioSession,
    uploadCode,
    parseUpload,
    findUrl,
    connected: () => accounts.size > 0,
    IGError,
  };
})();
