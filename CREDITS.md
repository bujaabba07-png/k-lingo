# K-Lingo — Credits & Licenses

## Real store interior photographs (Wikimedia Commons)

All four venue photos are **real photographs taken inside Korean shops**. Each is used under a license that permits commercial use. Credits are also shown on screen (photo caption overlay in every store view).

| Venue | File | Author | License | Source |
|---|---|---|---|---|
| GS25 Convenience Store | `GS25 Daegok station branch 20161009 160706.jpg` (interior, the GS25 sign visible above the shelves) | LERK | **CC BY-SA 4.0** | https://commons.wikimedia.org/wiki/File:GS25_Daegok_station_branch_20161009_160706.jpg |
| Seoul Corner Cafe | `20250617 신길문화체육도서관 1층 카페 내부.jpg` (cafe interior: armchairs, shelves, coffee counter) | Striker9498 | **CC0 1.0** (public domain dedication) | https://commons.wikimedia.org/wiki/File:20250617_신길문화체육도서관_1층_카페_내부.jpg |
| Myeongdong Bunsik | `2020-03-11 12.23.44 분식집.jpg` (inside a Korean bunsik snack shop: tteokbokki and fish-cake trays) | MatthieuRicard | **CC0 1.0** | https://commons.wikimedia.org/wiki/File:2020-03-11_12.23.44_분식집.jpg |
| Seoul Hotel | `Le Meridien Seoul 2.jpg` (hotel lobby and front desk, Seoul) — cropped to a 16:9 band | Bonnielou2013 | **CC BY-SA 4.0** | https://commons.wikimedia.org/wiki/File:Le_Meridien_Seoul_2.jpg |

License texts:
- CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0/
- CC0 1.0 — https://creativecommons.org/publicdomain/zero/1.0/

**Changes made:** every photo was downloaded from Wikimedia Commons, downscaled to 1600 px wide, re-compressed as JPEG, and the hotel photo was cropped to a landscape band. The adapted files in `images/stores/` that derive from CC BY-SA 4.0 photos (gs25.jpg, hotel.jpg) remain available under CC BY-SA 4.0, with credit to their authors.

Attribution string shown in-app for each venue:
- `Real photo · LERK · CC BY-SA 4.0 · Wikimedia Commons`
- `Real photo · Striker9498 · CC0 · Wikimedia Commons`
- `Real photo · MatthieuRicard · CC0 · Wikimedia Commons`
- `Real photo · Bonnielou2013 · CC BY-SA 4.0 · Wikimedia Commons`

## 3D street — Three.js

- `vendor/three.min.js` is the **Three.js r160** UMD build (https://threejs.org), © 2010-2023 Three.js Authors, used under the **MIT License** (https://github.com/mrdoob/three.js/blob/dev/LICENSE). It is bundled locally (no CDN) so the 3D Seoul street works offline inside the PWA.
- Everything else in the 3D scene — the Myeongdong street layout, storefronts, N Seoul Tower model, trees, street lamps, terrace, characters (player + 4 NPCs), canvas-drawn Korean signs/facades/interiors and all textures — is original procedural Three.js code written for K-Lingo in `street3d.js` (no third-party models or images).

## Character avatars & app icon

- Guest avatar and the four clerk avatars (`images/avatars/*.jpg`, 512×512) are original AI-generated flat-vector character illustrations created for K-Lingo — one consistent style, no third-party assets.
- App icons (`icons/*.png`) are original artwork drawn for K-Lingo.

## Music

- `audio/arirang.mp3` — **Arirang (아리랑)**, traditional Korean folk song (Gyeonggi version, public domain melody). The recording is reused from the K-Lingo mini-app (`projects/klingo-miniapp/audio/arirang.mp3`) and is the only song in this app.

## Text content

- All dialogues, corrections, and "Street Korean" explanations were written for K-Lingo in natural English with Korean learning lines, romanization and English meanings.
