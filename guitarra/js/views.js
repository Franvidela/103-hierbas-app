/* ============================================================
   Guitarra paso a paso — vistas principales
   Inicio, teoría, capítulos, acordes, escalas y técnica.
   ============================================================ */
'use strict';

/* ---------- piezas compartidas ---------- */

function chapterCard(c) {
  const complete = !!state.chapters[c.id];
  return '<button class="chapter-card' + (complete ? ' done' : '') + '" data-action="chapter" data-id="' + esc(c.id) + '">' +
    '<span class="chapter-icon">' + (complete ? icon('check', 19) : icon(c.icon || 'book', 19)) + '</span>' +
    '<span class="chapter-body"><strong>' + esc(c.title) + '</strong><span>' + esc(c.summary) + '</span></span>' +
    '<span class="chapter-check">' + (complete ? icon('check', 14) : icon('arrow', 15)) + '</span>' +
  '</button>';
}

function routineStepHtml(step, i, done) {
  const complete = done.indexOf(step.id) >= 0;
  return '<button class="routine-step" data-action="routine-step" data-index="' + i + '">' +
    '<span class="num">' + (complete ? icon('check', 13) : (i + 1)) + '</span>' +
    '<span><strong>' + esc(step.title) + '</strong><span>' + esc(step.text) + '</span></span>' +
    '<span class="mins">' + step.minutes + ' min</span>' +
  '</button>';
}

function weekBars() {
  const week = weekData();
  const max = Math.max.apply(null, week.map(function (w) { return w.minutes; }).concat([10]));
  return week.map(function (w) {
    const h = Math.max(5, Math.round((w.minutes / max) * 72));
    return '<div class="week-day' + (w.today ? ' today' : '') + '">' +
      '<div class="week-bar" style="height:' + h + 'px" title="' + w.minutes + ' min"></div>' +
      '<span>' + w.label + '</span></div>';
  }).join('');
}

function emHighlights() {
  return chordNotes(chordById('Em')).map(function (n) {
    return { string: n.string, fret: n.fret, label: noteName(n.midi), root: n.midi % 12 === 4 };
  });
}

/* ---------- inicio ---------- */

function renderHome() {
  const done = chaptersDone();
  const next = nextChapter();
  const nextIdx = CHAPTERS.indexOf(next);
  const mins = totalMinutes();
  const run = routineDoneToday();
  const week = weekData();
  const weekMins = week.reduce(function (s, w) { return s + w.minutes; }, 0);
  const routinePct = Math.round((run.length / ROUTINE.length) * 100);
  const weekPct = Math.min(100, Math.round((weekMins / 105) * 100));
  const bestChanges = state.changesBest || 0;

  return '' +
    '<section class="hero hero-guitar">' +
      '<div class="hero-art" aria-hidden="true">' + fretboardSvg({ highlight: emHighlights(), labels: true }) + '</div>' +
      '<p class="eyebrow">Método en español · 15 min al día</p>' +
      '<h1>Aprende guitarra desde el primer acorde</h1>' +
      '<p class="lead">Seis cuerdas, un mástil y una ruta clara. Afina, aprende acordes, encuentra el ritmo y toca tus primeras canciones sin depender de internet.</p>' +
      '<div class="hero-actions">' +
        '<button class="btn btn-gold" data-action="start-routine">' + icon('play', 18) + 'Empezar la rutina</button>' +
        '<button class="btn hero-ghost" data-action="nav-tab" data-view="practica" data-tab="mastil">' + icon('guitar', 18) + 'Abrir el mástil</button>' +
      '</div>' +
      '<div class="hero-stats">' +
        '<div class="hero-stat"><strong>' + done + '/' + CHAPTERS.length + '</strong><span>Capítulos</span></div>' +
        '<div class="hero-stat"><strong>' + streak() + '</strong><span>Días de racha</span></div>' +
        '<div class="hero-stat"><strong>' + mins + '</strong><span>Minutos</span></div>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Tu ruta</p><h2>Continúa donde ibas</h2></div>' +
      '<button class="link" data-action="nav" data-view="teoria">Ver la teoría</button></div>' +
      '<button class="chapter-card' + (state.chapters[next.id] ? ' done' : '') + '" data-action="chapter" data-id="' + esc(next.id) + '">' +
        '<span class="chapter-icon">' + icon(next.icon || 'book', 20) + '</span>' +
        '<span class="chapter-body"><strong>' + esc(next.title) + '</strong><span>' + esc(next.summary) + '</span></span>' +
        '<span class="chapter-check">' + icon('arrow', 16) + '</span>' +
      '</button>' +
      '<p class="small muted" style="margin-top:8px">Capítulo ' + (nextIdx + 1) + ' de ' + CHAPTERS.length + ' · ' + next.minutes + ' min de lectura</p>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Hoy</p><h2>Rutina de 15 minutos</h2></div>' +
      '<button class="link" data-action="nav" data-view="practica">Abrir</button></div>' +
      '<div class="card routine-card">' +
        '<div class="spread" style="margin-bottom:6px">' +
          '<div><strong style="font-size:15px">Afinar, calentar, acordes y ritmo</strong>' +
          '<p class="small muted" style="margin-top:3px">' + run.length + ' de ' + ROUTINE.length + ' pasos completados hoy</p></div>' +
          '<div class="ring" style="--value:' + routinePct + '"><div><strong>' + routinePct + '%</strong><small>hoy</small></div></div>' +
        '</div>' + ROUTINE.map(function (step, i) { return routineStepHtml(step, i, run); }).join('') +
        '<button class="btn btn-primary btn-block" style="margin-top:12px" data-action="start-routine">' + icon('play', 17) + 'Guíame paso a paso</button>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Herramientas</p><h2>Para tu práctica</h2></div></div>' +
      '<div class="tool-grid">' +
        '<button class="tool-card" data-action="nav-tab" data-view="practica" data-tab="afinador"><span class="tool-icon">' + icon('tuner', 20) + '</span><strong>Afinador</strong><span>Referencia y micrófono</span></button>' +
        '<button class="tool-card" data-action="nav-tab" data-view="practica" data-tab="acordes"><span class="tool-icon">' + icon('change', 20) + '</span><strong>Cambios</strong><span>Entrenador de 1 minuto</span></button>' +
        '<button class="tool-card" data-action="nav-tab" data-view="practica" data-tab="ritmo"><span class="tool-icon">' + icon('metronome', 20) + '</span><strong>Ritmo</strong><span>Metrónomo y rasgueos</span></button>' +
        '<button class="tool-card" data-action="nav-tab" data-view="practica" data-tab="canciones"><span class="tool-icon">' + icon('music', 20) + '</span><strong>Canciones</strong><span>Progresiones para tocar</span></button>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Acordes</p><h2>Empieza con cuatro formas</h2></div>' +
      '<button class="link" data-action="nav" data-view="acordes">Ver todos</button></div>' +
      '<div class="card">' +
        chordMiniRow(['Em', 'Am', 'C', 'G']) +
        '<p class="small muted" style="margin-top:10px">Toca cada diagrama para ver las notas, escuchar el acorde y practicar el cambio.</p>' +
        '<button class="btn btn-soft btn-sm btn-block" style="margin-top:10px" data-action="nav-tab" data-view="practica" data-tab="acordes">' + icon('change', 15) + 'Entrenar cambios</button>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="card">' +
        '<div class="spread">' +
          '<div><strong style="font-size:15px">Esta semana</strong><p class="small muted" style="margin-top:3px">' + weekMins + ' minutos practicados · récord de cambios: ' + bestChanges + '</p></div>' +
          '<div class="ring" style="--value:' + weekPct + '"><div><strong>' + weekMins + '</strong><small>min</small></div></div>' +
        '</div>' +
        '<div class="week">' + weekBars() + '</div>' +
        '<p class="tiny muted" style="margin-top:8px">La constancia importa más que la duración: diez minutos al día funcionan.</p>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Teoría</p><h2>Los primeros pasos</h2></div>' +
      '<span class="tag">' + done + '/' + CHAPTERS.length + ' hechos</span></div>' +
      '<div class="chapter-list">' + CHAPTERS.slice(0, 4).map(chapterCard).join('') + '</div>' +
      '<button class="btn btn-ghost btn-block" style="margin-top:10px" data-action="nav" data-view="teoria">Ver los ' + CHAPTERS.length + ' capítulos</button>' +
      '<div class="footer-note">Contenido didáctico basado en ' + sourceCountLabel(SOURCES.length) + ' de referencia. Funciona sin conexión.</div>' +
    '</section>';
}

/* ---------- teoría ---------- */

function renderTheory() {
  const done = chaptersDone();
  const pct = Math.round((done / CHAPTERS.length) * 100);
  return '' +
    '<div class="spread" style="align-items:flex-start">' +
      '<div><p class="eyebrow">Teoría</p><h1>La guitarra, paso a paso</h1>' +
      '<p class="lead" style="margin-top:10px">Diez capítulos breves: del mapa del instrumento a la afinación, los acordes, el ritmo y las escalas. Léelos en orden o vuelve al que necesites.</p></div>' +
      '<div class="ring" style="--value:' + pct + '"><div><strong>' + pct + '%</strong><small>leído</small></div></div>' +
    '</div>' +
    '<div class="section">' +
      '<div class="progress" style="margin-bottom:12px"><span style="width:' + pct + '%"></span></div>' +
      '<div class="chapter-list">' + CHAPTERS.map(chapterCard).join('') + '</div>' +
    '</div>' +
    '<div class="section">' +
      '<div class="card dark">' +
        '<p class="eyebrow" style="color:var(--gold-2)">Consejo de estudio</p>' +
        '<h2 style="margin-top:4px">Lee menos, toca más</h2>' +
        '<p class="lead" style="margin-top:8px">Un capítulo y cinco minutos con la guitarra valen más que tres capítulos seguidos. Marca cada capítulo al terminarlo y vuelve a la práctica.</p>' +
        '<button class="btn btn-gold" style="margin-top:16px" data-action="nav" data-view="practica">Ir a practicar ' + icon('arrow', 16) + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="footer-note">Fuentes: ' + SOURCES.map(function (s) { return esc(s.title.split('—')[0].trim()); }).join(' · ') + '</div>';
}

function renderChapter(id) {
  const chapter = CHAPTERS.find(function (c) { return c.id === id; });
  if (!chapter) {
    return '<div class="empty"><p class="eyebrow">Teoría</p><h2>No encuentro ese capítulo</h2>' +
      '<p class="lead" style="margin-top:8px">Puede que el enlace esté incompleto.</p>' +
      '<button class="btn btn-primary" style="margin-top:16px" data-action="nav" data-view="teoria">Volver a la teoría</button></div>';
  }
  const idx = CHAPTERS.indexOf(chapter);
  const complete = !!state.chapters[chapter.id];
  const nextChapterItem = CHAPTERS[idx + 1];
  const sections = chapter.sections.map(function (s) {
    return '<section><h2>' + esc(s.h) + '</h2>' + s.html + '</section>';
  }).join('');

  return '' +
    '<div class="article">' +
      '<button class="btn btn-ghost btn-sm" data-action="nav" data-view="teoria">' + icon('left', 15) + 'Teoría</button>' +
      '<header class="article-head">' +
        '<p class="eyebrow" style="margin-top:16px">' + esc(chapter.kicker) + '</p>' +
        '<h1>' + esc(chapter.title) + '</h1>' +
        '<p class="lead" style="margin-top:10px">' + esc(chapter.summary) + '</p>' +
        '<div class="article-meta">' +
          '<span class="tag">' + icon('clock', 13) + ' ' + chapter.minutes + ' min</span>' +
          '<span class="tag green">' + icon('book', 13) + ' Capítulo ' + (idx + 1) + ' de ' + CHAPTERS.length + '</span>' +
          (complete ? '<span class="tag green">' + icon('check', 13) + ' Completado</span>' : '') +
        '</div>' +
      '</header>' +
      sections +
      '<section>' +
        '<div class="tip"><strong>Practica hoy:</strong> elige una idea del capítulo y llévala a la guitarra durante cinco minutos. La teoría se entiende con las manos.</div>' +
        '<div class="row wrap" style="margin-top:18px">' +
          '<button class="btn ' + (complete ? 'btn-ghost' : 'btn-primary') + '" data-action="mark-chapter" data-id="' + esc(chapter.id) + '">' +
            icon('check', 17) + (complete ? 'Marcar como pendiente' : 'Marcar como completado') + '</button>' +
          '<button class="btn btn-soft" data-action="nav" data-view="practica">' + icon('guitar', 16) + 'Ir a practicar</button>' +
          (nextChapterItem ? '<button class="btn btn-ghost" data-action="chapter" data-id="' + esc(nextChapterItem.id) + '">Siguiente: ' + esc(nextChapterItem.title) + ' ' + icon('arrow', 16) + '</button>' :
                  '<button class="btn btn-ghost" data-action="nav" data-view="teoria">Volver a la teoría</button>') +
        '</div>' +
      '</section>' +
      '<div class="footer-note">Contenido elaborado a partir de ' + sourceCountLabel(SOURCES.length) + ' de referencia sobre guitarra y pedagogía musical.</div>' +
    '</div>';
}

/* ------------------------------------------------------------
   ACORDES, ESCALAS Y TÉCNICA
   ------------------------------------------------------------ */

const CHORD_TABS = ['acordes', 'escalas', 'tecnica'];
const CHORD_TAB_LABELS = { acordes: 'Acordes', escalas: 'Escalas', tecnica: 'Técnica' };

function renderChords(arg) {
  let tab = CHORD_TABS.indexOf(arg) >= 0 ? arg : state.chordTab;
  if (CHORD_TABS.indexOf(tab) < 0) tab = 'acordes';
  state.chordTab = tab;
  saveState();

  const segmented = CHORD_TABS.map(function (t) {
    return '<button class="' + (t === tab ? 'active' : '') + '" data-action="chord-tab" data-tab="' + t + '" aria-pressed="' + (t === tab) + '">' + CHORD_TAB_LABELS[t] + '</button>';
  }).join('');

  let content = '';
  if (tab === 'acordes') content = chordsTab();
  else if (tab === 'escalas') content = scalesTab();
  else content = techniqueTab();

  return '<div><p class="eyebrow">Biblioteca</p><h1>Acordes, escalas y técnica</h1>' +
    '<p class="lead" style="margin-top:10px">Los diagramas que necesitas, las escalas para improvisar y la técnica para que todo suene limpio.</p></div>' +
    '<div class="segmented" style="margin-top:18px">' + segmented + '</div>' +
    '<div class="section">' + content + '</div>';
}

function chordsTab() {
  const filter = CHORD_CATS.some(function (c) { return c.id === state.chordFilter; }) ? state.chordFilter : 'todos';
  const list = filter === 'todos' ? CHORDS : CHORDS.filter(function (c) { return c.cat === filter; });
  const chips = CHORD_CATS.map(function (c) {
    return '<button class="chip' + (c.id === filter ? ' active' : '') + '" data-action="chord-filter" data-id="' + c.id + '" aria-pressed="' + (c.id === filter) + '">' + esc(c.label) + '</button>';
  }).join('');

  const tiles = list.map(function (chord) {
    const record = state.pieces['riff-' + chord.id];
    return '<button class="chord-tile" data-action="open-chord" data-id="' + esc(chord.id) + '">' +
      '<div class="chord-tile-svg">' + chordSvg(chord) + '</div>' +
      '<div class="chord-tile-body">' +
        '<strong>' + esc(chord.symbol) + '<span>' + esc(chord.name) + '</span></strong>' +
        '<span class="tiny muted">' + esc(chord.notes) + '</span>' +
        '<span class="tag' + (chord.level >= 3 ? '' : ' green') + '">' + esc(chordLevelLabel(chord.level)) + '</span>' +
      '</div>' +
    '</button>';
  }).join('');

  return '<div class="row wrap" style="margin-bottom:14px">' + chips + '</div>' +
    '<div class="chord-grid">' + tiles + '</div>' +
    '<div class="footer-note">Toca un acorde para ver las notas sobre el mástil, escucharlo y abrir el entrenador de cambios.</div>';
}

function scalesTab() {
  const root = ROOT_OPTIONS.some(function (r) { return r.pc === Number(state.scaleRoot); }) ? Number(state.scaleRoot) : 9;
  const scale = scaleById(state.scaleType);
  const positions = scalePositions(root, scale, 12);
  const seq = scaleSequence(root, scale);
  const rootName = ROOT_OPTIONS[root] ? ROOT_OPTIONS[root].name : 'La';

  const rootChips = ROOT_OPTIONS.map(function (r) {
    return '<button class="chip tiny-chip' + (r.pc === root ? ' active' : '') + '" data-action="scale-root" data-id="' + r.pc + '" aria-pressed="' + (r.pc === root) + '">' + esc(r.name) + '</button>';
  }).join('');

  const typeChips = SCALES.map(function (s) {
    return '<button class="chip' + (s.id === scale.id ? ' active' : '') + '" data-action="scale-type" data-id="' + s.id + '" aria-pressed="' + (s.id === scale.id) + '">' + esc(s.name) + '</button>';
  }).join('');

  const noteChips = scale.intervals.map(function (semi, i) {
    const pc = (root + semi) % 12;
    return '<span class="scale-note-chip' + (i === 0 ? ' root' : '') + '">' + esc(NOTE_NAMES[pc]) + '</span>';
  }).join('');

  const highlights = positions.map(function (p) {
    return { string: p.string, fret: p.fret, label: p.root ? noteName(midiForFret(p.string, p.fret)) : '', root: p.root };
  });

  return '<div class="card">' +
      '<div class="spread" style="align-items:flex-start;gap:12px">' +
        '<div><p class="eyebrow">Escala</p><h2 style="margin-top:4px">' + esc(rootName) + ' ' + esc(scale.name.toLowerCase()) + '</h2>' +
        '<p class="small muted" style="margin-top:4px">' + esc(scale.formula) + ' · ' + esc(scale.level === 1 ? 'Principiante' : scale.level === 2 ? 'Intermedio' : 'Avanzado') + '</p></div>' +
        '<button class="btn btn-gold btn-sm" data-action="play-scale">' + icon('speaker', 15) + 'Escuchar</button>' +
      '</div>' +
      '<div class="scale-note-row" style="margin-top:12px">' + noteChips + '</div>' +
      '<div class="neck-box" style="margin-top:12px">' + fretboardSvg({ highlight: highlights, labels: true }) + '</div>' +
      '<p class="caption">Los puntos dorados son la tónica (' + esc(rootName) + '). Toca cualquier traste para oír la nota.</p>' +
      '<div class="tip" style="margin-top:12px">' + esc(scale.tip) + '</div>' +
    '</div>' +
    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Tónica</p><h2>Elige la nota de partida</h2></div></div>' +
      '<div class="row wrap">' + rootChips + '</div>' +
    '</div>' +
    '<div class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Tipo</p><h2>Cambia la escala</h2></div></div>' +
      '<div class="row wrap">' + typeChips + '</div>' +
      '<p class="small muted" style="margin-top:10px">' + seq.length + ' notas en la octava. Practica despacio y di el nombre de cada nota mientras la tocas.</p>' +
    '</div>' +
    '<div class="footer-note">Las posiciones se muestran en los primeros doce trastes. Memoriza la tónica antes de improvisar.</div>';
}

function techniqueTab() {
  const tabs = [
    { id: 'postura', label: 'Postura', icon: 'hand' },
    { id: 'manos', label: 'Manos', icon: 'pick' },
    { id: 'rasgueo', label: 'Rasgueo', icon: 'rhythm' },
    { id: 'calentamiento', label: 'Calentar', icon: 'flame' }
  ];
  const active = tabs.some(function (t) { return t.id === state.techTab; }) ? state.techTab : 'postura';
  const chips = tabs.map(function (t) {
    return '<button class="chip' + (t.id === active ? ' active' : '') + '" data-action="tech-tab" data-id="' + t.id + '" aria-pressed="' + (t.id === active) + '">' + icon(t.icon, 14) + ' ' + t.label + '</button>';
  }).join('');

  let body = '';
  if (active === 'postura') {
    body = '<div class="card">' +
      '<p class="eyebrow">Postura</p><h2 style="margin-top:4px">Estable y sin tensión</h2>' +
      '<ul class="checklist" style="margin-top:12px">' +
        '<li>Siéntate con la espalda recta y los pies apoyados.</li>' +
        '<li>Apoya la caja sobre la pierna derecha, o entre las piernas al estilo clásico.</li>' +
        '<li>Inclina el mástil unos 20–30 grados hacia arriba.</li>' +
        '<li>Hombros bajos, cuello relajado y respiración libre.</li>' +
        '<li>La guitarra se sostiene con el cuerpo, no con la mano izquierda.</li>' +
      '</ul>' +
      '<div class="tip" style="margin-top:14px"><strong>Prueba rápida:</strong> toca una cuerda al aire, suelta la mano izquierda y cuenta hasta tres. Si la guitarra no se mueve, la postura es estable.</div>' +
    '</div>';
  } else if (active === 'manos') {
    body = '<div class="card">' +
      '<p class="eyebrow">Mano izquierda</p><h2 style="margin-top:4px">El arco de los dedos</h2>' +
      '<ul class="checklist" style="margin-top:12px">' +
        '<li>Pulgar detrás del mástil, a la altura del dedo medio.</li>' +
        '<li>Pisa con la yema, justo detrás del traste, no encima.</li>' +
        '<li>Dedos curvados; la palma no toca el mástil.</li>' +
        '<li>La fuerza viene del peso del brazo, no de apretar con el pulgar.</li>' +
        '<li>Muñeca en línea suave con el antebrazo.</li>' +
      '</ul>' +
      '<div class="warn" style="margin-top:14px"><strong>Zumbidos:</strong> casi siempre el dedo está lejos del traste o roza otra cuerda. Mueve un milímetro y prueba otra vez.</div>' +
      '<p class="small muted" style="margin-top:12px">Dedos: 1 índice, 2 medio, 3 anular, 4 meñique. En los diagramas verás el número dentro del punto.</p>' +
    '</div>';
  } else if (active === 'rasgueo') {
    body = '<div class="card">' +
      '<p class="eyebrow">Mano derecha</p><h2 style="margin-top:4px">Un péndulo continuo</h2>' +
      '<p class="small muted" style="margin-top:8px">El movimiento nace en la muñeca y el antebrazo, con el codo quieto. Abajo y arriba son dos mitades del mismo gesto.</p>' +
      patternHtml(['D', '-', 'D', 'U', '-', 'U', 'D', 'U']) +
      '<p class="caption">Patrón clásico: abajo, abajo-arriba, arriba-abajo-arriba.</p>' +
      '<ul class="checklist" style="margin-top:12px">' +
        '<li>Sujeta la púa sin apretar; sobresale 3–5 mm.</li>' +
        '<li>Golpea las cuerdas con la muñeca, no con todo el brazo.</li>' +
        '<li>Cuenta en voz alta “1 y 2 y 3 y 4 y”.</li>' +
        '<li>Practica el patrón sobre cuerdas apagadas antes de añadir acordes.</li>' +
      '</ul>' +
    '</div>';
  } else {
    body = '<div class="card">' +
      '<p class="eyebrow">Calentamiento</p><h2 style="margin-top:4px">Cinco minutos antes de tocar</h2>' +
      '<ol class="checklist" style="margin-top:12px">' +
        '<li><strong>Cromatismo 1-2-3-4:</strong> un dedo por traste, de la 6.ª a la 1.ª cuerda.</li>' +
        '<li><strong>Cambios:</strong> alterna Em y Am diez veces, sin mirar.</li>' +
        '<li><strong>Rasgueo:</strong> cuatro pulsos abajo y cuatro arriba a 60 BPM.</li>' +
        '<li><strong>Estiramiento:</strong> abre y cierra las manos, gira las muñecas y suelta los hombros.</li>' +
      '</ol>' +
      '<div class="tip" style="margin-top:14px"><strong>Regla de oro:</strong> si un ejercicio te obliga a tensar el cuello o aguantar la respiración, está demasiado rápido. Baja el tempo.</div>' +
    '</div>';
  }

  return '<div class="row wrap" style="margin-bottom:14px">' + chips + '</div>' + body +
    '<div class="section"><div class="card flat"><strong style="font-size:13.5px">' + icon('spark', 14) + ' Recuerda</strong>' +
      '<p class="small muted" style="margin-top:6px;line-height:1.55">La técnica se construye sin dolor. Practica poco, bien y a menudo; el callo y la coordinación llegan solos.</p></div></div>';
}
