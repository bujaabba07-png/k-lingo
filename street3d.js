/* ============================================================
   K-Lingo · street3d.js
   ------------------------------------------------------------
   The 3D Myeongdong street (Three.js, local bundle).
   - Cute rounded low-poly player + 4 street NPCs
   - 4 enterable storefronts (GS25, cafe, bunsik, hotel)
   - N Seoul Tower, glowing Korean signs, lamps, trees, terrace
   - Tap-to-walk + target ring, D-pad, WASD/arrows, drag orbit,
     pinch / wheel zoom, reset camera
   - HTML overlay: floating labels, "들어가기 (Enter)" and
     "👋 인사하기 (Say Hi)" pills, XP badge
   Exposes window.Seoul3D.
   ============================================================ */

(function (global) {
  'use strict';

  var THREE = global.THREE;

  /* ---------------- world layout constants ---------------- */

  var STREET = { halfW: 4.15, zMin: -23.6, zMax: 17.4 };
  var CROSS = { halfZ: 2.2, xMin: -10.4, xMax: 10.4 };
  var WALL_X = 5.15;       // front plane of buildings
  var BUILDING_DEPTH = 4.6;
  var DOOR_X = 4.32;       // where the player stands in front of a door
  var STORE_RADIUS = 2.85;
  var NPC_RADIUS = 2.4;

  var STORES = [
    { id: 'gs25', side: -1, z: 10.0, span: 4.6, bZ: 11.0, bSpan: 6.6, ko: 'GS25 편의점', sign: 'GS25', sub: '편의점 · 24H', accent: '#34d399', accentHex: 0x34d399, base: '#1b5e52', style: 'gs25', h: 7.6 },
    { id: 'cafe', side: 1, z: 10.2, span: 4.2, bZ: 11.0, bSpan: 6.0, ko: '서울 카페', sign: '카페', sub: 'CAFE · COFFEE', accent: '#fb923c', accentHex: 0xfb923c, base: '#6b4226', style: 'cafe', h: 8.2 },
    { id: 'bunsik', side: -1, z: -8.6, span: 4.6, bZ: -9.0, bSpan: 6.6, ko: '명동 분식', sign: '분식', sub: '김밥 · 떡볶이', accent: '#f87171', accentHex: 0xf87171, base: '#7d2b2b', style: 'bunsik', h: 6.4 },
    { id: 'hotel', side: 1, z: -13.0, span: 5.0, bZ: -13.5, bSpan: 7.0, ko: '명동 호텔', sign: '호텔', sub: 'HOTEL · 명동', accent: '#a78bfa', accentHex: 0xa78bfa, base: '#38326e', style: 'hotel', h: 12.5 }
  ];

  // Generic buildings flanking the street: [side, zCenter, span, height, baseColor, accentHex, signText, subText, verticalText]
  var GENERIC_BUILDINGS = [
    [-1, 16.4, 4.2, 10.4, '#2b3554', 0xff9e70, '치킨', 'CHICKEN & BEER', '노래방'],
    [-1, 5.2, 5.0, 9.0, '#3a2f52', 0x38bdf8, '약국', 'PHARMACY', '환전'],
    [-1, -15.25, 5.9, 12.0, '#26344a', 0xfbbf24, '화장품', 'COSMETICS', '김밥천국'],
    [-1, -21.1, 5.8, 8.6, '#33294b', 0xf472b6, '디저트', 'DESSERT CAFE', '찻집'],
    [1, 16.25, 4.5, 11.0, '#2f2b4f', 0xa78bfa, 'PC방', '24H GAME', '코인노래방'],
    [1, 5.35, 5.3, 8.8, '#243b55', 0x34d399, '김밥', 'KIMBAP & RAMEN', '명동길'],
    [1, -6.35, 7.3, 10.4, '#3b2c3f', 0xfb7185, '환전', 'MONEY EXCHANGE', '명동길'],
    [1, -20.5, 7.0, 9.2, '#28324f', 0x38bdf8, '찻집', 'TRADITIONAL TEA', '호텔']
  ];

  var TREES = [
    { x: -4.8, z: 16.8, pink: false },
    { x: 4.8, z: 16.9, pink: true },
    { x: -4.8, z: 4.0, pink: false },
    { x: 4.8, z: 4.1, pink: false },
    { x: -4.8, z: -15.7, pink: true },
    { x: 4.8, z: -5.8, pink: false },
    { x: 4.8, z: -21.6, pink: false },
    { x: -4.8, z: -21.6, pink: false }
  ];

  var LAMPS = [
    { x: -4.55, z: 15.8, light: true },
    { x: 4.55, z: 3.0, light: true },
    { x: -4.55, z: -7.6, light: true },
    { x: 4.55, z: -18.2, light: true }
  ];

  var S = {
    mounted: false,
    ok: false,
    container: null,
    opts: null,
    renderer: null,
    scene: null,
    camera: null,
    wrap: null,
    canvas: null,
    labelsEl: null,
    active: true,
    inputEnabled: true,
    raf: 0,
    lastT: 0,
    clock: 0,
    // player
    pos: { x: 0.5, z: 13.4 },
    facing: Math.PI,
    velocity: { x: 0, z: 0 },
    target: null,
    moveDir: { x: 0, z: 0 },
    // camera
    cam: { az: 0, el: 0.43, dist: 8.4, tx: 0.5, tz: 13.4 },
    // world
    player: null,
    npcs: [],
    storeObjs: [],
    labels: [],
    pickRoots: [],
    colliders: [],
    ambient: [],
    ripples: [],
    ringMesh: null,
    beaconMats: {},
    keys: {},
    dpad: {},
    pointers: new Map(),
    drag: { down: false, moved: false, x: 0, y: 0, id: null, startT: 0, pinch: 0 },
    near: { store: null, npc: null },
    cleared: {},
    met: {},
    xp: 0,
    storeDefs: [],
    npcDefs: [],
    bounds: { w: 1, h: 1 },
    resizeObs: null,
    // textures cache
    tex: {}
  };

  /* ---------------- tiny utilities ---------------- */

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function dist2(ax, az, bx, bz) { var dx = ax - bx, dz = az - bz; return dx * dx + dz * dz; }
  function lerpAngle(a, b, t) {
    var d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  }
  function makeRng(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function $(sel, root) { return (root || S.container || document).querySelector(sel); }

  function isWebGLAvailable() {
    if (!THREE) return false;
    try {
      var c = document.createElement('canvas');
      var gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
      return !!gl;
    } catch (e) { return false; }
  }

  /* ---------------- canvas texture helpers ---------------- */

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function texFromCanvas(canvas, opts) {
    opts = opts || {};
    var t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (opts.repeat) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(opts.repeat[0], opts.repeat[1]);
    }
    return t;
  }
  var FONT_KO = '"Noto Sans KR","Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';

  function fitFont(ctx, text, maxW, startPx, weight, family) {
    var px = startPx;
    do {
      ctx.font = (weight || 900) + ' ' + px + 'px ' + (family || FONT_KO);
      if (ctx.measureText(text).width <= maxW) break;
      px -= 4;
    } while (px > 16);
    return px;
  }

  // Glowing shop / street sign texture
  function makeSignTexture(main, sub, bg, accent, opts) {
    opts = opts || {};
    var vertical = !!opts.vertical;
    var W = vertical ? 192 : 512, H = vertical ? 512 : 192;
    var c = makeCanvas(W, H), ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, opts.bgTop || '#10162e');
    g.addColorStop(1, bg || '#0b1022');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // border
    ctx.strokeStyle = accent; ctx.lineWidth = 8; ctx.globalAlpha = 0.9;
    roundRect(ctx, 8, 8, W - 16, H - 16, vertical ? 26 : 30); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = accent; ctx.shadowBlur = 26;
    if (vertical) {
      ctx.fillStyle = '#ffffff';
      var chars = main.split('');
      var px = Math.min(120, Math.floor((H - 70) / chars.length * 0.86));
      ctx.font = '900 ' + px + 'px ' + FONT_KO;
      var step = (H - 54) / chars.length;
      chars.forEach(function (ch, i) {
        ctx.fillStyle = i % 2 === 0 ? '#ffffff' : accent;
        ctx.fillText(ch, W / 2, 34 + step * (i + 0.5));
      });
    } else {
      var size = fitFont(ctx, main, W - 72, opts.size || 112, 900);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(main, W / 2, sub ? H * 0.42 : H * 0.52);
      if (sub) {
        ctx.shadowBlur = 12;
        ctx.font = '700 30px ' + FONT_KO;
        ctx.fillStyle = accent;
        ctx.fillText(sub, W / 2, H * 0.78);
      }
    }
    return texFromCanvas(c);
  }

  // Building facade: soft base colour + rows of glowing windows
  function makeFacadeTexture(base, accentHex, seed, storeStyle) {
    var W = 256, H = 512;
    var c = makeCanvas(W, H), ctx = c.getContext('2d');
    var rnd = makeRng(seed);
    var accent = '#' + ('000000' + accentHex.toString(16)).slice(-6);
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, shade(base, -0.18));
    g.addColorStop(0.55, base);
    g.addColorStop(1, shade(base, 0.12));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // horizontal floor slabs
    var floors = 5;
    var fh = H / floors;
    for (var f = 0; f < floors; f++) {
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(0, f * fh, W, 5);
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(0, f * fh + 5, W, 3);
    }
    // windows (start from floor 1 so the storefront owns the ground floor)
    var cols = 3;
    var cw = W / cols;
    var litColors = ['#ffd88a', '#ffe9b5', '#ffcf7a', '#9fe4ff', '#ffb3d1', '#fff3d1'];
    for (var fl = 1; fl < floors; fl++) {
      for (var col = 0; col < cols; col++) {
        var wx = col * cw + cw * 0.2;
        var wy = fl * fh + fh * 0.2;
        var ww = cw * 0.6, wh = fh * 0.56;
        var lit = rnd() < 0.62;
        // frame
        ctx.fillStyle = 'rgba(8,12,26,0.9)';
        roundRect(ctx, wx - 4, wy - 4, ww + 8, wh + 8, 8); ctx.fill();
        if (lit) {
          var colr = litColors[Math.floor(rnd() * litColors.length)];
          var wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
          wg.addColorStop(0, colr);
          wg.addColorStop(1, shade(colr, -0.25));
          ctx.fillStyle = wg;
          ctx.shadowColor = colr; ctx.shadowBlur = 14;
          roundRect(ctx, wx, wy, ww, wh, 5); ctx.fill();
          ctx.shadowBlur = 0;
          // mullions
          ctx.fillStyle = 'rgba(10,14,30,0.55)';
          ctx.fillRect(wx + ww / 2 - 1.5, wy, 3, wh);
          ctx.fillRect(wx, wy + wh * 0.55 - 1.5, ww, 3);
        } else {
          ctx.fillStyle = '#121a33';
          roundRect(ctx, wx, wy, ww, wh, 5); ctx.fill();
          ctx.fillStyle = 'rgba(120,160,255,0.12)';
          roundRect(ctx, wx + 3, wy + 3, ww * 0.45, wh * 0.5, 4); ctx.fill();
        }
        // little AC unit on some windows
        if (rnd() < 0.16) {
          ctx.fillStyle = '#b8c0d8';
          ctx.fillRect(wx + ww - 14, wy + wh + 6, 22, 12);
          ctx.fillStyle = '#7a839e';
          ctx.fillRect(wx + ww - 12, wy + wh + 8, 18, 2);
        }
      }
    }
    // vertical accent strip
    ctx.fillStyle = accent; ctx.globalAlpha = 0.55;
    ctx.fillRect(W - 12, 0, 5, H);
    ctx.globalAlpha = 1;
    // fine speckle for texture richness
    for (var i = 0; i < 260; i++) {
      ctx.fillStyle = 'rgba(255,255,255,' + (rnd() * 0.045) + ')';
      ctx.fillRect(rnd() * W, rnd() * H, 2, 2);
    }
    return texFromCanvas(c);
  }

  function shade(hex, amt) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map(function (x) { return x + x; }).join('');
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    if (amt >= 0) { r = Math.round(lerp(r, 255, amt)); g = Math.round(lerp(g, 255, amt)); b = Math.round(lerp(b, 255, amt)); }
    else { r = Math.round(r * (1 + amt)); g = Math.round(g * (1 + amt)); b = Math.round(b * (1 + amt)); }
    return '#' + [r, g, b].map(function (v) { return ('0' + clamp(v, 0, 255).toString(16)).slice(-2); }).join('');
  }

  // Warm glowing shop interior seen through the glass
  function makeInteriorTexture(style) {
    var W = 512, H = 256;
    var c = makeCanvas(W, H), ctx = c.getContext('2d');
    var pal = {
      gs25: ['#eafaff', '#bfeaff', '#67d3b4', '#2d8f7a'],
      cafe: ['#ffe7c2', '#f2b56b', '#9c5a2a', '#ffd98a'],
      bunsik: ['#fff0d2', '#ffc078', '#d94a3a', '#ffe08a'],
      hotel: ['#efe6ff', '#cdb8ff', '#d9b06a', '#fff1c9']
    }[style] || ['#ffe7c2', '#f2b56b', '#9c5a2a', '#ffd98a'];
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var rnd = makeRng(style.length * 977 + 13);

    if (style === 'gs25') {
      // fridges + shelves
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(0, 0, 150, H);
      for (var r = 0; r < 5; r++) {
        ctx.fillStyle = 'rgba(80,160,200,0.25)';
        ctx.fillRect(8, 14 + r * 46, 134, 36);
        for (var k = 0; k < 6; k++) {
          ctx.fillStyle = ['#ffd94a', '#ff8a65', '#4fc3f7', '#81c784', '#f06292', '#fff176'][Math.floor(rnd() * 6)];
          ctx.fillRect(14 + k * 21, 22 + r * 46, 15, 22);
        }
      }
      for (var s = 0; s < 3; s++) {
        ctx.fillStyle = '#e9eef7';
        ctx.fillRect(180 + s * 110, 70 + s * 8, 90, 150);
        ctx.fillStyle = '#cbd5ea';
        for (var row = 0; row < 4; row++) ctx.fillRect(184 + s * 110, 96 + row * 32 + s * 8, 82, 6);
        for (var it = 0; it < 12; it++) {
          ctx.fillStyle = ['#ff7043', '#42a5f5', '#ffca28', '#66bb6a', '#ab47bc'][Math.floor(rnd() * 5)];
          ctx.fillRect(188 + s * 110 + (it % 5) * 15, 76 + row * 0 + Math.floor(it / 5) * 32 + s * 8, 10, 16);
        }
      }
      // ceiling lights
      for (var l = 0; l < 4; l++) {
        ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#bfefff'; ctx.shadowBlur = 18;
        roundRect(ctx, 30 + l * 120, 6, 70, 10, 5); ctx.fill();
      }
      ctx.shadowBlur = 0;
    } else if (style === 'cafe') {
      // counter, shelves, pendant lamps
      ctx.fillStyle = '#7a4526'; roundRect(ctx, 40, 160, 300, 96, 10); ctx.fill();
      ctx.fillStyle = '#a8673a'; ctx.fillRect(40, 160, 300, 14);
      ctx.fillStyle = '#3c2314'; ctx.fillRect(60, 120, 120, 44);
      ctx.fillStyle = '#ffe6b0'; ctx.font = '700 20px ' + FONT_KO; ctx.textAlign = 'center';
      ctx.fillText('COFFEE', 120, 148);
      ctx.fillStyle = '#5a331d'; ctx.fillRect(350, 50, 130, 200);
      for (var sh = 0; sh < 3; sh++) { ctx.fillStyle = '#8a5430'; ctx.fillRect(356, 86 + sh * 50, 118, 6); }
      for (var cup = 0; cup < 12; cup++) { ctx.fillStyle = ['#fff3e0', '#ffcc80', '#e57373'][cup % 3]; ctx.fillRect(364 + (cup % 6) * 18, 62 + Math.floor(cup / 6) * 50 + 6, 12, 18); }
      for (var pl = 0; pl < 3; pl++) {
        ctx.fillStyle = '#392012'; ctx.fillRect(100 + pl * 130, 0, 4, 46);
        ctx.fillStyle = '#ffe08a'; ctx.shadowColor = '#ffd36e'; ctx.shadowBlur = 26;
        ctx.beginPath(); ctx.arc(102 + pl * 130, 54, 16, 0, Math.PI * 2); ctx.fill();
      }
      ctx.shadowBlur = 0;
    } else if (style === 'bunsik') {
      ctx.fillStyle = '#c6452f'; roundRect(ctx, 30, 170, 320, 86, 12); ctx.fill();
      ctx.fillStyle = '#f28c52'; ctx.fillRect(30, 170, 320, 12);
      for (var pot = 0; pot < 3; pot++) {
        ctx.fillStyle = '#8f919e'; roundRect(ctx, 60 + pot * 95, 132, 74, 40, 8); ctx.fill();
        ctx.fillStyle = '#e84a2a'; roundRect(ctx, 66 + pot * 95, 138, 62, 12, 6); ctx.fill();
      }
      ctx.fillStyle = '#3a1f18'; ctx.fillRect(360, 40, 120, 150);
      ctx.fillStyle = '#ffe9c0'; ctx.font = '700 22px ' + FONT_KO; ctx.textAlign = 'center';
      ctx.fillText('떡볶이', 420, 84); ctx.fillText('김밥', 420, 122); ctx.fillText('순대', 420, 160);
      for (var bl = 0; bl < 3; bl++) {
        ctx.fillStyle = '#ffd56b'; ctx.shadowColor = '#ffc94a'; ctx.shadowBlur = 20;
        ctx.beginPath(); ctx.arc(90 + bl * 110, 34, 14, 0, Math.PI * 2); ctx.fill();
      }
      ctx.shadowBlur = 0;
    } else {
      // hotel lobby: chandelier + desk + columns
      ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fillRect(0, 0, 60, H); ctx.fillRect(452, 0, 60, H);
      ctx.fillStyle = '#b69255'; roundRect(ctx, 120, 180, 270, 76, 8); ctx.fill();
      ctx.fillStyle = '#e7c886'; ctx.fillRect(120, 180, 270, 10);
      ctx.fillStyle = '#fff2c4'; ctx.shadowColor = '#ffe49a'; ctx.shadowBlur = 34;
      ctx.beginPath(); ctx.arc(256, 58, 30, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      for (var ch = 0; ch < 7; ch++) {
        ctx.fillStyle = '#fff6d8';
        ctx.beginPath(); ctx.arc(180 + ch * 25, 84 + Math.abs(3 - ch) * 5, 6, 0, Math.PI * 2); ctx.fill();
      }
    }
    // soft vignette + glass sheen
    var vg = ctx.createLinearGradient(0, 0, 0, H);
    vg.addColorStop(0, 'rgba(255,255,255,0.28)'); vg.addColorStop(0.35, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    return texFromCanvas(c);
  }

  function makeStripeTexture(c1, c2, stripes, horizontal) {
    var c = makeCanvas(128, 128), ctx = c.getContext('2d');
    ctx.fillStyle = c1; ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = c2;
    var n = stripes || 6, step = 128 / n;
    for (var i = 0; i < n; i += 2) {
      if (horizontal) ctx.fillRect(0, i * step, 128, step);
      else ctx.fillRect(i * step, 0, step, 128);
    }
    return texFromCanvas(c, { repeat: [1, 1] });
  }

  function makeGlowTexture() {
    if (S.tex.glow) return S.tex.glow;
    var c = makeCanvas(128, 128), ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    S.tex.glow = texFromCanvas(c);
    return S.tex.glow;
  }

  function makeShadowBlobTexture() {
    if (S.tex.blob) return S.tex.blob;
    var c = makeCanvas(128, 128), ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 6, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,0.55)');
    g.addColorStop(0.6, 'rgba(0,0,0,0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    S.tex.blob = texFromCanvas(c);
    return S.tex.blob;
  }

  function makePaverTexture() {
    if (S.tex.paver) return S.tex.paver;
    var c = makeCanvas(256, 256), ctx = c.getContext('2d');
    var rnd = makeRng(7941);
    ctx.fillStyle = '#2a294a'; ctx.fillRect(0, 0, 256, 256);
    var rows = 8, rh = 256 / rows;
    for (var r = 0; r < rows; r++) {
      var off = (r % 2) * 32;
      for (var x = -32; x < 256; x += 64) {
        var v = rnd();
        ctx.fillStyle = v < 0.33 ? '#33325a' : (v < 0.66 ? '#3b3762' : '#443c68');
        roundRect(ctx, x + off + 2, r * rh + 2, 60, rh - 4, 4); ctx.fill();
      }
    }
    // subtle warm reflection speckles
    for (var i = 0; i < 90; i++) {
      ctx.fillStyle = 'rgba(255,190,130,' + (rnd() * 0.05) + ')';
      ctx.beginPath(); ctx.arc(rnd() * 256, rnd() * 256, rnd() * 8 + 2, 0, Math.PI * 2); ctx.fill();
    }
    S.tex.paver = texFromCanvas(c, { repeat: [3, 12] });
    return S.tex.paver;
  }

  /* ---------------- geometry helpers ---------------- */

  var GEO = {};
  function sphGeo() { return GEO.sph || (GEO.sph = new THREE.SphereGeometry(1, 18, 14)); }
  function sphLowGeo() { return GEO.sphLow || (GEO.sphLow = new THREE.SphereGeometry(1, 10, 8)); }
  function cylGeo() { return GEO.cyl || (GEO.cyl = new THREE.CylinderGeometry(1, 1, 1, 12)); }
  function cyl6Geo() { return GEO.cyl6 || (GEO.cyl6 = new THREE.CylinderGeometry(1, 1, 1, 8)); }
  function coneGeo() { return GEO.cone || (GEO.cone = new THREE.ConeGeometry(1, 1, 12)); }
  function boxGeo() { return GEO.box || (GEO.box = new THREE.BoxGeometry(1, 1, 1)); }
  function capsuleGeo(r, len) {
    var key = 'cap_' + r.toFixed(3) + '_' + len.toFixed(3);
    if (!GEO[key]) GEO[key] = new THREE.CapsuleGeometry(r, len, 5, 12);
    return GEO[key];
  }

  function mat(color, opts) {
    opts = opts || {};
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: opts.roughness == null ? 0.82 : opts.roughness,
      metalness: opts.metalness == null ? 0.02 : opts.metalness,
      flatShading: !!opts.flat,
      emissive: opts.emissive == null ? 0x000000 : opts.emissive,
      emissiveIntensity: opts.emissiveIntensity == null ? 1 : opts.emissiveIntensity,
      transparent: !!opts.transparent,
      opacity: opts.opacity == null ? 1 : opts.opacity,
      map: opts.map || null,
      side: opts.side || THREE.FrontSide
    });
  }
  function basicMat(color, opts) {
    opts = opts || {};
    return new THREE.MeshBasicMaterial({
      color: color,
      map: opts.map || null,
      transparent: !!opts.transparent,
      opacity: opts.opacity == null ? 1 : opts.opacity,
      blending: opts.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      depthWrite: opts.depthWrite == null ? true : opts.depthWrite,
      side: opts.side || THREE.FrontSide,
      toneMapped: opts.toneMapped == null ? true : opts.toneMapped
    });
  }
  function mesh(geo, material, x, y, z) {
    var m = new THREE.Mesh(geo, material);
    if (x !== undefined) m.position.set(x, y, z);
    return m;
  }
  function shadowed(m, cast, receive) {
    m.castShadow = cast !== false;
    m.receiveShadow = receive !== false;
    return m;
  }
  function glowSprite(color, size, opacity) {
    var sm = new THREE.SpriteMaterial({
      map: makeGlowTexture(), color: color, transparent: true, opacity: opacity == null ? 0.75 : opacity,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
    });
    var sp = new THREE.Sprite(sm);
    sp.scale.set(size, size, 1);
    return sp;
  }

  /* ============================================================
     SCENE CONSTRUCTION
     ============================================================ */

  function buildSky(scene) {
    // gradient dome
    var c = makeCanvas(32, 512), ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, '#070a1e');
    g.addColorStop(0.35, '#131a48');
    g.addColorStop(0.55, '#33306e');
    g.addColorStop(0.68, '#7a4a86');
    g.addColorStop(0.76, '#ff9a78');
    g.addColorStop(0.82, '#3a2c5e');
    g.addColorStop(1.0, '#12142c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 512);
    var tex = texFromCanvas(c);
    var dome = new THREE.Mesh(new THREE.SphereGeometry(170, 24, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }));
    dome.renderOrder = -10;
    scene.add(dome);

    // stars
    var rnd = makeRng(4242);
    var starGeo = new THREE.BufferGeometry();
    var N = 260, arr = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) {
      var theta = rnd() * Math.PI * 2;
      var phi = rnd() * Math.PI * 0.42;      // upper sky
      var r = 150;
      arr[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
      arr[i * 3 + 1] = Math.sin(phi) * r + 12;
      arr[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    var stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xdfe7ff, size: 1.1, sizeAttenuation: true, transparent: true, opacity: 0.85, fog: false, depthWrite: false }));
    scene.add(stars);
    S.ambient.push({ type: 'twinkle', obj: stars });

    // moon + glow
    var moon = new THREE.Mesh(new THREE.SphereGeometry(5.2, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfff3d6, fog: false }));
    moon.position.set(-42, 46, -118);
    scene.add(moon);
    var moonGlow = glowSprite(0xffe9c0, 34, 0.55);
    moonGlow.position.copy(moon.position);
    scene.add(moonGlow);
  }

  function buildGround(scene) {
    // distant dark earth
    var earth = mesh(new THREE.PlaneGeometry(300, 300), mat('#12172f', { roughness: 1 }));
    earth.rotation.x = -Math.PI / 2;
    earth.position.y = -0.05;
    earth.receiveShadow = true;
    scene.add(earth);

    // main pedestrian street
    var paver = makePaverTexture();
    var mainMat = mat('#ffffff', { map: paver, roughness: 0.9 });
    var street = mesh(new THREE.PlaneGeometry(10.4, 46), mainMat);
    street.rotation.x = -Math.PI / 2;
    street.position.set(0, 0, -3.0);
    street.receiveShadow = true;
    scene.add(street);

    // cross street
    var crossMat = mat('#aeb5d8', { map: paver, roughness: 0.9 });
    var cross = mesh(new THREE.PlaneGeometry(32, 5.2), crossMat);
    cross.rotation.x = -Math.PI / 2;
    cross.position.set(0, 0.002, 0);
    cross.receiveShadow = true;
    scene.add(cross);

    // curbs along the sidewalk (broken at the cross street)
    var curbMat = mat('#4b5382', { roughness: 0.8 });
    [[10.6, 15.8], [-13.35, 21.3]].forEach(function (pair) {
      var zc = pair[0], len = pair[1];
      [-4.62, 4.62].forEach(function (x) {
        var curb = mesh(boxGeo(), curbMat, x, 0.045, zc);
        curb.scale.set(0.22, 0.09, len);
        curb.receiveShadow = true; curb.castShadow = true;
        scene.add(curb);
      });
    });

    // crosswalk stripes — two InstancedMeshes instead of 24 draw calls
    var paint = basicMat('#f2eee2');
    paint.transparent = true; paint.opacity = 0.86;
    var dummy = new THREE.Object3D();
    var mainStripes = [];
    [4.35, -4.35].forEach(function (z) { for (var i = -3; i <= 3; i++) mainStripes.push({ x: i * 1.05, z: z, rx: 0.46, rz: 1.85 }); });
    var instMain = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), paint, mainStripes.length);
    mainStripes.forEach(function (p, i) {
      dummy.position.set(p.x, 0.012, p.z); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.scale.set(p.rx, p.rz, 1); dummy.updateMatrix();
      instMain.setMatrixAt(i, dummy.matrix);
    });
    scene.add(instMain);
    var crossStripes = [];
    [-6.0, 6.0].forEach(function (x) { for (var j = -2; j <= 2; j++) crossStripes.push({ x: x, z: j * 0.95 }); });
    var instCross = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7, 0.4), paint, crossStripes.length);
    crossStripes.forEach(function (p, i) {
      dummy.position.set(p.x, 0.012, p.z); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      instCross.setMatrixAt(i, dummy.matrix);
    });
    scene.add(instCross);
    // centre manhole / drain details
    var drainMat = mat('#1a2038', { metalness: 0.4, roughness: 0.5 });
    [[0, 9.5], [0.4, -8.0], [-0.5, -17.5]].forEach(function (p) {
      var d = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.02, 18), drainMat, p[0], 0.008, p[1]);
      scene.add(d);
    });
  }

  function addBuilding(scene, def) {
    // def: { side, z, span, h, base, accentHex, seed, texture, roofSign }
    var side = def.side, h = def.h, span = def.span, z = def.z;
    var wallColor = new THREE.Color(def.base);
    var facadeTex = def.facadeTex || makeFacadeTexture(def.base, def.accentHex, def.seed || 1);

    var plainMat = mat(def.base, { roughness: 0.88 });
    var facadeMat = mat('#ffffff', { map: facadeTex, roughness: 0.86 });
    var facadeMat2 = mat('#ffffff', { map: facadeTex, roughness: 0.86 });
    var roofMat = mat(shade(def.base, -0.35), { roughness: 0.95 });

    var geo = new THREE.BoxGeometry(BUILDING_DEPTH, h, span);
    // face order: +x, -x, +y, -y, +z, -z
    var mats;
    var cornerFacade = Math.abs(z) < 9;
    var plusZ = cornerFacade && z < 0 ? facadeMat2 : plainMat;   // faces the cross street on the south side
    var minusZ = cornerFacade && z > 0 ? facadeMat2 : plainMat;  // faces the cross street on the north side
    if (side === 1) {
      // right side building: street face is -x (index 1)
      mats = [plainMat, facadeMat, roofMat, roofMat, plusZ, minusZ];
    } else {
      // left side building: street face is +x (index 0)
      mats = [facadeMat, plainMat, roofMat, roofMat, plusZ, minusZ];
    }
    var b = new THREE.Mesh(geo, mats);
    b.position.set(side * (WALL_X + BUILDING_DEPTH / 2), h / 2, z);
    b.castShadow = true; b.receiveShadow = true;
    scene.add(b);

    S.colliders.push({ minX: side * WALL_X - (side < 0 ? BUILDING_DEPTH : 0), maxX: side * WALL_X + (side < 0 ? 0 : BUILDING_DEPTH), minZ: z - span / 2, maxZ: z + span / 2 });

    // roof parapet
    var trim = mesh(boxGeo(), roofMat, b.position.x, h + 0.16, z);
    trim.scale.set(BUILDING_DEPTH + 0.25, 0.34, span + 0.25);
    trim.castShadow = true;
    scene.add(trim);

    // rooftop clutter: water tank / AC boxes / antenna
    var rnd = makeRng(Math.round((z + 60) * 131 + side * 17));
    var tank = mesh(cylGeo(), mat('#8b93b8', { roughness: 0.6, metalness: 0.2 }), b.position.x + (side * (rnd() * 1.8 - 0.4)), h + 1.0, z + (rnd() * span * 0.5 - span * 0.25));
    tank.scale.set(0.75, 1.5, 0.75); tank.castShadow = true; scene.add(tank);
    var ac = mesh(boxGeo(), mat('#7f8ab0'), b.position.x - side * 0.8, h + 0.65, z + (rnd() * span * 0.5 - span * 0.25));
    ac.scale.set(1.2, 0.7, 1.0); ac.castShadow = true; scene.add(ac);
    if (rnd() < 0.22) {
      var ant = mesh(cylGeo(), mat('#9aa3c4'), b.position.x, h + 2.0, z);
      ant.scale.set(0.05, 3.4, 0.05); scene.add(ant);
    }

    // street-level shop window + awning for generic buildings
    if (def.shop) {
      addGenericShopfront(scene, def);
    }
  }

  function addGenericShopfront(scene, def) {
    var side = def.side, z = def.z, span = def.span, accent = def.accentHex;
    var g = new THREE.Group();
    g.position.set(side * WALL_X, 0, z);
    g.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    var w = span - 0.9;

    var wall = mesh(boxGeo(), mat(shade(def.base, -0.1)), 0, 1.6, 0.04);
    wall.scale.set(w, 3.2, 0.12); g.add(wall);

    var winTex = makeInteriorTexture(def.style || (def.seed % 2 ? 'cafe' : 'gs25'));
    var win = mesh(new THREE.PlaneGeometry(w * 0.58, 1.95), basicMat('#ffffff', { map: winTex }));
    win.position.set(-w * 0.13, 1.5, 0.115); g.add(win);
    var frame = mesh(boxGeo(), mat('#161b33'), -w * 0.13, 1.5, 0.09);
    frame.scale.set(w * 0.58 + 0.16, 1.95 + 0.16, 0.06); g.add(frame);
    // door
    var door = mesh(boxGeo(), mat(shade(def.base, -0.25)), w * 0.34, 1.12, 0.12);
    door.scale.set(1.05, 2.24, 0.1); g.add(door);
    var dglass = mesh(new THREE.PlaneGeometry(0.78, 1.75), basicMat('#ffd9a0'));
    dglass.position.set(w * 0.34, 1.15, 0.18); dglass.material.transparent = true; dglass.material.opacity = 0.85; g.add(dglass);

    // awning
    var awn = mesh(boxGeo(), mat('#' + ('000000' + accent.toString(16)).slice(-6)), 0, 2.72, 0.42);
    awn.scale.set(w + 0.2, 0.12, 0.8); awn.rotation.x = 0.12; awn.castShadow = true; g.add(awn);

    // sign
    var signTex = makeSignTexture(def.sign, def.shopSub, '#12162e', '#' + ('000000' + accent.toString(16)).slice(-6), { size: 104 });
    var sb = mesh(boxGeo(), mat('#141a33'), 0, 3.42, 0.2);
    sb.scale.set(w - 0.2, 0.86, 0.18); g.add(sb);
    var sp = mesh(new THREE.PlaneGeometry(w - 0.3, 0.8), basicMat('#ffffff', { map: signTex }));
    sp.position.set(0, 3.42, 0.3); g.add(sp);
    var glow = mesh(new THREE.PlaneGeometry(w + 1.2, 2.1), basicMat('#' + ('000000' + accent.toString(16)).slice(-6), { map: makeGlowTexture(), transparent: true, opacity: 0.28, additive: true, depthWrite: false }));
    glow.position.set(0, 3.42, 0.25); g.add(glow);
    scene.add(g);

    // vertical neon sign on the wall
    if (def.vertical) {
      var vt = makeSignTexture(def.vertical, '', '#0e1329', '#' + ('000000' + accent.toString(16)).slice(-6), { vertical: true });
      var vs = mesh(boxGeo(), mat('#0e1329'), side * (WALL_X - 0.16), 4.9, z + span * 0.28);
      vs.scale.set(0.16, 2.5, 0.68); vs.castShadow = true; scene.add(vs);
      var vp = mesh(new THREE.PlaneGeometry(0.62, 2.4), basicMat('#ffffff', { map: vt }));
      vp.position.set(side * (WALL_X - 0.09), 4.9, z + span * 0.28);
      vp.rotation.y = side === 1 ? -Math.PI / 2 : Math.PI / 2;
      scene.add(vp);
    }
  }

  /* ---------------- storefronts (enterable venues) ---------------- */

  function addStorefront(scene, def, venue, cleared) {
    var g = new THREE.Group();
    g.position.set(def.side * WALL_X, 0, def.z);
    g.rotation.y = def.side === -1 ? Math.PI / 2 : -Math.PI / 2;
    var w = def.span - 0.4;
    var accent = def.accent;
    var accentHex = def.accentHex;

    // ground floor backing
    var wall = mesh(boxGeo(), mat(shade(def.base, -0.05)), 0, 1.62, 0.03);
    wall.scale.set(w, 3.25, 0.14); wall.receiveShadow = true; g.add(wall);

    // windows left & right of the door
    var winTex = makeInteriorTexture(def.style);
    var winW = (w - 1.5) / 2;
    [-1, 1].forEach(function (sgn) {
      var fx = sgn * (0.75 + winW / 2);
      var fr = mesh(boxGeo(), mat('#141a33', { roughness: 0.5, metalness: 0.2 }), fx, 1.5, 0.11);
      fr.scale.set(winW + 0.14, 2.02, 0.08); g.add(fr);
      var win = mesh(new THREE.PlaneGeometry(winW, 1.86), basicMat('#ffffff', { map: winTex }));
      win.position.set(fx, 1.5, 0.16); g.add(win);
      // glass sheen
    });

    // door frame + glass
    var dframe = mesh(boxGeo(), mat('#141a33', { roughness: 0.5, metalness: 0.2 }), 0, 1.16, 0.12);
    dframe.scale.set(1.22, 2.32, 0.12); g.add(dframe);
    var dglass = mesh(new THREE.PlaneGeometry(0.94, 1.95), basicMat('#ffe3b0'));
    dglass.position.set(0, 1.18, 0.185); dglass.material.transparent = true; dglass.material.opacity = 0.9; g.add(dglass);
    var dsplit = mesh(boxGeo(), mat('#141a33'), 0, 1.18, 0.19);
    dsplit.scale.set(0.05, 1.95, 0.02); g.add(dsplit);
    var knob = mesh(sphGeo(), mat('#f5d06f', { metalness: 0.6, roughness: 0.3 }), 0.12, 1.05, 0.24);
    knob.scale.setScalar(0.05); g.add(knob);

    // warm interior light spilling out of the door
    var spill = mesh(new THREE.PlaneGeometry(3.2, 3.4), basicMat('#ffd9a0', { map: makeGlowTexture(), transparent: true, opacity: 0.42, additive: true, depthWrite: false }));
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(0, 0.02, 1.15); g.add(spill);

    // doormat
    var mat1 = mesh(new THREE.PlaneGeometry(1.55, 0.66), mat(accent, { roughness: 0.9 }));
    mat1.rotation.x = -Math.PI / 2; mat1.position.set(0, 0.016, 0.98); g.add(mat1);

    // awning with stripes
    var stripeCols = { gs25: ['#0b7a5c', '#e8fff8'], cafe: ['#f97316', '#fff3e2'], bunsik: ['#dc2626', '#fff5e6'], hotel: ['#6d5bd0', '#ffe9a8'] }[def.style];
    var awnTex = makeStripeTexture(stripeCols[0], stripeCols[1], 8, false);
    awnTex.wrapS = THREE.RepeatWrapping; awnTex.repeat.set(3, 1);
    var awn = mesh(boxGeo(), mat('#ffffff', { map: awnTex, roughness: 0.85 }), 0, 2.74, 0.55);
    awn.scale.set(w + 0.1, 0.13, 1.0); awn.rotation.x = 0.14; awn.castShadow = true; g.add(awn);
    // awning valance
    var val = mesh(boxGeo(), mat(stripeCols[0]), 0, 2.62, 1.02);
    val.scale.set(w + 0.1, 0.24, 0.06); g.add(val);

    // hanging bulbs under the awning
    S.ambient.push({ type: 'bulbs', group: g, items: [] });
    for (var b = 0; b < 4; b++) {
      var bulb = mesh(sphGeo(), basicMat('#fff1c1'), -w / 2 + 0.7 + b * ((w - 1.4) / 3), 2.5, 0.72);
      bulb.scale.setScalar(0.075);
      bulb.material.toneMapped = false;
      g.add(bulb);
    }

    // signboard
    var signTex = makeSignTexture(def.sign, def.sub, '#12162e', accent, { size: 120 });
    var sb = mesh(boxGeo(), mat('#12162e', { roughness: 0.5 }), 0, 3.62, 0.16);
    sb.scale.set(w - 0.15, 1.12, 0.24); sb.castShadow = true; g.add(sb);
    var sp = mesh(new THREE.PlaneGeometry(w - 0.3, 1.02), basicMat('#ffffff', { map: signTex }));
    sp.position.set(0, 3.62, 0.285); g.add(sp);
    // sign glow
    var glow = mesh(new THREE.PlaneGeometry(w + 1.8, 2.9), basicMat(accentHex, { map: makeGlowTexture(), transparent: true, opacity: 0.4, additive: true, depthWrite: false }));
    glow.position.set(0, 3.62, 0.2); g.add(glow);

    // entrance beacon (floats above the sign; turns mint when cleared)
    var beaconMat = basicMat(accentHex, { toneMapped: false });
    var beacon = mesh(new THREE.OctahedronGeometry(0.2, 0), beaconMat, 0, 4.75, 0.3);
    g.add(beacon);
    var beaconGlow = glowSprite(accentHex, 1.5, 0.7);
    beaconGlow.position.set(0, 4.75, 0.35);
    g.add(beaconGlow);
    // ground ring at the door
    var ringMat = basicMat(accentHex, { transparent: true, opacity: 0.85, toneMapped: false, side: THREE.DoubleSide });
    var ring = mesh(new THREE.RingGeometry(0.42, 0.56, 28), ringMat, 0, 0.03, 1.05);
    ring.rotation.x = -Math.PI / 2; g.add(ring);

    // per-style props on the sidewalk strip
    if (def.style === 'gs25') {
      // glass fridge + "OPEN 24H" standing banner
      var freezer = mesh(boxGeo(), mat('#dff6ff', { roughness: 0.35, metalness: 0.1 }), -w / 2 + 0.85, 0.48, 0.72);
      freezer.scale.set(1.05, 0.86, 0.42); freezer.castShadow = true; g.add(freezer);
      var fzTop = mesh(boxGeo(), mat('#1e9e7f'), -w / 2 + 0.85, 0.83, 0.72);
      fzTop.scale.set(1.07, 0.16, 0.44); g.add(fzTop);
      var bTex = makeSignTexture('OPEN 24H', 'GS25', '#0b2b25', '#5ef0c4', { size: 76 });
      var banner = mesh(boxGeo(), mat('#0b2b25'), w / 2 - 0.62, 0.85, 0.82);
      banner.scale.set(0.62, 1.45, 0.08); banner.castShadow = true; g.add(banner);
      var bFace = mesh(new THREE.PlaneGeometry(0.56, 1.35), basicMat('#ffffff', { map: bTex }));
      bFace.position.set(w / 2 - 0.62, 0.85, 0.87); g.add(bFace);
    } else if (def.style === 'cafe') {
      // outdoor terrace: two bistro tables, chairs, umbrella, pots
      addCafeTerrace(g, -w * 0.26, 0.8);
      addCafeTerrace(g, w * 0.26, 0.8, true);
      addPot(g, -w / 2 + 0.3, 0.62, 0.8);
      addPot(g, w / 2 - 0.3, 0.62, 0.7);
    } else if (def.style === 'bunsik') {
      addBunsikCart(g, -w * 0.3, 0.82);
      // two plastic stools
      [[-w * 0.14, 1.05], [w * 0.18, 1.0]].forEach(function (p) {
        var stool = mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.36, 12), mat('#e23d3d'), p[0], 0.18, p[1]);
        stool.castShadow = true; g.add(stool);
      });
    } else if (def.style === 'hotel') {
      // gold entrance canopy + red carpet + topiary pots
      var carpet = mesh(new THREE.PlaneGeometry(1.7, 0.95), mat('#b8203a', { roughness: 0.95 }));
      carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.02, 0.72); g.add(carpet);
      var goldMat = mat('#d9b25c', { metalness: 0.65, roughness: 0.3 });
      [-0.92, 0.92].forEach(function (x) {
        var post = mesh(cylGeo(), goldMat, x, 1.3, 0.92);
        post.scale.set(0.07, 2.6, 0.07); post.castShadow = true; g.add(post);
        var ball = mesh(sphGeo(), goldMat, x, 2.68, 0.92);
        ball.scale.setScalar(0.12); g.add(ball);
      });
      var can = mesh(boxGeo(), mat('#2a2452', { roughness: 0.5 }), 0, 2.68, 0.72);
      can.scale.set(2.3, 0.18, 1.2); can.castShadow = true; g.add(can);
      var canEdge = mesh(boxGeo(), goldMat, 0, 2.58, 1.3);
      canEdge.scale.set(2.34, 0.1, 0.08); g.add(canEdge);
      addPot(g, -w / 2 + 0.45, 0.7, 0.72, '#3f7a52');
      addPot(g, w / 2 - 0.45, 0.7, 0.72, '#3f7a52');
      // vertical HOTEL sign
      var vt = makeSignTexture('호텔', '', '#100f2b', '#c9b3ff', { vertical: true });
      var vs = mesh(boxGeo(), mat('#100f2b'), def.side * 0.13, 5.9, 0.3);
      vs.scale.set(0.62, 2.5, 0.16); g.add(vs);
      var vp = mesh(new THREE.PlaneGeometry(0.58, 2.4), basicMat('#ffffff', { map: vt }));
      vp.position.set(def.side * 0.13, 5.9, 0.39); g.add(vp);
    }

    // keep the door spot for proximity checks (local -> world)
    var doorZ = def.z;
    var doorX = def.side * DOOR_X;

    g.userData.s3pick = { type: 'store', id: def.id };
    scene.add(g);

    S.storeObjs.push({
      id: def.id, group: g, beacon: beacon, beaconMat: beaconMat, beaconGlow: beaconGlow, ring: ring, ringMat: ringMat,
      door: { x: doorX, z: doorZ }, labelWorld: new THREE.Vector3(def.side * (WALL_X - 0.35), 5.25, def.z),
      baseY: 4.75, venue: venue
    });
    S.beaconMats[def.id] = { mat: beaconMat, glow: beaconGlow, ring: ringMat };
    S.pickRoots.push(g);
    return g;
  }

  function addPot(parent, x, y, z, leaf) {
    var pot = mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 10), mat('#8a5a44'), x, 0.17, z);
    pot.castShadow = true; parent.add(pot);
    var leafMat = mat(leaf || '#3f9d6c', { flat: true });
    for (var i = 0; i < 3; i++) {
      var s = mesh(sphLowGeo(), leafMat, x + (i - 1) * 0.085, 0.48 + (i === 1 ? 0.14 : 0), z);
      s.scale.set(0.19 - i * 0.02, 0.2, 0.19);
      s.castShadow = true; parent.add(s);
    }
  }

  function addCafeTerrace(parent, x, z, noUmbrella) {
    var wood = mat('#b0743f', { roughness: 0.8 });
    var dark = mat('#2b2733', { roughness: 0.6, metalness: 0.25 });
    // table
    var top = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.045, 18), mat('#fff3e0', { roughness: 0.5 }), x, 0.73, z);
    top.castShadow = true; parent.add(top);
    var leg = mesh(cylGeo(), dark, x, 0.37, z);
    leg.scale.set(0.035, 0.72, 0.035); parent.add(leg);
    var base = mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 14), dark, x, 0.03, z);
    parent.add(base);
    // two cups on the table
    [-0.08, 0.09].forEach(function (dx) {
      var cup = mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.08, 10), mat('#ffd9a8'), x + dx, 0.79, z + 0.04);
      parent.add(cup);
    });
    // two chairs
    [-1, 1].forEach(function (sgn) {
      var cx = x + sgn * 0.56;
      var seat = mesh(boxGeo(), wood, cx, 0.45, z);
      seat.scale.set(0.34, 0.06, 0.34); seat.castShadow = true; parent.add(seat);
      var back = mesh(boxGeo(), wood, cx + sgn * 0.15, 0.68, z);
      back.scale.set(0.05, 0.44, 0.34); back.castShadow = true; parent.add(back);
      [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]].forEach(function (p) {
        var cl = mesh(cylGeo(), dark, cx + p[0], 0.22, z + p[1]);
        cl.scale.set(0.022, 0.44, 0.022); parent.add(cl);
      });
    });
    if (!noUmbrella) {
      var pole = mesh(cylGeo(), dark, x, 1.4, z);
      pole.scale.set(0.03, 2.8, 0.03); parent.add(pole);
      var canopy = mesh(new THREE.ConeGeometry(1.0, 0.42, 8), mat('#ff8a5c', { flat: true }), x, 2.62, z);
      canopy.castShadow = true; parent.add(canopy);
      var knob2 = mesh(sphGeo(), mat('#fff3e0'), x, 2.86, z);
      knob2.scale.setScalar(0.06); parent.add(knob2);
    }
  }

  function addBunsikCart(parent, x, z) {
    var cart = mesh(boxGeo(), mat('#d9dde8', { roughness: 0.5, metalness: 0.15 }), x, 0.62, z);
    cart.scale.set(1.5, 0.8, 0.62); cart.castShadow = true; parent.add(cart);
    var front = mesh(boxGeo(), mat('#e23d3d'), x, 0.52, z + 0.32);
    front.scale.set(1.42, 0.3, 0.04); parent.add(front);
    // wheels
    [-0.55, 0.55].forEach(function (dx) {
      var w = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 16), mat('#2b2733'), x + dx, 0.2, z + 0.05);
      w.rotation.z = Math.PI / 2; parent.add(w);
    });
    // pots on the cart
    [-0.35, 0.25].forEach(function (dx, i) {
      var pot = mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.22, 14), mat('#9aa0b4', { metalness: 0.3, roughness: 0.4 }), x + dx, 1.12, z);
      pot.castShadow = true; parent.add(pot);
      var food = mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.03, 14), mat(i ? '#ffd166' : '#f0502e'), x + dx, 1.24, z);
      parent.add(food);
    });
    // small canopy
    var cPole = mesh(cylGeo(), mat('#3a3348'), x, 1.6, z - 0.22);
    cPole.scale.set(0.025, 2.0, 0.025); parent.add(cPole);
    var cTop = mesh(new THREE.ConeGeometry(0.95, 0.4, 4), mat('#e23d3d', { flat: true }), x, 2.58, z);
    cTop.rotation.y = Math.PI / 4; cTop.castShadow = true; parent.add(cTop);
    // steam puffs, animated
    var steam = [];
    for (var s = 0; s < 4; s++) {
      var puff = mesh(sphGeo(), basicMat('#ffffff', { transparent: true, opacity: 0.34, depthWrite: false }), x + (s - 1.5) * 0.15, 1.35 + s * 0.16, z + (s % 2 ? 0.05 : -0.05));
      puff.scale.setScalar(0.1 + s * 0.035);
      parent.add(puff); steam.push(puff);
    }
    S.ambient.push({ type: 'steam', items: steam, baseX: x, z: z });
  }

  /* ---------------- street furniture ---------------- */

  function addTree(scene, def) {
    var g = new THREE.Group();
    g.position.set(def.x, 0, def.z);
    // planter
    var planter = mesh(boxGeo(), mat('#3c4266'), 0, 0.14, 0);
    planter.scale.set(0.9, 0.28, 0.9); planter.castShadow = true; planter.receiveShadow = true; g.add(planter);
    var trunk = mesh(new THREE.CylinderGeometry(0.1, 0.15, 1.5, 8), mat('#6d4a38', { flat: true }), 0, 1.0, 0);
    trunk.castShadow = true; g.add(trunk);
    var cols = def.pink ? ['#ffb7d5', '#ff9ec8', '#ffd0e4'] : ['#2f8f6a', '#3aa87b', '#5cc493'];
    var blobs = [[0, 2.05, 0, 0.98], [0.4, 1.84, 0.14, 0.66], [-0.36, 1.9, -0.1, 0.68], [0.04, 2.56, -0.06, 0.58]];
    blobs.forEach(function (b, i) {
      var m = mesh(sphLowGeo(), mat(cols[i % cols.length], { flat: true, roughness: 0.9 }), b[0], b[1], b[2]);
      m.scale.setScalar(b[3]); m.castShadow = true; m.receiveShadow = true; g.add(m);
    });
    scene.add(g);
    S.ambient.push({ type: 'tree', obj: g, phase: def.z * 0.7 });
    return g;
  }

  function addLamp(scene, def) {
    var g = new THREE.Group();
    g.position.set(def.x, 0, def.z);
    var side = def.x < 0 ? 1 : -1;
    var poleMat = mat('#2a3150', { metalness: 0.4, roughness: 0.45 });
    var pole = mesh(cylGeo(), poleMat, 0, 1.9, 0);
    pole.scale.set(0.07, 3.8, 0.07); pole.castShadow = true; g.add(pole);
    var base = mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.28, 10), poleMat, 0, 0.14, 0);
    g.add(base);
    // arm toward street
    var arm = mesh(boxGeo(), poleMat, side * 0.42, 3.72, 0);
    arm.scale.set(0.84, 0.07, 0.07); g.add(arm);
    // lantern head
    var head = mesh(new THREE.CylinderGeometry(0.16, 0.3, 0.36, 8), basicMat('#ffe3ad', { toneMapped: false }), side * 0.82, 3.52, 0);
    g.add(head);
    var cap = mesh(new THREE.ConeGeometry(0.34, 0.16, 8), poleMat, side * 0.82, 3.76, 0);
    g.add(cap);
    var sp = glowSprite(0xffc27a, 1.55, 0.55);
    sp.position.set(side * 0.82, 3.5, 0);
    g.add(sp);
    // warm pool on the ground
    var pool = mesh(new THREE.PlaneGeometry(6.4, 6.4), basicMat(0xffb86b, { map: makeGlowTexture(), transparent: true, opacity: 0.42, additive: true, depthWrite: false, toneMapped: false }));
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(side * 0.82, 0.03, 0);
    g.add(pool);
    scene.add(g);
    if (def.light) {
      var pl = new THREE.PointLight(0xffc07a, 26, 13, 2);
      pl.position.set(def.x + side * 0.82, 3.3, def.z);
      scene.add(pl);
    }
    S.ambient.push({ type: 'lamp', sprite: sp, phase: def.z });
  }

  function addBench(scene, x, z) {
    var g = new THREE.Group();
    g.position.set(x, 0, z);
    var wood = mat('#9a6038', { roughness: 0.85 });
    var iron = mat('#232842', { metalness: 0.4, roughness: 0.5 });
    var seat = mesh(boxGeo(), wood, -0.02, 0.45, 0);
    seat.scale.set(0.56, 0.08, 1.55); seat.castShadow = true; seat.receiveShadow = true; g.add(seat);
    var back = mesh(boxGeo(), wood, (x < 0 ? -0.27 : 0.27), 0.74, 0);
    back.scale.set(0.07, 0.5, 1.55); back.castShadow = true; g.add(back);
    [-0.62, 0.62].forEach(function (dz) {
      var leg = mesh(boxGeo(), iron, 0, 0.22, dz);
      leg.scale.set(0.5, 0.44, 0.07); g.add(leg);
    });
    scene.add(g);
  }

  function addStringLights(scene, z) {
    var n = 11, x0 = -4.95, x1 = 4.95;
    var colors = [0xffd98a, 0xff9f7a, 0x9fe4ff, 0xffe9b5, 0xffb3d1];
    if (!S.tex.bulbGeo) S.tex.bulbGeo = new THREE.SphereGeometry(0.09, 8, 6);
    if (!S.tex.bulbMat) S.tex.bulbMat = basicMat('#ffffff', { toneMapped: false });
    var inst = new THREE.InstancedMesh(S.tex.bulbGeo, S.tex.bulbMat, n);
    var dummy = new THREE.Object3D();
    var col = new THREE.Color();
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1);
      var x = lerp(x0, x1, t);
      var sag = Math.sin(t * Math.PI) * 0.55;
      dummy.position.set(x, 4.55 - sag, z);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      inst.setColorAt(i, col.setHex(colors[i % colors.length]));
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    scene.add(inst);
  }

  function addCat(scene, x, z) {
    var g = new THREE.Group();
    g.position.set(x, 0, z);
    var orange = mat('#f0a050', { roughness: 0.85 });
    var white = mat('#fff1dc', { roughness: 0.85 });
    var body = mesh(sphGeo(), orange, 0, 0.28, 0);
    body.scale.set(0.2, 0.24, 0.26); body.castShadow = true; g.add(body);
    var chest = mesh(sphGeo(), white, 0, 0.26, 0.13);
    chest.scale.set(0.13, 0.18, 0.12); g.add(chest);
    var head = mesh(sphGeo(), orange, 0, 0.52, 0.1);
    head.scale.setScalar(0.16); head.castShadow = true; g.add(head);
    [-1, 1].forEach(function (sgn) {
      var ear = mesh(new THREE.ConeGeometry(0.055, 0.1, 4), orange, sgn * 0.09, 0.66, 0.09);
      g.add(ear);
      var eye = mesh(sphGeo(), basicMat('#1c1424'), sgn * 0.055, 0.54, 0.235);
      eye.scale.setScalar(0.022); g.add(eye);
    });
    var tail = mesh(capsuleGeo(0.035, 0.3), orange, 0.12, 0.2, -0.24);
    tail.rotation.x = 1.1; tail.rotation.z = 0.4; g.add(tail);
    scene.add(g);
    S.ambient.push({ type: 'cat', obj: g, tail: tail });
  }

  /* ---------------- N Seoul Tower & skyline ---------------- */

  function addTowerAndSkyline(scene) {
    // hills
    var hillMat = mat('#1b3d40', { flat: true, roughness: 1 });
    var hills = [[2, -50, 19, 0.4], [-20, -56, 18, 0.36], [22, -54, 16, 0.34], [-12, -74, 28, 0.4], [18, -78, 32, 0.42]];
    hills.forEach(function (h) {
      var m = mesh(sphLowGeo(), hillMat, h[0], -3, h[1]);
      m.scale.set(h[2], h[2] * h[3], h[2] * 0.8);
      scene.add(m);
    });

    // N Seoul Tower on the near hill (scaled so the deck sits in frame from the street)
    var tower = new THREE.Group();
    var baseY = 5.4;
    tower.position.set(2, baseY, -50);
    var white = mat('#e8edf7', { roughness: 0.55 });
    var glass = mat('#b9d8ff', { roughness: 0.3, metalness: 0.3 });
    var red = mat('#ff5a66', { emissive: 0xff3b4a, emissiveIntensity: 0.6 });
    var podium = mesh(new THREE.CylinderGeometry(2.2, 2.8, 1.4, 10), mat('#c9cfe4'), 0, 0.7, 0);
    tower.add(podium);
    var shaft = mesh(new THREE.CylinderGeometry(0.7, 1.05, 7.4, 12), white, 0, 4.7, 0);
    tower.add(shaft);
    var deck = mesh(new THREE.CylinderGeometry(2.6, 2.2, 1.7, 16), glass, 0, 9.5, 0);
    tower.add(deck);
    var deckBand = mesh(new THREE.CylinderGeometry(2.66, 2.62, 0.45, 16), basicMat('#fff0c2', { toneMapped: false }), 0, 9.5, 0);
    tower.add(deckBand);
    var upper = mesh(new THREE.CylinderGeometry(0.42, 0.64, 3.4, 10), white, 0, 12.1, 0);
    tower.add(upper);
    var ant1 = mesh(new THREE.CylinderGeometry(0.12, 0.17, 3.4, 8), red, 0, 15.5, 0);
    tower.add(ant1);
    var ant2 = mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.8, 8), white, 0, 18.2, 0);
    tower.add(ant2);
    var beaconMat = basicMat('#ff4b5c', { toneMapped: false });
    var beacon = mesh(sphGeo(), beaconMat, 0, 19.3, 0);
    beacon.scale.setScalar(0.2); tower.add(beacon);
    var beaconGlow = glowSprite(0xff5a66, 3.8, 0.75);
    beaconGlow.position.set(0, 19.3, 0); tower.add(beaconGlow);
    // lit windows around the deck
    for (var i = 0; i < 10; i++) {
      var a = (i / 10) * Math.PI * 2;
      var wl = mesh(sphGeo(), basicMat('#fff3cf', { toneMapped: false }), Math.cos(a) * 2.62, 9.1 + (i % 2) * 0.85, Math.sin(a) * 2.62);
      wl.scale.setScalar(0.09); tower.add(wl);
    }
    var deckGlow = glowSprite(0xffe2a8, 9.5, 0.42);
    deckGlow.position.set(0, 9.5, 0); tower.add(deckGlow);
    scene.add(tower);
    S.ambient.push({ type: 'tower', beaconMat: beaconMat, beaconGlow: beaconGlow, beacon: beacon });

    // distant skyline silhouettes far behind the street
    var rnd = makeRng(90210);
    var skyMat = mat('#161d40', { roughness: 1 });
    var skyPositions = [-40, -28, -20, -13, 13, 21, 29, 37];
    for (var s = 0; s < skyPositions.length; s++) {
      var bx = skyPositions[s] + rnd() * 2;
      var bz = -44 - rnd() * 14;
      var bh = 7 + rnd() * 12;
      var box = mesh(boxGeo(), skyMat, bx, bh / 2, bz);
      box.scale.set(5 + rnd() * 3, bh, 5);
      scene.add(box);
      for (var k = 0; k < 2; k++) {
        var dot = mesh(sphGeo(), basicMat(rnd() < 0.5 ? '#ffd98a' : '#9fe4ff', { toneMapped: false }), bx + (rnd() - 0.5) * 3.2, 2 + rnd() * (bh - 2), bz + 2.6);
        dot.scale.setScalar(0.26); scene.add(dot);
      }
    }
  }

  function addMotes(scene) {
    var rnd = makeRng(555);
    var N = 70;
    var geo = new THREE.BufferGeometry();
    var arr = new Float32Array(N * 3);
    var data = [];
    for (var i = 0; i < N; i++) {
      var x = (rnd() - 0.5) * 10;
      var y = 0.4 + rnd() * 3.4;
      var z = -22 + rnd() * 38;
      arr[i * 3] = x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = z;
      data.push({ speed: 0.08 + rnd() * 0.18, phase: rnd() * 6.28, x: x, z: z });
    }
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    var pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffd9a0, size: 0.16, transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    scene.add(pts);
    S.ambient.push({ type: 'motes', obj: pts, data: data });
  }

  /* ---------------- cute characters ---------------- */

  function makeCharacter(cfg) {
    cfg = cfg || {};
    var g = new THREE.Group();
    var root = new THREE.Group();
    g.add(root);
    g.scale.setScalar(cfg.scale || 0.9);

    var skin = mat(cfg.skin || '#ffd8b8', { roughness: 0.7 });
    var top = mat(cfg.top || '#ff7a59', { roughness: 0.8 });
    var topDark = mat(shade(cfg.top || '#ff7a59', -0.25), { roughness: 0.8 });
    var bottom = mat(cfg.bottom || '#3b4a7a', { roughness: 0.85 });
    var shoe = mat(cfg.shoes || '#f4f4f8', { roughness: 0.7 });
    var hair = mat(cfg.hair || '#2b1b33', { roughness: 0.8 });
    var dark = basicMat('#1d1526');
    var white = basicMat('#ffffff');

    // legs
    function makeLeg(sign) {
      var pivot = new THREE.Group();
      pivot.position.set(sign * 0.135, 0.62, 0);
      var leg = mesh(capsuleGeo(0.105, 0.3), bottom, 0, -0.3, 0);
      leg.castShadow = true; pivot.add(leg);
      var sh = mesh(sphGeo(), shoe, 0, -0.56, 0.055);
      sh.scale.set(0.125, 0.08, 0.18); sh.castShadow = true; pivot.add(sh);
      root.add(pivot);
      return pivot;
    }
    var legL = makeLeg(-1), legR = makeLeg(1);

    // body
    var body = mesh(capsuleGeo(0.27, 0.3), top, 0, 0.98, 0);
    body.castShadow = true; root.add(body);
    // hem / belt
    var hem = mesh(new THREE.TorusGeometry(0.265, 0.035, 8, 18), topDark, 0, 0.76, 0);
    hem.rotation.x = Math.PI / 2; root.add(hem);
    if (cfg.belt) {
      var belt = mesh(new THREE.TorusGeometry(0.27, 0.03, 8, 18), mat(cfg.belt), 0, 0.8, 0);
      belt.rotation.x = Math.PI / 2; root.add(belt);
    }
    if (cfg.tie) {
      var tie = mesh(boxGeo(), mat(cfg.tie), 0, 1.06, 0.272);
      tie.scale.set(0.065, 0.3, 0.03); tie.rotation.x = -0.08; root.add(tie);
      var knot = mesh(sphGeo(), mat(cfg.tie), 0, 1.23, 0.25);
      knot.scale.set(0.045, 0.04, 0.035); root.add(knot);
    }
    if (cfg.apron) {
      var apron = mesh(boxGeo(), mat(cfg.apron), 0, 0.95, 0.268);
      apron.scale.set(0.34, 0.46, 0.035); root.add(apron);
    }
    if (cfg.scarf) {
      var scarf = mesh(new THREE.TorusGeometry(0.21, 0.06, 8, 16), mat(cfg.scarf), 0, 1.3, 0);
      scarf.rotation.x = Math.PI / 2; root.add(scarf);
    }
    if (cfg.backpack) {
      var bp = mesh(sphGeo(), mat(cfg.backpack, { roughness: 0.8 }), 0, 1.03, -0.3);
      bp.scale.set(0.25, 0.3, 0.18); bp.castShadow = true; root.add(bp);
      var pocket = mesh(sphGeo(), mat(shade(cfg.backpack, -0.2)), 0, 0.92, -0.42);
      pocket.scale.set(0.16, 0.12, 0.08); root.add(pocket);
      [-1, 1].forEach(function (sgn) {
        var strap = mesh(boxGeo(), mat(shade(cfg.backpack, -0.15)), sgn * 0.19, 1.14, 0.05);
        strap.scale.set(0.05, 0.36, 0.38); strap.rotation.z = sgn * 0.08; root.add(strap);
      });
    }

    // arms
    function makeArm(sign) {
      var pivot = new THREE.Group();
      pivot.position.set(sign * 0.34, 1.17, 0);
      var arm = mesh(capsuleGeo(0.085, 0.22), top, 0, -0.17, 0);
      arm.castShadow = true; pivot.add(arm);
      var hand = mesh(sphGeo(), skin, 0, -0.36, 0);
      hand.scale.setScalar(0.088); pivot.add(hand);
      pivot.rotation.z = sign * -0.14;
      root.add(pivot);
      return pivot;
    }
    var armL = makeArm(-1), armR = makeArm(1);

    if (cfg.briefcase) {
      var bc = mesh(boxGeo(), mat(cfg.briefcase, { roughness: 0.6 }), 0.06, -0.62, 0.02);
      bc.scale.set(0.12, 0.28, 0.36); bc.castShadow = true; armR.add(bc);
      var bh = mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 12, Math.PI), mat('#3d2a1c'), 0.06, -0.45, 0.02);
      bh.rotation.y = Math.PI / 2; armR.add(bh);
    }
    if (cfg.cane) {
      var cane = mesh(cylGeo(), mat(cfg.cane, { roughness: 0.6 }), 0.05, -0.42, 0.16);
      cane.scale.set(0.024, 1.05, 0.024); cane.rotation.x = 0.12; armR.add(cane);
      var ctop = mesh(sphGeo(), mat(cfg.cane), 0.05, 0.1, 0.1);
      ctop.scale.setScalar(0.05); armR.add(ctop);
    }
    if (cfg.phone) {
      var ph = mesh(boxGeo(), mat('#1f2540', { roughness: 0.4 }), 0.03, -0.38, 0.14);
      ph.scale.set(0.085, 0.16, 0.018); ph.rotation.x = -0.55; armR.add(ph);
      var screen = mesh(new THREE.PlaneGeometry(0.07, 0.13), basicMat('#9fe4ff', { toneMapped: false }), 0.03, -0.385, 0.155);
      screen.rotation.x = -0.55; armR.add(screen);
    }

    // head
    var head = new THREE.Group();
    head.position.set(0, 1.56, 0);
    root.add(head);
    var skull = mesh(sphGeo(), skin, 0, 0, 0);
    skull.scale.set(0.29, 0.28, 0.28); skull.castShadow = true; head.add(skull);
    // hair cap
    var hairCap = mesh(sphGeo(), hair, 0, 0.075, -0.035);
    hairCap.scale.set(0.3, 0.24, 0.3); head.add(hairCap);
    var fringe = mesh(sphGeo(), hair, 0, 0.135, 0.175);
    fringe.scale.set(0.235, 0.12, 0.13); head.add(fringe);
    if (cfg.hairStyle === 'bob' || cfg.hairStyle === 'bun') {
      [-1, 1].forEach(function (sgn) {
        var side = mesh(sphGeo(), hair, sgn * 0.235, -0.03, 0.0);
        side.scale.set(0.11, 0.23, 0.2); head.add(side);
      });
      var backHair = mesh(sphGeo(), hair, 0, -0.06, -0.16);
      backHair.scale.set(0.25, 0.22, 0.16); head.add(backHair);
    }
    if (cfg.hairStyle === 'bun') {
      var bun = mesh(sphGeo(), hair, 0, 0.27, -0.14);
      bun.scale.setScalar(0.115); head.add(bun);
    }
    if (cfg.cap) {
      var capMat = mat(cfg.cap, { roughness: 0.8 });
      var capTop = mesh(sphGeo(), capMat, 0, 0.14, -0.02);
      capTop.scale.set(0.305, 0.2, 0.305); head.add(capTop);
      var brim = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 16), capMat, 0, 0.1, 0.22);
      brim.scale.set(1, 1, 0.78); head.add(brim);
    }
    if (cfg.hairStyle === 'gray') {
      var graySide = mat(cfg.hair || '#cfd3dc');
      [-1, 1].forEach(function (sgn) {
        var side = mesh(sphGeo(), graySide, sgn * 0.24, -0.02, 0.0);
        side.scale.set(0.1, 0.2, 0.2); head.add(side);
      });
    }
    // eyes
    [-1, 1].forEach(function (sgn) {
      var eyeW = mesh(sphGeo(), white, sgn * 0.105, 0.005, 0.245);
      eyeW.scale.set(0.062, 0.078, 0.04); head.add(eyeW);
      var pupil = mesh(sphGeo(), dark, sgn * 0.105, 0.002, 0.272);
      pupil.scale.set(0.04, 0.05, 0.024); head.add(pupil);
      var spark = mesh(sphGeo(), white, sgn * 0.105 + 0.016, 0.022, 0.29);
      spark.scale.setScalar(0.013); head.add(spark);
      var brow = mesh(boxGeo(), hair, sgn * 0.105, 0.105, 0.255);
      brow.scale.set(0.075, 0.02, 0.025); brow.rotation.z = sgn * 0.1; head.add(brow);
      var blush = mesh(sphGeo(), new THREE.MeshBasicMaterial({ color: 0xff8fa3, transparent: true, opacity: 0.5 }), sgn * 0.18, -0.06, 0.225);
      blush.scale.set(0.055, 0.035, 0.02); head.add(blush);
    });
    // smile
    var smile = mesh(new THREE.TorusGeometry(0.05, 0.013, 6, 12, Math.PI), mat('#7a3b3b'), 0, -0.055, 0.262);
    smile.rotation.z = Math.PI; smile.rotation.x = 0.1; head.add(smile);
    if (cfg.glasses) {
      var gm = mat('#252b45', { roughness: 0.4, metalness: 0.4 });
      [-1, 1].forEach(function (sgn) {
        var ring = mesh(new THREE.TorusGeometry(0.068, 0.012, 6, 16), gm, sgn * 0.105, 0.005, 0.288);
        head.add(ring);
      });
      var bridge = mesh(boxGeo(), gm, 0, 0.01, 0.288);
      bridge.scale.set(0.06, 0.014, 0.014); head.add(bridge);
    }

    // soft blob shadow
    var blob = mesh(new THREE.PlaneGeometry(1.25, 0.85), basicMat('#000000', { map: makeShadowBlobTexture(), transparent: true, opacity: 0.9, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.015;
    g.add(blob);

    return {
      group: g, root: root, parts: { legL: legL, legR: legR, armL: armL, armR: armR, head: head, body: body },
      phase: 0, seed: (cfg.seed || 0) * 1.7, moving: false, moveSpeed: 0, yaw: cfg.yaw || Math.PI
    };
  }

  function animateCharacter(ch, dt, t, moving, speed) {
    var p = ch.parts;
    var targetAmp = moving ? 1 : 0;
    ch.walkAmp = lerp(ch.walkAmp == null ? 0 : ch.walkAmp, targetAmp, Math.min(1, dt * 10));
    var amp = ch.walkAmp;
    if (moving) ch.phase += dt * (5.6 + (speed || 2) * 1.4);
    var sw = Math.sin(ch.phase);
    p.legL.rotation.x = sw * 0.68 * amp + Math.sin(t * 1.4 + ch.seed) * 0.025 * (1 - amp);
    p.legR.rotation.x = -sw * 0.68 * amp + Math.sin(t * 1.4 + ch.seed + 1) * 0.025 * (1 - amp);
    p.armL.rotation.x = -sw * 0.55 * amp + Math.sin(t * 1.7 + ch.seed) * 0.04 * (1 - amp);
    p.armR.rotation.x = sw * 0.55 * amp;
    p.armL.rotation.z = -0.14 - 0.05 * amp;
    p.armR.rotation.z = 0.14 + 0.05 * amp;
    var bounce = Math.abs(Math.sin(ch.phase)) * 0.065 * amp + Math.sin(t * 2.1 + ch.seed) * 0.012 * (1 - amp);
    ch.root.position.y = bounce;
    p.head.rotation.z = Math.sin(t * 1.3 + ch.seed) * 0.04;
    p.head.rotation.x = Math.sin(t * 1.1 + ch.seed * 2) * 0.03;
    p.body.rotation.z = sw * 0.03 * amp;
  }

  /* ============================================================
     MOUNT
     ============================================================ */

  function buildHudDom(container, forceFallback) {
    if (forceFallback) {
      container.innerHTML = '';
      return null;
    }
    var html =
      '<div class="s3-wrap" id="s3Wrap">' +
        '<canvas id="street3dCanvas" class="s3-canvas" aria-label="3D Seoul Myeongdong street — walk around, meet people, enter shops"></canvas>' +
        '<div class="s3-ui" id="s3Ui">' +
          '<div class="s3-top">' +
            '<span class="s3-chip">명동길 · Myeongdong 3D</span>' +
            '<span class="s3-xp" id="s3Xp">⭐ 0 XP</span>' +
          '</div>' +
          '<div class="s3-hint" id="s3Hint">Tap the street to walk · Drag to look</div>' +
          '<div class="s3-labels" id="s3Labels"></div>' +
          '<div class="s3-actions" id="s3Actions">' +
            '<button class="s3-pill enter" id="pillEnter" type="button" hidden></button>' +
            '<button class="s3-pill greet" id="pillGreet" type="button" hidden></button>' +
          '</div>' +
          '<div class="s3-dpad" id="dpad" role="group" aria-label="Walk controls">' +
            '<button class="dpad-btn up" data-dir="up" type="button" aria-label="Walk forward">▲</button>' +
            '<button class="dpad-btn left" data-dir="left" type="button" aria-label="Walk left">◀</button>' +
            '<button class="dpad-btn down" data-dir="down" type="button" aria-label="Walk back">▼</button>' +
            '<button class="dpad-btn right" data-dir="right" type="button" aria-label="Walk right">▶</button>' +
            '<span class="dpad-hub" aria-hidden="true"></span>' +
          '</div>' +
          '<button class="s3-cam" id="btnCamReset" type="button">⟲ Camera</button>' +
          '<div class="s3-loading" id="s3Loading">Building Myeongdong…</div>' +
        '</div>' +
      '</div>';
    container.innerHTML = html;
    return {
      wrap: $('#s3Wrap', container),
      canvas: $('#street3dCanvas', container),
      labels: $('#s3Labels', container),
      pillEnter: $('#pillEnter', container),
      pillGreet: $('#pillGreet', container),
      xp: $('#s3Xp', container),
      loading: $('#s3Loading', container),
      hint: $('#s3Hint', container)
    };
  }

  function mountFallback(container, opts, reason) {
    var venues = (opts && opts.venues) || [];
    var cleared = (opts && opts.cleared) || {};
    var pins = venues.map(function (v) {
      var done = !!cleared[v.id];
      return '<button class="pin' + (done ? ' cleared' : '') + '" data-venue="' + v.id + '" style="left:' + v.map.x + '%;top:' + v.map.y + '%" aria-label="Step inside ' + v.name + '">' +
        '<span class="pin-ring"><img src="' + v.clerk.avatar + '" alt="' + v.clerk.name + '">' + (done ? '<span class="pin-check">✓</span>' : '') + '</span>' +
        '<span class="pin-label">' + v.name + '</span></button>';
    }).join('');
    container.innerHTML =
      '<div class="s3-fallback" id="s3Fallback">' +
        '<div class="s3-fallback-note"><b>🌃 3D street needs WebGL</b><span>' + (reason || 'WebGL is not available on this device') + ' — showing a simple 2D map instead. All 4 shops still work below.</span></div>' +
        '<div class="street-map" aria-label="Stylised map of Myeongdong">' +
          '<span class="map-name">Myeongdong · 명동 (2D)</span>' +
          '<span class="map-road r1"></span><span class="map-road r2"></span><span class="map-road r3"></span>' +
          '<span class="map-watermark" aria-hidden="true">명동</span>' + pins +
        '</div>' +
      '</div>';
    S.ok = false;
    S.mounted = true;
    S.container = container;
    S.fallback = true;
  }

  function mount(container, opts) {
    opts = opts || {};
    S.container = container;
    S.opts = opts;
    S.cleared = opts.cleared || {};
    S.met = opts.met || {};
    S.xp = opts.xp || 0;
    if (S.mounted) return getState();

    var no3d = /(\?|&)no3d=1/.test(global.location.search || '') || !!opts.forceNo3d;
    if (!THREE) {
      mountFallback(container, opts, 'Three.js did not load');
      return getState();
    }
    if (no3d || !isWebGLAvailable()) {
      mountFallback(container, opts, no3d ? '3D view turned off (?no3d=1)' : 'WebGL is not available on this device');
      return getState();
    }

    var dom;
    try {
      dom = buildHudDom(container, false);
    } catch (e) {
      mountFallback(container, opts, 'Could not create the 3D view');
      return getState();
    }

    // ---- renderer ----
    var renderer;
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    try {
      // MSAA is expensive on high-DPR phones (the 2x pixels already hide aliasing) and in software GL —
      // enable it only for low-DPR screens such as desktop monitors.
      renderer = new THREE.WebGLRenderer({ canvas: dom.canvas, antialias: dpr < 1.5, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    } catch (e) {
      mountFallback(container, opts, 'WebGL could not start');
      return getState();
    }
    renderer.setPixelRatio(dpr);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;

    S.renderer = renderer;
    S.canvas = dom.canvas;
    S.wrap = dom.wrap;
    S.labelsEl = dom.labels;
    S.dom = dom;

    // ---- scene & camera ----
    var scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x1b2350, 34, 112);
    S.scene = scene;
    var camera = new THREE.PerspectiveCamera(46, 1, 0.1, 420);
    S.camera = camera;

    // ---- lights: warm dusk ----
    var hemi = new THREE.HemisphereLight(0xbcd4ff, 0xff9e6b, 1.25);
    scene.add(hemi);
    var ambient = new THREE.AmbientLight(0x5a62a0, 0.72);
    scene.add(ambient);
    var fill = new THREE.DirectionalLight(0xff9f88, 1.15);
    fill.position.set(-15, 17, -9);
    scene.add(fill);
    var sun = new THREE.DirectionalLight(0xffd0a0, 2.85);
    sun.position.set(16, 26, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -24; sun.shadow.camera.right = 24;
    sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -22;
    sun.shadow.camera.near = 1; sun.shadow.camera.far = 90;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
    scene.add(sun);
    scene.add(sun.target);
    sun.target.position.set(0, 0, -2);

    // ---- world ----
    buildSky(scene);
    buildGround(scene);

    // venue lookup
    var venueById = {};
    (opts.venues || []).forEach(function (v) { venueById[v.id] = v; });

    // store buildings + surrounding blocks (left/right)
    STORES.forEach(function (sd, i) {
      var venue = venueById[sd.id] || { id: sd.id, name: sd.ko, ko: sd.ko };
      sd.facadeTex = makeFacadeTexture(sd.base, sd.accentHex, 900 + i * 37);
      addBuilding(scene, { side: sd.side, z: sd.bZ, span: sd.bSpan, h: sd.h, base: sd.base, accentHex: sd.accentHex, seed: 900 + i * 37, facadeTex: sd.facadeTex });
      addStorefront(scene, sd, venue, S.cleared);
    });
    // make sure store buildings don't also get generic shopfronts; generic list excludes store slots

    GENERIC_BUILDINGS.forEach(function (row, idx) {
      var side = row[0], z = row[1], span = row[2], h = row[3], base = row[4], accentHex = row[5], sign = row[6], sub = row[7], vertical = row[8];
      addBuilding(scene, {
        side: side, z: z, span: span, h: h, base: base, accentHex: accentHex, seed: 300 + idx * 53,
        shop: true, sign: sign, shopSub: sub, vertical: vertical,
        style: idx % 3 === 0 ? 'cafe' : (idx % 3 === 1 ? 'gs25' : 'bunsik')
      });
    });

    // street sign "명동길" at the cross street corner
    (function () {
      var st = makeSignTexture('명동길', 'MYEONGDONG-GIL', '#0d1330', '#38bdf8', { size: 88 });
      var post = mesh(cylGeo(), mat('#2a3150', { metalness: 0.4, roughness: 0.5 }), -4.9, 2.0, 3.05);
      post.scale.set(0.05, 4.0, 0.05); post.castShadow = true; scene.add(post);
      var plate = mesh(boxGeo(), mat('#0d1330'), -4.9, 3.75, 3.15);
      plate.scale.set(0.08, 0.72, 2.2); scene.add(plate);
      var face = mesh(new THREE.PlaneGeometry(2.1, 0.66), basicMat('#ffffff', { map: st }));
      face.position.set(-4.84, 3.75, 3.15); face.rotation.y = Math.PI / 2; scene.add(face);
    })();

    TREES.forEach(function (t) { addTree(scene, t); });
    LAMPS.forEach(function (l) { addLamp(scene, l); });
    addBench(scene, -4.72, -4.2);
    addBench(scene, -4.72, -16.8);
    addStringLights(scene, 6.6);
    addStringLights(scene, -6.2);
    addStringLights(scene, -18.4);
    addCat(scene, -4.1, -3.3);
    addTowerAndSkyline(scene);
    addMotes(scene);

    // ---- player ----
    var start = opts.start || { x: 0.5, z: 14.4 };
    S.pos.x = start.x; S.pos.z = start.z;
    S.cam.tx = start.x; S.cam.tz = start.z;
    S.cam.dist = (opts.isPortrait == null ? (global.innerWidth < 640) : opts.isPortrait) ? 9.7 : 10.2;
    S.cam.el = 0.33;
    S.facing = Math.PI;
    S.player = makeCharacter({
      top: '#ff7a59', bottom: '#3b4a7a', hair: '#2c1b2f', shoes: '#ffffff', backpack: '#38bdf8', skin: '#ffd8b8', seed: 1, yaw: Math.PI
    });
    S.player.group.position.set(S.pos.x, 0, S.pos.z);
    S.player.group.rotation.y = S.facing;
    scene.add(S.player.group);

    // target ring + ripple pool
    var ringMat = new THREE.MeshBasicMaterial({ color: 0xffb37a, transparent: true, opacity: 0.9, side: THREE.DoubleSide, toneMapped: false, depthWrite: false });
    var ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 28), ringMat);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; ring.visible = false;
    scene.add(ring);
    S.ringMesh = ring;
    for (var r = 0; r < 3; r++) {
      var rm = new THREE.MeshBasicMaterial({ color: 0xffd0a0, transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false, depthWrite: false });
      var rr = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.46, 24), rm);
      rr.rotation.x = -Math.PI / 2; rr.position.y = 0.045; rr.visible = false;
      scene.add(rr);
      S.ripples.push({ mesh: rr, mat: rm, t: 1, x: 0, z: 0 });
    }

    // ---- NPCs ----
    var npcDefs = opts.npcs || [];
    S.npcDefs = npcDefs;
    var npcLooks = {
      jimin: { top: '#f472b6', bottom: '#3b4a7a', hair: '#3a1f35', hairStyle: 'bob', backpack: '#fde68a', shoes: '#ffffff' },
      minsu: { top: '#3b5bdb', bottom: '#232a45', hair: '#1b1b24', tie: '#ffd43b', briefcase: '#6b3f2a', glasses: true, shoes: '#2b2b36', belt: '#1a1d30' },
      grandpa: { top: '#c9a66b', bottom: '#4b4b5a', hair: '#d5d8e0', hairStyle: 'gray', cap: '#7a5a3a', cane: '#8a5a3c', glasses: true, shoes: '#4a3b2e' },
      mina: { top: '#2dd4bf', bottom: '#2f3556', hair: '#4a2c2a', hairStyle: 'bob', cap: '#fef3c7', phone: true, shoes: '#ffffff' }
    };
    npcDefs.forEach(function (nd, i) {
      var ch = makeCharacter(Object.assign({ seed: 10 + i, yaw: 0 }, npcLooks[nd.id] || { top: '#60a5fa' }));
      var p0 = nd.pos || { x: 0, z: 0 };
      ch.group.position.set(p0.x, 0, p0.z);
      ch.group.rotation.y = nd.id === 'grandpa' ? Math.PI / 2 : (nd.id === 'jimin' ? Math.PI : (nd.id === 'mina' ? -Math.PI * 0.7 : 0));
      ch.group.userData.s3pick = { type: 'npc', id: nd.id };
      scene.add(ch.group);
      S.pickRoots.push(ch.group);
      var npcObj = {
        id: nd.id, def: nd, ch: ch,
        pos: { x: p0.x, z: p0.z }, home: { x: p0.x, z: p0.z },
        path: (nd.path && nd.path.length > 1) ? nd.path : null,
        wp: 1 % Math.max(1, (nd.path || []).length), wait: 1 + i * 0.7,
        speed: nd.speed || 0.35, facing: ch.group.rotation.y, moving: false, moveSpeed: 0,
        labelWorld: new THREE.Vector3(p0.x, 2.02, p0.z), met: !!S.met[nd.id]
      };
      ch.group.rotation.y = npcObj.facing;
      S.npcs.push(npcObj);
    });

    // ---- HTML labels ----
    S.storeObjs.forEach(function (so) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 's3-label s3-store-label';
      b.setAttribute('data-store', so.id);
      b.innerHTML = '<b>' + (so.venue.ko || so.venue.name) + '</b><small>enter ⏎</small>';
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (opts.onEnterVenue) opts.onEnterVenue(so.id);
      });
      S.labelsEl.appendChild(b);
      S.labels.push({ el: b, world: so.labelWorld, kind: 'store', id: so.id, clampEdge: true });
    });
    S.npcs.forEach(function (no) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 's3-label s3-npc-label';
      b.setAttribute('data-npc', no.id);
      b.innerHTML = '<b>' + no.def.emoji + ' ' + no.def.ko + '</b><small>' + no.def.role + '</small>';
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var d = Math.sqrt(dist2(S.pos.x, S.pos.z, no.pos.x, no.pos.z));
        if (d <= NPC_RADIUS) { if (opts.onGreetNpc) opts.onGreetNpc(no.id); }
        else { setTapTarget(no.pos.x, no.pos.z, true); }
      });
      S.labelsEl.appendChild(b);
      S.labels.push({ el: b, world: no.labelWorld, kind: 'npc', id: no.id, clampEdge: true });
    });

    // ---- HUD events ----
    dom.pillEnter.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (S.near.store && opts.onEnterVenue) opts.onEnterVenue(S.near.store);
    });
    dom.pillGreet.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (S.near.npc && opts.onGreetNpc) opts.onGreetNpc(S.near.npc);
    });
    var camBtn = $('#btnCamReset', container);
    if (camBtn) camBtn.addEventListener('click', function (ev) { ev.stopPropagation(); resetCamera(); });

    // D-pad
    Array.prototype.forEach.call(container.querySelectorAll('.dpad-btn'), function (btn) {
      var dir = btn.getAttribute('data-dir');
      var on = function (ev) { ev.preventDefault(); ev.stopPropagation(); S.dpad[dir] = true; btn.classList.add('active'); cancelTapTarget(); try { btn.setPointerCapture(ev.pointerId); } catch (e) {} };
      var off = function (ev) { S.dpad[dir] = false; btn.classList.remove('active'); };
      btn.addEventListener('pointerdown', on);
      btn.addEventListener('pointerup', off);
      btn.addEventListener('pointercancel', off);
      btn.addEventListener('pointerleave', off);
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });

    // canvas pointer controls
    bindCanvasControls(dom.canvas);
    bindKeyboard();

    // resize
    if (global.ResizeObserver) {
      S.resizeObs = new ResizeObserver(function () { resize(); });
      S.resizeObs.observe(S.wrap);
    }
    global.addEventListener('resize', resize);

    S.mounted = true;
    S.ok = true;
    S.fallback = false;
    S.active = opts.active !== false;
    S.inputEnabled = opts.inputEnabled !== false;
    updateXpHud();
    resize();
    // first frame immediately (removes the loading veil)
    S.clock = 0;
    update(0.016, 0);
    renderer.render(scene, camera);
    S.frameNo = 1;
    if (dom.loading) dom.loading.classList.add('hidden');
    if (S.active) startLoop();
    return getState();
  }

  /* ============================================================
     CONTROLS
     ============================================================ */

  function bindCanvasControls(canvas) {
    var rect = function () { return canvas.getBoundingClientRect(); };

    canvas.addEventListener('pointerdown', function (ev) {
      if (!S.active || !S.inputEnabled) return;
      ev.preventDefault();
      S.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
      if (S.pointers.size === 1) {
        S.drag.down = true; S.drag.id = ev.pointerId; S.drag.moved = false;
        S.drag.x = ev.clientX; S.drag.y = ev.clientY; S.drag.startX = ev.clientX; S.drag.startY = ev.clientY;
        S.drag.startT = performance.now(); S.drag.lastX = ev.clientX; S.drag.lastY = ev.clientY;
        S.drag.pinch = 0;
      } else if (S.pointers.size === 2) {
        S.drag.down = false;
        var pts = Array.from(S.pointers.values());
        S.drag.pinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    canvas.addEventListener('pointermove', function (ev) {
      if (!S.pointers.has(ev.pointerId)) return;
      S.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (S.pointers.size === 2) {
        var pts = Array.from(S.pointers.values());
        var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (S.drag.pinch > 0) {
          S.cam.dist = clamp(S.cam.dist * (S.drag.pinch / Math.max(1, d)), 4.6, 13.5);
        }
        S.drag.pinch = d;
        return;
      }
      if (!S.drag.down || S.drag.id !== ev.pointerId) return;
      var dx = ev.clientX - S.drag.lastX, dy = ev.clientY - S.drag.lastY;
      S.drag.lastX = ev.clientX; S.drag.lastY = ev.clientY;
      if (!S.drag.moved && Math.hypot(ev.clientX - S.drag.startX, ev.clientY - S.drag.startY) > 7) S.drag.moved = true;
      if (S.drag.moved) {
        S.cam.az -= dx * 0.0062;
        S.cam.el = clamp(S.cam.el + dy * 0.0042, 0.16, 1.08);
      }
    });

    function endPointer(ev) {
      var wasDown = S.drag.down && S.drag.id === ev.pointerId;
      S.pointers.delete(ev.pointerId);
      if (S.pointers.size < 2) S.drag.pinch = 0;
      if (!wasDown) return;
      S.drag.down = false;
      var dist = Math.hypot(ev.clientX - S.drag.startX, ev.clientY - S.drag.startY);
      var dt = performance.now() - S.drag.startT;
      if (!S.drag.moved && dist < 9 && dt < 700 && S.active && S.inputEnabled) {
        handleTap(ev.clientX, ev.clientY);
      }
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', function (ev) {
      var wasDown = S.drag.down && S.drag.id === ev.pointerId;
      S.pointers.delete(ev.pointerId);
      if (wasDown) S.drag.down = false;
    });

    canvas.addEventListener('wheel', function (ev) {
      if (!S.active) return;
      ev.preventDefault();
      S.cam.dist = clamp(S.cam.dist + ev.deltaY * 0.006, 4.6, 13.5);
    }, { passive: false });

    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  function bindKeyboard() {
    if (S._kbBound) return;
    S._kbBound = true;
    global.addEventListener('keydown', function (ev) {
      var t = ev.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (!S.ok || !S.active || !S.inputEnabled) return;
      if (S.sheetBlocked) return;
      var k = ev.key;
      if (k === 'ArrowUp' || k === 'w' || k === 'W') { S.keys.up = true; cancelTapTarget(); ev.preventDefault(); }
      else if (k === 'ArrowDown' || k === 's' || k === 'S') { S.keys.down = true; cancelTapTarget(); ev.preventDefault(); }
      else if (k === 'ArrowLeft' || k === 'a' || k === 'A') { S.keys.left = true; cancelTapTarget(); ev.preventDefault(); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { S.keys.right = true; cancelTapTarget(); ev.preventDefault(); }
      else if (k === 'Enter' || k === 'e' || k === 'E') {
        if (S.near.store && S.opts && S.opts.onEnterVenue) { ev.preventDefault(); S.opts.onEnterVenue(S.near.store); }
        else if (S.near.npc && S.opts && S.opts.onGreetNpc) { ev.preventDefault(); S.opts.onGreetNpc(S.near.npc); }
      }
    });
    global.addEventListener('keyup', function (ev) {
      var k = ev.key;
      if (k === 'ArrowUp' || k === 'w' || k === 'W') S.keys.up = false;
      else if (k === 'ArrowDown' || k === 's' || k === 'S') S.keys.down = false;
      else if (k === 'ArrowLeft' || k === 'a' || k === 'A') S.keys.left = false;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') S.keys.right = false;
    });
    global.addEventListener('blur', function () { S.keys = {}; S.dpad = {}; });
  }

  function clampToWalk(x, z) {
    var inMain = Math.abs(x) <= STREET.halfW && z >= STREET.zMin && z <= STREET.zMax;
    var inCross = Math.abs(z) <= CROSS.halfZ && x >= CROSS.xMin && x <= CROSS.xMax;
    if (inMain || inCross) return { x: x, z: z };
    var ax = clamp(x, -STREET.halfW, STREET.halfW), az = clamp(z, STREET.zMin, STREET.zMax);
    var bx = clamp(x, CROSS.xMin, CROSS.xMax), bz = clamp(z, -CROSS.halfZ, CROSS.halfZ);
    var da = (ax - x) * (ax - x) + (az - z) * (az - z);
    var db = (bx - x) * (bx - x) + (bz - z) * (bz - z);
    return da <= db ? { x: ax, z: az } : { x: bx, z: bz };
  }

  function setTapTarget(x, z, nearEntity) {
    var p = clampToWalk(x, z);
    S.target = { x: p.x, z: p.z };
    if (S.ringMesh) {
      S.ringMesh.position.set(p.x, 0.04, p.z);
      S.ringMesh.visible = true;
    }
    spawnRipple(p.x, p.z);
    if (S.dom && S.dom.hint) S.dom.hint.classList.add('dim');
  }
  function cancelTapTarget() {
    S.target = null;
    if (S.ringMesh) S.ringMesh.visible = false;
  }
  function spawnRipple(x, z) {
    for (var i = 0; i < S.ripples.length; i++) {
      var rp = S.ripples[i];
      if (rp.t >= 1) { rp.t = 0; rp.x = x; rp.z = z; rp.mesh.position.set(x, 0.045, z); rp.mesh.visible = true; break; }
    }
  }

  var _ray = null, _ndc = null;
  function handleTap(clientX, clientY) {
    if (!S.renderer) return;
    var rect = S.canvas.getBoundingClientRect();
    var nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    var ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    if (!_ray) { _ray = new THREE.Raycaster(); _ndc = new THREE.Vector2(); }
    _ndc.set(nx, ny);
    _ray.setFromCamera(_ndc, S.camera);

    // 1) interactive things (stores + NPCs)
    var hits = _ray.intersectObjects(S.pickRoots, true);
    if (hits && hits.length) {
      var h = hits[0].object;
      while (h && !(h.userData && h.userData.s3pick)) h = h.parent;
      if (h && h.userData && h.userData.s3pick) {
        var pick = h.userData.s3pick;
        if (pick.type === 'store') {
          if (S.opts && S.opts.onEnterVenue) S.opts.onEnterVenue(pick.id);
          return;
        }
        if (pick.type === 'npc') {
          var no = S.npcs.filter(function (n) { return n.id === pick.id; })[0];
          if (no) {
            var d = Math.sqrt(dist2(S.pos.x, S.pos.z, no.pos.x, no.pos.z));
            if (d <= NPC_RADIUS) { if (S.opts && S.opts.onGreetNpc) S.opts.onGreetNpc(no.id); }
            else {
              // walk to a spot just in front of the NPC
              var dx = S.pos.x - no.pos.x, dz = S.pos.z - no.pos.z;
              var len = Math.max(0.001, Math.sqrt(dx * dx + dz * dz));
              setTapTarget(no.pos.x + (dx / len) * 1.15, no.pos.z + (dz / len) * 1.15, true);
            }
          }
          return;
        }
      }
    }
    // 2) the ground plane
    var plane = S._groundPlane || (S._groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
    var pt = S._hitPt || (S._hitPt = new THREE.Vector3());
    if (_ray.ray.intersectPlane(plane, pt)) {
      setTapTarget(pt.x, pt.z);
    }
  }

  function resetCamera() {
    S.cam.az = 0;
    S.cam.el = 0.33;
    S.cam.dist = (S.bounds && S.bounds.h > S.bounds.w) ? 9.7 : 10.2;
  }

  /* ============================================================
     UPDATE / ANIMATION LOOP
     ============================================================ */

  function resize() {
    if (!S.renderer || !S.wrap) return;
    var w = S.wrap.clientWidth, h = S.wrap.clientHeight;
    if (w < 10 || h < 10) return;
    if (S.bounds.w === w && S.bounds.h === h) return;
    S.bounds.w = w; S.bounds.h = h;
    S.renderer.setSize(w, h, false);
    S.camera.aspect = w / h;
    S.camera.fov = (w / h < 1) ? 58 : 52;
    S.camera.updateProjectionMatrix();
  }

  function inputVector() {
    var x = 0, z = 0; // in camera-relative axes: z forward, x right
    if (S.keys.up || S.dpad.up) z += 1;
    if (S.keys.down || S.dpad.down) z -= 1;
    if (S.keys.right || S.dpad.right) x += 1;
    if (S.keys.left || S.dpad.left) x -= 1;
    return { x: x, z: z };
  }

  function updatePlayer(dt) {
    if (!S.player || !S.inputEnabled) { if (S.player) animateCharacter(S.player, dt, S.clock, false, 0); return; }
    var inp = inputVector();
    var vx = 0, vz = 0;
    var moving = false, speed = 0;
    var az = S.cam.az;
    var fwd = { x: -Math.sin(az), z: -Math.cos(az) };
    var right = { x: -fwd.z, z: fwd.x };

    if (inp.x !== 0 || inp.z !== 0) {
      var dl = Math.hypot(inp.x, inp.z) || 1;
      var ix = inp.x / dl, iz = inp.z / dl;
      vx = fwd.x * iz + right.x * ix;
      vz = fwd.z * iz + right.z * ix;
      var vl = Math.hypot(vx, vz) || 1;
      vx /= vl; vz /= vl;
      speed = 3.4;
      moving = true;
    } else if (S.target) {
      var dx = S.target.x - S.pos.x, dz = S.target.z - S.pos.z;
      var d = Math.hypot(dx, dz);
      if (d < 0.09) {
        S.pos.x = S.target.x; S.pos.z = S.target.z;
        cancelTapTarget();
      } else {
        vx = dx / d; vz = dz / d;
        speed = Math.min(3.6, Math.max(1.4, d * 3.2));
        moving = true;
      }
    }

    if (moving) {
      var step = speed * dt;
      var nx = S.pos.x + vx * step, nz = S.pos.z + vz * step;
      var c = clampToWalk(nx, nz);
      S.pos.x = c.x; S.pos.z = c.z;
      var desiredFacing = Math.atan2(vx, vz);
      S.facing = lerpAngle(S.facing, desiredFacing, Math.min(1, dt * 12));
    }
    S.player.group.position.set(S.pos.x, 0, S.pos.z);
    S.player.group.rotation.y = S.facing;
    animateCharacter(S.player, dt, S.clock, moving, speed);

    // target ring pulse
    if (S.ringMesh && S.ringMesh.visible) {
      var s = 1 + Math.sin(S.clock * 6) * 0.12;
      S.ringMesh.scale.set(s, s, s);
      S.ringMesh.rotation.z += dt * 1.4;
    }
    // ripples
    for (var i = 0; i < S.ripples.length; i++) {
      var rp = S.ripples[i];
      if (rp.t < 1) {
        rp.t = Math.min(1, rp.t + dt * 1.9);
        var sc = 0.35 + rp.t * 2.3;
        rp.mesh.scale.set(sc, sc, sc);
        rp.mat.opacity = 0.85 * (1 - rp.t);
        if (rp.t >= 1) rp.mesh.visible = false;
      }
    }
  }

  function updateNpcs(dt) {
    S.npcs.forEach(function (no) {
      var dx = S.pos.x - no.pos.x, dz = S.pos.z - no.pos.z;
      var d = Math.hypot(dx, dz);
      var nearPlayer = d < 2.1;
      var moving = false, speed = 0;
      if (nearPlayer) {
        // turn to face the traveller politely
        no.facing = lerpAngle(no.facing, Math.atan2(dx, dz), Math.min(1, dt * 5));
      } else if (no.path) {
        if (no.paused) {
          no.wait -= dt;
          if (no.wait <= 0) no.paused = false;
        } else {
          var wp = no.path[no.wp % no.path.length];
          var tx = wp.x - no.pos.x, tz = wp.z - no.pos.z;
          var dd = Math.hypot(tx, tz);
          if (dd < 0.08) {
            no.wp = (no.wp + 1) % no.path.length;
            no.paused = true;
            no.wait = 1.8 + (no.seedWait || 0);
            no.seedWait = ((no.seedWait || 0) + 1.3) % 2.4;
          } else {
            speed = no.speed;
            moving = true;
            no.pos.x += (tx / dd) * speed * dt;
            no.pos.z += (tz / dd) * speed * dt;
            no.facing = lerpAngle(no.facing, Math.atan2(tx, tz), Math.min(1, dt * 6));
          }
        }
      }

      no.ch.group.position.set(no.pos.x, 0, no.pos.z);
      no.ch.group.rotation.y = no.facing;
      animateCharacter(no.ch, dt, S.clock, moving, speed);
      no.labelWorld.set(no.pos.x, 2.08, no.pos.z);
      no.moving = moving;
    });
  }

  function updateNear() {
    var nearStore = null, bestS = STORE_RADIUS * STORE_RADIUS;
    for (var i = 0; i < S.storeObjs.length; i++) {
      var so = S.storeObjs[i];
      var d2 = dist2(S.pos.x, S.pos.z, so.door.x, so.door.z);
      if (d2 < bestS) { bestS = d2; nearStore = so.id; }
    }
    var nearNpc = null, bestN = NPC_RADIUS * NPC_RADIUS;
    for (var j = 0; j < S.npcs.length; j++) {
      var no = S.npcs[j];
      var dn2 = dist2(S.pos.x, S.pos.z, no.pos.x, no.pos.z);
      if (dn2 < bestN) { bestN = dn2; nearNpc = no.id; }
    }
    if (nearStore === S.near.store && nearNpc === S.near.npc) return;
    S.near.store = nearStore;
    S.near.npc = nearNpc;

    var pe = S.dom && S.dom.pillEnter, pg = S.dom && S.dom.pillGreet;
    if (pe) {
      if (nearStore) {
        var so2 = S.storeObjs.filter(function (s) { return s.id === nearStore; })[0];
        pe.innerHTML = '🚪 들어가기 · Enter ' + (so2.venue.ko || so2.venue.name) + ' <kbd>⏎</kbd>';
        pe.hidden = false;
      } else pe.hidden = true;
    }
    if (pg) {
      if (nearNpc) {
        var no2 = S.npcs.filter(function (n) { return n.id === nearNpc; })[0];
        pg.innerHTML = '👋 인사하기 · Say Hi to ' + no2.def.ko + ' <kbd>⏎</kbd>';
        pg.hidden = false;
      } else pg.hidden = true;
    }
    if (S.opts && S.opts.onNearChange) S.opts.onNearChange({ store: nearStore, npc: nearNpc });
  }

  function segmentAabbT(x0, z0, x1, z1, box) {
    // returns t in [0,1] of first hit, or 1 if none
    var dx = x1 - x0, dz = z1 - z0;
    var tmin = 0, tmax = 1;
    // x slab
    if (Math.abs(dx) < 1e-6) {
      if (x0 < box.minX || x0 > box.maxX) return 1;
    } else {
      var t1 = (box.minX - x0) / dx, t2 = (box.maxX - x0) / dx;
      if (t1 > t2) { var tt = t1; t1 = t2; t2 = tt; }
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
      if (tmin > tmax) return 1;
    }
    if (Math.abs(dz) < 1e-6) {
      if (z0 < box.minZ || z0 > box.maxZ) return 1;
    } else {
      var s1 = (box.minZ - z0) / dz, s2 = (box.maxZ - z0) / dz;
      if (s1 > s2) { var ss = s1; s1 = s2; s2 = ss; }
      tmin = Math.max(tmin, s1); tmax = Math.min(tmax, s2);
      if (tmin > tmax) return 1;
    }
    return tmin > 0 ? tmin : 1;
  }

  function updateCamera(dt) {
    var cam = S.camera;
    var k = Math.min(1, dt * 9);
    S.cam.tx = lerp(S.cam.tx, S.pos.x, k);
    S.cam.tz = lerp(S.cam.tz, S.pos.z, k);
    var target = S._camTarget || (S._camTarget = new THREE.Vector3());
    target.set(S.cam.tx, 1.15, S.cam.tz);

    var cosEl = Math.cos(S.cam.el), sinEl = Math.sin(S.cam.el);
    var ox = Math.sin(S.cam.az) * cosEl * S.cam.dist;
    var oz = Math.cos(S.cam.az) * cosEl * S.cam.dist;
    var oy = sinEl * S.cam.dist;

    // shorten distance if a building blocks the view
    var factor = 1;
    var ex = target.x + ox, ez = target.z + oz;
    for (var i = 0; i < S.colliders.length; i++) {
      var t = segmentAabbT(target.x, target.z, ex, ez, S.colliders[i]);
      if (t < factor) factor = t;
    }
    if (factor < 1) factor = Math.max(0.32, factor * 0.88);
    cam.position.set(target.x + ox * factor, target.y + oy * factor, target.z + oz * factor);
    if (cam.position.y < 0.5) cam.position.y = 0.5;
    cam.lookAt(target.x, target.y + 0.12, target.z);
  }

  function updateAmbient(dt) {
    var t = S.clock;
    for (var i = 0; i < S.ambient.length; i++) {
      var a = S.ambient[i];
      if (a.type === 'tree') {
        a.obj.rotation.z = Math.sin(t * 0.9 + a.phase) * 0.018;
      } else if (a.type === 'lamp') {
        a.sprite.material.opacity = 0.78 + Math.sin(t * 2.2 + a.phase) * 0.08;
      } else if (a.type === 'steam') {
        a.items.forEach(function (p, idx) {
          var y = ((t * 0.5 + idx * 0.25) % 1);
          p.position.y = 1.35 + y * 1.1;
          p.position.x = a.baseX + (idx - 1.5) * 0.15 + Math.sin(t + idx) * 0.06;
          p.scale.setScalar(0.08 + y * 0.2);
          p.material.opacity = 0.36 * (1 - y);
        });
      } else if (a.type === 'cat') {
        a.tail.rotation.z = 0.4 + Math.sin(t * 2.4) * 0.35;
      } else if (a.type === 'tower') {
        var pulse = 0.55 + Math.abs(Math.sin(t * 1.6)) * 0.45;
        a.beaconGlow.material.opacity = pulse;
        a.beacon.scale.setScalar(0.22 + Math.sin(t * 1.6) * 0.04);
      } else if (a.type === 'twinkle') {
        a.obj.material.opacity = 0.7 + Math.sin(t * 1.1) * 0.15;
      } else if (a.type === 'motes') {
        var pos = a.obj.geometry.attributes.position;
        for (var m = 0; m < a.data.length; m++) {
          var d = a.data[m];
          var y = pos.getY(m) + d.speed * dt;
          if (y > 4.2) y = 0.3;
          pos.setY(m, y);
          pos.setX(m, d.x + Math.sin(t * 0.6 + d.phase) * 0.25);
        }
        pos.needsUpdate = true;
      }
    }
    // store beacons bob + pulse
    S.storeObjs.forEach(function (so, idx) {
      so.beacon.position.y = so.baseY + Math.sin(t * 2.2 + idx) * 0.12;
      so.beacon.rotation.y += dt * 1.2;
      var rs = 1 + Math.sin(t * 3 + idx) * 0.08;
      so.ring.scale.set(rs, rs, rs);
      so.beaconGlow.position.y = so.beacon.position.y;
    });
  }

  function updateLabels() {
    if (!S.labelsEl) return;
    var w = S.bounds.w, h = S.bounds.h;
    if (!w || !h) return;
    var v = S._lv || (S._lv = new THREE.Vector3());
    var cands = [];
    for (var i = 0; i < S.labels.length; i++) {
      var lb = S.labels[i];
      var dist = Math.sqrt(dist2(S.pos.x, S.pos.z, lb.world.x, lb.world.z));
      var maxDist = lb.kind === 'store' ? 30 : 19;
      if (dist > maxDist) { lb.el.classList.add('s3-off'); continue; }
      v.copy(lb.world).project(S.camera);
      if (v.z > 1 || v.z < -1) { lb.el.classList.add('s3-off'); continue; }
      var sx = (v.x * 0.5 + 0.5) * w;
      var sy = (-v.y * 0.5 + 0.5) * h;
      if (sx < -30 || sx > w + 30 || sy < -6 || sy > h + 20) { lb.el.classList.add('s3-off'); continue; }
      var halfW = ((lb.el.offsetWidth || 96) / 2) + 6;
      sx = clamp(sx, halfW, w - halfW);
      sy = clamp(sy, 96, h - 16);
      cands.push({ lb: lb, sx: sx, sy: sy, dist: dist });
    }
    // nearest labels win when two would overlap
    cands.sort(function (a, b) { return a.dist - b.dist; });
    var placed = [];
    for (var c = 0; c < cands.length; c++) {
      var cd = cands[c];
      var hit = false;
      for (var p = 0; p < placed.length; p++) {
        if (Math.abs(cd.sx - placed[p].sx) < 102 && Math.abs(cd.sy - placed[p].sy) < 34) { hit = true; break; }
      }
      if (hit) { cd.lb.el.classList.add('s3-off'); continue; }
      placed.push(cd);
      cd.lb.el.classList.remove('s3-off');
      cd.lb.el.style.transform = 'translate3d(' + cd.sx.toFixed(1) + 'px,' + cd.sy.toFixed(1) + 'px,0) translate(-50%,-100%)';
      cd.lb.el.style.zIndex = String(200 - Math.round(cd.dist * 4));
      cd.lb.el.classList.toggle('s3-near', cd.dist < (cd.lb.kind === 'store' ? STORE_RADIUS : NPC_RADIUS));
    }
  }

  function update(dt, dtReal) {
    S.clock += dt;
    if (S.inputEnabled) updatePlayer(dt);
    else if (S.player) animateCharacter(S.player, dt, S.clock, false, 0);
    updateNpcs(dt);
    updateNear();
    updateCamera(dt);
    updateAmbient(dt);
    updateLabels();
  }

  function frame(now) {
    if (!S.active || !S.ok) { S.raf = 0; return; }
    S.raf = global.requestAnimationFrame(frame);
    if (!S.lastT) S.lastT = now;
    var dt = Math.min(0.05, (now - S.lastT) / 1000);
    S.lastT = now;
    S.frameNo = (S.frameNo || 0) + 1;
    update(dt, dt);
    // static sun shadow: refresh every other frame — halves the shadow pass and is invisible at 30–60 fps
    if (S.renderer.shadowMap) {
      S.renderer.shadowMap.autoUpdate = false;
      if (S.frameNo % 2 === 1) S.renderer.shadowMap.needsUpdate = true;
    }
    S.renderer.render(S.scene, S.camera);
  }
  function startLoop() {
    if (S.raf || !S.ok) return;
    S.lastT = 0;
    S.raf = global.requestAnimationFrame(frame);
  }
  function stopLoop() {
    if (S.raf) { global.cancelAnimationFrame(S.raf); S.raf = 0; }
  }

  /* ============================================================
     PUBLIC STATE / API
     ============================================================ */

  function updateXpHud() {
    if (S.dom && S.dom.xp) S.dom.xp.textContent = '⭐ ' + (S.xp || 0) + ' XP';
  }

  function setCleared(map) {
    S.cleared = map || {};
    S.storeObjs.forEach(function (so) {
      var done = !!S.cleared[so.id];
      var m = S.beaconMats[so.id];
      if (!m) return;
      var col = done ? 0x34d399 : hexFromStore(so.id);
      m.mat.color.setHex(col);
      m.glow.material.color.setHex(col);
      m.ring.color.setHex(col);
      // update the store label text
      S.labels.forEach(function (lb) {
        if (lb.kind === 'store' && lb.id === so.id) {
          var ko = so.venue.ko || so.venue.name;
          lb.el.innerHTML = '<b>' + (done ? '✓ ' : '') + ko + '</b><small>' + (done ? 'cleared · enter ⏎' : 'enter ⏎') + '</small>';
          lb.el.classList.toggle('s3-cleared', done);
        }
      });
    });
  }
  function hexFromStore(id) {
    for (var i = 0; i < STORES.length; i++) if (STORES[i].id === id) return STORES[i].accentHex;
    return 0xffffff;
  }
  function setMet(map) {
    S.met = map || {};
    S.npcs.forEach(function (no) {
      var met = !!S.met[no.id];
      no.met = met;
      S.labels.forEach(function (lb) {
        if (lb.kind === 'npc' && lb.id === no.id) {
          lb.el.innerHTML = '<b>' + (met ? '✓ ' : '') + no.def.emoji + ' ' + no.def.ko + '</b><small>' + (met ? 'greeted' : no.def.role) + '</small>';
          lb.el.classList.toggle('s3-met', met);
        }
      });
    });
  }
  function setXp(n) { S.xp = n || 0; updateXpHud(); }
  function setActive(on) {
    S.active = !!on;
    if (S.ok) {
      if (S.active) { resize(); startLoop(); }
      else stopLoop();
    }
  }
  function setInputEnabled(on) {
    S.inputEnabled = !!on;
    if (!on) { S.keys = {}; S.dpad = {}; cancelTapTarget(); }
  }
  function setSheetBlocked(on) { S.sheetBlocked = !!on; }
  function teleport(x, z) {
    var p = clampToWalk(x, z);
    S.pos.x = p.x; S.pos.z = p.z;
    S.cam.tx = p.x; S.cam.tz = p.z;
    cancelTapTarget();
    if (S.player) S.player.group.position.set(p.x, 0, p.z);
    if (S.ok) {
      update(0.016, 0.016);
      if (S.renderer.shadowMap) S.renderer.shadowMap.needsUpdate = true;
      S.renderer.render(S.scene, S.camera);
    }
    return { x: p.x, z: p.z };
  }
  function getState() {
    return {
      ok: !!S.ok,
      webgl: !!(S.renderer && S.renderer.getContext && S.renderer.getContext()),
      mounted: !!S.mounted,
      fallback: !!S.fallback,
      active: !!S.active,
      inputEnabled: !!S.inputEnabled,
      pos: { x: Math.round(S.pos.x * 100) / 100, z: Math.round(S.pos.z * 100) / 100 },
      facing: S.facing,
      target: S.target ? { x: S.target.x, z: S.target.z } : null,
      moving: !!S.target || !!(S.keys.up || S.keys.down || S.keys.left || S.keys.right || S.dpad.up || S.dpad.down || S.dpad.left || S.dpad.right),
      near: { store: S.near.store, npc: S.near.npc },
      cam: { az: Math.round(S.cam.az * 1000) / 1000, el: Math.round(S.cam.el * 1000) / 1000, dist: Math.round(S.cam.dist * 100) / 100 },
      counts: { stores: S.storeObjs.length, npcs: S.npcs.length, labels: S.labels.length },
      bounds: { w: S.bounds.w, h: S.bounds.h },
      frames: S.frameNo || 0,
      xp: S.xp,
      drawing: !!(S.renderer && S.renderer.info && S.renderer.info.render && S.renderer.info.render.triangles > 0),
      render: (S.renderer && S.renderer.info) ? {
        calls: S.renderer.info.render.calls,
        triangles: S.renderer.info.render.triangles,
        geometries: S.renderer.info.memory.geometries,
        textures: S.renderer.info.memory.textures
      } : null
    };
  }

  global.Seoul3D = {
    isSupported: isWebGLAvailable,
    mount: mount,
    setActive: setActive,
    setInputEnabled: setInputEnabled,
    setSheetBlocked: setSheetBlocked,
    setCleared: setCleared,
    setMet: setMet,
    setXp: setXp,
    resetCamera: resetCamera,
    teleport: teleport,
    getState: getState,
    _stores: STORES
  };

})(typeof window !== 'undefined' ? window : this);
