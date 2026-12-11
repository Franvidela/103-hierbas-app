/* ============================================================
   Flauta Traversa · Método — núcleo
   Estado, utilidades, navegación, audio y componentes comunes.
   ============================================================ */
'use strict';

const STORE_KEY = 'flauta.v1';

const DEFAULT_STATE = {
  chapters: {},
  days: {},
  routine: {},
  quizBest: 0,
  quizPlays: 0,
  lastView: 'home',
  note: 71,
  bpm: 72,
  beats: 4,
  practiceTab: 'rutina'
};

let state = loadState();
let selectedMidi = Number(state.note) || 71;

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return Object.assign({}, DEFAULT_STATE, { chapters: {}, days: {}, routine: {} });
    const saved = JSON.parse(raw);
    return Object.assign({}, DEFAULT_STATE, saved, {
      chapters: saved.chapters || {},
      days: saved.days || {},
      routine: saved.routine || {}
    });
  } catch (err) {
    return Object.assign({}, DEFAULT_STATE, { chapters: {}, days: {}, routine: {} });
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

function byMidi(midi) {
  return NOTES.find(function (n) { return n.midi === Number(midi); });
}

function octaveOf(midi) {
  return Math.floor(midi / 12) - 1;
}

function noteHtml(midi) {
  return esc(noteName(midi)) + '<small>' + octaveOf(midi) + '</small>';
}

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function sourceCountLabel(n) {
  return n + (n === 1 ? ' fuente' : ' fuentes');
}

/* ---------- iconos ---------- */

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6h5v6"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/><path d="M8 7h8M8 10.5h6"/>',
  flute: '<rect x="2.5" y="10" width="19" height="4" rx="2"/><ellipse cx="7" cy="12" rx="1.7" ry="1.1"/><circle cx="11" cy="12" r="1.1"/><circle cx="14.5" cy="12" r="1.1"/><circle cx="18" cy="12" r="1.1"/>',
  posture: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7v6"/><path d="M8 9.5 12 8l4 1.5"/><path d="M9 21v-4l3-3 3 3v4"/><path d="M8.5 13H5M19 13h-3.5"/>',
  embouchure: '<ellipse cx="12" cy="12" rx="8" ry="5.5"/><path d="M8 12c1.3 1.6 2.7 2.4 4 2.4s2.7-.8 4-2.4"/><path d="M12 6.5v2"/>',
  breath: '<path d="M3 8h10a3 3 0 1 0-3-3"/><path d="M3 12h14a3 3 0 1 1-3 3"/><path d="M3 16h7a2.5 2.5 0 1 1-2.5 2.5"/>',
  notes: '<path d="M9 18V5l10-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  music: '<path d="M9 18V6l9-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="15.5" cy="16" r="2.5"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
  flame: '<path d="M12 22c4.2 0 7-2.8 7-6.7 0-3.4-2.3-5.6-3.7-7.3-.5 2-1.4 3-2.5 3.6.2-3.4-1.3-6.6-3.2-8.6.1 3.3-1.1 5-2.6 6.7C5.4 11.4 5 13 5 15.3 5 19.2 7.8 22 12 22Z"/><path d="M9.5 18c0-2.1 1.4-3.3 2.5-4.3.4 1.3 1 2 1.8 2.7.6.5 1.2 1.1 1.2 2.2 0 1.2-1 2.2-2.7 2.2-1.7 0-2.8-1-2.8-2.8Z"/>',
  metronome: '<path d="M9 3h6l4 18H5z"/><path d="M12 17 16 8"/><circle cx="12" cy="17" r="1.3"/><path d="M7.5 15h9"/>',
  tuner: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17 15.5 9"/><circle cx="12" cy="17" r="1.5"/><path d="M4 21h16"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.8 9.3a2.3 2.3 0 0 1 4.5.7c0 1.6-2.3 1.7-2.3 3.3"/><circle cx="12" cy="17.2" r=".9" fill="currentColor" stroke="none"/>',
  routine: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" stroke="none"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  speaker: '<path d="M4 9.5h3.5L12 5v14L7.5 14.5H4z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3M9 21h6"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  reset: '<path d="M4 10a8 8 0 1 1 2.3 7"/><path d="M4 4v6h6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  finger: '<path d="M7.5 12.5V6.8a1.6 1.6 0 0 1 3.2 0V11"/><path d="M10.7 10.5V5.6a1.6 1.6 0 0 1 3.2 0V11"/><path d="M13.9 10.8V7a1.6 1.6 0 0 1 3.2 0v6.6"/><path d="M17.1 12.8v-2a1.6 1.6 0 0 1 3.2 0v4.4c0 3.2-2.3 5.8-5.6 5.8h-1.3c-2 0-3.6-1-4.7-2.6l-3-4.5a1.6 1.6 0 0 1 2.5-2l2 2.3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  scale: '<path d="M3 20h4v-5h4v-5h4V5h4"/><path d="M3 20h18"/>',
  staff: '<path d="M3 6h18M3 9.5h18M3 13h18M3 16.5h18M3 20h18"/><ellipse cx="15" cy="13" rx="2.4" ry="1.8" fill="currentColor" stroke="none"/><path d="M17.4 13V6.5"/>',
  tongue: '<path d="M4 11s3-4.5 8-4.5S20 11 20 11s-3 4.5-8 4.5S4 11 4 11Z"/><path d="M9 13.2c1 1.4 5 1.4 6 0"/>'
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
  if (typeof stopRoutineTimer === 'function') stopRoutineTimer();
}

/* ---------- audio ---------- */

let ac = null;
const liveOsc = [];

function audioCtx() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { ac = new C(); } catch (err) { return null; }
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function stopSound() {
  while (liveOsc.length) {
    const o = liveOsc.pop();
    try { o.stop(); } catch (err) { /* ya terminó */ }
  }
}

function tone(midi, dur, when, vol) {
  const c = audioCtx();
  if (!c) return;
  const start = c.currentTime + Math.max(0, when || 0);
  const length = Math.max(0.12, dur || 0.9);
  const level = vol == null ? 0.14 : vol;

  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(level, start + 0.045);
  gain.gain.setValueAtTime(level, start + Math.max(0.06, length - 0.18));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);

  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 3400;

  const o1 = c.createOscillator();
  o1.type = 'sine';
  o1.frequency.value = freqOf(midi);

  const o2 = c.createOscillator();
  o2.type = 'triangle';
  o2.frequency.value = freqOf(midi) * 2;
  const g2 = c.createGain();
  g2.gain.value = 0.12;

  o1.connect(filter);
  o2.connect(g2);
  g2.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);

  o1.start(start); o2.start(start);
  o1.stop(start + length + 0.05); o2.stop(start + length + 0.05);
  liveOsc.push(o1, o2);

  o1.onended = function () {
    let i = liveOsc.indexOf(o1);
    if (i >= 0) liveOsc.splice(i, 1);
    i = liveOsc.indexOf(o2);
    if (i >= 0) liveOsc.splice(i, 1);
  };
}

function click(accent) {
  const c = audioCtx();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'square';
  o.frequency.value = accent ? 1560 : 980;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(accent ? 0.09 : 0.05, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  o.connect(g); g.connect(c.destination);
  o.start(t); o.stop(t + 0.06);
}

/* ---------- reproductor de secuencias ---------- */

const playState = { timers: [], notes: null, bpm: 60, active: false, meta: null, index: -1 };

function stopPlayback() {
  playState.timers.forEach(clearTimeout);
  playState.timers = [];
  playState.active = false;
  playState.index = -1;
  stopSound();
  updatePlayerControls();
}

function updatePlayerControls() {
  const btn = document.getElementById('playerPlay');
  if (!btn) return;
  btn.innerHTML = playState.active ? icon('stop', 18) + '<span>Detener</span>' : icon('play', 18) + '<span>Reproducir</span>';
  btn.dataset.action = playState.active ? 'stop-player' : 'play-player';
}

function updatePlayerUI(i) {
  const n = playState.notes;
  if (!n || !n[i]) return;
  const midi = n[i][0];
  const nameEl = document.getElementById('playerNote');
  const fingerEl = document.getElementById('playerFinger');
  const countEl = document.getElementById('playerCount');
  const barEl = document.getElementById('playerBar');
  const dotEl = document.getElementById('playerDot');

  if (nameEl) nameEl.innerHTML = noteHtml(midi);
  if (fingerEl) {
    const note = byMidi(midi);
    fingerEl.textContent = note ? fingeringText(note) : '';
  }
  if (countEl) countEl.textContent = 'Nota ' + (i + 1) + ' de ' + n.length + ' · ♩ = ' + playState.bpm;
  if (barEl) barEl.style.width = Math.round(((i + 1) / n.length) * 100) + '%';
  if (dotEl) dotEl.textContent = noteLabel(midi);
}

function playSequence(notes, bpm, meta) {
  if (!notes || !notes.length) return;
  const c = audioCtx();
  if (!c) { toast('Este dispositivo no permite reproducir audio.'); return; }
  stopPlayback();

  playState.notes = notes;
  playState.bpm = bpm;
  playState.meta = meta || null;
  playState.active = true;

  const beat = 60 / bpm;
  let at = 0;
  notes.forEach(function (pair, i) {
    const dur = Math.max(0.12, pair[1] * beat);
    tone(pair[0], Math.max(0.14, dur * 0.94), at);
    playState.timers.push(setTimeout(function () {
      playState.index = i;
      updatePlayerUI(i);
    }, at * 1000));
    at += dur;
  });

  playState.timers.push(setTimeout(function () {
    playState.active = false;
    playState.index = -1;
    updatePlayerControls();
    const nameEl = document.getElementById('playerNote');
    const fingerEl = document.getElementById('playerFinger');
    if (nameEl) nameEl.textContent = 'Fin';
    if (fingerEl) fingerEl.textContent = 'Puedes repetir cuando quieras.';
    if (meta && meta.kind !== 'routine') addPractice(2);
  }, at * 1000 + 250));

  updatePlayerControls();
  updatePlayerUI(0);
}

function openPlayer(meta, notes, autoplay) {
  const first = notes && notes[0] ? notes[0][0] : 71;
  const note = byMidi(first);
  const html =
    '<div class="spread">' +
      '<div><h2 class="sheet-title" id="sheet-title">' + esc(meta.title) + '</h2>' +
      '<p class="sheet-sub">' + esc(meta.subtitle || '') + '</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button>' +
    '</div>' +
    '<div class="player-top">' +
      '<span class="tag">' + icon(meta.icon || 'music', 14) + ' ' + esc(meta.kindLabel || 'Práctica') + '</span>' +
      '<span class="player-timer" id="playerCount">' + notes.length + ' notas · ♩ = ' + meta.bpm + '</span>' +
    '</div>' +
    '<div class="player-note">' +
      '<div class="name" id="playerNote">' + noteHtml(first) + '</div>' +
      '<div class="hint" id="playerFinger">' + esc(note ? fingeringText(note) : '') + '</div>' +
      '<div class="tiny muted" id="playerDot" style="margin-top:4px">' + esc(noteLabel(first)) + '</div>' +
    '</div>' +
    '<div class="player-progress"><div class="progress"><span id="playerBar" style="width:3%"></span></div></div>' +
    '<div class="player-block"><strong>' + esc(meta.heading || 'Cómo practicarlo') + '</strong>' +
      '<p>' + esc(meta.description || '') + '</p></div>' +
    (meta.tip ? '<div class="card flat" style="margin-top:10px"><p class="small" style="line-height:1.55">' + icon('star', 14) + ' ' + esc(meta.tip) + '</p></div>' : '') +
    '<div class="player-controls">' +
      '<button class="btn btn-primary" id="playerPlay" data-action="play-player">' + icon('play', 18) + '<span>Reproducir</span></button>' +
      '<button class="btn btn-ghost" data-action="close-sheet">Cerrar</button>' +
    '</div>';

  openSheet(html);
  playState.notes = notes;
  playState.bpm = meta.bpm;
  playState.meta = meta;
  if (autoplay) playSequence(notes, meta.bpm, meta);
  else updatePlayerControls();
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
  const map = { home: 'home', teoria: 'teoria', capitulo: 'teoria', digitacion: 'digitacion', practica: 'practica', progreso: 'progreso' };
  const active = map[view] || 'home';
  document.querySelectorAll('.tab').forEach(function (t) {
    t.classList.toggle('active', t.dataset.view === active);
  });
}

function render() {
  const route = currentRoute();
  const view = ['home', 'teoria', 'capitulo', 'digitacion', 'practica', 'progreso'].indexOf(route.view) >= 0 ? route.view : 'home';

  if (view !== 'practica') {
    if (typeof stopMetronome === 'function') stopMetronome();
    if (typeof stopTuner === 'function') stopTuner();
  }

  let html = '';
  if (view === 'home') html = renderHome();
  else if (view === 'teoria') html = renderTheory();
  else if (view === 'capitulo') html = renderChapter(route.arg);
  else if (view === 'digitacion') html = renderDigitacion();
  else if (view === 'practica') html = renderPractice();
  else if (view === 'progreso') html = renderProgress();

  const main = document.getElementById('main');
  if (main) main.innerHTML = '<div class="view">' + html + '</div>';
  updateTabs(view);
  state.lastView = view === 'capitulo' ? 'teoria' : view;
  saveState();
  window.scrollTo({ top: 0, behavior: 'auto' });

  if (view === 'digitacion') hydrateDigitacion();
  if (view === 'practica') hydratePractice();
}

window.flautaBack = function () {
  const sheet = document.getElementById('sheet');
  if (sheet && !sheet.hidden) { closeSheet(); return true; }
  const r = currentRoute();
  if (r.view !== 'home') { navigate('home'); return true; }
  return false;
};
