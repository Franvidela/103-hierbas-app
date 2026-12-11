/* ============================================================
   Flauta Traversa · Método — práctica
   Rutina guiada, ejercicios, canciones, metrónomo, afinador y quiz.
   ============================================================ */
'use strict';

/* ---------- vista de práctica ---------- */

function renderPractice() {
  const route = currentRoute();
  const tabs = ['rutina', 'ejercicios', 'canciones', 'herramientas'];
  if (tabs.indexOf(route.arg) >= 0) state.practiceTab = route.arg;
  const tab = tabs.indexOf(state.practiceTab) >= 0 ? state.practiceTab : 'rutina';

  if (tab !== 'herramientas') {
    stopMetronome();
    stopTuner();
  }

  let content = '';
  if (tab === 'rutina') content = routineTab();
  else if (tab === 'ejercicios') content = exercisesTab();
  else if (tab === 'canciones') content = songsTab();
  else content = toolsTab();

  const segmented = tabs.map(function (t) {
    const label = t === 'rutina' ? 'Rutina' : t === 'ejercicios' ? 'Ejercicios' : t === 'canciones' ? 'Canciones' : 'Herramientas';
    return '<button class="' + (t === tab ? 'active' : '') + '" data-action="practice-tab" data-tab="' + t + '">' + label + '</button>';
  }).join('');

  return '' +
    '<div><p class="eyebrow">Práctica</p><h1>Tu sesión de hoy</h1>' +
    '<p class="lead" style="margin-top:10px">Quince minutos bien usados cambian más que una hora sin foco. Empieza por el sonido y termina con música.</p></div>' +
    '<div class="segmented" style="margin-top:16px">' + segmented + '</div>' +
    '<div class="section">' + content + '</div>';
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
      '<p class="tiny muted" style="margin-top:8px;text-align:center">La app te avisa al terminar cada paso. Puedes saltar o repetir.</p>' +
    '</div>' +
    '<div class="card flat" style="margin-top:12px">' +
      '<strong style="font-size:13.5px">' + icon('star', 14) + ' Antes de empezar</strong>' +
      '<p class="small" style="margin-top:6px;line-height:1.55">Monta la flauta con cuidado, revisa que las llaves se muevan y toca unos segundos solo con la cabeza. Si apareció un dolor en manos o cuello, para y corrige la postura.</p>' +
    '</div>';
}

function exercisesTab() {
  const cards = EXERCISES.map(function (ex) {
    return '<article class="practice-card">' +
      '<div class="spread"><span class="tag">' + esc(ex.level) + '</span><span class="tiny muted">' + icon('clock', 12) + ' ' + ex.minutes + ' min</span></div>' +
      '<h3>' + esc(ex.title) + '</h3>' +
      '<p>' + esc(ex.description) + '</p>' +
      '<div class="practice-meta"><span class="tag">' + icon('music', 12) + ' ♩ = ' + ex.bpm + '</span><span class="tag">' + ex.notes.length + ' notas</span><span class="tag">' + esc(ex.subtitle) + '</span></div>' +
      '<div class="practice-actions">' +
        '<button class="btn btn-primary btn-sm" data-action="open-exercise" data-id="' + esc(ex.id) + '">' + icon('play', 14) + 'Practicar</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="play-exercise" data-id="' + esc(ex.id) + '">' + icon('speaker', 14) + 'Escuchar</button>' +
      '</div>' +
    '</article>';
  }).join('');

  return '<div class="practice-grid">' + cards + '</div>' +
    '<div class="footer-note">Consejo: practica cada ejercicio sin pedal de aire. Si te quedas sin reserva, para y respira.</div>';
}

function songsTab() {
  const cards = SONGS.map(function (song) {
    return '<article class="practice-card">' +
      '<div class="spread"><span class="tag green">' + esc(song.level) + '</span><span class="tiny muted">' + icon('music', 12) + ' ♩ = ' + song.tempo + '</span></div>' +
      '<h3>' + esc(song.title) + '</h3>' +
      '<p>' + esc(song.description) + '</p>' +
      '<div class="practice-meta"><span class="tag">' + esc(song.subtitle) + '</span><span class="tag">' + Math.round(song.notes.length / 2) + ' compases</span></div>' +
      '<div class="practice-actions">' +
        '<button class="btn btn-primary btn-sm" data-action="open-song" data-id="' + esc(song.id) + '">' + icon('play', 14) + 'Practicar</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="play-song" data-id="' + esc(song.id) + '">' + icon('speaker', 14) + 'Escuchar</button>' +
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
      '<div class="row wrap" style="justify-content:center;gap:6px;margin-top:4px">' + beatButtons + '</div>' +
      '<button class="btn btn-primary btn-block" id="metroBtn" data-action="metro-toggle" style="margin-top:12px">' + icon('play', 17) + 'Iniciar metrónomo</button>' +
      '<p class="tiny muted" style="margin-top:8px">El primer pulso del compás suena distinto. Empieza lento: 60–72 BPM.</p>' +
    '</div>' +

    '<div class="card tuner" style="margin-top:12px">' +
      '<div class="spread"><span class="tag">' + icon('tuner', 13) + ' Afinador</span><span class="tag green" id="tunerMode">Micrófono</span></div>' +
      '<div class="tuner-note" id="tunerNote" style="margin-top:12px">—</div>' +
      '<div class="tuner-hz" id="tunerHz">Pulsa «Encender micrófono» y toca una nota larga</div>' +
      '<div class="tuner-bar"><span class="tuner-center"></span><span class="tuner-needle" id="tunerNeedle" style="left:50%"></span></div>' +
      '<div class="spread"><span class="tuner-cents" id="tunerCents">0 cents</span><span class="tuner-status" id="tunerStatus">Detenido</span></div>' +
      '<button class="btn btn-primary btn-block" id="tunerBtn" data-action="tuner-toggle" style="margin-top:10px">' + icon('mic', 17) + 'Encender micrófono</button>' +
      '<p class="tiny muted" style="margin-top:8px">El micrófono solo se usa mientras el afinador está encendido. Toca notas largas y estables.</p>' +
    '</div>' +

    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Más</p><h2>Otras herramientas</h2></div></div>' +
      '<div class="tool-grid">' +
        '<button class="tool-card" data-action="open-quiz"><span class="tool-icon">' + icon('quiz', 20) + '</span><strong>Quiz de técnica</strong><span>10 preguntas para repasar</span></button>' +
        '<button class="tool-card" data-action="open-about"><span class="tool-icon">' + icon('book', 20) + '</span><strong>Fuentes y acerca de</strong><span>Cómo se elaboró este método</span></button>' +
      '</div>' +
    '</div>';
}

function hydratePractice() {
  if (state.practiceTab === 'herramientas') {
    updateMetroUI();
    updateTunerButton();
  }
}

/* ---------- metrónomo ---------- */

let metroTimer = null;
let metroOn = false;
let metroBeat = 0;

function startMetronome() {
  if (metroOn) return;
  audioCtx();
  metroOn = true;
  metroBeat = 0;
  tickMetronome();
  metroTimer = setInterval(tickMetronome, 60000 / state.bpm);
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

function tickMetronome() {
  click(metroBeat === 0);
  document.querySelectorAll('.metro-dot').forEach(function (dot, i) {
    dot.classList.toggle('on', i === metroBeat);
  });
  metroBeat = (metroBeat + 1) % state.beats;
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
  const bpm = Math.min(208, Math.max(40, Math.round(Number(value) || 72)));
  state.bpm = bpm;
  saveState();
  const label = document.getElementById('bpmValue');
  if (label) label.textContent = bpm;
  if (metroOn) {
    clearInterval(metroTimer);
    metroTimer = setInterval(tickMetronome, 60000 / bpm);
  }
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
  if (metroOn) {
    clearInterval(metroTimer);
    metroTimer = setInterval(tickMetronome, 60000 / state.bpm);
  }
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
  stopTuner();
  routineState.index = Math.max(0, Math.min(ROUTINE.length - 1, Number(index) || 0));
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
  if (routineState.index >= ROUTINE.length - 1) {
    finishRoutine();
  } else {
    openRoutine(routineState.index + 1);
  }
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
    '<div class="player-block" style="margin-top:18px"><strong>¿Y ahora?</strong><p>Bebe agua, relaja los hombros y guarda la flauta limpia. Mañana vuelve a empezar por el sonido: la rutina construye el hábito.</p></div>' +
    '<div class="sheet-actions"><button class="btn btn-primary" data-action="nav" data-view="progreso">Ver mi progreso</button><button class="btn btn-ghost" data-action="close-sheet">Cerrar</button></div>'
  );
}

function stopRoutineTimer() {
  if (routineState.timer) clearInterval(routineState.timer);
  routineState.timer = null;
  routineState.running = false;
}

/* ---------- ejercicios y canciones ---------- */

function exerciseById(id) {
  return EXERCISES.find(function (e) { return e.id === id; });
}

function songById(id) {
  return SONGS.find(function (s) { return s.id === id; });
}

function playExercise(id, autoplay) {
  const ex = exerciseById(id);
  if (!ex) return;
  stopMetronome();
  stopTuner();
  openPlayer({
    title: ex.title,
    subtitle: ex.subtitle + ' · ' + ex.level,
    bpm: ex.bpm,
    kind: 'exercise',
    kindLabel: 'Ejercicio',
    icon: 'notes',
    description: ex.description + ' ' + ex.tip,
    heading: 'Cómo practicarlo',
    tip: 'Repite sin subir el tempo hasta que el aire y los dedos vayan juntos.'
  }, ex.notes, autoplay);
}

function playSong(id, autoplay) {
  const song = songById(id);
  if (!song) return;
  stopMetronome();
  stopTuner();
  openPlayer({
    title: song.title,
    subtitle: song.subtitle + ' · ♩ = ' + song.tempo,
    bpm: song.tempo,
    kind: 'song',
    kindLabel: 'Canción',
    icon: 'music',
    description: song.description,
    heading: 'Cómo practicarlo',
    tip: song.tip
  }, song.notes, autoplay);
}

/* ---------- afinador ---------- */

let tunerStream = null;
let tunerAnalyser = null;
let tunerBuffer = null;
let tunerRAF = null;
let tunerActive = false;
let micPending = false;

function toggleTuner() {
  if (tunerActive) { stopTuner(); return; }
  if (micPending) return;
  if (window.FlautaAndroid && typeof window.FlautaAndroid.requestMic === 'function') {
    micPending = true;
    setTunerStatus('Pidiendo permiso…', '');
    try { window.FlautaAndroid.requestMic(); } catch (err) { micPending = false; startMic(); }
    return;
  }
  startMic();
}

window.flautaMicPermission = function (ok) {
  micPending = false;
  if (ok) startMic();
  else {
    setTunerStatus('Permiso denegado', '');
    toast('Activa el permiso del micrófono en Ajustes para usar el afinador.');
  }
};

function startMic() {
  if (tunerActive) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    toast('Este dispositivo no permite usar el micrófono desde la app.');
    return;
  }
  setTunerStatus('Conectando…', '');
  navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
  }).then(function (stream) {
    const c = audioCtx();
    if (!c) throw new Error('audio');
    tunerStream = stream;
    const source = c.createMediaStreamSource(stream);
    tunerAnalyser = c.createAnalyser();
    tunerAnalyser.fftSize = 2048;
    tunerAnalyser.smoothingTimeConstant = 0.4;
    source.connect(tunerAnalyser);
    tunerBuffer = new Float32Array(tunerAnalyser.fftSize);
    tunerActive = true;
    updateTunerButton();
    setTunerStatus('Escuchando…', '');
    tunerLoop();
  }).catch(function () {
    tunerActive = false;
    updateTunerButton();
    setTunerStatus('Sin acceso', '');
    toast('No se pudo acceder al micrófono. Revisa el permiso.');
  });
}

function stopTuner() {
  if (tunerRAF) cancelAnimationFrame(tunerRAF);
  tunerRAF = null;
  tunerActive = false;
  if (tunerStream) {
    tunerStream.getTracks().forEach(function (t) { try { t.stop(); } catch (err) {} });
    tunerStream = null;
  }
  tunerAnalyser = null;
  tunerBuffer = null;
  updateTunerButton();
  setTunerStatus('Detenido', '');
  const needle = document.getElementById('tunerNeedle');
  if (needle) needle.style.left = '50%';
  const cents = document.getElementById('tunerCents');
  if (cents) cents.textContent = '0 cents';
}

function updateTunerButton() {
  const btn = document.getElementById('tunerBtn');
  if (!btn) return;
  btn.innerHTML = tunerActive ? icon('stop', 17) + 'Apagar micrófono' : icon('mic', 17) + 'Encender micrófono';
}

function setTunerStatus(text, cls) {
  const el = document.getElementById('tunerStatus');
  if (!el) return;
  el.textContent = text;
  el.className = 'tuner-status' + (cls ? ' ' + cls : '');
}

function tunerLoop() {
  if (!tunerActive || !tunerAnalyser) return;
  tunerAnalyser.getFloatTimeDomainData(tunerBuffer);
  const freq = autoCorrelate(tunerBuffer, tunerAnalyser.context.sampleRate);
  if (freq > 180 && freq < 2400) showTuner(freq);
  else showTunerSilence();
  tunerRAF = requestAnimationFrame(tunerLoop);
}

function autoCorrelate(buf, sampleRate) {
  const n = buf.length;
  let rms = 0;
  for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / n);
  if (rms < 0.008) return -1;

  let start = 0;
  let end = n - 1;
  const threshold = 0.01;
  while (start < n / 2 && Math.abs(buf[start]) < threshold) start++;
  while (end > n / 2 && Math.abs(buf[end]) < threshold) end--;
  const len = end - start;
  if (len < 400) return -1;

  const maxLag = Math.min(600, Math.floor(len / 2));
  let bestLag = -1;
  let bestCorr = 0;

  for (let lag = 20; lag < maxLag; lag++) {
    let corr = 0;
    let e1 = 0;
    let e2 = 0;
    for (let i = 0; i < len - lag; i += 2) {
      const a = buf[start + i];
      const b = buf[start + i + lag];
      corr += a * b;
      e1 += a * a;
      e2 += b * b;
    }
    const norm = Math.sqrt(e1 * e2) || 1;
    const value = corr / norm;
    if (value > bestCorr) { bestCorr = value; bestLag = lag; }
  }

  if (bestLag < 0 || bestCorr < 0.55) return -1;
  return sampleRate / bestLag;
}

function showTuner(freq) {
  const noteEl = document.getElementById('tunerNote');
  const hzEl = document.getElementById('tunerHz');
  const centsEl = document.getElementById('tunerCents');
  const needle = document.getElementById('tunerNeedle');
  if (!noteEl) return;

  const midiFloat = 69 + 12 * Math.log2(freq / 440);
  const midi = Math.round(midiFloat);
  const cents = Math.round((midiFloat - midi) * 100);
  const pc = ((midi % 12) + 12) % 12;
  const oct = Math.floor(midi / 12) - 1;

  noteEl.innerHTML = esc(NOTE_NAMES[pc]) + '<small>' + oct + '</small>';
  if (hzEl) hzEl.textContent = freq.toFixed(1) + ' Hz · ' + (cents > 0 ? '+' : '') + cents + ' cents';
  if (centsEl) centsEl.textContent = (cents > 0 ? '+' : '') + cents + ' cents';
  if (needle) needle.style.left = Math.max(6, Math.min(94, 50 + cents * 0.45)) + '%';

  if (Math.abs(cents) <= 5) setTunerStatus('Afinado', 'ok');
  else if (cents > 5) setTunerStatus('Un poco alto', 'high');
  else setTunerStatus('Un poco bajo', 'low');
}

function showTunerSilence() {
  const hzEl = document.getElementById('tunerHz');
  if (hzEl) hzEl.textContent = 'Toca una nota larga y estable…';
  setTunerStatus('Escuchando…', '');
}

/* ---------- quiz ---------- */

const QUIZ_QUESTIONS = [
  {
    q: '¿Qué parte de la flauta contiene el orificio por el que se sopla?',
    options: ['La cabeza', 'El cuerpo', 'El pie', 'El estuche'],
    a: 0,
    why: 'La cabeza lleva la embocadura y la placa labial; el cuerpo concentra las llaves y el pie completa el registro grave.'
  },
  {
    q: '¿Cuánto debe cubrir el labio inferior el orificio de embocadura?',
    options: ['Todo el orificio', 'Aproximadamente un cuarto', 'La mitad', 'Nada'],
    a: 1,
    why: 'Cubrir cerca de un cuarto deja pasar el chorro de aire y permite que una parte corte el borde.'
  },
  {
    q: 'Para pasar a la octava aguda, lo correcto es…',
    options: ['Soplar mucho más fuerte', 'Apretar los labios', 'Afinar el chorro y aumentar su velocidad', 'Tapar más el orificio'],
    a: 2,
    why: 'La octava sube por la velocidad y el enfoque del aire, no por la cantidad ni por la fuerza.'
  },
  {
    q: '¿Cómo se toca el Si4 (Si del registro medio)?',
    options: ['Solo el pulgar', 'Pulgar e índice izquierdos', 'Toda la mano izquierda', 'Todos los dedos'],
    a: 0,
    why: 'El Si4 es la posición más simple: solo el pulgar sobre la llave de Si.'
  },
  {
    q: '¿Con qué dedo se acciona la llave de Mi♭?',
    options: ['Meñique izquierdo', 'Índice derecho', 'Meñique derecho', 'Pulgar izquierdo'],
    a: 2,
    why: 'La llave de Mi♭ está bajo el meñique derecho, junto a las llaves de Do♯ y Do grave.'
  },
  {
    q: '¿Qué error describe mejor «sonreír» al tocar?',
    options: ['Estirar los labios y cerrar el sonido', 'Mantener las mejillas firmes', 'Respirar por la nariz', 'Levantar los codos'],
    a: 0,
    why: 'Sonreír estira los labios y reduce la abertura; hay que volver a una forma relajada, como al decir «pu».'
  },
  {
    q: '¿Qué mano queda más cerca de la embocadura?',
    options: ['La derecha', 'La izquierda', 'Las dos igual', 'Depende de la flauta'],
    a: 1,
    why: 'La mano izquierda va arriba, cerca de la cabeza; la derecha, más abajo, hacia el pie.'
  },
  {
    q: 'La llave de Sol♯ se acciona con…',
    options: ['El meñique izquierdo', 'El pulgar derecho', 'El índice derecho', 'El meñique derecho'],
    a: 0,
    why: 'El meñique izquierdo se ocupa de la llave de Sol♯ y de la palanca de Sib en algunas posiciones.'
  },
  {
    q: '¿Qué hace la lengua al articular «tu»?',
    options: ['Corta el aire por completo', 'Interrumpe suavemente el aire sin bloquearlo', 'Aumenta la presión', 'Cambia la digitación'],
    a: 1,
    why: 'La articulación es un toque suave que separa las notas; la columna de aire sigue fluyendo.'
  },
  {
    q: 'Si una nota del registro agudo chirría, conviene…',
    options: ['Soplar más fuerte', 'Abrir mucho los labios', 'Reducir el aire y afinar el chorro', 'Cambiar de flauta'],
    a: 2,
    why: 'El chirrido suele indicar un chorro demasiado ancho o lento. Menos cantidad y más foco resuelven la mayoría de los casos.'
  }
];

let quizRun = null;

function openQuiz() {
  stopMetronome();
  stopTuner();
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
      '<div><h2 class="sheet-title" id="sheet-title">Quiz de técnica</h2>' +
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
  const sources = SOURCES.map(function (s) {
    return '<a class="source-item" href="' + esc(s.url) + '" rel="noopener">' +
      '<strong>' + esc(s.title) + '</strong><span>' + esc(s.note) + '</span></a>';
  }).join('');

  openSheet(
    '<div class="spread"><div><h2 class="sheet-title" id="sheet-title">Acerca de este método</h2>' +
      '<p class="sheet-sub">Hecho para aprender en casa, sin conexión</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button></div>' +
    '<div class="sheet-body">' +
      '<p class="small" style="line-height:1.6">Esta app reúne lo esencial para empezar con la flauta traversa: montaje, postura, embocadura, respiración, primeras notas, digitación, articulación y una rutina diaria. El contenido se apoya en fuentes públicas de pedagogía de la flauta y en las digitaciones básicas del sistema Boehm.</p>' +
      '<div class="card flat" style="margin-top:12px"><strong style="font-size:13px">' + icon('star', 14) + ' Principio rector</strong>' +
        '<p class="small" style="margin-top:5px;line-height:1.55">Primero el sonido, después los dedos. Es mejor una nota limpia que diez notas rápidas.</p></div>' +
      '<h3 style="margin-top:20px;font-size:17px">Fuentes consultadas</h3>' +
      '<div class="source-list" style="margin-top:10px">' + sources + '</div>' +
      '<p class="tiny muted" style="margin-top:16px;line-height:1.5">Las digitaciones del registro agudo pueden variar según la flauta y el pasaje. Este método es material didáctico y no sustituye a un profesor.</p>' +
    '</div>' +
    '<div class="sheet-actions"><button class="btn btn-ghost" data-action="close-sheet">Cerrar</button></div>'
  );
}
