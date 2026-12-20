# AGENTS.md: instructions and memory for any coding agent

Use this when Claude is not available (Codex, Cursor, Gemini CLI, a human). It is the working memory for VVISA Studio. Read `MEMORY.md` for decisions and gotchas, `README.md` for features. Keep all three updated when you change behaviour.

## Project in one paragraph
A no-build, vanilla-JS web app: Discover → Scripts → Studio → Calendar → Insights → Remix. It renders 9:16 videos in the browser (canvas + MediaRecorder), reads Instagram insights and posts through Composio, and uses an LLM (Claude, OpenRouter, Codex) as "AI director". Deployed on Cloudflare (static assets + `worker.js`). A local Python helper (`bridge/server.py`) adds the user's own Claude Code, Edge voices, ffmpeg and speech-to-text.

## Run, test, deploy
```bash
./bridge/start.sh                       # helper + app on http://localhost:5174 (Python 3 only)
python3 -m http.server 5174             # app only, no Claude sign-in or Edge voices
for t in tests/*.test.js; do node $t >/dev/null && echo ok $t || echo FAIL $t; done
node tests/worker.test.mjs
python3 tests/helper_check.py
npx wrangler deploy                     # needs the user's Cloudflare login
```
Run all tests after any change; they must all pass. There is no build step and no bundler. Formatting is Prettier, so match the existing style.

## Where things are
| Area | Files |
| --- | --- |
| UI and app logic | `index.html`, `styles.css`, `app.js` |
| Video engine (themes, effects, graphics, music, recorder) | `video.js`, `post.js`, `crt.js` |
| AI clients | `ai.js` (Claude via helper or key, OpenRouter OAuth, Codex) |
| Instagram + publishing | `instagram.js`, `social.js` |
| Compete (competitors, Meta ad results) | `rivals.js` (pure logic, unit-tested), `viewCompete` in `app.js` |
| MCP server (`/api/mcp`) | `mcp.js` (imports `brand.js`, `tools.js`), routed in `worker.js` |
| Brand (site reader, site basics, AI readers, AI check, several brands) | `brand.js` (pure logic, unit-tested), `viewBrand` in `app.js`, `/api/site` in `worker.js` |
| Own-video tools | `captions.js`, `cloud.js`, `compress.js`, `indic.js`, `frames.js`, `clips.js`, `refstyle.js` |
| Templates | `templates.js` and `THEMES`/`FORMATS` in `video.js` |
| Pure logic (unit-tested) | `tools.js` |
| Voice and helper bridge | `voice.js`, `helper.js`, `bridge/server.py`, `bridge/start.sh` |
| Cloudflare | `worker.js`, `wrangler.jsonc`, `.assetsignore`, `_headers` |
| Tests | `tests/` |

## Rules you must follow
1. **Never route Claude.ai credentials through a web page.** Anthropic forbids third-party Claude.ai login. "Sign in with Claude" means driving the user's own Claude Code through the helper. Hosted options are an API key or Sign in with OpenRouter.
2. **Instagram goes through Composio only** (OAuth 2.1 PKCE, no API key, no Meta tokens). Insights use the read-only allow-list of four tools in `instagram.js`; Compete uses a second read-only list there (`MARKET`: three ScrapeCreators reads for public competitor numbers, plus `METAADS_GET_AD_ACCOUNTS` and `METAADS_GET_INSIGHTS`). The competitor refresh runs `Rivals.script` once in `COMPOSIO_REMOTE_WORKBENCH`; that script may call only the two ScrapeCreators Instagram reads, `SCRAPECREATORS_LIST_FACEBOOK_COMPANY_ADS` and `GETANYAPI_SIMILARWEB_OVERVIEW` (a test checks this), and takes its rows as base64 JSON so no input text becomes code. Nothing in Compete may change an ad or a budget. Every call names its `account`. Publishing uses separate tools listed in the same file.
3. **No secrets or real keys in the repo.** The Worker holds none. `bridge/.env`, `bridge/.sites`, `bridge/.venv/` stay git-ignored.
4. **Do not use Lemo-Opuscar's docs or prompts** (CC BY-NC). Only its MIT code is adapted; see `THIRD_PARTY.md`.
5. **Keep the helper locked down:** 127.0.0.1 only, Host/Origin checks, per-start token, allowed sites list, serve only app files. Do not add routes that skip these.
6. **Be honest about what is untested.** Real Instagram/LinkedIn/Facebook/X posting, real OpenRouter calls and the Codex routes were only tested against stand-ins.
7. **Do not commit or push without the user's say-so.** Run `git push` on its own. Do not start servers and leave them running.
8. **Do not add personal data** (names, emails) to requests sent to outside services.

## Known pitfalls
- The MCP server (`mcp.js`) must stay stateless and read-only: it never touches anyone's saved data, reuses `siteData` for site reads, refuses other websites' Origins, and requires `Authorization: Bearer` when the `MCP_TOKEN` secret is set. Any LLM (`compat` mode in `ai.js`) only accepts https addresses or http on localhost.
- The Brand page's `/api/site` must keep refusing IP addresses, local names, other ports and logins in the address, and re-check every redirect (`siteHostOk` in `worker.js`, covered by `tests/worker.test.mjs`). Switching brands swaps only `Brand.BRAND_KEYS` (handle, niche, kb, brand, compete); call `fixBrandParts()` after a switch.
- `ai.js` defines `const URL` (the Anthropic address), shadowing the global: use `window.URL`.
- Composio replies come under `data_preview`, `data` or `response_data`: normalise, and show real per-tool errors instead of zeros.
- The helper must swallow BrokenPipe/ConnectionReset and return 403 for disallowed origins.
- Rendering runs in real time; the tab must stay open. Scheduled posts fire only while Studio is open.
- Whisper in the browser needs the COOP/COEP headers in `_headers`. Safari cannot reach the helper from an https page.
- Instagram insight windows are 30 days at most.
- Over your own video, timing comes from the speech: keep `captions[i].words` when captions change, and route edits through `speechPlan` (app.js) rather than words-per-second. Do not bring back random choices in `footModesOf`; `tests/speech_sync.test.js` checks it.
- Files are versioned with query strings in `index.html` so a deploy is never half-cached; bump them when you change a script.

## How to add common things
- **A template or look:** add a `T(...)` line to `THEMES` in `video.js`, list it in `FORMATS`, add a `case` in `drawLook()` if it has a `look`. Run `node tests/templates.test.js`.
- **The Day plan style:** all of its drawing, sounds and the music ducking are in `dayplan.js`; `video.js` hands it the frame when the theme has `dayplan: true` and there is no footage. Claude's optional per-line plan is `AI.dayplan` in `ai.js`, saved on the script as `sc.dayplan` with a key of the script's lines. Run `node tests/dayplan.test.js`.
- **A graphic or effect:** add it to the options tables (`FX_OPTIONS`, `SWITCHES`, `PRESETS`) in `video.js`, teach the AI director prompt in `ai.js` about it.
- **A hook pattern:** extend the pattern list in `tools.js` and the tests in `tests/tools.test.js`.
- **A Worker route:** add it in `worker.js`, add `/path/*` to `run_worker_first` in `wrangler.jsonc` if it is not under `/api/`, and cover it in `tests/worker.test.mjs`.

## Current state (2026-12-01)
- HEAD is the docs commit after `c0a44a2`; all tests pass.
- Not built: balance-scale picture, bottom step tracker, "DAY" tag and brand badge as a setting in the explainer layout; the story plan's graphic/sound/presenter fields are guidance, not drawn one-to-one.
- Open question for the user: pushing to GitHub `main` and redeploying to Cloudflare are done only when they ask.
