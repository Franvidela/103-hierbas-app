/* ============================================================
   Guitarra paso a paso — progreso, eventos e inicio
   ============================================================ */
'use strict';

/* ---------- vista de progreso ---------- */

function renderProgress() {
  const done = chaptersDone();
  const days = practiceDays();
  const mins = totalMinutes();
  const quizBest = state.quizBest || 0;
  const week = weekData();
  const weekMins = week.reduce(function (s, w) { return s + w.minutes; }, 0);
  const pct = Math.round((done / CHAPTERS.length) * 100);
  const run = routineDoneToday();
  const runPct = Math.round((run.length / ROUTINE.length) * 100);

  const chapterRows = CHAPTERS.map(function (c, i) {
    const complete = !!state.chapters[c.id];
    return '<button class="chapter-card' + (complete ? ' done' : '') + '" data-action="chapter" data-id="' + esc(c.id) + '">' +
      '<span class="chapter-icon">' + (complete ? icon('check', 19) : '<span style="font-family:var(--serif);font-size:16px">' + (i + 1) + '</span>') + '</span>' +
      '<span class="chapter-body"><strong>' + esc(c.title) + '</strong><span>' + esc(c.kicker) + ' · ' + c.minutes + ' min</span></span>' +
      '<span class="chapter-check">' + (complete ? icon('check', 14) : '') + '</span>' +
    '</button>';
  }).join('');

  const pieceIds = Object.keys(state.pieces).filter(function (id) {
    return id.indexOf('riff-') === 0 || id.indexOf('song-') === 0;
  }).sort(function (a, b) {
    const da = state.pieces[a].date || '';
    const db = state.pieces[b].date || '';
    return db.localeCompare(da);
  });

  const pieceRows = pieceIds.length ? pieceIds.map(function (id) {
    const isRiff = id.indexOf('riff-') === 0;
    const rawId = id.replace(/^(riff|song)-/, '');
    const item = isRiff ? riffById(rawId) : songById(rawId);
    if (!item) return '';
    const record = state.pieces[id] || {};
    const label = isRiff ? (record.best || 0) + '% precisión' : (record.plays || 1) + ' reproducción' + ((record.plays || 1) === 1 ? '' : 'es');
    return '<button class="chapter-card" data-action="' + (isRiff ? 'open-riff' : 'open-song') + '" data-id="' + esc(rawId) + '">' +
      '<span class="chapter-icon">' + icon(isRiff ? 'target' : 'music', 19) + '</span>' +
      '<span class="chapter-body"><strong>' + esc(item.title) + '</strong>' +
        '<span>' + (isRiff ? 'Riff' : 'Canción') + ' · ' + esc(item.level) + '</span></span>' +
      '<span class="tag green">' + esc(label) + '</span>' +
    '</button>';
  }).join('') :
    '<div class="card flat"><p class="small muted" style="line-height:1.55">Todavía no has terminado ningún riff ni canción. Abre uno en Práctica y toca la primera nota: aquí aparecerá tu récord.</p>' +
      '<button class="btn btn-soft btn-sm" style="margin-top:10px" data-action="nav-tab" data-view="practica" data-tab="mastil">' + icon('target', 15) + 'Elegir un riff</button></div>';

  return '' +
    '<div><p class="eyebrow">Progreso</p><h1>Lo que ya construiste</h1>' +
    '<p class="lead" style="margin-top:10px">Los datos se guardan solo en este dispositivo. Marca capítulos, completa la rutina y vuelve cuando quieras: tu ruta queda aquí.</p></div>' +

    '<div class="stat-grid" style="margin-top:18px">' +
      '<div class="stat"><strong>' + done + '/' + CHAPTERS.length + '</strong><span>Capítulos</span></div>' +
      '<div class="stat"><strong>' + days + '</strong><span>Días practicados</span></div>' +
      '<div class="stat"><strong>' + mins + '</strong><span>Minutos totales</span></div>' +
      '<div class="stat"><strong>' + quizBest + '/10</strong><span>Mejor quiz</span></div>' +
    '</div>' +

    '<div class="stat-grid" style="margin-top:10px">' +
      '<div class="stat"><strong>' + streak() + '</strong><span>Racha (días)</span></div>' +
      '<div class="stat"><strong>' + (state.changesBest || 0) + '</strong><span>Mejor minuto de cambios</span></div>' +
      '<div class="stat"><strong>' + (state.changesPlays || 0) + '</strong><span>Retos de cambios</span></div>' +
      '<div class="stat"><strong>' + (state.tunerUses || 0) + '</strong><span>Afinaciones</span></div>' +
    '</div>' +

    '<div class="card" style="margin-top:12px">' +
      '<div class="spread">' +
        '<div><strong style="font-size:15px">Esta semana</strong><p class="small muted" style="margin-top:3px">' + weekMins + ' minutos · racha de ' + streak() + ' días</p></div>' +
        '<div class="ring" style="--value:' + Math.min(100, Math.round((weekMins / 105) * 100)) + '"><div><strong>' + weekMins + '</strong><small>min</small></div></div>' +
      '</div>' +
      '<div class="week">' + weekBars() + '</div>' +
      '<p class="tiny muted" style="margin-top:8px">Objetivo suave: 15 minutos al día, cinco días por semana.</p>' +
    '</div>' +

    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Rutina de hoy</p><h2>' + run.length + ' de ' + ROUTINE.length + ' pasos</h2></div>' +
      '<button class="btn btn-soft btn-sm" data-action="start-routine">' + icon('play', 15) + 'Continuar</button></div>' +
      '<div class="card routine-card">' +
        '<div class="progress" style="margin-bottom:10px"><span style="width:' + runPct + '%"></span></div>' +
        ROUTINE.map(function (step, i) { return routineStepHtml(step, i, run); }).join('') +
      '</div>' +
    '</div>' +

    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Piezas</p><h2>Riffs y canciones</h2></div>' +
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
      '<div class="footer-note">Guitarra paso a paso · versión ' + esc(APP_VERSION) + ' — funciona sin conexión y no recopila datos.</div>' +
    '</div>';
}

/* ---------- borrar progreso ---------- */

function resetProgress() {
  openSheet(
    '<div class="spread"><div><h2 class="sheet-title" id="sheet-title">Borrar el progreso</h2>' +
      '<p class="sheet-sub">Esta acción no se puede deshacer</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button></div>' +
    '<div class="sheet-body">' +
      '<p class="small" style="line-height:1.6">Se borrarán los capítulos leídos, los minutos practicados, la rutina de hoy, los riffs y canciones practicadas y todos los récords. La app seguirá funcionando con normalidad.</p>' +
      '<div class="sheet-actions">' +
        '<button class="btn btn-primary" data-action="reset-confirm">' + icon('reset', 16) + 'Sí, borrar todo</button>' +
        '<button class="btn btn-ghost" data-action="close-sheet">Cancelar</button>' +
      '</div>' +
    '</div>'
  );
}

function confirmReset() {
  stopMetronome();
  stopTuner();
  stopTrainer();
  stopSong();
  stopPattern();
  stopRiff();
  stopRoutineTimer();
  allNotesOff();
  state = Object.assign({}, DEFAULT_STATE, {
    chapters: {},
    days: {},
    routine: {},
    pieces: {},
    quizBest: 0,
    quizPlays: 0,
    changesBest: 0,
    changesPlays: 0,
    tunerUses: 0
  });
  saveState();
  closeSheet();
  navigate('home');
  toast('Progreso borrado. Empezamos de nuevo.');
}

/* ---------- eventos ---------- */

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
      if (el.dataset.tab) {
        if (el.dataset.view === 'acordes') state.chordTab = el.dataset.tab;
        else state.practiceTab = el.dataset.tab;
        saveState();
      }
      navigate(el.dataset.view || 'practica');
      break;
    case 'practice-tab':
      state.practiceTab = el.dataset.tab || 'afinador';
      saveState();
      navigate('practica/' + state.practiceTab);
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

    /* biblioteca */
    case 'chord-tab':
      state.chordTab = el.dataset.tab;
      saveState();
      navigate('acordes/' + state.chordTab);
      break;
    case 'chord-filter':
      state.chordFilter = el.dataset.id || 'todos';
      saveState();
      render();
      break;
    case 'scale-root':
      state.scaleRoot = Number(el.dataset.id);
      saveState();
      render();
      break;
    case 'scale-type':
      state.scaleType = el.dataset.id;
      saveState();
      render();
      break;
    case 'tech-tab':
      state.techTab = el.dataset.id;
      saveState();
      render();
      break;
    case 'play-scale':
      playScaleDemo();
      break;
    case 'open-chord':
      openChord(el.dataset.id);
      break;
    case 'strum-chord':
      strumChordById(el.dataset.id, el.dataset.dir || 'down');
      break;

    /* afinador */
    case 'tuner-string':
      playTunerReference(Number(el.dataset.string));
      break;
    case 'tuner-auto':
      selectTunerString(null);
      toast('Detección automática: la app reconocerá la cuerda que toques.');
      break;
    case 'tuner-mic':
      toggleTunerMic();
      break;

    /* cambios de acorde */
    case 'trainer-chord':
      setTrainerChord(el.dataset.which, el.dataset.id);
      break;
    case 'trainer-bpm': {
      const next = clamp((Number(state.trainerBpm) || 60) + Number(el.dataset.delta || 0), 30, 140);
      state.trainerBpm = next;
      saveState();
      const label = document.getElementById('trainerBpmValue');
      if (label) label.textContent = String(next);
      const stat = document.getElementById('trainerBpmStat');
      if (stat) stat.textContent = String(next);
      if (!trainer.running) render();
      break;
    }
    case 'trainer-beats':
      state.trainerBeats = clamp(Number(el.dataset.beats) || 4, 2, 8);
      saveState();
      stopTrainer();
      render();
      break;
    case 'trainer-start':
      startTrainer();
      break;
    case 'trainer-strum':
      strumTrainerChord();
      break;
    case 'trainer-restart':
      closeSheet();
      startTrainer();
      break;

    /* riffs */
    case 'open-riff':
      openRiff(el.dataset.id, false);
      break;
    case 'listen-riff':
      openRiff(el.dataset.id, true);
      break;
    case 'start-riff':
      startRiffPractice();
      break;
    case 'reset-riff':
      resetRiff();
      break;
    case 'riff-note':
      previewRiffNote(el.dataset.index);
      break;

    /* canciones */
    case 'open-song':
      openSong(el.dataset.id, false);
      break;
    case 'listen-song':
      openSong(el.dataset.id, true);
      break;
    case 'play-song':
      playSong(false);
      break;
    case 'play-song-guide':
      playSong(true);
      break;
    case 'stop-song':
      stopSong();
      setSongMessage('Canción detenida. Puedes repetirla o bajar el tempo.', 'wait');
      break;
    case 'song-tempo':
      changeSongTempo(Number(el.dataset.delta || 4));
      break;
    case 'strum-song':
      strumSongChord();
      break;

    /* ritmo y metrónomo */
    case 'metro-toggle':
      toggleMetronome();
      break;
    case 'beats':
      setBeats(el.dataset.beats);
      break;
    case 'tap-tempo':
      tapTempo();
      break;
    case 'play-pattern':
      playPatternDemo(el.dataset.id);
      break;
    case 'practice-pattern':
      practicePattern(el.dataset.id);
      break;

    /* mástil */
    case 'string-ref':
      playOpenString(Number(el.dataset.string));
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

    /* quiz y acerca de */
    case 'open-quiz':
      openQuiz();
      break;
    case 'quiz-answer':
      answerQuiz(Number(el.dataset.index));
      break;
    case 'quiz-next':
      nextQuiz();
      break;
    case 'open-about':
      openAbout();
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

document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') closeSheet();
});

window.addEventListener('hashchange', function () {
  closeSheet();
  render();
});

/* ---------- arranque ---------- */

function initApp() {
  const valid = ['home', 'teoria', 'capitulo', 'acordes', 'practica', 'progreso'];
  if (!location.hash) {
    const initial = valid.indexOf(state.lastView) >= 0 ? state.lastView : 'home';
    try { history.replaceState(null, '', '#/' + initial); } catch (err) { location.hash = '#/' + initial; }
  }
  render();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
else initApp();
