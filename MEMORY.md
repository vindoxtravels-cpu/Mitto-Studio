# VVISA Studio: project memory

Maintainer notes for the whole project (a getripping.com-style reel dashboard and video generator). User-facing docs are in `README.md`. Last updated 2026-12-01 at commit `c0a44a2`.

## What it is
A no-build vanilla-JS web app: Discover → Scripts → Studio → Calendar → Insights → Remix. It renders real 9:16 videos in the browser (canvas + MediaRecorder), reads Instagram insights and posts through Composio, and uses Claude / OpenRouter as an "AI director". State lives in `localStorage` (`gr_state`); big files in IndexedDB (clips, uploaded video, finished renders).

## Architecture
- Front end, no bundler: `index.html`, `styles.css`, `app.js` (screens, dialogs), `video.js` (renderer, effects, themes, music), `ai.js` (Claude / OpenRouter / Codex clients), `instagram.js` (Composio OAuth + reads), `social.js` (publishing), `captions.js`, `cloud.js`, `compress.js`, `indic.js`, `refstyle.js`, `templates.js`, `clips.js`, `frames.js`, `post.js` + `crt.js` (WebGL2 passes), `voice.js`, `helper.js`, `tools.js` (pure logic, unit-tested), `rivals.js` (Compete page logic, unit-tested).
- Deploy: Cloudflare Worker (`worker.js`) + static assets. `run_worker_first` is `/api/*` and `/m/*`. Worker has no secrets: Composio OAuth relay, Whisper-model relay, link fetch relay (host allow-list, redirects re-checked), Verba session relay, legacy R2 `/api/media` + `/m/*` (unused now).
- Local helper `bridge/server.py` (stdlib Python, 127.0.0.1 only): runs the user's own `claude -p` with tools off, Edge TTS, ffmpeg frames, optional faster-whisper, Codex. Guards: Host/Origin checks, per-start token, allowed sites in `bridge/.sites` (git-ignored), one-click `/authorize` page (token posted to the exact origin), pairing-code fallback.

## Decisions and constraints (do not undo)
- **No Claude.ai credentials in a web page.** Anthropic's terms forbid third-party Claude.ai login and routing through plan credentials. Sign-in with Claude = drive the user's own Claude Code through the helper. Hosted alternatives: API key, or Sign in with OpenRouter (OAuth PKCE; key in localStorage `rs_or_key`).
- **Composio, not Meta tokens.** Instagram via Composio MCP (`connect.composio.dev/mcp`) with OAuth 2.1 PKCE and dynamic client registration. No API key, no secret. Token endpoints lack CORS, hence the relay (Worker when deployed, helper locally). Reads are a 4-tool read-only allow-list (Compete has its own read-only list, `MARKET`, for ScrapeCreators competitor reads and Meta Ads insights); every call names its `account` (several accounts connected). Replies arrive under `data_preview`.
- **Publishing through Composio only**: video is sent in ~700 KB pieces into Composio's sandbox, checked by size and SHA-256, stored; networks take the stored file. 60 MB limit. No R2 needed.
- **Licensing**: CRT/VHS and spring/noise helpers adapted from Lemo-Opuscar (MIT). Its docs/prompts are CC BY-NC and are NOT used. See `THIRD_PARTY.md`.
- No real keys in the repo. Personal info never goes to outside services.
- Push to GitHub only with the user's OK; run `git push` as its own command.
- The user does not want to be asked for a templates GitHub repo; templates are built in (`THEMES`/`FORMATS` in `video.js`, `templates.js`).
- Stop any dev server or preview started in a session when done.

## Learning
- Hook patterns (10) chosen by a UCB1 bandit; reward = weighted engagement per view vs median (likes, comments, 3× shares, 4× saves). Five candidate hooks per script scored by `scoreHook`. Style choices (theme/pace/caption/transition) use the same idea from Calendar-linked reels. It is a simple bandit, not a trained model.
- Virality score is a transparent 100-point rubric, capped below 100.

## Gotchas
- Cloudflare names (2026-12-15): the live app is the `app` Worker at app.vvisa-studio.workers.dev, so `wrangler.jsonc` says `"name": "app"`. Workers Builds only builds when that name matches the Worker it is connected to; the old `getripping-type-dashboard` Worker is the previous name. The helper side of the Cursor, Antigravity and Local options (`/api/tool/...` in the bridge) was never pushed here, so those options show "The helper can't do this yet" until it is.
- Designed graphics (2026-12-15): `sc.design = {key, sets, at}` is made by `AI.design` (one storyboard call, then one call per set, 3 at a time) and attached in `plan()` via `attachDesign`. SVG layers are sanitised, rasterised once and cached (`DESIGN_IMG`); `ReelVideo.prepare(plan)` must run before preview or record. `num` already exists in `video.js`, so the design code uses `dnum`. Only tested with a hand-written design and a stubbed `ask`, not a live Claude call or a real browser recording.
- Speech sync over your own video (2026-12-16): caption lines keep each word's time (`captions[i].words`, from `wordLines`, kept inside the line by `fitWords`). `speechPlan` in `app.js` lines the script up with the heard words (`Tools.alignScript`, a weighted LCS with fuzzy word matching) and hands `timings[i].at` (word times from the scene start) to `RV.plan`, which uses them for `s.at`, `landAt` and the punch camera. Old saved captions without `words` still work: the paired block's words are spread over its caption. Mixed reframe is chosen by content in `footModesOf` (no `rnd`). Untested: real Whisper in a browser and a live MediaRecorder render.
- `ai.js` has `const URL` (Anthropic address) shadowing the global: use `window.URL`.
- Prettier reformats JS; patch scripts must match formatted text.
- Composio replies: normalise `data_preview`/`data`/`response_data`; surface real per-tool errors, never silent n/a.
- Helper must swallow BrokenPipe/ConnectionReset and answer 403 for disallowed origins.
- Rendering is real time: tab must stay open. Scheduled posts only fire while Studio is open.
- Whisper needs COOP/COEP (`_headers`) for threads; Safari stays single-threaded and cannot reach the helper from an https page.
- Instagram insight windows max 30 days; some metrics unavailable under 100 followers.

## Run and test
```bash
./bridge/start.sh                      # helper + app at http://localhost:5174
npx wrangler deploy                    # Cloudflare
for t in tests/*.test.js; do node $t >/dev/null && echo ok $t || echo FAIL $t; done
node tests/worker.test.mjs
python3 tests/helper_check.py
```
All of the above passed on 2026-12-16 (branch `real-video-follows-voice`).

## Not verified (say so plainly)
- MCP server and Any LLM (Dec 20): MCP tested by calling the Worker (and the Wrangler bundle) with JSON-RPC in Node, not yet from Claude or ChatGPT as a connector. Any LLM tested against a stand-in provider; real providers' browser access (CORS) is untested and varies.
- Brand page (Dec 20): `brand.js` unit-tested, `/api/site` tested with stand-ins, and the page clicked through in jsdom against the real Worker code with a stand-in site (read, use in scripts, add brand, switch back). Not run in a real browser or against live sites from the Worker; the AI check is not run against a live model. Colours and fonts come from the HTML and CSS, not a screenshot, so a colour that only appears in the logo image is missed.
- Day plan style (Dec 15): rendered end to end in Node with the real `video.js` and `dayplan.js` (frames and baked audio). Not run in a real browser or against a live Claude call for `AI.dayplan`.
- Real Composio / Instagram / LinkedIn / Facebook / X flows with the user's accounts: tested against stand-ins plus reaching the real sign-in pages only.
- Compete page (Dec 17): `rivals.js` unit-tested. Calls straight from the browser came back as a cut `data_preview` (no usernames, 2 posts), so the refresh now runs one fixed script in `COMPOSIO_REMOTE_WORKBENCH`. That exact script was run for real through Composio on the starting list with full results; the page calling it from a browser is tested only against a stand-in, and `IG.market` assumes the reply's `data.stdout`. Ads read up to 4 pages (60+). Site visits come from Similarweb; small sites aren't tracked.
- Real OpenRouter calls and the Codex helper routes (written to the CLI's docs, not run against an install).
- Deployed-site pairing in every browser; ElevenLabs and Verba voices with live accounts.
- Explainer layout items not built: balance-scale picture, bottom step tracker, "DAY" tag, brand badge as a setting. Story-plan graphic/sound fields are guidance, not drawn one-to-one.

## Related
- REA setup and output branch notes live in the Claude auto-memory (`rea-local-setup`, `rea-output-to-github`); research for the reference page is on the `rea-output` branch.
