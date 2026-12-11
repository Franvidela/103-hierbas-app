/* ============================================================
   Guitarra paso a paso — práctica
   Afinador, rutina, cambios, metrónomo, ritmo, canciones y mástil.
   ============================================================ */
'use strict';

/* ---------- vista de práctica ---------- */

const PRACTICE_LABELS = {
  afinador: 'Afinador',
  rutina: 'Rutina',
  acordes: 'Acordes',
  ritmo: 'Ritmo',
  canciones: 'Canciones',
  mastil: 'Mástil',
  mas: 'Más'
};

const TRAINER_CHORDS = ['Em', 'Am', 'C', 'G', 'D', 'A', 'E', 'Dm', 'F', 'Bm'];

function renderPractice() {
  const route = currentRoute();
  if (PRACTICE_TABS.indexOf(route.arg) >= 0) state.practiceTab = route.arg;
  const tab = PRACTICE_TABS.indexOf(state.practiceTab) >= 0 ? state.practiceTab : 'afinador';

  if (tab !== 'afinador') stopTuner();
  if (tab !== 'acordes') stopTrainer();
  if (tab !== 'ritmo') { stopMetronome(); stopPattern(); }
  if (tab !== 'canciones') stopSong();
  if (tab !== 'mastil') stopRiffPractice();

  let content = '';
  if (tab === 'afinador') content = tunerTab();
  else if (tab === 'rutina') content = routineTab();
  else if (tab === 'acordes') content = changesTab();
  else if (tab === 'ritmo') content = rhythmTab();
  else if (tab === 'canciones') content = songsTab();
  else if (tab === 'mastil') content = neckTab();
  else content = moreTab();

  const segmented = PRACTICE_TABS.map(function (t) {
    return '<button class="' + (t === tab ? 'active' : '') + '" data-action="practice-tab" data-tab="' + t + '" aria-pressed="' + (t === tab) + '">' + PRACTICE_LABELS[t] + '</button>';
  }).join('');

  return '<div><p class="eyebrow">Práctica</p><h1>Tu sesión de hoy</h1>' +
    '<p class="lead" style="margin-top:10px">Afinador, cambios de acorde, ritmo y canciones. Elige una herramienta y empieza por lo que más te cueste.</p></div>' +
    '<div class="segmented" style="margin-top:18px">' + segmented + '</div>' +
    '<div class="section">' + content + '</div>';
}

/* ---------- afinador ---------- */

function tunerTab() {
  const strings = [6, 5, 4, 3, 2, 1].map(function (n) {
    const s = stringByNumber(n);
    return '<button class="string-btn" data-action="tuner-string" data-string="' + n + '" aria-pressed="false">' +
      '<span class="string-num">' + n + '.ª</span>' +
      '<strong>' + esc(s.label) + '</strong>' +
      '<small>' + esc(s.note + s.octave) + '</small>' +
    '</button>';
  }).join('');

  return '' +
    '<div class="card tuner-card">' +
      '<div class="spread"><span class="tag">' + icon('tuner', 13) + ' Afinador</span><span class="tag green">A = 440 Hz</span></div>' +
      '<div class="tuner-display">' +
        '<div class="tuner-note" id="tunerNote">—</div>' +
        '<div class="tuner-freq" id="tunerFreq">—</div>' +
        '<div class="tuner-gauge">' +
          '<span class="tuner-side">♭</span>' +
          '<div class="tuner-track"><span class="tuner-center"></span><span class="tuner-needle" id="tunerNeedle"></span></div>' +
          '<span class="tuner-side">♯</span>' +
        '</div>' +
        '<div class="tuner-cents" id="tunerCents">—</div>' +
        '<p class="tuner-status" id="tunerStatus">Elige una cuerda para oír la referencia o activa el micrófono.</p>' +
      '</div>' +
      '<div class="tuner-strings">' + strings + '</div>' +
      '<div class="row wrap" style="justify-content:center;margin-top:12px">' +
        '<button class="btn btn-primary btn-sm" id="tunerMicBtn" data-action="tuner-mic">' + icon('mic', 16) + 'Activar micrófono</button>' +
        '<button class="btn btn-ghost btn-sm" id="tunerAuto" data-action="tuner-auto">' + icon('ear', 16) + 'Detección automática</button>' +
      '</div>' +
      '<p class="tiny muted" style="margin-top:10px;text-align:center">Toca una cuerda al aire y deja que suene. Si la aguja está a la izquierda, tensa; si está a la derecha, afloja.</p>' +
    '</div>' +

    '<div class="card flat" style="margin-top:12px">' +
      '<strong style="font-size:13.5px">' + icon('info', 14) + ' Afinar de oído</strong>' +
      '<p class="small" style="margin-top:6px;line-height:1.55">Sin micrófono puedes usar las referencias: pulsa cada cuerda y compara. La 6.ª en el 5.º traste suena como la 5.ª al aire; la 3.ª se afina en el 4.º traste. La app no graba ni envía audio.</p>' +
      '<button class="btn btn-ghost btn-sm" style="margin-top:10px" data-action="chapter" data-id="afinacion">' + icon('book', 15) + 'Leer el capítulo de afinación</button>' +
    '</div>';
}

/* ---------- rutina ---------- */

function routineTab() {
  const done = routineDoneToday();
  const pct = Math.round((done.length / ROUTINE.length) * 100);

  return '' +
    '<div class="card routine-card">' +
      '<div class="spread" style="margin-bottom:6px">' +
        '<div><p class="eyebrow">Rutina diaria</p><h2 style="font-size:22px;margin-top:4px">15 minutos</h2>' +
        '<p class="small muted" style="margin-top:4px">' + done.length + ' de ' + ROUTINE.length + ' pasos completados hoy</p></div>' +
        '<div class="ring" style="--value:' + pct + '"><div><strong>' + pct + '%</strong><small>hoy</small></div></div>' +
      '</div>' +
      '<div class="progress" style="margin-bottom:6px"><span style="width:' + pct + '%"></span></div>' +
      ROUTINE.map(function (step, i) { return routineStepHtml(step, i, done); }).join('') +
      '<button class="btn btn-primary btn-block" style="margin-top:12px" data-action="start-routine">' + icon('play', 17) + 'Empezar la rutina guiada</button>' +
      '<p class="tiny muted" style="margin-top:8px;text-align:center">La app te avisa al terminar cada paso. Puedes adelantar o repetir.</p>' +
    '</div>' +

    '<div class="card flat" style="margin-top:12px">' +
      '<strong style="font-size:13.5px">' + icon('star', 14) + ' Antes de empezar</strong>' +
      '<p class="small" style="margin-top:6px;line-height:1.55">Afinar no es opcional: una guitarra desafinada hace que todo suene mal. Ajusta la postura, suelta los hombros y prueba el volumen con una cuerda al aire.</p>' +
    '</div>' +

    '<div class="card dark" style="margin-top:12px">' +
      '<p class="eyebrow" style="color:var(--gold-2)">Plan de 30 días</p>' +
      '<h2 style="margin-top:4px">Poco, bien y a menudo</h2>' +
      '<p class="lead" style="margin-top:8px">Semanas 1–2: Em, Am, C y G con cambios lentos. Semanas 3–4: D, A, E, ritmo y una canción completa. Grábate al final: escucharás el progreso.</p>' +
    '</div>';
}

/* ---------- entrenador de cambios ---------- */

function changesTab() {
  const a = chordById(state.trainerA) || chordById('G');
  const b = chordById(state.trainerB) || chordById('C');
  const beats = clamp(Number(state.trainerBeats) || 4, 2, 8);
  const bpm = clamp(Number(state.trainerBpm) || 60, 30, 140);

  const chordChips = function (which, selected) {
    return TRAINER_CHORDS.map(function (id) {
      const c = chordById(id);
      if (!c) return '';
      return '<button class="chip' + (id === selected ? ' active' : '') + '" data-action="trainer-chord" data-which="' + which + '" data-id="' + id + '" aria-pressed="' + (id === selected) + '">' + esc(c.symbol) + '</button>';
    }).join('');
  };

  const dots = [];
  for (let i = 0; i < beats; i++) dots.push('<span class="beat-dot' + (i === 0 ? ' accent' : '') + '"></span>');

  return '' +
    '<div class="card trainer-card">' +
      '<div class="spread"><span class="tag">' + icon('change', 13) + ' Entrenador de cambios</span><span class="tag green">1 minuto</span></div>' +
      '<div class="trainer-stage">' +
        '<div class="trainer-chord" id="trainerCurrent"><span class="tiny muted">Ahora</span>' + chordSvg(a) + '<strong>' + esc(a.symbol) + '</strong></div>' +
        '<div class="trainer-arrow">' + icon('change', 22) + '</div>' +
        '<div class="trainer-chord next" id="trainerNext"><span class="tiny muted">Después</span>' + chordSvg(b) + '<strong>' + esc(b.symbol) + '</strong></div>' +
      '</div>' +
      '<div class="trainer-readout">' +
        '<div class="trainer-stat"><strong id="trainerChanges">0</strong><span>cambios</span></div>' +
        '<div class="trainer-stat"><strong id="trainerClock">01:00</strong><span>restante</span></div>' +
        '<div class="trainer-stat"><strong id="trainerBpmStat">' + bpm + '</strong><span>BPM</span></div>' +
      '</div>' +
      '<div class="trainer-dots" id="trainerDots">' + dots.join('') + '</div>' +
      '<div class="row wrap" style="justify-content:center;margin-top:12px">' +
        '<button class="icon-btn" data-action="trainer-bpm" data-delta="-5" aria-label="Bajar tempo">' + icon('minus', 16) + '</button>' +
        '<span class="small"><strong id="trainerBpmValue">' + bpm + '</strong> BPM</span>' +
        '<button class="icon-btn" data-action="trainer-bpm" data-delta="5" aria-label="Subir tempo">' + icon('plus', 16) + '</button>' +
        [2, 4, 6].map(function (n) {
          return '<button class="chip tiny-chip' + (beats === n ? ' active' : '') + '" data-action="trainer-beats" data-beats="' + n + '" aria-pressed="' + (beats === n) + '">' + n + ' tiempos</button>';
        }).join('') +
      '</div>' +
      '<div class="row wrap" style="margin-top:12px">' +
        '<button class="btn btn-primary" id="trainerStart" data-action="trainer-start">' + icon('play', 16) + 'Empezar reto de 1 minuto</button>' +
        '<button class="btn btn-ghost" data-action="trainer-strum">' + icon('speaker', 16) + 'Escuchar el par</button>' +
      '</div>' +
      '<p class="tiny muted" style="margin-top:10px;text-align:center">Cambia de acorde en el pulso 1 de cada compás. Si sale limpio tres veces, sube 5 BPM.</p>' +
    '</div>' +

    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Acorde A</p><h2>Primer acorde</h2></div><span class="tag">' + esc(a.name) + '</span></div>' +
      '<div class="row wrap">' + chordChips('a', a.id) + '</div>' +
    '</div>' +

    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Acorde B</p><h2>Segundo acorde</h2></div><span class="tag">' + esc(b.name) + '</span></div>' +
      '<div class="row wrap">' + chordChips('b', b.id) + '</div>' +
    '</div>' +

    '<div class="card flat" style="margin-top:12px">' +
      '<strong style="font-size:13.5px">' + icon('spark', 14) + ' Dedos ancla</strong>' +
      '<p class="small" style="margin-top:6px;line-height:1.55">Entre Do y La menor, los dedos 1 y 2 pueden quedarse quietos. Busca el dedo que no necesita moverse: ahorra tiempo y reduce el ruido.</p>' +
    '</div>';
}

/* ---------- ritmo y metrónomo ---------- */

let metroTimer = null;
let metroOn = false;
let metroBeat = 0;
let metroNext = 0;
let patternRun = { timers: [], active: false };

function rhythmTab() {
  const dots = [];
  for (let i = 0; i < state.beats; i++) {
    dots.push('<span class="metro-dot' + (i === 0 ? ' accent' : '') + '"></span>');
  }
  const beatButtons = [2, 3, 4, 6].map(function (n) {
    return '<button class="chip' + (state.beats === n ? ' active' : '') + '" data-action="beats" data-beats="' + n + '" aria-pressed="' + (state.beats === n) + '">' + n + ' tiempos</button>';
  }).join('');

  const patterns = PATTERNS.map(function (p) {
    const selected = state.pattern === p.id;
    return '<article class="pattern-card' + (selected ? ' selected' : '') + '">' +
      '<div class="spread"><strong>' + esc(p.name) + '</strong><span class="tag">' + esc(p.level) + '</span></div>' +
      '<div class="tiny muted">' + esc(p.description) + '</div>' +
      patternHtml(p.steps) +
      '<div class="practice-meta"><span class="tag">' + icon('metronome', 12) + ' ' + p.bpm + ' BPM</span><span class="tag">' + p.meter + '/4</span></div>' +
      '<div class="practice-actions">' +
        '<button class="btn btn-primary btn-sm" data-action="play-pattern" data-id="' + p.id + '">' + icon('play', 14) + 'Escuchar</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="practice-pattern" data-id="' + p.id + '">' + icon('target', 14) + 'Practicar</button>' +
      '</div>' +
      '<p class="tiny muted pattern-tip">' + esc(p.tip) + '</p>' +
    '</article>';
  }).join('');

  return '' +
    '<div class="card metro">' +
      '<div class="spread"><span class="tag">' + icon('metronome', 13) + ' Metrónomo</span><span class="tag green">A = 440 Hz</span></div>' +
      '<div class="metro-bpm" style="margin-top:14px"><span id="bpmValue">' + state.bpm + '</span><small> BPM</small></div>' +
      '<div class="metro-beats" id="metroBeats">' + dots.join('') + '</div>' +
      '<input type="range" id="bpmRange" min="40" max="208" step="1" value="' + state.bpm + '" aria-label="Tempo en pulsaciones por minuto">' +
      '<div class="row wrap" style="justify-content:center;gap:6px;margin-top:4px">' + beatButtons + '<button class="chip" data-action="tap-tempo">' + icon('clock', 13) + ' Tap tempo</button></div>' +
      '<button class="btn btn-primary btn-block" id="metroBtn" data-action="metro-toggle" style="margin-top:12px">' + icon('play', 17) + 'Iniciar metrónomo</button>' +
      '<p class="tiny muted" style="margin-top:8px">El primer pulso del compás suena distinto. Empieza a 60–72 BPM y cuenta en voz alta.</p>' +
    '</div>' +

    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Rasgueo</p><h2>Patrones para acompañar</h2></div></div>' +
      '<p class="small muted" style="margin-bottom:12px">El patrón se reproduce sobre un acorde de Do Mayor. Escúchalo y luego hazlo tú con la guitarra apagada o con el acorde.</p>' +
      '<div class="pattern-grid">' + patterns + '</div>' +
    '</div>' +
    '<div class="footer-note">D = rasgueo hacia abajo · U = hacia arriba · · = movimiento sin tocar cuerdas.</div>';
}

function startMetronome() {
  if (metroOn) return;
  const c = audioCtx();
  if (!c) { toast('Este dispositivo no permite reproducir audio.'); return; }
  metroOn = true;
  metroBeat = 0;
  metroNext = c.currentTime + 0.08;
  tickSchedule();
  metroTimer = setInterval(tickSchedule, 25);
  updateMetroUI();
}

function stopMetronome() {
  if (metroTimer) clearInterval(metroTimer);
  metroTimer = null;
  metroOn = false;
  metroBeat = 0;
  updateMetroUI();
}

function toggleMetronome() {
  if (metroOn) stopMetronome();
  else startMetronome();
}

function tickSchedule() {
  const c = audioCtx();
  if (!c || !metroOn) return;
  while (metroNext < c.currentTime + 0.12) {
    const beat = metroBeat;
    metroClick(metroNext, beat === 0);
    const delay = Math.max(0, (metroNext - c.currentTime) * 1000);
    setTimeout(function () {
      if (!metroOn) return;
      document.querySelectorAll('.metro-dot').forEach(function (dot, i) {
        dot.classList.toggle('on', i === beat);
      });
    }, delay);
    metroNext += 60 / state.bpm;
    metroBeat = (metroBeat + 1) % state.beats;
  }
}

function updateMetroUI() {
  const btn = document.getElementById('metroBtn');
  if (btn) {
    btn.innerHTML = metroOn ? icon('stop', 17) + 'Detener metrónomo' : icon('play', 17) + 'Iniciar metrónomo';
  }
  if (!metroOn) {
    document.querySelectorAll('.metro-dot').forEach(function (d) { d.classList.remove('on'); });
  }
}

function setBpm(value) {
  const bpm = clamp(Math.round(Number(value) || 60), 40, 208);
  state.bpm = bpm;
  saveState();
  const label = document.getElementById('bpmValue');
  if (label) label.textContent = bpm;
}

function setBeats(count) {
  const n = Number(count);
  if ([2, 3, 4, 6].indexOf(n) < 0) return;
  state.beats = n;
  saveState();
  metroBeat = 0;
  const box = document.getElementById('metroBeats');
  if (box) {
    let html = '';
    for (let i = 0; i < n; i++) html += '<span class="metro-dot' + (i === 0 ? ' accent' : '') + '"></span>';
    box.innerHTML = html;
  }
  document.querySelectorAll('[data-action="beats"]').forEach(function (b) {
    const active = Number(b.dataset.beats) === n;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  });
}

const tapTimes = [];
function tapTempo() {
  const now = Date.now();
  if (tapTimes.length && now - tapTimes[tapTimes.length - 1] > 2000) tapTimes.length = 0;
  tapTimes.push(now);
  if (tapTimes.length > 5) tapTimes.shift();
  if (tapTimes.length < 2) { toast('Sigue tocando el pulso…'); return; }
  const gaps = [];
  for (let i = 1; i < tapTimes.length; i++) gaps.push(tapTimes[i] - tapTimes[i - 1]);
  const avg = gaps.reduce(function (a, b) { return a + b; }, 0) / gaps.length;
  const bpm = clamp(Math.round(60000 / avg), 40, 208);
  setBpm(bpm);
  const range = document.getElementById('bpmRange');
  if (range) range.value = bpm;
  toast('Tempo aproximado: ' + bpm + ' BPM');
}

/* Reproduce un patrón de rasgueo sobre Do mayor. */
function playPatternDemo(id) {
  const pattern = patternById(id);
  const c = audioCtx();
  if (!c) { toast('Este dispositivo no permite reproducir audio.'); return; }
  stopPattern();
  stopMetronome();
  state.pattern = pattern.id;
  saveState();
  const chord = chordById('C') || CHORDS[0];
  const stepDur = 60 / pattern.bpm / 2;
  let at = 0.14;
  patternRun.active = true;

  for (let rep = 0; rep < 2; rep++) {
    pattern.steps.forEach(function (step) {
      if (step === 'D' || step === 'U') {
        strumChord(chord, step === 'U' ? 'up' : 'down', at, { gain: step === 'D' ? 0.13 : 0.09 });
      }
      if (stepDur > 0 && Math.abs((at / stepDur) % 2) < 0.001) metroClick(c.currentTime + at, false);
      at += stepDur;
    });
  }

  patternRun.timers.push(setTimeout(function () {
    patternRun.active = false;
    toast('Patrón terminado. Ahora hazlo tú con la guitarra.');
    addPractice(1);
    render();
  }, at * 1000 + 200));
}

function stopPattern() {
  patternRun.timers.forEach(clearTimeout);
  patternRun.timers = [];
  patternRun.active = false;
}

function practicePattern(id) {
  state.pattern = id;
  saveState();
  const p = patternById(id);
  toast('Practica «' + p.name + '» a ' + p.bpm + ' BPM. Cuenta en voz alta y mantén el péndulo.');
  render();
}

/* ---------- canciones ---------- */

function songsTab() {
  const cards = SONGS.map(function (song) {
    const record = state.pieces['song-' + song.id];
    const chordChips = song.chords.filter(function (id, i, arr) { return arr.indexOf(id) === i; }).map(function (id) {
      return '<button class="chip tiny-chip" data-action="open-chord" data-id="' + esc(id) + '">' + esc(id) + '</button>';
    }).join('');
    return '<article class="practice-card">' +
      '<div class="spread"><span class="tag green">' + esc(song.level) + '</span><span class="tiny muted">' + icon('music', 12) + ' ♩ = ' + song.bpm + '</span></div>' +
      '<h3>' + esc(song.title) + '</h3>' +
      '<p>' + esc(song.description) + '</p>' +
      '<div class="practice-meta"><span class="tag">' + esc(song.subtitle) + '</span><span class="tag">' + song.chords.length + ' compases</span>' + (record ? '<span class="tag green">' + (record.plays || 1) + ' vez' + ((record.plays || 1) === 1 ? '' : 'es') + '</span>' : '') + '</div>' +
      '<div class="row wrap" style="margin-top:10px">' + chordChips + '</div>' +
      '<div class="practice-actions">' +
        '<button class="btn btn-primary btn-sm" data-action="open-song" data-id="' + esc(song.id) + '">' + icon('play', 14) + 'Practicar</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="listen-song" data-id="' + esc(song.id) + '">' + icon('speaker', 14) + 'Escuchar</button>' +
      '</div>' +
    '</article>';
  }).join('');

  return '<div class="practice-grid">' + cards + '</div>' +
    '<div class="footer-note">Todas las canciones son tradicionales o de dominio público. Empieza lento y sube el tempo solo cuando los cambios suenen limpios.</div>';
}

/* ---------- mástil y riffs ---------- */

function neckTab() {
  const openStrings = [6, 5, 4, 3, 2, 1].map(function (n) {
    const s = stringByNumber(n);
    return '<button class="chip tiny-chip" data-action="string-ref" data-string="' + n + '">' + n + '.ª · ' + esc(s.label) + '</button>';
  }).join('');

  const riffs = RIFFS.map(function (riff) {
    const record = state.pieces['riff-' + riff.id];
    return '<article class="practice-card">' +
      '<div class="spread"><span class="tag">' + esc(riff.level) + '</span><span class="tiny muted">' + icon('clock', 12) + ' ' + riff.minutes + ' min</span></div>' +
      '<h3>' + esc(riff.title) + '</h3>' +
      '<p>' + esc(riff.description) + '</p>' +
      '<div class="practice-meta"><span class="tag">' + icon('music', 12) + ' ♩ = ' + riff.bpm + '</span><span class="tag">' + riff.notes.length + ' notas</span>' + (record ? '<span class="tag green">Récord ' + record.best + '%</span>' : '') + '</div>' +
      '<div class="practice-actions">' +
        '<button class="btn btn-primary btn-sm" data-action="open-riff" data-id="' + esc(riff.id) + '">' + icon('target', 14) + 'Practicar</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="listen-riff" data-id="' + esc(riff.id) + '">' + icon('speaker', 14) + 'Escuchar</button>' +
      '</div>' +
    '</article>';
  }).join('');

  return '' +
    '<div class="card">' +
      '<div class="spread"><span class="tag">' + icon('neck', 13) + ' Mástil libre</span>' +
      '<button class="btn btn-soft btn-sm" data-action="nav-tab" data-view="acordes" data-tab="escalas">Escalas</button></div>' +
      '<div class="neck-box" style="margin-top:10px">' + fretboardSvg({ labels: true }) + '</div>' +
      '<div class="neck-readout" id="fretReadout"><strong>—</strong><span>Toca cualquier traste para oír la nota y ver su nombre.</span></div>' +
      '<div class="row wrap" style="margin-top:10px">' + openStrings + '</div>' +
      '<p class="tiny muted" style="margin-top:8px">La 1.ª cuerda es la más aguda (e) y la 6.ª la más grave (E). El traste 12 repite la nota al aire, una octava más arriba.</p>' +
    '</div>' +

    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Riffs guiados</p><h2>Nota por nota</h2></div><span class="tag">' + RIFFS.length + ' ejercicios</span></div>' +
      '<div class="practice-grid">' + riffs + '</div>' +
      '<div class="footer-note">Pulsa «Practicar» y toca la nota marcada en el mástil de la app. La precisión y el récord se guardan en este dispositivo.</div>' +
    '</div>';
}

function playOpenString(n) {
  const s = stringByNumber(n);
  pluck(s.midi, 0, { gain: 0.26 });
  const readout = document.getElementById('fretReadout');
  if (readout) readout.innerHTML = '<strong>' + noteLabel(s.midi) + '</strong><span>' + s.n + '.ª cuerda al aire</span>';
}

/* ---------- más herramientas ---------- */

function moreTab() {
  return '' +
    '<div class="tool-grid">' +
      '<button class="tool-card" data-action="open-quiz"><span class="tool-icon">' + icon('quiz', 20) + '</span><strong>Quiz de guitarra</strong><span>10 preguntas para repasar</span></button>' +
      '<button class="tool-card" data-action="nav-tab" data-view="practica" data-tab="afinador"><span class="tool-icon">' + icon('tuner', 20) + '</span><strong>Afinador</strong><span>Referencias y micrófono</span></button>' +
      '<button class="tool-card" data-action="nav-tab" data-view="practica" data-tab="ritmo"><span class="tool-icon">' + icon('metronome', 20) + '</span><strong>Metrónomo</strong><span>Pulso de 40 a 208 BPM</span></button>' +
      '<button class="tool-card" data-action="open-about"><span class="tool-icon">' + icon('book', 20) + '</span><strong>Fuentes y acerca de</strong><span>Cómo se elaboró este método</span></button>' +
      '<button class="tool-card" data-action="nav" data-view="acordes"><span class="tool-icon">' + icon('chord', 20) + '</span><strong>Biblioteca de acordes</strong><span>39 formas con diagramas</span></button>' +
      '<button class="tool-card" data-action="nav" data-view="progreso"><span class="tool-icon">' + icon('target', 20) + '</span><strong>Mi progreso</strong><span>Minutos, rachas y récords</span></button>' +
    '</div>' +

    '<div class="card" style="margin-top:12px">' +
      '<div class="spread"><span class="tag">' + icon('star', 13) + ' Tu récord</span><span class="tag green">Cambios</span></div>' +
      '<div class="stat-grid" style="margin-top:12px">' +
        '<div class="stat"><strong>' + (state.changesBest || 0) + '</strong><span>Mejor minuto</span></div>' +
        '<div class="stat"><strong>' + (state.changesPlays || 0) + '</strong><span>Retos</span></div>' +
        '<div class="stat"><strong>' + (state.tunerUses || 0) + '</strong><span>Afinaciones</span></div>' +
        '<div class="stat"><strong>' + (state.quizBest || 0) + '/10</strong><span>Mejor quiz</span></div>' +
      '</div>' +
    '</div>' +

    '<div class="card flat" style="margin-top:12px">' +
      '<strong style="font-size:13.5px">' + icon('info', 14) + ' Cómo usar la app</strong>' +
      '<p class="small" style="margin-top:6px;line-height:1.55">Todo se guarda en este dispositivo, sin cuentas ni conexión. Puedes borrar tu progreso desde la pestaña Progreso. Los sonidos se generan con el audio del navegador: no hay archivos de música.</p>' +
      '<button class="btn btn-ghost btn-sm" style="margin-top:10px" data-action="nav" data-view="progreso">' + icon('target', 15) + 'Ver mi progreso</button>' +
    '</div>';
}

/* ---------- hidratación ---------- */

function hydratePractice() {
  const tab = PRACTICE_TABS.indexOf(state.practiceTab) >= 0 ? state.practiceTab : 'afinador';
  if (tab === 'afinador') {
    const auto = document.getElementById('tunerAuto');
    if (auto) {
      auto.classList.toggle('active', !tuner.target);
      auto.setAttribute('aria-pressed', tuner.target ? 'false' : 'true');
    }
    document.querySelectorAll('[data-action="tuner-string"]').forEach(function (btn) {
      const active = Number(btn.dataset.string) === tuner.target;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }
  if (tab === 'acordes') updateTrainerUI();
  if (tab === 'ritmo') updateMetroUI();
}

/* ---------- rutina guiada ---------- */

const routineState = { index: 0, remain: 0, timer: null, running: false };

function startRoutine() {
  const done = routineDoneToday();
  let index = ROUTINE.findIndex(function (s) { return done.indexOf(s.id) < 0; });
  if (index < 0) index = 0;
  openRoutine(index);
}

function openRoutine(index) {
  stopRoutineTimer();
  stopTuner();
  stopTrainer();
  stopMetronome();
  stopPattern();
  stopSong();
  stopRiffPractice();
  routineState.index = clamp(Number(index) || 0, 0, ROUTINE.length - 1);
  routineState.remain = ROUTINE[routineState.index].minutes * 60;
  openSheet(routineSheetHtml());
  updateRoutineClock();
  routineState.timer = setInterval(function () {
    routineState.remain--;
    if (routineState.remain <= 0) {
      completeRoutineStep(routineState.index);
      advanceRoutine();
    } else {
      updateRoutineClock();
    }
  }, 1000);
  routineState.running = true;
}

function routineSheetHtml() {
  const step = ROUTINE[routineState.index];
  const done = routineDoneToday();
  const complete = done.indexOf(step.id) >= 0;
  return '' +
    '<div class="spread">' +
      '<div><h2 class="sheet-title" id="sheet-title">Paso ' + (routineState.index + 1) + ' de ' + ROUTINE.length + '</h2>' +
      '<p class="sheet-sub">' + esc(step.title) + '</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button>' +
    '</div>' +
    '<div class="player-note" style="margin-top:14px">' +
      '<div class="name" id="routineClock">--:--</div>' +
      '<div class="hint">minutos restantes</div>' +
    '</div>' +
    '<div class="progress" style="margin-top:12px"><span id="routineBar" style="width:100%"></span></div>' +
    '<div class="player-block"><strong>' + icon(step.icon || 'routine', 14) + ' Qué hacer</strong>' +
      '<p>' + esc(step.text) + '</p></div>' +
    (complete ? '<p class="small" style="margin-top:10px;color:var(--green)">' + icon('check', 14) + ' Ya marcaste este paso hoy.</p>' : '') +
    '<div class="player-controls" style="flex-wrap:wrap">' +
      '<button class="btn btn-primary" data-action="routine-next">' + (routineState.index === ROUTINE.length - 1 ? 'Terminar' : 'Siguiente paso') + ' ' + icon('arrow', 15) + '</button>' +
      '<button class="btn btn-ghost" data-action="nav-tab" data-view="' + esc(step.view || 'practica') + '" data-tab="' + esc(step.tab || 'rutina') + '">Abrir herramienta</button>' +
      '<button class="btn btn-ghost" data-action="close-sheet">Salir</button>' +
    '</div>' +
    '<p class="tiny muted" style="margin-top:10px;text-align:center">Puedes adelantar el paso cuando lo hayas completado.</p>';
}

function updateRoutineClock() {
  const clock = document.getElementById('routineClock');
  const bar = document.getElementById('routineBar');
  if (!clock) return;
  const step = ROUTINE[routineState.index];
  const total = step.minutes * 60;
  const sec = Math.max(0, routineState.remain);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  clock.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  if (bar) bar.style.width = Math.max(0, Math.min(100, (sec / total) * 100)) + '%';
}

function completeRoutineStep(index) {
  const step = ROUTINE[index];
  if (!step) return;
  const key = todayKey();
  const list = state.routine[key] || [];
  if (list.indexOf(step.id) < 0) {
    list.push(step.id);
    state.routine[key] = list;
    addPractice(step.minutes);
    saveState();
  }
}

function advanceRoutine() {
  stopRoutineTimer();
  if (routineState.index >= ROUTINE.length - 1) finishRoutine();
  else openRoutine(routineState.index + 1);
}

function nextRoutine() {
  completeRoutineStep(routineState.index);
  advanceRoutine();
}

function finishRoutine() {
  stopRoutineTimer();
  const done = routineDoneToday();
  const all = done.length >= ROUTINE.length;
  openSheet(
    '<div class="spread"><div><h2 class="sheet-title" id="sheet-title">' + (all ? 'Rutina completada' : 'Buen trabajo') + '</h2>' +
      '<p class="sheet-sub">' + done.length + ' de ' + ROUTINE.length + ' pasos de hoy</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button></div>' +
    '<div class="player-note" style="margin-top:18px"><div class="name" style="font-size:46px">' + icon('check', 46) + '</div></div>' +
    '<div class="player-block" style="margin-top:18px"><strong>¿Y ahora?</strong><p>Bebe agua, suelta los hombros y guarda la guitarra en un lugar seguro. Mañana vuelve a empezar por la afinación: la rutina construye el hábito.</p></div>' +
    '<div class="sheet-actions"><button class="btn btn-primary" data-action="nav" data-view="progreso">Ver mi progreso</button><button class="btn btn-ghost" data-action="close-sheet">Cerrar</button></div>'
  );
}

function stopRoutineTimer() {
  if (routineState.timer) clearInterval(routineState.timer);
  routineState.timer = null;
  routineState.running = false;
}

/* ---------- demos de escala ---------- */

function playScaleDemo() {
  const root = Number(state.scaleRoot);
  const scale = scaleById(state.scaleType);
  const seq = scaleSequence(root, scale);
  if (!seq.length) return;
  playSequence(seq.map(function (m, i) {
    return [m, i === seq.length - 1 ? 1 : 0.5];
  }), 66, { gain: 0.2 });
  addPractice(1);
}

/* ---------- quiz ---------- */

let quizRun = null;

function openQuiz() {
  stopMetronome();
  stopTuner();
  stopTrainer();
  stopSong();
  stopRoutineTimer();
  quizRun = {
    list: shuffle(QUIZ_QUESTIONS).slice(0, 10),
    index: 0,
    score: 0,
    answered: false
  };
  state.quizPlays = (state.quizPlays || 0) + 1;
  saveState();
  renderQuiz();
}

function renderQuiz() {
  const q = quizRun.list[quizRun.index];
  const pct = Math.round((quizRun.index / quizRun.list.length) * 100);
  const letters = ['A', 'B', 'C', 'D'];
  const options = q.options.map(function (opt, i) {
    return '<button class="quiz-option" data-action="quiz-answer" data-index="' + i + '">' + letters[i] + '. ' + esc(opt) + '</button>';
  }).join('');

  openSheet(
    '<div class="spread">' +
      '<div><h2 class="sheet-title" id="sheet-title">Quiz de guitarra</h2>' +
      '<p class="sheet-sub">Pregunta ' + (quizRun.index + 1) + ' de ' + quizRun.list.length + '</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button>' +
    '</div>' +
    '<div class="progress" style="margin-top:12px"><span style="width:' + pct + '%"></span></div>' +
    '<div class="spread" style="margin-top:8px"><span class="quiz-score">Aciertos: ' + quizRun.score + '</span><span class="quiz-score">Mejor: ' + state.quizBest + '/10</span></div>' +
    '<p class="quiz-q" style="margin-top:18px">' + esc(q.q) + '</p>' +
    '<div class="quiz-options" id="quizOptions">' + options + '</div>' +
    '<div class="quiz-feedback" id="quizFeedback"></div>' +
    '<div class="sheet-actions">' +
      '<button class="btn btn-primary" data-action="quiz-next">' + (quizRun.index === quizRun.list.length - 1 ? 'Ver resultado' : 'Siguiente pregunta') + '</button>' +
      '<button class="btn btn-ghost" data-action="close-sheet">Salir</button>' +
    '</div>'
  );
}

function answerQuiz(index) {
  if (!quizRun || quizRun.answered) return;
  const q = quizRun.list[quizRun.index];
  quizRun.answered = true;
  const correct = Number(index) === q.a;
  if (correct) quizRun.score++;

  document.querySelectorAll('.quiz-option').forEach(function (btn, i) {
    btn.disabled = true;
    if (i === q.a) btn.classList.add('correct');
    if (i === Number(index) && !correct) btn.classList.add('wrong');
  });

  const feedback = document.getElementById('quizFeedback');
  if (feedback) {
    feedback.innerHTML = '<strong style="color:' + (correct ? 'var(--green)' : 'var(--rose)') + '">' +
      (correct ? '¡Correcto!' : 'Casi.') + '</strong> ' + esc(q.why);
  }
}

function nextQuiz() {
  if (!quizRun) return;
  if (!quizRun.answered) { toast('Elige una respuesta antes de continuar.'); return; }
  if (quizRun.index >= quizRun.list.length - 1) {
    renderQuizResult();
  } else {
    quizRun.index++;
    quizRun.answered = false;
    renderQuiz();
  }
}

function renderQuizResult() {
  const score = quizRun.score;
  if (score > (state.quizBest || 0)) state.quizBest = score;
  saveState();
  addPractice(3);
  const pct = Math.round((score / quizRun.list.length) * 100);
  const msg = score >= 9 ? 'Excelente. Dominas los fundamentos.' : score >= 7 ? 'Muy bien. Repasa los detalles que fallaron.' : score >= 5 ? 'Buen comienzo. Vuelve a la teoría y prueba otra vez.' : 'No pasa nada: lee los capítulos y repite el quiz.';

  openSheet(
    '<div class="spread"><div><h2 class="sheet-title" id="sheet-title">Resultado del quiz</h2>' +
      '<p class="sheet-sub">' + score + ' de ' + quizRun.list.length + ' respuestas correctas</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button></div>' +
    '<div class="player-note" style="margin-top:16px"><div class="name" style="font-size:54px">' + pct + '%</div>' +
      '<div class="hint">' + (score >= 7 ? '¡Buen oído y buena técnica!' : 'La práctica hace al músico') + '</div></div>' +
    '<div class="player-block" style="margin-top:16px"><strong>Qué hacer ahora</strong><p>' + esc(msg) + '</p></div>' +
    '<div class="sheet-actions">' +
      '<button class="btn btn-primary" data-action="open-quiz">Repetir quiz</button>' +
      '<button class="btn btn-ghost" data-action="nav" data-view="teoria">Repasar teoría</button>' +
      '<button class="btn btn-ghost" data-action="close-sheet">Cerrar</button>' +
    '</div>'
  );
}

/* ---------- acerca de y fuentes ---------- */

function openAbout() {
  stopMetronome();
  stopTuner();
  stopTrainer();
  stopSong();
  stopRoutineTimer();
  const sources = SOURCES.map(function (s) {
    return '<a class="source-item" href="' + esc(s.url) + '" target="_blank" rel="noopener">' +
      '<strong>' + esc(s.title) + '</strong><span>' + esc(s.note) + '</span></a>';
  }).join('');

  openSheet(
    '<div class="spread"><div><h2 class="sheet-title" id="sheet-title">Acerca de este método</h2>' +
      '<p class="sheet-sub">Hecho para aprender en casa, sin conexión</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button></div>' +
    '<div class="sheet-body">' +
      '<p class="small" style="line-height:1.6">Esta app reúne lo esencial para empezar con la guitarra: el mapa del mástil, afinación, acordes, ritmo, escalas y una rutina diaria de quince minutos. El sonido de la guitarra se sintetiza en el momento con el audio del navegador, así que no necesita archivos de sonido ni conexión.</p>' +
      '<div class="card flat" style="margin-top:12px"><strong style="font-size:13px">' + icon('star', 14) + ' Principio rector</strong>' +
        '<p class="small" style="margin-top:5px;line-height:1.55">Primero la comodidad, después la velocidad. Un acorde limpio y relajado vale más que diez cambios rápidos y tensos.</p></div>' +
      '<h3 style="margin-top:20px;font-size:17px">Fuentes consultadas</h3>' +
      '<div class="source-list" style="margin-top:10px">' + sources + '</div>' +
      '<p class="tiny muted" style="margin-top:16px;line-height:1.5">Las posiciones de acordes y escalas son las convenciones más extendidas; algunos métodos proponen alternativas. Este material es didáctico y no sustituye a un profesor. No se recopilan datos: el progreso se guarda solo en este dispositivo.</p>' +
      '<p class="tiny muted" style="margin-top:8px">Guitarra paso a paso · versión ' + esc(APP_VERSION) + '</p>' +
    '</div>' +
    '<div class="sheet-actions"><button class="btn btn-ghost" data-action="close-sheet">Cerrar</button></div>'
  );
}
