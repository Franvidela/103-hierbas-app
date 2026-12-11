/*
 * Braille paso a paso · lógica de la aplicación
 *
 * App estática, sin dependencias. Funciona desde file:// y dentro del APK.
 */
(function () {
  'use strict';

  const DATA = window.BRAILLE_DATA;
  if (!DATA) {
    document.body.innerHTML = '<p style="padding:2rem;font-family:sans-serif">No se han podido cargar los datos de la app.</p>';
    return;
  }

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const main = $('#main');
  const STORAGE_KEY = 'braille.progreso.v1';

  const DOT_NAMES = {
    1: 'Punto 1, arriba a la izquierda',
    2: 'Punto 2, centro a la izquierda',
    3: 'Punto 3, abajo a la izquierda',
    4: 'Punto 4, arriba a la derecha',
    5: 'Punto 5, centro a la derecha',
    6: 'Punto 6, abajo a la derecha'
  };

  const DOT_BITS = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16, 6: 32 };

  const DIGITS = {
    '1': [1], '2': [1, 2], '3': [1, 4], '4': [1, 4, 5], '5': [1, 5],
    '6': [1, 2, 4], '7': [1, 2, 4, 5], '8': [1, 2, 5], '9': [2, 4], '0': [2, 4, 5]
  };

  const PUNCT = {
    '.': { dots: [3], label: '.' },
    ',': { dots: [2], label: ',' },
    ';': { dots: [2, 3], label: ';' },
    ':': { dots: [2, 5], label: ':' },
    '?': { dots: [2, 6], label: '?' },
    '¿': { dots: [2, 6], label: '¿' },
    '!': { dots: [2, 3, 5], label: '!' },
    '¡': { dots: [2, 3, 5], label: '¡' },
    '"': { dots: [2, 3, 6], label: '"' },
    '“': { dots: [2, 3, 6], label: '“' },
    '”': { dots: [2, 3, 6], label: '”' },
    '-': { dots: [3, 6], label: '-' },
    '(': { dots: [1, 2, 6], label: '(' },
    ')': { dots: [3, 4, 5], label: ')' },
    "'": { dots: [3], label: "'" }
  };

  const PHRASES = [
    'hola', 'buenos días', 'me llamo Ana', '¿qué tal?', 'sí, gracias',
    'hasta luego', 'voy a casa', 'la mesa es grande', 'el sol brilla',
    'me gusta el café', '¿dónde está la sal?', 'tengo dos hermanos',
    'hoy es lunes', 'abre la puerta'
  ];

  /* ------------------------------------------------------------------ *
   * Estado y almacenamiento
   * ------------------------------------------------------------------ */

  function defaultState() {
    return {
      version: 1,
      settings: {
        voice: true,
        rate: 1,
        labels: true,
        size: 'md',
        contrast: false,
        sound: true,
        haptics: true,
        motion: false
      },
      lessons: {},
      stats: { correct: 0, answers: 0, days: [] },
      lastLesson: null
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
        lessons: saved.lessons && typeof saved.lessons === 'object' ? saved.lessons : {}
      };
    } catch (err) {
      return base;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      /* Sin almacenamiento: la app sigue funcionando en memoria. */
    }
  }

  let state = loadState();

  /* ------------------------------------------------------------------ *
   * Utilidades
   * ------------------------------------------------------------------ */

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function rand(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function normalize(text) {
    return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function uniqueBy(arr, keyFn) {
    const seen = new Set();
    return arr.filter(function (item) {
      const key = keyFn(item);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function sleep(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function dayKey(d) {
    const date = d || new Date();
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  }

  function recordDay() {
    const key = dayKey();
    if (!state.stats.days.includes(key)) {
      state.stats.days.push(key);
      state.stats.days = state.stats.days.slice(-120);
    }
  }

  function streak() {
    const days = new Set(state.stats.days || []);
    let cursor = new Date();
    if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    let count = 0;
    while (days.has(dayKey(cursor)) && count < 3650) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }

  /* ------------------------------------------------------------------ *
   * Braille: celdas, puntos y texto
   * ------------------------------------------------------------------ */

  function patternKey(dots) {
    return (dots || []).slice().sort(function (a, b) { return a - b; }).join('-');
  }

  function dotsList(dots) {
    const d = (dots || []).slice().sort(function (a, b) { return a - b; });
    if (!d.length) return 'ninguno';
    if (d.length === 1) return String(d[0]);
    return d.slice(0, -1).join(', ') + ' y ' + d[d.length - 1];
  }

  function dotsSpeech(dots) {
    const d = (dots || []).slice().sort(function (a, b) { return a - b; });
    if (!d.length) return 'ningún punto';
    if (d.length === 1) return 'el punto ' + d[0];
    return 'los puntos ' + d.slice(0, -1).join(', ') + ' y ' + d[d.length - 1];
  }

  function dotsSpeechShort(dots) {
    const d = (dots || []).slice().sort(function (a, b) { return a - b; });
    if (!d.length) return 'sin puntos';
    if (d.length === 1) return 'punto ' + d[0];
    return 'puntos ' + d.slice(0, -1).join(', ') + ' y ' + d[d.length - 1];
  }

  function brailleChar(dots) {
    const sum = (dots || []).reduce(function (acc, n) { return acc + (DOT_BITS[n] || 0); }, 0);
    return String.fromCharCode(0x2800 + sum);
  }

  function mirrorDots(dots) {
    const map = { 1: 4, 2: 5, 3: 6, 4: 1, 5: 2, 6: 3 };
    return (dots || []).map(function (n) { return map[n]; }).sort(function (a, b) { return a - b; });
  }

  function cellHTML(dots, opts) {
    const options = opts || {};
    const set = new Set(dots || []);
    const order = [1, 4, 2, 5, 3, 6];
    const aria = options.ariaLabel || ('Cajetín braille con ' + dotsSpeech(dots));
    const cls = 'cell' + (options.className ? ' ' + options.className : '');
    if (options.interactive) {
      return '<div class="' + cls + '" role="group" aria-label="' + esc(aria) + '">' +
        order.map(function (n) {
          const on = set.has(n);
          return '<button type="button" class="dot' + (on ? ' on' : '') + '" data-dot="' + n +
            '" aria-pressed="' + on + '" aria-label="' + esc(DOT_NAMES[n]) + '"' +
            (options.disabled ? ' disabled' : '') + '></button>';
        }).join('') +
        '</div>';
    }
    return '<div class="' + cls + '" role="img" aria-label="' + esc(aria) + '">' +
      order.map(function (n) {
        return '<span class="dot' + (set.has(n) ? ' on' : '') + '" data-dot="' + n + '" aria-hidden="true"></span>';
      }).join('') +
      '</div>';
  }

  function cellUnitHTML(dots, label, opts) {
    const options = opts || {};
    return '<div class="cell-unit" data-dots="' + (dots || []).join('-') + '" data-label="' + esc(label || '') + '">' +
      cellHTML(dots, { ariaLabel: options.ariaLabel }) +
      (label ? '<span class="cell-label" aria-hidden="true">' + esc(label) + '</span>' : '') +
      '</div>';
  }

  function cellAria(cell) {
    if (cell.kind === 'letter') return 'Letra ' + cell.label + ', ' + dotsSpeech(cell.dots);
    if (cell.kind === 'capital') return 'Signo de mayúscula, puntos 4 y 6';
    if (cell.kind === 'number-sign') return 'Signo de número, puntos 3, 4, 5 y 6';
    if (cell.kind === 'digit') return 'Cifra ' + cell.label + ', ' + dotsSpeech(cell.dots);
    if (cell.kind === 'punct') return 'Signo ' + cell.label + ', ' + dotsSpeech(cell.dots);
    return 'Cajetín con ' + dotsSpeech(cell.dots);
  }

  function charToCells(ch) {
    if (ch === ' ' || ch === '\t') return [{ space: true }];
    if (ch === '\n') return [{ lineBreak: true }];

    if (/[0-9]/.test(ch)) {
      return [
        { dots: DATA.numberSign, label: 'n.º', kind: 'number-sign' },
        { dots: DIGITS[ch], label: ch, kind: 'digit' }
      ];
    }

    if (DATA.letters[ch]) {
      return [{ dots: DATA.letters[ch].dots, label: ch, kind: 'letter' }];
    }

    if (DATA.letters[ch.toLowerCase()]) {
      const base = DATA.letters[ch.toLowerCase()];
      return [
        { dots: DATA.capitalSign, label: 'mayús.', kind: 'capital' },
        { dots: base.dots, label: ch, kind: 'letter' }
      ];
    }

    if (PUNCT[ch]) {
      return [{ dots: PUNCT[ch].dots, label: PUNCT[ch].label, kind: 'punct' }];
    }

    if (ch === '…') {
      return [
        { dots: [3], label: '…', kind: 'punct' },
        { dots: [3], label: '', kind: 'punct' },
        { dots: [3], label: '', kind: 'punct' }
      ];
    }

    return [{ dots: [], label: ch, kind: 'unknown' }];
  }

  function textToCells(text) {
    const chars = Array.from(String(text));
    const out = [];
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (/[0-9]/.test(ch)) {
        let j = i;
        let run = '';
        while (j < chars.length && /[0-9]/.test(chars[j])) {
          run += chars[j];
          j++;
        }
        out.push({ dots: DATA.numberSign, label: 'n.º', kind: 'number-sign' });
        for (let k = 0; k < run.length; k++) {
          out.push({ dots: DIGITS[run[k]], label: run[k], kind: 'digit' });
        }
        i = j - 1;
        continue;
      }
      charToCells(ch).forEach(function (c) { out.push(c); });
    }
    return out;
  }

  function wordHTML(text, opts) {
    const options = opts || {};
    const cells = textToCells(text);
    const aria = options.ariaLabel || ('Texto en braille: ' + text);
    return '<div class="braille-line" role="group" aria-label="' + esc(aria) + '">' +
      cells.map(function (c) {
        if (c.space) return '<span class="space" aria-hidden="true"></span>';
        if (c.lineBreak) return '<span class="line-break" aria-hidden="true"></span>';
        return cellUnitHTML(c.dots, options.labels === false ? '' : c.label, { ariaLabel: cellAria(c) });
      }).join('') +
      '</div>';
  }

  /* ------------------------------------------------------------------ *
   * Ítems de práctica
   * ------------------------------------------------------------------ */

  function itemForLesson(lesson) {
    if (lesson.kind === 'letter') {
      const letter = DATA.letters[lesson.ch];
      return {
        label: lesson.ch,
        dots: letter.dots,
        kind: 'letter',
        lessonId: lesson.id,
        hint: letter.hint
      };
    }
    const sign = DATA.signs[lesson.sign];
    return {
      label: sign.label,
      short: sign.short,
      dots: sign.dots,
      kind: 'sign',
      lessonId: lesson.id,
      hint: sign.hint
    };
  }

  function allItems() {
    return DATA.lessons.map(itemForLesson);
  }

  function learnedLessons() {
    return DATA.lessons.filter(function (l) { return !!state.lessons[l.id] && state.lessons[l.id].done; });
  }

  function learnedItems() {
    return learnedLessons().map(itemForLesson);
  }

  function itemName(item) {
    if (item.kind === 'letter') return 'la letra ' + item.label;
    return 'el signo de ' + String(item.short || item.label).toLowerCase();
  }

  function itemNameShort(item) {
    if (item.kind === 'letter') return 'la letra ' + item.label;
    return String(item.short || item.label);
  }

  function patternItem(dots) {
    const key = patternKey(dots);
    if (!key) return null;
    const letterKeys = Object.keys(DATA.letters);
    for (let i = 0; i < letterKeys.length; i++) {
      const ch = letterKeys[i];
      if (patternKey(DATA.letters[ch].dots) === key) {
        return { label: ch, dots: DATA.letters[ch].dots.slice(), kind: 'letter' };
      }
    }
    const signKeys = Object.keys(DATA.signs);
    for (let i = 0; i < signKeys.length; i++) {
      const id = signKeys[i];
      if (patternKey(DATA.signs[id].dots) === key) {
        return { label: DATA.signs[id].label, short: DATA.signs[id].short, dots: DATA.signs[id].dots.slice(), kind: 'sign' };
      }
    }
    return null;
  }

  function distractors(target, pool, count) {
    const key = patternKey(target.dots);
    const seen = new Set([key]);
    const candidates = pool.filter(function (x) {
      const k = patternKey(x.dots);
      if (seen.has(k) || x.label === target.label) return false;
      seen.add(k);
      return true;
    });
    const sameKind = shuffle(candidates.filter(function (x) { return x.kind === target.kind; }));
    const otherKind = shuffle(candidates.filter(function (x) { return x.kind !== target.kind; }));
    return uniqueBy(sameKind.concat(otherKind), function (x) { return x.label; }).slice(0, count);
  }

  /* ------------------------------------------------------------------ *
   * Voz, sonido y vibración
   * ------------------------------------------------------------------ */

  const Speech = {
    voice: null,
    init: function () {
      if (!('speechSynthesis' in window)) return;
      const pick = function () {
        const voices = window.speechSynthesis.getVoices() || [];
        this.voice =
          voices.find(function (v) { return /^es[-_]ES/i.test(v.lang); }) ||
          voices.find(function (v) { return /^es/i.test(v.lang); }) ||
          null;
      }.bind(this);
      pick();
      if (window.speechSynthesis.addEventListener) {
        window.speechSynthesis.addEventListener('voiceschanged', pick);
      }
    },
    speak: function (text, opts) {
      const options = opts || {};
      if (!text) return;
      if (!options.force && !state.settings.voice) return;
      if (window.AndroidTTS && typeof window.AndroidTTS.speak === 'function') {
        try {
          window.AndroidTTS.speak(String(text), Number(state.settings.rate) || 1);
          return;
        } catch (err) { /* sigue con la voz del navegador */ }
      }
      if (!('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(String(text));
        utter.lang = 'es-ES';
        utter.rate = Number(state.settings.rate) || 1;
        utter.pitch = 1;
        if (this.voice) utter.voice = this.voice;
        window.speechSynthesis.speak(utter);
      } catch (err) { /* sin voz */ }
    },
    stop: function () {
      try {
        if (window.AndroidTTS && typeof window.AndroidTTS.stop === 'function') window.AndroidTTS.stop();
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      } catch (err) { /* nada */ }
    }
  };

  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) audioCtx = new Ctor();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
  }

  function tone(freq, dur, type, delay, gain) {
    if (!state.settings.sound) return;
    ensureAudio();
    if (!audioCtx) return;
    try {
      const t0 = audioCtx.currentTime + (delay || 0);
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain || 0.05, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (dur || 0.09));
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(t0);
      osc.stop(t0 + (dur || 0.09) + 0.02);
    } catch (err) { /* sin audio */ }
  }

  function playCorrect() {
    tone(660, 0.09, 'sine', 0);
    tone(880, 0.13, 'sine', 0.09);
  }

  function playWrong() {
    tone(190, 0.18, 'sawtooth', 0, 0.035);
  }

  function playDot(n) {
    tone(300 + n * 55, 0.07, 'sine', 0, 0.04);
  }

  function vibrate(pattern) {
    if (!state.settings.haptics) return;
    try {
      if (window.AndroidVibrate && typeof window.AndroidVibrate.vibrate === 'function') {
        window.AndroidVibrate.vibrate(typeof pattern === 'number' ? pattern : 40);
        return;
      }
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (err) { /* sin vibración */ }
  }

  let toastTimer = null;

  function announce(text) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2800);
  }

  function feedbackHTML(kind, title, text) {
    const icon = kind === 'ok' ? '✓' : kind === 'bad' ? '×' : 'i';
    return '<div class="feedback ' + kind + '" role="status">' +
      '<span class="fb-icon" aria-hidden="true">' + icon + '</span>' +
      '<div><strong>' + esc(title) + '</strong>' + (text ? '<span>' + esc(text) + '</span>' : '') + '</div>' +
      '</div>';
  }

  /* ------------------------------------------------------------------ *
   * Progreso
   * ------------------------------------------------------------------ */

  function lessonDone(id) {
    return !!(state.lessons[id] && state.lessons[id].done);
  }

  function completedCount() {
    return DATA.lessons.filter(function (l) { return lessonDone(l.id); }).length;
  }

  function overallPercent() {
    return Math.round((completedCount() / DATA.lessons.length) * 100);
  }

  function worldLessons(worldId) {
    return DATA.lessons.filter(function (l) { return l.world === worldId; });
  }

  function worldDone(worldId) {
    return worldLessons(worldId).filter(function (l) { return lessonDone(l.id); }).length;
  }

  function nextLesson() {
    for (let i = 0; i < DATA.lessons.length; i++) {
      if (!lessonDone(DATA.lessons[i].id)) return DATA.lessons[i];
    }
    return null;
  }

  function nextAfter(id) {
    const i = DATA.lessons.findIndex(function (l) { return l.id === id; });
    return i >= 0 ? DATA.lessons[i + 1] || null : null;
  }

  function starsFor(correct, answers) {
    if (!answers) return 0;
    const ratio = correct / answers;
    if (ratio >= 0.9) return 3;
    if (ratio >= 0.7) return 2;
    return ratio > 0 ? 1 : 0;
  }

  function starsHTML(n) {
    let out = '';
    for (let i = 1; i <= 3; i++) {
      out += '<span class="' + (i <= n ? '' : 'off') + '">★</span>';
    }
    return '<span class="stars" aria-label="' + n + ' de 3 estrellas">' + out + '</span>';
  }

  function recordAnswer(correct) {
    state.stats.answers++;
    if (correct) state.stats.correct++;
    recordDay();
    saveState();
  }

  function saveLessonResult(lesson, correct, answers) {
    const prev = state.lessons[lesson.id] || {};
    const stars = starsFor(correct, answers);
    state.lessons[lesson.id] = {
      done: true,
      stars: Math.max(prev.stars || 0, stars),
      attempts: (prev.attempts || 0) + 1,
      best: Math.max(prev.best || 0, stars),
      last: Date.now()
    };
    state.lastLesson = lesson.id;
    saveState();
  }

  function accuracy() {
    return state.stats.answers ? Math.round((state.stats.correct / state.stats.answers) * 100) : 0;
  }

  /* ------------------------------------------------------------------ *
   * Iconos y tarjetas compartidas
   * ------------------------------------------------------------------ */

  function icon(name) {
    const paths = {
      grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
      target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
      memory: '<path d="M12 3a6 6 0 0 0-6 6c0 2.2 1.2 3.5 2 4.6.6.8 1 1.6 1 2.4h6c0-.8.4-1.6 1-2.4.8-1.1 2-2.4 2-4.6a6 6 0 0 0-6-6Z"/><path d="M9 19h6M10 22h4"/>',
      ear: '<path d="M6 9a6 6 0 1 1 12 0c0 2.5-1.5 4-3 5.5S12 17 12 20"/><path d="M9 9a3 3 0 0 1 6 0c0 1.3-.8 2-1.5 2.7"/>',
      book: '<path d="M4 19V5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/><path d="M8 7h7"/>',
      hand: '<path d="M8 11V6a1.5 1.5 0 0 1 3 0v5"/><path d="M11 11V5a1.5 1.5 0 0 1 3 0v6"/><path d="M14 11V6.5a1.5 1.5 0 0 1 3 0V13"/><path d="M17 10.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-7-7v-3a1.5 1.5 0 0 1 3 0"/>',
      text: '<path d="M4 6h16M4 12h16M4 18h10"/>',
      tag: '<path d="M20 12 12 20 4 12V4h8l8 8Z"/><circle cx="8.5" cy="8.5" r="1.5"/>',
      star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>',
      print: '<path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
      refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (paths[name] || '') + '</svg>';
  }

  const GAMES = [
    {
      id: 'cajetin', title: 'El cajetín', icon: 'grid', tag: 'Prerrequisitos',
      desc: 'Aprende dónde está cada punto del 1 al 6 y cómo se numeran.'
    },
    {
      id: 'falta', title: 'El punto que falta', icon: 'target', tag: 'Prerrequisitos',
      desc: 'Mira la celda incompleta y descubre qué punto falta para completarla.'
    },
    {
      id: 'memoria', title: 'Memoria de puntos', icon: 'memory', tag: 'Prerrequisitos',
      desc: 'Repite secuencias de puntos cada vez más largas. Como un Simón táctil.'
    },
    {
      id: 'dictado', title: 'Dictado', icon: 'ear', tag: 'Adquisición',
      desc: 'Escucha una letra o un signo y forma su celda en el cajetín.'
    }
  ];

  function gameCard(game) {
    return '<a class="game-card" href="#/juego/' + game.id + '">' +
      '<span class="game-icon">' + icon(game.icon) + '</span>' +
      '<h3>' + esc(game.title) + '</h3>' +
      '<p>' + esc(game.desc) + '</p>' +
      '<span class="game-tag">' + esc(game.tag) + '</span>' +
      '</a>';
  }

  function infoCard(title, desc, iconName, href, tag) {
    return '<a class="game-card" href="' + href + '">' +
      '<span class="game-icon">' + icon(iconName) + '</span>' +
      '<h3>' + esc(title) + '</h3>' +
      '<p>' + esc(desc) + '</p>' +
      '<span class="game-tag">' + esc(tag) + '</span>' +
      '</a>';
  }

  function progressCard() {
    const done = completedCount();
    const total = DATA.lessons.length;
    const p = overallPercent();
    const st = streak();
    const next = nextLesson();
    return '<section class="progress-card" aria-label="Tu progreso">' +
      '<div class="ring" style="--p:' + p + '" role="img" aria-label="' + p + ' por ciento de la ruta completado">' +
      '<div class="ring-inner"><strong>' + p + '%</strong><span>completado</span></div>' +
      '</div>' +
      '<div class="progress-copy">' +
      '<h2>' + (p === 100 ? '¡Ruta completada!' : 'Tu progreso') + '</h2>' +
      '<p>' + done + ' de ' + total + ' lecciones · ' + st + ' ' + (st === 1 ? 'día seguido' : 'días seguidos') + '</p>' +
      '<div class="progress-meta">' +
      '<span class="pill green">' + state.stats.correct + ' aciertos</span>' +
      '<span class="pill ochre">' + accuracy() + '% de precisión</span>' +
      (next ? '<a class="btn btn-soft btn-sm" href="#/leccion/' + next.id + '">Continuar</a>' :
        '<a class="btn btn-soft btn-sm" href="#/practica">Practicar</a>') +
      '</div>' +
      '</div>' +
      '</section>';
  }

  function worldCard(world) {
    const lessons = worldLessons(world.id);
    const done = worldDone(world.id);
    const p = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
    return '<a class="world-card ' + world.color + '" href="#/ruta/' + world.id + '">' +
      '<div class="world-top"><span class="world-eyebrow">' + esc(world.eyebrow) + '</span>' +
      '<span class="world-count">' + done + '/' + lessons.length + '</span></div>' +
      '<h3>' + esc(world.title) + '</h3>' +
      '<p>' + esc(world.subtitle) + '</p>' +
      '<div class="world-progress" role="img" aria-label="' + p + ' por ciento del mundo completado"><span style="width:' + p + '%"></span></div>' +
      '<div class="world-foot"><span class="world-count">' + (p === 100 ? 'Completado' : 'Continuar') + '</span><span aria-hidden="true">→</span></div>' +
      '</a>';
  }

  function lessonRow(lesson) {
    const item = itemForLesson(lesson);
    const st = state.lessons[lesson.id] || {};
    const isNext = nextLesson() && nextLesson().id === lesson.id;
    const cls = 'lesson-row' + (st.done ? ' done' : '') + (isNext ? ' current' : '');
    const stateText = st.done ? starsHTML(st.stars || 0) : (isNext ? 'Empezar' : 'Pendiente');
    const sub = lesson.kind === 'letter'
      ? 'Puntos ' + dotsList(item.dots) + (lesson.words && lesson.words.length ? ' · ' + lesson.words[0] : '')
      : 'Signo · ' + dotsSpeechShort(item.dots);
    return '<li><a class="' + cls + '" href="#/leccion/' + lesson.id + '" aria-label="' +
      esc(lesson.title + '. ' + sub + '. ' + (st.done ? 'Completada' : 'Pendiente')) + '">' +
      '<span class="mini-cell">' + cellHTML(item.dots, { className: 'mini-cell' }) + '</span>' +
      '<span class="lesson-name"><strong>' + esc(lesson.title) + '</strong><span>' + esc(sub) + '</span></span>' +
      '<span class="lesson-state">' + stateText + '</span>' +
      '</a></li>';
  }

  function phaseOneCards() {
    return '<div class="game-grid">' +
      GAMES.slice(0, 3).map(gameCard).join('') +
      infoCard('Luis Braille', 'Quién fue y por qué su código cambió el acceso a la cultura.', 'book', '#/referencia/metodo', 'Historia') +
      infoCard('Postura y manos', 'Cómo colocar el cuerpo, las manos y los dedos antes de empezar.', 'hand', '#/referencia/metodo', 'Consejos') +
      '</div>';
  }

  function phaseThreeCards() {
    return '<div class="game-grid">' +
      infoCard('Lectura de palabras', 'Lee palabras en braille y elige su significado.', 'text', '#/practica/palabras', 'Afianzamiento') +
      infoCard('Frases y etiquetas', 'Practica frases cortas y rótulos de la vida diaria.', 'tag', '#/practica/frases', 'Afianzamiento') +
      infoCard('Textos cortos', 'Cuatro lecturas con su versión en braille y en tinta.', 'book', '#/textos', 'Afianzamiento') +
      infoCard('Dictado', 'Escucha y escribe letras y signos en el cajetín.', 'ear', '#/juego/dictado', 'Afianzamiento') +
      '</div>';
  }

  /* ------------------------------------------------------------------ *
   * Vista: inicio
   * ------------------------------------------------------------------ */

  function viewHome() {
    const next = nextLesson();
    const done = completedCount();
    return '<div class="view">' +
      '<section class="hero">' +
      '<div class="hero-copy">' +
      '<p class="eyebrow">Método Ponte a Punto · ONCE</p>' +
      '<h1>Aprende braille <span class="accent">paso a paso</span></h1>' +
      '<p class="lede">Un recorrido para personas adultas, con o sin resto visual. Empieza por las vocales, sigue con las palabras y llega a leer textos cortos. Sin prisa, sin exámenes y sin conexión.</p>' +
      '<div class="hero-actions">' +
      (next
        ? '<a class="btn btn-primary" href="#/leccion/' + next.id + '">' + (done ? 'Continuar la ruta' : 'Empezar por la «a»') + ' ' + icon('star') + '</a>'
        : '<a class="btn btn-primary" href="#/practica">Seguir practicando ' + icon('star') + '</a>') +
      '<a class="btn btn-ghost" href="#/ruta">Ver la ruta</a>' +
      '</div>' +
      '</div>' +
      '<div class="hero-cell-wrap">' +
      '<div class="hero-cell">' + cellHTML([1, 2], { ariaLabel: 'Cajetín con la letra b: puntos 1 y 2' }) + '</div>' +
      '<p class="hero-caption">La letra b: puntos 1 y 2. Cada letra es una combinación distinta de seis puntos.</p>' +
      '</div>' +
      '</section>' +
      progressCard() +
      '<section class="phase" aria-labelledby="fase1">' +
      '<div class="phase-head"><span class="phase-num">I</span><h2 id="fase1">Antes de empezar</h2>' +
      '<p>Prerrequisitos: conocer el cajetín, afinar el tacto y entender para qué sirve el braille.</p></div>' +
      phaseOneCards() +
      '</section>' +
      '<section class="phase" aria-labelledby="fase2">' +
      '<div class="phase-head"><span class="phase-num">II</span><h2 id="fase2">Adquisición</h2>' +
      '<p>Lectura y escritura al mismo tiempo: letras, palabras, tildes y signos.</p></div>' +
      '<div class="world-grid">' + DATA.worlds.map(worldCard).join('') + '</div>' +
      '</section>' +
      '<section class="phase" aria-labelledby="fase3">' +
      '<div class="phase-head"><span class="phase-num">III</span><h2 id="fase3">Afianzamiento</h2>' +
      '<p>Leer y escribir en contextos reales, con textos y etiquetas de la vida diaria.</p></div>' +
      phaseThreeCards() +
      '</section>' +
      '<footer class="foot">' +
      '<p><strong>Braille paso a paso</strong> es una app educativa independiente, inspirada en el método de la guía <em>Ponte a Punto. Guía didáctica del braille para personas adultas</em> (Comisión Braille Española / ONCE, 2023, CC BY-NC-ND). No es una publicación oficial de la ONCE.</p>' +
      '<p>La signografía sigue el alfabeto braille español. La app no genera relieve: para leer con los dedos necesitas una línea braille, una impresora braille o material en relieve.</p>' +
      '</footer>' +
      '</div>';
  }

  /* ------------------------------------------------------------------ *
   * Vista: ruta
   * ------------------------------------------------------------------ */

  function worldBlock(world) {
    const lessons = worldLessons(world.id);
    const done = worldDone(world.id);
    return '<section class="world-block" id="world-' + world.id + '" style="--world:var(--' + world.color + ')">' +
      '<div class="world-block-head">' +
      '<span class="swatch" style="background:var(--' + world.color + ')"></span>' +
      '<h2>' + esc(world.title) + '</h2>' +
      '<span class="count">' + done + '/' + lessons.length + '</span>' +
      '</div>' +
      '<p class="muted small">' + esc(world.subtitle) + '</p>' +
      '<ul class="lesson-list">' + lessons.map(lessonRow).join('') + '</ul>' +
      '</section>';
  }

  function viewRuta(focusWorld) {
    return '<div class="view">' +
      '<p class="eyebrow">Tu recorrido</p>' +
      '<div class="ruta-head">' +
      '<div><h1>La ruta completa</h1>' +
      '<p class="lede">Tres fases y ' + DATA.lessons.length + ' lecciones. Puedes repetir cualquier lección tantas veces como quieras; el progreso se guarda en este dispositivo.</p></div>' +
      '<span class="pill green">' + completedCount() + ' / ' + DATA.lessons.length + ' completadas</span>' +
      '</div>' +
      '<section class="phase" aria-labelledby="ruta-fase1">' +
      '<div class="phase-head"><span class="phase-num">I</span><h2 id="ruta-fase1">Antes de empezar</h2>' +
      '<p>Juegos y lecturas para preparar el tacto, la atención y la orientación espacial.</p></div>' +
      phaseOneCards() +
      '</section>' +
      '<section class="phase" aria-labelledby="ruta-fase2">' +
      '<div class="phase-head"><span class="phase-num">II</span><h2 id="ruta-fase2">Adquisición</h2>' +
      '<p>La secuencia va de las vocales a los signos. Cada lección incluye reconocer, leer y escribir.</p></div>' +
      DATA.worlds.map(worldBlock).join('') +
      '</section>' +
      '<section class="phase" aria-labelledby="ruta-fase3">' +
      '<div class="phase-head"><span class="phase-num">III</span><h2 id="ruta-fase3">Afianzamiento</h2>' +
      '<p>Cuando ya lees palabras, practica con frases, etiquetas y textos.</p></div>' +
      phaseThreeCards() +
      '</section>' +
      '</div>';
  }

  /* ------------------------------------------------------------------ *
   * Lecciones
   * ------------------------------------------------------------------ */

  let lessonSession = null;

  function newLessonSession(lesson) {
    return {
      lesson: lesson,
      step: 0,
      mode: 'visual',
      rounds: [],
      index: 0,
      stepCorrect: 0,
      stepAnswers: 0,
      answered: false,
      selected: null,
      writeDots: new Set(),
      writeChecked: false,
      writeCorrect: false,
      totalCorrect: 0,
      totalAnswers: 0,
      saved: false
    };
  }

  function resetRound(session) {
    session.answered = false;
    session.selected = null;
    session.writeDots = new Set();
    session.writeChecked = false;
    session.writeCorrect = false;
  }

  function makeWordOptions(word, count) {
    let pool = DATA.words.filter(function (w) {
      return w !== word && Math.abs(w.length - word.length) <= 2 && wordUsesLearned(w);
    });
    if (pool.length < count) {
      pool = DATA.words.filter(function (w) { return w !== word; });
    }
    return [word].concat(shuffle(pool).slice(0, count));
  }

  function wordUsesLearned(word) {
    const items = learnedItems().filter(function (x) { return x.kind === 'letter'; });
    const exact = new Set(items.map(function (x) { return x.label; }));
    const base = new Set(items.map(function (x) { return normalize(x.label); }));
    const chars = Array.from(String(word).toLowerCase());
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (!/[a-záéíóúüñ]/.test(ch)) continue;
      if (ch === 'ñ' && !exact.has('ñ')) return false;
      if (ch === 'ü' && !exact.has('ü')) return false;
      if (!base.has(normalize(ch))) return false;
    }
    return true;
  }

  function makeRecognitionRounds(lesson, count) {
    const target = itemForLesson(lesson);
    let pool = learnedItems().filter(function (x) { return x.lessonId !== lesson.id; });
    if (pool.length < 3) {
      pool = allItems().filter(function (x) { return x.lessonId !== lesson.id; });
    }
    const rounds = [];
    for (let i = 0; i < count; i++) {
      const options = shuffle([target].concat(distractors(target, pool, target.kind === 'sign' ? 2 : 3)));
      rounds.push({ target: target, options: options });
    }
    return rounds;
  }

  function makeReadingRounds(lesson, count) {
    if (!lesson.words || !lesson.words.length) return [];
    const rounds = [];
    for (let i = 0; i < count; i++) {
      const word = lesson.words[i % lesson.words.length];
      rounds.push({ target: word, options: makeWordOptions(word, 2) });
    }
    return rounds;
  }

  function makeWritingRounds(lesson, count) {
    const target = itemForLesson(lesson);
    const rounds = [];
    for (let i = 0; i < count; i++) rounds.push({ target: target });
    return rounds;
  }

  function initLessonStep(session) {
    session.answered = false;
    session.selected = null;
    session.stepCorrect = 0;
    session.stepAnswers = 0;
    session.index = 0;

    if (session.step === 1) {
      session.rounds = makeRecognitionRounds(session.lesson, 4);
    } else if (session.step === 2) {
      session.rounds = makeReadingRounds(session.lesson, 3);
      if (!session.rounds.length) {
        session.step = 3;
        initLessonStep(session);
        return;
      }
    } else if (session.step === 3) {
      session.rounds = makeWritingRounds(session.lesson, 1);
      resetRound(session);
    } else if (session.step === 4) {
      if (!session.saved) {
        saveLessonResult(session.lesson, session.totalCorrect, session.totalAnswers);
        session.saved = true;
      }
    }
  }

  function viewLesson(id) {
    const lesson = DATA.lessons.find(function (l) { return l.id === id; });
    if (!lesson) return notFound('Esa lección no existe. Vuelve a la ruta para elegir otra.');
    if (!lessonSession || lessonSession.lesson.id !== id) {
      lessonSession = newLessonSession(lesson);
      initLessonStep(lessonSession);
    }
    return lessonHTML();
  }

  function lessonHTML() {
    const s = lessonSession;
    const lesson = s.lesson;
    const world = DATA.worlds.find(function (w) { return w.id === lesson.world; });
    const pos = DATA.lessons.findIndex(function (l) { return l.id === lesson.id; }) + 1;
    const stepNames = ['Aprender', 'Reconocer', 'Leer', 'Escribir', 'Resumen'];
    let content = '';

    if (s.step === 0) content = lessonLearnHTML();
    else if (s.step === 1) content = lessonRecognitionHTML();
    else if (s.step === 2) content = lessonReadingHTML();
    else if (s.step === 3) content = lessonWritingHTML();
    else content = lessonSummaryHTML();

    return '<div class="view lesson-wrap">' +
      '<div class="lesson-top">' +
      '<a class="back" href="#/ruta">' + backIcon() + ' Ruta</a>' +
      '<span class="lesson-pos">Lección ' + pos + ' de ' + DATA.lessons.length + '</span>' +
      '</div>' +
      '<p class="eyebrow">' + esc(world ? world.title : '') + ' · ' + esc(stepNames[s.step] || '') + '</p>' +
      '<h1 class="lesson-title">' + esc(lesson.title) + '</h1>' +
      '<p class="lesson-sub">' + esc(stepSubtitle(s.step, lesson)) + '</p>' +
      '<div class="step-bar" role="progressbar" aria-valuemin="1" aria-valuemax="5" aria-valuenow="' + (s.step + 1) + '" aria-label="Paso ' + (s.step + 1) + ' de 5">' +
      [0, 1, 2, 3, 4].map(function (i) {
        return '<span class="' + (i < s.step ? 'done' : i === s.step ? 'on' : '') + '"></span>';
      }).join('') +
      '</div>' +
      content +
      '</div>';
  }

  function stepSubtitle(step, lesson) {
    if (step === 0) return 'Mira, escucha y toca la celda antes de responder.';
    if (step === 1) return 'Reconoce la letra entre varias opciones.';
    if (step === 2) return 'Lee la palabra en braille y elige su significado.';
    if (step === 3) return 'Forma la celda con los dedos o con el teclado Perkins.';
    return 'Resumen de la lección y siguiente paso.';
  }

  function backIcon() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 18l-6-6 6-6"/></svg>';
  }

  function dotLegend(dots) {
    const names = { 1: 'arriba izq.', 2: 'centro izq.', 3: 'abajo izq.', 4: 'arriba dcha.', 5: 'centro dcha.', 6: 'abajo dcha.' };
    return '<ul class="dot-legend" aria-label="Puntos que forman el signo">' +
      (dots || []).slice().sort(function (a, b) { return a - b; }).map(function (n) {
        return '<li><span class="num">' + n + '</span>' + names[n] + '</li>';
      }).join('') +
      '</ul>';
  }

  function lessonLearnHTML() {
    const s = lessonSession;
    const lesson = s.lesson;
    const item = itemForLesson(lesson);
    const isLetter = lesson.kind === 'letter';
    const examples = (lesson.words && lesson.words.length) ? lesson.words : (lesson.sample ? [lesson.sample] : []);
    return '<div class="lesson-card">' +
      '<div class="learn-grid">' +
      '<div class="cell-stage">' +
      cellHTML(item.dots, { ariaLabel: (isLetter ? 'Letra ' : 'Signo ') + item.label + ', ' + dotsSpeech(item.dots) }) +
      dotLegend(item.dots) +
      '</div>' +
      '<div class="learn-copy">' +
      '<p class="eyebrow">' + (isLetter ? 'Letra' : 'Signo') + '</p>' +
      '<h2 id="step-heading" tabindex="-1">' + (isLetter ? 'La letra ' + esc(lesson.ch) : esc(lesson.title)) + '</h2>' +
      '<p class="prompt">' + esc(lesson.intro) + '</p>' +
      '<p class="muted small">' + esc(item.hint || '') + '</p>' +
      (examples.length ? '<div class="examples">' + examples.map(function (w) {
        return '<div class="example">' + wordHTML(w) + '<span class="word">' + esc(w) + '</span></div>';
      }).join('') + '</div>' : '') +
      '</div>' +
      '</div>' +
      '<div class="lesson-actions">' +
      '<button class="btn btn-soft" type="button" data-act="speak">' + icon('ear') + ' Escuchar</button>' +
      '<span class="spacer"></span>' +
      '<button class="btn btn-primary" type="button" data-act="next">Siguiente</button>' +
      '</div>' +
      '</div>';
  }

  function modeToggleHTML(mode) {
    return '<div class="mode-toggle" role="group" aria-label="Modo de la pregunta">' +
      '<button type="button" data-act="mode" data-mode="visual" aria-pressed="' + (mode === 'visual') + '">Con la vista</button>' +
      '<button type="button" data-act="mode" data-mode="audio" aria-pressed="' + (mode === 'audio') + '">Con el oído</button>' +
      '</div>';
  }

  function optionHTML(option, round, session) {
    const correct = option.label === round.target.label;
    const selected = session.selected === option.label;
    let cls = 'option';
    if (session.answered) {
      if (correct) cls += ' correct';
      else if (selected) cls += ' wrong';
    }
    return '<button class="' + cls + '" type="button" data-act="answer" data-label="' + esc(option.label) + '"' +
      (session.answered ? ' disabled' : '') +
      ' aria-label="Opción ' + esc(option.label) + '">' +
      '<span>' + esc(option.label) + '</span></button>';
  }

  function lessonRecognitionHTML() {
    const s = lessonSession;
    const round = s.rounds[s.index];
    const target = round.target;
    const isLetter = target.kind === 'letter';
    const prompt = isLetter ? '¿Qué letra es?' : '¿Qué signo es?';
    const fb = s.answered
      ? feedbackHTML(s.selected === target.label ? 'ok' : 'bad',
        s.selected === target.label ? '¡Correcto!' : 'Casi…',
        s.selected === target.label
          ? 'Es ' + itemName(target) + '. ' + dotsSpeechShort(target.dots) + '.'
          : 'Es ' + itemName(target) + '. ' + dotsSpeechShort(target.dots) + '. ' + (target.hint || ''))
      : '';
    return '<div class="lesson-card">' +
      '<div class="lesson-step-head">' +
      '<div><p class="eyebrow">Reconocer</p><h2 id="step-heading" tabindex="-1">' + prompt + '</h2></div>' +
      modeToggleHTML(s.mode) +
      '</div>' +
      '<p class="muted small">Ronda ' + (s.index + 1) + ' de ' + s.rounds.length + '</p>' +
      (s.mode === 'visual'
        ? '<div class="cell-stage">' + cellHTML(target.dots, { ariaLabel: 'Cajetín de la pregunta. ' + dotsSpeech(target.dots) }) + '</div>'
        : '<div class="cell-stage"><p class="prompt">Escucha los puntos y elige la respuesta.</p>' +
        '<button class="btn btn-soft" type="button" data-act="repeat">' + icon('ear') + ' Escuchar los puntos</button></div>') +
      '<div class="options ' + (isLetter ? '' : 'cols-3') + '" role="group" aria-label="Opciones de respuesta">' +
      round.options.map(function (o) { return optionHTML(o, round, s); }).join('') +
      '</div>' +
      fb +
      (s.answered ? '<div class="lesson-actions"><span class="spacer"></span><button id="next-btn" class="btn btn-primary" type="button" data-act="next">Siguiente</button></div>' : '') +
      '</div>';
  }

  function lessonReadingHTML() {
    const s = lessonSession;
    const round = s.rounds[s.index];
    const word = round.target;
    const fb = s.answered
      ? feedbackHTML(s.selected === word ? 'ok' : 'bad',
        s.selected === word ? '¡Correcto!' : 'Casi…',
        s.selected === word ? 'La palabra es «' + word + '».' : 'La palabra es «' + word + '».')
      : '';
    return '<div class="lesson-card">' +
      '<p class="eyebrow">Leer</p>' +
      '<h2 id="step-heading" tabindex="-1">¿Qué palabra está escrita?</h2>' +
      '<p class="muted small">Ronda ' + (s.index + 1) + ' de ' + s.rounds.length + '</p>' +
      '<div class="cell-stage">' + wordHTML(word) + '</div>' +
      '<div class="options cols-3" role="group" aria-label="Opciones de palabras">' +
      round.options.map(function (o) {
        let cls = 'option';
        if (s.answered) {
          if (o === word) cls += ' correct';
          else if (o === s.selected) cls += ' wrong';
        }
        return '<button class="' + cls + '" type="button" data-act="answer-word" data-label="' + esc(o) + '"' +
          (s.answered ? ' disabled' : '') + ' aria-label="Palabra ' + esc(o) + '">' + esc(o) + '</button>';
      }).join('') +
      '</div>' +
      fb +
      (s.answered ? '<div class="lesson-actions"><span class="spacer"></span><button id="next-btn" class="btn btn-primary" type="button" data-act="next">Siguiente</button></div>' : '') +
      '</div>';
  }

  function perkinsHTML() {
    const keys = [
      { dot: 1, key: 'S' }, { dot: 2, key: 'D' }, { dot: 3, key: 'F' },
      { dot: 4, key: 'J' }, { dot: 5, key: 'K' }, { dot: 6, key: 'L' }
    ];
    const keyBtn = function (k) {
      return '<button class="perkins-key" type="button" data-act="perkins" data-dot="' + k.dot + '" aria-label="Punto ' + k.dot + ', tecla ' + k.key + '">' +
        '<span>' + k.dot + '</span><small>' + k.key + '</small></button>';
    };
    return '<div class="perkins" aria-label="Teclado Perkins">' +
      '<div class="perkins-hand">' + keys.slice(0, 3).map(keyBtn).join('') + '</div>' +
      '<div class="perkins-mid">' +
      '<button class="perkins-key space" type="button" data-act="perkins-space">Espacio</button>' +
      '<button class="perkins-key space" type="button" data-act="perkins-back">Borrar</button>' +
      '</div>' +
      '<div class="perkins-hand">' + keys.slice(3).map(keyBtn).join('') + '</div>' +
      '</div>';
  }

  function lessonWritingHTML() {
    const s = lessonSession;
    const round = s.rounds[s.index];
    const target = round.target;
    const dots = Array.from(s.writeDots);
    const match = patternItem(dots);
    const fb = s.writeChecked
      ? feedbackHTML(s.writeCorrect ? 'ok' : 'bad',
        s.writeCorrect ? '¡Correcto!' : 'Todavía no',
        s.writeCorrect
          ? 'Has formado ' + itemName(target) + '.'
          : 'La celda correcta es ' + dotsSpeech(target.dots) + '. Puedes intentarlo otra vez.')
      : '';
    return '<div class="lesson-card">' +
      '<p class="eyebrow">Escribir</p>' +
      '<h2 id="step-heading" tabindex="-1">Escribe ' + itemName(target) + '</h2>' +
      '<p class="muted small">Ronda ' + (s.index + 1) + ' de ' + s.rounds.length + '. Toca los puntos o usa el teclado Perkins.</p>' +
      '<div class="cell-stage">' +
      '<div id="write-cell">' + cellHTML(dots, { interactive: true, ariaLabel: 'Cajetín para escribir. ' + dotsSpeech(dots) }) + '</div>' +
      '<p id="write-dots" class="cajetin-dots" aria-live="polite">' + (dots.length ? 'Puntos: ' + dotsList(dots) : 'Cajetín vacío') + '</p>' +
      '<p id="write-match" class="muted small">' + (match ? 'Coincide con ' + itemName(match) : 'Combinación libre') + '</p>' +
      '</div>' +
      '<div class="lesson-actions">' +
      '<button class="btn btn-primary" type="button" data-act="check-write">Comprobar</button>' +
      '<button class="btn btn-ghost" type="button" data-act="clear-write">Borrar</button>' +
      '<button class="btn btn-soft" type="button" data-act="speak-write">' + icon('ear') + ' Escuchar</button>' +
      '</div>' +
      fb +
      (s.writeChecked ? '<div class="lesson-actions"><span class="spacer"></span><button id="next-btn" class="btn btn-primary" type="button" data-act="next">Siguiente</button></div>' : '') +
      '<details class="perkins-details">' +
      '<summary>Escribir con el teclado Perkins</summary>' +
      perkinsHTML() +
      '<p class="perkins-caption">S D F son los puntos 1, 2 y 3; J K L son 4, 5 y 6. Espacio comprueba y Retroceso borra.</p>' +
      '</details>' +
      '</div>';
  }

  function lessonSummaryHTML() {
    const s = lessonSession;
    const lesson = s.lesson;
    const stars = starsFor(s.totalCorrect, s.totalAnswers);
    const next = nextAfter(lesson.id);
    const messages = [
      'Hoy has dado el primer paso. Repite la lección cuando quieras.',
      'Buen trabajo. Ya reconoces la mayor parte del signo.',
      'Muy bien. La celda empieza a quedarse en los dedos.',
      'Excelente. Dominas esta lección.'
    ];
    return '<div class="lesson-card result">' +
      '<div class="result-mark" aria-hidden="true">✓</div>' +
      '<h2 id="step-heading" tabindex="-1">Lección completada</h2>' +
      '<div class="big-stars" aria-label="' + stars + ' de 3 estrellas">' +
      [1, 2, 3].map(function (i) { return '<span class="' + (i <= stars ? '' : 'off') + '">★</span>'; }).join('') +
      '</div>' +
      '<p>' + s.totalCorrect + ' de ' + s.totalAnswers + ' respuestas correctas. ' + messages[stars] + '</p>' +
      '<div class="lesson-actions" style="justify-content:center">' +
      '<button class="btn btn-ghost" type="button" data-act="restart">Repetir</button>' +
      (next
        ? '<a class="btn btn-primary" href="#/leccion/' + next.id + '">Siguiente lección</a>'
        : '<a class="btn btn-primary" href="#/practica">Ir a practicar</a>') +
      '<a class="btn btn-soft" href="#/ruta">Volver a la ruta</a>' +
      '</div>' +
      '</div>';
  }

  function bindLesson() {
    const s = lessonSession;
    if (!s) return;

    $$('#write-cell button.dot', main).forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleWriteDot(Number(btn.dataset.dot));
      });
    });

    $$('[data-act]', main).forEach(function (el) {
      el.addEventListener('click', function () {
        const act = el.dataset.act;
        if (act === 'next') advanceLesson();
        else if (act === 'mode') setLessonMode(el.dataset.mode);
        else if (act === 'repeat') speakCurrentPrompt(true);
        else if (act === 'speak') speakLessonIntro();
        else if (act === 'answer') answerLesson(el.dataset.label);
        else if (act === 'answer-word') answerWord(el.dataset.label);
        else if (act === 'check-write') checkWrite();
        else if (act === 'clear-write') clearWrite();
        else if (act === 'speak-write') speakWritePrompt();
        else if (act === 'perkins') toggleWriteDot(Number(el.dataset.dot));
        else if (act === 'perkins-space') checkWrite();
        else if (act === 'perkins-back') clearWrite();
        else if (act === 'restart') restartLesson();
      });
    });
  }

  function speakLessonIntro() {
    const lesson = lessonSession.lesson;
    const item = itemForLesson(lesson);
    Speech.speak(lesson.title + '. ' + lesson.intro + ' ' + dotsSpeech(item.dots) + '.');
  }

  function speakCurrentPrompt(force) {
    const s = lessonSession;
    if (!s) return;
    if (s.step === 1) {
      const target = s.rounds[s.index].target;
      Speech.speak(dotsSpeech(target.dots) + '. ' + (target.kind === 'letter' ? '¿Qué letra es?' : '¿Qué signo es?'), { force: force });
    } else if (s.step === 2) {
      Speech.speak('¿Qué palabra está escrita?', { force: force });
    } else if (s.step === 3) {
      Speech.speak('Escribe ' + itemName(s.rounds[s.index].target) + '.', { force: force });
    }
  }

  function speakWritePrompt() {
    const target = lessonSession.rounds[lessonSession.index].target;
    Speech.speak('Escribe ' + itemName(target) + '. ' + dotsSpeech(target.dots) + '.');
  }

  function answerLesson(label) {
    const s = lessonSession;
    if (s.answered) return;
    const round = s.rounds[s.index];
    const target = round.target;
    const correct = label === target.label;
    s.answered = true;
    s.selected = label;
    s.stepAnswers++;
    s.totalAnswers++;
    if (correct) {
      s.stepCorrect++;
      s.totalCorrect++;
      playCorrect();
      vibrate(20);
      Speech.speak('Correcto. Es ' + itemName(target) + '.');
    } else {
      playWrong();
      vibrate([20, 40, 20]);
      Speech.speak('No. Es ' + itemName(target) + '. ' + dotsSpeech(target.dots) + '. ' + (target.hint || ''));
    }
    recordAnswer(correct);
    render({ focus: false, scroll: false });
    focusNext();
  }

  function answerWord(label) {
    const s = lessonSession;
    if (s.answered) return;
    const round = s.rounds[s.index];
    const correct = label === round.target;
    s.answered = true;
    s.selected = label;
    s.stepAnswers++;
    s.totalAnswers++;
    if (correct) {
      s.stepCorrect++;
      s.totalCorrect++;
      playCorrect();
      vibrate(20);
      Speech.speak('Correcto. La palabra es ' + round.target + '.');
    } else {
      playWrong();
      vibrate([20, 40, 20]);
      Speech.speak('No. La palabra es ' + round.target + '.');
    }
    recordAnswer(correct);
    render({ focus: false, scroll: false });
    focusNext();
  }

  function setLessonMode(mode) {
    const s = lessonSession;
    if (!s || s.answered) return;
    s.mode = mode;
    render({ focus: false, scroll: false });
    const btn = $('[data-act="mode"][data-mode="' + mode + '"]');
    if (btn) btn.focus();
    if (mode === 'audio') speakCurrentPrompt(true);
  }

  function advanceLesson() {
    const s = lessonSession;
    if (!s) return;
    if (s.step === 0) {
      s.step = 1;
      initLessonStep(s);
    } else if (s.step === 1 || s.step === 2) {
      if (s.index + 1 < s.rounds.length) {
        s.index++;
        resetRound(s);
      } else {
        s.step++;
        initLessonStep(s);
      }
    } else if (s.step === 3) {
      if (s.index + 1 < s.rounds.length) {
        s.index++;
        resetRound(s);
      } else {
        s.step = 4;
        initLessonStep(s);
      }
    }
    render({ focus: false, scroll: false });
    focusStepStart();
  }

  function restartLesson() {
    const lesson = lessonSession.lesson;
    lessonSession = newLessonSession(lesson);
    initLessonStep(lessonSession);
    render({ focus: false, scroll: false });
    focusStepStart();
  }

  function checkWrite() {
    const s = lessonSession;
    if (!s || s.step !== 3) return;
    if (s.writeChecked) return;
    const target = s.rounds[s.index].target;
    const correct = patternKey(Array.from(s.writeDots)) === patternKey(target.dots);
    s.writeChecked = true;
    s.writeCorrect = correct;
    s.answered = true;
    s.stepAnswers++;
    s.totalAnswers++;
    if (correct) {
      s.stepCorrect++;
      s.totalCorrect++;
      playCorrect();
      vibrate(20);
      Speech.speak('Correcto. Has formado ' + itemName(target) + '.');
    } else {
      playWrong();
      vibrate([20, 40, 20]);
      Speech.speak('No. La celda correcta es ' + dotsSpeech(target.dots) + '.');
    }
    recordAnswer(correct);
    render({ focus: false, scroll: false });
    focusNext();
  }

  function clearWrite() {
    const s = lessonSession;
    if (!s || s.step !== 3) return;
    s.writeDots = new Set();
    s.writeChecked = false;
    s.writeCorrect = false;
    s.answered = false;
    render({ focus: false, scroll: false });
    const btn = $('[data-act="check-write"]');
    if (btn) btn.focus();
  }

  function toggleWriteDot(n) {
    const s = lessonSession;
    if (!s || s.step !== 3) return;
    const wasChecked = s.writeChecked;
    if (wasChecked) {
      s.writeChecked = false;
      s.writeCorrect = false;
      s.answered = false;
    }
    if (s.writeDots.has(n)) s.writeDots.delete(n);
    else s.writeDots.add(n);
    playDot(n);
    if (wasChecked) {
      render({ focus: false, scroll: false });
      const btn = $('#write-cell button.dot[data-dot="' + n + '"]');
      if (btn) btn.focus();
    } else {
      updateWriteCell();
    }
  }

  function updateWriteCell() {
    const s = lessonSession;
    if (!s) return;
    const cell = $('#write-cell');
    if (cell) {
      $$('button.dot', cell).forEach(function (btn) {
        const n = Number(btn.dataset.dot);
        const on = s.writeDots.has(n);
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', String(on));
      });
    }
    const readout = $('#write-dots');
    if (readout) {
      const dots = Array.from(s.writeDots);
      readout.textContent = dots.length ? 'Puntos: ' + dotsList(dots) : 'Cajetín vacío';
    }
    const match = $('#write-match');
    if (match) {
      const item = patternItem(Array.from(s.writeDots));
      match.textContent = item ? 'Coincide con ' + itemName(item) : 'Combinación libre';
    }
  }

  function focusNext() {
    const btn = $('#next-btn');
    if (btn) btn.focus();
  }

  function focusStepStart() {
    const heading = $('#step-heading');
    if (heading) heading.focus();
  }

  /* ------------------------------------------------------------------ *
   * Práctica
   * ------------------------------------------------------------------ */

  let practiceSession = null;

  function learnedWordPool() {
    const pool = DATA.words.filter(wordUsesLearned);
    if (pool.length) return pool;
    const fromLessons = [];
    learnedLessons().forEach(function (l) {
      (l.words || []).forEach(function (w) { fromLessons.push(w); });
    });
    return fromLessons.length ? fromLessons : DATA.words.slice();
  }

  function makeReadQuestion(target) {
    let pool = learnedItems();
    if (pool.length < 4) pool = allItems();
    return {
      type: 'read',
      target: target,
      options: shuffle([target].concat(distractors(target, pool, target.kind === 'sign' ? 2 : 3)))
    };
  }

  function makeBuildQuestion(target) {
    return { type: 'build', target: target };
  }

  function makeWordQuestion(word) {
    return {
      type: 'word',
      word: word,
      options: shuffle(makeWordOptions(word, 2))
    };
  }

  function makePhraseQuestion(phrase) {
    const others = shuffle(PHRASES.filter(function (p) { return p !== phrase; })).slice(0, 2);
    return {
      type: 'phrase',
      phrase: phrase,
      options: shuffle([phrase].concat(others))
    };
  }

  function makePracticeQuestions(kind, param) {
    const learned = learnedItems();
    const questions = [];

    if (kind === 'smart') {
      if (!learned.length) return [];
      const wordsPool = learnedWordPool();
      for (let i = 0; i < 10; i++) {
        const target = rand(learned);
        const mode = i % 3;
        if (mode === 0) questions.push(makeReadQuestion(target));
        else if (mode === 1) questions.push(makeBuildQuestion(target));
        else questions.push(makeWordQuestion(rand(wordsPool)));
      }
      return questions;
    }

    if (kind === 'letter') {
      const lesson = DATA.lessons.find(function (l) { return l.ch === param || l.id === param; });
      const target = lesson ? itemForLesson(lesson) : null;
      if (!target) return [];
      for (let i = 0; i < 5; i++) {
        questions.push(i % 2 === 0 ? makeReadQuestion(target) : makeBuildQuestion(target));
      }
      return questions;
    }

    if (kind === 'words') {
      const pool = learnedWordPool();
      for (let i = 0; i < 8; i++) questions.push(makeWordQuestion(rand(pool)));
      return questions;
    }

    if (kind === 'phrases') {
      for (let i = 0; i < 5; i++) questions.push(makePhraseQuestion(rand(PHRASES)));
      return questions;
    }

    return questions;
  }

  function startPractice(kind, param) {
    practiceSession = {
      kind: kind,
      param: param || null,
      questions: makePracticeQuestions(kind, param),
      index: 0,
      correct: 0,
      answers: 0,
      answered: false,
      selected: null,
      writeDots: new Set(),
      writeChecked: false,
      writeCorrect: false,
      mode: 'visual'
    };
    if (location.hash !== '#/practica/sesion') {
      location.hash = '#/practica/sesion';
    } else {
      render({ focus: false, scroll: false });
      focusPracticeStart();
    }
  }

  function viewPractice() {
    const learned = learnedItems();
    const letters = learned.filter(function (x) { return x.kind === 'letter'; });
    const shown = letters.length ? letters : Object.keys(DATA.letters).slice(0, 5).map(function (ch) {
      return { label: ch, dots: DATA.letters[ch].dots, kind: 'letter' };
    });
    const note = letters.length
      ? 'Repasa una letra concreta con cinco preguntas.'
      : 'Todavía no has completado ninguna lección. Puedes probar igualmente con las vocales.';
    return '<div class="view">' +
      '<p class="eyebrow">Práctica</p>' +
      '<h1>Practicar sin prisa</h1>' +
      '<p class="lede">La práctica inteligente mezcla lo que ya has aprendido y repite lo que más te cuesta. También puedes jugar con el cajetín o repasar una letra suelta.</p>' +
      '<section class="practice-hero" aria-label="Práctica inteligente">' +
      '<div class="smart-card">' +
      '<h2>Práctica inteligente</h2>' +
      '<p>Diez preguntas de reconocer, escribir y leer. Se adaptan a las letras que ya conoces.</p>' +
      '<div class="smart-meta">' +
      '<span class="pill green">' + learned.length + ' signos aprendidos</span>' +
      '<span class="pill ochre">' + accuracy() + '% de precisión</span>' +
      '</div>' +
      (learned.length
        ? '<button class="btn btn-primary" type="button" data-act="start-practice" data-kind="smart">Empezar la práctica ' + icon('star') + '</button>'
        : '<a class="btn btn-primary" href="#/leccion/a">Empezar por la «a»</a>') +
      '</div>' +
      '<div class="card" style="padding:20px">' +
      '<h3>Qué se trabaja</h3>' +
      '<ul class="plain-list">' +
      '<li>Reconocer la celda y nombrar la letra.</li>' +
      '<li>Formar la celda con los puntos correctos.</li>' +
      '<li>Leer palabras en braille y elegir su significado.</li>' +
      '</ul>' +
      '</div>' +
      '</section>' +
      '<section class="phase" aria-labelledby="juegos-title">' +
      '<div class="phase-head"><h2 id="juegos-title">Juegos</h2><p>Para el tacto, la atención y la memoria. No hacen falta conocimientos previos.</p></div>' +
      '<div class="game-grid">' + GAMES.map(gameCard).join('') + '</div>' +
      '</section>' +
      '<section class="phase" aria-labelledby="repaso-title">' +
      '<div class="phase-head"><h2 id="repaso-title">Repaso por letra</h2><p>' + note + '</p></div>' +
      '<div class="letter-grid">' +
      shown.map(function (item) {
        return '<button class="letter-btn" type="button" data-act="start-letter" data-ch="' + esc(item.label) + '" aria-label="Repasar la letra ' + esc(item.label) + '">' +
          cellHTML(item.dots) +
          '<span>' + esc(item.label) + '</span>' +
          '</button>';
      }).join('') +
      '</div>' +
      '</section>' +
      '</div>';
  }

  function viewPracticeSession() {
    if (!practiceSession) {
      startPractice('smart');
      if (!practiceSession || !practiceSession.questions.length) return viewPractice();
    }
    const s = practiceSession;
    if (s.index >= s.questions.length) return practiceSummaryHTML();
    const q = s.questions[s.index];
    return '<div class="view lesson-wrap">' +
      '<div class="lesson-top">' +
      '<a class="back" href="#/practica">' + backIcon() + ' Práctica</a>' +
      '<span class="lesson-pos">Pregunta ' + (s.index + 1) + ' de ' + s.questions.length + '</span>' +
      '</div>' +
      '<p class="eyebrow">' + (s.kind === 'smart' ? 'Práctica inteligente' : 'Repaso') + '</p>' +
      '<h1 class="lesson-title">' + practiceTitle(q) + '</h1>' +
      '<p class="lesson-sub">' + practiceSubtitle(q) + '</p>' +
      '<div class="step-bar" role="progressbar" aria-valuemin="1" aria-valuemax="' + s.questions.length + '" aria-valuenow="' + (s.index + 1) + '" aria-label="Pregunta ' + (s.index + 1) + ' de ' + s.questions.length + '">' +
      s.questions.map(function (_, i) {
        return '<span class="' + (i < s.index ? 'done' : i === s.index ? 'on' : '') + '"></span>';
      }).join('') +
      '</div>' +
      practiceQuestionHTML(q) +
      '</div>';
  }

  function practiceTitle(q) {
    if (q.type === 'read') return q.target.kind === 'letter' ? '¿Qué letra es?' : '¿Qué signo es?';
    if (q.type === 'build') return 'Escribe ' + itemName(q.target);
    if (q.type === 'word') return '¿Qué palabra está escrita?';
    return '¿Qué frase está escrita?';
  }

  function practiceSubtitle(q) {
    if (q.type === 'read') return 'Mira el cajetín o escucha los puntos.';
    if (q.type === 'build') return 'Forma la celda con los puntos correctos.';
    if (q.type === 'word') return 'Lee la palabra en braille y elige su significado.';
    return 'Lee la frase en braille y elige la opción correcta.';
  }

  function practiceChoiceHTML(label, correctLabel, selected, answered) {
    let cls = 'option';
    if (answered) {
      if (label === correctLabel) cls += ' correct';
      else if (label === selected) cls += ' wrong';
    }
    return '<button class="' + cls + '" type="button" data-act="practice-answer" data-label="' + esc(label) + '"' +
      (answered ? ' disabled' : '') + ' aria-label="Opción ' + esc(label) + '">' + esc(label) + '</button>';
  }

  function practiceQuestionHTML(q) {
    const s = practiceSession;
    if (q.type === 'read') {
      const fb = s.answered
        ? feedbackHTML(s.selected === q.target.label ? 'ok' : 'bad',
          s.selected === q.target.label ? '¡Correcto!' : 'Casi…',
          'Es ' + itemName(q.target) + '. ' + dotsSpeechShort(q.target.dots) + '.')
        : '';
      return '<div class="lesson-card">' +
        '<div class="lesson-step-head">' +
        '<div><p class="eyebrow">Reconocer</p><h2 id="step-heading" tabindex="-1">' + practiceTitle(q) + '</h2></div>' +
        modeToggleHTML(s.mode) +
        '</div>' +
        (s.mode === 'visual'
          ? '<div class="cell-stage">' + cellHTML(q.target.dots, { ariaLabel: 'Cajetín de la pregunta. ' + dotsSpeech(q.target.dots) }) + '</div>'
          : '<div class="cell-stage"><p class="prompt">Escucha los puntos y elige la respuesta.</p>' +
          '<button class="btn btn-soft" type="button" data-act="practice-repeat">' + icon('ear') + ' Escuchar los puntos</button></div>') +
        '<div class="options ' + (q.target.kind === 'sign' ? 'cols-3' : '') + '" role="group" aria-label="Opciones de respuesta">' +
        q.options.map(function (o) {
          return practiceChoiceHTML(o.label, q.target.label, s.selected, s.answered);
        }).join('') +
        '</div>' +
        fb +
        (s.answered ? '<div class="lesson-actions"><span class="spacer"></span><button id="next-btn" class="btn btn-primary" type="button" data-act="practice-next">Siguiente</button></div>' : '') +
        '</div>';
    }

    if (q.type === 'build') {
      const dots = Array.from(s.writeDots);
      const match = patternItem(dots);
      const fb = s.writeChecked
        ? feedbackHTML(s.writeCorrect ? 'ok' : 'bad',
          s.writeCorrect ? '¡Correcto!' : 'Todavía no',
          s.writeCorrect ? 'Has formado ' + itemName(q.target) + '.' : 'La celda correcta es ' + dotsSpeech(q.target.dots) + '.')
        : '';
      return '<div class="lesson-card">' +
        '<p class="eyebrow">Escribir</p>' +
        '<h2 id="step-heading" tabindex="-1">Escribe ' + itemName(q.target) + '</h2>' +
        '<div class="cell-stage">' +
        '<div id="practice-cell">' + cellHTML(dots, { interactive: true, ariaLabel: 'Cajetín para escribir. ' + dotsSpeech(dots) }) + '</div>' +
        '<p id="practice-dots" class="cajetin-dots" aria-live="polite">' + (dots.length ? 'Puntos: ' + dotsList(dots) : 'Cajetín vacío') + '</p>' +
        '<p id="practice-match" class="muted small">' + (match ? 'Coincide con ' + itemName(match) : 'Combinación libre') + '</p>' +
        '</div>' +
        '<div class="lesson-actions">' +
        '<button class="btn btn-primary" type="button" data-act="practice-check">Comprobar</button>' +
        '<button class="btn btn-ghost" type="button" data-act="practice-clear">Borrar</button>' +
        '<button class="btn btn-soft" type="button" data-act="practice-speak">' + icon('ear') + ' Escuchar</button>' +
        '</div>' +
        fb +
        (s.writeChecked ? '<div class="lesson-actions"><span class="spacer"></span><button id="next-btn" class="btn btn-primary" type="button" data-act="practice-next">Siguiente</button></div>' : '') +
        '<details class="perkins-details"><summary>Teclado Perkins</summary>' + perkinsHTML() + '</details>' +
        '</div>';
    }

    if (q.type === 'word') {
      const fb = s.answered
        ? feedbackHTML(s.selected === q.word ? 'ok' : 'bad',
          s.selected === q.word ? '¡Correcto!' : 'Casi…',
          'La palabra es «' + q.word + '».')
        : '';
      return '<div class="lesson-card">' +
        '<p class="eyebrow">Leer</p>' +
        '<h2 id="step-heading" tabindex="-1">¿Qué palabra está escrita?</h2>' +
        '<div class="cell-stage">' + wordHTML(q.word) + '</div>' +
        '<div class="options cols-3" role="group" aria-label="Opciones de palabras">' +
        q.options.map(function (o) {
          return practiceChoiceHTML(o, q.word, s.selected, s.answered);
        }).join('') +
        '</div>' +
        fb +
        (s.answered ? '<div class="lesson-actions"><span class="spacer"></span><button id="next-btn" class="btn btn-primary" type="button" data-act="practice-next">Siguiente</button></div>' : '') +
        '</div>';
    }

    const fb = s.answered
      ? feedbackHTML(s.selected === q.phrase ? 'ok' : 'bad',
        s.selected === q.phrase ? '¡Correcto!' : 'Casi…',
        'La frase es «' + q.phrase + '».')
      : '';
    return '<div class="lesson-card">' +
      '<p class="eyebrow">Leer</p>' +
      '<h2 id="step-heading" tabindex="-1">¿Qué frase está escrita?</h2>' +
      '<div class="cell-stage">' + wordHTML(q.phrase) + '</div>' +
      '<div class="options" role="group" aria-label="Opciones de frases">' +
      q.options.map(function (o) {
        return practiceChoiceHTML(o, q.phrase, s.selected, s.answered);
      }).join('') +
      '</div>' +
      fb +
      (s.answered ? '<div class="lesson-actions"><span class="spacer"></span><button id="next-btn" class="btn btn-primary" type="button" data-act="practice-next">Siguiente</button></div>' : '') +
      '</div>';
  }

  function practiceSummaryHTML() {
    const s = practiceSession;
    const stars = starsFor(s.correct, s.answers);
    return '<div class="view lesson-wrap">' +
      '<div class="lesson-top"><a class="back" href="#/practica">' + backIcon() + ' Práctica</a></div>' +
      '<div class="lesson-card result">' +
      '<div class="result-mark" aria-hidden="true">✓</div>' +
      '<h2 id="step-heading" tabindex="-1">Práctica terminada</h2>' +
      '<div class="big-stars" aria-label="' + stars + ' de 3 estrellas">' +
      [1, 2, 3].map(function (i) { return '<span class="' + (i <= stars ? '' : 'off') + '">★</span>'; }).join('') +
      '</div>' +
      '<p>' + s.correct + ' de ' + s.answers + ' respuestas correctas.</p>' +
      '<div class="lesson-actions" style="justify-content:center">' +
      '<button class="btn btn-primary" type="button" data-act="practice-restart">Otra ronda</button>' +
      '<a class="btn btn-soft" href="#/practica">Volver a práctica</a>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  function bindPractice() {
    $$('#practice-cell button.dot', main).forEach(function (btn) {
      btn.addEventListener('click', function () {
        togglePracticeDot(Number(btn.dataset.dot));
      });
    });

    $$('[data-act]', main).forEach(function (el) {
      el.addEventListener('click', function () {
        const act = el.dataset.act;
        if (act === 'start-practice') startPractice(el.dataset.kind || 'smart');
        else if (act === 'start-letter') startPractice('letter', el.dataset.ch);
        else if (act === 'practice-answer') answerPractice(el.dataset.label);
        else if (act === 'practice-next') advancePractice();
        else if (act === 'mode') setPracticeMode(el.dataset.mode);
        else if (act === 'practice-repeat') speakPracticePrompt(true);
        else if (act === 'practice-dot') togglePracticeDot(Number(el.dataset.dot));
        else if (act === 'practice-check') checkPracticeWrite();
        else if (act === 'practice-clear') clearPracticeWrite();
        else if (act === 'practice-speak') speakPracticeWritePrompt();
        else if (act === 'practice-restart') startPractice(practiceSession.kind, practiceSession.param);
        else if (act === 'perkins') togglePracticeDot(Number(el.dataset.dot));
        else if (act === 'perkins-space') checkPracticeWrite();
        else if (act === 'perkins-back') clearPracticeWrite();
      });
    });
  }

  function answerPractice(label) {
    const s = practiceSession;
    if (!s || s.answered) return;
    const q = s.questions[s.index];
    const correctLabel = q.type === 'read' ? q.target.label : q.type === 'word' ? q.word : q.phrase;
    const correct = label === correctLabel;
    s.answered = true;
    s.selected = label;
    s.answers++;
    if (correct) s.correct++;
    recordAnswer(correct);
    if (correct) {
      playCorrect();
      vibrate(20);
      Speech.speak('Correcto. ' + (q.type === 'read' ? 'Es ' + itemName(q.target) + '.' : q.type === 'word' ? 'La palabra es ' + q.word + '.' : 'La frase es ' + q.phrase + '.'));
    } else {
      playWrong();
      vibrate([20, 40, 20]);
      Speech.speak('No. La respuesta correcta es ' + correctLabel + '.');
    }
    render({ focus: false, scroll: false });
    focusNext();
  }

  function advancePractice() {
    const s = practiceSession;
    if (!s) return;
    if (s.index + 1 < s.questions.length) {
      s.index++;
      s.answered = false;
      s.selected = null;
      s.writeDots = new Set();
      s.writeChecked = false;
      s.writeCorrect = false;
      render({ focus: false, scroll: false });
      focusStepStart();
    } else {
      s.index = s.questions.length;
      render({ focus: false, scroll: false });
      focusStepStart();
    }
  }

  function setPracticeMode(mode) {
    const s = practiceSession;
    if (!s || s.answered) return;
    s.mode = mode;
    render({ focus: false, scroll: false });
    const btn = $('[data-act="mode"][data-mode="' + mode + '"]');
    if (btn) btn.focus();
    if (mode === 'audio') speakPracticePrompt(true);
  }

  function speakPracticePrompt(force) {
    const s = practiceSession;
    if (!s) return;
    const q = s.questions[s.index];
    if (!q) return;
    if (q.type === 'read') Speech.speak(dotsSpeech(q.target.dots) + '. ¿Qué ' + (q.target.kind === 'letter' ? 'letra' : 'signo') + ' es?', { force: force });
    else if (q.type === 'build') Speech.speak('Escribe ' + itemName(q.target) + '.', { force: force });
    else if (q.type === 'word') Speech.speak('¿Qué palabra está escrita?', { force: force });
    else Speech.speak('¿Qué frase está escrita?', { force: force });
  }

  function speakPracticeWritePrompt() {
    const q = practiceSession.questions[practiceSession.index];
    if (q && q.type === 'build') Speech.speak('Escribe ' + itemName(q.target) + '. ' + dotsSpeech(q.target.dots) + '.');
  }

  function togglePracticeDot(n) {
    const s = practiceSession;
    if (!s) return;
    const q = s.questions[s.index];
    if (!q || q.type !== 'build') return;
    const wasChecked = s.writeChecked;
    if (wasChecked) {
      s.writeChecked = false;
      s.writeCorrect = false;
      s.answered = false;
    }
    if (s.writeDots.has(n)) s.writeDots.delete(n);
    else s.writeDots.add(n);
    playDot(n);
    if (wasChecked) {
      render({ focus: false, scroll: false });
      const btn = $('#practice-cell button.dot[data-dot="' + n + '"]');
      if (btn) btn.focus();
    } else {
      updatePracticeCell();
    }
  }

  function clearPracticeWrite() {
    const s = practiceSession;
    if (!s) return;
    s.writeDots = new Set();
    s.writeChecked = false;
    s.writeCorrect = false;
    s.answered = false;
    render({ focus: false, scroll: false });
    const btn = $('[data-act="practice-check"]');
    if (btn) btn.focus();
  }

  function checkPracticeWrite() {
    const s = practiceSession;
    if (!s) return;
    if (s.writeChecked) return;
    const q = s.questions[s.index];
    if (!q || q.type !== 'build') return;
    const correct = patternKey(Array.from(s.writeDots)) === patternKey(q.target.dots);
    s.writeChecked = true;
    s.writeCorrect = correct;
    s.answered = true;
    s.answers++;
    if (correct) s.correct++;
    recordAnswer(correct);
    if (correct) {
      playCorrect();
      vibrate(20);
      Speech.speak('Correcto. Has formado ' + itemName(q.target) + '.');
    } else {
      playWrong();
      vibrate([20, 40, 20]);
      Speech.speak('No. La celda correcta es ' + dotsSpeech(q.target.dots) + '.');
    }
    render({ focus: false, scroll: false });
    focusNext();
  }

  function updatePracticeCell() {
    const s = practiceSession;
    if (!s) return;
    const cell = $('#practice-cell');
    if (cell) {
      $$('button.dot', cell).forEach(function (btn) {
        const n = Number(btn.dataset.dot);
        const on = s.writeDots.has(n);
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', String(on));
      });
    }
    const readout = $('#practice-dots');
    if (readout) {
      const dots = Array.from(s.writeDots);
      readout.textContent = dots.length ? 'Puntos: ' + dotsList(dots) : 'Cajetín vacío';
    }
    const match = $('#practice-match');
    if (match) {
      const item = patternItem(Array.from(s.writeDots));
      match.textContent = item ? 'Coincide con ' + itemName(item) : 'Combinación libre';
    }
  }

  function focusPracticeStart() {
    const heading = $('#step-heading');
    if (heading) heading.focus();
  }

  /* ------------------------------------------------------------------ *
   * Juegos
   * ------------------------------------------------------------------ */

  let gameSession = null;

  function gameItems(session) {
    return session.rounds || session.questions || [];
  }

  function startGame(kind) {
    if (kind === 'falta') {
      const rounds = [];
      for (let i = 0; i < 8; i++) {
        const dots = shuffle([1, 2, 3, 4, 5, 6])
          .slice(0, 2 + Math.floor(Math.random() * 4))
          .sort(function (a, b) { return a - b; });
        const missing = rand(dots);
        rounds.push({
          dots: dots,
          missing: missing,
          shown: dots.filter(function (n) { return n !== missing; })
        });
      }
      gameSession = {
        kind: kind, rounds: rounds, index: 0, correct: 0, answers: 0,
        selected: null, answered: false
      };
      return;
    }

    if (kind === 'cajetin') {
      const rounds = shuffle([1, 2, 3, 4, 5, 6]).map(function (n) { return { target: n }; });
      gameSession = {
        kind: kind, rounds: rounds, index: 0, correct: 0, answers: 0,
        selected: null, answered: false
      };
      return;
    }

    if (kind === 'memoria') {
      const rounds = [];
      for (let i = 0; i < 5; i++) {
        const seq = [];
        const length = 3 + i;
        for (let j = 0; j < length; j++) seq.push(1 + Math.floor(Math.random() * 6));
        rounds.push({ seq: seq });
      }
      gameSession = {
        kind: kind, rounds: rounds, index: 0, correct: 0, answers: 0,
        input: [], phase: 'idle', wrong: false
      };
      return;
    }

    let pool = learnedItems();
    if (pool.length < 4) pool = allItems();
    const questions = [];
    for (let i = 0; i < 8; i++) {
      questions.push({ target: pool[i % pool.length] });
    }
    gameSession = {
      kind: 'dictado', questions: shuffle(questions), index: 0, correct: 0, answers: 0,
      writeDots: new Set(), writeChecked: false, writeCorrect: false, answered: false
    };
  }

  function viewGame(id) {
    const game = GAMES.find(function (g) { return g.id === id; });
    if (!game) return notFound('Ese juego no existe. Vuelve a la zona de práctica para elegir otro.');
    if (!gameSession || gameSession.kind !== id) startGame(id);

    const s = gameSession;
    const items = gameItems(s);
    if (!items.length) return notFound('No hay preguntas disponibles para este juego.');
    if (s.index >= items.length) return gameSummaryHTML();

    return '<div class="view lesson-wrap">' +
      '<div class="lesson-top">' +
      '<a class="back" href="#/practica">' + backIcon() + ' Juegos</a>' +
      '<span class="lesson-pos">' + (s.index + 1) + ' de ' + items.length + '</span>' +
      '</div>' +
      '<p class="eyebrow">Juego · ' + esc(game.tag) + '</p>' +
      '<h1 class="lesson-title">' + esc(game.title) + '</h1>' +
      '<p class="lesson-sub">' + esc(game.desc) + '</p>' +
      '<div class="step-bar" role="progressbar" aria-valuemin="1" aria-valuemax="' + items.length +
      '" aria-valuenow="' + (s.index + 1) + '" aria-label="Ronda ' + (s.index + 1) + ' de ' + items.length + '">' +
      items.map(function (_, i) {
        return '<span class="' + (i < s.index ? 'done' : i === s.index ? 'on' : '') + '"></span>';
      }).join('') +
      '</div>' +
      gameBodyHTML(s) +
      '</div>';
  }

  function gameBodyHTML(s) {
    if (s.kind === 'falta') {
      const round = s.rounds[s.index];
      const fb = s.answered
        ? feedbackHTML(s.selected === round.missing ? 'ok' : 'bad',
          s.selected === round.missing ? '¡Correcto!' : 'Casi…',
          s.selected === round.missing
            ? 'El punto ' + round.missing + ' completa la celda.'
            : 'Faltaba el punto ' + round.missing + '. La celda completa tiene ' + dotsSpeech(round.dots) + '.')
        : '';
      return '<div class="lesson-card">' +
        '<p class="eyebrow">El punto que falta</p>' +
        '<h2 id="step-heading" tabindex="-1">¿Qué punto falta?</h2>' +
        '<p class="prompt">La celda completa tiene ' + dotsSpeech(round.dots) + '. ¿Cuál de ellos no aparece en el dibujo?</p>' +
        '<div class="cell-stage">' +
        cellHTML(round.shown, { ariaLabel: 'Celda incompleta con ' + dotsSpeech(round.shown) }) +
        '</div>' +
        '<div class="options cols-3" role="group" aria-label="Puntos del 1 al 6">' +
        [1, 2, 3, 4, 5, 6].map(function (n) { return faltaOptionHTML(n, s, round); }).join('') +
        '</div>' +
        fb +
        (s.answered ? '<div class="lesson-actions"><span class="spacer"></span><button id="next-btn" class="btn btn-primary" type="button" data-act="game-next">Siguiente</button></div>' : '') +
        '</div>';
    }

    if (s.kind === 'cajetin') {
      const round = s.rounds[s.index];
      const fb = s.answered
        ? feedbackHTML(s.selected === round.target ? 'ok' : 'bad',
          s.selected === round.target ? '¡Correcto!' : 'No era ese',
          s.selected === round.target
            ? 'El punto ' + round.target + ' está en ' + DOT_NAMES[round.target].replace(/^Punto \d, /, '') + '.'
            : 'El punto ' + round.target + ' está en ' + DOT_NAMES[round.target].replace(/^Punto \d, /, '') + '. Has tocado el ' + s.selected + '.')
        : '';
      return '<div class="lesson-card">' +
        '<p class="eyebrow">El cajetín</p>' +
        '<h2 id="step-heading" tabindex="-1">Toca el punto ' + round.target + '</h2>' +
        '<p class="prompt">Encuentra el punto ' + round.target + ' dentro del cajetín. Los puntos se numeran de arriba abajo y de izquierda a derecha.</p>' +
        '<div class="cell-stage" id="game-cell">' +
        cellHTML(s.selected ? [s.selected] : [], {
          interactive: true,
          disabled: s.answered,
          ariaLabel: 'Cajetín. Toca el punto ' + round.target
        }) +
        '</div>' +
        fb +
        (s.answered ? '<div class="lesson-actions"><span class="spacer"></span><button id="next-btn" class="btn btn-primary" type="button" data-act="game-next">Siguiente</button></div>' : '') +
        '</div>';
    }

    if (s.kind === 'memoria') {
      const round = s.rounds[s.index];
      const fb = s.phase === 'done'
        ? feedbackHTML(s.wrong ? 'bad' : 'ok',
          s.wrong ? 'Secuencia incorrecta' : '¡Correcto!',
          s.wrong
            ? 'La secuencia era: ' + round.seq.join(' · ') + '.'
            : 'Has repetido los ' + round.seq.length + ' puntos en orden.')
        : '';
      const sequence = s.input.length
        ? s.input.map(function (n) { return '<span>' + n + '</span>'; }).join('')
        : '<span class="empty">Todavía no has tocado ningún punto</span>';
      return '<div class="lesson-card">' +
        '<p class="eyebrow">Memoria de puntos</p>' +
        '<h2 id="step-heading" tabindex="-1">Repite la secuencia</h2>' +
        '<p class="prompt">' +
        (s.phase === 'idle' ? 'Pulsa «Reproducir secuencia» y observa el orden.' :
          s.phase === 'playing' ? 'Observa y escucha la secuencia…' :
            s.phase === 'input' ? 'Ahora toca los puntos en el mismo orden.' :
              'Ronda terminada.') +
        '</p>' +
        '<p class="muted small">Secuencia de ' + round.seq.length + ' puntos. Has introducido ' + s.input.length + '.</p>' +
        '<div class="memory-sequence" id="memory-sequence" aria-live="polite">' + sequence + '</div>' +
        '<div class="cell-stage" id="game-cell">' +
        cellHTML([], {
          interactive: true,
          disabled: s.phase !== 'input',
          ariaLabel: 'Cajetín para repetir la secuencia'
        }) +
        '</div>' +
        '<div class="game-actions">' +
        (s.phase === 'idle' ? '<button class="btn btn-primary" type="button" data-act="game-play">Reproducir secuencia</button>' : '') +
        (s.phase === 'playing' ? '<p class="muted small">Escucha con atención.</p>' : '') +
        '</div>' +
        fb +
        (s.phase === 'done' ? '<div class="lesson-actions"><span class="spacer"></span><button id="next-btn" class="btn btn-primary" type="button" data-act="game-next">Siguiente</button></div>' : '') +
        '</div>';
    }

    const q = s.questions[s.index];
    const dots = Array.from(s.writeDots);
    const match = patternItem(dots);
    const fb = s.writeChecked
      ? feedbackHTML(s.writeCorrect ? 'ok' : 'bad',
        s.writeCorrect ? '¡Correcto!' : 'Todavía no',
        s.writeCorrect
          ? 'Has formado ' + itemName(q.target) + '.'
          : 'La celda correcta es ' + dotsSpeech(q.target.dots) + '.')
      : '';
    return '<div class="lesson-card">' +
      '<p class="eyebrow">Dictado</p>' +
      '<h2 id="step-heading" tabindex="-1">Escucha y escribe</h2>' +
      '<p class="prompt">Pulsa «Escuchar» y forma la celda. La respuesta no se muestra hasta comprobar.</p>' +
      '<div class="lesson-actions" style="justify-content:center">' +
      '<button class="btn btn-soft" type="button" data-act="game-repeat">' + icon('ear') + ' Escuchar</button>' +
      '</div>' +
      '<div class="cell-stage" id="game-cell">' +
      cellHTML(dots, {
        interactive: true,
        disabled: s.writeChecked,
        ariaLabel: 'Cajetín para el dictado. ' + dotsSpeech(dots)
      }) +
      '</div>' +
      '<p id="game-dots" class="cajetin-dots" aria-live="polite">' + (dots.length ? 'Puntos: ' + dotsList(dots) : 'Cajetín vacío') + '</p>' +
      '<p id="game-match" class="muted small">' + (match ? 'Coincide con ' + itemName(match) : 'Combinación libre') + '</p>' +
      '<div class="lesson-actions">' +
      '<button class="btn btn-primary" type="button" data-act="game-check">Comprobar</button>' +
      '<button class="btn btn-ghost" type="button" data-act="game-clear">Borrar</button>' +
      '<button class="btn btn-soft" type="button" data-act="game-speak">' + icon('ear') + ' Escuchar la pista</button>' +
      '</div>' +
      fb +
      (s.writeChecked ? '<div class="lesson-actions"><span class="spacer"></span><button id="next-btn" class="btn btn-primary" type="button" data-act="game-next">Siguiente</button></div>' : '') +
      '<details class="perkins-details">' +
      '<summary>Teclado Perkins</summary>' +
      perkinsHTML() +
      '<p class="perkins-caption">S D F son los puntos 1, 2 y 3; J K L son 4, 5 y 6. Espacio comprueba y Retroceso borra.</p>' +
      '</details>' +
      '</div>';
  }

  function faltaOptionHTML(n, s, round) {
    let cls = 'option';
    if (s.answered) {
      if (n === round.missing) cls += ' correct';
      else if (n === s.selected) cls += ' wrong';
    }
    return '<button class="' + cls + '" type="button" data-act="game-answer" data-n="' + n + '"' +
      (s.answered ? ' disabled' : '') +
      ' aria-label="Punto ' + n + '">' + n + '</button>';
  }

  function gameSummaryHTML() {
    const s = gameSession;
    const game = GAMES.find(function (g) { return g.id === s.kind; });
    const stars = starsFor(s.correct, s.answers);
    return '<div class="view lesson-wrap">' +
      '<div class="lesson-top"><a class="back" href="#/practica">' + backIcon() + ' Juegos</a></div>' +
      '<div class="lesson-card result">' +
      '<div class="result-mark" aria-hidden="true">✓</div>' +
      '<h2 id="step-heading" tabindex="-1">' + esc(game ? game.title : 'Juego') + ' terminado</h2>' +
      '<div class="big-stars" aria-label="' + stars + ' de 3 estrellas">' +
      [1, 2, 3].map(function (i) { return '<span class="' + (i <= stars ? '' : 'off') + '">★</span>'; }).join('') +
      '</div>' +
      '<p>' + s.correct + ' de ' + s.answers + ' respuestas correctas.</p>' +
      '<div class="lesson-actions" style="justify-content:center">' +
      '<button class="btn btn-primary" type="button" data-act="game-restart">Otra ronda</button>' +
      '<a class="btn btn-soft" href="#/practica">Volver a juegos</a>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  function bindGame() {
    $$('[data-act]', main).forEach(function (el) {
      el.addEventListener('click', function () {
        const act = el.dataset.act;
        if (act === 'game-answer') answerFalta(Number(el.dataset.n));
        else if (act === 'game-next') advanceGame();
        else if (act === 'game-restart') restartGame();
        else if (act === 'game-play') playMemorySequence();
        else if (act === 'game-check') checkDictado();
        else if (act === 'game-clear') clearDictado();
        else if (act === 'game-repeat') speakGamePrompt(true);
        else if (act === 'game-speak') speakDictadoPrompt();
        else if (act === 'perkins') gameDot(Number(el.dataset.dot));
        else if (act === 'perkins-space') checkDictado();
        else if (act === 'perkins-back') clearDictado();
      });
    });
    $$('#game-cell button.dot', main).forEach(function (btn) {
      btn.addEventListener('click', function () {
        gameDot(Number(btn.dataset.dot));
      });
    });
  }

  function gameDot(n) {
    if (!gameSession) return;
    if (gameSession.kind === 'cajetin') answerCajetinGame(n);
    else if (gameSession.kind === 'memoria') memoryInput(n);
    else if (gameSession.kind === 'dictado') toggleDictadoDot(n);
  }

  function answerFalta(n) {
    const s = gameSession;
    if (!s || s.kind !== 'falta' || s.answered) return;
    const round = s.rounds[s.index];
    const correct = n === round.missing;
    s.answered = true;
    s.selected = n;
    s.answers++;
    if (correct) s.correct++;
    recordAnswer(correct);
    if (correct) {
      playCorrect();
      vibrate(20);
      Speech.speak('Correcto. Faltaba el punto ' + round.missing + '.');
    } else {
      playWrong();
      vibrate([20, 40, 20]);
      Speech.speak('No. Faltaba el punto ' + round.missing + '. La celda completa tiene ' + dotsSpeech(round.dots) + '.');
    }
    render({ focus: false, scroll: false });
    focusNext();
  }

  function answerCajetinGame(n) {
    const s = gameSession;
    if (!s || s.kind !== 'cajetin' || s.answered) return;
    const round = s.rounds[s.index];
    const correct = n === round.target;
    s.answered = true;
    s.selected = n;
    s.answers++;
    if (correct) s.correct++;
    recordAnswer(correct);
    if (correct) {
      playCorrect();
      vibrate(20);
      Speech.speak('Correcto. Ese es el punto ' + round.target + '.');
    } else {
      playWrong();
      vibrate([20, 40, 20]);
      Speech.speak('No. Has tocado el punto ' + n + '. El punto ' + round.target + ' está en ' + DOT_NAMES[round.target].replace(/^Punto \d, /, '') + '.');
    }
    render({ focus: false, scroll: false });
    focusNext();
  }

  async function playMemorySequence() {
    const s = gameSession;
    if (!s || s.kind !== 'memoria' || s.phase === 'playing') return;
    s.phase = 'playing';
    s.input = [];
    s.wrong = false;
    render({ focus: false, scroll: false });
    const round = s.rounds[s.index];
    for (let i = 0; i < round.seq.length; i++) {
      if (gameSession !== s || s.index >= s.rounds.length) return;
      const n = round.seq[i];
      const btn = $('#game-cell button.dot[data-dot="' + n + '"]');
      if (btn) btn.classList.add('on');
      playDot(n);
      await sleep(520);
      if (btn) btn.classList.remove('on');
      await sleep(150);
    }
    if (gameSession !== s) return;
    s.phase = 'input';
    render({ focus: false, scroll: false });
    announce('Ahora repite la secuencia de ' + round.seq.length + ' puntos.');
  }

  function memoryInput(n) {
    const s = gameSession;
    if (!s || s.kind !== 'memoria' || s.phase !== 'input') return;
    const round = s.rounds[s.index];
    const expected = round.seq[s.input.length];
    if (n !== expected) {
      s.phase = 'done';
      s.wrong = true;
      s.answers++;
      recordAnswer(false);
      playWrong();
      vibrate([20, 40, 20]);
      Speech.speak('No era ese punto. La secuencia era ' + round.seq.join(', ') + '.');
      render({ focus: false, scroll: false });
      focusNext();
      return;
    }
    s.input.push(n);
    playDot(n);
    if (s.input.length === round.seq.length) {
      s.phase = 'done';
      s.wrong = false;
      s.answers++;
      s.correct++;
      recordAnswer(true);
      playCorrect();
      vibrate(20);
      Speech.speak('Correcto. Has repetido la secuencia.');
      render({ focus: false, scroll: false });
      focusNext();
    } else {
      render({ focus: false, scroll: false });
    }
  }

  function toggleDictadoDot(n) {
    const s = gameSession;
    if (!s || s.kind !== 'dictado') return;
    if (s.writeChecked) {
      s.writeChecked = false;
      s.writeCorrect = false;
      s.answered = false;
    }
    if (s.writeDots.has(n)) s.writeDots.delete(n);
    else s.writeDots.add(n);
    playDot(n);
    updateGameCell();
  }

  function clearDictado() {
    const s = gameSession;
    if (!s || s.kind !== 'dictado') return;
    s.writeDots = new Set();
    s.writeChecked = false;
    s.writeCorrect = false;
    s.answered = false;
    updateGameCell();
    const btn = $('[data-act="game-check"]');
    if (btn) btn.focus();
  }

  function checkDictado() {
    const s = gameSession;
    if (!s || s.kind !== 'dictado' || s.writeChecked) return;
    const q = s.questions[s.index];
    const correct = patternKey(Array.from(s.writeDots)) === patternKey(q.target.dots);
    s.writeChecked = true;
    s.writeCorrect = correct;
    s.answered = true;
    s.answers++;
    if (correct) s.correct++;
    recordAnswer(correct);
    if (correct) {
      playCorrect();
      vibrate(20);
      Speech.speak('Correcto. Has formado ' + itemName(q.target) + '.');
    } else {
      playWrong();
      vibrate([20, 40, 20]);
      Speech.speak('No. La celda correcta es ' + dotsSpeech(q.target.dots) + '.');
    }
    render({ focus: false, scroll: false });
    focusNext();
  }

  function updateGameCell() {
    const s = gameSession;
    if (!s || s.kind !== 'dictado') return;
    const cell = $('#game-cell');
    if (cell) {
      $$('button.dot', cell).forEach(function (btn) {
        const n = Number(btn.dataset.dot);
        const on = s.writeDots.has(n);
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', String(on));
      });
    }
    const dots = Array.from(s.writeDots);
    const readout = $('#game-dots');
    if (readout) readout.textContent = dots.length ? 'Puntos: ' + dotsList(dots) : 'Cajetín vacío';
    const match = $('#game-match');
    if (match) {
      const item = patternItem(dots);
      match.textContent = item ? 'Coincide con ' + itemName(item) : 'Combinación libre';
    }
  }

  function advanceGame() {
    const s = gameSession;
    if (!s) return;
    const items = gameItems(s);
    if (s.index + 1 < items.length) {
      s.index++;
      resetGameRound(s);
    } else {
      s.index = items.length;
    }
    render({ focus: false, scroll: false });
    focusStepStart();
  }

  function resetGameRound(s) {
    if (s.kind === 'falta' || s.kind === 'cajetin') {
      s.selected = null;
      s.answered = false;
    } else if (s.kind === 'memoria') {
      s.input = [];
      s.phase = 'idle';
      s.wrong = false;
    } else if (s.kind === 'dictado') {
      s.writeDots = new Set();
      s.writeChecked = false;
      s.writeCorrect = false;
      s.answered = false;
    }
  }

  function restartGame() {
    if (!gameSession) return;
    startGame(gameSession.kind);
    render({ focus: false, scroll: false });
    focusStepStart();
  }

  function speakGamePrompt(force) {
    const s = gameSession;
    if (!s) return;
    if (s.kind === 'falta') {
      const round = s.rounds[s.index];
      Speech.speak('La celda completa tiene ' + dotsSpeech(round.dots) + '. ¿Qué punto falta?', { force: force });
    } else if (s.kind === 'cajetin') {
      Speech.speak('Toca el punto ' + s.rounds[s.index].target + '.', { force: force });
    } else if (s.kind === 'dictado') {
      const q = s.questions[s.index];
      Speech.speak('Escribe ' + itemName(q.target) + '.', { force: force });
    } else if (s.kind === 'memoria') {
      Speech.speak('Pulsa reproducir secuencia para escuchar y ver el orden.', { force: force });
    }
  }

  function speakDictadoPrompt() {
    const s = gameSession;
    if (!s || s.kind !== 'dictado') return;
    const q = s.questions[s.index];
    Speech.speak('Escribe ' + itemName(q.target) + '. Pista: ' + dotsSpeech(q.target.dots) + '.');
  }

  /* ------------------------------------------------------------------ *
   * Cajetín libre
   * ------------------------------------------------------------------ */

  const cajetinState = { dots: new Set(), text: '' };

  function dotMapHTML() {
    return '<div class="dot-map" role="img" aria-label="Signo generador: punto 1 arriba izquierda, 4 arriba derecha, 2 centro izquierda, 5 centro derecha, 3 abajo izquierda y 6 abajo derecha">' +
      [1, 4, 2, 5, 3, 6].map(function (n) { return '<span>' + n + '</span>'; }).join('') +
      '</div>';
  }

  function translationHTML(text) {
    const clean = String(text || '').slice(0, 160);
    return wordHTML(clean, {
      labels: state.settings.labels,
      ariaLabel: 'Traducción en braille de: ' + clean
    }) +
      '<p class="translation-plain">' + esc(clean) + '</p>';
  }

  function viewCajetin() {
    const dots = Array.from(cajetinState.dots);
    const item = patternItem(dots);
    return '<div class="view">' +
      '<p class="eyebrow">Herramienta</p>' +
      '<h1>El cajetín</h1>' +
      '<p class="lede">Un cajetín es el espacio de seis puntos donde cabe un signo braille. Toca los puntos para combinarlos, escucha su nombre y comprueba a qué letra o signo corresponden. También puedes escribir un texto y verlo en braille.</p>' +
      '<div class="cajetin-grid">' +
      '<section class="cajetin-panel" aria-labelledby="cajetin-title">' +
      '<h2 id="cajetin-title">Explora los seis puntos</h2>' +
      '<div class="cell-stage">' +
      '<div id="cajetin-cell">' +
      cellHTML(dots, { interactive: true, ariaLabel: 'Cajetín libre. ' + dotsSpeech(dots) }) +
      '</div>' +
      '<div class="cajetin-readout" aria-live="polite">' +
      '<span class="glyph" id="cajetin-glyph">' + (item ? esc(item.kind === 'letter' ? item.label : (item.short || item.label)) : '·') + '</span>' +
      '<span class="dots-text" id="cajetin-dots">' + (dots.length ? 'Puntos: ' + dotsList(dots) : 'Cajetín vacío') + '</span>' +
      '</div>' +
      '<p id="cajetin-match" class="muted small">' + (item ? 'Coincide con ' + itemName(item) : 'Combinación libre') + '</p>' +
      '</div>' +
      '<div class="cajetin-actions">' +
      '<button class="btn btn-soft" type="button" data-act="cajetin-random">' + icon('refresh') + ' Aleatorio</button>' +
      '<button class="btn btn-ghost" type="button" data-act="cajetin-clear">Borrar</button>' +
      '<button class="btn btn-soft" type="button" data-act="cajetin-speak">' + icon('ear') + ' Escuchar</button>' +
      '</div>' +
      '<div class="cajetin-mirror" aria-label="Vista normal y vista en espejo">' +
      '<div><p class="small muted">Vista normal</p>' + cellHTML(dots, { ariaLabel: 'Vista normal: ' + dotsSpeech(dots) }) + '</div>' +
      '<div><p class="small muted">En espejo</p><div id="cajetin-mirror">' +
      cellHTML(mirrorDots(dots), { ariaLabel: 'Vista en espejo: ' + dotsSpeech(mirrorDots(dots)) }) +
      '</div></div>' +
      '</div>' +
      '<p class="mirror-note"><span aria-hidden="true">↔</span><span>En una pauta o regleta negativa se escribe de derecha a izquierda y los puntos quedan en espejo, porque el papel se lee por la otra cara. Esta vista te ayuda a comparar.</span></p>' +
      '</section>' +
      '<section class="cajetin-panel translator" aria-labelledby="translator-title">' +
      '<h2 id="translator-title">Traductor rápido</h2>' +
      '<label for="translate-input">Texto en tinta</label>' +
      '<textarea id="translate-input" rows="3" maxlength="160" placeholder="Escribe aquí un nombre, una palabra o una frase corta">' + esc(cajetinState.text) + '</textarea>' +
      '<div class="cajetin-actions">' +
      '<button class="btn btn-primary" type="button" data-act="cajetin-translate">Traducir a braille</button>' +
      '<button class="btn btn-ghost" type="button" data-act="cajetin-clear-text">Limpiar</button>' +
      '</div>' +
      '<div class="translation" id="translation" aria-live="polite">' +
      (cajetinState.text ? translationHTML(cajetinState.text) : '<p class="muted small">La traducción aparecerá aquí. Se admiten letras, cifras y los signos básicos de puntuación.</p>') +
      '</div>' +
      '<p class="muted small">La app dibuja la celda, pero no crea relieve. Para leer con los dedos necesitas una línea braille, una impresora braille o una pauta con punzón.</p>' +
      '</section>' +
      '</div>' +
      '<section class="phase" aria-labelledby="generador-title">' +
      '<div class="phase-head"><h2 id="generador-title">El signo generador</h2>' +
      '<p>Los seis puntos se numeran de arriba abajo y de izquierda a derecha. Memorizar esta posición es el primer paso del método.</p></div>' +
      '<div class="card generator-card">' +
      dotMapHTML() +
      '<div>' +
      '<h3>Una posición, un número</h3>' +
      '<p>La columna izquierda es 1, 2 y 3. La columna derecha es 4, 5 y 6. Cada letra es una combinación distinta; por eso es tan importante saber qué punto estás tocando.</p>' +
      '<p class="muted small">Con el teclado Perkins: S D F forman los puntos 1, 2 y 3; J K L forman los puntos 4, 5 y 6. Espacio comprueba y Retroceso borra.</p>' +
      '</div>' +
      '</div>' +
      '</section>' +
      '<footer class="foot">' +
      '<p><strong>Braille paso a paso</strong> · Herramienta educativa independiente inspirada en la guía <em>Ponte a Punto</em> (ONCE, 2023, CC BY-NC-ND). No es una publicación oficial de la ONCE.</p>' +
      '</footer>' +
      '</div>';
  }

  function bindCajetin() {
    $$('#cajetin-cell button.dot', main).forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleCajetinDot(Number(btn.dataset.dot));
      });
    });
    $$('[data-act]', main).forEach(function (el) {
      el.addEventListener('click', function () {
        const act = el.dataset.act;
        if (act === 'cajetin-random') randomCajetin();
        else if (act === 'cajetin-clear') clearCajetin();
        else if (act === 'cajetin-speak') speakCajetin();
        else if (act === 'cajetin-translate') translateCajetin();
        else if (act === 'cajetin-clear-text') clearCajetinText();
      });
    });
  }

  function toggleCajetinDot(n) {
    if (cajetinState.dots.has(n)) cajetinState.dots.delete(n);
    else cajetinState.dots.add(n);
    playDot(n);
    updateCajetin();
  }

  function updateCajetin() {
    const dots = Array.from(cajetinState.dots);
    const item = patternItem(dots);
    const cell = $('#cajetin-cell');
    if (cell) {
      $$('button.dot', cell).forEach(function (btn) {
        const n = Number(btn.dataset.dot);
        const on = cajetinState.dots.has(n);
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', String(on));
      });
    }
    const readout = $('#cajetin-dots');
    if (readout) readout.textContent = dots.length ? 'Puntos: ' + dotsList(dots) : 'Cajetín vacío';
    const glyph = $('#cajetin-glyph');
    if (glyph) glyph.textContent = item ? (item.kind === 'letter' ? item.label : (item.short || item.label)) : '·';
    const match = $('#cajetin-match');
    if (match) match.textContent = item ? 'Coincide con ' + itemName(item) : 'Combinación libre';
    const mirror = $('#cajetin-mirror');
    if (mirror) {
      mirror.innerHTML = cellHTML(mirrorDots(dots), { ariaLabel: 'Vista en espejo: ' + dotsSpeech(mirrorDots(dots)) });
    }
  }

  function randomCajetin() {
    const count = 1 + Math.floor(Math.random() * 6);
    cajetinState.dots = new Set(shuffle([1, 2, 3, 4, 5, 6]).slice(0, count));
    updateCajetin();
    announce('Combinación aleatoria: ' + dotsSpeech(Array.from(cajetinState.dots)) + '.');
  }

  function clearCajetin() {
    cajetinState.dots = new Set();
    updateCajetin();
    announce('Cajetín vacío.');
  }

  function speakCajetin() {
    const dots = Array.from(cajetinState.dots);
    const item = patternItem(dots);
    Speech.speak(dotsSpeech(dots) + (item ? '. Coincide con ' + itemName(item) : '. Combinación libre') + '.');
  }

  function translateCajetin() {
    const input = $('#translate-input');
    cajetinState.text = input ? input.value : '';
    const box = $('#translation');
    if (box) {
      box.innerHTML = cajetinState.text
        ? translationHTML(cajetinState.text)
        : '<p class="muted small">Escribe un texto para verlo en braille.</p>';
    }
    if (!cajetinState.text) {
      announce('No hay texto que traducir.');
      return;
    }
    announce('Texto traducido a braille.');
  }

  function clearCajetinText() {
    cajetinState.text = '';
    const input = $('#translate-input');
    if (input) input.value = '';
    const box = $('#translation');
    if (box) box.innerHTML = '<p class="muted small">La traducción aparecerá aquí.</p>';
    if (input) input.focus();
  }

  /* ------------------------------------------------------------------ *
   * Referencia
   * ------------------------------------------------------------------ */

  const REF_TABS = [
    { id: 'alfabeto', label: 'Alfabeto' },
    { id: 'numeros', label: 'Números' },
    { id: 'signos', label: 'Signos' },
    { id: 'metodo', label: 'Método' },
    { id: 'glosario', label: 'Glosario' }
  ];

  function refTabsHTML(active) {
    return '<div class="ref-tabs" role="tablist" aria-label="Secciones de la guía">' +
      REF_TABS.map(function (t) {
        return '<button type="button" role="tab" data-tab="' + t.id + '" aria-selected="' + (t.id === active) + '">' + esc(t.label) + '</button>';
      }).join('') +
      '</div>';
  }

  function viewReference(tab) {
    const active = REF_TABS.some(function (t) { return t.id === tab; }) ? tab : 'alfabeto';
    return '<div class="view">' +
      '<p class="eyebrow">Guía</p>' +
      '<div class="ruta-head">' +
      '<div><h1>Referencia</h1><p class="lede">El alfabeto completo, las cifras, los signos y el método explicado con calma. Puedes imprimir esta sección para tenerla a mano.</p></div>' +
      '<button class="btn btn-soft btn-sm" type="button" data-act="print">' + icon('print') + ' Imprimir</button>' +
      '</div>' +
      refTabsHTML(active) +
      referenceContent(active) +
      '<footer class="foot">' +
      '<p><strong>Braille paso a paso</strong> · Signografía basada en el alfabeto braille español (Comisión Braille Española / ONCE). Método inspirado en <em>Ponte a Punto. Guía didáctica del braille para personas adultas</em> (ONCE, 2023, CC BY-NC-ND). Esta app no es una publicación oficial de la ONCE.</p>' +
      '</footer>' +
      '</div>';
  }

  function referenceContent(tab) {
    if (tab === 'alfabeto') return referenceAlphabet();
    if (tab === 'numeros') return referenceNumbers();
    if (tab === 'signos') return referenceSigns();
    if (tab === 'metodo') return referenceMethod();
    return referenceGlossary();
  }

  function referenceAlphabet() {
    const cards = Object.keys(DATA.letters).map(function (ch) {
      const letter = DATA.letters[ch];
      const lesson = DATA.lessons.find(function (l) { return l.kind === 'letter' && l.ch === ch; });
      const inner = cellHTML(letter.dots, { ariaLabel: 'Letra ' + ch + ', ' + dotsSpeech(letter.dots) }) +
        '<span class="alpha-glyph">' + esc(ch) + '</span>' +
        '<span class="alpha-dots">' + dotsList(letter.dots) + '</span>';
      if (!lesson) return '<div class="alpha-card">' + inner + '</div>';
      return '<a class="alpha-card" href="#/leccion/' + lesson.id + '" aria-label="Letra ' + esc(ch) + ', ' + dotsSpeech(letter.dots) + '. Ir a la lección">' + inner + '</a>';
    }).join('');
    return '<section class="ref-section" aria-labelledby="alfabeto-title">' +
      '<h2 id="alfabeto-title">Alfabeto braille español</h2>' +
      '<p class="lede">Cada letra es una combinación de puntos del cajetín. Toca una tarjeta para ir a su lección.</p>' +
      '<div class="alphabet-grid">' + cards + '</div>' +
      '<h3>Las cuatro series</h3>' +
      '<div class="series-note">' +
      DATA.series.map(function (s) {
        return '<div class="series-item"><strong>' + esc(s.title) + '</strong><span>' + esc(s.letters) + ' · ' + esc(s.dots) + '</span></div>';
      }).join('') +
      '</div>' +
      '<div class="note-setting"><h3>Una ayuda para memorizar</h3><p>Las letras de la primera serie usan los puntos 1, 2, 4 y 5. La segunda añade el punto 3; la tercera añade el punto 6. Las tildes y la diéresis tienen combinaciones propias.</p></div>' +
      '</section>';
  }

  function referenceNumbers() {
    return '<section class="ref-section" aria-labelledby="numeros-title">' +
      '<h2 id="numeros-title">Números y cifras</h2>' +
      '<p class="lede">El signo de número se escribe una sola vez antes del grupo de cifras. Después, las letras de la a a la j representan del 1 al 0.</p>' +
      '<div class="series-note">' +
      '<div class="series-item"><strong>Signo de número</strong><span>Puntos 3, 4, 5 y 6.</span></div>' +
      '<div class="series-item"><strong>Una vez por grupo</strong><span>No se repite antes de cada cifra.</span></div>' +
      '<div class="series-item"><strong>Letras y cifras</strong><span>a = 1, b = 2, c = 3… j = 0.</span></div>' +
      '</div>' +
      '<div class="number-grid">' +
      DATA.numbers.map(function (n) {
        return '<div class="number-card">' + cellHTML(n.dots, { ariaLabel: 'Cifra ' + n.n + ', ' + dotsSpeech(n.dots) }) +
          '<span class="n">' + esc(n.n) + '</span>' +
          '<span class="small muted">como la ' + esc(n.letter) + '</span></div>';
      }).join('') +
      '</div>' +
      '<h3>Ejemplo</h3>' +
      '<p>Para escribir 2026 se coloca el signo de número y, a continuación, las celdas de 2, 0, 2 y 6.</p>' +
      '<div class="cell-stage">' + wordHTML('2026') + '</div>' +
      '</section>';
  }

  function referenceSigns() {
    const rows = Object.keys(DATA.signs).map(function (id) {
      const sign = DATA.signs[id];
      return '<tr>' +
        '<td><strong>' + esc(sign.label) + '</strong><br><span class="muted small">' + esc(sign.sample || '') + '</span></td>' +
        '<td>' + cellHTML(sign.dots, { ariaLabel: sign.label + ', ' + dotsSpeech(sign.dots) }) + '</td>' +
        '<td>' + dotsList(sign.dots) + '</td>' +
        '<td class="small">' + esc(sign.hint) + '</td>' +
        '</tr>';
    }).join('');
    return '<section class="ref-section" aria-labelledby="signos-title">' +
      '<h2 id="signos-title">Signos y puntuación</h2>' +
      '<p class="lede">Los signos de mayúscula y número se escriben delante. La puntuación ocupa una celda propia.</p>' +
      '<div class="table-wrap"><table class="data-table">' +
      '<caption class="sr-only">Signos braille básicos, puntos y uso</caption>' +
      '<thead><tr><th scope="col">Signo</th><th scope="col">Celda</th><th scope="col">Puntos</th><th scope="col">Cuándo se usa</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>' +
      '<h3>Mayúsculas, cifras y signos juntos</h3>' +
      '<p>Observa cómo se combinan el signo de mayúscula, las letras y el signo de número en una frase corta.</p>' +
      '<div class="cell-stage">' + wordHTML('Ana 2026') + '</div>' +
      '</section>';
  }

  function methodStep(num, title, text) {
    return '<div class="method-step"><span class="m-num">' + num + '</span><div><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></div></div>';
  }

  function referenceMethod() {
    return '<section class="ref-section" aria-labelledby="metodo-title">' +
      '<h2 id="metodo-title">El método en tres fases</h2>' +
      '<p class="lede">La guía propone un recorrido gradual, con sesiones cortas y mucha práctica significativa. La app sigue ese mismo orden.</p>' +
      '<div class="method-steps">' +
      methodStep('I', 'Prerrequisitos', 'Antes de aprender las letras se trabaja la postura, la exploración sistemática, la discriminación táctil y la coordinación de las manos y los dedos. Los juegos de esta app ayudan a situar los seis puntos.') +
      methodStep('II', 'Adquisición', 'Se aprenden las letras y los signos leyendo y escribiendo a la vez. Cada lección incluye reconocer la celda, leer una palabra y escribirla. El orden va de las vocales a las consonantes y después a las tildes y los signos.') +
      methodStep('III', 'Afianzamiento', 'El objetivo es usar el braille en la vida diaria: palabras, frases, etiquetas, listas y textos cortos. La práctica inteligente mezcla lo aprendido y refuerza lo que más cuesta.') +
      '</div>' +
      '<h2>Quién fue Luis Braille</h2>' +
      '<p>Luis Braille nació en Francia en 1809. A los tres años perdió la vista en un accidente. En la escuela para personas ciegas conoció un sistema de puntos en relieve y, con quince años, lo mejoró hasta crear el código que hoy lleva su nombre. El braille permite leer con los dedos, escribir cartas, tomar notas y acceder a la cultura.</p>' +
      '<h2>Postura, manos y tacto</h2>' +
      '<div class="tip-grid">' +
      DATA.tips.map(function (tip) {
        return '<article class="tip-card"><h3>' + esc(tip.t) + '</h3><p>' + esc(tip.d) + '</p></article>';
      }).join('') +
      '</div>' +
      '<h2>Leer y escribir</h2>' +
      '<p>La lectura se hace con las yemas de los dedos, sin presionar. En la lectura bimanual, la mano derecha avanza por la línea y la izquierda sirve de referencia y se prepara para la línea siguiente. Para escribir se puede usar una pauta con punzón, una máquina Perkins o una línea braille conectada a un dispositivo.</p>' +
      '<div class="note-setting"><h3>La app no crea relieve</h3><p>Las celdas de la pantalla son una representación visual y sonora. Para leer con los dedos necesitas una línea braille, una impresora braille o material en relieve. La app puede ayudarte a memorizar la posición de los puntos y a practicar la correspondencia entre letras y celdas.</p></div>' +
      '</section>';
  }

  function referenceGlossary() {
    return '<section class="ref-section" aria-labelledby="glosario-title">' +
      '<h2 id="glosario-title">Glosario</h2>' +
      '<p class="lede">Términos que aparecen en la guía y en la vida diaria del braille.</p>' +
      '<div class="glossary">' +
      DATA.glossary.map(function (item) {
        return '<details><summary>' + esc(item.t) + '</summary><p>' + esc(item.d) + '</p></details>';
      }).join('') +
      '</div>' +
      '</section>';
  }

  function bindReference() {
    $$('[data-tab]', main).forEach(function (btn) {
      btn.addEventListener('click', function () {
        location.hash = '#/referencia/' + btn.dataset.tab;
      });
    });
    $$('[data-act]', main).forEach(function (el) {
      el.addEventListener('click', function () {
        if (el.dataset.act === 'print') printPage();
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * Textos
   * ------------------------------------------------------------------ */

  function viewTexts() {
    const cards = DATA.texts.map(function (t) {
      const excerpt = t.body.length > 150 ? t.body.slice(0, 150).replace(/\s+\S*$/, '') + '…' : t.body;
      return '<a class="text-list-card" href="#/textos/' + t.id + '">' +
        '<span class="pill ' + (t.level === 1 ? 'green' : 'ochre') + '">Nivel ' + t.level + '</span>' +
        '<h2>' + esc(t.title) + '</h2>' +
        '<p>' + esc(excerpt) + '</p>' +
        '<span class="text-more">Leer el texto →</span>' +
        '</a>';
    }).join('');
    return '<div class="view">' +
      '<p class="eyebrow">Afianzamiento</p>' +
      '<h1>Textos para leer</h1>' +
      '<p class="lede">Cuatro lecturas cortas con su versión en braille y en tinta. Puedes escucharlas o imprimirlas. No hace falta terminarlas de una vez: vuelve cuando quieras.</p>' +
      '<div class="text-list">' + cards + '</div>' +
      '<footer class="foot">' +
      '<p>Estos textos son una adaptación libre para practicar. La app no genera relieve: usa una línea braille o una impresora braille si quieres leerlos con los dedos.</p>' +
      '</footer>' +
      '</div>';
  }

  function viewText(id) {
    const t = DATA.texts.find(function (x) { return x.id === id; });
    if (!t) return notFound('Ese texto no existe. Vuelve a la lista de textos.');
    return '<div class="view lesson-wrap">' +
      '<div class="lesson-top">' +
      '<a class="back" href="#/textos">' + backIcon() + ' Textos</a>' +
      '<span class="lesson-pos">Nivel ' + t.level + '</span>' +
      '</div>' +
      '<p class="eyebrow">Texto en braille</p>' +
      '<h1 class="lesson-title">' + esc(t.title) + '</h1>' +
      '<p class="lesson-sub">Lee la versión en braille y compárala con la versión en tinta. También puedes escucharla.</p>' +
      '<div class="lesson-actions">' +
      '<button class="btn btn-soft" type="button" data-act="speak-text">' + icon('ear') + ' Escuchar</button>' +
      '<button class="btn btn-ghost" type="button" data-act="print">' + icon('print') + ' Imprimir</button>' +
      '</div>' +
      '<article class="text-card" style="margin-top:16px">' +
      '<div class="braille-text">' + wordHTML(t.body, { labels: state.settings.labels, ariaLabel: 'Texto en braille: ' + t.title }) + '</div>' +
      '<div class="plain-text"><h2>En tinta</h2><p>' + esc(t.body) + '</p></div>' +
      '</article>' +
      '<p class="muted small" style="margin-top:16px">La separación entre líneas y el tamaño de los puntos son importantes para la lectura táctil. En papel, el braille suele imprimirse a una cara y con buen interlineado.</p>' +
      '</div>';
  }

  function bindTexts() {
    $$('[data-act]', main).forEach(function (el) {
      el.addEventListener('click', function () {
        const act = el.dataset.act;
        if (act === 'print') printPage();
        else if (act === 'speak-text') {
          const route = parseRoute();
          const t = DATA.texts.find(function (x) { return x.id === route.param; });
          if (t) Speech.speak(t.title + '. ' + t.body);
        }
      });
    });
  }

  function printPage() {
    try { window.print(); } catch (err) { announce('No se ha podido abrir la impresión.'); }
  }

  /* ------------------------------------------------------------------ *
   * Ajustes
   * ------------------------------------------------------------------ */

  const settingsModal = $('#settings-modal');
  let lastFocus = null;

  function rateText(value) {
    const n = Number(value);
    if (n <= 0.8) return 'Lenta';
    if (n >= 1.2) return 'Rápida';
    return 'Normal';
  }

  function applySettings() {
    const s = state.settings;
    document.body.classList.toggle('size-lg', s.size === 'lg');
    document.body.classList.toggle('size-xl', s.size === 'xl');
    document.body.classList.toggle('hc', !!s.contrast);
    document.body.classList.toggle('hide-labels', !s.labels);
    document.body.classList.toggle('no-motion', !!s.motion);
    const voiceBtn = $('#voice-toggle');
    if (voiceBtn) {
      voiceBtn.setAttribute('aria-pressed', String(!!s.voice));
      voiceBtn.setAttribute('aria-label', s.voice ? 'Voz de la app activada' : 'Voz de la app desactivada');
    }
  }

  function syncSettingsForm() {
    const s = state.settings;
    const setChecked = function (id, value) {
      const el = $('#' + id);
      if (el) el.checked = !!value;
    };
    setChecked('set-voice', s.voice);
    setChecked('set-labels', s.labels);
    setChecked('set-contrast', s.contrast);
    setChecked('set-sound', s.sound);
    setChecked('set-haptics', s.haptics);
    setChecked('set-motion', s.motion);
    const rate = $('#set-rate');
    if (rate) rate.value = String(s.rate);
    const rateLabel = $('#rate-label');
    if (rateLabel) rateLabel.textContent = rateText(s.rate);
    const size = $('#set-size');
    if (size) size.value = s.size;
  }

  function openSettings() {
    if (!settingsModal) return;
    lastFocus = document.activeElement;
    syncSettingsForm();
    settingsModal.hidden = false;
    document.body.classList.add('modal-open');
    const close = $('button[data-close-settings]', settingsModal);
    if (close) close.focus();
  }

  function closeSettings() {
    if (!settingsModal || settingsModal.hidden) return;
    settingsModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  function bindSettings() {
    const settingsBtn = $('#settings-btn');
    if (settingsBtn) settingsBtn.addEventListener('click', openSettings);
    $$('[data-close-settings]').forEach(function (el) {
      el.addEventListener('click', closeSettings);
    });
    if (!settingsModal) return;

    const voice = $('#set-voice');
    if (voice) {
      voice.addEventListener('change', function () {
        state.settings.voice = voice.checked;
        saveState();
        applySettings();
        if (voice.checked) Speech.speak('Voz de la app activada.', { force: true });
      });
    }

    const rate = $('#set-rate');
    if (rate) {
      rate.addEventListener('input', function () {
        const label = $('#rate-label');
        if (label) label.textContent = rateText(rate.value);
      });
      rate.addEventListener('change', function () {
        state.settings.rate = Number(rate.value) || 1;
        saveState();
      });
    }

    const test = $('#test-voice');
    if (test) {
      test.addEventListener('click', function () {
        Speech.speak('Hola. Así suena la voz de Braille paso a paso.', { force: true });
      });
    }

    const labels = $('#set-labels');
    if (labels) {
      labels.addEventListener('change', function () {
        state.settings.labels = labels.checked;
        saveState();
        applySettings();
        render({ focus: false, scroll: false });
      });
    }

    const size = $('#set-size');
    if (size) {
      size.addEventListener('change', function () {
        state.settings.size = size.value;
        saveState();
        applySettings();
      });
    }

    const contrast = $('#set-contrast');
    if (contrast) {
      contrast.addEventListener('change', function () {
        state.settings.contrast = contrast.checked;
        saveState();
        applySettings();
      });
    }

    const sound = $('#set-sound');
    if (sound) {
      sound.addEventListener('change', function () {
        state.settings.sound = sound.checked;
        saveState();
        if (sound.checked) playCorrect();
      });
    }

    const haptics = $('#set-haptics');
    if (haptics) {
      haptics.addEventListener('change', function () {
        state.settings.haptics = haptics.checked;
        saveState();
        if (haptics.checked) vibrate(20);
      });
    }

    const motion = $('#set-motion');
    if (motion) {
      motion.addEventListener('change', function () {
        state.settings.motion = motion.checked;
        saveState();
        applySettings();
      });
    }

    const reset = $('#reset-progress');
    if (reset) {
      reset.addEventListener('click', function () {
        const ok = window.confirm('¿Seguro que quieres borrar todo el progreso? Esta acción no se puede deshacer.');
        if (!ok) return;
        state = defaultState();
        saveState();
        lessonSession = null;
        practiceSession = null;
        gameSession = null;
        applySettings();
        syncSettingsForm();
        closeSettings();
        announce('Progreso borrado.');
        if (location.hash === '#/inicio' || !location.hash) render({ focus: false, scroll: false });
        else location.hash = '#/inicio';
      });
    }

    settingsModal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSettings();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusables = $$('button, [href], input, select, textarea', settingsModal).filter(function (el) {
        return !el.disabled && el.offsetParent !== null;
      });
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  function toggleVoice() {
    state.settings.voice = !state.settings.voice;
    saveState();
    applySettings();
    syncSettingsForm();
    if (state.settings.voice) Speech.speak('Voz activada.', { force: true });
    announce(state.settings.voice ? 'Voz de la app activada.' : 'Voz de la app desactivada.');
  }

  /* ------------------------------------------------------------------ *
   * Rutas y navegación
   * ------------------------------------------------------------------ */

  let lastRouteName = null;
  let lastRouteParam = null;

  function parseRoute() {
    const raw = String(location.hash || '').replace(/^#/, '');
    const parts = raw.split('/').filter(Boolean).map(function (part) {
      try { return decodeURIComponent(part); } catch (err) { return part; }
    });
    return {
      name: parts[0] || 'inicio',
      param: parts[1] || null,
      sub: parts[2] || null,
      parts: parts
    };
  }

  function notFound(message) {
    return '<div class="view not-found">' +
      '<p class="eyebrow">Ups</p>' +
      '<h1>No encontramos esa página</h1>' +
      '<p class="lede">' + esc(message || 'Puede que el enlace esté mal escrito o que la página ya no exista.') + '</p>' +
      '<a class="btn btn-primary" href="#/inicio">Volver al inicio</a>' +
      '</div>';
  }

  function render(opts) {
    const options = opts || {};
    const route = parseRoute();
    const changed = lastRouteName !== route.name || lastRouteParam !== route.param;

    if (route.name === 'leccion' && lastRouteName !== 'leccion') lessonSession = null;
    if (route.name === 'juego' && (lastRouteName !== 'juego' || lastRouteParam !== route.param)) gameSession = null;

    let html = '';
    let pageTitle = 'Braille paso a paso';

    if (route.name === 'inicio') {
      html = viewHome();
    } else if (route.name === 'ruta') {
      html = viewRuta(route.param);
      pageTitle = 'La ruta · Braille paso a paso';
    } else if (route.name === 'leccion') {
      html = viewLesson(route.param);
      pageTitle = 'Lección · Braille paso a paso';
    } else if (route.name === 'practica') {
      if (route.param === 'palabras' || route.param === 'frases') {
        startPractice(route.param === 'palabras' ? 'words' : 'phrases');
        html = location.hash === '#/practica/sesion' ? viewPracticeSession() : viewPractice();
      } else if (route.param === 'sesion') {
        html = viewPracticeSession();
      } else {
        html = viewPractice();
      }
      pageTitle = 'Práctica · Braille paso a paso';
    } else if (route.name === 'juego') {
      html = viewGame(route.param);
      pageTitle = 'Juego · Braille paso a paso';
    } else if (route.name === 'cajetin') {
      html = viewCajetin();
      pageTitle = 'El cajetín · Braille paso a paso';
    } else if (route.name === 'referencia') {
      html = viewReference(route.param);
      pageTitle = 'Referencia · Braille paso a paso';
    } else if (route.name === 'textos') {
      html = route.param ? viewText(route.param) : viewTexts();
      pageTitle = 'Textos · Braille paso a paso';
    } else {
      html = notFound('La dirección no corresponde a ninguna sección de la app.');
      pageTitle = 'No encontrado · Braille paso a paso';
    }

    lastRouteName = route.name;
    lastRouteParam = route.param;

    main.innerHTML = html;
    bindView(route);
    updateNav(route.name);
    document.title = pageTitle;

    if (options.scroll !== false && changed) {
      window.scrollTo(0, 0);
    }

    if (route.name === 'ruta' && route.param) {
      const block = document.getElementById('world-' + route.param);
      if (block) block.scrollIntoView({ block: 'start', behavior: 'auto' });
    }

    if (options.focus !== false && changed) {
      const heading = $('h1, h2', main) || main;
      if (heading) {
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }
  }

  function bindView(route) {
    if (route.name === 'leccion') bindLesson();
    else if (route.name === 'practica') bindPractice();
    else if (route.name === 'juego') bindGame();
    else if (route.name === 'cajetin') bindCajetin();
    else if (route.name === 'referencia') bindReference();
    else if (route.name === 'textos') bindTexts();
  }

  function updateNav(name) {
    const map = {
      inicio: 'inicio',
      ruta: 'ruta',
      leccion: 'ruta',
      practica: 'practica',
      juego: 'practica',
      cajetin: 'cajetin',
      referencia: 'referencia',
      textos: 'referencia'
    };
    const active = map[name] || null;
    $$('.tabbar a').forEach(function (a) {
      if (active && a.dataset.nav === active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  /* ------------------------------------------------------------------ *
   * Teclado Perkins y navegación global
   * ------------------------------------------------------------------ */

  function isEditableTarget(el) {
    if (!el) return false;
    const tag = String(el.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
  }

  function handleGlobalKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === 'Escape') {
      if (settingsModal && !settingsModal.hidden) {
        e.preventDefault();
        closeSettings();
      }
      return;
    }
    if (settingsModal && !settingsModal.hidden) return;
    if (isEditableTarget(e.target)) return;
    if (e.repeat) return;

    const route = parseRoute();
    const key = String(e.key || '').toLowerCase();
    const dotMap = { s: 1, d: 2, f: 3, j: 4, k: 5, l: 6 };

    if (dotMap[key]) {
      const n = dotMap[key];
      if (route.name === 'leccion' && lessonSession && lessonSession.step === 3) {
        e.preventDefault();
        toggleWriteDot(n);
        return;
      }
      if (route.name === 'practica' && practiceSession) {
        const q = practiceSession.questions[practiceSession.index];
        if (q && q.type === 'build') {
          e.preventDefault();
          togglePracticeDot(n);
          return;
        }
      }
      if (route.name === 'juego' && gameSession) {
        if (gameSession.kind === 'dictado' || gameSession.kind === 'memoria' || gameSession.kind === 'cajetin') {
          e.preventDefault();
          gameDot(n);
          return;
        }
      }
      if (route.name === 'cajetin') {
        e.preventDefault();
        toggleCajetinDot(n);
        return;
      }
    }

    if (e.key === ' ' || e.key === 'Spacebar') {
      const tag = String(e.target.tagName || '').toLowerCase();
      if (tag === 'button' || tag === 'a') return;
      if (route.name === 'leccion' && lessonSession && lessonSession.step === 3) {
        e.preventDefault();
        if (!lessonSession.writeChecked) checkWrite();
        return;
      }
      if (route.name === 'practica' && practiceSession) {
        const q = practiceSession.questions[practiceSession.index];
        if (q && q.type === 'build') {
          e.preventDefault();
          if (!practiceSession.writeChecked) checkPracticeWrite();
          return;
        }
      }
      if (route.name === 'juego' && gameSession && gameSession.kind === 'dictado') {
        e.preventDefault();
        if (!gameSession.writeChecked) checkDictado();
        return;
      }
      if (route.name === 'cajetin') {
        e.preventDefault();
        speakCajetin();
        return;
      }
    }

    if (e.key === 'Backspace') {
      if (route.name === 'leccion' && lessonSession && lessonSession.step === 3) {
        e.preventDefault();
        clearWrite();
        return;
      }
      if (route.name === 'practica' && practiceSession) {
        const q = practiceSession.questions[practiceSession.index];
        if (q && q.type === 'build') {
          e.preventDefault();
          clearPracticeWrite();
          return;
        }
      }
      if (route.name === 'juego' && gameSession && gameSession.kind === 'dictado') {
        e.preventDefault();
        clearDictado();
        return;
      }
      if (route.name === 'cajetin') {
        e.preventDefault();
        clearCajetin();
      }
    }
  }

  /* ------------------------------------------------------------------ *
   * Arranque
   * ------------------------------------------------------------------ */

  function bindChrome() {
    const voiceBtn = $('#voice-toggle');
    if (voiceBtn) voiceBtn.addEventListener('click', toggleVoice);

    document.addEventListener('keydown', handleGlobalKey);
    window.addEventListener('hashchange', function () { render(); });
  }

  window.brailleBack = function () {
    if (settingsModal && !settingsModal.hidden) {
      closeSettings();
      return true;
    }
    if (window.history.length > 1) {
      window.history.back();
      return true;
    }
    location.hash = '#/inicio';
    return true;
  };

  function init() {
    // Las rutas son vistas dentro de la misma página: el navegador no debe
    // restaurar la posición de scroll de la vista anterior al usar Atrás.
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    applySettings();
    Speech.init();
    syncSettingsForm();
    bindChrome();
    bindSettings();
    if (!location.hash) {
      try {
        window.history.replaceState(null, '', '#/inicio');
      } catch (err) {
        location.hash = '#/inicio';
      }
    }
    render({ focus: false });
  }

  init();



})();
