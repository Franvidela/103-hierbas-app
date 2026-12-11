/* ============================================================
   Piano paso a paso — progreso, eventos e inicio
   ============================================================ */
'use strict';

/* ---------- vista de progreso ---------- */

function renderProgress() {
  const done = chaptersDone();
  const days = practiceDays();
  const mins = totalMinutes();
  const best = state.quizBest || 0;
  const readBest = state.readBest || 0;
  const week = weekData();
  const weekMins = week.reduce(function (s, w) { return s + w.minutes; }, 0);
  const maxWeek = Math.max.apply(null, week.map(function (w) { return w.minutes; }).concat([10]));
  const pct = Math.round((done / CHAPTERS.length) * 100);
  const run = routineDoneToday();
  const runPct = Math.round((run.length / ROUTINE.length) * 100);

  const bars = week.map(function (w) {
    const h = Math.max(5, Math.round((w.minutes / maxWeek) * 72));
    return '<div class="week-day' + (w.today ? ' today' : '') + '">' +
      '<div class="week-bar" style="height:' + h + 'px" title="' + w.minutes + ' min"></div>' +
      '<span>' + w.label + '</span></div>';
  }).join('');

  const chapterRows = CHAPTERS.map(function (c, i) {
    const complete = !!state.chapters[c.id];
    return '<button class="chapter-card' + (complete ? ' done' : '') + '" data-action="chapter" data-id="' + esc(c.id) + '">' +
      '<span class="chapter-icon">' + (complete ? icon('check', 19) : '<span style="font-family:var(--serif);font-size:16px">' + (i + 1) + '</span>') + '</span>' +
      '<span class="chapter-body"><strong>' + esc(c.title) + '</strong><span>' + esc(c.kicker) + ' · ' + c.minutes + ' min</span></span>' +
      '<span class="chapter-check">' + (complete ? icon('check', 14) : '') + '</span>' +
    '</button>';
  }).join('');

  const pieceIds = Object.keys(state.pieces).filter(function (id) {
    return !!(exerciseById(id) || songById(id));
  }).sort(function (a, b) {
    const da = state.pieces[a].date || '';
    const db = state.pieces[b].date || '';
    return db.localeCompare(da);
  });

  const pieceRows = pieceIds.length ? pieceIds.map(function (id) {
    const ex = exerciseById(id);
    const song = ex ? null : songById(id);
    const item = ex || song;
    const record = state.pieces[id];
    const isExercise = !!ex;
    return '<button class="chapter-card" data-action="' + (isExercise ? 'open-exercise' : 'open-song') + '" data-id="' + esc(id) + '">' +
      '<span class="chapter-icon">' + icon(isExercise ? 'finger' : 'music', 19) + '</span>' +
      '<span class="chapter-body"><strong>' + esc(item.title) + '</strong>' +
        '<span>' + (isExercise ? 'Ejercicio' : 'Canción') + ' · ' + (record.plays || 0) + ' intento' + ((record.plays || 0) === 1 ? '' : 's') + '</span></span>' +
      '<span class="tag green">' + (record.best || 0) + '%</span>' +
    '</button>';
  }).join('') :
    '<div class="card flat"><p class="small muted" style="line-height:1.55">Todavía no has terminado ningún ejercicio ni canción. Abre una pieza en Práctica y toca la primera nota: aquí aparecerá tu precisión.</p>' +
      '<button class="btn btn-soft btn-sm" style="margin-top:10px" data-action="nav-tab" data-view="practica" data-tab="ejercicios">' + icon('finger', 15) + 'Elegir un ejercicio</button></div>';

  return '' +
    '<div><p class="eyebrow">Progreso</p><h1>Lo que ya construiste</h1>' +
    '<p class="lead" style="margin-top:10px">Los datos se guardan solo en este dispositivo. Marca capítulos, completa la rutina y vuelve cuando quieras: tu ruta queda aquí.</p></div>' +

    '<div class="stat-grid" style="margin-top:18px">' +
      '<div class="stat"><strong>' + done + '/' + CHAPTERS.length + '</strong><span>Capítulos</span></div>' +
      '<div class="stat"><strong>' + days + '</strong><span>Días practicados</span></div>' +
      '<div class="stat"><strong>' + mins + '</strong><span>Minutos totales</span></div>' +
      '<div class="stat"><strong>' + best + '/10</strong><span>Mejor quiz</span></div>' +
    '</div>' +

    '<div class="stat-grid" style="margin-top:10px">' +
      '<div class="stat"><strong>' + streak() + '</strong><span>Racha (días)</span></div>' +
      '<div class="stat"><strong>' + readBest + '/10</strong><span>Mejor lectura</span></div>' +
      '<div class="stat"><strong>' + (state.quizPlays || 0) + '</strong><span>Quizzes jugados</span></div>' +
      '<div class="stat"><strong>' + (state.readPlays || 0) + '</strong><span>Lecturas jugadas</span></div>' +
    '</div>' +

    '<div class="card" style="margin-top:12px">' +
      '<div class="spread">' +
        '<div><strong style="font-size:15px">Esta semana</strong><p class="small muted" style="margin-top:3px">' + weekMins + ' minutos · racha de ' + streak() + ' días</p></div>' +
        '<div class="ring" style="--value:' + Math.min(100, Math.round((weekMins / 105) * 100)) + '"><div><strong>' + weekMins + '</strong><small>min</small></div></div>' +
      '</div>' +
      '<div class="week">' + bars + '</div>' +
      '<p class="tiny muted" style="margin-top:8px">Objetivo suave: 15 minutos al día, cinco días por semana.</p>' +
    '</div>' +

    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Rutina de hoy</p><h2>' + run.length + ' de ' + ROUTINE.length + ' pasos</h2></div>' +
      '<button class="btn btn-soft btn-sm" data-action="start-routine">' + icon('play', 15) + 'Continuar</button></div>' +
      '<div class="card routine-card">' +
        '<div class="progress" style="margin-bottom:10px"><span style="width:' + runPct + '%"></span></div>' +
        ROUTINE.map(function (step, i) {
          const complete = run.indexOf(step.id) >= 0;
          return '<button class="routine-step" data-action="routine-step" data-index="' + i + '" style="width:100%;text-align:left;background:none;border-radius:8px">' +
            '<span class="num">' + (complete ? icon('check', 13) : (i + 1)) + '</span>' +
            '<span><strong>' + esc(step.title) + '</strong><span>' + esc(step.text) + '</span></span>' +
            '<span class="mins">' + step.minutes + ' min</span>' +
          '</button>';
        }).join('') +
      '</div>' +
    '</div>' +

    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Piezas</p><h2>Ejercicios y canciones</h2></div>' +
      (pieceIds.length ? '<span class="tag">' + pieceIds.length + ' practicadas</span>' : '') + '</div>' +
      '<div class="chapter-list">' + pieceRows + '</div>' +
    '</div>' +

    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Teoría</p><h2>Capítulos</h2></div><span class="tag">' + pct + '%</span></div>' +
      '<div class="progress" style="margin-bottom:12px"><span style="width:' + pct + '%"></span></div>' +
      '<div class="chapter-list">' + chapterRows + '</div>' +
    '</div>' +

    '<div class="section">' +
      '<div class="card flat">' +
        '<strong style="font-size:13.5px">' + icon('reset', 14) + ' Empezar de cero</strong>' +
        '<p class="small muted" style="margin-top:6px">Borra capítulos leídos, minutos, rutina, piezas y récords de este dispositivo. No se puede deshacer.</p>' +
        '<button class="btn btn-ghost btn-sm" style="margin-top:10px" data-action="reset-progress">Borrar mi progreso</button>' +
      '</div>' +
      '<div class="footer-note">Piano paso a paso · versión ' + esc(APP_VERSION) + ' — funciona sin conexión y no recopila datos.</div>' +
    '</div>';
}

/* ---------- borrar progreso ---------- */

function resetProgress() {
  openSheet(
    '<div class="spread"><div><h2 class="sheet-title" id="sheet-title">Borrar el progreso</h2>' +
      '<p class="sheet-sub">Esta acción no se puede deshacer</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button></div>' +
    '<div class="sheet-body">' +
      '<p class="small" style="line-height:1.6">Se borrarán los capítulos leídos, los minutos practicados, la rutina de hoy, las piezas practicadas y los récords del quiz y de lectura. La app seguirá funcionando con normalidad.</p>' +
      '<div class="sheet-actions">' +
        '<button class="btn btn-primary" data-action="reset-confirm">' + icon('reset', 16) + 'Sí, borrar todo</button>' +
        '<button class="btn btn-ghost" data-action="close-sheet">Cancelar</button>' +
      '</div>' +
    '</div>'
  );
}

function confirmReset() {
  stopPlayback();
  stopMetronome();
  stopGuided();
  stopReading();
  allNotesOff();
  sustainOn = false;
  state = Object.assign({}, DEFAULT_STATE, {
    chapters: {},
    days: {},
    routine: {},
    pieces: {},
    quizBest: 0,
    quizPlays: 0,
    readBest: 0,
    readPlays: 0
  });
  saveState();
  closeSheet();
  navigate('home');
  toast('Progreso borrado. Empezamos de nuevo.');
}

/* ---------- eventos ---------- */

function toggleDoubleOctave(button) {
  state.octaveDouble = !state.octaveDouble;
  saveState();
  if (button) {
    button.innerHTML = icon('speaker', 15) + (state.octaveDouble ? 'Doble octava: sí' : 'Doble octava: no');
  }
  toast(state.octaveDouble ? 'La reproducción añadirá una octava grave.' : 'Reproducción en una sola octava.');
}

document.addEventListener('click', function (event) {
  const el = event.target.closest ? event.target.closest('[data-action]') : null;
  if (!el) return;
  const action = el.dataset.action;

  switch (action) {
    /* navegación */
    case 'nav':
      navigate(el.dataset.view || 'home');
      break;
    case 'nav-tab':
      if (el.dataset.tab) { state.practiceTab = el.dataset.tab; saveState(); }
      navigate(el.dataset.view || 'practica');
      break;
    case 'practice-tab':
      state.practiceTab = el.dataset.tab || 'piano';
      saveState();
      navigate('practica');
      break;
    case 'chapter':
      navigate('capitulo/' + el.dataset.id);
      break;
    case 'mark-chapter': {
      const id = el.dataset.id;
      if (state.chapters[id]) delete state.chapters[id];
      else state.chapters[id] = Date.now();
      saveState();
      toast(state.chapters[id] ? 'Capítulo marcado como completado.' : 'Capítulo marcado como pendiente.');
      render();
      break;
    }

    /* piano */
    case 'octave-down':
      shiftOctave(-1);
      break;
    case 'octave-up':
      shiftOctave(1);
      break;
    case 'range':
      setRange(el.dataset.range);
      break;
    case 'toggle-labels':
      toggleLabels();
      break;
    case 'sustain':
      setSustain(!sustainOn);
      break;
    case 'connect-midi':
      connectMidi();
      break;

    /* rutina */
    case 'start-routine':
      startRoutine();
      break;
    case 'routine-step':
      openRoutine(Number(el.dataset.index));
      break;
    case 'routine-next':
      nextRoutine();
      break;

    /* piezas */
    case 'open-exercise':
      openExercise(el.dataset.id, false);
      break;
    case 'listen-exercise':
      openExercise(el.dataset.id, true);
      break;
    case 'open-song':
      openSong(el.dataset.id, false);
      break;
    case 'listen-song':
      openSong(el.dataset.id, true);
      break;
    case 'play-player':
      playDemo();
      break;
    case 'stop-player':
      stopPlayback();
      if (currentPiece) setGuideMessage('Reproducción detenida. Pulsa «Practicar» y toca tú.', 'wait');
      break;
    case 'start-guided':
      startGuided();
      break;
    case 'reset-piece':
      stopPlayback();
      stopGuided();
      resetPieceFrame();
      break;
    case 'toggle-double':
      toggleDoubleOctave(el);
      break;

    /* lectura y quiz */
    case 'open-reading':
      openReading();
      break;
    case 'reading-skip':
      skipReading();
      break;
    case 'reading-hint':
      hintReading();
      break;
    case 'open-quiz':
      openQuiz();
      break;
    case 'quiz-answer':
      answerQuiz(Number(el.dataset.index));
      break;
    case 'quiz-next':
      nextQuiz();
      break;

    /* herramientas */
    case 'metro-toggle':
      toggleMetronome();
      break;
    case 'beats':
      setBeats(el.dataset.beats);
      break;
    case 'tap-tempo':
      tapTempo();
      break;
    case 'open-about':
      openAbout();
      break;

    /* técnica */
    case 'tech-position':
      state.position = el.dataset.id;
      saveState();
      refreshView();
      break;
    case 'tech-scale':
      state.scale = el.dataset.id;
      saveState();
      refreshView();
      break;
    case 'tech-arpeggio':
      state.arpeggio = el.dataset.id;
      saveState();
      refreshView();
      break;
    case 'tech-chord':
      state.chord = el.dataset.id;
      saveState();
      refreshView();
      break;
    case 'play-position':
      playPositionDemo(el.dataset.id);
      break;
    case 'play-scale':
      playScaleDemo(el.dataset.id);
      break;
    case 'play-arpeggio':
      playArpeggioDemo(el.dataset.id);
      break;
    case 'play-chord':
      playChordDemo(el.dataset.id);
      break;

    /* sistema */
    case 'reset-progress':
      resetProgress();
      break;
    case 'reset-confirm':
      confirmReset();
      break;
    case 'close-sheet':
      closeSheet();
      break;
    default:
      break;
  }
});

document.addEventListener('input', function (event) {
  if (event.target && event.target.id === 'bpmRange') setBpm(event.target.value);
});

window.addEventListener('hashchange', function () {
  closeSheet();
  render();
});

/* ---------- arranque ---------- */

function initApp() {
  /* El pedal guardado debe recuperarse antes del primer render. */
  sustainOn = !!state.sustain;

  const valid = ['home', 'teoria', 'tecnica', 'practica', 'progreso'];
  if (!location.hash) {
    const initial = valid.indexOf(state.lastView) >= 0 ? state.lastView : 'home';
    try { history.replaceState(null, '', '#/' + initial); } catch (err) { location.hash = '#/' + initial; }
  }
  render();
  if (typeof updateMidiUi === 'function') updateMidiUi();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
else initApp();
