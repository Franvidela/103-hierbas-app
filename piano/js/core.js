/* ============================================================
   Piano paso a paso — núcleo
   Estado, utilidades, audio de piano, componentes y navegación.
   ============================================================ */
'use strict';

const STORE_KEY = 'piano.v1';

const DEFAULT_STATE = {
  chapters: {},
  days: {},
  routine: {},
  pieces: {},
  quizBest: 0,
  quizPlays: 0,
  readBest: 0,
  readPlays: 0,
  lastView: 'home',
  bpm: 72,
  beats: 4,
  practiceTab: 'piano',
  scale: 'C',
  arpeggio: 'C',
  chord: 'C',
  position: 'C',
  octave: 4,
  range: 2,
  labels: true,
  sustain: false,
  octaveDouble: false
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return Object.assign({}, DEFAULT_STATE, { chapters: {}, days: {}, routine: {}, pieces: {} });
    const saved = JSON.parse(raw);
    return Object.assign({}, DEFAULT_STATE, saved, {
      chapters: saved.chapters || {},
      days: saved.days || {},
      routine: saved.routine || {},
      pieces: saved.pieces || {}
    });
  } catch (err) {
    return Object.assign({}, DEFAULT_STATE, { chapters: {}, days: {}, routine: {}, pieces: {} });
  }
}

function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (err) { /* modo privado */ }
}

/* ---------- fechas y progreso ---------- */

function dateKey(d) {
  const x = d || new Date();
  const m = String(x.getMonth() + 1).padStart(2, '0');
  const day = String(x.getDate()).padStart(2, '0');
  return x.getFullYear() + '-' + m + '-' + day;
}

function todayKey() { return dateKey(new Date()); }

function offsetKey(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return dateKey(d);
}

function addPractice(minutes) {
  const k = todayKey();
  state.days[k] = (state.days[k] || 0) + Math.max(1, Math.round(minutes));
  saveState();
}

function practiceDays() {
  return Object.keys(state.days).filter(function (k) { return state.days[k] > 0; }).length;
}

function totalMinutes() {
  return Object.keys(state.days).reduce(function (sum, k) { return sum + (Number(state.days[k]) || 0); }, 0);
}

function streak() {
  let n = 0;
  let i = (state.days[todayKey()] || 0) > 0 ? 0 : -1;
  while (state.days[offsetKey(i)] > 0) { n++; i--; if (n > 400) break; }
  return n;
}

function chaptersDone() {
  return CHAPTERS.filter(function (c) { return !!state.chapters[c.id]; }).length;
}

function nextChapter() {
  return CHAPTERS.find(function (c) { return !state.chapters[c.id]; }) || CHAPTERS[CHAPTERS.length - 1];
}

function weekData() {
  const initials = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = dateKey(d);
    out.push({
      key: k,
      minutes: state.days[k] || 0,
      label: initials[d.getDay()],
      today: i === 0
    });
  }
  return out;
}

function routineDoneToday() {
  return state.routine[todayKey()] || [];
}

function toggleRoutineStep(id) {
  const k = todayKey();
  const list = state.routine[k] || [];
  const i = list.indexOf(id);
  if (i >= 0) list.splice(i, 1); else list.push(id);
  state.routine[k] = list;
  saveState();
  return i < 0;
}

/* ---------- utilidades ---------- */

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function sourceCountLabel(n) {
  return n + (n === 1 ? ' fuente' : ' fuentes');
}

function scaleById(id) {
  return SCALES.find(function (s) { return s.id === id; }) || SCALES[0];
}

function chordById(id) {
  return CHORDS.find(function (c) { return c.id === id; }) || CHORDS[0];
}

function arpeggioById(id) {
  return ARPEGGIOS.find(function (a) { return a.id === id; }) || ARPEGGIOS[0];
}

function positionById(id) {
  return POSITIONS.find(function (p) { return p.id === id; }) || POSITIONS[0];
}

function exerciseById(id) {
  return EXERCISES.find(function (e) { return e.id === id; });
}

function songById(id) {
  return SONGS.find(function (s) { return s.id === id; });
}

/* ---------- iconos ---------- */

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6h5v6"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/><path d="M8 7h8M8 10.5h6"/>',
  piano: '<rect x="3" y="4" width="18" height="16" rx="2.2"/><path d="M8 4v16M12 4v16M16 4v16"/><path d="M6.1 4v6.5M10.1 4v6.5M14.1 4v6.5"/>',
  keys: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M7 6v12M11.5 6v12M16 6v12"/><path d="M5.2 6v5.5M9.4 6v5.5M13.8 6v5.5M18.2 6v5.5"/>',
  staff: '<path d="M3 6h18M3 9.5h18M3 13h18M3 16.5h18M3 20h18"/><ellipse cx="15" cy="13" rx="2.4" ry="1.8" fill="currentColor" stroke="none"/><path d="M17.4 13V6.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
  music: '<path d="M9 18V5l10-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  notes: '<path d="M9 18V6l9-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="15.5" cy="16" r="2.5"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" stroke="none"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  speaker: '<path d="M4 9.5h3.5L12 5v14L7.5 14.5H4z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  metronome: '<path d="M9 3h6l4 18H5z"/><path d="M12 17 16 8"/><circle cx="12" cy="17" r="1.3"/><path d="M7.5 15h9"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.8 9.3a2.3 2.3 0 0 1 4.5.7c0 1.6-2.3 1.7-2.3 3.3"/><circle cx="12" cy="17.2" r=".9" fill="currentColor" stroke="none"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
  scale: '<path d="M3 20h4v-5h4v-5h4V5h4"/><path d="M3 20h18"/>',
  chord: '<circle cx="8" cy="16" r="2.5"/><circle cx="13" cy="14" r="2.5"/><circle cx="18" cy="12" r="2.5"/><path d="M10.5 16V7M15.5 14V5M20.5 12V3"/>',
  finger: '<path d="M7.5 12.5V6.8a1.6 1.6 0 0 1 3.2 0V11"/><path d="M10.7 10.5V5.6a1.6 1.6 0 0 1 3.2 0V11"/><path d="M13.9 10.8V7a1.6 1.6 0 0 1 3.2 0v6.6"/><path d="M17.1 12.8v-2a1.6 1.6 0 0 1 3.2 0v4.4c0 3.2-2.3 5.8-5.6 5.8h-1.3c-2 0-3.6-1-4.7-2.6l-3-4.5a1.6 1.6 0 0 1 2.5-2l2 2.3"/>',
  posture: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7v6"/><path d="M8 9.5 12 8l4 1.5"/><path d="M9 21v-4l3-3 3 3v4"/><path d="M8.5 13H5M19 13h-3.5"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  reset: '<path d="M4 10a8 8 0 1 1 2.3 7"/><path d="M4 4v6h6"/>',
  flame: '<path d="M12 22c4.2 0 7-2.8 7-6.7 0-3.4-2.3-5.6-3.7-7.3-.5 2-1.4 3-2.5 3.6.2-3.4-1.3-6.6-3.2-8.6.1 3.3-1.1 5-2.6 6.7C5.4 11.4 5 13 5 15.3 5 19.2 7.8 22 12 22Z"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  pedal: '<path d="M4 8h16v8H4z"/><path d="M8 12h8"/><path d="M12 16v5M8 21h8"/>',
  midi: '<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 7v5M11 7v5M15 7v5M19 7v5"/><circle cx="6" cy="17" r="1"/><circle cx="18" cy="17" r="1"/>',
  ear: '<path d="M6 10a6 6 0 0 1 12 0c0 3-2 4-3 6-.7 1.4-.4 3-2 3s-2.5-1.3-2.5-2.6"/><path d="M9 10a3 3 0 0 1 6 0c0 1.5-1.4 2-1.9 3"/>',
  spark: '<path d="m12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>'
};

function icon(name, size) {
  const p = ICONS[name] || ICONS.check;
  const s = size || 20;
  return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
}

/* ---------- avisos y hoja inferior ---------- */

let toastTimer = null;

function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
}

function openSheet(html) {
  const sheet = document.getElementById('sheet');
  const content = document.getElementById('sheet-content');
  if (!sheet || !content) return;
  content.innerHTML = html;
  sheet.hidden = false;
  sheet.setAttribute('aria-hidden', 'false');
  const panel = sheet.querySelector('.sheet-panel');
  if (panel) panel.scrollTop = 0;
  document.body.style.overflow = 'hidden';
}

function closeSheet() {
  const sheet = document.getElementById('sheet');
  if (!sheet || sheet.hidden) return;
  sheet.hidden = true;
  sheet.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  stopPlayback();
  if (typeof stopGuided === 'function') stopGuided();
  if (typeof stopReading === 'function') stopReading();
  if (typeof stopRoutineTimer === 'function') stopRoutineTimer();
  if (typeof stopMetronome === 'function') stopMetronome();
}

/* ------------------------------------------------------------
   AUDIO: piano de cola sintetizado
   ------------------------------------------------------------ */

let ac = null;
let noiseBuffer = null;
const liveVoices = {};
const scheduledOscs = [];
let sustainOn = false;

function audioCtx() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { ac = new C(); } catch (err) { return null; }
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function noise() {
  const c = audioCtx();
  if (!c) return null;
  if (!noiseBuffer) {
    const length = Math.floor(c.sampleRate * 0.06);
    noiseBuffer = c.createBuffer(1, length, c.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
    }
  }
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  return src;
}

function buildVoice(midi, level, start, length) {
  const c = audioCtx();
  if (!c) return null;
  const f = freqOf(midi);
  const out = c.createGain();
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = clamp(1400 + f * 2.4, 1800, 12000);
  lp.Q.value = 0.35;

  out.gain.setValueAtTime(0.0001, start);
  out.gain.exponentialRampToValueAtTime(level, start + 0.008);
  out.gain.exponentialRampToValueAtTime(level * 0.52, start + 0.16);
  out.gain.exponentialRampToValueAtTime(0.0001, start + length);

  const partials = [[1, 1], [2, 0.46], [3, 0.2], [4, 0.11], [5, 0.06], [6, 0.035]];
  const oscs = [];
  partials.forEach(function (pair) {
    const h = pair[0];
    const a = pair[1];
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = f * h;
    o.detune.value = (h - 1) * 1.2;
    const g = c.createGain();
    g.gain.value = a;
    o.connect(g);
    g.connect(lp);
    o.start(start);
    o.stop(start + length + 0.08);
    oscs.push(o);
  });

  const n = noise();
  if (n) {
    const ng = c.createGain();
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = clamp(f * 2.5, 900, 5000);
    bp.Q.value = 0.8;
    ng.gain.setValueAtTime(0.035, start);
    ng.gain.exponentialRampToValueAtTime(0.0001, start + 0.05);
    n.connect(bp); bp.connect(ng); ng.connect(out);
    n.start(start); n.stop(start + 0.07);
  }

  lp.connect(out);
  out.connect(c.destination);
  return { out: out, oscs: oscs, midi: midi };
}

/* Nota puntual para reproducciones, sin interferir con las teclas del usuario. */
function strike(midi, delay, dur, volume) {
  const c = audioCtx();
  if (!c) return;
  const start = c.currentTime + Math.max(0, delay || 0);
  const length = Math.max(0.18, dur || 1);
  const level = volume == null ? 0.16 : volume;
  const v = buildVoice(midi, level, start, length);
  if (!v) return;
  v.oscs.forEach(function (o) {
    scheduledOscs.push(o);
    o.onended = function () {
      const i = scheduledOscs.indexOf(o);
      if (i >= 0) scheduledOscs.splice(i, 1);
    };
  });
}

function noteOn(midi, velocity) {
  const c = audioCtx();
  if (!c) { toast('Este dispositivo no permite reproducir audio.'); return; }
  if (liveVoices[midi]) return;
  const vel = velocity == null ? 0.16 : velocity;
  const start = c.currentTime;
  const length = clamp(7.5 - (midi - 21) * 0.035, 3.2, 7.5);
  const v = buildVoice(midi, vel, start, length);
  if (!v) return;
  liveVoices[midi] = { out: v.out, oscs: v.oscs, midi: midi, released: false, held: true };
  setKeyVisual(midi, true);
  if (typeof handleNoteInput === 'function') handleNoteInput(midi);
}

function releaseVoice(v) {
  const c = audioCtx();
  if (!c || !v || v.released) return;
  v.released = true;
  const now = c.currentTime;
  try {
    v.out.gain.cancelScheduledValues(now);
    v.out.gain.setValueAtTime(Math.max(0.0001, v.out.gain.value), now);
    v.out.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  } catch (err) { /* nodo ya terminado */ }
  v.oscs.forEach(function (o) {
    try { o.stop(now + 0.3); } catch (err) { /* ya terminó */ }
  });
  delete liveVoices[v.midi];
  setKeyVisual(v.midi, false);
}

function noteOff(midi) {
  const v = liveVoices[midi];
  if (!v) return;
  v.held = false;
  if (sustainOn) return;
  releaseVoice(v);
}

function setSustain(on) {
  sustainOn = !!on;
  state.sustain = sustainOn;
  saveState();
  if (!sustainOn) {
    Object.keys(liveVoices).forEach(function (m) {
      const v = liveVoices[m];
      if (v && !v.held) releaseVoice(v);
    });
  }
  document.querySelectorAll('[data-action="sustain"]').forEach(function (b) {
    b.classList.toggle('active', sustainOn);
    b.setAttribute('aria-pressed', sustainOn);
  });
}

function allNotesOff() {
  Object.keys(liveVoices).forEach(function (m) { releaseVoice(liveVoices[m]); });
}

function stopScheduled() {
  while (scheduledOscs.length) {
    const o = scheduledOscs.pop();
    try { o.stop(); } catch (err) { /* ya terminó */ }
  }
}

/* ---------- teclado visual ---------- */

function setKeyVisual(midi, on) {
  document.querySelectorAll('.pkey[data-midi="' + midi + '"]').forEach(function (el) {
    el.classList.toggle('active', on);
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}

function flashKey(midi, cls, ms) {
  const els = document.querySelectorAll('.pkey[data-midi="' + midi + '"]');
  els.forEach(function (el) { el.classList.add(cls); });
  setTimeout(function () {
    els.forEach(function (el) { el.classList.remove(cls); });
  }, ms || 260);
}

/* ---------- reproductor ---------- */

const playState = { timers: [], active: false, notes: null, bpm: 60, meta: null, index: -1 };

function stopPlayback() {
  playState.timers.forEach(clearTimeout);
  playState.timers = [];
  playState.active = false;
  playState.index = -1;
  stopScheduled();
  updatePlayerControls();
}

function updatePlayerControls() {
  const btn = document.getElementById('playerPlay');
  if (!btn) return;
  btn.innerHTML = playState.active ? icon('stop', 18) + '<span>Detener</span>' : icon('play', 18) + '<span>Escuchar</span>';
  btn.dataset.action = playState.active ? 'stop-player' : 'play-player';
}

function playSequence(notes, bpm, opts) {
  if (!notes || !notes.length) return;
  const options = opts || {};
  const c = audioCtx();
  if (!c) { toast('Este dispositivo no permite reproducir audio.'); return; }
  stopPlayback();

  playState.notes = notes;
  playState.bpm = bpm;
  playState.meta = options.meta || null;
  playState.active = true;

  const beat = 60 / bpm;
  let at = 0.08;
  const gain = options.gain == null ? 0.17 : options.gain;
  const double = options.octaveDouble != null ? options.octaveDouble : state.octaveDouble;

  notes.forEach(function (ev, i) {
    const midis = Array.isArray(ev[0]) ? ev[0] : [ev[0]];
    const dur = Math.max(0.12, ev[1] * beat);
    midis.forEach(function (m) {
      strike(m, at, Math.max(0.18, dur * 0.96), gain);
      if (double) strike(m - 12, at, Math.max(0.18, dur * 0.96), gain * 0.34);
    });
    playState.timers.push(setTimeout(function () {
      playState.index = i;
      if (options.onEvent) options.onEvent(i, ev);
    }, at * 1000));
    at += dur;
  });

  playState.timers.push(setTimeout(function () {
    playState.active = false;
    playState.index = -1;
    updatePlayerControls();
    if (options.onEnd) options.onEnd();
  }, at * 1000 + 220));

  updatePlayerControls();
  if (options.onEvent) options.onEvent(0, notes[0]);
}

function currentMidis(ev) {
  return Array.isArray(ev[0]) ? ev[0] : [ev[0]];
}

/* ---------- navegación ---------- */

function currentRoute() {
  const raw = (location.hash || '').replace(/^#\/?/, '').trim();
  if (!raw) return { view: 'home', arg: '' };
  const parts = raw.split('/');
  return { view: parts[0] || 'home', arg: parts.slice(1).join('/') || '' };
}

function navigate(path) {
  closeSheet();
  const target = '#/' + path;
  if (location.hash === target) render();
  else location.hash = target;
}

function updateTabs(view) {
  const map = {
    home: 'home',
    teoria: 'teoria',
    capitulo: 'teoria',
    tecnica: 'tecnica',
    practica: 'practica',
    progreso: 'progreso'
  };
  const active = map[view] || 'home';
  document.querySelectorAll('.tab').forEach(function (t) {
    t.classList.toggle('active', t.dataset.view === active);
  });
}

function render() {
  const route = currentRoute();
  const valid = ['home', 'teoria', 'capitulo', 'tecnica', 'practica', 'progreso'];
  const view = valid.indexOf(route.view) >= 0 ? route.view : 'home';

  if (view !== 'practica') {
    if (typeof stopMetronome === 'function') stopMetronome();
    if (typeof stopGuided === 'function') stopGuided();
  }

  let html = '';
  if (view === 'home') html = renderHome();
  else if (view === 'teoria') html = renderTheory();
  else if (view === 'capitulo') html = renderChapter(route.arg);
  else if (view === 'tecnica') html = renderTechnique();
  else if (view === 'practica') html = renderPractice();
  else if (view === 'progreso') html = renderProgress();

  const main = document.getElementById('main');
  if (main) main.innerHTML = '<div class="view">' + html + '</div>';
  updateTabs(view);
  state.lastView = view === 'capitulo' ? 'teoria' : view;
  saveState();
  window.scrollTo({ top: 0, behavior: 'auto' });

  if (view === 'practica' && typeof hydratePractice === 'function') hydratePractice();
  setSustain(sustainOn);
}

window.pianoBack = function () {
  const sheet = document.getElementById('sheet');
  if (sheet && !sheet.hidden) { closeSheet(); return true; }
  const r = currentRoute();
  if (r.view !== 'home') { navigate('home'); return true; }
  return false;
};

if (window.PianoAndroid && typeof window.PianoAndroid.setBackEnabled === 'function') {
  try { window.PianoAndroid.setBackEnabled(true); } catch (err) { /* sin envoltorio */ }
}
