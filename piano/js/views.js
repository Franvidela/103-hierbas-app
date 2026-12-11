/* ============================================================
   Piano paso a paso — vistas principales
   Inicio, teoría, capítulos y técnica.
   ============================================================ */
'use strict';

/* ---------- inicio ---------- */

function renderHome() {
  const done = chaptersDone();
  const next = nextChapter();
  const nextIdx = CHAPTERS.indexOf(next);
  const mins = totalMinutes();
  const run = routineDoneToday();
  const week = weekData();
  const weekMins = week.reduce(function (s, w) { return s + w.minutes; }, 0);
  const maxWeek = Math.max.apply(null, week.map(function (w) { return w.minutes; }).concat([10]));
  const routinePct = Math.round((run.length / ROUTINE.length) * 100);
  const weekPct = Math.min(100, Math.round((weekMins / 105) * 100));

  const continueCard =
    '<button class="chapter-card' + (state.chapters[next.id] ? ' done' : '') + '" data-action="chapter" data-id="' + esc(next.id) + '">' +
      '<span class="chapter-icon">' + icon(next.icon || 'book', 20) + '</span>' +
      '<span class="chapter-body"><strong>' + esc(next.title) + '</strong><span>' + esc(next.summary) + '</span></span>' +
      '<span class="chapter-check">' + (state.chapters[next.id] ? icon('check', 14) : icon('arrow', 16)) + '</span>' +
    '</button>';

  const routinePreview = ROUTINE.map(function (step, i) {
    const complete = run.indexOf(step.id) >= 0;
    return '<button class="routine-step" data-action="routine-step" data-index="' + i + '" style="width:100%;text-align:left;background:none;border-radius:8px">' +
      '<span class="num">' + (complete ? icon('check', 13) : (i + 1)) + '</span>' +
      '<span><strong>' + esc(step.title) + '</strong><span>' + esc(step.text) + '</span></span>' +
      '<span class="mins">' + step.minutes + ' min</span>' +
    '</button>';
  }).join('');

  const bars = week.map(function (w) {
    const h = Math.max(5, Math.round((w.minutes / maxWeek) * 72));
    return '<div class="week-day' + (w.today ? ' today' : '') + '">' +
      '<div class="week-bar" style="height:' + h + 'px" title="' + w.minutes + ' min"></div>' +
      '<span>' + w.label + '</span></div>';
  }).join('');

  const previewChapters = CHAPTERS.slice(0, 4).map(function (c, i) {
    return chapterCard(c, i);
  }).join('');

  return '' +
    '<section class="hero">' +
      '<div class="hero-keys" aria-hidden="true">' + keysSvg(60, 83, { highlight: [60, 64, 67] }) + '</div>' +
      '<p class="eyebrow">Método en español · 15 min al día</p>' +
      '<h1>Aprende piano desde el primer Do</h1>' +
      '<p class="lead">Teoría clara, técnica paso a paso y un piano que responde a tus dedos. Sin partituras intimidantes: empieza con una nota y construye desde ahí.</p>' +
      '<div class="hero-actions">' +
        '<button class="btn btn-gold" data-action="start-routine">' + icon('play', 18) + 'Empezar la rutina</button>' +
        '<button class="btn hero-ghost" data-action="nav-tab" data-view="practica" data-tab="piano">' + icon('piano', 18) + 'Abrir el piano</button>' +
      '</div>' +
      '<div class="hero-stats">' +
        '<div class="hero-stat"><strong>' + done + '/' + CHAPTERS.length + '</strong><span>Capítulos</span></div>' +
        '<div class="hero-stat"><strong>' + streak() + '</strong><span>Días de racha</span></div>' +
        '<div class="hero-stat"><strong>' + mins + '</strong><span>Minutos</span></div>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Piano libre</p><h2>Prueba el teclado</h2></div>' +
      '<button class="link" data-action="nav-tab" data-view="practica" data-tab="piano">Abrir completo</button></div>' +
      '<div class="card piano-card">' +
        '<div class="piano-top">' +
          '<span class="tiny muted">' + noteLabel(pianoStart()) + ' – ' + noteLabel(pianoEnd()) + ' · toca con el dedo o las teclas A–K</span>' +
          '<button class="btn btn-soft btn-sm" data-action="nav-tab" data-view="practica" data-tab="piano">' + icon('piano', 14) + 'Piano libre</button>' +
        '</div>' +
        keyboardHtml() +
        '<p class="tiny muted" style="margin-top:8px">El teclado usa sonido sintetizado. Baja el volumen antes de probar con audífonos.</p>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Tu ruta</p><h2>Continúa donde ibas</h2></div>' +
      '<button class="link" data-action="nav" data-view="teoria">Ver la teoría</button></div>' +
      continueCard +
      '<p class="small muted" style="margin-top:8px">Capítulo ' + (nextIdx + 1) + ' de ' + CHAPTERS.length + ' · ' + next.minutes + ' min de lectura</p>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Hoy</p><h2>Rutina de 15 minutos</h2></div>' +
      '<button class="link" data-action="nav" data-view="practica">Abrir</button></div>' +
      '<div class="card routine-card">' +
        '<div class="spread" style="margin-bottom:6px">' +
          '<div><strong style="font-size:15px">Postura, técnica, lectura y música</strong>' +
          '<p class="small muted" style="margin-top:3px">' + run.length + ' de ' + ROUTINE.length + ' pasos completados hoy</p></div>' +
          '<div class="ring" style="--value:' + routinePct + '"><div><strong>' + routinePct + '%</strong><small>hoy</small></div></div>' +
        '</div>' + routinePreview +
        '<button class="btn btn-primary btn-block" style="margin-top:12px" data-action="start-routine">' + icon('play', 17) + 'Guíame paso a paso</button>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Herramientas</p><h2>Para tu práctica</h2></div></div>' +
      '<div class="tool-grid">' +
        '<button class="tool-card" data-action="nav-tab" data-view="tecnica"><span class="tool-icon">' + icon('scale', 20) + '</span><strong>Escalas</strong><span>Digitación y notas de cada tonalidad</span></button>' +
        '<button class="tool-card" data-action="nav-tab" data-view="tecnica"><span class="tool-icon">' + icon('chord', 20) + '</span><strong>Acordes</strong><span>Tríadas, inversiones y progresiones</span></button>' +
        '<button class="tool-card" data-action="open-reading"><span class="tool-icon">' + icon('staff', 20) + '</span><strong>Lectura</strong><span>Identifica notas en el pentagrama</span></button>' +
        '<button class="tool-card" data-action="nav-tab" data-view="practica" data-tab="herramientas"><span class="tool-icon">' + icon('metronome', 20) + '</span><strong>Metrónomo</strong><span>Pulso estable de 40 a 208 BPM</span></button>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="card">' +
        '<div class="spread">' +
          '<div><strong style="font-size:15px">Esta semana</strong><p class="small muted" style="margin-top:3px">' + weekMins + ' minutos practicados</p></div>' +
          '<div class="ring" style="--value:' + weekPct + '"><div><strong>' + weekMins + '</strong><small>min</small></div></div>' +
        '</div>' +
        '<div class="week">' + bars + '</div>' +
        '<p class="tiny muted" style="margin-top:8px">La constancia importa más que la duración: diez minutos al día funcionan.</p>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Teoría</p><h2>Los primeros pasos</h2></div>' +
      '<span class="tag">' + done + '/' + CHAPTERS.length + ' hechos</span></div>' +
      '<div class="chapter-list">' + previewChapters + '</div>' +
      '<button class="btn btn-ghost btn-block" style="margin-top:10px" data-action="nav" data-view="teoria">Ver los ' + CHAPTERS.length + ' capítulos</button>' +
      '<div class="footer-note">Contenido didáctico basado en ' + sourceCountLabel(SOURCES.length) + ' de referencia. Funciona sin conexión.</div>' +
    '</section>';
}

function chapterCard(c, i) {
  const complete = !!state.chapters[c.id];
  return '<button class="chapter-card' + (complete ? ' done' : '') + '" data-action="chapter" data-id="' + esc(c.id) + '">' +
    '<span class="chapter-icon">' + (complete ? icon('check', 19) : icon(c.icon || 'book', 19)) + '</span>' +
    '<span class="chapter-body"><strong>' + esc(c.title) + '</strong><span>' + esc(c.summary) + '</span></span>' +
    '<span class="chapter-check">' + (complete ? icon('check', 14) : '') + '</span>' +
  '</button>';
}

/* ---------- teoría ---------- */

function renderTheory() {
  const done = chaptersDone();
  const pct = Math.round((done / CHAPTERS.length) * 100);
  return '' +
    '<div class="spread" style="align-items:flex-start">' +
      '<div><p class="eyebrow">Teoría</p><h1>La música, paso a paso</h1>' +
      '<p class="lead" style="margin-top:10px">Diez capítulos breves: del mapa del teclado a la lectura, la armonía y el método de estudio. Léelos en orden o vuelve al que necesites.</p></div>' +
      '<div class="ring" style="--value:' + pct + '"><div><strong>' + pct + '%</strong><small>leído</small></div></div>' +
    '</div>' +
    '<div class="section">' +
      '<div class="progress" style="margin-bottom:12px"><span style="width:' + pct + '%"></span></div>' +
      '<div class="chapter-list">' + CHAPTERS.map(function (c, i) { return chapterCard(c, i); }).join('') + '</div>' +
    '</div>' +
    '<div class="section">' +
      '<div class="card dark">' +
        '<p class="eyebrow" style="color:var(--gold-2)">Consejo de estudio</p>' +
        '<h2 style="margin-top:4px">Lee menos, toca más</h2>' +
        '<p class="lead" style="margin-top:8px">Un capítulo y cinco minutos al piano valen más que tres capítulos seguidos. Marca cada capítulo al terminarlo y vuelve a la práctica.</p>' +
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
  const next = CHAPTERS[idx + 1];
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
        '<div class="tip"><strong>Practica hoy:</strong> ' + esc(chapter.practice) + '</div>' +
        '<div class="row wrap" style="margin-top:18px">' +
          '<button class="btn ' + (complete ? 'btn-ghost' : 'btn-primary') + '" data-action="mark-chapter" data-id="' + esc(chapter.id) + '">' +
            icon('check', 17) + (complete ? 'Marcar como pendiente' : 'Marcar como completado') + '</button>' +
          '<button class="btn btn-soft" data-action="nav" data-view="practica">' + icon('piano', 16) + 'Ir a practicar</button>' +
          (next ? '<button class="btn btn-ghost" data-action="chapter" data-id="' + esc(next.id) + '">Siguiente: ' + esc(next.title) + ' ' + icon('arrow', 16) + '</button>' :
                  '<button class="btn btn-ghost" data-action="nav" data-view="teoria">Volver a la teoría</button>') +
        '</div>' +
      '</section>' +
      '<div class="footer-note">Contenido elaborado a partir de ' + sourceCountLabel(SOURCES.length) + ' de referencia sobre teoría y pedagogía del piano.</div>' +
    '</div>';
}

/* ------------------------------------------------------------
   TÉCNICA
   ------------------------------------------------------------ */

const HAND_SVG =
  '<svg class="hand-svg" viewBox="0 0 280 200" role="img" aria-label="Mano relajada sobre el teclado">' +
    '<rect class="hand-board" x="24" y="148" width="232" height="30" rx="6"/>' +
    '<path class="hand-keyline" d="M57 148v30M90 148v30M123 148v30M156 148v30M189 148v30M222 148v30"/>' +
    '<rect class="hand-black" x="78" y="148" width="13" height="18" rx="2"/>' +
    '<rect class="hand-black" x="111" y="148" width="13" height="18" rx="2"/>' +
    '<rect class="hand-black" x="177" y="148" width="13" height="18" rx="2"/>' +
    '<rect class="hand-black" x="210" y="148" width="13" height="18" rx="2"/>' +
    '<path class="hand-line" d="M56 82c-12 16-16 38-8 54"/>' +
    '<path class="hand-palm" d="M64 78c4-16 18-27 36-27 22 0 38 16 40 40l1 18c1 16-12 28-30 28-17 0-30-10-35-25l-9-18c-4-7-4-12-3-16Z"/>' +
    '<path class="hand-line" d="M72 99c-2 17-4 33-8 49"/>' +
    '<path class="hand-line" d="M96 78c0 23-1 46-4 70"/>' +
    '<path class="hand-line" d="M120 74c3 23 3 48 0 74"/>' +
    '<path class="hand-line" d="M143 80c7 24 7 46 4 68"/>' +
    '<path class="hand-line" d="M164 98c10 18 10 36 8 50"/>' +
    '<circle class="hand-num" cx="64" cy="153" r="7"/><text class="hand-num-t" x="64" y="156">1</text>' +
    '<circle class="hand-num" cx="94" cy="153" r="7"/><text class="hand-num-t" x="94" y="156">2</text>' +
    '<circle class="hand-num" cx="120" cy="153" r="7"/><text class="hand-num-t" x="120" y="156">3</text>' +
    '<circle class="hand-num" cx="147" cy="153" r="7"/><text class="hand-num-t" x="147" y="156">4</text>' +
    '<circle class="hand-num" cx="172" cy="153" r="7"/><text class="hand-num-t" x="172" y="156">5</text>' +
    '<text class="hand-label" x="238" y="176">teclas</text>' +
  '</svg>';

function fingerStrip(notes, fingers, label) {
  const cells = notes.map(function (m, i) {
    return '<span class="scale-cell' + (isBlack(m) ? ' black' : '') + '">' +
      '<span class="sc-note">' + noteName(m) + '</span>' +
      '<span class="sc-finger">' + (fingers[i] != null ? fingers[i] : '·') + '</span>' +
    '</span>';
  }).join('');
  return '<div class="finger-strip-row"><span class="finger-hand">' + esc(label) + '</span><div class="scale-cells">' + cells + '</div></div>';
}

function renderTechnique() {
  const pos = positionById(state.position);
  const sc = scaleById(state.scale);
  const arp = arpeggioById(state.arpeggio);
  const chord = chordById(state.chord);

  const posChips = POSITIONS.map(function (p) {
    return '<button class="chip' + (p.id === pos.id ? ' active' : '') + '" data-action="tech-position" data-id="' + p.id + '" aria-pressed="' + (p.id === pos.id) + '">' + esc(p.name) + '</button>';
  }).join('');

  const scaleChips = SCALES.map(function (s) {
    return '<button class="chip' + (s.id === sc.id ? ' active' : '') + '" data-action="tech-scale" data-id="' + s.id + '" aria-pressed="' + (s.id === sc.id) + '">' + esc(s.title) + '</button>';
  }).join('');

  const arpChips = ARPEGGIOS.map(function (a) {
    return '<button class="chip' + (a.id === arp.id ? ' active' : '') + '" data-action="tech-arpeggio" data-id="' + a.id + '" aria-pressed="' + (a.id === arp.id) + '">' + esc(a.title) + '</button>';
  }).join('');

  const chordChips = CHORDS.map(function (c) {
    return '<button class="chip' + (c.id === chord.id ? ' active' : '') + '" data-action="tech-chord" data-id="' + c.id + '" aria-pressed="' + (c.id === chord.id) + '">' + esc(c.symbol) + '</button>';
  }).join('');

  const positionFingers = {};
  pos.rh.forEach(function (f, i) { positionFingers[pos.notes[i]] = f; });

  return '' +
    '<div><p class="eyebrow">Técnica</p><h1>Manos que no se cansan</h1>' +
    '<p class="lead" style="margin-top:10px">La técnica no es fuerza: es economía de movimiento. Postura, digitación y hábitos para tocar con comodidad desde el primer día.</p></div>' +

    '<section class="section">' +
      '<div class="tech-layout">' +
        '<div class="card">' +
          '<div class="spread"><span class="tag">' + icon('posture', 13) + ' Postura</span><span class="tag green">60 segundos</span></div>' +
          '<div class="hand-wrap">' + HAND_SVG + '</div>' +
          '<ul class="checklist">' + POSTURE.checklist.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
        '<div class="stack">' +
          '<div class="card flat">' +
            '<strong style="font-size:13.5px">' + icon('star', 14) + ' La regla del dolor</strong>' +
            '<p class="small" style="margin-top:6px;line-height:1.55">Si algo duele, para. El dolor no es un requisito de la práctica. Revisa la altura del banco, baja los hombros y suelta la muñeca.</p>' +
          '</div>' +
          '<div class="card">' +
            '<strong style="font-size:13.5px">Errores frecuentes</strong>' +
            POSTURE.errors.map(function (e) {
              return '<div class="error-item"><strong>' + esc(e.h) + '</strong><span>' + esc(e.p) + '</span></div>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Dedos</p><h2>Posiciones de cinco dedos</h2></div><span class="tag">' + esc(pos.name) + '</span></div>' +
      '<div class="card">' +
        '<div class="row wrap" style="margin-bottom:10px">' + posChips + '</div>' +
        '<div class="keys-box">' + keysSvg(pos.notes[0], pos.notes[pos.notes.length - 1], { highlight: pos.notes, fingers: positionFingers }) + '</div>' +
        '<p class="small muted" style="margin-top:8px">' + esc(pos.tip) + '</p>' +
        '<div class="finger-strips">' +
          fingerStrip(pos.notes, pos.rh, 'Derecha') +
          fingerStrip(pos.notes, pos.lh, 'Izquierda') +
        '</div>' +
        '<div class="row wrap" style="margin-top:12px">' +
          '<button class="btn btn-primary btn-sm" data-action="play-position" data-id="' + pos.id + '">' + icon('speaker', 15) + 'Escuchar</button>' +
          '<button class="btn btn-ghost btn-sm" data-action="open-exercise" data-id="cinco-do">Practicar cinco dedos</button>' +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Escalas</p><h2>Digitación que se repite</h2></div><span class="tag">' + esc(sc.keySig) + '</span></div>' +
      '<div class="card">' +
        '<div class="row wrap" style="margin-bottom:10px">' + scaleChips + '</div>' +
        '<div class="keys-box">' + keysSvg(sc.tonic, sc.tonic + 12, { highlight: sc.notes }) + '</div>' +
        '<div class="finger-strips">' +
          fingerStrip(sc.notes, sc.rh, 'Derecha') +
          fingerStrip(sc.notes, sc.lh, 'Izquierda') +
        '</div>' +
        '<p class="small muted" style="margin-top:10px"><strong>' + esc(sc.title) + ':</strong> ' + esc(sc.tip) + '</p>' +
        '<div class="row wrap" style="margin-top:12px">' +
          '<button class="btn btn-primary btn-sm" data-action="play-scale" data-id="' + sc.id + '">' + icon('speaker', 15) + 'Escuchar la escala</button>' +
          '<button class="btn btn-ghost btn-sm" data-action="open-exercise" data-id="escala-do">Practicar una octava</button>' +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="tech-two">' +
        '<div class="card">' +
          '<div class="section-head" style="margin-bottom:8px"><div><p class="eyebrow">Arpegios</p><h2 style="font-size:21px">Acorde en movimiento</h2></div></div>' +
          '<div class="row wrap" style="margin-bottom:8px">' + arpChips + '</div>' +
          '<div class="keys-box">' + keysSvg(arp.notes[0], arp.notes[arp.notes.length - 1], { highlight: arp.notes }) + '</div>' +
          '<div class="finger-strips">' + fingerStrip(arp.notes, arp.rh, 'Derecha') + '</div>' +
          '<p class="small muted" style="margin-top:8px">' + esc(arp.tip) + '</p>' +
          '<button class="btn btn-soft btn-sm" style="margin-top:10px" data-action="play-arpeggio" data-id="' + arp.id + '">' + icon('speaker', 15) + 'Escuchar</button>' +
        '</div>' +
        '<div class="card">' +
          '<div class="section-head" style="margin-bottom:8px"><div><p class="eyebrow">Acordes</p><h2 style="font-size:21px">Tres notas, un color</h2></div></div>' +
          '<div class="row wrap" style="margin-bottom:8px">' + chordChips + '</div>' +
          '<div class="keys-box">' + keysSvg(chord.notes[0], chord.notes[chord.notes.length - 1], { highlight: chord.notes }) + '</div>' +
          '<div class="chord-formula"><strong>' + esc(chord.title) + '</strong><span>' + esc(chord.formula) + '</span></div>' +
          '<p class="small muted" style="margin-top:6px">' + esc(chord.tip) + '</p>' +
          '<button class="btn btn-soft btn-sm" style="margin-top:10px" data-action="play-chord" data-id="' + chord.id + '">' + icon('speaker', 15) + 'Escuchar</button>' +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Hábitos</p><h2>Cuatro reglas de oro</h2></div></div>' +
      '<div class="tip-grid">' +
        TECH_TIPS.map(function (t) {
          return '<div class="tip-card"><span class="tool-icon">' + icon(t.icon, 20) + '</span><strong>' + esc(t.h) + '</strong><p>' + esc(t.p) + '</p></div>';
        }).join('') +
      '</div>' +
    '</section>' +

    '<div class="footer-note">La digitación de escalas y arpegios sigue la convención más extendida. Algunos métodos proponen alternativas según la mano y el pasaje.</div>';
}
