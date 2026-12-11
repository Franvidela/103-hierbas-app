/*
 * Morse paso a paso · Núcleo
 *
 * Estado, audio (Web Audio API), tiempos morse/Farnsworth, navegación,
 * ajustes y utilidades compartidas. Sin dependencias externas.
 */
(function () {
  'use strict';

  const D = window.MORSE_DATA;
  const main = document.getElementById('main');
  const live = document.getElementById('live');
  const toastEl = document.getElementById('toast');
  const settingsModal = document.getElementById('settings-modal');
  const STORAGE_KEY = 'morse.progreso.v1';
  const PASS = 0.75;

  const App = window.MorseApp = window.MorseApp || {};
  App.D = D;
  App.PASS = PASS;
  App.views = {};

  if (!D) {
    main.innerHTML = '<p style="padding:2rem;font-family:sans-serif">No se pudieron cargar los datos de la app.</p>';
    return;
  }

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  App.$ = $;
  App.$$ = $$;

  /* ------------------------------------------------------------------ *
   * Índices
   * ------------------------------------------------------------------ */

  const ALL = [].concat(D.letters, D.digits, D.punctuation, D.prosigns);
  const ENTRY = Object.create(null);
  ALL.forEach(function (e) { ENTRY[e.ch] = e; });

  const DECODE = Object.create(null);
  [].concat(D.letters, D.digits, D.punctuation).forEach(function (e) {
    if (!DECODE[e.code]) DECODE[e.code] = e.ch;
  });
  // Prosignos cuyo patrón no coincide con ningún signo de puntuación.
  ['SOS', 'SK', 'HH', 'KA'].forEach(function (key) {
    const e = entryFor(key);
    if (e && !DECODE[e.code]) DECODE[e.code] = key;
  });

  const ALIASES = {
    'PUNTO': '.', 'COMA': ',', 'INTERROGACION': '?', 'INTERROGACIÓN': '?',
    'BARRA': '/', 'ARROBA': '@', 'COMILLAS': '"', 'APOSTROFO': "'", 'APÓSTROFO': "'",
    'EXCLAMACION': '!', 'EXCLAMACIÓN': '!', 'PARENTESIS': '(', 'PARÉNTESIS': '(',
    'DOS PUNTOS': ':', 'PUNTO Y COMA': ';', 'IGUAL': '=', 'MAS': '+', 'MÁS': '+',
    'GUION': '-', 'GUION BAJO': '_', 'DOLAR': '$', 'DÓLAR': '$', 'AMPERSAND': '&',
    'CERO': '0', 'UNO': '1', 'DOS': '2', 'TRES': '3', 'CUATRO': '4',
    'CINCO': '5', 'SEIS': '6', 'SIETE': '7', 'OCHO': '8', 'NUEVE': '9',
    'SOCORRO': 'SOS', 'FIN DEL MENSAJE': 'AR', 'FIN DEL CONTACTO': 'SK',
    'NUEVO PARRAFO': 'BT', 'NUEVO PÁRRAFO': 'BT', 'ESPERA': 'AS', 'ERROR': 'HH',
    'ATENCION': 'KA', 'ATENCIÓN': 'KA'
  };

  function entryFor(key) {
    if (key == null) return null;
    return ENTRY[String(key).toUpperCase()] || null;
  }

  function entryName(e) {
    if (!e) return '';
    return e.name || e.phonetic || e.ch;
  }

  function codeLabel(code) {
    return String(code).split('').map(function (c) {
      return c === '.' ? 'punto' : 'raya';
    }).join(' ');
  }

  App.entryFor = entryFor;
  App.entryName = entryName;
  App.codeLabel = codeLabel;

  /* ------------------------------------------------------------------ *
   * Estado
   * ------------------------------------------------------------------ */

  function defaultState() {
    return {
      version: 1,
      settings: {
        charWpm: 20,
        effWpm: 12,
        tone: 700,
        volume: 60,
        muted: false,
        showPattern: false,
        spanishCh: true,
        autoplay: true,
        haptics: true,
        contrast: false,
        motion: false
      },
      lessons: {},
      stats: { answers: 0, correct: 0, charStats: {}, days: [], bestWpm: 0 },
      practice: { mode: 'listen', set: 'lesson', count: 20 },
      daily: null
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      return {
        ...base,
        ...saved,
        settings: { ...base.settings, ...(saved.settings || {}) },
        stats: { ...base.stats, ...(saved.stats || {}) },
        practice: { ...base.practice, ...(saved.practice || {}) },
        lessons: saved.lessons && typeof saved.lessons === 'object' ? saved.lessons : {},
        daily: saved.daily || null
      };
    } catch (err) {
      return base;
    }
  }

  let state = loadState();

  Object.defineProperty(App, 'state', { get: function () { return state; } });

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) { /* memoria */ }
  }

  function resetState() {
    state = defaultState();
    save();
  }

  App.save = save;
  App.defaultState = defaultState;
  App.resetState = resetState;

  /* ------------------------------------------------------------------ *
   * Utilidades de texto y HTML
   * ------------------------------------------------------------------ */

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function codeHTML(code, cls) {
    const label = codeLabel(code);
    const bits = String(code).split('').map(function (c) {
      return '<i class="sym ' + (c === '.' ? 'dot' : 'dash') + '"></i>';
    }).join('');
    return '<span class="code ' + (cls || '') + '" role="img" aria-label="' + esc(label) + '">' + bits + '</span>';
  }

  function charCard(e, opts) {
    opts = opts || {};
    const name = entryName(e);
    const sub = e.name ? '' : (e.phonetic || '');
    return '<button class="char-card' + (opts.cls ? ' ' + opts.cls : '') + '" type="button" data-action="play-key" data-key="' + esc(e.ch) + '" aria-label="' + esc(e.ch) + ': ' + esc(codeLabel(e.code)) + '. Reproducir">' +
      '<span class="cc-top"><span class="cc-ch">' + esc(e.ch) + '</span>' + (sub ? '<span class="cc-name">' + esc(sub) + '</span>' : '') + '</span>' +
      codeHTML(e.code, 'cc-code') +
      (e.name ? '<span class="cc-name">' + esc(e.name) + '</span>' : '') +
      '</button>';
  }

  function starsHTML(n) {
    n = n || 0;
    let out = '<span class="stars" aria-label="' + n + ' de 3 estrellas">';
    for (let i = 0; i < 3; i++) out += '<span class="star' + (i < n ? ' on' : '') + '" aria-hidden="true">★</span>';
    return out + '</span>';
  }

  function progressBar(value, total, label) {
    const pct = total ? Math.max(0, Math.min(100, Math.round(value / total * 100))) : 0;
    return '<div class="progress" role="progressbar" aria-label="' + esc(label || 'Progreso') + '" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + value + '"><span style="width:' + pct + '%"></span></div>';
  }

  function icon(name) {
    const icons = {
      route: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/><path d="M8 7h7M8 11h5"/></svg>',
      pulse: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l2-6 4 12 2-6h6"/></svg>',
      key: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="15" width="4" height="6" rx="2"/><rect x="17" y="15" width="4" height="6" rx="2"/><path d="M12 8v4"/></svg>',
      swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
      book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/></svg>',
      play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7L8 5Z"/></svg>',
      lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
      check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>'
    };
    return icons[name] || '';
  }

  App.esc = esc;
  App.codeHTML = codeHTML;
  App.charCard = charCard;
  App.starsHTML = starsHTML;
  App.progressBar = progressBar;
  App.icon = icon;

  function normalizeText(text, spanishCh) {
    let s = String(text == null ? '' : text).toUpperCase();
    s = s.replace(/[ÁÀÄÂ]/g, 'A').replace(/[ÉÈËÊ]/g, 'E').replace(/[ÍÌÏÎ]/g, 'I')
      .replace(/[ÓÒÖÔ]/g, 'O').replace(/[ÚÙÜÛ]/g, 'U').replace(/Ç/g, 'C')
      .replace(/[¿]/g, '?').replace(/[¡]/g, '!')
      .replace(/[«»“”]/g, '"').replace(/[‘’]/g, "'")
      .replace(/[–—−]/g, '-');
    s = s.replace(/[^A-Z0-9Ñ.,?!/'"()&:;=+\-_@$ ]/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    if (!spanishCh) s = s.replace(/Ñ/g, 'N');
    return s;
  }

  function canonicalAnswer(value) {
    const v = String(value == null ? '' : value).trim().toUpperCase().replace(/\s+/g, ' ');
    return ALIASES[v] || v;
  }

  App.normalizeText = normalizeText;
  App.canonicalAnswer = canonicalAnswer;

  function touchDay() {
    const key = todayKey();
    if (!state.stats.days.includes(key)) {
      state.stats.days.push(key);
      if (state.stats.days.length > 500) state.stats.days = state.stats.days.slice(-500);
    }
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function streakDays() {
    const set = new Set(state.stats.days || []);
    const d = new Date();
    if (!set.has(todayKey())) d.setDate(d.getDate() - 1);
    let count = 0;
    for (let guard = 0; guard < 800; guard++) {
      const key = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
      if (!set.has(key)) break;
      count++;
      d.setDate(d.getDate() - 1);
    }
    return count;
  }

  function overallAccuracy() {
    const s = state.stats;
    if (!s.answers) return 0;
    return Math.round(s.correct / s.answers * 100);
  }

  function recordAnswer(keys, ok) {
    state.stats.answers++;
    if (ok) state.stats.correct++;
    (Array.isArray(keys) ? keys : [keys]).forEach(function (key) {
      if (!key) return;
      const cs = state.stats.charStats[key] || { seen: 0, correct: 0 };
      cs.seen++;
      if (ok) cs.correct++;
      state.stats.charStats[key] = cs;
    });
    touchDay();
    save();
  }

  function weakKeys(limit) {
    return Object.keys(state.stats.charStats).map(function (key) {
      const cs = state.stats.charStats[key];
      return { key: key, seen: cs.seen, acc: cs.seen ? cs.correct / cs.seen : 1 };
    }).filter(function (x) {
      return x.seen >= 3 && x.acc < 0.85 && entryFor(x.key);
    }).sort(function (a, b) { return a.acc - b.acc || b.seen - a.seen; })
      .slice(0, limit || 8).map(function (x) { return x.key; });
  }

  function lessonById(id) {
    return D.lessons.find(function (l) { return l.id === id; }) || null;
  }

  function lessonDone(id) {
    return Boolean(state.lessons[id] && state.lessons[id].done);
  }

  function isLessonUnlocked(id) {
    const idx = D.lessons.findIndex(function (l) { return l.id === id; });
    if (idx <= 0) return idx === 0;
    return lessonDone(D.lessons[idx - 1].id);
  }

  function nextLesson() {
    return D.lessons.find(function (l) { return !lessonDone(l.id); }) || null;
  }

  function doneLessonCount() {
    return D.lessons.filter(function (l) { return lessonDone(l.id); }).length;
  }

  function learnedKeys() {
    const next = nextLesson();
    const out = [];
    D.lessons.forEach(function (l) {
      if (lessonDone(l.id) || (next && l.id === next.id)) {
        l.chars.forEach(function (k) { if (!out.includes(k)) out.push(k); });
      }
    });
    return out;
  }

  function practicePool(set) {
    let pool = [];
    if (set === 'letters') pool = D.letters.map(function (e) { return e.ch; });
    else if (set === 'numbers') pool = D.digits.map(function (e) { return e.ch; });
    else if (set === 'punct') pool = D.punctuation.map(function (e) { return e.ch; });
    else if (set === 'all') pool = [].concat(D.letters, D.digits, D.punctuation).map(function (e) { return e.ch; });
    else if (set === 'weak') pool = weakKeys(12);
    else pool = learnedKeys();
    if (pool.length < 2) pool = ['E', 'T', 'A', 'N'];
    return pool.filter(function (k) { return entryFor(k); });
  }

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function seededShuffle(arr, seed) {
    const a = arr.slice();
    let s = seed >>> 0;
    function rnd() {
      s += 0x6D2B79F5;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function makeOptions(target, pool, count, seed) {
    count = count || 4;
    const opts = [target];
    let rest = pool.filter(function (k) { return k !== target; });
    rest = seed == null ? shuffle(rest) : seededShuffle(rest, seed);
    for (let i = 0; rest.length && opts.length < count; i++) opts.push(rest.shift());
    return seed == null ? shuffle(opts) : seededShuffle(opts, seed + 7);
  }

  function dailyChallenge() {
    const key = todayKey();
    if (state.daily && state.daily.date === key) return state.daily;
    let pool = learnedKeys();
    if (pool.length < 4) pool = ['E', 'T', 'A', 'N'];
    const seed = hashStr(key);
    const target = pool[seed % pool.length];
    const all = [].concat(pool, ['E', 'T', 'A', 'N', 'K', 'M', 'S', 'O']);
    const unique = all.filter(function (k, i) { return all.indexOf(k) === i; });
    state.daily = {
      date: key,
      key: target,
      options: makeOptions(target, unique, 4, seed),
      answered: false,
      correct: false
    };
    save();
    return state.daily;
  }

  App.todayKey = todayKey;
  App.streakDays = streakDays;
  App.overallAccuracy = overallAccuracy;
  App.recordAnswer = recordAnswer;
  App.weakKeys = weakKeys;
  App.lessonById = lessonById;
  App.lessonDone = lessonDone;
  App.isLessonUnlocked = isLessonUnlocked;
  App.nextLesson = nextLesson;
  App.doneLessonCount = doneLessonCount;
  App.learnedKeys = learnedKeys;
  App.practicePool = practicePool;
  App.shuffle = shuffle;
  App.makeOptions = makeOptions;
  App.dailyChallenge = dailyChallenge;
  App.touchDay = touchDay;

  /* ------------------------------------------------------------------ *
   * Audio
   * ------------------------------------------------------------------ */

  const audio = {
    ctx: null,
    master: null,
    playing: null,
    key: null
  };

  function ensureAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audio.ctx) {
      try {
        audio.ctx = new AC();
        audio.master = audio.ctx.createGain();
        audio.master.gain.value = 0.9;
        audio.master.connect(audio.ctx.destination);
      } catch (err) {
        return null;
      }
    }
    if (audio.ctx.state === 'suspended') audio.ctx.resume().catch(function () {});
    return audio.ctx;
  }

  function volumeLevel() {
    if (state.settings.muted) return 0;
    return Math.max(0, Math.min(1, state.settings.volume / 100));
  }

  function timing() {
    const c = Math.max(5, Math.min(40, state.settings.charWpm || 20));
    const e = Math.max(5, Math.min(c, state.settings.effWpm || c));
    const u = 1200 / c;
    if (e >= c) return { u: u, letter: 3 * u, word: 7 * u, c: c, e: e };
    // Farnsworth: conserva la duración de cada letra y alarga las pausas
    // proporcionalmente hasta que PARIS dure 60000 / e milisegundos.
    const target = 60000 / e;
    const marks = 31 * u;
    const baseGaps = 19 * u;
    const gaps = Math.max(baseGaps, target - marks);
    const k = gaps / baseGaps;
    return { u: u, letter: 3 * u * k, word: 7 * u * k, c: c, e: e };
  }

  function tokenMs(tok, tim) {
    if (tok.t === 'tone') return tok.u * tim.u;
    if (tok.t === 'gap') return tok.u * tim.u;
    if (tok.t === 'letter') return tim.letter;
    if (tok.t === 'word') return tim.word;
    return 0;
  }

  function entryTokens(entry) {
    const symbols = String(entry.code).split('');
    const out = [];
    symbols.forEach(function (s, i) {
      out.push({ t: 'tone', u: s === '.' ? 1 : 3, block: 0, key: entry.ch });
      if (i < symbols.length - 1) out.push({ t: 'gap', u: 1 });
    });
    return out;
  }

  function textTokens(text, opts) {
    opts = opts || {};
    const spanishCh = opts.spanishCh == null ? state.settings.spanishCh : opts.spanishCh;
    const clean = opts.clean != null ? opts.clean : normalizeText(text, spanishCh);
    const words = clean.split(' ').filter(Boolean);
    const tokens = [];
    let block = 0;
    words.forEach(function (word, wi) {
      if (wi > 0) tokens.push({ t: 'word' });
      let i = 0;
      while (i < word.length) {
        let key = word[i];
        if (spanishCh && key === 'C' && word[i + 1] === 'H') {
          key = 'CH';
          i += 2;
        } else {
          i++;
        }
        const entry = entryFor(key);
        if (!entry) continue;
        entryTokens(entry).forEach(function (tok) {
          if (tok.t === 'tone') tokens.push({ t: 'tone', u: tok.u, block: block, key: key });
          else tokens.push(tok);
        });
        block++;
        if (i < word.length) tokens.push({ t: 'letter' });
      }
    });
    return { tokens: tokens, clean: clean, charCount: block, spanishCh: spanishCh };
  }

  function encodeText(text, spanishCh) {
    const useSpanish = spanishCh == null ? state.settings.spanishCh : spanishCh;
    const clean = normalizeText(text, useSpanish);
    const words = clean.split(' ').filter(Boolean);
    const items = [];
    const wordCodes = [];
    words.forEach(function (word, wi) {
      const codes = [];
      let i = 0;
      while (i < word.length) {
        let key = word[i];
        if (useSpanish && key === 'C' && word[i + 1] === 'H') {
          key = 'CH';
          i += 2;
        } else {
          i++;
        }
        const e = entryFor(key);
        if (!e) continue;
        codes.push(e.code);
        items.push({ key: key, code: e.code, word: wi });
      }
      wordCodes.push(codes.join(' '));
    });
    return { clean: clean, items: items, words: wordCodes, morse: wordCodes.join(' / ') };
  }

  function decodeMorse(text) {
    const input = String(text == null ? '' : text).replace(/[·•]/g, '.').replace(/[—–−]/g, '-');
    const words = input.replace(/\|/g, '/').split(/\s*\/\s*|\n+/);
    return words.map(function (word) {
      return word.trim().split(/\s+/).filter(Boolean).map(function (code) {
        return DECODE[code] || '¿';
      }).join('');
    }).filter(Boolean).join(' ');
  }

  function setLamp(on) {
    $$('[data-lamp]').forEach(function (el) { el.classList.toggle('is-on', Boolean(on)); });
  }

  function scheduleTone(when, dur, nodes) {
    const vol = volumeLevel();
    if (vol <= 0 || !audio.ctx) return;
    const ctx = audio.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const attack = Math.min(0.006, dur / 4);
    const release = Math.min(0.008, dur / 4);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(state.settings.tone || 700, when);
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(vol * 0.8, when + attack);
    gain.gain.setValueAtTime(vol * 0.8, when + Math.max(attack, dur - release));
    gain.gain.linearRampToValueAtTime(0, when + dur);
    osc.connect(gain);
    gain.connect(audio.master);
    osc.start(when);
    osc.stop(when + dur + 0.02);
    osc.onended = function () {
      try { osc.disconnect(); gain.disconnect(); } catch (err) { /* nada */ }
    };
    nodes.push(osc);
  }

  function playTokens(tokens, opts) {
    opts = opts || {};
    stopAudio();
    const ctx = ensureAudio();
    if (!ctx) { toast('Este navegador no puede reproducir audio.'); return; }
    if (!tokens || !tokens.length) return;

    const tim = timing();
    const t0 = ctx.currentTime + 0.09;
    let t = t0;
    const schedule = [];
    const nodes = [];
    tokens.forEach(function (tok) {
      const ms = tokenMs(tok, tim);
      if (tok.t === 'tone') scheduleTone(t, Math.max(0.012, ms / 1000), nodes);
      schedule.push({ tok: tok, start: t, end: t + ms / 1000 });
      t += ms / 1000;
    });
    const total = t - t0;
    const play = {
      start: t0,
      total: total,
      schedule: schedule,
      opts: opts,
      nodes: nodes,
      done: false,
      raf: 0,
      timer: 0,
      lastBlock: null
    };
    audio.playing = play;

    function finish(completed) {
      if (play.done) return;
      play.done = true;
      if (audio.playing === play) audio.playing = null;
      cancelAnimationFrame(play.raf);
      clearTimeout(play.timer);
      setLamp(false);
      if (opts.onChar) opts.onChar(-1);
      if (opts.onDone) opts.onDone(completed);
    }

    function frame() {
      if (play.done || audio.playing !== play) return;
      const now = ctx.currentTime;
      if (now >= t0 + total + 0.02) { finish(true); return; }
      let current = null;
      for (let i = 0; i < schedule.length; i++) {
        if (now >= schedule[i].start && now < schedule[i].end) { current = schedule[i]; break; }
      }
      setLamp(Boolean(current && current.tok.t === 'tone'));
      let block = -1;
      if (current && current.tok.t === 'tone' && current.tok.block != null) block = current.tok.block;
      if (block !== play.lastBlock) {
        play.lastBlock = block;
        if (opts.onChar) opts.onChar(block);
      }
      play.raf = requestAnimationFrame(frame);
    }

    play.raf = requestAnimationFrame(frame);
    play.timer = setTimeout(function () { finish(true); }, (total + 0.35) * 1000);
    play.finish = finish;
  }

  function stopAudio() {
    const play = audio.playing;
    if (play) {
      play.done = true;
      audio.playing = null;
      cancelAnimationFrame(play.raf);
      clearTimeout(play.timer);
      play.nodes.forEach(function (n) { try { n.stop(); } catch (err) { /* ya parado */ } });
      setLamp(false);
      if (play.opts && play.opts.onChar) play.opts.onChar(-1);
    }
    stopKeyTone();
  }

  function playEntry(key, opts) {
    const e = entryFor(key);
    if (!e) return;
    playTokens(entryTokens(e), opts);
  }

  function playText(text, opts) {
    const built = textTokens(text);
    playTokens(built.tokens, opts);
    return built;
  }

  function startKeyTone() {
    const ctx = ensureAudio();
    if (!ctx) return;
    stopKeyTone();
    const vol = volumeLevel();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = 'sine';
    osc.frequency.value = state.settings.tone || 700;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(vol * 0.8, now + 0.006);
    osc.connect(gain);
    gain.connect(audio.master);
    osc.start(now);
    audio.key = { osc: osc, gain: gain };
  }

  function stopKeyTone() {
    if (!audio.key || !audio.ctx) return;
    const ctx = audio.ctx;
    const osc = audio.key.osc;
    const gain = audio.key.gain;
    const now = ctx.currentTime;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.008);
      osc.stop(now + 0.025);
    } catch (err) { /* nada */ }
    audio.key = null;
  }

  function vibrate(pattern) {
    if (!state.settings.haptics) return;
    try {
      if (navigator.vibrate) {
        navigator.vibrate(pattern);
      } else if (window.AndroidVibrate && window.AndroidVibrate.vibrate) {
        const ms = Array.isArray(pattern) ? pattern[0] : pattern;
        window.AndroidVibrate.vibrate(ms);
      }
    } catch (err) { /* sin vibración */ }
  }

  App.ensureAudio = ensureAudio;
  App.timing = timing;
  App.tokenMs = tokenMs;
  App.textTokens = textTokens;
  App.encodeText = encodeText;
  App.decodeMorse = decodeMorse;
  App.playTokens = playTokens;
  App.playEntry = playEntry;
  App.playText = playText;
  App.stopAudio = stopAudio;
  App.startKeyTone = startKeyTone;
  App.stopKeyTone = stopKeyTone;
  App.vibrate = vibrate;
  App.setLamp = setLamp;

  /* ------------------------------------------------------------------ *
   * Mensajes
   * ------------------------------------------------------------------ */

  let toastTimer = 0;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2800);
  }

  function announce(msg) {
    if (!live) return;
    live.textContent = '';
    setTimeout(function () { live.textContent = msg; }, 30);
  }

  App.toast = toast;
  App.announce = announce;

  /* ------------------------------------------------------------------ *
   * Ajustes y apariencia
   * ------------------------------------------------------------------ */

  function applySettings() {
    document.body.classList.toggle('contrast', Boolean(state.settings.contrast));
    document.body.classList.toggle('reduce-motion', Boolean(state.settings.motion));
    const mute = document.getElementById('mute-toggle');
    if (mute) {
      mute.classList.toggle('is-muted', Boolean(state.settings.muted));
      mute.setAttribute('aria-pressed', String(Boolean(state.settings.muted)));
      mute.setAttribute('aria-label', state.settings.muted ? 'Activar el sonido' : 'Silenciar el sonido');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.settings.contrast ? '#0f1210' : '#f4efe3');
    if (window.AndroidTheme && window.AndroidTheme.setContrast) {
      try { window.AndroidTheme.setContrast(Boolean(state.settings.contrast)); } catch (err) { /* navegador */ }
    }
  }

  function syncSettingsUI() {
    const s = state.settings;
    const set = function (id, value) {
      const el = document.getElementById(id);
      if (el) el.value = value;
    };
    set('set-tone', s.tone);
    set('set-volume', s.volume);
    set('set-wpm', s.charWpm);
    set('set-eff', s.effWpm);
    const toneVal = document.getElementById('tone-value');
    const volVal = document.getElementById('volume-value');
    const wpmVal = document.getElementById('wpm-value');
    const effVal = document.getElementById('eff-value');
    const note = document.getElementById('speed-note');
    const tim = timing();
    if (toneVal) toneVal.textContent = s.tone + ' Hz';
    if (volVal) volVal.textContent = s.volume + ' %';
    if (wpmVal) wpmVal.textContent = tim.c + ' WPM';
    if (effVal) effVal.textContent = tim.e + ' WPM';
    if (note) note.textContent = 'Carácter ' + tim.c + ' WPM · pausas de ' + tim.e + ' WPM. Un punto dura ' + Math.round(tim.u) + ' ms; entre letras, ' + Math.round(tim.letter) + ' ms.';
    const toggle = function (id, value) {
      const el = document.getElementById(id);
      if (el) el.checked = Boolean(value);
    };
    toggle('set-pattern', s.showPattern);
    toggle('set-spanish', s.spanishCh);
    toggle('set-autoplay', s.autoplay);
    toggle('set-haptics', s.haptics);
    toggle('set-contrast', s.contrast);
    toggle('set-motion', s.motion);
  }

  function openSettings() {
    if (!settingsModal) return;
    syncSettingsUI();
    settingsModal.hidden = false;
    document.body.classList.add('modal-open');
    const close = settingsModal.querySelector('.modal-head [data-close-settings]');
    if (close) close.focus();
  }

  function closeSettings() {
    if (!settingsModal) return;
    settingsModal.hidden = true;
    document.body.classList.remove('modal-open');
    const btn = document.getElementById('settings-btn');
    if (btn) btn.focus();
  }

  function initSettings() {
    if (!settingsModal) return;

    document.getElementById('settings-btn').addEventListener('click', openSettings);
    $$('[data-close-settings]').forEach(function (el) { el.addEventListener('click', closeSettings); });

    const onRange = function (id, fn) {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', fn);
    };

    onRange('set-tone', function () {
      state.settings.tone = Number(this.value);
      save();
      syncSettingsUI();
    });
    onRange('set-volume', function () {
      state.settings.volume = Number(this.value);
      if (state.settings.volume > 0) state.settings.muted = false;
      save();
      applySettings();
      syncSettingsUI();
    });
    onRange('set-wpm', function () {
      state.settings.charWpm = Number(this.value);
      if (state.settings.effWpm > state.settings.charWpm) state.settings.effWpm = state.settings.charWpm;
      save();
      syncSettingsUI();
    });
    onRange('set-eff', function () {
      state.settings.effWpm = Math.min(Number(this.value), state.settings.charWpm);
      this.value = state.settings.effWpm;
      save();
      syncSettingsUI();
    });

    const onToggle = function (id, key) {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', function () {
        state.settings[key] = this.checked;
        save();
        applySettings();
        if (key === 'spanishCh') { /* se aplica al siguiente texto */ }
      });
    };
    onToggle('set-pattern', 'showPattern');
    onToggle('set-spanish', 'spanishCh');
    onToggle('set-autoplay', 'autoplay');
    onToggle('set-haptics', 'haptics');
    onToggle('set-contrast', 'contrast');
    onToggle('set-motion', 'motion');

    const test = document.getElementById('test-tone');
    if (test) test.addEventListener('click', function () { playText('PARIS'); });

    const reset = document.getElementById('reset-progress');
    if (reset) reset.addEventListener('click', function () {
      if (!confirm('¿Borrar todas las lecciones, estadísticas y la racha de este dispositivo?')) return;
      resetState();
      if (App.quizLeave) App.quizLeave('__reset');
      if (App.keyerLeave) App.keyerLeave('__reset');
      applySettings();
      syncSettingsUI();
      closeSettings();
      toast('Progreso borrado.');
      render();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !settingsModal.hidden) closeSettings();
    });
  }

  App.applySettings = applySettings;
  App.syncSettingsUI = syncSettingsUI;
  App.openSettings = openSettings;
  App.closeSettings = closeSettings;

  function initMute() {
    const btn = document.getElementById('mute-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      state.settings.muted = !state.settings.muted;
      if (!state.settings.muted && state.settings.volume === 0) state.settings.volume = 60;
      save();
      applySettings();
      syncSettingsUI();
      if (!state.settings.muted) playEntry('T');
    });
  }

  /* ------------------------------------------------------------------ *
   * Acciones delegadas (cada módulo registra las suyas)
   * ------------------------------------------------------------------ */

  App.actions = {};
  App.inputs = {};
  App.changes = {};

  main.addEventListener('click', function (e) {
    const el = e.target.closest('[data-action]');
    if (!el || !main.contains(el)) return;
    const fn = App.actions[el.getAttribute('data-action')];
    if (fn) {
      e.preventDefault();
      fn(el, e);
    }
  });

  main.addEventListener('input', function (e) {
    const el = e.target;
    const fn = App.inputs[el.id];
    if (fn) fn(el, e);
  });

  main.addEventListener('change', function (e) {
    const el = e.target;
    const fn = App.changes[el.id];
    if (fn) fn(el, e);
  });

  /* ------------------------------------------------------------------ *
   * Router
   * ------------------------------------------------------------------ */

  const TITLES = {
    inicio: 'Morse paso a paso · Aprende código morse de oído',
    ruta: 'Ruta de aprendizaje · Morse paso a paso',
    practica: 'Entrenador · Morse paso a paso',
    manipulador: 'Manipulador · Morse paso a paso',
    referencia: 'Guía y referencia · Morse paso a paso',
    traductor: 'Traductor · Morse paso a paso',
    leccion: 'Lección · Morse paso a paso'
  };

  function currentRoute() {
    const raw = (location.hash || '#/inicio').replace(/^#\/?/, '');
    const parts = raw.split('/');
    return { view: parts[0] || 'inicio', param: parts.slice(1).join('/') };
  }

  function updateNav(view) {
    const active = view === 'leccion' ? 'ruta' : view;
    $$('[data-nav]').forEach(function (a) {
      const on = a.getAttribute('data-nav') === active;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function render() {
    const route = currentRoute();
    const view = route.view;
    if (!App.views[view]) {
      location.hash = '#/inicio';
      return;
    }
    stopAudio();
    if (App.quizLeave) App.quizLeave(view, route.param);
    if (App.keyerLeave) App.keyerLeave(view);
    document.body.dataset.view = view;
    updateNav(view);
    document.title = TITLES[view] || TITLES.inicio;
    App.views[view](route.param);
    window.scrollTo(0, 0);
  }

  App.render = render;
  App.navigate = function (hash) { location.hash = hash; };

  function init() {
    applySettings();
    syncSettingsUI();
    initSettings();
    initMute();

    const skip = document.querySelector('.skip-link');
    if (skip) {
      skip.addEventListener('click', function (e) {
        e.preventDefault();
        main.focus();
        main.scrollIntoView({ block: 'start' });
      });
    }

    window.addEventListener('hashchange', render);
    if (!location.hash) {
      try { history.replaceState(null, '', '#/inicio'); } catch (err) { location.hash = '#/inicio'; }
    }
    render();
  }

  App.init = init;

  // Compatibilidad con el botón Atrás del envoltorio Android.
  window.morseBack = function () {
    if (settingsModal && !settingsModal.hidden) { closeSettings(); return true; }
    const route = currentRoute();
    if (route.view !== 'inicio') { location.hash = '#/inicio'; return true; }
    return false;
  };
})();
