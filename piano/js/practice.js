/* ============================================================
   Piano paso a paso — práctica
   Piano libre, rutina, ejercicios, canciones, metrónomo y quiz.
   ============================================================ */
'use strict';

/* ---------- vista de práctica ---------- */

function renderPractice() {
  const route = currentRoute();
  const tabs = ['piano', 'rutina', 'ejercicios', 'canciones', 'herramientas'];
  if (tabs.indexOf(route.arg) >= 0) state.practiceTab = route.arg;
  const tab = tabs.indexOf(state.practiceTab) >= 0 ? state.practiceTab : 'piano';

  if (tab !== 'herramientas') stopMetronome();

  let content = '';
  if (tab === 'piano') content = pianoTab();
  else if (tab === 'rutina') content = routineTab();
  else if (tab === 'ejercicios') content = exercisesTab();
  else if (tab === 'canciones') content = songsTab();
  else content = toolsTab();

  const labels = { piano: 'Piano', rutina: 'Rutina', ejercicios: 'Ejercicios', canciones: 'Canciones', herramientas: 'Herramientas' };
  const segmented = tabs.map(function (t) {
    return '<button class="' + (t === tab ? 'active' : '') + '" data-action="practice-tab" data-tab="' + t + '">' + labels[t] + '</button>';
  }).join('');

  return '' +
    '<div><p class="eyebrow">Práctica</p><h1>Tu sesión de hoy</h1>' +
    '<p class="lead" style="margin-top:10px">Quince minutos bien usados cambian más que una hora sin foco. Calienta, trabaja una dificultad y termina con música.</p></div>' +
    '<div class="segmented" style="margin-top:16px">' + segmented + '</div>' +
    '<div class="section">' + content + '</div>';
}

function pianoTab() {
  const start = pianoStart();
  const end = pianoEnd();
  return '' +
    '<div class="card piano-card">' +
      '<div class="piano-toolbar">' +
        '<div class="octave-ctl">' +
          '<button class="icon-btn" data-action="octave-down" aria-label="Bajar una octava">' + icon('left', 18) + '</button>' +
          '<span class="octave-label">' + noteLabel(start) + ' – ' + noteLabel(end) + '</span>' +
          '<button class="icon-btn" data-action="octave-up" aria-label="Subir una octava">' + icon('right', 18) + '</button>' +
        '</div>' +
        '<div class="row wrap" style="gap:6px">' +
          '<button class="chip' + (Number(state.range) === 1 ? ' active' : '') + '" data-action="range" data-range="1">1 octava</button>' +
          '<button class="chip' + (Number(state.range) === 2 ? ' active' : '') + '" data-action="range" data-range="2">2 octavas</button>' +
        '</div>' +
      '</div>' +
      keyboardHtml({ start: start, end: end }) +
      '<div class="piano-actions">' +
        '<button class="chip' + (state.labels ? ' active' : '') + '" data-action="toggle-labels" aria-pressed="' + state.labels + '">' + icon('book', 13) + ' Nombres</button>' +
        '<button class="chip' + (sustainOn ? ' active' : '') + '" data-action="sustain" aria-pressed="' + sustainOn + '">' + icon('pedal', 13) + ' Pedal</button>' +
        '<button class="chip" data-action="connect-midi">' + icon('midi', 13) + ' MIDI</button>' +
        '<span class="piano-now" id="nowPlaying">—</span>' +
      '</div>' +
      '<div class="piano-status"><span class="tiny muted" id="midiStatus">—</span><span class="tiny muted">A4 = 440 Hz · sonido sintetizado</span></div>' +
    '</div>' +

    '<div class="card flat" style="margin-top:12px">' +
      '<strong style="font-size:13.5px">' + icon('finger', 14) + ' Cómo tocar con el computador</strong>' +
      '<div class="keymap">' +
        '<div><span class="keymap-label">Blancas</span><div class="keycap-row"><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><kbd>F</kbd><kbd>G</kbd><kbd>H</kbd><kbd>J</kbd><kbd>K</kbd></div></div>' +
        '<div><span class="keymap-label">Negras</span><div class="keycap-row"><kbd>W</kbd><kbd>E</kbd><kbd>T</kbd><kbd>Y</kbd><kbd>U</kbd><kbd>O</kbd><kbd>P</kbd></div></div>' +
      '</div>' +
      '<p class="small muted" style="margin-top:8px">A–K tocan Do–Do de la octava visible. Mantén <kbd>Mayús</kbd> para el pedal. También puedes conectar un teclado MIDI por USB.</p>' +
    '</div>' +

    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Ideas</p><h2>Qué tocar ahora</h2></div></div>' +
      '<div class="tool-grid">' +
        '<button class="tool-card" data-action="nav-tab" data-view="practica" data-tab="ejercicios"><span class="tool-icon">' + icon('finger', 20) + '</span><strong>Un ejercicio</strong><span>Cinco dedos, escalas y arpegios guiados</span></button>' +
        '<button class="tool-card" data-action="nav-tab" data-view="practica" data-tab="canciones"><span class="tool-icon">' + icon('music', 20) + '</span><strong>Una canción</strong><span>Melodías tradicionales para aplicar lo aprendido</span></button>' +
        '<button class="tool-card" data-action="open-reading"><span class="tool-icon">' + icon('staff', 20) + '</span><strong>Leer una nota</strong><span>10 preguntas para entrenar la vista</span></button>' +
        '<button class="tool-card" data-action="nav-tab" data-view="tecnica"><span class="tool-icon">' + icon('scale', 20) + '</span><strong>Escalas</strong><span>Digitación y notas de cada tonalidad</span></button>' +
      '</div>' +
    '</div>' +
    '<div class="footer-note">Empieza suave. Si el sonido satura, baja el volumen del dispositivo o del sistema.</div>';
}

function routineTab() {
  const done = routineDoneToday();
  const pct = Math.round((done.length / ROUTINE.length) * 100);
  const steps = ROUTINE.map(function (step, i) {
    const complete = done.indexOf(step.id) >= 0;
    return '<button class="routine-step" data-action="routine-step" data-index="' + i + '" style="width:100%;text-align:left;background:none;border-radius:8px">' +
      '<span class="num">' + (complete ? icon('check', 13) : (i + 1)) + '</span>' +
      '<span><strong>' + esc(step.title) + '</strong><span>' + esc(step.text) + '</span></span>' +
      '<span class="mins">' + step.minutes + ' min</span>' +
    '</button>';
  }).join('');

  return '' +
    '<div class="card routine-card">' +
      '<div class="spread" style="margin-bottom:6px">' +
        '<div><p class="eyebrow">Rutina diaria</p><h2 style="font-size:22px;margin-top:4px">15 minutos</h2>' +
        '<p class="small muted" style="margin-top:4px">' + done.length + ' de ' + ROUTINE.length + ' pasos completados hoy</p></div>' +
        '<div class="ring" style="--value:' + pct + '"><div><strong>' + pct + '%</strong><small>hoy</small></div></div>' +
      '</div>' +
      '<div class="progress" style="margin-bottom:6px"><span style="width:' + pct + '%"></span></div>' +
      steps +
      '<button class="btn btn-primary btn-block" style="margin-top:12px" data-action="start-routine">' + icon('play', 17) + 'Empezar la rutina guiada</button>' +
      '<p class="tiny muted" style="margin-top:8px;text-align:center">La app te avisa al terminar cada paso. Puedes adelantar o repetir.</p>' +
    '</div>' +
    '<div class="card flat" style="margin-top:12px">' +
      '<strong style="font-size:13.5px">' + icon('star', 14) + ' Antes de empezar</strong>' +
      '<p class="small" style="margin-top:6px;line-height:1.55">Ajusta el banco, apoya los pies, deja los hombros abajo y prueba el volumen con una nota suave. Si apareció dolor en manos o espalda, para y corrige la postura.</p>' +
    '</div>';
}

function exercisesTab() {
  const cards = EXERCISES.map(function (ex) {
    const record = state.pieces[ex.id];
    return '<article class="practice-card">' +
      '<div class="spread"><span class="tag">' + esc(ex.level) + '</span><span class="tiny muted">' + icon('clock', 12) + ' ' + ex.minutes + ' min</span></div>' +
      '<h3>' + esc(ex.title) + '</h3>' +
      '<p>' + esc(ex.description) + '</p>' +
      '<div class="practice-meta"><span class="tag">' + icon('music', 12) + ' ♩ = ' + ex.bpm + '</span><span class="tag">Mano ' + esc(ex.hand.toLowerCase()) + '</span>' + (record ? '<span class="tag green">Récord ' + record.best + '%</span>' : '') + '</div>' +
      '<div class="practice-actions">' +
        '<button class="btn btn-primary btn-sm" data-action="open-exercise" data-id="' + esc(ex.id) + '">' + icon('play', 14) + 'Practicar</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="listen-exercise" data-id="' + esc(ex.id) + '">' + icon('speaker', 14) + 'Escuchar</button>' +
      '</div>' +
    '</article>';
  }).join('');

  return '<div class="practice-grid">' + cards + '</div>' +
    '<div class="footer-note">Si un ejercicio te sale perfecto tres veces seguidas, sube 4 BPM. Si falla, baja 8.</div>';
}

function songsTab() {
  const cards = SONGS.map(function (song) {
    const record = state.pieces[song.id];
    return '<article class="practice-card">' +
      '<div class="spread"><span class="tag green">' + esc(song.level) + '</span><span class="tiny muted">' + icon('music', 12) + ' ♩ = ' + song.bpm + '</span></div>' +
      '<h3>' + esc(song.title) + '</h3>' +
      '<p>' + esc(song.description) + '</p>' +
      '<div class="practice-meta"><span class="tag">' + esc(song.subtitle) + '</span><span class="tag">' + song.notes.length + ' notas</span>' + (record ? '<span class="tag green">' + record.best + '%</span>' : '') + '</div>' +
      '<div class="practice-actions">' +
        '<button class="btn btn-primary btn-sm" data-action="open-song" data-id="' + esc(song.id) + '">' + icon('play', 14) + 'Practicar</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="listen-song" data-id="' + esc(song.id) + '">' + icon('speaker', 14) + 'Escuchar</button>' +
      '</div>' +
    '</article>';
  }).join('');

  return '<div class="practice-grid">' + cards + '</div>' +
    '<div class="footer-note">Todas las melodías son tradicionales o de dominio público. Empieza lento y sube el tempo solo cuando suene limpio.</div>';
}

function toolsTab() {
  const dots = [];
  for (let i = 0; i < state.beats; i++) {
    dots.push('<span class="metro-dot' + (i === 0 ? ' accent' : '') + '"></span>');
  }
  const beatButtons = [2, 3, 4, 6].map(function (n) {
    return '<button class="chip' + (state.beats === n ? ' active' : '') + '" data-action="beats" data-beats="' + n + '" aria-pressed="' + (state.beats === n) + '">' + n + ' tiempos</button>';
  }).join('');

  return '' +
    '<div class="card metro">' +
      '<div class="spread"><span class="tag">' + icon('metronome', 13) + ' Metrónomo</span><span class="tag green">A = 440 Hz</span></div>' +
      '<div class="metro-bpm" style="margin-top:14px"><span id="bpmValue">' + state.bpm + '</span><small> BPM</small></div>' +
      '<div class="metro-beats" id="metroBeats">' + dots.join('') + '</div>' +
      '<input type="range" id="bpmRange" min="40" max="208" step="1" value="' + state.bpm + '" aria-label="Tempo en pulsaciones por minuto">' +
      '<div class="row wrap" style="justify-content:center;gap:6px;margin-top:4px">' + beatButtons + '<button class="chip" data-action="tap-tempo">' + icon('clock', 13) + ' Tap tempo</button></div>' +
      '<button class="btn btn-primary btn-block" id="metroBtn" data-action="metro-toggle" style="margin-top:12px">' + icon('play', 17) + 'Iniciar metrónomo</button>' +
      '<p class="tiny muted" style="margin-top:8px">El primer pulso del compás suena distinto. Empieza lento: 60–72 BPM.</p>' +
    '</div>' +

    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Más</p><h2>Otras herramientas</h2></div></div>' +
      '<div class="tool-grid">' +
        '<button class="tool-card" data-action="open-quiz"><span class="tool-icon">' + icon('quiz', 20) + '</span><strong>Quiz de teoría</strong><span>10 preguntas para repasar</span></button>' +
        '<button class="tool-card" data-action="open-reading"><span class="tool-icon">' + icon('staff', 20) + '</span><strong>Juego de lectura</strong><span>Identifica 10 notas en el pentagrama</span></button>' +
        '<button class="tool-card" data-action="open-about"><span class="tool-icon">' + icon('book', 20) + '</span><strong>Fuentes y acerca de</strong><span>Cómo se elaboró este método</span></button>' +
        '<button class="tool-card" data-action="nav-tab" data-view="practica" data-tab="piano"><span class="tool-icon">' + icon('piano', 20) + '</span><strong>Piano libre</strong><span>Toca lo que quieras, sin partitura</span></button>' +
      '</div>' +
    '</div>';
}

function hydratePractice() {
  updateMidiUi();
  if (state.practiceTab === 'herramientas') updateMetroUI();
  const now = document.getElementById('nowPlaying');
  if (now) now.textContent = '—';
}

/* ---------- metrónomo ---------- */

let metroTimer = null;
let metroOn = false;
let metroBeat = 0;
let metroNext = 0;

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

function metroClick(when, accent) {
  const c = audioCtx();
  if (!c) return;
  const t = when == null ? c.currentTime : when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'square';
  o.frequency.value = accent ? 1640 : 980;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(accent ? 0.09 : 0.05, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  o.connect(g); g.connect(c.destination);
  o.start(t); o.stop(t + 0.06);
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
  const bpm = clamp(Math.round(Number(value) || 72), 40, 208);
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
    b.setAttribute('aria-pressed', active);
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
  stopPlayback();
  stopMetronome();
  stopGuided();
  stopReading();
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
    '<div class="player-block" style="margin-top:18px"><strong>¿Y ahora?</strong><p>Bebe agua, suelta los hombros y guarda el piano cerrado. Mañana vuelve a empezar por la postura y una nota larga: la rutina construye el hábito.</p></div>' +
    '<div class="sheet-actions"><button class="btn btn-primary" data-action="nav" data-view="progreso">Ver mi progreso</button><button class="btn btn-ghost" data-action="close-sheet">Cerrar</button></div>'
  );
}

function stopRoutineTimer() {
  if (routineState.timer) clearInterval(routineState.timer);
  routineState.timer = null;
  routineState.running = false;
}

/* ---------- piezas ---------- */

function openExercise(id, autoplay) {
  const ex = exerciseById(id);
  if (!ex) return;
  openPiece({
    id: ex.id,
    title: ex.title,
    subtitle: ex.subtitle + ' · ' + ex.level,
    level: ex.level,
    bpm: ex.bpm,
    minutes: ex.minutes,
    description: ex.description,
    tip: ex.tip,
    notes: ex.notes,
    fingers: ex.fingers,
    hand: ex.hand,
    kind: 'exercise'
  });
  if (autoplay) playDemo();
}

function openSong(id, autoplay) {
  const song = songById(id);
  if (!song) return;
  openPiece({
    id: song.id,
    title: song.title,
    subtitle: song.subtitle,
    level: song.level,
    bpm: song.bpm,
    minutes: song.minutes,
    description: song.description,
    tip: song.tip,
    notes: song.notes,
    kind: 'song'
  });
  if (autoplay) playDemo();
}

/* ---------- demostraciones de técnica ---------- */

function playPositionDemo(id) {
  const pos = positionById(id);
  const seq = pos.notes.concat(pos.notes.slice(0, -1).reverse()).map(function (m) { return [m, 0.7]; });
  playSequence(seq, 80, {
    gain: 0.18,
    onEnd: function () { addPractice(1); }
  });
  toast('Posición de ' + pos.name + ': un dedo por tecla.');
}

function playScaleDemo(id) {
  const sc = scaleById(id);
  const up = sc.notes.map(function (m) { return [m, 0.55]; });
  const down = sc.notes.slice(0, -1).reverse().map(function (m) { return [m, 0.55]; });
  playSequence(up.concat(down), 84, {
    gain: 0.17,
    onEnd: function () { addPractice(1); }
  });
  toast(sc.title + ' · ' + sc.keySig);
}

function playArpeggioDemo(id) {
  const arp = arpeggioById(id);
  const up = arp.notes.map(function (m) { return [m, 0.7]; });
  const down = arp.notes.slice(0, -1).reverse().map(function (m) { return [m, 0.7]; });
  playSequence(up.concat(down), 80, {
    gain: 0.17,
    onEnd: function () { addPractice(1); }
  });
  toast('Arpegio de ' + arp.title + '.');
}

function playChordDemo(id) {
  const chord = chordById(id);
  playSequence([[chord.notes, 2]], 60, {
    gain: 0.15,
    onEnd: function () { addPractice(1); }
  });
  toast(chord.title + ' · ' + chord.formula);
}

/* ---------- quiz ---------- */

let quizRun = null;

function openQuiz() {
  stopMetronome();
  stopPlayback();
  stopGuided();
  stopReading();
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
      '<div><h2 class="sheet-title" id="sheet-title">Quiz de piano</h2>' +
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
  stopPlayback();
  stopGuided();
  stopReading();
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
      '<p class="small" style="line-height:1.6">Esta app reúne lo esencial para empezar con el piano: el mapa del teclado, lectura, ritmo, escalas, acordes y una rutina diaria de quince minutos. El piano se sintetiza en el momento con el audio del navegador, así que no necesita archivos de sonido ni conexión.</p>' +
      '<div class="card flat" style="margin-top:12px"><strong style="font-size:13px">' + icon('star', 14) + ' Principio rector</strong>' +
        '<p class="small" style="margin-top:5px;line-height:1.55">Primero la comodidad, después la velocidad. Una nota limpia y relajada vale más que diez notas rápidas y tensas.</p></div>' +
      '<h3 style="margin-top:20px;font-size:17px">Fuentes consultadas</h3>' +
      '<div class="source-list" style="margin-top:10px">' + sources + '</div>' +
      '<p class="tiny muted" style="margin-top:16px;line-height:1.5">Las digitaciones son las convenciones más extendidas; algunos métodos proponen alternativas. Este material es didáctico y no sustituye a un profesor. No se recopilan datos: el progreso se guarda solo en este dispositivo.</p>' +
      '<p class="tiny muted" style="margin-top:8px">Piano paso a paso · versión ' + esc(APP_VERSION) + '</p>' +
    '</div>' +
    '<div class="sheet-actions"><button class="btn btn-ghost" data-action="close-sheet">Cerrar</button></div>'
  );
}
