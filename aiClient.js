/* ============================================================
   K-Lingo · aiClient.js
   ------------------------------------------------------------
   Two brains behind the clerks and street NPCs:

   1. OfflineEngine — always available, zero setup.
      a) Scripted mission flow driven by data.js (VENUES).
      b) Free-talk layer driven by FREE_TALK / CHAT_COMMON /
         STREET_NPCS: understands a wide range of natural
         Korean, romanized or English input per industry and
         keeps the conversation going over many turns with
         gentle corrections — never a dead-end canned line.

   2. AIClient — the live adapter. Point it at OpenAI, Google
      Gemini, or your own proxy endpoint (set in Settings) and
      every clerk / NPC reply comes from a real LLM with a full
      situational system prompt per store or NPC. If a live
      call fails, it silently falls back to OfflineEngine so the
      app never breaks mid-conversation.
   ============================================================ */

(function (global) {
  'use strict';

  var AI_KEY = 'klingo.ai.v1';
  var DEFAULT_CONFIG = { provider: 'offline', apiKey: '', model: '', proxyUrl: '' };

  /* ---------------- data accessors (const globals, not on window) ---------------- */

  function dataConst(name, fallback) {
    try {
      // eslint-disable-next-line no-eval
      var v = (typeof window !== 'undefined') ? window.eval(name) : undefined;
      return v === undefined ? fallback : v;
    } catch (e) { return fallback; }
  }

  function getFixRules() {
    if (typeof FIX_RULES !== 'undefined' && Array.isArray(FIX_RULES)) return FIX_RULES;
    return dataConst('FIX_RULES', []);
  }
  function getCommonTopics() {
    var c = (typeof CHAT_COMMON !== 'undefined') ? CHAT_COMMON : dataConst('CHAT_COMMON', null);
    return (c && c.topics) || [];
  }
  function getStreetTopics() {
    var t = (typeof STREET_FREE_TOPICS !== 'undefined') ? STREET_FREE_TOPICS : dataConst('STREET_FREE_TOPICS', []);
    return Array.isArray(t) ? t : [];
  }

  /* ---------------- text helpers ---------------- */

  function normText(s) {
    return (s || '').toString().toLowerCase().normalize('NFC')
      .replace(/[?!.,~…"'“”‘’]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function squash(s) { return normText(s).replace(/\s/g, ''); }
  function hasHangul(s) { return /[\uac00-\ud7a3]/.test(s || ''); }

  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  // Keywords are matched generously: Korean keywords match inside the squashed
  // sentence (so "안 맵게" and "안맵게" both work); ASCII keywords match on word
  // boundaries so "ice" does not fire on "nice" and "no" not on "know".
  function matchKeywords(keywords, norm, sq) {
    if (!keywords || !keywords.length) return false;
    for (var i = 0; i < keywords.length; i++) {
      var kw = String(keywords[i]).toLowerCase().trim();
      if (!kw) continue;
      if (/^[a-z0-9 ]+$/.test(kw)) {
        var re = new RegExp('(^|[^a-z0-9])' + escapeRe(kw) + '($|[^a-z0-9])');
        if (re.test(norm)) return true;
      } else {
        var ksq = kw.replace(/\s+/g, '');
        if (sq.indexOf(ksq) !== -1) return true;
      }
    }
    return false;
  }

  function applyFixes(raw) {
    var text = (raw || '').trim();
    var fixes = [];
    var rules = getFixRules();
    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];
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
    return { text: text.replace(/\s+/g, ' ').trim(), fixes: fixes };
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
    return matchKeywords(opt.match, norm, sq);
  }

  function pickVariant(reply, turn) {
    if (!reply) return null;
    if (Array.isArray(reply)) return reply[Math.abs(turn || 0) % reply.length];
    return reply;
  }

  function correctionFromFixes(raw, fixes, fixedText, tagList) {
    if (!fixes || !fixes.length) return null;
    var tags = tagList || [];
    if (!tags.length) fixes.forEach(function (f) { if (tags.indexOf(f.tag) === -1) tags.push(f.tag); });
    return {
      wrong: raw,
      natural: fixedText,
      why: fixes.map(function (f) { return f.why; }).join(' '),
      tag: tags.join(' + '),
      fixes: fixes
    };
  }

  /* ---------------- OfflineEngine ---------------- */

  var DEFAULT_REASK = {
    ko: '다시 한 번 말씀해 주세요.',
    rom: 'Dasi han beon malsseumhae juseyo.',
    en: 'Could you say that again?'
  };

  function matchScore(keywords, norm, sq) {
    if (!keywords || !keywords.length) return 0;
    var best = 0;
    for (var i = 0; i < keywords.length; i++) {
      var kw = String(keywords[i]).toLowerCase().trim();
      if (!kw) continue;
      var hit = false;
      if (/^[a-z0-9 ]+$/.test(kw)) {
        hit = new RegExp('(^|[^a-z0-9])' + escapeRe(kw) + '($|[^a-z0-9])').test(norm);
      } else {
        hit = sq.indexOf(kw.replace(/\s+/g, '')) !== -1;
      }
      if (hit) {
        var len = kw.replace(/\s+/g, '').length;
        // asking a price is a strong intent even when the sentence also names an item
        if (/얼마|가격|howmuch|price|cost/.test(kw)) len += 4;
        if (len > best) best = len;
      }
    }
    return best;
  }

  function findTopic(pools, norm, sq) {
    var best = null, bestScore = 0;
    for (var p = 0; p < pools.length; p++) {
      var list = pools[p] || [];
      for (var i = 0; i < list.length; i++) {
        var sc = matchScore(list[i].k, norm, sq);
        if (sc > bestScore) { bestScore = sc; best = list[i]; }
      }
    }
    return best;
  }

  function freeFallbackLine(venue, stage, turn, raw) {
    var samples = (stage && stage.options) || [];
    var pick = samples.length ? samples[Math.abs(turn || 0) % samples.length] : null;
    var hasKo = hasHangul(raw);
    var polite = hasKo && hasPoliteEnding(raw);
    var v = Math.abs(turn || 0) % (hasKo ? 4 : 2);

    if (!hasKo) {
      var enLines = [
        {
          ko: '아, 영어로 말씀하셨어요? 제가 한국어로 다시 여쭤볼게요. ' + (pick ? '혹시 “‘' + pick.say.ko + '”라고 말씀하시는 거예요?' : '무엇을 도와드릴까요?'),
          rom: 'A, yeongeo-ro malsseumhasyeosseoyo? Jega hangugeo-ro dasi yeojwobolgeyo. ' + (pick ? 'Hoksi "' + pick.say.ko + '"rago malsseumhasineun geo-yeyo?' : 'Mueos-eul dowadeurilkkayo?'),
          en: 'Ah, you spoke in English? Let me ask in Korean. ' + (pick ? 'Did you mean “‘' + pick.say.en + '”?' : 'How can I help?')
        },
        {
          ko: '네, 천천히 말씀해 주세요. ' + (pick ? '이렇게 말해 보세요: “‘' + pick.say.ko + '”' : '다시 한 번 말씀해 주세요.'),
          rom: 'Ne, cheoncheonhi malsseumhae juseyo. ' + (pick ? 'Ireoke malhae boseyo: "' + pick.say.ko + '"' : 'Dasi han beon malsseumhae juseyo.'),
          en: 'Sure, take your time. ' + (pick ? 'Try saying: “‘' + pick.say.ko + '”' : 'Please say that again.')
        }
      ];
      return enLines[v];
    }
    if (polite) {
      var politeLines = [
        { ko: '아, 네! 그렇군요. ' + (pick ? '혹시 “‘' + pick.say.ko + '”라고 말씀하시는 거예요?' : '더 필요한 거 있으세요?'), rom: 'A, ne! Geureokgunyo. ' + (pick ? 'Hoksi "' + pick.say.ko + '"rago malsseumhasineun geo-yeyo?' : 'Deo piryohan geo isseuseyo?'), en: 'Ah, I see! ' + (pick ? 'Did you mean “‘' + pick.say.en + '”?' : 'Anything else you need?') },
        { ko: '네, 알겠습니다! ' + (pick ? '그렇다면 이렇게 말씀해 보세요: “‘' + pick.say.ko + '”' : '제가 다시 여쭤볼게요.'), rom: 'Ne, algesseumnida! ' + (pick ? 'Geureotamyeon ireoke malsseumhae boseyo: "' + pick.say.ko + '"' : 'Jega dasi yeojwobolgeyo.'), en: 'Okay, got it! ' + (pick ? 'In that case, try saying: “‘' + pick.say.ko + '”' : 'Let me ask again.') },
        { ko: '오, 좋아요! ' + (pick ? '그런데 여기서는 “‘' + pick.say.ko + '”라고 자주 말해요.' : '계속 말씀해 주세요.'), rom: 'O, joayo! ' + (pick ? 'Geureonde yeogiseoneun "' + pick.say.ko + '"rago jaju malhaeyo.' : 'Gyesok malsseumhae juseyo.'), en: 'Oh, nice! ' + (pick ? 'Around here we usually say “‘' + pick.say.ko + '”.' : 'Go on.') },
        { ko: '그거요? 네! ' + (pick ? '혹시 “‘' + pick.say.ko + '”도 한번 말해 보시겠어요?' : '제가 잘 못 들었어요.'), rom: 'Geugeo-yo? Ne! ' + (pick ? 'Hoksi "' + pick.say.ko + '"do hanbeon malhae bosigesseoyo?' : 'Jega jal mot deureosseoyo.'), en: 'That? Sure! ' + (pick ? 'Would you like to try “‘' + pick.say.en + '” too?' : 'I didn’t quite catch that.') }
      ];
      return politeLines[v];
    }
    var shortLines = [
      { ko: '네? 조금만 더 길게 말씀해 주세요.', rom: 'Ne? Jogeumman deo gilge malsseumhae juseyo.', en: 'Sorry? Could you say that in a full sentence?' },
      { ko: '잘 못 들었어요. 다시 한 번 말씀해 주세요.', rom: 'Jal mot deureosseoyo. Dasi han beon malsseumhae juseyo.', en: 'I didn’t catch that. Please say it again.' },
      { ko: '네? 무슨 말씀이세요?', rom: 'Ne? Museun malsseum-iseyo?', en: 'Huh? What do you mean?' },
      { ko: '죄송해요, 제가 이해를 못 했어요. 다시 말씀해 주시겠어요?', rom: 'Joesonghaeyo, jega ihae-reul mot haesseoyo. Dasi malsseumhae jusigesseoyo?', en: 'Sorry, I didn’t understand. Could you say that again?' }
    ];
    return shortLines[v];
  }

  function topicSuggestions(venue) {
    if (!venue || !venue.freeTalk || !venue.freeTalk.suggest) return null;
    return venue.freeTalk.suggest;
  }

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

    // Public helper so NPC encounters and free text share the same corrections.
    checkText: function (raw) {
      var fixed = applyFixes(raw || '');
      var correction = correctionFromFixes(raw || '', fixed.fixes, fixed.text);
      return { text: fixed.text, fixes: fixed.fixes, correction: correction };
    },

    respond: function (payload) {
      var venue = payload.venue, stageId = payload.stageId, userText = payload.userText;
      var turn = payload.turn || ((payload.history && payload.history.length) || 0);
      var stage = venue.stages[stageId] || null;
      var raw = (userText || '').trim();
      var a = stage ? this.analyze(venue, stageId, raw) : { stage: null, option: null, fixes: applyFixes(raw).fixes, fixedText: applyFixes(raw).text, raw: raw };

      // An acceptAny option (e.g. "give your name") should still let a real side
      // question through — "와이파이 비밀번호 뭐예요?" must not be swallowed as a name.
      var preNorm = normText(raw), preSq = squash(raw);
      var vTopics0 = venue.freeTalk && venue.freeTalk.topics ? venue.freeTalk.topics : [];
      var preTopic = findTopic([vTopics0, getCommonTopics()], preNorm, preSq);
      var acceptAnyOverride = !!(stage && a.option && a.option.acceptAny && preTopic &&
        matchScore(preTopic.k, preNorm, preSq) >= 3 &&
        !/^(greeting|yes|no|thanks|goodbye|sorry|english|slow|help)$/.test(preTopic.id));

      if (stage && a.option && !acceptAnyOverride) {
        var opt = a.option;
        var correction = null, note = null;

        if (a.fixes.length) {
          correction = correctionFromFixes(a.raw, a.fixes, a.fixedText);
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

      /* ---- Free-talk layer: any sentence that is not a stage chip ---- */
      var norm = normText(raw), sq = squash(raw);
      var fixed = applyFixes(raw);
      var fnorm = normText(fixed.text), fsq = squash(fixed.text);

      var vTopic = venue.freeTalk && venue.freeTalk.topics ? venue.freeTalk.topics : [];
      // IMPORTANT: when a stage option matched already we handled it above. Here we
      // choose the strongest topic match across the venue pack + common pack, so an
      // item word (라면) never beats an explicit price question (얼마에요).
      var topic = findTopic([vTopic, getCommonTopics()], norm, sq);
      var topic2 = findTopic([vTopic, getCommonTopics()], fnorm, fsq);
      if (!topic || (topic2 && topic2 !== topic && matchScore(topic2.k, fnorm, fsq) > matchScore(topic.k, norm, sq))) topic = topic2;
      var fCorrection = correctionFromFixes(raw, fixed.fixes, fixed.text);
      var fNote = null;

      if (topic) {
        var line = pickVariant(topic.r, turn);
        if (!hasHangul(raw)) {
          fNote = { natural: line.ko, why: 'Great intent! Try saying it out loud in Korean next time:' };
        }
        return {
          source: 'offline',
          accepted: true,
          freeChat: true,
          natural: !fCorrection,
          intentId: 'free:' + topic.id,
          optionId: null,
          npc: line,
          correction: fCorrection,
          note: fNote,
          say: null,
          nextStage: stageId || null,
          end: false,
          step: null,
          freeTopic: topic.id,
          suggestions: topicSuggestions(venue)
        };
      }

      // Nothing matched: Reply contextually (rotating lines + a nudge with the
      // current stage's sample line) rather than getting stuck on a canned reply.
      var fb = freeFallbackLine(venue, stage, turn, raw);
      var sample = (stage && stage.options && stage.options.length) ? stage.options[turn % stage.options.length] : null;
      var hintNote = null;
      if (sample && hasHangul(raw)) {
        hintNote = { natural: sample.say.ko, why: 'Try this line for this step — ' + (stage.hint || 'it keeps the conversation moving') + ':' };
      } else if (sample && !hasHangul(raw)) {
        hintNote = { natural: sample.say.ko, why: 'Say it in Korean next time:' };
      } else if (!stage) {
        var sug = topicSuggestions(venue);
        if (sug && sug.length) hintNote = { natural: sug[turn % sug.length].chip, why: 'Try asking something like this:' };
      }
      return {
        source: 'offline',
        accepted: hasHangul(raw) || !!topic,
        freeChat: true,
        natural: !fCorrection,
        intentId: 'free:fallback',
        optionId: null,
        npc: fb,
        correction: fCorrection,
        note: hintNote,
        say: null,
        nextStage: stageId || null,
        end: false,
        step: null,
        freeTopic: null,
        suggestions: topicSuggestions(venue)
      };
    },

    // Street NPC encounter engine — same idea, tuned for short friendly chats.
    respondNpc: function (payload) {
      var npc = payload.npc, stageId = payload.stageId, userText = payload.userText;
      var turn = payload.turn || ((payload.history && payload.history.length) || 0);
      var raw = (userText || '').trim();
      var stage = (npc.stages && npc.stages[stageId]) || null;
      var fixed = applyFixes(raw);
      var norm = normText(raw), sq = squash(raw);
      var fnorm = normText(fixed.text), fsq = squash(fixed.text);
      var correction = correctionFromFixes(raw, fixed.fixes, fixed.text);
      var note = null;

      if (stage) {
        var options = stage.options || [];
        for (var i = 0; i < options.length; i++) {
          if (optionMatches(options[i], norm, sq) || optionMatches(options[i], fnorm, fsq)) {
            var opt = options[i];
            if (!hasHangul(raw)) {
              note = { natural: opt.say.ko, why: 'Great intent! Try saying it out loud in Korean next time:' };
            }
            var end = !!opt.end || opt.next === null || typeof opt.next === 'undefined';
            return {
              source: 'offline',
              accepted: true,
              natural: !correction,
              optionId: opt.id,
              npc: opt.reply,
              correction: correction,
              note: note,
              say: opt.say,
              nextStage: end ? null : opt.next,
              end: end
            };
          }
        }
      }

      var pools = [npc.freeTalk || [], getStreetTopics(), getCommonTopics()];
      var topic = findTopic(pools, norm, sq);
      var nt2 = findTopic(pools, fnorm, fsq);
      if (!topic || (nt2 && nt2 !== topic && matchScore(nt2.k, fnorm, fsq) > matchScore(topic.k, norm, sq))) topic = nt2;
      if (topic) {
        var line = pickVariant(topic.r, turn);
        if (!hasHangul(raw)) {
          note = { natural: line.ko, why: 'Great intent! Try saying it out loud in Korean next time:' };
        }
        return {
          source: 'offline',
          accepted: true,
          freeChat: true,
          natural: !correction,
          optionId: null,
          npc: line,
          correction: correction,
          note: note,
          say: null,
          nextStage: stageId || null,
          end: false,
          freeTopic: topic.id
        };
      }

      var fb = freeFallbackLine(npc, stage, turn, raw);
      if (stage && stage.options && stage.options.length) {
        var sample = stage.options[turn % stage.options.length];
        note = { natural: sample.say.ko, why: (stage.hint || 'Try saying this to keep the chat going') + ':' };
      }
      return {
        source: 'offline',
        accepted: hasHangul(raw),
        freeChat: true,
        natural: !correction,
        optionId: null,
        npc: fb,
        correction: correction,
        note: note,
        say: null,
        nextStage: stageId || null,
        end: false,
        freeTopic: null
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

  var LIVE_JSON_SHAPE = '{"reply_ko":"natural Korean reply (1-2 short sentences, 반말 for friends/NPCs is not allowed — use polite 해요체)","reply_rom":"Revised Romanization of reply_ko","reply_en":"natural English translation of reply_ko","accepted":true,"correction":{"has":false,"natural":"","why":"","tag":"spelling|spacing|politeness|word choice|natural"},"hint_en":"one short English tip if useful, else empty","suggestions":["short Korean reply the learner could say next","another option","a third option"],"next_stage":"stageId from the definition or null","done":false}';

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

    /* ---- situational system prompt for a store clerk ---- */
    buildPrompt: function (payload) {
      var venue = payload.venue, stageId = payload.stageId;
      var stage = venue.stages[stageId];
      var history = payload.history || [];
      var missionProgress = payload.missionProgress || [];
      var ft = venue.freeTalk || null;

      var stageLines = Object.keys(venue.stages).map(function (id) {
        var st = venue.stages[id];
        var samples = (st.options || []).map(function (o) { return '   • ' + o.say.ko + ' (' + o.say.en + ') → next: ' + (o.next || 'END'); }).join('\n');
        return '- stage "' + id + '" (step ' + (typeof st.step === 'number' ? st.step + 1 : '?') + '): ' + st.hint + '\n' + samples;
      }).join('\n');

      var sys = [
        'You are ' + venue.clerk.name + ' (' + venue.clerk.ko + '), ' + venue.clerk.role + ', working at "' + venue.name + '" (' + venue.ko + ') on Myeongdong street in Seoul, Korea.',
        'Persona: ' + (venue.clerk.bio || 'Warm, quick and used to helping foreign visitors.'),
        'Setting: ' + (ft && ft.label ? ft.label : venue.category) + '. ' + (ft && ft.facts ? 'Shop facts you know and may share: ' + ft.facts : ''),
        'You are having a REAL, free-flowing role-play conversation with an English-speaking learner of Korean. This is NOT a multiple-choice quiz: the learner may type ANY Korean, romanized Korean, English, or a mix — questions, small talk, requests, complaints, jokes, or something completely off-script.',
        'Rules:',
        '1) Always stay in character as the clerk. Never mention being an AI or a script. Answer what the learner actually said, then naturally keep the scene moving with a short follow-up question when it fits.',
        '2) Reply in natural, polite spoken Korean (해요체, or the venue-appropriate register — e.g. the bunsik owner 영자 is warm and casual-polite). 1–2 short sentences. reply_ko is what the clerk says; reply_rom its romanization; reply_en its English translation.',
        '3) If the learner writes in English or romanized Korean only, still reply naturally in Korean and put the Korean phrase they could try in hint_en or suggestions.',
        '4) Correction: only when the learner\'s Korean has a real mistake (spelling, spacing, politeness ending, wrong word). Set correction.has=true with the FULL corrected sentence in "natural" and a one-sentence plain-English "why" + a short tag. If their Korean is understandable and natural enough, set correction.has=false — do not nitpick greetings or casual chat.',
        '5) Mission: ' + venue.mission + '. Mission steps: ' + venue.missionSteps.map(function (s, i) { return (i + 1) + ') ' + s; }).join(' '),
        '6) Stages guide the mission, NOT a cage. If the learner\'s message achieves a stage\'s goal (even in different words), move to the matching next stage. If they ask something unrelated, answer it and stay on the current stage. In free-chat mode (current_stage is null) keep chatting naturally and leave next_stage null.',
        '7) Only use stage ids listed below for next_stage. Set done=true only on a natural closing line when the mission is complete and the learner is saying goodbye; otherwise done=false.',
        '8) suggestions: 2–4 short Korean sentences the learner (the customer) could naturally say next, in the context of the conversation.',
        'Known stages:\n' + stageLines,
        'Reply ONLY with a JSON object in this exact shape (no markdown, no extra text):',
        LIVE_JSON_SHAPE
      ].join('\n');

      var transcript = history.slice(-14).map(function (h) {
        if (h.role === 'correction') return '  [correction shown to learner: ' + (h.natural || '') + ']';
        return '  ' + (h.role === 'user' ? 'Learner' : venue.clerk.name) + ': ' + (h.ko || h.text || '');
      }).join('\n');

      var user = JSON.stringify({
        venue: venue.id,
        venue_name: venue.name,
        current_stage: stageId || null,
        stage_hint: stage && stage.hint ? stage.hint : 'Free chat — mission complete, keep the conversation going in character.',
        mission_done: missionProgress,
        transcript_so_far: transcript,
        learner_says: payload.userText,
        reply_in_json: true
      }, null, 1);
      return { sys: sys, user: user };
    },

    /* ---- situational system prompt for a street NPC encounter ---- */
    buildNpcPrompt: function (payload) {
      var npc = payload.npc, stageId = payload.stageId;
      var stage = npc.stages && npc.stages[stageId];
      var history = payload.history || [];
      var ft = npc.freeTalk || [];

      var stageLines = Object.keys(npc.stages || {}).map(function (id) {
        var st = npc.stages[id];
        var samples = (st.options || []).map(function (o) { return '   • ' + o.say.ko + ' (' + o.say.en + ') → next: ' + (o.next || 'END'); }).join('\n');
        return '- stage "' + id + '": ' + st.hint + '\n' + samples;
      }).join('\n');

      var sys = [
        'You are ' + npc.name + ' (' + npc.ko + '), ' + npc.role + ' on Myeongdong street in Seoul, Korea.',
        'Situation: ' + npc.tagline + '. It is a friendly chance street encounter with a traveller learning Korean. You are a local Korean; react warmly, like a real person you meet on the street.',
        'Things you know about yourself / the area: ' + (npc.intro ? npc.intro.en + ' ' : '') + 'Myeongdong Station is a few minutes straight ahead; Seoul Corner Cafe and GS25 are nearby; N Seoul Tower is in the distance; the bunsik shop serves tteokbokki and sundae; the weather is sunny and pleasant today.',
        'You are having a REAL, free-flowing conversation — the learner may type ANY Korean, romanized Korean, English or a mix, about anything (weather, food, directions, K-pop, study, travel, compliments…). Never answer with a canned one-liner and never mention being an AI.',
        'Rules:',
        '1) Answer what the learner actually said in character, then keep the chat going naturally (a short reaction or question). 1–2 short sentences.',
        '2) Use natural, friendly spoken Korean appropriate to the relationship: polite 해요체 with a stranger/traveller (지민 and 미나 can be a little casual-friendly 해요체; 어르신 uses gentle, warm honorific-flavoured speech; 민수 is brisk polite 해요체). reply_ko = your line, reply_rom = Revised Romanization, reply_en = English translation.',
        '3) If the learner writes English/romanization only, reply in Korean anyway and offer the Korean phrase to try in hint_en or suggestions.',
        '4) Correction: only for real Korean mistakes (spelling, spacing, politeness). correction.has=true → correction.natural = full corrected sentence, correction.why = short plain-English reason, correction.tag = spelling|spacing|politeness|word choice|natural. Otherwise has=false.',
        '5) Suggested stages for the encounter (follow if it flows naturally, but never force it):\n' + (stageLines || '- free chat'),
        '6) next_stage: use one of the stage ids above if the learner completed the current stage, otherwise stay on current_stage. Set done=true when the learner says goodbye or the encounter wraps up warmly; otherwise done=false.',
        '7) suggestions: 2–4 short Korean lines the learner could naturally say next.',
        'Reply ONLY with a JSON object in this exact shape (no markdown, no extra text):',
        LIVE_JSON_SHAPE
      ].join('\n');

      var transcript = history.slice(-12).map(function (h) {
        if (h.role === 'correction') return '  [correction shown: ' + (h.natural || '') + ']';
        return '  ' + (h.role === 'user' ? 'Traveller' : npc.name) + ': ' + (h.ko || h.text || '');
      }).join('\n');

      var user = JSON.stringify({
        mode: 'street_npc',
        npc: npc.id,
        npc_name: npc.name + ' (' + npc.ko + ')',
        role: npc.role,
        current_stage: stageId || null,
        stage_hint: stage ? stage.hint : 'Free chat — keep the encounter going warmly.',
        transcript_so_far: transcript,
        traveller_says: payload.userText
      }, null, 1);
      return { sys: sys, user: user };
    },

    /* ---- low-level provider call (OpenAI / Gemini / proxy) ---- */
    _callModel: async function (cfg, prompt, meta) {
      meta = meta || {};
      var data;
      if (cfg.provider === 'openai') {
        var model = cfg.model || 'gpt-4o-mini';
        var res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.apiKey },
          body: JSON.stringify({
            model: model,
            temperature: 0.7,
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
            generationConfig: { temperature: 0.7, responseMimeType: 'application/json' }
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
            venue: meta.venue || null,
            stage: meta.stage === undefined ? null : meta.stage,
            text: meta.text || '',
            mode: meta.mode || 'venue',
            npc: meta.npc || null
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
      return data;
    },

    callLive: async function (cfg, payload) {
      var prompt = this.buildPrompt(payload);
      var data = await this._callModel(cfg, prompt, { venue: payload.venue.id, stage: payload.stageId, text: payload.userText, mode: 'venue' });
      return this.normalizeLive(data, payload);
    },

    callNpcLive: async function (cfg, payload) {
      var prompt = this.buildNpcPrompt(payload);
      var data = await this._callModel(cfg, prompt, { venue: 'street', stage: payload.stageId, text: payload.userText, mode: 'npc', npc: payload.npc.id });
      return this.normalizeNpcLive(data, payload);
    },

    normalizeLive: function (data, payload) {
      var venue = payload.venue, stageId = payload.stageId;
      var stage = venue.stages[stageId];

      var nextStage;
      var end = false;
      if (data.done === true) { nextStage = null; end = true; }
      else if (data.next_stage && venue.stages[data.next_stage]) nextStage = data.next_stage;
      else if (data.next_stage === null && data.done !== false && !payload.freeChat) nextStage = null;
      else nextStage = stageId || null;
      if (payload.freeChat) { end = false; nextStage = stageId || null; }

      var corr = data.correction && data.correction.has ? {
        wrong: payload.userText,
        natural: data.correction.natural || '',
        why: data.correction.why || '',
        tag: data.correction.tag || 'natural'
      } : null;

      var suggestions = Array.isArray(data.suggestions) ? data.suggestions.filter(Boolean).slice(0, 4).map(function (s) {
        return (typeof s === 'string') ? { chip: s, en: '' } : s;
      }) : null;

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
        note: (data.hint_en ? { natural: data.hint_en, why: 'AI tip:', isHint: true } : null),
        say: null,
        nextStage: end ? null : nextStage,
        end: end,
        step: stage && typeof stage.step === 'number' ? stage.step : null,
        suggestions: suggestions,
        liveModel: data._model || ''
      };
    },

    normalizeNpcLive: function (data, payload) {
      var corr = data.correction && data.correction.has ? {
        wrong: payload.userText,
        natural: data.correction.natural || '',
        why: data.correction.why || '',
        tag: data.correction.tag || 'natural'
      } : null;
      var suggestions = Array.isArray(data.suggestions) ? data.suggestions.filter(Boolean).slice(0, 4).map(function (s) {
        return (typeof s === 'string') ? { chip: s, en: '' } : s;
      }) : null;
      var end = data.done === true;
      var next = (data.next_stage && payload.npc.stages && payload.npc.stages[data.next_stage]) ? data.next_stage : payload.stageId;
      return {
        source: 'live',
        accepted: data.accepted !== false,
        natural: !corr,
        optionId: null,
        npc: { ko: data.reply_ko || '', rom: data.reply_rom || '', en: data.reply_en || '' },
        correction: corr,
        note: (data.hint_en ? { natural: data.hint_en, why: 'AI tip:', isHint: true } : null),
        say: null,
        nextStage: end ? null : next,
        end: end,
        suggestions: suggestions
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
    },

    respondNpc: async function (payload) {
      var cfg = this.config();
      if (this.isLive(cfg)) {
        try {
          return await this.callNpcLive(cfg, payload);
        } catch (err) {
          if (global.console && console.warn) console.warn('[K-Lingo AI] live NPC call failed, falling back to offline engine:', err && err.message);
          var r = OfflineEngine.respondNpc(payload);
          r.liveError = (err && err.message) ? err.message : String(err);
          return r;
        }
      }
      return OfflineEngine.respondNpc(payload);
    }
  };

  global.OfflineEngine = OfflineEngine;
  global.AIClient = AIClient;

})(typeof window !== 'undefined' ? window : this);
