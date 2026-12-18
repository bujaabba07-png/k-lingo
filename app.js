/* ============================================================
   K-Lingo · app.js — views, state, chat, review, singer, PWA
   ============================================================ */

(function () {
  'use strict';

  /* ---------------- small helpers ---------------- */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    return Math.floor(sec / 60) + ':' + pad(Math.floor(sec % 60));
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* ---------------- persistence ---------------- */

  var STORE = { progress: 'klingo.progress.v1', mistakes: 'klingo.mistakes.v1', prefs: 'klingo.prefs.v1' };

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var val = JSON.parse(raw);
      return val == null ? fallback : val;
    } catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode / quota */ }
  }

  var progress = Object.assign({ cleared: {}, learned: {}, saved: {}, quiz: {}, met: {}, xp: 0 }, loadJSON(STORE.progress, {}));
  if (!progress.cleared) progress.cleared = {};
  if (!progress.learned) progress.learned = {};
  if (!progress.saved) progress.saved = {};
  if (!progress.quiz) progress.quiz = {};
  if (!progress.met) progress.met = {};
  if (typeof progress.xp !== 'number') progress.xp = 0;

  var prefs = Object.assign({ showEnglish: true, showSuggestions: true }, loadJSON(STORE.prefs, {}));

  var mistakes = loadJSON(STORE.mistakes, []);
  if (!Array.isArray(mistakes)) mistakes = [];

  function saveProgress() { saveJSON(STORE.progress, progress); }
  function savePrefs() { saveJSON(STORE.prefs, prefs); }
  function saveMistakes() { saveJSON(STORE.mistakes, mistakes); }

  /* ---------------- session state ---------------- */

  var session = {
    venue: null,
    stageId: null,
    history: [],
    stepsDone: [],
    corrections: [],
    turns: 0,
    ended: false,
    busy: false,
    freeChat: false,
    suggestions: null
  };

  var mapBuilt = false;
  var s3Mounted = false;
  var npcSession = {
    npc: null,
    stageId: null,
    history: [],
    corrections: [],
    turns: 0,
    busy: false,
    ended: false,
    xpEarned: 0,
    suggestions: null
  };

  var view = 'map';
  var streetView = { filter: 'all', open: {}, quiz: {} };

  var TAB_META = [
    { id: 'map', label: 'Myeongdong', short: 'Map', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>' },
    { id: 'street', label: 'Street Korean', short: 'Street', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12.5h5"/></svg>' },
    { id: 'sing', label: 'Sing Arirang', short: 'Sing', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>' },
    { id: 'review', label: 'Review', short: 'Review', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v16l-3.5-2.2L12 20l-3.5-2.2L5 20z"/><path d="M9 9h6M9 12.5h4"/></svg>' }
  ];

  var SHORT_LABEL = { gs25: 'GS25', cafe: 'Seoul Cafe', bunsik: 'Bunsik', hotel: 'Hotel' };

  /* ---------------- toast ---------------- */

  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  /* ---------------- speech (listen) ---------------- */

  function speak(text, btn) {
    if (!text) return;
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      toast(APP_COPY.noVoice);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR';
      u.rate = 0.9;
      u.pitch = 1;
      var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      var ko = null;
      for (var i = 0; i < voices.length; i++) { if (/^ko([-_]|$)/i.test(voices[i].lang)) { ko = voices[i]; break; } }
      if (ko) { u.voice = ko; }
      if (btn) {
        btn.classList.add('speaking');
        var done = function () { btn.classList.remove('speaking'); };
        u.onend = done; u.onerror = done;
      }
      window.speechSynthesis.speak(u);
    } catch (err) {
      if (btn) btn.classList.remove('speaking');
    }
  }

  /* =========================================================
     NAVIGATION
     ========================================================= */

  function renderNav() {
    $('#tabbar').innerHTML = TAB_META.map(function (t) {
      return '<button class="tab" data-nav="' + t.id + '" type="button" aria-label="' + t.label + '">' + t.icon + '<span>' + t.short + '</span><i class="tab-dot"></i></button>';
    }).join('');
    $('#railNav').innerHTML = TAB_META.map(function (t) {
      return '<button class="rail-item" data-nav="' + t.id + '" type="button">' + t.icon + '<span>' + t.label + '</span></button>';
    }).join('');
  }

  function syncNav() {
    $$('[data-nav]').forEach(function (b) {
      var active = b.getAttribute('data-nav') === view;
      if (b.classList.contains('tab')) b.classList.toggle('active', active);
      if (b.classList.contains('rail-item')) b.classList.toggle('active', active);
      if (b.classList.contains('tab')) b.setAttribute('aria-current', active ? 'page' : 'false');
    });
  }

  function showView(id) {
    view = id;
    $('#view-store').hidden = true;
    ['map', 'street', 'sing', 'review'].forEach(function (v) {
      var el = $('#view-' + v);
      if (el) el.hidden = (v !== id);
    });
    if (id === 'map') renderMap();
    if (id === 'street') renderStreet();
    if (id === 'sing') { ensureSinger(); refreshSinger(); }
    if (id === 'review') renderReviewView();
    if (window.Seoul3D && s3Mounted) {
      try { Seoul3D.setActive(id === 'map'); } catch (e) {}
    }
    syncNav();
    updateRailStats();
    var main = $('#main');
    if (main) main.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function updateRailStats() {
    var learned = Object.keys(progress.learned).filter(function (k) { return progress.learned[k]; }).length;
    var cleared = Object.keys(progress.cleared).filter(function (k) { return progress.cleared[k]; }).length;
    var a = $('#railLearned'), b = $('#railCleared');
    if (a) a.textContent = learned;
    if (b) b.textContent = cleared;
  }

  /* =========================================================
     MAP VIEW — Myeongdong
     ========================================================= */

  function venueCardHTML(v) {
    var done = !!progress.cleared[v.id];
    return '<button class="venue-card" data-venue="' + v.id + '" type="button" aria-label="Enter ' + esc(v.name) + '">' +
      '<span class="venue-thumb"><img src="' + v.photo + '" alt="' + esc(v.photoAlt) + '" loading="lazy">' +
      (done ? '<span class="thumb-badge">✓ CLEARED</span>' : '') + '</span>' +
      '<span class="venue-body">' +
      '<span class="venue-kicker">' + esc(v.category) + '</span>' +
      '<span class="venue-name">' + esc(v.name) + '</span>' +
      '<span class="venue-ko">' + esc(v.ko) + ' · ' + esc(v.rom) + '</span>' +
      '<span class="venue-mission">' + esc(v.mission) + '</span>' +
      '<span class="venue-foot"><span class="clerk-mini"><img src="' + v.clerk.avatar + '" alt=""> with ' + esc(v.clerk.name) + '</span>' +
      '<span class="enter-btn">Step inside →</span></span>' +
      '</span></button>';
  }

  function renderMap() {
    if (!mapBuilt) {
      mapBuilt = true;
      $('#view-map').innerHTML =
        '<div class="map-hero">' +
          '<div class="eyebrow">Seoul · Myeongdong 8-gil · 3D street</div>' +
          '<h1>Real Korean, <span>on the street.</span></h1>' +
          '<p>' + 'Walk the 3D street, say hi to people you meet, and step into real Seoul shops.' + '</p>' +
        '</div>' +
        '<div class="s3-host" id="street3dHost" aria-label="3D Seoul street"></div>' +
        '<div class="street-tip">' +
          '<span>🕹️ Tap the street, D-pad or WASD to walk</span>' +
          '<span>👋 Walk up to someone and say hi</span>' +
          '<span>🚪 Walk to a door and step inside</span>' +
        '</div>' +
        '<div class="list-head"><h2>Step inside a shop</h2><span>or tap a storefront in the 3D street</span></div>' +
        '<div class="venue-list" id="venueList"></div>' +
        '<div class="stat-strip" id="statStrip"></div>';
      refreshMap();
      initStreet3D();
    } else {
      refreshMap();
    }
  }

  function initStreet3D() {
    var host = $('#street3dHost');
    if (!host) return;
    if (!window.Seoul3D || !Seoul3D.mount) {
      host.innerHTML = '<div class="s3-fallback-note"><b>🌃 3D street unavailable</b><span>Use the shop cards below — everything still works.</span></div>';
      return;
    }
    s3Mounted = true;
    try {
      Seoul3D.mount(host, {
        venues: VENUES,
        npcs: (typeof STREET_NPCS !== 'undefined' ? STREET_NPCS : []),
        cleared: progress.cleared,
        met: progress.met,
        xp: progress.xp || 0,
        active: view === 'map',
        onEnterVenue: function (id) { enterVenue(id); },
        onGreetNpc: function (id) { openNpcSheet(id); }
      });
    } catch (err) {
      host.innerHTML = '<div class="s3-fallback-note"><b>🌃 3D street could not start</b><span>' + esc(err && err.message ? err.message : 'unknown error') + ' — use the shop cards below.</span></div>';
    }
  }

  function refreshMap() {
    var learned = Object.keys(progress.learned).filter(function (k) { return progress.learned[k]; }).length;
    var cleared = Object.keys(progress.cleared).filter(function (k) { return progress.cleared[k]; }).length;
    var savedCount = Object.keys(progress.saved).filter(function (k) { return progress.saved[k]; }).length;
    var metCount = Object.keys(progress.met || {}).filter(function (k) { return progress.met[k]; }).length;

    var list = $('#venueList');
    if (list) list.innerHTML = VENUES.map(venueCardHTML).join('');
    var strip = $('#statStrip');
    if (strip) {
      strip.innerHTML =
        '<div class="stat-tile"><b>' + cleared + '/4</b><span>places cleared</span></div>' +
        '<div class="stat-tile"><b>' + metCount + '/4</b><span>people greeted</span></div>' +
        '<div class="stat-tile"><b>' + learned + '/24</b><span>street phrases learned</span></div>' +
        '<div class="stat-tile"><b>' + (progress.xp || 0) + '</b><span>⭐ XP from street chats</span></div>';
    }
    if (s3Mounted && window.Seoul3D) {
      try {
        Seoul3D.setCleared(progress.cleared);
        Seoul3D.setMet(progress.met || {});
        Seoul3D.setXp(progress.xp || 0);
      } catch (e) {}
    }
    updateRailStats();
  }

  /* =========================================================
     STORE VIEW — photo + avatars + real conversation
     ========================================================= */

  function enterVenue(id) {
    var venue = null;
    for (var i = 0; i < VENUES.length; i++) { if (VENUES[i].id === id) venue = VENUES[i]; }
    if (!venue) return;

    session = {
      venue: venue,
      stageId: venue.startStage,
      history: [],
      stepsDone: venue.missionSteps.map(function () { return false; }),
      corrections: [],
      turns: 0,
      ended: false,
      busy: false,
      freeChat: false,
      suggestions: null
    };

    // pause the 3D street loop while the shop overlay is open (player position is kept)
    if (window.Seoul3D && s3Mounted) {
      try { Seoul3D.setInputEnabled(false); Seoul3D.setActive(false); } catch (e) {}
    }

    // static visuals
    var photo = $('#storePhoto');
    photo.src = venue.photo;
    photo.alt = venue.photoAlt;
    $('#photoCredit').textContent = 'Real photo · ' + venue.credit.author + ' · ' + venue.credit.license + ' · ' + venue.credit.source;
    $('#storeKind').textContent = venue.category + ' · with ' + venue.clerk.name + ' (' + venue.clerk.ko + ')';
    $('#storeName').textContent = venue.name;
    $('#storeKo').textContent = venue.ko + ' · ' + venue.rom;
    $('#clerkAvatar').src = venue.clerk.avatar;
    $('#clerkAvatar').alt = venue.clerk.name + ' (' + venue.clerk.ko + '), ' + venue.clerk.role;
    $('#clerkName').textContent = venue.clerk.name + ' (' + venue.clerk.ko + ')';
    $('#clerkRole').textContent = venue.clerk.role;
    $('#missionText').textContent = venue.mission;

    // clerk greeting
    session.history.push({ role: 'clerk', ko: venue.intro.ko, rom: venue.intro.rom, en: venue.intro.en });

    applyComposerPrefs();
    setComposerDisabled(false);
    updateStoreHeader();
    renderMission();
    renderChat();
    renderChips();
    scrollChat();

    $('#view-store').hidden = false;
    $$('.view').forEach(function (v) { v.hidden = true; });
    $('#view-store').scrollTop = 0;
    updateAiBadge();
  }

  function leaveStore() {
    closeReview();
    $('#view-store').hidden = true;
    session.venue = null;
    showView('map');
    // showView('map') resumes the 3D loop at the exact same spot on the street
    if (window.Seoul3D && s3Mounted) {
      try { Seoul3D.setInputEnabled(true); } catch (e) {}
    }
  }

  function updateStoreHeader() {
    var n = session.corrections.length;
    $('#corrCount').textContent = n;
    var badge = $('#aiBadge');
    updateAiBadge();
    if (badge) badge.textContent = AIClient.isLive() ? ('Live AI · ' + (AIClient.config().model || AIClient.config().provider)) : 'Offline engine';
  }

  function updateAiBadge() {
    var badge = $('#aiBadge');
    if (!badge) return;
    var live = AIClient.isLive();
    badge.classList.toggle('live', live);
    badge.textContent = live ? ('Live AI · ' + (AIClient.config().model || AIClient.config().provider)) : 'Offline engine';
  }

  function renderMission() {
    var v = session.venue;
    if (!v) return;
    var firstOpen = -1;
    for (var i = 0; i < v.missionSteps.length; i++) { if (!session.stepsDone[i]) { firstOpen = i; break; } }
    $('#missionSteps').innerHTML = v.missionSteps.map(function (s, i) {
      var done = !!session.stepsDone[i];
      var cur = (i === firstOpen);
      return '<li class="' + (done ? 'done' : '') + (cur ? ' current' : '') + '"><span class="ms-dot">' + (done ? '✓' : (i + 1)) + '</span>' + esc(s) + '</li>';
    }).join('');
  }

  function markStep(i) {
    if (typeof i !== 'number') return;
    if (i < 0 || i >= session.stepsDone.length) return;
    if (!session.stepsDone[i]) { session.stepsDone[i] = true; renderMission(); }
  }

  function renderChat() {
    var v = session.venue;
    if (!v) return;
    var log = $('#chatLog');
    var html = session.history.map(function (m) {
      if (m.role === 'clerk') {
        return '<div class="msg msg-clerk">' +
          '<img class="msg-avatar" src="' + v.clerk.avatar + '" alt="' + esc(v.clerk.name) + '">' +
          '<div class="bubble">' +
            '<div class="b-ko">' + esc(m.ko) + '</div>' +
            (m.rom ? '<div class="b-rom">' + esc(m.rom) + '</div>' : '') +
            (m.en ? '<div class="b-en">' + esc(m.en) + '</div>' : '') +
            '<div class="b-meta"><button class="mini-speak" type="button" data-speak="' + esc(m.ko) + '">🔊 Listen</button></div>' +
          '</div></div>';
      }
      if (m.role === 'user') {
        var verdict = '';
        if (m.verdict === 'ok') verdict = '<div class="msg-verdict ok">✓ Natural</div>';
        else if (m.verdict === 'fix') verdict = '<div class="msg-verdict fix">✎ Corrected below</div>';
        return '<div class="msg msg-user"><div class="bubble">' +
          '<div class="b-ko">' + esc(m.text) + '</div>' + verdict +
          '</div></div>';
      }
      if (m.role === 'correction') {
        return '<div class="corr-card">' +
          '<img class="msg-avatar" src="' + v.clerk.avatar + '" alt="">' +
          '<div class="corr-bubble">' +
            '<div class="corr-title">✎ Better way to say it <span class="tag">' + esc(m.tag) + '</span></div>' +
            '<div class="corr-wrong">' + esc(m.wrong) + '</div>' +
            '<div class="corr-arrow">↓ say this instead</div>' +
            '<div class="corr-natural">' + esc(m.natural) + '</div>' +
            '<div class="corr-why">' + esc(m.why) + '</div>' +
            '<div class="corr-saved">✓ Saved to your Review list · <button class="mini-speak" type="button" data-speak="' + esc(m.natural) + '">🔊 Listen</button></div>' +
          '</div></div>';
      }
      if (m.role === 'note') {
        return '<div class="note-card">' +
          '<img class="msg-avatar" src="' + v.clerk.avatar + '" alt="">' +
          '<div class="note-bubble">' +
            '<div class="n-label">Try it in Korean</div>' +
            '<div class="n-ko">' + esc(m.natural) + '</div>' +
            '<div class="n-why">' + esc(m.why) + '</div>' +
          '</div></div>';
      }
      return '';
    }).join('');

    if (session.ended) {
      var allDone = session.stepsDone.length > 0 && session.stepsDone.every(Boolean);
      html += '<div class="ended-banner"><span>' + (allDone ? 'Mission complete — nice work!' : 'Conversation finished.') + '</span>' +
        '<button class="pill mint" type="button" data-action="resume-chat">💬 Keep chatting</button>' +
        '<button class="primary" type="button" data-action="open-review">Correction &amp; review</button></div>';
    }
    log.innerHTML = html;
    log.classList.toggle('hide-en', !prefs.showEnglish);
  }

  function scrollChat() {
    var log = $('#chatLog');
    if (log) log.scrollTop = log.scrollHeight;
  }

  function showTyping(on) {
    var log = $('#chatLog');
    var old = $('#typingIndicator');
    if (old) old.remove();
    if (!on || !session.venue) return;
    var div = document.createElement('div');
    div.id = 'typingIndicator';
    div.className = 'msg msg-clerk';
    div.innerHTML = '<img class="msg-avatar" src="' + session.venue.clerk.avatar + '" alt=""><div class="bubble typing-bubble"><i></i><i></i><i></i></div>';
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  function renderChips() {
    var box = $('#chips');
    if (!session.venue || session.ended || !prefs.showSuggestions || session.busy) { box.innerHTML = ''; return; }
    var stage = session.venue.stages[session.stageId];
    var items = null;
    if (stage && stage.options && stage.options.length) {
      items = stage.options.map(function (o) {
        return { chip: o.chip || o.say.ko, en: o.say.en || '' };
      });
    } else {
      // Free-chat mode: show AI suggestions or the venue's free-talk starters
      items = (session.suggestions && session.suggestions.length) ? session.suggestions
        : ((session.venue.freeTalk && session.venue.freeTalk.suggest) || []);
    }
    if (!items || !items.length) { box.innerHTML = ''; return; }
    box.innerHTML = items.map(function (o) {
      var text = o.chip || o.ko || '';
      var en = o.en || '';
      return '<button class="chip" type="button" data-chip="' + esc(text) + '">' +
        '<span class="chip-ko">' + esc(text) + '</span>' +
        '<span class="chip-en">' + esc(en) + '</span></button>';
    }).join('');
  }

  function setComposerDisabled(disabled) {
    var input = $('#chatInput');
    var send = $('#btnSend');
    if (input) input.disabled = disabled || session.ended;
    if (send) send.disabled = disabled || session.ended;
    var ph = session.ended ? 'Conversation finished — open your review below.' : 'Type in Korean… (or tap a suggestion)';
    if (input) input.placeholder = ph;
  }

  function applyComposerPrefs() {
    $('#toggleSuggest').textContent = 'Suggestions: ' + (prefs.showSuggestions ? 'on' : 'off');
    $('#toggleSuggest').setAttribute('aria-pressed', String(prefs.showSuggestions));
    $('#toggleEnglish').textContent = 'English: ' + (prefs.showEnglish ? 'on' : 'off');
    $('#toggleEnglish').setAttribute('aria-pressed', String(prefs.showEnglish));
    var log = $('#chatLog');
    if (log) log.classList.toggle('hide-en', !prefs.showEnglish);
  }

  /* ---------------- conversation turn ---------------- */

  function recordMistake(corr, venueId) {
    var nat = (corr.natural || '').trim();
    if (!nat) return;
    var vid = venueId || (session.venue ? session.venue.id : 'street');
    var found = null;
    for (var i = 0; i < mistakes.length; i++) { if (mistakes[i].natural === nat) { found = mistakes[i]; break; } }
    if (found) {
      found.count = (found.count || 1) + 1;
      found.wrong = corr.wrong || found.wrong;
      found.why = corr.why || found.why;
      found.tag = corr.tag || found.tag;
      found.venue = vid;
      found.lastAt = new Date().toISOString();
    } else {
      mistakes.unshift({
        id: uid(),
        wrong: corr.wrong || '',
        natural: nat,
        why: corr.why || '',
        tag: corr.tag || 'natural',
        venue: vid,
        count: 1,
        lastAt: new Date().toISOString()
      });
    }
    if (mistakes.length > 60) mistakes = mistakes.slice(0, 60);
    saveMistakes();
  }

  async function sendUserText(rawText) {
    if (!session.venue || session.busy || session.ended) return;
    var text = (rawText || '').trim();
    if (!text) return;

    session.busy = true;
    session.turns += 1;
    setComposerDisabled(true);

    var userEntry = { role: 'user', text: text, verdict: 'pending' };
    session.history.push(userEntry);
    renderChat();
    renderChips();
    scrollChat();
    showTyping(true);

    var dialogueSoFar = session.history.slice(0, -1).filter(function (h) { return h.role === 'clerk' || h.role === 'user'; });
    var payload = {
      venue: session.venue,
      stageId: session.stageId,
      userText: text,
      history: dialogueSoFar,
      missionProgress: session.stepsDone.slice(),
      turn: session.turns,
      freeChat: !!session.freeChat
    };

    var res;
    try {
      res = await AIClient.respond(payload);
    } catch (err) {
      res = OfflineEngine.respond(payload);
    }

    showTyping(false);

    userEntry.verdict = res.correction ? 'fix' : (res.accepted ? 'ok' : 'retry');
    if (res.say) userEntry.say = res.say;
    if (res.correction) userEntry.natural = res.correction.natural;

    if (res.accepted && typeof res.step === 'number') markStep(res.step);
    if (res.correction) {
      session.corrections.push(res.correction);
      session.history.push({
        role: 'correction',
        wrong: res.correction.wrong,
        natural: res.correction.natural,
        why: res.correction.why,
        tag: res.correction.tag
      });
      recordMistake(res.correction);
    }
    if (res.note) session.history.push({ role: 'note', natural: res.note.natural, why: res.note.why });

    if (res.npc && res.npc.ko) {
      session.history.push({ role: 'clerk', ko: res.npc.ko, rom: res.npc.rom || '', en: res.npc.en || '' });
    }

    session.suggestions = res.suggestions && res.suggestions.length ? res.suggestions : null;
    if (res.nextStage) session.stageId = res.nextStage;
    else if (res.end) session.stageId = null;
    if (res.end) {
      session.ended = true;
      session.freeChat = false;
      var allDone = session.stepsDone.length > 0 && session.stepsDone.every(Boolean);
      if (allDone) progress.cleared[session.venue.id] = true;
      saveProgress();
    }

    if (res.liveError) toast('Live AI unreachable — the offline engine answered.');

    session.busy = false;
    setComposerDisabled(false);
    updateStoreHeader();
    renderChat();
    renderChips();
    renderMission();
    scrollChat();
    updateRailStats();

    if (session.ended) {
      setTimeout(function () {
        if (session.ended && session.venue && !$('#view-store').hidden) openReview(true);
      }, 1000);
    }
  }

  /* =========================================================
     CORRECTION & REVIEW SHEET
     ========================================================= */

  function reviewCorrectionHTML(c) {
    return '<div class="mistake">' +
      '<div class="mk-meta"><span class="tag">' + esc(c.tag) + '</span><span class="mk-count">saved ✓</span></div>' +
      '<div class="mk-wrong">' + esc(c.wrong) + '</div>' +
      '<div class="mk-arrow">↓ natural Korean</div>' +
      '<div class="mk-natural">' + esc(c.natural) + '</div>' +
      '<p class="mk-why">' + esc(c.why) + '</p>' +
      '<button class="speak-btn" type="button" data-speak="' + esc(c.natural) + '" aria-label="Listen">🔊</button>' +
      '</div>';
  }

  function openReview(auto) {
    var v = session.venue;
    if (!v) return;
    var stepsDone = session.stepsDone.filter(Boolean).length;
    var totalSteps = session.stepsDone.length;
    var allDone = stepsDone === totalSteps;
    var corr = session.corrections;

    var avatar = $('#rvAvatar');
    avatar.src = v.clerk.avatar;
    avatar.alt = v.clerk.name;
    avatar.style.display = '';

    $('#rvTitle').textContent = session.ended
      ? (allDone ? 'Mission complete!' : 'Good effort — here’s your review')
      : 'Correction & review';
    $('#rvSub').textContent = v.name + ' · with ' + v.clerk.name + ' (' + v.clerk.ko + ')' + (auto ? ' · conversation ended' : '');

    var body = '';
    body += '<div class="rv-summary">' +
      '<div class="rv-tile"><b>' + session.turns + '</b><span>messages sent</span></div>' +
      '<div class="rv-tile"><b>' + corr.length + '</b><span>corrections</span></div>' +
      '<div class="rv-tile"><b>' + stepsDone + '/' + totalSteps + '</b><span>mission steps</span></div>' +
      '</div>';

    body += '<div class="rv-label">Corrections · saved automatically</div>';
    if (corr.length === 0) {
      body += '<div class="rv-clean">No corrections needed — every line you sent was natural Korean. 🎉</div>';
    } else {
      body += corr.map(reviewCorrectionHTML).join('');
    }

    // phrases used in this conversation (canonical model lines)
    var seen = {};
    var phrases = [];
    session.history.forEach(function (h) {
      if (h.role === 'user' && h.say && !seen[h.say.ko]) { seen[h.say.ko] = true; phrases.push(h.say); }
    });
    if (phrases.length) {
      body += '<div class="rv-label">Phrases from this conversation</div>';
      body += phrases.slice(-5).map(function (s) {
        return '<div class="rv-phrase"><span class="p-ko">' + esc(s.ko) + '<span class="p-en">' + esc(s.en) + ' · ' + esc(s.rom) + '</span></span>' +
          '<button class="speak-btn" type="button" data-speak="' + esc(s.ko) + '" aria-label="Listen">🔊</button></div>';
      }).join('');
    }

    if (session.ended && !allDone) {
      var nextStep = '';
      for (var i = 0; i < v.missionSteps.length; i++) { if (!session.stepsDone[i]) { nextStep = v.missionSteps[i]; break; } }
      if (nextStep) body += '<div class="rv-next"><strong>Next visit, try:</strong> ' + esc(nextStep) + ' — ' + esc(v.clerk.name) + ' will be happy to help.</div>';
    }
    if (!session.ended) {
      body += '<div class="rv-next">Nothing is lost if you close this — keep chatting and more corrections will appear here as you go.</div>';
    }

    $('#rvBody').innerHTML = body;
    $('#rvContinue').textContent = session.ended ? 'Back to Myeongdong' : 'Keep chatting';
    $('#rvFinish').textContent = session.ended ? 'Save & finish' : 'Close';
    var keep = $('#rvKeepChat');
    if (keep) keep.hidden = !session.ended;
    $('#reviewSheet').hidden = false;
  }

  function closeReview() {
    $('#reviewSheet').hidden = true;
  }

  // After a mission ends, let the learner keep talking freely with the clerk.
  function resumeChat() {
    if (!session.venue) return;
    session.ended = false;
    session.freeChat = true;
    session.stageId = null;
    session.suggestions = null;
    setComposerDisabled(false);
    updateStoreHeader();
    renderChat(); renderChips(); renderMission(); scrollChat();
    var input = $('#chatInput');
    if (input) input.focus();
  }

  /* =========================================================
     STREET NPC ENCOUNTER — quick real-life Korean chat
     ========================================================= */

  var NPC_FREE_CHIPS = [
    { chip: '오늘 날씨 진짜 좋네요!', en: 'The weather is really nice today!' },
    { chip: '이 근처 맛집 아세요?', en: 'Do you know a good restaurant nearby?' },
    { chip: '한국어를 공부하고 있어요', en: 'I am studying Korean' },
    { chip: '좋은 하루 보내세요!', en: 'Have a nice day!' }
  ];

  function findNpc(id) {
    var list = (typeof STREET_NPCS !== 'undefined') ? STREET_NPCS : [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function openNpcSheet(npcId) {
    var npc = findNpc(npcId);
    if (!npc) return;
    closeReview();
    npcSession = {
      npc: npc,
      stageId: npc.startStage || null,
      history: [{ role: 'npc', ko: npc.intro.ko, rom: npc.intro.rom, en: npc.intro.en }],
      corrections: [],
      turns: 0,
      busy: false,
      ended: false,
      xpEarned: 0,
      suggestions: null
    };

    var av = $('#npcAvatar');
    av.textContent = npc.emoji || '😊';
    av.style.background = 'linear-gradient(135deg,' + npc.color + ',#1d2747)';
    $('#npcTitle').textContent = npc.ko + ' (' + npc.name + ')';
    $('#npcSub').textContent = npc.role + ' · ' + npc.tagline;
    $('#npcLog').classList.toggle('hide-en', !prefs.showEnglish);
    $('#npcToggleEnglish').textContent = 'English: ' + (prefs.showEnglish ? 'on' : 'off');
    $('#npcToggleEnglish').setAttribute('aria-pressed', String(prefs.showEnglish));
    updateNpcXp();
    renderNpcChat();
    renderNpcChips();
    $('#npcInput').value = '';
    $('#npcInput').disabled = false;
    $('#npcSend').disabled = false;
    $('#npcInput').placeholder = 'Type anything in Korean… (or tap a reply)';
    $('#npcDone').textContent = npcSession.ended ? 'Finish ✓' : 'Finish & collect XP';
    $('#npcSheet').hidden = false;
    $('#npcSheet').scrollTop = 0;
    if (window.Seoul3D && s3Mounted) {
      try { Seoul3D.setInputEnabled(false); Seoul3D.setSheetBlocked(true); } catch (e) {}
    }
    setTimeout(function () { try { $('#npcInput').focus({ preventScroll: true }); } catch (e) {} }, 60);
  }

  function closeNpcSheet() {
    $('#npcSheet').hidden = true;
    npcSession.busy = false;
    if (window.Seoul3D && s3Mounted) {
      try { Seoul3D.setInputEnabled(true); Seoul3D.setSheetBlocked(false); } catch (e) {}
    }
  }

  function updateNpcXp() {
    var el = $('#npcXp');
    if (!el) return;
    el.textContent = '⭐ ' + (progress.xp || 0) + ' XP' + (npcSession.xpEarned ? ' (+' + npcSession.xpEarned + ' this chat)' : '');
  }

  function renderNpcChat() {
    var npc = npcSession.npc;
    if (!npc) return;
    var log = $('#npcLog');
    var html = npcSession.history.map(function (m) {
      if (m.role === 'npc') {
        return '<div class="npc-msg npc-them">' +
          '<span class="npc-mini-avatar" style="background:' + npc.color + '">' + (npc.emoji || '😊') + '</span>' +
          '<div class="npc-bubble">' +
            '<div class="b-ko">' + esc(m.ko) + '</div>' +
            (m.rom ? '<div class="b-rom">' + esc(m.rom) + '</div>' : '') +
            (m.en ? '<div class="b-en">' + esc(m.en) + '</div>' : '') +
            '<div class="b-meta"><button class="mini-speak" type="button" data-speak="' + esc(m.ko) + '">🔊 Listen</button></div>' +
          '</div></div>';
      }
      if (m.role === 'user') {
        var v = '';
        if (m.verdict === 'ok') v = '<div class="msg-verdict ok">✓ Natural</div>';
        else if (m.verdict === 'fix') v = '<div class="msg-verdict fix">✎ Corrected below</div>';
        return '<div class="npc-msg npc-me"><div class="npc-bubble"><div class="b-ko">' + esc(m.text) + '</div>' + v + '</div></div>';
      }
      if (m.role === 'correction') {
        return '<div class="corr-card npc-corr">' +
          '<span class="npc-mini-avatar" style="background:' + npc.color + '">' + (npc.emoji || '😊') + '</span>' +
          '<div class="corr-bubble">' +
            '<div class="corr-title">✎ Better way to say it <span class="tag">' + esc(m.tag) + '</span></div>' +
            '<div class="corr-wrong">' + esc(m.wrong) + '</div>' +
            '<div class="corr-arrow">↓ say this instead</div>' +
            '<div class="corr-natural">' + esc(m.natural) + '</div>' +
            '<div class="corr-why">' + esc(m.why) + '</div>' +
            '<div class="corr-saved">✓ Saved to your Review list · <button class="mini-speak" type="button" data-speak="' + esc(m.natural) + '">🔊 Listen</button></div>' +
          '</div></div>';
      }
      if (m.role === 'note') {
        return '<div class="note-card npc-note">' +
          '<div class="note-bubble">' +
            '<div class="n-label">' + esc(m.why || 'Try it in Korean') + '</div>' +
            '<div class="n-ko">' + esc(m.natural) + '</div>' +
            (m.isHint ? '' : '<button class="mini-speak" type="button" data-speak="' + esc(m.natural) + '">🔊 Listen</button>') +
          '</div></div>';
      }
      return '';
    }).join('');

    if (npcSession.ended) {
      html += '<div class="ended-banner npc-ended-banner"><span>🎉 Encounter complete! +15 XP bonus — you can keep chatting, or head back to the street.</span></div>';
    }
    log.innerHTML = html;
    log.classList.toggle('hide-en', !prefs.showEnglish);
    log.scrollTop = log.scrollHeight;
  }

  function renderNpcChips() {
    var box = $('#npcChips');
    if (!box) return;
    if (npcSession.busy || !prefs.showSuggestions) { box.innerHTML = ''; return; }
    var items = null;
    var npc = npcSession.npc;
    var stage = npc && npcSession.stageId && npc.stages ? npc.stages[npcSession.stageId] : null;
    if (stage && stage.options && stage.options.length) {
      items = stage.options.map(function (o) { return { chip: o.chip || o.say.ko, en: o.say.en || '' }; });
    } else if (npcSession.suggestions && npcSession.suggestions.length) {
      items = npcSession.suggestions;
    } else {
      items = NPC_FREE_CHIPS;
    }
    box.innerHTML = items.map(function (o) {
      var text = o.chip || o.ko || '';
      return '<button class="chip npc-chip" type="button" data-npc-chip="' + esc(text) + '">' +
        '<span class="chip-ko">' + esc(text) + '</span>' +
        '<span class="chip-en">' + esc(o.en || '') + '</span></button>';
    }).join('');
  }

  function awardXp(n) {
    progress.xp = (progress.xp || 0) + n;
    npcSession.xpEarned += n;
    saveProgress();
    updateNpcXp();
    if (window.Seoul3D && s3Mounted) { try { Seoul3D.setXp(progress.xp); } catch (e) {} }
  }

  async function sendNpcText(rawText) {
    if (!npcSession.npc || npcSession.busy) return;
    var text = (rawText || '').trim();
    if (!text) return;
    var npc = npcSession.npc;
    npcSession.busy = true;
    npcSession.turns += 1;
    $('#npcInput').disabled = true; $('#npcSend').disabled = true;

    var userEntry = { role: 'user', text: text, verdict: 'pending' };
    npcSession.history.push(userEntry);
    renderNpcChat(); renderNpcChips();

    var dialogue = npcSession.history.slice(0, -1).filter(function (h) { return h.role === 'npc' || h.role === 'user'; });
    var payload = {
      npc: npc,
      stageId: npcSession.stageId,
      userText: text,
      history: dialogue,
      turn: npcSession.turns
    };
    var res;
    try {
      res = await AIClient.respondNpc(payload);
    } catch (err) {
      res = OfflineEngine.respondNpc(payload);
    }

    userEntry.verdict = res.correction ? 'fix' : (res.accepted ? 'ok' : 'retry');
    if (res.say) userEntry.say = res.say;
    var earned = 0;
    if (res.accepted) earned += 5;
    if (res.correction) {
      npcSession.corrections.push(res.correction);
      npcSession.history.push({ role: 'correction', wrong: res.correction.wrong, natural: res.correction.natural, why: res.correction.why, tag: res.correction.tag });
      recordMistake(res.correction, 'street');
    }
    if (res.note) npcSession.history.push({ role: 'note', natural: res.note.natural, why: res.note.why, isHint: res.note.isHint });
    if (res.npc && res.npc.ko) npcSession.history.push({ role: 'npc', ko: res.npc.ko, rom: res.npc.rom || '', en: res.npc.en || '' });

    npcSession.suggestions = res.suggestions && res.suggestions.length ? res.suggestions : null;

    var firstClear = false;
    if (res.end && !npcSession.ended) {
      npcSession.ended = true;
      npcSession.stageId = null;
      firstClear = !progress.met[npc.id];
      progress.met[npc.id] = true;
      earned += 15;
      if (window.Seoul3D && s3Mounted) { try { Seoul3D.setMet(progress.met); } catch (e) {} }
    } else if (res.nextStage !== undefined) {
      npcSession.stageId = res.nextStage;
    }
    if (earned > 0) awardXp(earned);
    if (res.liveError) toast('Live AI unreachable — the offline engine answered.');
    if (firstClear) toast('👋 ' + npc.ko + ' greeted! +15 XP');

    npcSession.busy = false;
    $('#npcInput').disabled = false; $('#npcSend').disabled = false;
    $('#npcDone').textContent = npcSession.ended ? 'Finish ✓' : 'Finish & collect XP';
    renderNpcChat(); renderNpcChips();
    try { $('#npcInput').focus({ preventScroll: true }); } catch (e) {}
  }

  /* =========================================================
     STREET KOREAN VIEW
     ========================================================= */

  function streetList() {
    return STREET_KOREAN.filter(function (it) { return streetView.filter === 'all' || it.cat === streetView.filter; });
  }

  function quizOptions(item) {
    var idx = STREET_KOREAN.indexOf(item);
    var same = STREET_KOREAN.filter(function (x) { return x.cat === item.cat && x.id !== item.id; });
    var n = same.length;
    var r = idx % n;
    var picks = [same[(r) % n], same[(r + 3) % n], same[(r + 5) % n]];
    var opts = [item].concat(picks).map(function (x) { return { id: x.id, text: x.means, correct: x.id === item.id }; });
    var rot = idx % 4;
    return opts.slice(rot).concat(opts.slice(0, rot));
  }

  function catLabel(id) {
    for (var i = 0; i < STREET_CATS.length; i++) { if (STREET_CATS[i].id === id) return STREET_CATS[i].label; }
    return id;
  }

  function streetCardHTML(item) {
    var open = !!streetView.open[item.id];
    var saved = !!progress.saved[item.id];
    var learned = !!progress.learned[item.id];
    var c = CAUTION_LEVELS[item.caution.level] || CAUTION_LEVELS.casual;
    var detail = '';
    if (open) {
      var q = streetView.quiz[item.id] || {};
      var opts = quizOptions(item);
      var quizHTML = opts.map(function (o, i) {
        var cls = '';
        if (q.picked != null) {
          if (o.correct) cls = ' correct';
          else if (i === q.picked) cls = ' wrong';
        }
        return '<button class="quiz-opt' + cls + '" type="button" data-quiz-pick="' + i + '" data-item="' + item.id + '"' + (q.correct ? ' disabled' : '') + '>' + esc(o.text) + '</button>';
      }).join('');
      var resultText = '';
      if (q.picked != null) {
        resultText = q.correct
          ? 'Correct! “' + esc(item.ko) + '” is marked as learned.'
          : 'Not quite — the right answer is highlighted. Tap it to finish the quiz.';
      }
      detail = '<div class="sk-detail">' +
        '<div class="sk-compare">' +
          '<div><span>Literal</span><p>' + esc(item.literal) + '</p></div>' +
          '<div><span>Really means</span><p>' + esc(item.means) + '</p></div>' +
        '</div>' +
        '<div class="sk-example">' +
          '<div class="ex-label">Example</div>' +
          '<p class="ex-ko">' + esc(item.example.ko) + '</p>' +
          '<p class="ex-rom">' + esc(item.example.rom) + '</p>' +
          '<p class="ex-en">' + esc(item.example.en) + '</p>' +
          '<button class="speak-btn" type="button" data-speak="' + esc(item.example.ko) + '" aria-label="Listen to example">🔊</button>' +
        '</div>' +
        '<div class="caution tone-' + c.tone + '"><strong>Caution · ' + esc(c.label) + '</strong>' + esc(item.caution.text) + '</div>' +
        '<div class="sk-quiz">' +
          '<div class="quiz-title">Quick quiz · What does “' + esc(item.ko) + '” really mean?</div>' +
          '<div class="quiz-options">' + quizHTML + '</div>' +
          (resultText ? '<div class="quiz-result">' + resultText + '</div>' : '') +
        '</div>' +
        '<div class="sk-actions">' +
          '<button class="pill" type="button" data-speak="' + esc(item.ko) + '">🔊 Hear it</button>' +
          '<button class="pill' + (saved ? ' saved' : '') + '" type="button" data-save="' + item.id + '">' + (saved ? '★ Saved' : '☆ Save') + '</button>' +
          (q.correct ? '<span class="pill mint">✓ Learned</span>' : '') +
        '</div>' +
      '</div>';
    }
    return '<article class="sk-card' + (open ? ' open' : '') + (learned ? ' learned' : '') + '" data-card="' + item.id + '">' +
      '<button class="sk-head" type="button" data-toggle="' + item.id + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
        '<span class="sk-main"><span class="sk-ko">' + esc(item.ko) + '</span><span class="sk-rom">' + esc(item.rom) + '</span></span>' +
        '<span class="sk-side"><span class="sk-cat">' + esc(catLabel(item.cat)) + '</span><span class="sk-means">' + esc(item.means) + '</span></span>' +
        '<span class="sk-flags">' + (saved ? '<span class="sk-flag" title="Saved">★</span>' : '') + (learned ? '<span class="sk-flag" title="Learned">✓</span>' : '') + '</span>' +
        '<span class="sk-chev">▾</span>' +
      '</button>' + detail +
    '</article>';
  }

  function renderStreet() {
    var learned = Object.keys(progress.learned).filter(function (k) { return progress.learned[k]; }).length;
    var saved = Object.keys(progress.saved).filter(function (k) { return progress.saved[k]; }).length;
    var pct = Math.round(learned / STREET_KOREAN.length * 100);
    var items = streetList();

    $('#view-street').innerHTML =
      '<div class="section-head">' +
        '<div class="eyebrow">Street Korean · Not in textbooks</div>' +
        '<h1>The Korean nobody teaches you</h1>' +
        '<p>What Koreans actually say every day — café shortcuts, survival phrases and the slang trending right now. Tap a card for the real meaning, example, caution and a quick quiz.</p>' +
      '</div>' +
      '<div class="progress-card">' +
        '<div class="pc-num">' + learned + '<small>/' + STREET_KOREAN.length + '</small></div>' +
        '<div class="pc-text"><span>' + pct + '% learned · ' + saved + ' saved</span><div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
      '</div>' +
      '<div class="filter-row" role="tablist" aria-label="Categories">' +
        STREET_CATS.map(function (c) {
          return '<button class="filter-chip' + (streetView.filter === c.id ? ' active' : '') + '" type="button" data-filter="' + c.id + '">' + c.icon + ' ' + esc(c.label) + '</button>';
        }).join('') +
      '</div>' +
      '<div class="street-grid">' + items.map(streetCardHTML).join('') + '</div>';
  }

  /* =========================================================
     SING VIEW — Arirang
     ========================================================= */

  var singer = { ready: false, audio: null, loop: false, loopIdx: 0, activeIdx: -1, duration: ARIRANG.duration };

  function ensureSinger() {
    if (singer.ready) return;
    singer.ready = true;
    var marks = ARIRANG.lines.map(function (l) {
      return '<span style="left:' + (l.t / ARIRANG.duration * 100).toFixed(1) + '%">' + fmtTime(l.t) + '</span>';
    }).join('');
    var lyrics = ARIRANG.lines.map(function (l, i) {
      return '<li><button class="lyric" type="button" data-lyric="' + i + '">' +
        '<span class="ly-t">' + fmtTime(l.t) + '</span>' +
        '<span><span class="ly-ko">' + esc(l.ko) + '</span><div class="ly-rom">' + esc(l.rom) + '</div><div class="ly-en">' + esc(l.en) + '</div></span>' +
        '<span class="ly-loop" title="Looped line">🔁</span></button></li>';
    }).join('');

    $('#view-sing').innerHTML =
      '<div class="section-head">' +
        '<div class="eyebrow">Break &amp; sing</div>' +
        '<h1>Learn Korean through Arirang</h1>' +
        '<p>One song, done properly. Listen, read the romanization, tap a line to jump there, or loop one line until it sticks.</p>' +
      '</div>' +
      '<div class="singer" id="singer">' +
        '<div class="singer-art">' +
          '<div class="sa-ko">아리랑</div>' +
          '<div class="sa-en">Arirang</div>' +
          '<div class="sa-sub">' + esc(ARIRANG.sub) + '</div>' +
          '<div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '</div>' +
        '<div class="player">' +
          '<div class="seek" id="seekBar" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="' + ARIRANG.duration + '" aria-valuenow="0" tabindex="0"><i id="seekFill"></i></div>' +
          '<div class="seek-marks">' + marks + '</div>' +
          '<div class="time-row"><span id="curTime">0:00</span><span id="durTime">' + fmtTime(ARIRANG.duration) + '</span></div>' +
          '<div class="controls">' +
            '<button class="ctrl" id="btnBack5" type="button" aria-label="Back 5 seconds">↺ 5s</button>' +
            '<button class="ctrl play" id="btnPlay" type="button" aria-label="Play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>' +
            '<button class="ctrl" id="btnLoop" type="button" aria-pressed="false">🔁 Loop line: off</button>' +
          '</div>' +
        '</div>' +
        '<ol class="lyrics" id="lyrics">' + lyrics + '</ol>' +
        '<p class="song-about">' + esc(ARIRANG.about) + '</p>' +
        '<audio id="arirangAudio" preload="metadata" data-src="' + ARIRANG.file + '" src="' + ARIRANG.file + '"></audio>' +
      '</div>';

    var audio = $('#arirangAudio');
    singer.audio = audio;

    // Load the song as a Blob URL so seeking (tap lyric / −5s / loop line) works on any
    // static host — even servers that do not support HTTP Range requests.
    if (window.fetch && window.URL && URL.createObjectURL) {
      fetch(ARIRANG.file).then(function (r) { return r.ok ? r.blob() : null; }).then(function (blob) {
        if (!blob) return;
        var wasPlaying = !audio.paused;
        var pos = audio.currentTime || 0;
        audio.src = URL.createObjectURL(blob);
        audio.load();
        audio.addEventListener('loadedmetadata', function once() {
          audio.removeEventListener('loadedmetadata', once);
          try { if (pos > 0) audio.currentTime = pos; } catch (e) {}
          if (wasPlaying) audio.play().catch(function () {});
        });
      }).catch(function () { /* keep the plain file URL as fallback */ });
    }

    audio.addEventListener('loadedmetadata', function () {
      if (isFinite(audio.duration) && audio.duration > 0) singer.duration = audio.duration;
      $('#durTime').textContent = fmtTime(singer.duration);
      $('#seekBar').setAttribute('aria-valuemax', singer.duration);
    });
    audio.addEventListener('timeupdate', onSingerTime);
    audio.addEventListener('play', function () { syncPlayUI(true); });
    audio.addEventListener('pause', function () { syncPlayUI(false); });
    audio.addEventListener('ended', function () { syncPlayUI(false); });
    audio.addEventListener('error', function () { toast('Audio could not load — check audio/arirang.mp3'); });

    $('#btnPlay').addEventListener('click', togglePlay);
    $('#btnBack5').addEventListener('click', function () {
      audio.currentTime = Math.max(0, (audio.currentTime || 0) - 5);
      onSingerTime();
    });
    $('#btnLoop').addEventListener('click', toggleLoop);
    $('#seekBar').addEventListener('click', function (ev) {
      var rect = this.getBoundingClientRect();
      var ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      seekTo(ratio * singer.duration);
    });
    $('#lyrics').addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-lyric]');
      if (!btn) return;
      var idx = parseInt(btn.getAttribute('data-lyric'), 10);
      var t = ARIRANG.lines[idx].t;
      if (singer.loop) { singer.loopIdx = idx; singer._loopDirty = true; }
      seekTo(t);
      if (audio.paused) {
        // tapping a line while paused only moves the cursor; press play to sing
      } else if (singer.loop) {
        // keep playing from the new line
      }
    });
  }

  function getLineIndex(t) {
    var idx = 0;
    for (var i = 0; i < ARIRANG.lines.length; i++) {
      if (t + 0.05 >= ARIRANG.lines[i].t) idx = i;
    }
    return idx;
  }

  function onSingerTime() {
    var audio = singer.audio;
    if (!audio) return;
    var t = audio.currentTime || 0;
    var dur = singer.duration || ARIRANG.duration;
    // loop handling
    if (singer.loop && !audio.paused) {
      var li = singer.loopIdx;
      var start = ARIRANG.lines[li].t;
      var end = (li + 1 < ARIRANG.lines.length) ? ARIRANG.lines[li + 1].t : dur;
      if (t >= end - 0.05 || t < start - 0.4) {
        audio.currentTime = start;
        if (audio.paused) { audio.play().catch(function () {}); }
        t = start;
      }
    }
    var pct = Math.max(0, Math.min(100, t / dur * 100));
    var fill = $('#seekFill');
    if (fill) fill.style.width = pct + '%';
    var cur = $('#curTime');
    if (cur) cur.textContent = fmtTime(t);
    var sb = $('#seekBar');
    if (sb) sb.setAttribute('aria-valuenow', t.toFixed(1));
    var active = singer.loop ? singer.loopIdx : getLineIndex(t);
    if (active !== singer.activeIdx || singer._loopDirty) {
      singer.activeIdx = active;
      singer._loopDirty = false;
      $$('#lyrics .lyric').forEach(function (b, i) {
        b.classList.toggle('active', i === active);
        b.classList.toggle('looping', singer.loop && i === singer.loopIdx);
      });
    }
    $('#btnLoop').classList.toggle('on', singer.loop);
  }

  function seekTo(t) {
    var audio = singer.audio;
    if (!audio) return;
    var dur = singer.duration || ARIRANG.duration;
    audio.currentTime = Math.max(0, Math.min(dur - 0.05, t));
    onSingerTime();
  }

  function togglePlay() {
    var audio = singer.audio;
    if (!audio) return;
    if (audio.paused) {
      var p = audio.play();
      if (p && p.catch) p.catch(function (err) { toast('Tap again to start Arirang.'); });
    } else {
      audio.pause();
    }
  }

  function syncPlayUI(playing) {
    var s = $('#singer');
    if (s) s.classList.toggle('playing', !!playing);
    var btn = $('#btnPlay');
    if (btn) {
      btn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      btn.innerHTML = playing
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
    }
    if (playing) onSingerTime();
  }

  function toggleLoop() {
    singer.loop = !singer.loop;
    var audio = singer.audio;
    var t = audio ? (audio.currentTime || 0) : 0;
    if (singer.loop) singer.loopIdx = getLineIndex(t);
    var btn = $('#btnLoop');
    if (btn) {
      btn.classList.toggle('on', singer.loop);
      btn.setAttribute('aria-pressed', String(singer.loop));
      btn.textContent = '🔁 Loop line: ' + (singer.loop ? 'on' : 'off');
    }
    singer._loopDirty = true;
    singer.activeIdx = -1;
    onSingerTime();
    if (singer.loop && audio && !audio.paused) {
      audio.currentTime = ARIRANG.lines[singer.loopIdx].t;
    }
  }

  function refreshSinger() {
    if (!singer.ready) return;
    $('#btnLoop').classList.toggle('on', singer.loop);
    $('#btnLoop').textContent = '🔁 Loop line: ' + (singer.loop ? 'on' : 'off');
    var audio = singer.audio;
    syncPlayUI(audio && !audio.paused);
    onSingerTime();
  }

  /* =========================================================
     REVIEW VIEW
     ========================================================= */

  function renderReviewView() {
    var learned = Object.keys(progress.learned).filter(function (k) { return progress.learned[k]; }).length;
    var savedIds = Object.keys(progress.saved).filter(function (k) { return progress.saved[k]; });
    var cleared = Object.keys(progress.cleared).filter(function (k) { return progress.cleared[k]; }).length;
    var metCount = Object.keys(progress.met || {}).filter(function (k) { return progress.met[k]; }).length;
    var totalCount = mistakes.reduce(function (a, m) { return a + (m.count || 1); }, 0);

    var mistakesHTML = mistakes.length
      ? mistakes.map(function (m) {
          var venue = null;
          for (var i = 0; i < VENUES.length; i++) { if (VENUES[i].id === m.venue) venue = VENUES[i]; }
          return '<div class="mistake">' +
            '<div class="mk-meta"><span class="tag">' + esc(m.tag) + '</span>' +
            (venue ? '<span class="tag">' + esc(SHORT_LABEL[venue.id] || venue.name) + '</span>' : (m.venue === 'street' ? '<span class="tag">Street chat</span>' : '')) +
            '<span class="mk-count">×' + (m.count || 1) + '</span></div>' +
            '<div class="mk-wrong">' + esc(m.wrong) + '</div>' +
            '<div class="mk-arrow">↓ say this instead</div>' +
            '<div class="mk-natural">' + esc(m.natural) + '</div>' +
            '<p class="mk-why">' + esc(m.why) + '</p>' +
            '<button class="speak-btn" type="button" data-speak="' + esc(m.natural) + '" aria-label="Listen">🔊</button>' +
            '</div>';
        }).join('')
      : '<div class="empty">No corrections yet. Step into a shop and type a line in Korean — any slip you make is saved here automatically so you can drill it later.</div>';

    var savedItems = STREET_KOREAN.filter(function (it) { return progress.saved[it.id]; });
    var savedHTML = savedItems.length
      ? savedItems.map(function (it) {
          return '<div class="saved-item">' +
            '<div class="si-main"><div class="si-ko">' + esc(it.ko) + ' <span class="si-rom">' + esc(it.rom) + '</span></div>' +
            '<div class="si-means">' + esc(it.means) + '</div></div>' +
            '<button class="speak-btn" type="button" data-speak="' + esc(it.ko) + '" aria-label="Listen">🔊</button>' +
            '<button class="pill" type="button" data-unsave="' + it.id + '">Remove</button>' +
            '</div>';
        }).join('')
      : '<div class="empty">Nothing saved yet. Open Street Korean and tap ☆ Save on the phrases you want to remember.</div>';

    var clearedHTML = VENUES.map(function (v) {
      var done = !!progress.cleared[v.id];
      return '<div class="cleared-item">' +
        '<img src="' + v.photo + '" alt="">' +
        '<div class="ci-main"><b>' + esc(v.name) + '</b><small>' + esc(v.ko) + ' · with ' + esc(v.clerk.name) + '</small></div>' +
        '<span class="ci-badge ' + (done ? 'done' : 'todo') + '">' + (done ? '✓ Cleared' : 'Not yet') + '</span>' +
        '</div>';
    }).join('');

    $('#view-review').innerHTML =
      '<div class="section-head">' +
        '<div class="eyebrow">Review</div>' +
        '<h1>Your correction notebook</h1>' +
        '<p>Every mistake you make in conversation is saved here automatically — with the natural Korean and a plain-English reason. Come back and drill it until it sticks.</p>' +
      '</div>' +
      '<div class="rev-stats">' +
        '<div class="rev-stat"><b>' + totalCount + '</b><span>corrections logged</span></div>' +
        '<div class="rev-stat"><b>' + learned + '/' + STREET_KOREAN.length + '</b><span>street phrases learned</span></div>' +
        '<div class="rev-stat"><b>' + cleared + '/4</b><span>places cleared</span></div>' +
        '<div class="rev-stat"><b>' + (progress.xp || 0) + '</b><span>⭐ XP · ' + metCount + '/4 people greeted</span></div>' +
      '</div>' +
      '<div class="rev-section-title"><h2>Your frequent mistakes</h2><span>' + mistakes.length + ' saved</span></div>' +
      '<div class="mistake-list">' + mistakesHTML + '</div>' +
      '<div class="rev-section-title"><h2>Saved Street Korean</h2><span>' + savedIds.length + ' saved</span></div>' +
      '<div class="saved-list">' + savedHTML + '</div>' +
      '<div class="rev-section-title"><h2>Places</h2><span>' + cleared + ' of 4 cleared</span></div>' +
      '<div class="cleared-list">' + clearedHTML + '</div>' +
      '<button class="danger" id="btnReset" type="button">Reset all progress</button>';
  }

  /* =========================================================
     SETTINGS SHEET
     ========================================================= */

  function openSettings() {
    var cfg = AIClient.config();
    $('#aiProvider').value = cfg.provider;
    $('#aiModel').value = cfg.model || '';
    $('#aiKey').value = cfg.apiKey || '';
    $('#aiProxy').value = cfg.proxyUrl || '';
    syncSettingsRows();
    var note = $('#aiStatusNote');
    note.textContent = AIClient.isLive(cfg)
      ? 'Live AI is ON (' + cfg.provider + '). If a call fails mid-chat, the offline engine takes over automatically.'
      : 'Currently using the built-in offline dialogue engine. No key needed — everything works offline.';
    $('#settingsSheet').hidden = false;
  }
  function closeSettings() { $('#settingsSheet').hidden = true; }

  function syncSettingsRows() {
    var p = $('#aiProvider').value;
    $('#rowModel').hidden = (p === 'offline');
    $('#rowKey').hidden = (p === 'offline' || p === 'proxy');
    $('#rowProxy').hidden = (p !== 'proxy');
    var modelInput = $('#aiModel');
    modelInput.placeholder = p === 'gemini' ? 'gemini-2.0-flash' : 'gpt-4o-mini';
    if (p === 'gemini') $('#aiKey').placeholder = 'AIza…';
    else if (p === 'openai') $('#aiKey').placeholder = 'sk-…';
  }

  function saveSettings(ev) {
    ev.preventDefault();
    var provider = $('#aiProvider').value;
    var cfg = AIClient.saveConfig({
      provider: provider,
      apiKey: $('#aiKey').value.trim(),
      model: $('#aiModel').value.trim(),
      proxyUrl: $('#aiProxy').value.trim()
    });
    closeSettings();
    updateAiBadge();
    if (provider !== 'offline' && !AIClient.isLive(cfg)) {
      toast('Add an API key or proxy URL to go live — offline engine stays on.');
    } else if (AIClient.isLive(cfg)) {
      toast('Live AI is on (' + provider + ').');
    } else {
      toast('Offline dialogue engine active.');
    }
  }

  /* =========================================================
     GLOBAL EVENT WIRING
     ========================================================= */

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var t = ev.target;

      // speak buttons anywhere
      var sp = t.closest('[data-speak]');
      if (sp) { speak(sp.getAttribute('data-speak'), sp); if (sp.classList.contains('mini-speak')) { /* don't close anything */ } }

      // nav
      var nav = t.closest('[data-nav]');
      if (nav) { showView(nav.getAttribute('data-nav')); return; }

      // close sheets
      var cl = t.closest('[data-close]');
      if (cl) {
        var which = cl.getAttribute('data-close');
        if (which === 'review') closeReview();
        if (which === 'settings') closeSettings();
        if (which === 'npc') closeNpcSheet();
        return;
      }

      // map venue
      var ven = t.closest('[data-venue]');
      if (ven) { enterVenue(ven.getAttribute('data-venue')); return; }

      // chips
      var chip = t.closest('[data-chip]');
      if (chip) { sendUserText(chip.getAttribute('data-chip')); return; }

      // NPC encounter chips
      var nchip = t.closest('[data-npc-chip]');
      if (nchip) { sendNpcText(nchip.getAttribute('data-npc-chip')); return; }

      // store actions
      var act = t.closest('[data-action]');
      if (act) {
        var action = act.getAttribute('data-action');
        if (action === 'open-review') openReview(true);
        if (action === 'resume-chat') resumeChat();
        return;
      }

      // street filters
      var f = t.closest('[data-filter]');
      if (f) { streetView.filter = f.getAttribute('data-filter'); renderStreet(); return; }

      // street card toggle
      var tg = t.closest('[data-toggle]');
      if (tg) {
        var id = tg.getAttribute('data-toggle');
        streetView.open[id] = !streetView.open[id];
        renderStreet();
        return;
      }

      // street quiz
      var qp = t.closest('[data-quiz-pick]');
      if (qp) {
        var itemId = qp.getAttribute('data-item');
        var pick = parseInt(qp.getAttribute('data-quiz-pick'), 10);
        var item = null;
        for (var i = 0; i < STREET_KOREAN.length; i++) { if (STREET_KOREAN[i].id === itemId) item = STREET_KOREAN[i]; }
        if (!item) return;
        var opts = quizOptions(item);
        var correct = !!opts[pick].correct;
        streetView.quiz[itemId] = { picked: pick, correct: correct };
        progress.quiz[itemId] = { correct: correct, at: Date.now() };
        if (correct) progress.learned[itemId] = true;
        saveProgress();
        updateRailStats();
        renderStreet();
        return;
      }

      // street save toggle
      var sv = t.closest('[data-save]');
      if (sv) {
        var sid = sv.getAttribute('data-save');
        progress.saved[sid] = !progress.saved[sid];
        if (!progress.saved[sid]) delete progress.saved[sid];
        saveProgress();
        renderStreet();
        return;
      }

      // review view unsave
      var us = t.closest('[data-unsave]');
      if (us) {
        delete progress.saved[us.getAttribute('data-unsave')];
        saveProgress();
        renderReviewView();
        return;
      }

      // reset
      if (t.closest('#btnReset')) {
        if (window.confirm('Reset all progress, saved phrases and corrections?')) {
          progress = { cleared: {}, learned: {}, saved: {}, quiz: {}, met: {}, xp: 0 };
          mistakes = [];
          saveProgress(); saveMistakes();
          if (window.Seoul3D && s3Mounted) {
            try { Seoul3D.setCleared(progress.cleared); Seoul3D.setMet(progress.met); Seoul3D.setXp(0); } catch (e) {}
          }
          renderReviewView(); updateRailStats();
          toast('Progress reset.');
        }
        return;
      }
    });

    // store buttons
    $('#btnLeave').addEventListener('click', leaveStore);
    $('#btnReviewMid').addEventListener('click', function () { openReview(false); });
    $('#btnEndChat').addEventListener('click', function () {
      if (!session.venue) return;
      if (session.turns === 0) { toast('Say a line first — then end the chat for your review.'); return; }
      session.ended = true;
      var allDone = session.stepsDone.length > 0 && session.stepsDone.every(Boolean);
      if (allDone) progress.cleared[session.venue.id] = true;
      saveProgress();
      setComposerDisabled(false);
      renderChat(); renderChips(); scrollChat();
      openReview(true);
    });
    $('#composerForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var input = $('#chatInput');
      var text = input.value;
      if (!text.trim()) return;
      input.value = '';
      sendUserText(text);
    });
    $('#toggleSuggest').addEventListener('click', function () {
      prefs.showSuggestions = !prefs.showSuggestions;
      savePrefs(); applyComposerPrefs(); renderChips();
    });
    $('#toggleEnglish').addEventListener('click', function () {
      prefs.showEnglish = !prefs.showEnglish;
      savePrefs(); applyComposerPrefs(); renderChat(); scrollChat();
    });

    // review sheet footer
    $('#rvContinue').addEventListener('click', function () {
      if (session.ended) { leaveStore(); } else { closeReview(); }
    });
    $('#rvFinish').addEventListener('click', function () {
      var wasEnded = session.ended;
      closeReview();
      if (wasEnded) { leaveStore(); toast('Saved to your Review tab.'); }
    });
    var keepChat = $('#rvKeepChat');
    if (keepChat) keepChat.addEventListener('click', function () {
      closeReview();
      resumeChat();
    });

    // NPC encounter sheet
    $('#npcDone').addEventListener('click', function () {
      closeNpcSheet();
      toast(npcSession.npc && progress.met[npcSession.npc.id] ? ('Greeted ' + npcSession.npc.ko + ' — XP saved!') : 'Street chat saved.');
    });
    $('#npcClose').addEventListener('click', closeNpcSheet);
    $('#npcToggleEnglish').addEventListener('click', function () {
      prefs.showEnglish = !prefs.showEnglish;
      savePrefs();
      $('#npcToggleEnglish').textContent = 'English: ' + (prefs.showEnglish ? 'on' : 'off');
      $('#npcToggleEnglish').setAttribute('aria-pressed', String(prefs.showEnglish));
      $('#npcLog').classList.toggle('hide-en', !prefs.showEnglish);
      applyComposerPrefs();
      if (session.venue) renderChat();
    });
    $('#npcForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var input = $('#npcInput');
      var text = input.value;
      if (!text.trim() || npcSession.busy) return;
      input.value = '';
      sendNpcText(text);
    });

    // settings
    $('#btnSettings').addEventListener('click', openSettings);
    $('#aiProvider').addEventListener('change', syncSettingsRows);
    $('#settingsForm').addEventListener('submit', saveSettings);
  }

  /* =========================================================
     BOOT
     ========================================================= */

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (err) {
        if (window.console && console.warn) console.warn('[K-Lingo] service worker registration skipped:', err && err.message);
      });
    });
  }

  function boot() {
    renderNav();
    bindEvents();
    applyComposerPrefs();
    updateAiBadge();
    showView('map');
    registerServiceWorker();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
