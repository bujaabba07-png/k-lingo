/* ============================================================
   K-Lingo · aiClient.js
   ------------------------------------------------------------
   Two brains behind the clerk:

   1. OfflineEngine — always available, zero setup. A branching
      dialogue + correction engine driven by data.js (VENUES).
      Detects spelling / spacing / politeness slips and returns
      a natural correction with a plain-English explanation.

   2. AIClient — the live adapter. Point it at OpenAI, Google
      Gemini, or your own proxy endpoint (set in Settings) and
      every clerk reply comes from a real LLM. If a live call
      fails, it silently falls back to OfflineEngine so the app
      never breaks mid-conversation.
   ============================================================ */

(function (global) {
  'use strict';

  var AI_KEY = 'klingo.ai.v1';
  var DEFAULT_CONFIG = { provider: 'offline', apiKey: '', model: '', proxyUrl: '' };

  /* ---------------- text helpers ---------------- */

  function normText(s) {
    return (s || '').toString().toLowerCase().normalize('NFC')
      .replace(/[?!.,~…"'“”‘’]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function squash(s) { return normText(s).replace(/\s/g, ''); }
  function hasHangul(s) { return /[\uac00-\ud7a3]/.test(s || ''); }

  // FIX_RULES is declared with const in data.js (global lexical scope, not on window).
  var FIX_RULES_LIST = (typeof FIX_RULES !== 'undefined' && Array.isArray(FIX_RULES)) ? FIX_RULES : [];

  function applyFixes(raw) {
    var text = (raw || '').trim();
    var fixes = [];
    for (var i = 0; i < FIX_RULES_LIST.length; i++) {
      var rule = FIX_RULES_LIST[i];
      if (!rule.re) continue;
      var m = text.match(rule.re);
      if (!m) continue;
      var before = m[0];
      var after;
      if (rule.to === null) {
        after = before.replace(/해주세요$/, '해 주세요');
        text = text.replace(rule.re, function (x) { return x.replace(/해주세요$/, '해 주세요'); });
      } else {
        after = rule.to;
        text = text.replace(rule.re, rule.to);
      }
      if (after && after !== before) {
        fixes.push({ wrong: before, right: after, why: rule.why, tag: rule.tag });
      }
    }
    return { text: text, fixes: fixes };
  }

  function hasPoliteEnding(t) {
    var s = (t || '').replace(/[\s?!.,~…'"]/g, '');
    return /(요|다|까|죠|용|니다|세요|주세요)$/.test(s);
  }

  function optionMatches(opt, norm, sq) {
    if (opt.acceptAny) return true;
    if (opt.re) {
      try {
        var r = new RegExp(opt.re, 'i');
        if (r.test(norm) || r.test(sq)) return true;
      } catch (e) { /* ignore malformed regex */ }
      return false;
    }
    if (opt.match && opt.match.length) {
      for (var i = 0; i < opt.match.length; i++) {
        var k = opt.match[i].toLowerCase().replace(/\s+/g, '');
        if (k && sq.indexOf(k) !== -1) return true;
      }
    }
    return false;
  }

  /* ---------------- OfflineEngine ---------------- */

  var DEFAULT_REASK = {
    ko: '다시 한 번 말씀해 주세요.',
    rom: 'Dasi han beon malsseumhae juseyo.',
    en: 'Could you say that again?'
  };

  var OfflineEngine = {
    analyze: function (venue, stageId, userText) {
      var stage = venue.stages[stageId];
      if (!stage) return { stage: null, option: null, fixes: [], fixedText: userText || '' };
      var raw = (userText || '').trim();
      var norm = normText(raw), sq = squash(raw);
      var fixed = applyFixes(raw);
      var fnorm = normText(fixed.text), fsq = squash(fixed.text);

      var option = null;
      var options = stage.options || [];
      for (var i = 0; i < options.length; i++) {
        if (optionMatches(options[i], norm, sq) || optionMatches(options[i], fnorm, fsq)) {
          option = options[i];
          break;
        }
      }
      return { stage: stage, option: option, fixes: fixed.fixes, fixedText: fixed.text, raw: raw };
    },

    respond: function (payload) {
      var venue = payload.venue, stageId = payload.stageId, userText = payload.userText;
      var a = this.analyze(venue, stageId, userText);
      var stage = a.stage;

      if (!stage) {
        return { source: 'offline', accepted: false, natural: false, npc: DEFAULT_REASK, nextStage: stageId, end: false, step: null, correction: null, note: null };
      }
      if (!a.option) {
        return {
          source: 'offline', accepted: false, natural: false,
          npc: stage.reask || DEFAULT_REASK,
          nextStage: stageId, end: false, step: null, correction: null, note: null
        };
      }

      var opt = a.option;
      var correction = null, note = null;

      if (a.fixes.length) {
        var tagList = [];
        a.fixes.forEach(function (f) { if (tagList.indexOf(f.tag) === -1) tagList.push(f.tag); });
        correction = {
          wrong: a.raw,
          natural: a.fixedText,
          why: a.fixes.map(function (f) { return f.why; }).join(' '),
          tag: tagList.join(' + '),
          fixes: a.fixes
        };
      } else if (!opt.acceptAny && hasHangul(a.raw) && !hasPoliteEnding(a.fixedText) && !opt.noPoliteCheck) {
        correction = {
          wrong: a.raw,
          natural: a.fixedText + ' 주세요',
          why: 'Add 주세요 (or a -요 ending) to turn it into a polite request.',
          tag: 'politeness'
        };
      }

      if (!hasHangul(a.raw)) {
        note = {
          natural: opt.say.ko,
          why: 'Great intent! Try saying it out loud in Korean next time:'
        };
      }

      var end = !!opt.end || opt.next === null || typeof opt.next === 'undefined';
      return {
        source: 'offline',
        accepted: true,
        natural: !correction,
        intentId: opt.id,
        optionId: opt.id,
        npc: opt.reply,
        correction: correction,
        note: note,
        say: opt.say,
        nextStage: end ? null : opt.next,
        end: end,
        step: (typeof stage.step === 'number') ? stage.step : null
      };
    }
  };

  /* ---------------- AIClient (live adapter) ---------------- */

  function parseJSONLoose(text) {
    if (!text) throw new Error('Empty response from model');
    var t = String(text).trim();
    t = t.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    try { return JSON.parse(t); } catch (e) { /* try to find a JSON object */ }
    var start = t.indexOf('{'), end = t.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try { return JSON.parse(t.slice(start, end + 1)); } catch (e2) { /* fall through */ }
    }
    throw new Error('Model did not return JSON');
  }

  var AIClient = {
    _storageKey: AI_KEY,

    config: function () {
      try {
        var stored = JSON.parse(global.localStorage.getItem(AI_KEY) || '{}');
        return {
          provider: stored.provider || DEFAULT_CONFIG.provider,
          apiKey: stored.apiKey || '',
          model: stored.model || '',
          proxyUrl: stored.proxyUrl || ''
        };
      } catch (e) {
        return { provider: DEFAULT_CONFIG.provider, apiKey: '', model: '', proxyUrl: '' };
      }
    },

    saveConfig: function (patch) {
      var next = Object.assign({}, this.config(), patch || {});
      try { global.localStorage.setItem(AI_KEY, JSON.stringify(next)); } catch (e) { /* storage full or blocked */ }
      return next;
    },

    isLive: function (cfg) {
      cfg = cfg || this.config();
      if (cfg.provider === 'openai') return !!cfg.apiKey;
      if (cfg.provider === 'gemini') return !!cfg.apiKey;
      if (cfg.provider === 'proxy') return !!cfg.proxyUrl;
      return false;
    },

    buildPrompt: function (payload) {
      var venue = payload.venue, stageId = payload.stageId;
      var stage = venue.stages[stageId];
      var history = payload.history || [];
      var missionProgress = payload.missionProgress || [];
      var sys = [
        'You are ' + venue.clerk.name + ' (' + venue.clerk.ko + '), ' + venue.clerk.role + ' at "' + venue.name + '" (' + venue.ko + ') in Myeongdong, Seoul.',
        'You are helping an English-speaking learner practise real-life Korean. Stay in character and keep the scene moving.',
        'Venue mission: ' + venue.mission + '. Mission steps: ' + venue.missionSteps.map(function (s, i) { return (i + 1) + ') ' + s; }).join(' '),
        'Reply ONLY with a JSON object in this exact shape:',
        '{"reply_ko":"natural Korean clerk reply","reply_rom":"Revised Romanization","reply_en":"English translation","accepted":true,"correction":{"has":false,"natural":"","why":"","tag":"spelling|spacing|politeness|word choice|natural"},"next_stage":"stageId or null","done":false}',
        'If the learner made a mistake (spelling, spacing, politeness level, unnatural wording), set correction.has=true, give the corrected Korean sentence in "natural" and a short plain-English explanation in "why". If their Korean was fine, correction.has=false.',
        'Use only stage ids from the venue definition provided. Set done=true on the closing line of the conversation.'
      ].join('\n');

      var transcript = history.slice(-12).map(function (h) {
        return (h.role === 'user' ? 'Learner' : 'Clerk') + ': ' + (h.ko || h.text || '');
      }).join('\n');

      var stagesBrief = {};
      Object.keys(venue.stages).forEach(function (id) {
        var st = venue.stages[id];
        stagesBrief[id] = {
          hint_for_learner: st.hint,
          sample_lines: (st.options || []).map(function (o) { return { id: o.id, ko: o.say.ko, en: o.say.en, next: o.next }; })
        };
      });

      var user = JSON.stringify({
        venue: venue.id,
        current_stage: stageId,
        stage_hint: stage && stage.hint,
        stages: stagesBrief,
        mission_done: missionProgress,
        transcript: transcript,
        learner_says: payload.userText
      }, null, 1);
      return { sys: sys, user: user };
    },

    callLive: async function (cfg, payload) {
      var prompt = this.buildPrompt(payload);
      var data;

      if (cfg.provider === 'openai') {
        var model = cfg.model || 'gpt-4o-mini';
        var res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.apiKey },
          body: JSON.stringify({
            model: model,
            temperature: 0.6,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: prompt.sys },
              { role: 'user', content: prompt.user }
            ]
          })
        });
        if (!res.ok) throw new Error('OpenAI ' + res.status + ': ' + (await res.text()).slice(0, 180));
        var oj = await res.json();
        data = parseJSONLoose(oj.choices && oj.choices[0] && oj.choices[0].message && oj.choices[0].message.content);
      } else if (cfg.provider === 'gemini') {
        var gmodel = cfg.model || 'gemini-2.0-flash';
        var gres = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(gmodel) + ':generateContent?key=' + encodeURIComponent(cfg.apiKey), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: prompt.sys }] },
            contents: [{ role: 'user', parts: [{ text: prompt.user }] }],
            generationConfig: { temperature: 0.6, responseMimeType: 'application/json' }
          })
        });
        if (!gres.ok) throw new Error('Gemini ' + gres.status + ': ' + (await gres.text()).slice(0, 180));
        var gj = await gres.json();
        var gtext = gj.candidates && gj.candidates[0] && gj.candidates[0].content && gj.candidates[0].content.parts
          ? gj.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('') : '';
        data = parseJSONLoose(gtext);
      } else {
        // Custom proxy: POST { system, messages } — expects either a K-Lingo JSON object
        // or an OpenAI-style { choices: [...] } response.
        var pr = await fetch(cfg.proxyUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system: prompt.sys,
            messages: [
              { role: 'system', content: prompt.sys },
              { role: 'user', content: prompt.user }
            ],
            venue: payload.venue.id,
            stage: payload.stageId,
            text: payload.userText
          })
        });
        if (!pr.ok) throw new Error('Proxy ' + pr.status + ': ' + (await pr.text()).slice(0, 180));
        var pj = await pr.json();
        if (pj && pj.choices) {
          data = parseJSONLoose(pj.choices[0] && pj.choices[0].message && pj.choices[0].message.content);
        } else {
          data = pj;
        }
      }

      return this.normalizeLive(data, payload);
    },

    normalizeLive: function (data, payload) {
      var venue = payload.venue, stageId = payload.stageId;
      var stage = venue.stages[stageId];
      var nextStage;
      if (data.done === true || data.next_stage === null) nextStage = null;
      else if (data.next_stage && venue.stages[data.next_stage]) nextStage = data.next_stage;
      else nextStage = stageId;

      var corr = data.correction && data.correction.has ? {
        wrong: payload.userText,
        natural: data.correction.natural || '',
        why: data.correction.why || '',
        tag: data.correction.tag || 'natural'
      } : null;

      return {
        source: 'live',
        accepted: data.accepted !== false,
        natural: !corr,
        intentId: data.intentId || null,
        optionId: null,
        npc: {
          ko: data.reply_ko || '',
          rom: data.reply_rom || '',
          en: data.reply_en || ''
        },
        correction: corr,
        note: null,
        say: null,
        nextStage: nextStage,
        end: nextStage === null,
        step: stage && typeof stage.step === 'number' ? stage.step : null,
        liveModel: data._model || ''
      };
    },

    respond: async function (payload) {
      var cfg = this.config();
      if (this.isLive(cfg)) {
        try {
          return await this.callLive(cfg, payload);
        } catch (err) {
          if (global.console && console.warn) console.warn('[K-Lingo AI] live call failed, falling back to offline engine:', err && err.message);
          var r = OfflineEngine.respond(payload);
          r.liveError = (err && err.message) ? err.message : String(err);
          return r;
        }
      }
      return OfflineEngine.respond(payload);
    }
  };

  global.OfflineEngine = OfflineEngine;
  global.AIClient = AIClient;

})(typeof window !== 'undefined' ? window : this);
