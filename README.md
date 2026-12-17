# K-Lingo — Real Korean in Myeongdong (standalone PWA)

An English-first, installable **Progressive Web App** for learning real-life Korean. Independent from the in-app mini-app (`projects/klingo-miniapp/`): anyone can open it in a normal browser, add it to a phone's home screen and use it offline.

## What's inside

1. **Myeongdong street map** → four real Korean venues:
   - **GS25 Convenience Store** (clerk: Jihoon 지훈) — banana milk + ice cup, pay by card
   - **Seoul Corner Cafe** (barista: Sujin 수진) — order iced americano, size, extra shot, to-go, Wi-Fi
   - **Myeongdong Bunsik** (owner: Yeongja 영자) — tteokbokki for two, spice level, sundae, price, card/cash
   - **Seoul Hotel** (front desk: Minho 민호) — check-in, breakfast time, late checkout
   Each venue shows a **real Korean interior photo** plus the **guest avatar** and the **Korean clerk avatar** over it.
2. **Real conversation + corrections** — multi-turn branching dialogue (orders, options, recommendations, payment, takeout, requests), inline **"Better way to say it"** correction cards, and a **Correction & Review** sheet at the end / mid-chat. Mistakes are auto-saved to `localStorage` and counted (×N) in the **Review** tab.
3. **Two conversation brains** (`aiClient.js`):
   - `OfflineEngine` — built-in, no key, works offline. Matches intents in Korean or romanized/English keywords and corrects spelling, spacing and politeness (30+ rules in `data.js` → `FIX_RULES`).
   - `AIClient` — live LLM adapter for **OpenAI**, **Google Gemini**, or a **custom proxy endpoint**, configured in the ⚙ Settings sheet. If a live call fails mid-chat, the offline engine answers automatically.
4. **Street Korean (Not in Textbooks)** — 24 expressions in three categories (Cafe & Food, Daily Survival, Trendy Slang). Every card has: Korean + romanization + literal vs. real meaning + example sentence (romaja + English) + caution level (polite / casual / slang / careful) + `speechSynthesis` listen + save (★) + a 4-option quiz that marks the phrase as learned.
5. **Sing: Arirang (one song)** — `audio/arirang.mp3` (reused from the mini-app) with play/pause, −5 s, loop-current-line, tap-a-lyric-to-seek, live lyric highlighting and translation.

## Run locally

```bash
cd projects/klingo-app
python3 -m http.server 8080
# open http://localhost:8080
```

No build step, no external CDN, no internet required after the first load (the service worker precaches the whole app: 21 entries).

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
| Custom proxy endpoint | URL that accepts `POST` with `{ system, messages, venue, stage, text }` (CORS enabled) and returns either the K-Lingo JSON object or an OpenAI-style `{ choices: [...] }` response |

The model is asked to return:
```json
{
  "reply_ko": "…", "reply_rom": "…", "reply_en": "…",
  "accepted": true,
  "correction": { "has": false, "natural": "", "why": "", "tag": "" },
  "next_stage": "spice", "done": false
}
```
Settings live only in this browser (`localStorage` key `klingo.ai.v1`).

## Project layout

```
index.html        app shell (mobile bottom tabs / desktop side rail, store overlay, review & settings sheets)
styles.css        dark "Seoul night" theme, responsive 390×844 → 1280×900
data.js           VENUES (4 dialogue scripts + mission steps), STREET_KOREAN (24), ARIRANG, FIX_RULES, copy
aiClient.js       OfflineEngine + AIClient (OpenAI / Gemini / proxy adapters)
app.js            views & state, chat, correction review, street Korean quiz, singer, review, PWA registration
manifest.json     PWA manifest
sw.js             offline-first service worker (cache klingo-app-v1)
icons/            icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png
images/stores/    gs25.jpg, cafe.jpg, bunsik.jpg, hotel.jpg  (real Korean interior photos — see CREDITS.md)
images/avatars/   guest.jpg + clerk-gs25 / clerk-cafe / clerk-bunsik / clerk-hotel.jpg
audio/            arirang.mp3
CREDITS.md        photo authors, licenses, attribution text
tests/test_e2e.py Playwright end-to-end check (88 assertions, mobile + desktop)
```

## localStorage keys

| Key | Contents |
|---|---|
| `klingo.progress.v1` | `{ cleared:{venueId:true}, learned:{id:true}, saved:{id:true}, quiz:{id:{correct,at}} }` |
| `klingo.mistakes.v1` | frequent mistakes: `[{ wrong, natural, why, tag, venue, count, lastAt }]` |
| `klingo.prefs.v1` | `{ showEnglish, showSuggestions }` |
| `klingo.ai.v1` | `{ provider, apiKey, model, proxyUrl }` |

## Verification

```bash
LD_LIBRARY_PATH=/workspace/.local/chromedeps/root/usr/lib/x86_64-linux-gnu:/workspace/.local/chromedeps/root/usr/lib:/workspace/libs/root/usr/lib/x86_64-linux-gnu \
  python3 tests/test_e2e.py
```

The script starts its own static server + mock LLM proxy, drives headless Chromium at **390×844** and **1280×900**, and reports 88/88 checks with **0 console errors and 0 page errors**: photos/avatars load, all 4 conversations finish, corrections persist, Street Korean quiz/save, Arirang play/seek/back-5/loop, review tab, live proxy adapter, offline reload from SW cache. Screenshots land in `../klingo-app-screenshots/` (`01-store-interior.png`, `02-street-korean.png`, `03-correction.png`).
