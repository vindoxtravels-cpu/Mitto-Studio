/* Checks the Composio sign-in and Instagram client against a stand-in for Composio.  Run: node tests/instagram.test.js */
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
global.window = {};
global.localStorage = store();
global.sessionStorage = store();
let assigned = "";
global.location = {
  origin: "https://studio.example",
  pathname: "/",
  search: "",
  assign: (u) => (assigned = u),
};
global.history = { replaceState: () => {} };

const calls = [],
  bench = [];
let failPiece = -1;
let replyMode = "text",
  tokenOk = true,
  sseMode = true,
  expireAccess = false,
  tokenIssued = 0;
const json = (o, status = 200, headers = {}) =>
  new Response(JSON.stringify(o), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
const mk = (n, v) => ({ name: n, period: "lifetime", values: [{ value: v }] });
const media = [
  {
    id: "1",
    caption: "Hook one",
    media_type: "VIDEO",
    media_product_type: "REELS",
    permalink: "https://www.instagram.com/reel/AAAAAA1/",
    timestamp: "2026-11-17T05:52:00+0000",
    like_count: 4,
    comments_count: 1,
    insights: {
      data: [
        mk("views", 120),
        mk("reach", 90),
        mk("saved", 2),
        mk("shares", 1),
        mk("total_interactions", 8),
      ],
    },
  },
  {
    id: "3",
    caption: "Slides",
    media_type: "CAROUSEL_ALBUM",
    media_product_type: "FEED",
    permalink: "https://www.instagram.com/p/BBBBBB1/",
    timestamp: "2026-11-15T05:52:00+0000",
    like_count: 3,
    comments_count: 0,
    insights: { data: [mk("reach", 50)] },
  },
];
function execute(t) {
  const a = t.arguments;
  /* a long reply cut to Composio's preview, as seen live on 17 Dec 2026 */
  if (t.tool_slug === "SCRAPECREATORS_GET_INSTAGRAM_PROFILE")
    return {
      successful: true,
      data_preview: { data: { user: { pk: "1", "...": "(2 more fields)" } } },
    };
  if (replyMode === "allFail")
    return {
      successful: false,
      error: "Permission denied: instagram_business_basic",
    };
  if (replyMode === "meFails" && a.ig_user_id === "me")
    return {
      successful: false,
      error:
        "(#100) Tried accessing nonexisting field (username) on node type (User)",
    };
  let data = {};
  if (t.tool_slug === "INSTAGRAM_GET_USER_INFO")
    data = {
      username: "me_ig",
      followers_count: 5,
      follows_count: 2,
      media_count: 16,
    };
  else if (t.tool_slug === "INSTAGRAM_GET_IG_USER_MEDIA")
    data = {
      data:
        replyMode === "noInsights"
          ? media.map(({ insights, ...rest }) => ({
              ...rest,
              thumbnail_url: "https://x.cdninstagram.com/a.jpg",
              media_url: "https://x.cdninstagram.com/very/long/url...",
            }))
          : media,
    };
  else if (t.tool_slug === "INSTAGRAM_GET_IG_MEDIA_INSIGHTS")
    data = {
      data: (media.find((m) => m.id === a.ig_media_id) || media[0]).insights
        .data,
    };
  else if (t.tool_slug === "INSTAGRAM_GET_USER_INSIGHTS") {
    if (a.metric[0] === "follower_count")
      return { successful: false, error: "needs 100 followers" };
    if (a.breakdown && a.metric[0] === "total_interactions")
      return {
        successful: false,
        error:
          'Failed to get user insights (status 500). Response: {"error":{"message":"An unknown error has occurred.","type":"OAuthException","code":1}}',
      };
    if (a.breakdown)
      data = {
        data: [
          {
            name: "views",
            total_value: {
              value: 1971,
              breakdowns: [
                {
                  results: [
                    { dimension_values: ["NON_FOLLOWER"], value: 1781 },
                    { dimension_values: ["FOLLOWER"], value: 190 },
                  ],
                },
              ],
            },
          },
        ],
      };
    else
      data = {
        data: a.metric.map((m) => ({
          name: m,
          total_value: { value: m === "views" ? 900 : 100 },
        })),
      };
  } else return { successful: false, error: "unknown tool" };
  return replyMode === "preview"
    ? { successful: true, data_preview: data }
    : replyMode === "cut" && t.tool_slug === "INSTAGRAM_GET_IG_USER_MEDIA"
      ? {
          successful: true,
          data_preview: JSON.stringify(data).slice(0, 80) + "...",
        }
      : { successful: true, data };
}
global.fetch = async (url, init = {}) => {
  url = String(url);
  const body = init.body;
  if (url.endsWith("/.well-known/oauth-authorization-server"))
    return json({
      authorization_endpoint: "https://connect.composio.dev/oauth/authorize",
      token_endpoint: "https://login.composio.dev/oauth2/token",
      registration_endpoint: "https://login.composio.dev/oauth2/register",
    });
  if (url === "/api/oauth/register") {
    calls.push({ reg: JSON.parse(body) });
    return json({ client_id: "client_1" }, 201);
  }
  if (url === "/api/oauth/token") {
    const p = new URLSearchParams(body);
    calls.push({ token: Object.fromEntries(p) });
    if (!tokenOk)
      return json(
        { error: "invalid_grant", error_description: "bad code" },
        400,
      );
    tokenIssued++;
    return json({
      access_token: "at" + tokenIssued,
      refresh_token: "rt1",
      expires_in: expireAccess ? 0 : 3600,
    });
  }
  if (url === "https://connect.composio.dev/mcp") {
    const auth = init.headers.authorization;
    if (auth !== "Bearer at" + tokenIssued)
      return new Response("{}", { status: 401 });
    const m = JSON.parse(body);
    calls.push({
      rpc: m.method,
      auth,
      session: init.headers["mcp-session-id"],
    });
    if (m.method === "initialize")
      return json(
        { jsonrpc: "2.0", id: m.id, result: { protocolVersion: "2025-06-18" } },
        200,
        { "mcp-session-id": "S1" },
      );
    if (m.method === "notifications/initialized")
      return new Response(null, { status: 202 });
    let payload;
    const n = m.params.name,
      args = m.params.arguments;
    if (n === "COMPOSIO_SEARCH_TOOLS")
      payload = {
        successful: true,
        data: {
          session_id: "SESS1",
          toolkit_connection_statuses: [
            {
              toolkit: "instagram",
              accounts: [
                {
                  id: "instagram_x",
                  alias: "me_ig",
                  user_info: { username: "me_ig", id: "9999" },
                  status: "ACTIVE",
                  is_default: true,
                },
                {
                  id: "instagram_y",
                  alias: "second",
                  user_info: { username: "second_ig" },
                  status: "active",
                },
                { id: "instagram_z", status: "initiated" },
              ],
            },
          ],
        },
      };
    else if (n === "COMPOSIO_REMOTE_WORKBENCH") {
      bench.push({ code: args.code_to_execute, session: args.session_id });
      const finish = /UPLOADRESULT/.test(args.code_to_execute);
      const rivals = /MITTO_RIVALS:/.test(args.code_to_execute);
      payload = {
        successful: true,
        data: {
          stdout: rivals
            ? '[INFO] Response schema…\nMITTO_RIVALS:[{"id":"atlys","c":3,"p":{"u":"atlys","f":320333},"a":[60,true]}]\n'
            : finish
            ? "done\nUPLOADRESULT" +
              JSON.stringify({ r: { s3_url: "https://backend.composio.dev/api/v3/sl/ABC", s3key: "session_scope/k/files/abc" }, e: "" }) +
              "\n"
            : "piece ok " + (args.code_to_execute.match(/% (\d+)/) || [])[1] + "\n",
        },
      };
      if (failPiece === bench.length) {
        failPiece = -1;
        payload = { successful: false, error: "sandbox busy" };
      }
    } else if (n === "COMPOSIO_MANAGE_CONNECTIONS")
      payload = {
        successful: true,
        data: {
          results: {
            instagram: {
              redirect_url: "https://connect.composio.dev/link/abc",
            },
          },
        },
      };
    else if (n === "COMPOSIO_MULTI_EXECUTE_TOOL") {
      calls.push({
        tools: args.tools.map((t) => t.tool_slug),
        accounts: args.tools.map((t) => t.account),
      });
      if (args.tools.some((t) => !t.account)) {
        const bad = {
          successful: false,
          data: {
            results: args.tools.map((t, index) => ({
              index,
              tool_slug: t.tool_slug,
              error:
                'Multiple instagram accounts connected. Specify which to use via the "account" field',
            })),
          },
          error: `${args.tools.length} out of ${args.tools.length} tools failed`,
        };
        const msg0 = {
          jsonrpc: "2.0",
          id: m.id,
          result: {
            isError: true,
            content: [{ type: "text", text: JSON.stringify(bad) }],
          },
        };
        return json(msg0);
      }
      payload = {
        successful: true,
        data: {
          results: args.tools.map((t, index) => ({
            index,
            tool_slug: t.tool_slug,
            response: execute(t),
          })),
        },
      };
    } else payload = { successful: false, error: "nope" };
    const text = JSON.stringify(payload);
    const result =
      replyMode === "structured"
        ? {
            content: [{ type: "text", text: "Done." }],
            structuredContent: payload,
          }
        : replyMode === "prose"
          ? {
              content: [
                {
                  type: "text",
                  text: "Here is the result:\n" + text + "\nEnd.",
                },
              ],
            }
          : replyMode === "unreadable"
            ? {
                content: [
                  {
                    type: "text",
                    text: "Executed 7 tools. See workbench file /tmp/x.json",
                  },
                ],
              }
            : { content: [{ type: "text", text }] };
    const msg = { jsonrpc: "2.0", id: m.id, result };
    if (sseMode)
      return new Response(`event: message\ndata: ${JSON.stringify(msg)}\n\n`, {
        status: 200,
        headers: { "content-type": "text/event-stream" },
      });
    return json(msg);
  }
  return new Response("not found", { status: 404 });
};

require("../instagram.js");
const IG = window.IG;
require("../rivals.js");

(async () => {
  check("starts signed out", IG.setup().signedIn === false);
  let err;
  try {
    await IG.sync();
  } catch (e) {
    err = e;
  }
  check(
    "syncing signed out asks for a Composio sign-in",
    err && err.needsLogin === true,
  );

  await IG.signIn();
  const u = new URL(assigned);
  check(
    "sign-in goes to Composio's authorize page",
    u.origin + u.pathname === "https://connect.composio.dev/oauth/authorize",
  );
  check(
    "it is a PKCE code request with no client secret",
    u.searchParams.get("response_type") === "code" &&
      u.searchParams.get("code_challenge_method") === "S256" &&
      u.searchParams.get("code_challenge").length >= 43 &&
      !u.searchParams.has("client_secret"),
  );
  check(
    "it registers this site through the relay with its own redirect address",
    calls.find((c) => c.reg).reg.redirect_uris[0] ===
      "https://studio.example/" &&
      !("client_secret" in calls.find((c) => c.reg).reg),
  );
  check(
    "sign-in always asks for a fresh login, so another account can be chosen",
    u.searchParams.get("prompt") === "login",
  );
  const state = u.searchParams.get("state");

  location.search = "?code=abc&state=WRONG";
  check(
    "a redirect with the wrong state is ignored",
    (await IG.init()) === false && IG.setup().signedIn === false,
  );

  tokenOk = false;
  location.search = `?code=abc&state=${state}`;
  err = null;
  try {
    await IG.init();
  } catch (e) {
    err = e;
  }
  check(
    "a failed code exchange is reported",
    !!err && /bad code/.test(err.message),
  );
  tokenOk = true;
  await IG.signIn();
  const state2 = new URL(assigned).searchParams.get("state");
  location.search = `?code=abc&state=${state2}`;
  check(
    "the right state completes the sign-in",
    (await IG.init()) === true && IG.setup().signedIn === true,
  );
  const ex = calls.filter((c) => c.token).pop().token;
  check(
    "the code is exchanged with the PKCE verifier",
    ex.grant_type === "authorization_code" &&
      ex.code === "abc" &&
      ex.code_verifier.length >= 43 &&
      ex.client_id === "client_1",
  );
  check(
    "tokens are kept in this browser",
    JSON.parse(localStorage.getItem("rs_composio")).access ===
      "at" + tokenIssued,
  );

  const accts = await IG.sync();
  check(
    "sync lists every active Instagram account and skips pending ones",
    accts.length === 2 &&
      accts[0].username === "me_ig" &&
      accts[1].username === "second_ig",
  );
  const rpcs = calls.filter((c) => c.rpc).map((c) => c.rpc);
  check(
    "it opens an MCP session first",
    rpcs.slice(0, 2).join() === "initialize,notifications/initialized",
  );
  check(
    "the MCP session id is reused and the bearer token is sent",
    calls
      .filter((c) => c.rpc === "tools/call")
      .every((c) => c.session === "S1" && c.auth.startsWith("Bearer at")),
  );

  const d = await IG.refresh(accts[0].id, 30);
  check(
    "insights are read in a single batched request",
    calls.filter((c) => c.tools).pop().tools.length === 7,
  );
  check(
    "only read-only Instagram tools are used",
    calls
      .filter((c) => c.tools)
      .every((c) => c.tools.every((t) => /^INSTAGRAM_GET_/.test(t))),
  );
  check(
    "account totals are parsed (views, split, reach)",
    d.views === 1971 &&
      d.audience.followers === 190 &&
      d.audience.non === 1781 &&
      d.reach === 100 &&
      d.prev.views === 900,
  );
  check(
    "reels and carousels are parsed",
    d.reels.length === 1 &&
      d.reels[0].views === 120 &&
      d.reels[0].saves === 2 &&
      d.carousels.length === 1 &&
      d.carousels[0].reach === 50,
  );
  check(
    "one failed metric becomes a note, not an error",
    d.notes.length === 1 &&
      /Followers/.test(d.notes[0]) &&
      d.newFollowers === null,
  );
  check(
    "a pasted link finds your own post",
    !!IG.findByUrl(accts[0].id, "https://www.instagram.com/reel/AAAAAA1/"),
  );

  const link = await IG.link();
  check(
    "connecting Instagram returns Composio's link",
    link === "https://connect.composio.dev/link/abc",
  );

  sseMode = false;
  check(
    "plain JSON replies work as well as event streams",
    (await IG.sync()).length === 2,
  );

  /* the finished video goes to Composio in pieces and comes back as a stored file */
  {
    bench.length = 0;
    const big = new Blob([new Uint8Array(700 * 1024 * 2 + 5000).map((_, i) => i % 251)], { type: "video/mp4" });
    const seen = [];
    failPiece = 2; // the second piece fails once, then works
    const f = await IG.uploadFile(big, "my reel (1).mp4", (p, m) => seen.push(p));
    const pieces = bench.filter((b) => !/UPLOADRESULT/.test(b.code));
    check("the video is cut into pieces of about 700 KB", pieces.length === 4 && /p%05d' % 0/.test(pieces[0].code), String(pieces.length));
    check("a piece that failed is sent again", bench.filter((b) => /% 1,|% 1 /.test(b.code) || /% 1\b/.test(b.code)).length >= 2);
    check("the last step checks size and SHA-256 and stores the file", /hashlib/.test(bench[bench.length - 1].code) && /upload_local_file/.test(bench[bench.length - 1].code) && new RegExp(String(big.size)).test(bench[bench.length - 1].code));
    check("the stored file comes back with its key and link", f.s3key === "session_scope/k/files/abc" && f.url.endsWith("/ABC") && f.mimetype === "video/mp4" && f.name === "my_reel__1_.mp4", JSON.stringify(f));
    check("the file name is made safe", !/[ ()]/.test(f.name));
    check("everything runs in the same Composio session", bench.every((b) => b.session === "SESS1"), JSON.stringify(bench.map((b) => b.session)));
    check("progress goes up to 100%", seen.length >= 5 && seen[seen.length - 1] === 1 && seen.every((x, i) => i === 0 || x >= seen[i - 1]));
    let tooBig = null;
    try {
      await IG.uploadFile(new Blob([new Uint8Array(61 * 1024 * 1024)]), "x.mp4");
    } catch (e) {
      tooBig = e;
    }
    check("a video over 60 MB is refused before anything is sent", tooBig && /60 MB/.test(tooBig.message));
  }

  /* an expired access token is refreshed with the refresh token */
  const before = calls.filter((c) => c.token).length;
  JSON.parse(localStorage.getItem("rs_composio"));
  localStorage.setItem(
    "rs_composio",
    JSON.stringify({
      ...JSON.parse(localStorage.getItem("rs_composio")),
      exp: 0,
    }),
  );
  // the module keeps tokens in memory, so expire it through the 401 path: the stand-in rejects the old token
  tokenIssued++; // the server now only accepts the next token
  const again = await IG.sync();
  const after = calls.filter((c) => c.token);
  check(
    "a rejected token is refreshed and the call retried",
    again.length === 2 &&
      after.length === before + 1 &&
      after.at(-1).token.grant_type === "refresh_token",
  );

  const before7 = calls.filter((c) => c.tools).length;
  const sp7 = await IG.split(accts[0].id, "views", 7);
  const splitCall = calls.filter((c) => c.tools).at(-1);
  check(
    "the daily split asks once per day in one batch, naming the account",
    calls.filter((c) => c.tools).length === before7 + 1 &&
      splitCall.tools.length === 7 &&
      splitCall.accounts.every((x) => x === "instagram_x"),
  );
  check(
    "each day has follower and non-follower counts",
    sp7.rows.length === 7 &&
      sp7.rows.every((r) => r.f === 190 && r.n === 1781) &&
      /^\d{4}-\d{2}-\d{2}$/.test(sp7.rows[0].date),
    JSON.stringify(sp7.rows[0]),
  );
  check(
    "a split is kept on the account and reused",
    IG.get(accts[0].id).data.split.views === sp7 &&
      (await IG.split(accts[0].id, "views", 7)) === sp7,
  );
  const spI = await IG.split(accts[0].id, "interactions", 7);
  check(
    "interactions fall back to daily totals when Instagram refuses the follower split",
    spI.noSplit === true &&
      spI.rows.length === 7 &&
      spI.rows.every((r) => r.total === 100),
    JSON.stringify(spI.rows[0]),
  );
  let badSplit = null;
  try {
    await IG.split(accts[0].id, "followers", 7);
  } catch (e) {
    badSplit = e;
  }
  check("an unsupported metric is refused", !!badSplit);

  const diag = await IG.diagnose();
  check(
    "diagnostics report each step and succeed when all is well",
    diag.length === 5 &&
      diag.every((x) => x.ok) &&
      /me_ig/.test(diag[3].detail) &&
      /5 followers/.test(diag[4].detail),
    JSON.stringify(diag),
  );

  for (const mode of ["structured", "prose"]) {
    replyMode = mode;
    const dm = await IG.refresh(accts[0].id, 30);
    check(
      `a ${mode} reply is read the same way`,
      dm.views === 1971 && dm.reels.length === 1 && dm.profile.followers === 5,
      JSON.stringify(dm.notes),
    );
  }
  replyMode = "noInsights";
  const ni = await IG.refresh(accts[0].id, 30);
  check(
    "when post insights are missing from the list they are fetched per post",
    ni.reels[0].views === 120 &&
      ni.reels[0].saves === 2 &&
      ni.carousels[0].reach === 50,
    JSON.stringify(ni.reels[0]),
  );
  check(
    "a thumbnail address that was cut short is dropped, a whole one kept",
    ni.reels[0].thumb === "https://x.cdninstagram.com/a.jpg" &&
      ni.reels[0].mediaUrl === "",
    JSON.stringify([ni.reels[0].thumb, ni.reels[0].mediaUrl]),
  );
  replyMode = "preview";
  const dp = await IG.refresh(accts[0].id, 30);
  check(
    "a reply sent as data_preview is read",
    dp.views === 1971 &&
      dp.reels.length === 1 &&
      dp.profile.followers === 5 &&
      dp.profile.username === "me_ig",
    JSON.stringify(dp.notes),
  );
  replyMode = "cut";
  const dc = await IG.refresh(accts[0].id, 30);
  check(
    "a cut-short list becomes a note while the rest still loads",
    dc.profile.followers === 5 &&
      dc.views === 1971 &&
      dc.notes.some((n) => /Media: Composio sent only part/.test(n)),
    JSON.stringify(dc.notes),
  );
  replyMode = "unreadable";
  let bad = null;
  try {
    await IG.refresh(accts[0].id, 30);
  } catch (e) {
    bad = e;
  }
  check(
    "an unreadable reply is an error that shows the reply, not silent zeros",
    !!bad &&
      /could not read/.test(bad.message) &&
      /workbench/.test(bad.message),
    bad && bad.message,
  );
  replyMode = "meFails";
  const viaId = await IG.refresh(accts[0].id, 30);
  check(
    'if "me" is refused, the account\'s own id is tried',
    viaId.profile.followers === 5 &&
      viaId.views === 1971 &&
      IG.get(accts[0].id).igRef === "9999",
  );
  replyMode = "allFail";
  let denied = null;
  try {
    await IG.refresh(accts[0].id, 30);
  } catch (e) {
    denied = e;
  }
  check(
    "the real reason is shown when Instagram refuses",
    !!denied &&
      /Permission denied: instagram_business_basic/.test(denied.message),
    denied && denied.message,
  );
  const dd = await IG.diagnose();
  check(
    "diagnostics show the real reason too",
    dd.length === 5 &&
      dd[4].ok === false &&
      /Permission denied/.test(dd[4].detail),
    JSON.stringify(dd[4]),
  );
  replyMode = "text";

  IG.setActive("instagram_y");
  IG.hide("instagram_y");
  check(
    "a removed account leaves Studio and the active account moves on",
    IG.list().length === 1 && IG.activeId() === "instagram_x",
  );
  const again2 = await IG.sync();
  let blocked = "";
  try {
    await IG.read([{ tool: "METAADS_UPDATE_AD", args: {} }], "x");
  } catch (e) {
    blocked = e.message;
  }
  check(
    "the Compete page cannot run a tool that changes ads",
    /not allowed/.test(blocked),
    blocked,
  );
  blocked = "";
  try {
    await IG.read([{ tool: "INSTAGRAM_POST_IG_USER_MEDIA", args: {} }], "x");
  } catch (e) {
    blocked = e.message;
  }
  check(
    "the Compete page cannot publish",
    /not allowed/.test(blocked),
    blocked,
  );
  const nBefore = calls.length;
  await IG.read(
    [
      {
        tool: "SCRAPECREATORS_GET_INSTAGRAM_PROFILE",
        args: { handle: "atlys" },
      },
    ],
    "instagram_x",
  );
  const pv = (
    await IG.read(
      [
        {
          tool: "SCRAPECREATORS_GET_INSTAGRAM_PROFILE",
          args: { handle: "atlys" },
        },
      ],
      "instagram_x",
    )
  )[0];
  check(
    "a reply cut to a preview is an error, not numbers",
    pv.ok === false && /only part of a long reply/.test(pv.error),
    JSON.stringify(pv),
  );
  const nb = bench.length;
  const mk2 = await IG.market([
    {
      id: "atlys",
      ig: "atlys",
      page: "109060671022070",
      site: "atlys.com",
      day: "20261217",
    },
  ]);
  check(
    "a Compete refresh is one sandbox run of the fixed script, read back from its printed line",
    bench.length === nb + 1 &&
      /SCRAPECREATORS_GET_INSTAGRAM_PROFILE/.test(bench[nb].code) &&
      mk2.length === 1 &&
      mk2[0].a[0] === 60,
    JSON.stringify(mk2),
  );
  check(
    "public competitor numbers go through the same Composio call",
    calls
      .slice(nBefore)
      .some(
        (c) =>
          c.tools &&
          c.tools[0] === "SCRAPECREATORS_GET_INSTAGRAM_PROFILE" &&
          c.accounts[0] === "instagram_x",
      ),
    JSON.stringify(calls.slice(nBefore)),
  );
  check(
    "a removed account stays removed after checking again",
    again2.length === 1 && IG.setup().hiddenCount === 1,
    JSON.stringify([again2, IG.setup()]),
  );
  IG.showHidden();
  check(
    "removed accounts come back on request",
    (await IG.sync()).length === 2,
  );
  localStorage.setItem("rs_ig_snap_instagram_x", "{}");
  IG.signOut();
  check(
    "sign out forgets the token, accounts, active account and saved history",
    localStorage.getItem("rs_composio") === null &&
      localStorage.getItem("rs_ig_active") === null &&
      localStorage.getItem("rs_ig_snap_instagram_x") === null &&
      IG.list().length === 0 &&
      IG.activeId() === null,
  );
  const out = await IG.diagnose();
  check(
    "diagnostics stop at the step that fails",
    out.length === 2 &&
      out[1].ok === false &&
      /Not signed in/.test(out[1].detail),
    JSON.stringify(out),
  );
  check(
    "sign out clears the token",
    IG.setup().signedIn === false &&
      localStorage.getItem("rs_composio") === null &&
      !IG.connected(),
  );

  console.log(
    failed ? `\n${failed} failed` : "\nall Instagram client checks passed",
  );
  process.exit(failed ? 1 : 0);
})();
