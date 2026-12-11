/* ============================================================
   Guitarra paso a paso — núcleo
   Estado, utilidades, audio de guitarra, componentes y navegación.
   ============================================================ */
'use strict';

const STORE_KEY = 'guitarra.v1';

const DEFAULT_STATE = {
  chapters: {},
  days: {},
  routine: {},
  pieces: {},
  quizBest: 0,
  quizPlays: 0,
  changesBest: 0,
  changesPlays: 0,
  tunerUses: 0,
  lastView: 'home',
  practiceTab: 'afinador',
  chordTab: 'acordes',
  chordFilter: 'todos',
  scaleRoot: 9,
  scaleType: 'penta-menor',
  techTab: 'postura',
  bpm: 60,
  beats: 4,
  pattern: 'negras',
  trainerA: 'G',
  trainerB: 'C',
  trainerBpm: 60,
  trainerBeats: 4,
  labels: true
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

function scaleLabel(id) {
  const s = scaleById(id);
  return s ? s.name : '';
}

/* ---------- iconos ---------- */

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6h5v6"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/><path d="M8 7h8M8 10.5h6"/>',
  guitar: '<path d="M15.2 4.2 20 9l-2.1 2.1-4.8-4.8z"/><path d="m16.6 7.6-3.8 3.8"/><path d="M12.8 11.4a4.6 4.6 0 1 0-2.4 7.8 3.6 3.6 0 1 1 4.1-4.1 4.6 4.6 0 0 0-1.7-3.7Z"/><circle cx="9.6" cy="16.2" r="1.1"/>',
  neck: '<rect x="3" y="9" width="18" height="6" rx="3"/><path d="M7 9v6M11 9v6M15 9v6M19 9v6"/><path d="M3 12h18"/>',
  chord: '<path d="M4 5h16M4 9h16M4 13h16M4 17h16M4 21h16"/><circle cx="8" cy="9" r="2.2" fill="currentColor" stroke="none"/><circle cx="12" cy="13" r="2.2" fill="currentColor" stroke="none"/><circle cx="16" cy="17" r="2.2" fill="currentColor" stroke="none"/>',
  tuner: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8"/>',
  rhythm: '<path d="M3 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0"/><path d="M3 18h18"/>',
  tab: '<path d="M3 5h18M3 9h18M3 13h18M3 17h18M3 21h18"/><text x="6" y="11" font-size="6" fill="currentColor" stroke="none">0</text><text x="11" y="15" font-size="6" fill="currentColor" stroke="none">2</text><text x="16" y="19" font-size="6" fill="currentColor" stroke="none">3</text>',
  change: '<path d="M4 7h13l-3-3M20 17H7l3 3"/><path d="M4 7v4M20 17v-4"/>',
  scale: '<path d="M3 20h4v-5h4v-5h4V5h4"/><path d="M3 20h18"/>',
  hand: '<path d="M7.5 12.5V6.8a1.6 1.6 0 0 1 3.2 0V11"/><path d="M10.7 10.5V5.6a1.6 1.6 0 0 1 3.2 0V11"/><path d="M13.9 10.8V7a1.6 1.6 0 0 1 3.2 0v6.6"/><path d="M17.1 12.8v-2a1.6 1.6 0 0 1 3.2 0v4.4c0 3.2-2.3 5.8-5.6 5.8h-1.3c-2 0-3.6-1-4.7-2.6l-3-4.5a1.6 1.6 0 0 1 2.5-2l2 2.3"/>',
  pick: '<path d="M12 3c3.5 0 7 4 7 7 0 3.5-3.3 5-5.2 7.2C12.6 18.7 12 21 11 21s-1.6-2.3-2.8-3.8C6.3 15 3 13.5 3 10c0-3 3.5-7 9-7Z"/>',
  music: '<path d="M9 18V5l10-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  notes: '<path d="M9 18V6l9-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="15.5" cy="16" r="2.5"/>',
  metronome: '<path d="M9 3h6l4 18H5z"/><path d="M12 17 16 8"/><circle cx="12" cy="17" r="1.3"/><path d="M7.5 15h9"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" stroke="none"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  speaker: '<path d="M4 9.5h3.5L12 5v14L7.5 14.5H4z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.8 9.3a2.3 2.3 0 0 1 4.5.7c0 1.6-2.3 1.7-2.3 3.3"/><circle cx="12" cy="17.2" r=".9" fill="currentColor" stroke="none"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  reset: '<path d="M4 10a8 8 0 1 1 2.3 7"/><path d="M4 4v6h6"/>',
  flame: '<path d="M12 22c4.2 0 7-2.8 7-6.7 0-3.4-2.3-5.6-3.7-7.3-.5 2-1.4 3-2.5 3.6.2-3.4-1.3-6.6-3.2-8.6.1 3.3-1.1 5-2.6 6.7C5.4 11.4 5 13 5 15.3 5 19.2 7.8 22 12 22Z"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.6" r=".9" fill="currentColor" stroke="none"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
  ear: '<path d="M6 10a6 6 0 0 1 12 0c0 3-2 4-3 6-.7 1.4-.4 3-2 3s-2.5-1.3-2.5-2.6"/><path d="M9 10a3 3 0 0 1 6 0c0 1.5-1.4 2-1.9 3"/>',
  spark: '<path d="m12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  routine: '<path d="M4 7h16M4 12h16M4 17h10"/><circle cx="18" cy="17" r="3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>'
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
  if (typeof stopSong === 'function') stopSong();
  if (typeof stopRiff === 'function') stopRiff();
  if (typeof stopTuner === 'function') stopTuner();
  if (typeof stopTrainer === 'function') stopTrainer();
  if (typeof stopMetronome === 'function') stopMetronome();
  if (typeof stopPattern === 'function') stopPattern();
  if (typeof stopRoutineTimer === 'function') stopRoutineTimer();
  allNotesOff();
}

/* ------------------------------------------------------------
   AUDIO: cuerda pulsada sintetizada (Karplus–Strong)
   ------------------------------------------------------------ */

let ac = null;
let master = null;
let pickBuffer = null;
const pluckCache = {};
const liveSources = [];

function audioCtx() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { ac = new C(); } catch (err) { return null; }
  }
  if (ac.state === 'suspended') ac.resume();
  if (!master) {
    master = ac.createGain();
    master.gain.value = 0.9;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 22;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.22;
    master.connect(comp);
    comp.connect(ac.destination);
  }
  return ac;
}

function pickNoise() {
  const c = audioCtx();
  if (!c) return null;
  if (!pickBuffer) {
    const length = Math.floor(c.sampleRate * 0.045);
    pickBuffer = c.createBuffer(1, length, c.sampleRate);
    const data = pickBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 4);
    }
  }
  const src = c.createBufferSource();
  src.buffer = pickBuffer;
  return src;
}

/* Genera una cuerda pulsada con ruido filtrado y un lazo de retardo. */
function pluckBuffer(midi) {
  const c = audioCtx();
  if (!c) return null;
  if (pluckCache[midi]) return pluckCache[midi];

  const sr = c.sampleRate;
  const freq = freqOf(midi);
  const period = Math.max(2, Math.round(sr / freq));
  const seconds = midi < 45 ? 4.4 : midi < 57 ? 3.6 : 3.0;
  const total = Math.floor(sr * seconds);
  const buffer = c.createBuffer(1, total, sr);
  const out = buffer.getChannelData(0);
  const ring = new Float32Array(period);

  /* Excitación: ruido filtrado, con el punto de pulsación desplazado. */
  let last = 0;
  for (let i = 0; i < period; i++) {
    const white = Math.random() * 2 - 1;
    ring[i] = white * 0.72 + last * 0.28;
    last = white;
  }

  const decay = 0.9987 - Math.min(0.0035, freq / 42000);
  let idx = 0;
  for (let i = 0; i < total; i++) {
    const value = ring[idx];
    out[i] = value;
    const next = (idx + 1) % period;
    ring[idx] = (value + ring[next]) * 0.5 * decay;
    idx = next;
  }

  /* Desvanecimiento final para evitar clics. */
  const fade = Math.floor(sr * 0.2);
  for (let i = 0; i < fade; i++) {
    out[total - 1 - i] *= i / fade;
  }

  pluckCache[midi] = buffer;
  return buffer;
}

/* Púa una nota. delay en segundos. */
function pluck(midi, delay, opts) {
  const c = audioCtx();
  if (!c) return;
  const options = opts || {};
  const when = c.currentTime + Math.max(0, delay || 0);
  const buffer = pluckBuffer(midi);
  if (!buffer) return;

  const src = c.createBufferSource();
  src.buffer = buffer;
  src.playbackRate.value = 1 + (Math.random() - 0.5) * 0.0018;

  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = clamp(1400 + midi * 48, 2200, 13000);
  lp.Q.value = 0.45;

  const body = c.createBiquadFilter();
  body.type = 'peaking';
  body.frequency.value = 190;
  body.Q.value = 0.9;
  body.gain.value = 2.4;

  const gain = c.createGain();
  gain.gain.value = options.gain == null ? 0.22 : options.gain;

  src.connect(lp);
  lp.connect(body);
  body.connect(gain);
  gain.connect(master);

  src.start(when);
  src.stop(when + buffer.duration + 0.06);

  const voice = { src: src, gain: gain, midi: midi };
  liveSources.push(voice);
  src.onended = function () {
    const i = liveSources.indexOf(voice);
    if (i >= 0) liveSources.splice(i, 1);
  };

  /* Ataque de púa. */
  const n = pickNoise();
  if (n) {
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = clamp(1200 + midi * 22, 1400, 6500);
    bp.Q.value = 0.9;
    const ng = c.createGain();
    ng.gain.value = options.gain == null ? 0.018 : options.gain * 0.08;
    n.connect(bp); bp.connect(ng); ng.connect(master);
    n.start(when); n.stop(when + 0.06);
  }
}

function playFret(stringNumber, fret, opts) {
  const midi = midiForFret(stringNumber, fret);
  pluck(midi, 0, Object.assign({ gain: 0.24 }, opts || {}));
  return midi;
}

function strumChord(chord, direction, delay, opts) {
  if (!chord) return;
  const options = opts || {};
  const notes = chordNotes(chord);
  if (direction === 'up') notes.reverse();
  const spread = options.spread == null ? 0.032 : options.spread;
  const gain = options.gain == null ? 0.14 : options.gain;
  notes.forEach(function (n, i) {
    pluck(n.midi, (delay || 0) + i * spread, { gain: gain });
  });
}

function strumNotes(notes, direction, delay, opts) {
  const options = opts || {};
  const list = notes.slice();
  if (direction === 'up') list.reverse();
  const spread = options.spread == null ? 0.03 : options.spread;
  const gain = options.gain == null ? 0.15 : options.gain;
  list.forEach(function (n, i) {
    pluck(typeof n === 'number' ? n : n.midi, (delay || 0) + i * spread, { gain: gain });
  });
}

/* Secuencia de notas: [[midi, pulsos], ...] o [[midi...], pulsos] */
const seqState = { timers: [], sources: [], active: false, index: -1 };

function stopSequence() {
  seqState.timers.forEach(clearTimeout);
  seqState.timers = [];
  seqState.active = false;
  seqState.index = -1;
  allNotesOff();
  updatePlayerControls();
}

function updatePlayerControls() {
  const btn = document.getElementById('playerPlay');
  if (!btn) return;
  btn.innerHTML = seqState.active ? icon('stop', 18) + '<span>Detener</span>' : icon('play', 18) + '<span>Escuchar</span>';
  btn.dataset.action = seqState.active ? 'stop-player' : 'play-player';
}

function playSequence(notes, bpm, opts) {
  if (!notes || !notes.length) return;
  const options = opts || {};
  const c = audioCtx();
  if (!c) { toast('Este dispositivo no permite reproducir audio.'); return; }
  stopSequence();

  seqState.active = true;
  const beat = 60 / clamp(bpm || 60, 30, 220);
  let at = 0.08;

  notes.forEach(function (ev, i) {
    const midis = Array.isArray(ev[0]) ? ev[0] : [ev[0]];
    const dur = Math.max(0.1, (ev[1] || 0.5) * beat);
    midis.forEach(function (m) {
      pluck(m, at, { gain: options.gain == null ? 0.21 : options.gain });
    });
    seqState.timers.push(setTimeout(function () {
      seqState.index = i;
      if (options.onEvent) options.onEvent(i, ev);
    }, at * 1000));
    at += dur;
  });

  seqState.timers.push(setTimeout(function () {
    seqState.active = false;
    seqState.index = -1;
    updatePlayerControls();
    if (options.onEnd) options.onEnd();
  }, at * 1000 + 180));

  updatePlayerControls();
  if (options.onEvent) options.onEvent(0, notes[0]);
}

function playRiffSequence(riff, opts) {
  const options = opts || {};
  const notes = riff.notes.map(function (n) {
    return [midiForFret(n[0], n[1]), n[2] || 0.5];
  });
  playSequence(notes, riff.bpm, options);
}

function metroClick(when, accent) {
  const c = audioCtx();
  if (!c) return;
  const t = when == null ? c.currentTime : when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'square';
  o.frequency.value = accent ? 1660 : 980;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(accent ? 0.09 : 0.045, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + 0.06);
}

function allNotesOff() {
  while (liveSources.length) {
    const v = liveSources.pop();
    try {
      v.gain.gain.cancelScheduledValues(ac ? ac.currentTime : 0);
      v.gain.gain.setTargetAtTime(0.0001, ac ? ac.currentTime : 0, 0.02);
      v.src.stop((ac ? ac.currentTime : 0) + 0.08);
    } catch (err) { /* ya terminó */ }
  }
}

/* ---------- navegación ---------- */

const VIEWS = ['home', 'teoria', 'capitulo', 'acordes', 'practica', 'progreso'];
const PRACTICE_TABS = ['afinador', 'rutina', 'acordes', 'ritmo', 'canciones', 'mastil', 'mas'];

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
    acordes: 'acordes',
    practica: 'practica',
    progreso: 'progreso'
  };
  const active = map[view] || 'home';
  document.querySelectorAll('.tab').forEach(function (t) {
    t.classList.toggle('active', t.dataset.view === active);
  });
}

function refreshView() {
  render();
}

function render() {
  const route = currentRoute();
  const view = VIEWS.indexOf(route.view) >= 0 ? route.view : 'home';

  if (view !== 'practica') {
    if (typeof stopMetronome === 'function') stopMetronome();
    if (typeof stopTuner === 'function') stopTuner();
    if (typeof stopTrainer === 'function') stopTrainer();
  }

  let html = '';
  if (view === 'home') html = renderHome();
  else if (view === 'teoria') html = renderTheory();
  else if (view === 'capitulo') html = renderChapter(route.arg);
  else if (view === 'acordes') html = renderChords(route.arg);
  else if (view === 'practica') html = renderPractice();
  else if (view === 'progreso') html = renderProgress();

  const main = document.getElementById('main');
  if (main) main.innerHTML = '<div class="view">' + html + '</div>';
  updateTabs(view);
  state.lastView = view === 'capitulo' ? 'teoria' : view;
  saveState();
  window.scrollTo({ top: 0, behavior: 'auto' });

  if (view === 'practica' && typeof hydratePractice === 'function') hydratePractice();
}

window.guitarraBack = function () {
  const sheet = document.getElementById('sheet');
  if (sheet && !sheet.hidden) { closeSheet(); return true; }
  const r = currentRoute();
  if (r.view !== 'home') { navigate('home'); return true; }
  return false;
};

if (window.GuitarraAndroid && typeof window.GuitarraAndroid.setBackEnabled === 'function') {
  try { window.GuitarraAndroid.setBackEnabled(true); } catch (err) { /* sin envoltorio */ }
}
