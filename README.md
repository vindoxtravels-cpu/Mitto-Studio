# VVISA Studio

A short-video workflow in six steps: **Discover → Scripts → Studio → Calendar → Insights → Remix**, plus **Compete**, a weekly view of your accounts next to your competitors and what your Meta ads brought in, and **Brand**, which reads your website into a brand profile and keeps each of your brands separate.
It imports scripts from reel links, makes real animated video files in your browser, reads real numbers from one or many Instagram accounts, and learns which styles earn more.

No build step. Start the **helper**, which serves the app and switches on Sign in with Claude and free Edge voices:

```bash
./bridge/start.sh
```

then open **http://localhost:5174**. The first run installs the small `edge-tts` voice package if it is missing. (Python 3 is the only requirement.) You can still serve the folder with `python3 -m http.server 5174`, but Claude sign-in and Edge voices then stay off.

Project notes for maintainers (architecture, decisions, constraints, gotchas, what is untested) are in [`MEMORY.md`](MEMORY.md).

## What is in it (at a glance)

- **Make video**: a canvas renderer (720×1280, 30 fps) records MP4/WebM in the browser; 25+ styles, 28 graphics, film looks, CRT/VHS, speed −2× to 2×, orbit flags, annotated explainer motion, motion graphics, scene composer, synthesized music and graphic sounds.
- **Your own footage**: upload or link a video, auto captions that follow the voice (Whisper in the browser, English plus Indian languages with romanising), timeline with trim, silence and filler cuts, split into shorts, join videos, reframe (card, mixed, full), compress a multi-GB video.
- **Scripts**: import from a reel link (frames, speech, Claude vision), knowledge base, hook-pattern learning loop (UCB1), story brief → video plan, reference-video style matching, virality score.
- **AI**: Sign in with Claude through the local helper (works from the deployed site too), API key, Sign in with OpenRouter, Codex through the helper.
- **Cartoon humour**: your own clip library, tagged by Claude, matched to scenes, presenter in a corner.
- **Instagram**: read-only insights through Composio sign-in (no API key); posting and scheduling to Instagram, LinkedIn, Facebook and X through Composio.
- **Hosting**: static site plus a small Cloudflare Worker; no database, no secrets.

Everything you create is stored in the browser (`localStorage`). On a phone, use _Add to Home Screen_ to run it like an app.

## The six steps

| Step         | What you do                                                                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Discover** | Paste a reel link to turn it into a script, or drag reels right to save and left to skip. See why a reel works and draft a script from it.                                        |
| **Scripts**  | A library of scripts. Paste a whole caption into the hook line (or the line below it) and it splits across the lines. A timeline, checks and a virality score update as you type. |
| **Studio**   | Pick one of 25 styles, a pace and a set of effects, let Claude direct the scenes, and **render a real video**.                                                                    |
| **Calendar** | Week view. Schedule a video, mark it posted, then link it to its live reel so Studio learns from the result.                                                                      |
| **Insights** | Live numbers from one or many Instagram accounts, compared with the previous period, plus carousels and what your best hooks have in common.                                      |
| **Remix**    | The best posted video becomes a carousel (PNG export, 1080×1350) and a batch of new hooks.                                                                                        |
| **Compete**  | Your Instagram and Meta ads ranked against your competitors, week by week, and your own Meta ad spend, leads and cost per lead.                                                    |
| **Brand**    | Reads your website into a brand profile, checks 10 site basics and which AI crawlers may read it, asks your AI what it knows, and switches between brands. |

## Import a script from a reel (Claude watches it)

Paste an Instagram reel link in **Discover** (or into any script line), or open **Import from reel link** in Scripts. With Claude connected and the helper running, Studio:

1. **Finds the reel in your connected accounts.** If it is yours, it downloads the video straight from Instagram's servers (the helper only ever downloads from Instagram's own video addresses) and starts straight away.
2. **Cuts it into frames** with `ffmpeg`: one at every scene change plus evenly spaced ones, up to 30. You see them appear in a strip.
3. **Listens**, if you installed speech-to-text: the helper transcribes the audio on your computer (`./bridge/start.sh --speech`, one time, about 190 MB plus a 145 MB speech model).
4. **Claude looks at every frame** together with the speech and caption, copies the on-screen text, describes each frame, writes the script (hook, lines, comment call-to-action) and picks a matching style.

The result is a new script with a collapsible **Reel breakdown**: each frame's time, what it shows, and its on-screen text. Tick _Rewrite in my own words_ for a new script with original wording (the default), or untick it to reconstruct what the video actually says. I tested this on a 14-second reel rendered by Studio itself: faithful mode reproduced all four lines exactly and picked the style it had been made in.

**Other people's reels.** Instagram does not let apps download other people's reels, and Studio does not scrape them. For those you can **drop the video file** into the importer yourself (a video you own, one you have permission to use, or a screen recording) and the same frame-by-frame analysis runs. Without a video, paste the caption or what they say and it is split into a hook, lines and a call-to-action (or rewritten by Claude).

Needs: `ffmpeg` (`brew install ffmpeg`), the helper, and Claude connected. Videos up to 10 minutes and 300 MB. Everything stays on your computer except the cut frames, caption and transcript, which go to Claude.

Pasting several sentences into a script line spreads them over the following lines: into the hook line, the first sentence stays as the hook; into a body line, they become consecutive body lines; a "Comment …" sentence replaces the call-to-action.

## Video generation

Studio draws every frame itself and records it with the browser's `MediaRecorder`. The live preview and the file come from the same renderer, so they match.

- **25 styles**, each with its own animated background.
- **Effects**, all optional, with four one-click presets (Clean, Hype, Cinematic, Glitch):
  - _Captions:_ pop, typewriter, slide, bounce, glitch
  - _Transitions:_ ring, zoom, slide, flash, glitch
  - _Camera:_ push-in, drift, shake, still
  - _Particles:_ sparkles, confetti, bokeh
  - _Toggles:_ scene icons, glow, color fringe, film grain
- **Scene icons:** animated chart, coin, flame, bolt, target, clock, heart and check icons chosen from the words in each line (or by Claude).
- Output is **720×1280 (9:16) at 30 fps**: MP4 in Chrome, Edge and Safari, WebM where MP4 recording isn't available. Convert WebM for Instagram with
  `ffmpeg -i video.webm -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4`.
- **Rendering runs in real time.** A 30-second reel takes about 30 seconds and the tab must stay open.
- **Audio:** a synthesized beat (optional) and a voice-over from any of three sources (see _Voice-over_ below).
- Rendered videos live in the tab. Download the file to keep it.

## Connect Claude (optional, unlocks the AI tools)

Click **Connect Claude** in the sidebar. There are two ways:

- **Sign in (no API key).** The helper runs **your own Claude Code**, signed in to your Claude account, so usage comes from your Claude plan. The dialog shows whether the helper and Claude Code are found, and a **Sign in with Claude** button starts Claude Code's own sign-in (it opens your browser). Every request runs with all of Claude Code's tools switched off in an empty folder, so it can only answer text. This is meant for your own personal use on your own computer. It needs [Claude Code](https://claude.com/claude-code) installed (the Claude desktop app's built-in copy is found automatically).
- **API key.** Paste a key from console.anthropic.com. It stays in this browser and requests go straight to Anthropic. Add a little credit and set a spend limit on the key.

**Why not a "Sign in with Claude" button in the web page itself?** Anthropic provides account sign-in for Claude Code and its own apps, and asks other apps to use API keys. So the page never touches your sign-in token: the real Claude Code does the signing in, on your machine. For anything shared, hosted or commercial, use an API key.

With Claude connected, Studio can:

- **Import a reel** as a script written in your own words.
- **Direct the video:** per-scene icons and highlighted words, plus the style, pace and effects.
- **Make one like this:** study a high-performing reel and write a new script on your topic with the same structure and original wording.

## Voice-over

Studio's **Voice-over** panel has three sources. Edge and ElevenLabs speak **each script line separately**, so every scene is exactly as long as its line and the captions stay in sync. I checked this in the recorded file: speech starts at each scene's start and is silent at its end.

- **Edge voice (free).** Microsoft's neural read-aloud voices (318 voices, 140+ languages and regions) through the helper, using the open-source `edge-tts` package. Pick a voice and speed. These voices are **unofficial**: Microsoft publishes no public API for them, so they could change or stop working, and quality and limits are not guaranteed.
- **ElevenLabs.** Add your ElevenLabs API key (Connect Claude dialog, _Voice_ section), pick one of your account's voices and a model, and generate. It uses your plan's credits (about one per character). The key stays in this browser.
- **Upload.** Your own recording (MP3, WAV or M4A); the scenes are scaled to its length.

Every generated voice-over has a player and a WAV download.

## The helper (`bridge/`)

`./bridge/start.sh` runs `bridge/server.py`, a small program that stays on your computer. It serves the app and adds Claude through your Claude Code (text and images), Edge speech, reel video analysis (frames and speech-to-text) and a status check for each. Optional packages are installed into `bridge/.venv`, never your system Python. It is locked down: it listens on `127.0.0.1` only; it refuses requests whose Host or Origin isn't this app; it needs a random token that changes every time it starts; and it serves only the app's own files (not `bridge/`, `tests/`, `.git` or dotfiles). `python3 tests/helper_check.py` checks all of this with a stand-in for Claude Code, without touching your real account.

## Instagram insights (sign in with Composio)

Insights reads your Instagram professional account through [Composio](https://composio.dev), signed in the same way you sign in to Claude: **no API key and no secret**. It is read-only: Studio only asks Composio to run four Instagram _read_ tools (profile, media, account insights, media insights), never posts, and never sees an Instagram password or token.

1. The account must be a **Business or Creator** account.
2. Click **Connect Instagram → Sign in with Composio**. Composio's own page opens (sign in or create a free account) and sends you straight back. This is a standard OAuth 2.1 sign-in with PKCE; Studio registers itself as a public client, so there is no secret to store.
3. Press **Connect Instagram**. Composio opens Instagram's own sign-in. Then press **Check again**.

Your Composio sign-in token stays in this browser (`localStorage`). **Sign out** forgets the token, your accounts and their saved history, and the next sign-in always asks for a login again, so you can use a different Composio account. **Remove** on an account takes it out of Studio (it stays connected in Composio; **Show removed accounts** brings it back). Composio's sign-in server doesn't let browsers read its replies, so the two sign-in calls (register this site, exchange the code for a token) go through a tiny relay: `worker.js` when deployed, the helper on your computer. It holds no key or secret and only forwards a fixed set of fields to Composio. After that, Studio talks to Composio's MCP server (`connect.composio.dev/mcp`) directly from the browser, with your token. Every Instagram account connected in Composio is listed; pick one with **Use**, or view all together in Insights (each call names its account, so several accounts work).

What you get: views, accounts reached, new followers and interactions **compared with the previous period**, follower growth (and the change since you connected, from snapshots saved each time you refresh), the follower / non-follower split, a posting streak, top reels with thumbnails, **carousel** reach, saves and shares, and per-reel likes, comments, shares, saves and reach.

- Instagram limits these windows to **30 days**, so the ranges are 7, 14 and 30 days.
- Some metrics aren't available under 100 followers. Anything Instagram refuses is listed as _metrics unavailable_.
- Posting to Instagram from here is not included.

## Deploying to Cloudflare

`wrangler.jsonc` serves the app as static assets and runs `worker.js` first for `/api/*` and `/m/*`. The Worker holds no secrets. Its routes: `/api/oauth/register` and `/api/oauth/token` (Composio sign-in relay), `/api/hf/*` (Whisper speech model files from Hugging Face, Whisper models only), `/api/fetch` (video links from a short list of hosts, up to 150 MB, every redirect re-checked), `/api/verba/session` (free Verba voice session), and the legacy `/api/media` and `/m/*` (R2 hosting, unused by Studio now). `_headers` sets `Cache-Control: no-cache` and the cross-origin isolation headers the speech model needs. `.assetsignore` keeps `bridge/`, `tests/`, `reference/` and the screenshots out of the public files.

```bash
npx wrangler deploy
```

What works on the deployed site, and what needs your computer:

| Feature                             | Deployed                                                                                       | Local helper                    |
| ----------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------- |
| Render videos (MP4/WebM, 9:16)      | Yes, in your browser                                                                           | Yes                             |
| Templates, formats, effects         | Yes                                                                                            | Yes                             |
| Claude (scripts, direction, vision) | Sign in with Claude **through your own computer** (pair with the helper, below), or an API key | Sign in with Claude, or API key |
| Watch a reel video                  | Yes: frames cut in the browser (no speech-to-text)                                             | ffmpeg frames + speech-to-text  |
| Voice-over                          | ElevenLabs key                                                                                 | Edge voices or ElevenLabs       |
| Instagram insights                  | Yes: sign in with Composio                                                                     | Yes: sign in with Composio      |

### Sign in with OpenRouter (works on the deployed site, no helper)

**AI & voice → OpenRouter → Sign in with OpenRouter** uses OpenRouter's own OAuth (PKCE) sign-in, which is made for web apps: you approve Studio on openrouter.ai (you can set a spending limit) and OpenRouter gives Studio **a key of your own**, billed to **your OpenRouter credits**. Nothing passes through a server of ours, and revoking it at openrouter.ai/keys stops it at once.

Then pick any model (Claude, GPT, Gemini, Grok, Llama, Mistral, DeepSeek, Qwen; the 👁 ones can look at pictures) or type a model id. That model acts as the **AI director**, the script writer, the clip tagger and the reel watcher: everything that uses Claude elsewhere in Studio goes through it, including watching a reference video. Rendering itself stays in your browser. The key is kept in this browser; **Sign out** removes it. A model without picture support can still direct from the script alone, but can't watch reference videos or tag clips.

### Sign in with Claude (desktop, web and the deployed site)

Studio signs in with your Claude account the way tools like OpenClaw-style agents do: by driving **Claude Code on your own computer** through the helper, never by copying a Claude login into a web page (Anthropic doesn't allow that for third-party apps, and a website can't hold your Claude session safely).

- **On your computer (`http://localhost:5174`):** if you are already signed in to the **Claude desktop app** (or Claude Code), Studio detects it: the panel shows "Signed in as …". Otherwise press **Sign in with Claude (web)**: it runs Claude Code's own login, which opens claude.ai in your browser. Press **Already signed in? Check again** after signing in elsewhere.
- **On the deployed site:** press **Connect Claude**. A small window from the helper on your computer opens and asks "Let this site use your Claude?"; press **Allow**. The site is then remembered (in `bridge/.sites`) and gets a token for this tab only. No code to type and no flags to pass: you only need the helper running (`./bridge/start.sh`). (A pairing code, `./bridge/start.sh --allow https://your-site`, still works as a fallback.)
- Then Claude Code, Edge voices, ffmpeg frames and speech-to-text work from the deployed site using your Claude plan. No API key.

Safety: only a site you click **Allow** for can reach the helper; the Allow page can only be opened by the helper itself and cannot be framed; the token is handed to that site's window only (`postMessage` to its exact origin) and lives in that tab's `sessionStorage`; everything else still needs the token; and the helper listens on `127.0.0.1` only. The helper has to be running whenever you use it, and it works in Chrome, Edge and Firefox (Chrome may ask to allow access to devices on your network); Safari blocks a secure page from reaching the helper. With no helper, use an API key.

## Cartoon humour and your own clips

Pick the **Cartoon humour** format (Discover, the importer or Studio). Studio then:

1. Uses your **cartoon clips**: add your videos once (Studio → **Video clips → Manage clips**; they stay in this browser's storage, never uploaded). Each clip has a setting (beach, metro, street, bus stand, interview, court, kitchen…), what the characters do (standing, sitting, walking), a description and tags. **Let Claude tag every clip** watches 8 frames of each and fills these in, including where an end card (such as a logo) starts so it is not used as footage. You can edit anything.
2. **Matches a clip to every line** of your script: Claude reads the clip descriptions and picks the one that fits the place and the joke (a beach line gets the beach clip, a "mind the gap" line the metro). Without Claude it matches by keywords and tags. You can change any scene in the list.
3. Plays the clips **behind** the script with bold outlined subtitles, then adds the graphics on top: emphasis marks, transitions (whip, pixels, wipe…), the punch camera, particles, annotations, speed. The **Clip framing** row crops out the captions burnt into your clips (Crop) or leaves them (Full). Clip sound is not used; the voice-over and beat are.

## AI director

**Direct with Claude** now knows every effect (captions, caption position, emphasis marks, annotations, orbit, film looks, transitions, cameras, particles, the on/off effects and the presets) and what each is good for. It reads your script and sets the theme, pace, all effects and the icon and emphasised words of every scene. With the **Cartoon humour** format it also picks the clips. Add a **reference video** first and Claude watches it, then matches its motion and look (where captions sit, how words are marked, what graphics move, how scenes change, light or dark) and tells you what it matched. The reference is read in the browser (8 frames) and not saved; its description is kept so later runs keep the same style.

## Scripts written by itself (knowledge base and learning loop)

At the top of **Discover**, open the **Knowledge base**. Add notes about your business (services, offers, FAQs, facts you can stand behind; paste text or import `.txt`, `.md`, `.csv`, `.json`; up to 20,000 characters a note, 60,000 in all), pick an audience, tone and an optional angle, choose 1, 3 or 5 scripts and press **Write scripts**. Notes are optional: with none, Studio writes evergreen advice and states no statistics. With notes, Claude is told to use only your facts and never invent prices, numbers or guarantees.

The hook is chosen by a learning loop:

- There are ten **hook patterns** (number-led, question, mistake or warning, contrarian, insider secret, mini story, how-to promise, comparison, shock stat, direct callout).
- Studio scores each pattern with a bandit (UCB1) using real results: the reels on your connected Instagram account (each counted once, rewarded by weighted engagement per view against your median: likes, comments, 3× shares, 4× saves) and the reels you link on the Calendar.
- Each batch is written in the best-scoring patterns **plus one you have barely tried**, so it keeps exploring. Claude also sees your top three hooks (as a guide, never to copy) and your recent ones (to avoid repeats).
- For every script Claude writes **five candidate hooks**; Studio scores them (short, concrete, about “you”, a number, no filler, and the traits that have earned lift on your account) and uses the best. The other four show as chips under the hook in Scripts; click one to swap it in. The new hook's pattern is then what gets rewarded when you post it.
- The bandit is a simple, transparent one with a handful of numbers, not a trained model: it needs a few posts before its choices differ much from random, and it never sees reels it cannot read.

## Speed and orbit

- **Speed** (Studio → Effects): 1×, 1.25×, 1.5×, 1.75×, 2× runs the effects and motion faster; −1×, −1.5×, −2× runs them backwards (spinning and drifting the other way). It changes the look of the motion only, not how long your script takes to speak.
- **Orbit** puts chips turning clockwise around the scene icon, like the flags around the globe in the V-Visa country-comparison reel: **Flags** (picked from the countries named in your script), **Icons** or **Dots**. A new **Globe** icon appears for lines about countries, studying abroad, visas and the world.

## Annotated explainer motion

Inspired by the Getripping reels: **Caption position → Top** puts a small caption at the top with the visual below; **Emphasis** marks emphasised words (numbers, ALL-CAPS, or words Claude picks as the director) with an underline, hand-drawn circle, strike-through, a **PROOF**-style stamp or a red tag; **Annotations** adds a target reticle, a radar sweep or red ✕ and circle marks; the **Punch** camera bumps the zoom on each emphasised word; **Alternate light and dark** swaps colours every other scene; and the **Pixels** transition, **Globe** icon and **Orbit** chips come from the V-Visa reel. Presets: Annotated explainer, Radar scan and Proof stamp.

## Effects and credits

Studio has a **Film look** row (1-bit dither, halftone, risograph, pixel mosaic, thermal camera, duotone, X-ray), 12 caption, 11 transition, 10 camera and 11 particle styles, 12 on/off screen effects and 14 one-click presets (Dreamy, Retro VHS, Epic, Silent Film, Zine, Terminal, Pop Print, 1-bit, Thermal and more).

Motion styles worth knowing: **Stamp** (slams in with a shake), **Slice** (a word closes from two halves), **Scramble** (decodes from random glyphs), **Spring** (overshoots and settles), **Wave**, **Blur**, **Flip**; transitions **Iris**, **Whip**, **Burn**, **Wipe**, **Spin**, **Blinds**; cameras **Handheld**, **Dutch tilt**, **Breathe**, **Orbit**; particles **Matrix rain**, **Dust**, **Flow lines**, **Embers**, **Snow**, **Rain**, **Stars**.

Where it comes from:

- The **film looks** (`post.js`) and the new motions are my own implementations of techniques seen in the film styles of [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) by Lemomo (LemoLab); no code from it is used in them.
- **CRT screen** and **VHS tape** (`crt.js`) and the **Spring** caption and **Handheld** camera helpers are adapted from that project's MIT-licensed code (`core/post/crt.js`, `core/lib.js`). If WebGL2 isn't available the CRT, VHS and film-look passes switch themselves off. Its docs and style prompts are CC BY-NC and are not included. See `THIRD_PARTY.md`.

## Video formats and templates

Pick **What kind of video?** (Faceless, Comic & cartoon, Explainer, Cinematic, News & editorial, Collage & craft, Retro & neon) in Discover, the importer or Studio. It narrows the template list, and Claude only chooses a template from that format.

Templates live in `THEMES` in `video.js`. Add one with a single line, for example `T("Name", background, text, accent, second accent, "orbs", { look: "hud", face: ["700", MONO] })`. A template with a `look` gets its own decoration (frames, tickers, stamps, tape and so on); add a `case` for it in `drawLook()`. List it under one or more formats in `FORMATS`. Included looks: Minimal, Luxury, Brutalist, Collage, Watercolour, Newsroom, Sci-fi HUD and Vaporwave. Each one has its own centrepiece (a live countdown clock, stamp, window or card), and numbers in a scene ("312 sign-ups at $29") become stat tiles styled for that template.

## Learning from results

Studio learns which creative choices earn more, in a simple loop:

1. Make and post a video. On the **Calendar**, mark it posted and **link it to its live reel** (pick it from your accounts or paste the link).
2. Studio scores the reel by **engagement per view**, counting shares and saves more than likes, relative to your median reel. That score (0 to 100) is the reward.
3. The reward is credited to the choices you used: style, pace, caption animation and transition.
4. Studio suggests the best-scoring choices (**Use these** in Studio) and applies them automatically to scripts it generates from a reel. Untried options keep a small chance, so it keeps exploring.

Separately, **Insights → What's working in your hooks** compares your reels' first lines (a number, a question, "you", short, money, a problem) and shows how much more engagement each trait earned.

This is a bandit-style learning loop over a few choices, not a model that edits videos. It needs several linked posts before its suggestions mean much, and engagement depends on much more than style. _Reset_ clears it.

## Hand rendering to your own pipeline (optional)

Settings → paste an n8n / Make / Zapier / custom API URL. _Render video_ then POSTs:

```json
{
  "handle": "yourbrand",
  "title": "...",
  "duration": "0:27",
  "script": [{ "type": "hook|body|comment", "text": "..." }],
  "text": "full script",
  "wordCount": 70,
  "format": "9:16",
  "style": {
    "theme": "Neon",
    "pace": "Balanced",
    "effects": {
      "caption": "bounce",
      "transition": "flash",
      "camera": "shake",
      "particles": "confetti",
      "glow": true,
      "grain": false,
      "chroma": true,
      "motifs": true
    },
    "colors": { "bg": "#07000f", "fg": "#ffffff", "accent": "#ff2bd6" }
  },
  "scenes": [{ "motif": "chart", "emphasis": ["numbers"] }],
  "virality": 86,
  "createdAt": "ISO"
}
```

Your endpoint may answer with `{ "videoUrl": "https://..." }` (done), `{ "statusUrl": "https://..." }` (polled every 2 s for `{ "status", "progress": 0-100, "videoUrl" }`), or fail, in which case Studio renders in the browser. The endpoint must allow CORS from the page's origin.

## The virality score

A transparent model out of 100, not a trained one. It adds up six parts you can see in the Scripts screen: Hook (35: first line, under 3.5 s to say, a number, "you", a curiosity gap, no warm-up), Structure (25: 3 to 9 body lines of 5 to 16 words, a turn word, a payoff), Length (15: best between 18 and 45 s), Pace (10: 2.2 to 3.2 words a second), Call to action (10: a comment keyword scores most) and Plain words (5). The score never reaches 100, because nothing about a video is certain. Each fix is pinned to the second it applies to, biggest first.

When your Instagram reels are loaded (6 or more), the hook features that earned you more engagement (a number, a question, "you", a short hook, a problem) move the score by up to 8 points, and Studio shows a likely views range from your median views, with the confidence (medium from 6 reels, high from 15). With no reels it says "structure only" and predicts no views. Run `node tests/virality.test.js`.

## Timeline, cuts and shorts

In the Studio, "Your video" has a timeline: the sound as a waveform, your caption lines, and the parts you cut in red.

- **Trim**: the Start and End sliders.
- **Cut silences**: finds every quiet stretch from the loudness of the sound (in the browser) and cuts the ones longer than the sensitivity you pick, leaving a short natural pause. Falls back to the gaps between caption lines when the video has no readable sound.
- **Remove fillers**: takes "um", "uh", "er", "hmm" and repeated words out of the captions, and cuts the time of lines that were only filler.
- **Cut selection**: drag across the timeline, then press the button. Click a red chip to put a cut back.
- **Split into shorts**: cuts a long video into parts of about 30, 45, 60 or 90 s, each ending where a caption line ends. Each part is its own script that shares the same video file (the file is kept until the last part using it is deleted).

Cuts are stored as time ranges on the original video (`footage.cuts`, `footage.trim`), so nothing is re-encoded until you render. The captions keep their original times and are mapped onto the shortened video. Run `node tests/cuts.test.js`.

## Templates

Discover has a Templates gallery under "What kind of video?" (22 of them, filtered by the style you pick and by group: Business, Educate, Story, News, Travel, Hinglish, Hindi, Your video). Each card is a real frame drawn by the video engine. Pressing Use template asks for a few blanks (every blank has an example, so nothing has to be typed), then makes a complete script with its look, graphics, sound and pace set, and opens it in Scripts. The three "Your video" templates ask for a video file and a caption language, add captions, set the reframe and graphics, and open the Studio. The templates live in `templates.js`; `node tests/templates.test.js` checks that every theme, graphic and preset exists, every blank is used, and every script scores 70 or more.

## Caption languages

Auto captions can listen in English, Hindi, Hinglish (Hindi written in English letters), Hindi + English mixed, Kannada, Telugu, Tamil, Malayalam, or another language (it decides). Three pickers: the language, how to write it (in the language, in English letters, or translated to English), and the accuracy. Quick uses the small Whisper model (base, about 80 MB), Accurate uses `whisper-small` (about 250 MB, downloaded once and kept by the browser). Accurate is the default for every language except English, because the small model misreads Hindi and the others: on a clean Hindi test sentence it wrote correct Devanagari where `base` wrote Urdu script and looped.

"English letters" and Hinglish use `indic.js`, a built-in romaniser for Devanagari, Telugu, Kannada, Malayalam and Tamil (`node tests/indic.test.js`). It writes how people type these languages (namaste, kya, hoon), not a scholarly scheme. Translating to English uses Whisper's own translate task. A word the model repeats over and over is cut to one.

Speed: the speech model runs on the computer's processor. The site sends `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: credentialless` so the browser lets it use several threads (Chrome and Edge; Safari ignores the header and stays single-threaded).

## Compress a big video

Discover, "Compress a big video". Pick an MP4 or MOV of 1, 2 or 3 GB, choose Smaller, Balanced or Best quality and a picture size (keep, 1080p, 720p), and Studio shows the result size before it starts. It runs on your computer with the browser's own video encoder (WebCodecs, hardware accelerated where there is one): the file is read in pieces, never loaded whole, and in Chrome and Edge the result is written straight to a file you choose, so a multi-GB result is fine. The sound is copied untouched (AAC), and phone videos keep their rotation. On a test 1080p video it ran at about 7 times playing speed. Browsers without a save picker keep the result in memory, so they are limited to about 1.5 GB of result. The bitrate comes from the quality you pick, scaled to the picture size, and never exceeds 90% of what the original had. Needs `mp4box.js` and `mp4-muxer` from jsDelivr. `node tests/compress.test.js` checks the size estimates. Not covered: sources that are not MP4 or MOV, non-AAC sound (the result has none, and Studio warns), and HDR (it comes out as plain 8-bit).

## Video speed

Studio, "Your video", **Video speed**: 0.5×, 0.75×, 1×, 1.25×, 1.5× or 2× for your uploaded video itself (separate from the effects Speed). The picture, its own sound, the caption times and the length of the finished video all follow the speed, so a 2× video is half as long and the captions stay in step. Pitch follows the speed in the finished file; the live preview keeps the pitch. A very short video sped up can end before the 6-second minimum length, and then it loops. Checked in the preview with a generated clip (the video element runs at the set speed); a full render at each speed was not checked.

## Join videos

Studio, "Your video", "Join videos": add another video after the first. It plays at the end with its own start and end sliders, and Studio can write captions for it (the same language settings). The pictures and the sound are played one after the other when you render, so nothing is re-encoded and each video stays editable. Cuts and silence removal apply to the first video; split into shorts needs a single video.

## Graphic sounds

Graphics panel, "Graphic sounds" (Off, Soft, Normal, Bold). Each graphic plays its own sound in the rendered video, from the same composition that draws it: rising ticks for counters, gauges and bars, a coin for money, pops for flags and people, a swish for headlines and callouts. The sounds are synthesised in the browser and mixed into the recording.

## Posting and scheduling (Instagram, LinkedIn, Facebook, X)

After a video is rendered, **Post or schedule** appears. Studio asks you to connect accounts only then: sign in to Composio once, then press Connect next to a network. Pick the networks and the caption, then Post now or Schedule.

- The finished video is stored with **Composio**, not on this site: Studio sends it in pieces (about 700 KB each) into Composio's sandbox, which puts it back together, checks its size and SHA-256 and stores it. The networks then take that stored file through their Composio tools. No R2 bucket is needed. Limits: 60 MB per video, and a 20 MB video takes about 30 requests. X gets a post with a link to the stored file (a temporary Composio link).
- Instagram posts a reel, LinkedIn a video post, Facebook a video on a Page you manage, and X a post with the caption and the video link (X's tools can't take a video file here). LinkedIn, Facebook and Instagram need MP4; if your browser saved WebM, only X is offered.
- Scheduled posts are sent by Studio at their time **while it is open in your browser** (it checks every 30 s). Posts more than 6 hours late are marked Missed and wait for you to press Try again. Each network's result is kept, and Try again only repeats the ones that failed.
- Schedule with no network picked saves the slot in the calendar as a **reminder**: Studio shows a message (and a browser notification if you allow it) when the time comes. Changing the date or time of a Failed or Missed post puts it back to Scheduled. Videos up to 60 MB can be posted.

There is nothing to set up for posting: no R2 bucket and no keys. Posting is separate from the read-only Insights tools: only the publishing tools listed in `instagram.js` can run. Not verified against a real Instagram, LinkedIn, Facebook or X account: the flow was tested against a stand-in for Composio.

## Codex and OpenRouter keys

- **Codex** (Settings, AI & voice, Codex): the helper runs the `codex` program on your computer (`npm install -g @openai/codex`), signed in with your ChatGPT account, read-only and with no tools. It writes scripts and directs scenes. It cannot look at pictures. The helper's Codex routes were written against the Codex command line but have not been run against a real installation.
- **OpenRouter API key** (Settings, OpenRouter, "Or use an OpenRouter API key"): paste a key from openrouter.ai/keys. Studio checks it with OpenRouter and keeps it only in this browser. Free models need no credits.

## Scripts from a reference video

A reference video is turned into a script of its lines, not a summary. For a video file with no helper, Studio listens to the speech in the browser first (the same model as auto captions). In the Cartoon humour format the prompt asks for the jokes beat by beat, with the setup as the hook and the punchline last. Run `node tests/reference_script.test.js`.

## Compete: competitors and ad results

**Competitors** lists your own Instagram accounts and a set of competitors, each with followers, posts a week, engagement (average likes and comments per recent post, as a share of followers), average views, active Meta ads in India and site visits. The cards on top show your place on each number, and the table ranks everyone by the column you pick, with the change since the last week you refreshed (the last 12 weeks are kept in this browser).

- **Refresh** runs one fixed, read-only script in your Composio sandbox (`COMPOSIO_REMOTE_WORKBENCH`). The script calls only four tools: two ScrapeCreators Instagram reads, the ScrapeCreators Meta Ad Library read and Similarweb's site overview, all on Composio's instant accounts (no extra sign-in), billed to your Composio wallet at about $0.001 a lookup. The full starting list is about 44 lookups, about ₹4 (4 US cents) a refresh, and the page shows that next to the button. Nothing is charged until you press Refresh. The sandbox is used because Composio cuts long replies sent straight to the browser down to a short preview, which dropped the follower counts and most of the posts.
- **Where each number comes from**: followers from the Instagram profile; posts a week, engagement and views from the latest 12 posts (posts older than 30 days are left out; when every post on that page is from the last few days, posts a week is estimated from how they are spread and marked ~); active ads from the Meta Ad Library, up to 4 pages (60 or more shows as 60+); site visits a month from Similarweb, for the website on the list or the first website in the Instagram bio. Sites too small for Similarweb show "not tracked". **add website** sets or changes the website for a row.
- **Add a competitor** takes a name, an Instagram handle or link, and a Facebook Page id or Ad Library link. **This is me** marks one of your own accounts.

**Your ad results** reads your own Meta ad account through Composio's Meta Ads connection: spend, impressions, clicks, leads, WhatsApp chats and cost per lead for each ad over the last 7, 14 or 30 days, cheapest lead first, and spend and leads day by day. It only reads (`METAADS_GET_AD_ACCOUNTS`, `METAADS_GET_INSIGHTS`); it never changes an ad or a budget. If Meta Ads isn't connected in Composio yet, the page shows a button that opens Composio's own connect page.

Both tabs use the same read-only allow-list in `instagram.js` (`IG.read`), and the logic (parsing, ranking, weeks, cost) is in `rivals.js`, tested in `tests/rivals.test.js`.

## Brand: read your website, check what search and AI see, several brands

**Read my site** sends your homepage address to the Worker's `/api/site` route, which fetches the public homepage (at most 1.5 MB), up to three of the site's own stylesheets, `robots.txt` and `/sitemap.xml`, and hands them back. Only public https addresses on the normal port are read; IP addresses, local names and logins in the address are refused, and every redirect is checked again. Nothing is stored. The page itself does the reading (`brand.js`):

- **Brand profile**: name, tagline, what you do, logo (from the site's structured data, logo images, icons and share picture, with a picker), colours (theme colour, brand CSS variables, Tailwind class colours and the most used colours, without white, black and greys), fonts (Google Fonts, the body and heading fonts, fonts behind CSS variables and Next.js font names), sections and services (from the headings) and prices written as ₹ or Rs on the homepage. Everything can be changed; a re-read keeps what you typed yourself.
- **Use in scripts** puts the profile into the knowledge base as one note ("Brand: …") and sets the audience and tone, so Claude writes scripts from it. No phone numbers or emails go into the note.
- **Site basics**: 10 checks with a tip for each one missing: https, page title, search description, one main heading, phone screens, main address (canonical), share preview (og:title and og:image), site icon, structured business details (JSON-LD) and a sitemap.
- **AI readers**: whether your `robots.txt` lets ChatGPT (GPTBot and OAI-SearchBot), Gemini (Google-Extended), Claude, Perplexity and Bing read your homepage.
- **What AI says about you**: one question to your connected AI (Claude, OpenRouter or a helper tool): what it knows about your brand, whom it recommends for your buyer question ("Which companies would you recommend for … in India?"), whether you are named, and which competitors it names (each can be added to the Compete list). It answers from what the model learned, not a live web search.
- **Brands**: the switcher at the top keeps one profile, knowledge base, Instagram handle, niche and Compete list per brand (for example V-Visa and DigiDocs India). Scripts, the calendar and learning stay shared. A new brand starts with an empty competitor list.

Logic is in `brand.js`, tested in `tests/brand.test.js`; the route is covered in `tests/worker.test.mjs`. Reading a site needs the deployed Worker: the local helper doesn't serve `/api/site` yet.

## MCP server: use Mitto Studio from Claude, ChatGPT or any AI app

Studio's Worker is also an MCP server at `https://<your Studio address>/api/mcp` (Streamable HTTP, JSON replies, no sessions). Add it as a custom connector in Claude (Settings → Connectors), in Claude Code (`claude mcp add --transport http mitto-studio https://<your Studio address>/api/mcp`), in ChatGPT, Cursor or any MCP client. Its tools:

- **read_brand_site**: reads a public homepage into a brand profile (name, tagline, colours, fonts, logo, services, ₹ prices, contact links, social profiles), the 10 site basics and the AI readers in robots.txt, through the same safe reader as the Brand page.
- **score_hooks**: scores hook lines 0 to 100 with Studio's hook rules and names each one's pattern, best first.
- **send_script_to_studio**: turns a script (title, hook, lines, closing call to action) into a link. Opening the link adds the script to that browser's Studio library and opens Scripts.

The server never sees or changes anyone's saved Studio data (it stays in their browser) and stores nothing. It is open by default, since its tools only read public websites and make links. To require a key, add a Worker secret `MCP_TOKEN` (`npx wrangler secret put MCP_TOKEN`); every call then needs `Authorization: Bearer <MCP_TOKEN>` (Claude Code: `--header "Authorization: Bearer …"`). Code: `mcp.js`; checks in `tests/worker.test.mjs`.

## Any LLM

**AI & voice → Any LLM** connects Studio to any provider that speaks the OpenAI chat format: OpenAI, Google Gemini, Groq, DeepSeek, Mistral, xAI Grok, Together AI, Perplexity, Ollama or LM Studio on your own computer, or any other OpenAI-compatible address. Pick the provider, paste its API key (kept in this browser, sent only to that provider), press **List models** or type a model name, then **Test**. Every AI feature (script import, scene direction, hooks, the Brand page's AI check) then uses that model; pictures are sent to models that can see them. No model is chosen for you, because names change often. Some providers don't accept calls from a web page; the error says so, and OpenRouter reaches most models from the browser. Ollama needs `OLLAMA_ORIGINS` set to Studio's address. Code: `viaCompat` in `ai.js`; checks in `tests/anyllm.test.js`.

## Files

- `index.html`, `styles.css`: the interface
- `app.js`: the six screens, dialogs and app logic
- `video.js`: the video engine (scene planner, animated renderer, effects, recorder, beat synthesizer)
- `instagram.js`: Composio sign-in (OAuth with PKCE) and the Instagram client
- `brand.js`: the Brand page's logic: reading a homepage, the site basics, AI readers in robots.txt, the AI check and switching brands
- `rivals.js`: the Compete page's logic: the starting competitor list, the sandbox script and its reply, Meta Ads replies, weekly numbers, ranking and cost
- `dayplan.js`: the Day plan style (grid paper, day counter, tracker, its sounds and the music ducking under the voice)
- `templates.js`: the ready-made templates. `indic.js`: Indian scripts to English letters. `compress.js`: the video compressor
- `captions.js`: auto captions (Whisper in the browser, word times snapped to the sound). `cloud.js`: videos from links, Dropbox, Drive, GitHub. `refstyle.js`: measures a reference video's editing style. `vendor/transformers.min.js`: the speech library, served from the site itself
- `_headers`: no-cache and cross-origin isolation headers. `package.json`: dev tooling only (formatting); the app has no build step
- `social.js`: publishing to Instagram, LinkedIn, Facebook and X through Composio
- `worker.js`, `wrangler.jsonc`, `.assetsignore`: the Cloudflare deployment and its Composio proxy
- `mcp.js`: the MCP server at `/api/mcp` (read_brand_site, score_hooks, send_script_to_studio)
- `post.js`: the film-look shader (dither, halftone, riso, pixel, thermal, duotone, X-ray)
- `crt.js`, `THIRD_PARTY.md`: the CRT / VHS post-process adapted from Lemo-Opuscar (MIT) and its licence
- `clips.js`: your cartoon clip library (IndexedDB) for the Cartoon humour format
- `frames.js`: cuts a video into key frames in the browser (used when the helper isn't running)
- `ai.js`: the Claude client (sign-in through the helper, or an API key)
- `voice.js`: voice-over generation (Edge, ElevenLabs), joining, WAV export
- `helper.js`: how the page talks to the helper
- `bridge/server.py`, `bridge/start.sh`: the helper
- `tools.js`: pure logic with no page code: link parsing, script splitting, paste handling, hook analysis and the learning loop
- `tests/tools.test.js`: unit tests for `tools.js`. Run `node tests/tools.test.js`
- `tests/helper_check.py`: checks the helper's security, sign-in plumbing and OAuth relay. Run `python3 tests/helper_check.py`
- `tests/openrouter.test.js`: checks Sign in with OpenRouter and its requests. Run `node tests/openrouter.test.js`
- `tests/helper.test.js`: checks how a deployed site pairs with the helper. Run `node tests/helper.test.js`
- `tests/worker.test.mjs`: checks the Worker's sign-in relay. Run `node tests/worker.test.mjs`
- `tests/templates.test.js`, `tests/indic.test.js`, `tests/compress.test.js`: templates, romanising, compression estimates
- `tests/speech_sync.test.js`: edits over your own video follow its speech (script lined up with the heard words, word times, Mixed frames)
- `tests/captions_words.test.js`, `tests/refstyle.test.js`, `tests/story.test.js`: word-timed captions, reference style measuring, story plans
- Run everything: `for t in tests/*.test.js; do node $t >/dev/null && echo ok $t || echo FAIL $t; done; node tests/worker.test.mjs; python3 tests/helper_check.py`
- `tests/cuts.test.js`, `tests/virality.test.js`, `tests/carousel.test.js`, `tests/reference_script.test.js`: cuts and shorts, the score, carousels from captions, reference scripts
- `tests/dayplan.test.js`: the Day plan style: days, headings, figures and lists read from a script, sounds and ducking. Run `node tests/dayplan.test.js`
- `tests/instagram.test.js`: checks the Composio sign-in and Instagram client against a stand-in for Composio. Run `node tests/instagram.test.js`

Research on the reference landing page is on the [`rea-output` branch](../../tree/rea-output/2026-11-18-getripping-landing).

## Day plan style
**A day-by-day reel on grid paper.** Pick the **Day plan** look (first in Faceless and Explainer) or the **14-day visa plan** template. Every line of the script becomes one day: cream grid paper, a heading and a rolling "DAY 03" counter at the top, one chunky orange 3D graphic in the middle (a calendar, bars, a chart for a figure, document cards, an interview, a single bar, or the comment card), a giant faint day number behind, and a D1 to D13 tracker that plants a flag as each day passes. Captions pop in word by word with the key words in black boxes. Motion sounds come with every move (whoosh between lines, clicks as the counter rolls, pops for flags), and the music drops under the voice and comes back up in the pauses.

It works with any script. "Day 3", "day three" or "on the third day" set the day; "14-day" or "two weeks" set the length; a script with no days counts steps instead. With Claude connected, Direct with Claude (or a render) also asks Claude for each line's heading, graphic and items, saved with the script until you change a line; without Claude the studio reads them from the words. The code is `dayplan.js` (drawing, sounds and the music ducking); `video.js` hands it the whole frame when the look is Day plan and there is no footage.

## Motion graphics

Pick **Motion graphics** under "What kind of video?". Each script line gets a Remotion-style graphic built from its own words: a counting number inside a ring (`$10,000`, `50%`), a rising bar chart, a versus comparison, numbered steps, or a morphing shape. Scene changes are a disc of colour that shrinks into the next graphic, captions rise from blurred to sharp, and light and dark alternate. The rules come from the Motion Design skill (`style-rules.md`): subject dead centre, something always moving, fast then slow. The **Motion graphics** switch in the effects panel turns it on for any style, and the AI director can choose it.

The Motion graphics style also adopts the skill's sound rules: a **Sound design** switch adds cues timed from the same scene timings as the picture (soft pops on shape morphs, rising tonal clicks on counters, bars and steps, whooshes only for movement), and the last scene settles into a centred end card.

**Scene composer.** In the Motion graphics format each line becomes a finished illustration in the look of the template you pick (UI, Claymation, Paper cutouts, Markers and pencils, Chalkboard, Comic book, Pixel art, Retro 80s, and more): a note card with the idea, a dial (a time like "two minutes", a number, or a countdown), a check that draws on (or rising bars for growth lines), stat chips from the numbers in the line, and props for the style. Other templates keep their own decoration; the effects panel's Motion graphics row switches between None, Auto and Scene.

**Designed graphics (Claude draws each idea).** The effects panel's Motion graphics row now has **Designed**, and the Motion graphics preset uses it. When you press Direct with Claude (or render with Claude connected), Claude first splits the script into a few sets, one idea each, then draws each set as layers: its own SVG pictures, rolling counters, labels, arrows and bars. Each layer comes in on the spoken word it belongs to and then acts on later words (pulse, shake, count up, highlight, move, burst). A set stays on screen across its lines and keeps building, the camera pushes in slowly over it, and each set can flip between light and dark. Lines without a set fall back to the Scene graphics. Claude is asked never to invent facts or numbers that are not in the script. The design is saved with the script, so a second render reuses it.

**Graphics follow the words.** Long lines are split into short beats, and each beat's graphic lands on its key word instead of at the start of the line, so the motion keeps pace with the voice. Direct with Claude now also plans these beats.

**Graphics panel.** The Studio has a Graphics section of checkboxes (counting number, bar chart, trend line, numbered steps, versus cards, big callout, morphing shape, note card, check mark, stat chips, meters, quote, tag, style props). Tick any mix: each line gets one large and two small graphics chosen from the ones you ticked and from what the line says (a number, a split, a list, growth), and neighbouring scenes never repeat the same ones. The timer was removed.

**More graphics, layouts and music.** 20 graphics now (adds Donut chart, Process flow, People grid, Checklist, Star rating and Icon). Six layouts (big graphic on top, bottom, left, right, full, or wide) and seven entrances (pop, slide, drop, flip, zoom) are chosen per scene so no two neighbours match, and the whole mix reseeds when the script changes (the Shuffle button reseeds it by hand). Background music is a small synthesized band (tempo, chord loop, drums, bass, pad, plucked line, risers) in six moods that follow the template (Tech, Lo-fi, Chiptune, Synthwave, Funk, Cinematic); pick one under Music style and press Hear it to listen before rendering.

**Your own video.** The Studio's "Your video" panel takes a video of yours (MP4, MOV or WebM, up to 150 MB), plays it underneath the whole video, and lays your captions and see-through graphics over it, timed to the script. The result is as long as your video (up to 90 seconds) unless you add a voice-over. Choose how see-through the graphics are (100, 80, 60 or 40%), how much to dim the video, and whether to keep its own sound. Your uploaded video and your finished renders are stored only in this browser (IndexedDB), never uploaded; press Download on a finished video to keep a copy on your computer.

**Edit a real video from Discover.** The Discover page has an "Edit your own video" card: upload a video, a whole folder (pick one of its videos), or paste a link (a public GitHub repository or file, a Dropbox or Google Drive share link, or a direct video link). The studio writes auto captions from the video's speech in your browser (a small Whisper model; the sound is never uploaded), lays see-through graphics on it, and you can go straight to the Studio or press Direct with Claude first, no script needed. In the Studio you can place the captions at the top, middle or bottom (the graphics make room), regenerate them, and edit their words in Scripts while they stay timed to the speech. A finished video can be downloaded, scheduled to Instagram from the calendar (when Instagram is connected) or deleted. Scripts can be deleted one by one, or all generated ones at once.

**Reframe your video (like a reference edit).** In the Studio's "Your video" panel, **Reframe** chooses how your own video is shown: **Full screen**, **Card + graphics** (your video in a rounded frame low on the screen with the graphics above it and the captions in white labels on the card), or **Mixed**, which switches between card, full-screen and graphics-only scenes as the script goes on, with the picture gliding between them. Pick a square or tall card, zoom in and move the picture to keep a face in frame. Three new graphics suit this look: **3D blocks** (isometric blocks rising from a dashed floor), **Big headline** and **Post card**.

**Smooth video and no more refreshing.** Scene labels ("HOOK", "LINE 2"), the @handle and the progress bar are switches now (Scene labels and @handle, Progress bar) and start off for videos made from your own footage. Redrawing the Studio used to leave the old live previews running; they piled up, fought over your video and made it lag and go black. They are now stopped on every redraw. Your video's own sound is played from the audio clock instead of the video element, the picture keeps its last frame if the video stalls instead of going black, and it catches up by speeding up slightly rather than jumping. The site now tells the browser to check for the newest files every time (`_headers`), so a refresh is no longer needed after an update.

**More graphics, placed by context.** 28 graphics now. New: Timeline (years or steps in the line), Country flags, Money stack (with the amount said), Gauge, Word cloud, Lower third, Calendar and Reactions. Over your own video the studio picks graphics from what is said (a year, a country, a price, a rating, a name) and from how forcefully each caption line is spoken (the loudness of that stretch of audio, measured when the captions are written): strong lines get bold graphics and a gentle swell, calm lines get quieter ones. **Graphics position** (Auto, Top, Middle, Bottom), **Graphics size** and **Graphics opacity** are in the "Your video" panel; Auto keeps them clear of the captions. A video with no captions yet shows only the video (no placeholder text), and the sparkle background is off over your own video.

## Captions that follow the voice, and where they go

Auto captions now use a time for every word, not one time for a whole phrase, so a line shows when its words are said (5 words at most, cut at a pause or a full stop). Each line is then moved onto the real sound: it starts when the voice starts and ends when it stops. On a 100-second test with ten sentences, every line started within 0.1 s of the voice (before, a line could show 2 s late). The video also stays within 0.45 s of the captions' clock while playing.

**Edits follow your video's voice (2026-12-16).** Over your own video every edit now lands on the words as they are said: each caption word, the punch zoom on an emphasised word, the moment a graphic lands, and the switch between card, full screen and graphics. Studio listens to your video for every word's time and lines your script up with it, even when the script is split differently, reworded (numbers written as digits, a word changed) or has lines that were never said. Adding a video to a script that already has text listens straight away; **Time my script** in the captions box does it again after you edit the script, without changing your words. Mixed reframe picks the frame from what is said instead of at random: full screen for the hook and plain lines, the card for numbers, comparisons, lists, money, countries and ratings, graphics only for a strong line with a number, and it never changes on a very short line. Before, the words were spread over each line by their length, timing was dropped as soon as the script and the captions had a different number of lines, scene lengths came from a words-per-second guess, and Mixed chose the frame by dice. Run `node tests/speech_sync.test.js`. Checked in Node with the real drawing code on a stand-in talking video with real speech (word times made from the sound, because the Whisper model could not be downloaded in the test machine); not checked with Whisper running in a browser or in a live recording.

Over your own video you can turn captions off, choose Top / Middle / Bottom, or place them anywhere with the two sliders. The `LINE 19` label and `@handle` no longer show on your own video unless you switch them on.

## Play, scrub and listen in the Studio

Under the live preview there is a player: a scrubber, play/pause, one frame back or forward (hold the button to keep going, faster the longer you hold), and 5 seconds back or forward. Paused or scrubbing, your own video stays on the exact frame. Two switches play sound while you work: **Original audio** (your video's own sound) and **Music** (the background beat). A voice-over, if you made one, plays with them. Graphic sounds are only in the finished video.

## Create a video like a reference

Add a reference video in the AI director box. Studio measures its **editing style** on your device (nothing is uploaded): how often it cuts, how much the picture moves, where its burnt-in captions sit (top, middle or bottom), its main colours, and how its sound is edited (music or ambience under the voice, hits and pauses a minute). **Create video like reference** then sets the pace, transitions, camera, caption style and place, theme and sound cues, and, if Claude is connected, lets Claude pick icons and highlighted words for your own words. Nothing from the reference's pictures, words or audio is copied. The caption place is an estimate from bright-text edges, so check it; very busy pictures can fool it. It reads up to the first 2 minutes.

## Story brief → video plan

Scripts → **Story brief → video plan**. Enter a hook and a storyline (plus topic, audience, tone, length, call to action, and optionally source material and dialogue you want kept). Claude plans only as many scenes as the story needs and writes the exact words to be spoken in each, with times worked out from the words (about 2.6 words a second; scenes whose words cannot fit are flagged). Each scene also carries a graphic type, highlighted keywords, icon, camera, transition, sound ideas and presenter placement. You can edit any dialogue and rewrite one scene alone; the others keep your edits. **Make the script** creates the script (the dialogue becomes the lines, so the voice and captions come from the same words) with icons and highlights set, and keeps the plan under the script. Direct with Claude uses the plan.

Facts are tagged *from you*, *from your material* or *not verified*. Studio has no web search: it does not research on its own and never invents sources. Graphic, sound and presenter fields are guidance for Direct with Claude and the renderer's own automatic graphics and cues; they are not yet drawn one-to-one from the plan.

## Explainer layout (from the reference)

- **Explainer theme**: deep purple with turning light rays. With **Alternate light and dark** on, every other scene turns light.
- **Caption in a white box** (a switch): captions sit in a white box low on the screen, dark text with the highlighted words, and each scene's graphic is fitted into the space above it. **Create video like reference** switches it on when the reference has caption boxes.
- **Presenter in the corner** (Studio → AI director): one of your cartoon clips in a round frame at the right, left or centre, popping in and out per scene. With a story plan it appears only on the scenes where the plan wants a presenter and on the side it names; without a plan it is on every scene. Clips are picked by keyword or by Claude (the same way as scene clips), never the same clip twice in a row. The clip is shown as a round frame, not cut out of its background.
- Not built: the balance-scale picture, the step tracker at the bottom, the "DAY" tag and the brand badge as a reusable setting.

