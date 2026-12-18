# K-Lingo — Real Korean in Myeongdong (standalone PWA · 3D Seoul street)

An English-first, installable **Progressive Web App** for learning real-life Korean. Independent from the in-app mini-app (`projects/klingo-miniapp/`): anyone can open it in a normal browser, add it to a phone's home screen and use it offline.

## What's inside

1. **3D Seoul street (Myeongdong, Three.js)** — a cosy, warm low-poly dusk street rendered with a **locally bundled Three.js** (`vendor/three.min.js`, no CDN):
   - Cute rounded low-poly **player character** with walking leg/arm swing + bounce; **4 street NPCs** (대학생 지민, 직장인 민수, 산책 나온 어르신, 길 묻는 미나) with idle/walk motion and floating name labels.
   - **N Seoul Tower** in the distance, glowing Korean neon signs (`GS25`, `카페`, `분식`, `호텔`, `명동길`, `약국`, `치킨`, `PC방`…), lit windows, crosswalks, warm streetlamps with light pools, layered rounded trees (green + cherry blossom), benches, string lights, a café terrace (tables, chairs, umbrella), a bunsik cart with steam, a convenience-store glass facade with shelves, a hotel carpet/canopy, a cat and drifting light motes. Soft warm lighting: hemisphere + sun with PCF shadows + fog.
   - **Controls (mobile-first + desktop)**: tap/click the street to walk there (with a pulsing target ring + ripple), on-screen **D-pad**, **WASD / arrow keys**, **drag to orbit** the camera, pinch / wheel zoom, and a reset-camera button. `Enter`/`E` also enters when a pill is showing. `devicePixelRatio` is capped at 2 and MSAA is turned off on high-DPR screens for a smooth 60 fps target on phones.
   - **4 enterable storefronts** — walk to a door (a **"🚪 들어가기 (Enter)"** pill appears) or tap the store / its floating label to open the real store interior photo + avatar conversation. Closing returns you to the exact spot on the street.
   - Lightweight **2D fallback** (old pin map + notice) only if WebGL is unavailable or `?no3d=1` — the rest of the app keeps working.
2. **Street NPC encounters (사람 만나서 인사·실전 대화)** — walking near an NPC pops a **"👋 인사하기 (Say Hi)"** pill. It opens a quick Korean street chat: `안녕하세요!`, `날씨 진짜 좋네요!`, `혹시 이 근처 맛집 아세요?`, `오늘 하루도 파이팅!` — with Korean TTS (`speechSynthesis`), English/romaji translation toggle, choice chips **plus free typing** in Korean/romaji/English, gentle corrections saved to Review, and **XP** (+5 per reply, +15 bonus for finishing a greeting; greeted NPCs get a ✓ label). After the scene ends you can keep chatting freely.
3. **Four real venues** (real interior photos + clerk avatars):
   - **GS25 Convenience Store** (지훈 Jihoon) — banana milk + ice cup, pay by card
   - **Seoul Corner Cafe** (수진 Sujin) — iced americano, size, shot, to-go, Wi-Fi
   - **Myeongdong Bunsik** (영자 Yeongja) — tteokbokki for two, spice level, sundae, price, card/cash
   - **Seoul Hotel** (민호 Minho) — check-in, breakfast time, late checkout
4. **Free-flowing situational conversation (any Korean / romaji / English, not just chips)**
   - **Live AI (optional key)**: in ⚙ Settings pick OpenAI, Google Gemini or a custom proxy. Every store has a full situational system prompt (clerk persona, shop facts, mission stages, free-chat rules, correction rules, suggested replies) and each street NPC has its own persona prompt — so the AI replies in character to *anything* the learner types, returns `reply_ko` + romanization + English, a gentle `correction`, `next_stage`, `suggestions` and `done`. If a live call fails, the offline engine answers.
   - **Offline engine (zero config, default)**: scripted mission options **plus** a large free-talk layer (`FREE_TALK` / `CHAT_COMMON` / `STREET_NPC` topics) per industry — prices, recommendations, hot/iced, sizes, shots/syrups, payment, bags, microwave, receipts, Wi-Fi, toilet, hours, water/refill, luggage, breakfast, checkout, directions, weather, greetings, small talk and more — matched by scoring keywords, with varied contextual fallbacks (never a dead-end canned line), spelling/spacing/politeness corrections on free text, and **"💬 Keep chatting"** to continue freely after a mission ends.
5. **Corrections & Review** — inline "Better way to say it" cards, auto-saved frequent mistakes (×N), Street Korean saved phrases, cleared places, street XP + people greeted.
6. **Street Korean (Not in Textbooks)** — 24 expressions in three categories (Cafe & Food, Daily Survival, Trendy Slang) with literal vs. real meaning, example, caution, listen, save, and a quiz.
7. **Sing: Arirang** — `audio/arirang.mp3` with play/pause, −5 s, loop-current-line, tap-a-lyric-to-seek, live lyric highlighting and translation.

## Run locally

```bash
cd projects/klingo-app
python3 -m http.server 8080
# open http://localhost:8080
```

No build step, no external CDN, no internet required after the first load (the service worker precaches the whole app, including `vendor/three.min.js` and `street3d.js` — 23 entries, cache `klingo-app-v2-3d`).

## Install as an app (PWA)

- **Android / Chrome / Edge (desktop):** open the site → menu → **Install app / Add to Home screen**.
- **iPhone Safari:** Share → **Add to Home Screen**.
- Service workers and installation need **HTTPS** (or `localhost`). Any static host works (GitHub Pages, Netlify, Cloudflare Pages, nginx).

Files: `manifest.json` (standalone, theme `#0b1020`, icons 192 / 512 / maskable 512 + apple-touch-icon), `sw.js` (cache-first, offline fallback to `index.html`).

## Connect a real LLM (optional)

Top-right ⚙ → **Clerk brain settings**:

| Provider | What to enter |
|---|---|
| Offline engine | nothing (default) |
| OpenAI API | API key, model (default `gpt-4o-mini`) → `POST https://api.openai.com/v1/chat/completions`, JSON response |
| Google Gemini API | API key, model (default `gemini-2.0-flash`) → `POST …/v1beta/models/{model}:generateContent` |
| Custom proxy endpoint | URL that accepts `POST` with `{ system, messages, venue, stage, text, mode, npc }` (CORS enabled) and returns either the K-Lingo JSON object or an OpenAI-style `{ choices: [...] }` response |

The model is asked to return:
```json
{
  "reply_ko": "…", "reply_rom": "…", "reply_en": "…",
  "accepted": true,
  "correction": { "has": false, "natural": "", "why": "", "tag": "" },
  "hint_en": "…",
  "suggestions": ["…", "…"],
  "next_stage": "spice", "done": false
}
```
Store prompts include the venue persona + facts + stage list; NPC prompts include the NPC persona + street situation. Settings live only in this browser (`localStorage` key `klingo.ai.v1`).

## Project layout

```
index.html          app shell (mobile bottom tabs / desktop side rail, store overlay, NPC encounter sheet, review & settings sheets)
styles.css          dark "Seoul night" theme + 3D stage/HUD/labels/NPC sheet styles, 390×844 → 1280×900
data.js             VENUES (4 dialogue scripts + FREE_TALK packs), STREET_KOREAN (24), ARIRANG, FIX_RULES, STREET_NPCS (4), CHAT_COMMON
aiClient.js         OfflineEngine (scripted + free-talk, store + NPC) + AIClient (OpenAI / Gemini / proxy, store + NPC prompts)
vendor/three.min.js Three.js r160 UMD build (local, MIT) — offline-safe
street3d.js         3D Myeongdong street: scene, storefronts, NPCs, player, controls, HUD labels/pills, WebGL fallback
app.js              views & state, chat, NPC encounters + XP, correction review, Street Korean quiz, singer, review, PWA registration
manifest.json       PWA manifest
sw.js               offline-first service worker (cache klingo-app-v2-3d, 23 precached entries)
icons/              icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png
images/stores/      gs25.jpg, cafe.jpg, bunsik.jpg, hotel.jpg  (real Korean interior photos — see CREDITS.md)
images/avatars/     guest.jpg + clerk-gs25 / clerk-cafe / clerk-bunsik / clerk-hotel.jpg
audio/              arirang.mp3
CREDITS.md          photo authors, licenses, Three.js MIT notice
tests/test_e2e.py   Playwright end-to-end check (161 assertions, mobile + desktop + 2D fallback)
```

## localStorage keys

| Key | Contents |
|---|---|
| `klingo.progress.v1` | `{ cleared:{venueId:true}, learned:{id:true}, saved:{id:true}, quiz:{id:{correct,at}}, met:{npcId:true}, xp:number }` |
| `klingo.mistakes.v1` | frequent mistakes: `[{ wrong, natural, why, tag, venue, count, lastAt }]` (`venue: "street"` for NPC chats) |
| `klingo.prefs.v1` | `{ showEnglish, showSuggestions }` |
| `klingo.ai.v1` | `{ provider, apiKey, model, proxyUrl }` |

## Verification

```bash
LD_LIBRARY_PATH=/workspace/.local/chromedeps/root/usr/lib/x86_64-linux-gnu:/workspace/.local/chromedeps/root/usr/lib:/workspace/libs/root/usr/lib/x86_64-linux-gnu \
  python3 tests/test_e2e.py
```

The script starts its own static server + mock LLM proxy, drives headless Chromium at **390×844** (mobile), **1280×800** (desktop) plus a `?no3d=1` 2D-fallback context, and reports **161/161 checks with 0 console errors and 0 page errors**: WebGL 3D canvas paints a real scene (colour-count check on the screenshot), tap-to-walk target + arrival, D-pad, WASD, drag orbit + camera reset, store label enter + door pill enter + exact-spot return, 4 store conversations with free-talk side questions and corrections, "Keep chatting" free chat, street NPC greeting + free typing + correction + English toggle + XP + greeted badge, Street Korean quiz/save, Arirang play/seek/back-5/loop, Review tab, live proxy adapter for both store and NPC prompts, offline PWA reload with the local Three.js bundle, and the 2D fallback. Screenshots land in `../klingo-app-screenshots/` (local) and `../klingo-app-screenshots/live-3d/` (live GitHub Pages check).
