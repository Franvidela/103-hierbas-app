/* ============================================================
   Flauta Traversa · Método — progreso, eventos e inicio
   ============================================================ */
'use strict';

function renderProgress() {
  const done = chaptersDone();
  const days = practiceDays();
  const mins = totalMinutes();
  const best = state.quizBest || 0;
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

  return '' +
    '<div><p class="eyebrow">Progreso</p><h1>Lo que ya construiste</h1>' +
    '<p class="lead" style="margin-top:10px">Los datos se guardan en este dispositivo. Marca capítulos, completa la rutina y vuelve cuando quieras.</p></div>' +

    '<div class="stat-grid" style="margin-top:18px">' +
      '<div class="stat"><strong>' + done + '/' + CHAPTERS.length + '</strong><span>Capítulos</span></div>' +
      '<div class="stat"><strong>' + days + '</strong><span>Días practicados</span></div>' +
      '<div class="stat"><strong>' + mins + '</strong><span>Minutos totales</span></div>' +
      '<div class="stat"><strong>' + best + '/10</strong><span>Mejor quiz</span></div>' +
    '</div>' +

    '<div class="card" style="margin-top:12px">' +
      '<div class="spread">' +
        '<div><strong style="font-size:15px">Esta semana</strong><p class="small muted" style="margin-top:3px">' + weekMins + ' minutos · racha de ' + streak() + ' días</p></div>' +
        '<div class="ring" style="--value:' + Math.min(100, Math.round((weekMins / 105) * 100)) + '"><div><strong>' + weekMins + '</strong><small>min</small></div></div>' +
      '</div>' +
      '<div class="week">' + bars + '</div>' +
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
      '<div class="section-head"><div><p class="eyebrow">Teoría</p><h2>Capítulos</h2></div><span class="tag">' + pct + '%</span></div>' +
      '<div class="progress" style="margin-bottom:12px"><span style="width:' + pct + '%"></span></div>' +
      '<div class="chapter-list">' + chapterRows + '</div>' +
    '</div>' +

    '<div class="section">' +
      '<div class="card flat">' +
        '<strong style="font-size:13.5px">' + icon('reset', 14) + ' Empezar de cero</strong>' +
        '<p class="small muted" style="margin-top:6px">Borra capítulos leídos, minutos, rutina y récord del quiz de este dispositivo. No se puede deshacer.</p>' +
        '<button class="btn btn-ghost btn-sm" style="margin-top:10px" data-action="reset-progress">Borrar mi progreso</button>' +
      '</div>' +
      '<div class="footer-note">Flauta Traversa · Método 1.0 — funciona sin conexión y no recopila datos.</div>' +
    '</div>';
}

function resetProgress() {
  openSheet(
    '<div class="spread"><div><h2 class="sheet-title" id="sheet-title">Borrar el progreso</h2>' +
      '<p class="sheet-sub">Esta acción no se puede deshacer</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button></div>' +
    '<div class="sheet-body">' +
      '<p class="small" style="line-height:1.6">Se borrarán los capítulos leídos, los minutos practicados, la rutina de hoy y el récord del quiz. La app seguirá funcionando con normalidad.</p>' +
      '<div class="sheet-actions">' +
        '<button class="btn btn-primary" data-action="reset-confirm">' + icon('reset', 16) + 'Sí, borrar todo</button>' +
        '<button class="btn btn-ghost" data-action="close-sheet">Cancelar</button>' +
      '</div>' +
    '</div>'
  );
}

function confirmReset() {
  state = {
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
  selectedMidi = 71;
  saveState();
  closeSheet();
  render();
  toast('Progreso borrado. Empezamos de nuevo.');
}

/* ---------- eventos ---------- */

document.addEventListener('click', function (event) {
  const el = event.target.closest ? event.target.closest('[data-action]') : null;
  if (!el) return;
  const action = el.dataset.action;

  switch (action) {
    case 'nav':
      navigate(el.dataset.view || 'home');
      break;
    case 'nav-tab':
      if (el.dataset.tab) { state.practiceTab = el.dataset.tab; saveState(); }
      navigate(el.dataset.view || 'practica');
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
    case 'note':
      selectNote(Number(el.dataset.midi));
      break;
    case 'play-note':
      tone(selectedMidi, 1.2, 0, 0.18);
      break;
    case 'prev-note': {
      const i = NOTES.findIndex(function (n) { return n.midi === selectedMidi; });
      if (i > 0) selectNote(NOTES[i - 1].midi);
      break;
    }
    case 'next-note': {
      const i = NOTES.findIndex(function (n) { return n.midi === selectedMidi; });
      if (i >= 0 && i < NOTES.length - 1) selectNote(NOTES[i + 1].midi);
      break;
    }
    case 'practice-tab':
      state.practiceTab = el.dataset.tab || 'rutina';
      saveState();
      navigate('practica');
      break;
    case 'start-routine':
      startRoutine();
      break;
    case 'routine-step':
      openRoutine(Number(el.dataset.index));
      break;
    case 'routine-next':
      nextRoutine();
      break;
    case 'open-exercise':
      playExercise(el.dataset.id, false);
      break;
    case 'play-exercise':
      playExercise(el.dataset.id, true);
      break;
    case 'open-song':
      playSong(el.dataset.id, false);
      break;
    case 'play-song':
      playSong(el.dataset.id, true);
      break;
    case 'play-player':
      if (playState.notes && playState.notes.length) playSequence(playState.notes, playState.bpm, playState.meta);
      break;
    case 'stop-player':
      stopPlayback();
      break;
    case 'metro-toggle':
      toggleMetronome();
      break;
    case 'beats':
      setBeats(el.dataset.beats);
      break;
    case 'tuner-toggle':
      toggleTuner();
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
    case 'open-about':
      openAbout();
      break;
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

window.addEventListener('hashchange', render);

/* ---------- arranque ---------- */

function initApp() {
  const valid = ['home', 'teoria', 'digitacion', 'practica', 'progreso'];
  if (!location.hash) {
    const initial = valid.indexOf(state.lastView) >= 0 ? state.lastView : 'home';
    try { history.replaceState(null, '', '#/' + initial); } catch (err) { location.hash = '#/' + initial; }
  }
  render();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
else initApp();
