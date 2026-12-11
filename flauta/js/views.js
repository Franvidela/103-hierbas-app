/* ============================================================
   Flauta Traversa · Método — vistas principales
   Inicio, teoría, capítulos y digitación interactiva.
   ============================================================ */
'use strict';

/* ---------- inicio ---------- */

function renderHome() {
  const done = chaptersDone();
  const next = nextChapter();
  const nextIdx = CHAPTERS.indexOf(next);
  const days = practiceDays();
  const mins = totalMinutes();
  const run = routineDoneToday();
  const week = weekData();
  const weekMins = week.reduce(function (s, w) { return s + w.minutes; }, 0);
  const maxWeek = Math.max.apply(null, week.map(function (w) { return w.minutes; }).concat([10]));
  const routinePct = Math.round((run.length / ROUTINE.length) * 100);
  const chapterPct = Math.round((done / CHAPTERS.length) * 100);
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
      '<div class="hero-flute" aria-hidden="true">' +
        '<svg viewBox="0 0 300 64">' +
          '<defs><linearGradient id="heroSilver" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#FFF4D8"/><stop offset=".45" stop-color="#D8B87A"/><stop offset="1" stop-color="#9A7433"/>' +
          '</linearGradient></defs>' +
          '<rect x="4" y="25" width="292" height="15" rx="7.5" fill="url(#heroSilver)"/>' +
          '<ellipse cx="43" cy="32.5" rx="9" ry="5.5" fill="#082F38" opacity=".8"/>' +
          '<circle cx="104" cy="32.5" r="5.5" fill="#082F38" opacity=".75"/>' +
          '<circle cx="137" cy="32.5" r="5.5" fill="#082F38" opacity=".75"/>' +
          '<circle cx="170" cy="32.5" r="5.5" fill="#082F38" opacity=".75"/>' +
          '<circle cx="211" cy="32.5" r="5.5" fill="#082F38" opacity=".75"/>' +
          '<circle cx="244" cy="32.5" r="5.5" fill="#082F38" opacity=".75"/>' +
          '<circle cx="274" cy="32.5" r="4.5" fill="#082F38" opacity=".75"/>' +
        '</svg>' +
      '</div>' +
      '<p class="eyebrow">Método en español · 15 min al día</p>' +
      '<h1>Aprende flauta traversa desde cero</h1>' +
      '<p class="lead">Teoría clara, digitación interactiva, afinador y una rutina guiada. Sin prisa, sin mitos y con el aire como protagonista.</p>' +
      '<div class="hero-actions">' +
        '<button class="btn btn-gold" data-action="start-routine">' + icon('play', 18) + 'Empezar la rutina</button>' +
        '<button class="btn" data-action="nav" data-view="digitacion" style="background:rgba(255,255,255,.1);color:#FFF9EA;border:1px solid rgba(255,255,255,.28)">' + icon('finger', 18) + 'Ver digitación</button>' +
      '</div>' +
      '<div class="hero-stats">' +
        '<div class="hero-stat"><strong>' + done + '/' + CHAPTERS.length + '</strong><span>Capítulos</span></div>' +
        '<div class="hero-stat"><strong>' + streak() + '</strong><span>Días de racha</span></div>' +
        '<div class="hero-stat"><strong>' + mins + '</strong><span>Minutos</span></div>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Tu ruta</p><h2>Continúa donde ibas</h2></div>' +
      '<button class="link" data-action="nav" data-view="teoria" style="font-size:12px;color:var(--brand-2);font-weight:650">Ver la teoría</button></div>' +
      continueCard +
      '<p class="small muted" style="margin-top:8px">Capítulo ' + (nextIdx + 1) + ' de ' + CHAPTERS.length + ' · ' + next.minutes + ' min de lectura</p>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Hoy</p><h2>Rutina de 15 minutos</h2></div>' +
      '<button class="link" data-action="nav" data-view="practica" style="font-size:12px;color:var(--brand-2);font-weight:650">Abrir</button></div>' +
      '<div class="card routine-card">' +
        '<div class="spread" style="margin-bottom:6px">' +
          '<div><strong style="font-size:15px">Calentamiento, sonido y música</strong>' +
          '<p class="small muted" style="margin-top:3px">' + run.length + ' de ' + ROUTINE.length + ' pasos completados hoy</p></div>' +
          '<div class="ring" style="--value:' + routinePct + '"><div><strong>' + routinePct + '%</strong><small>hoy</small></div></div>' +
        '</div>' + routinePreview +
        '<button class="btn btn-primary btn-block" style="margin-top:12px" data-action="start-routine">' + icon('play', 17) + 'Guíame paso a paso</button>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Herramientas</p><h2>Para tu práctica</h2></div></div>' +
      '<div class="tool-grid">' +
        '<button class="tool-card" data-action="nav-tab" data-view="practica" data-tab="herramientas">' +
          '<span class="tool-icon">' + icon('metronome', 20) + '</span><strong>Metrónomo</strong><span>Pulso estable de 40 a 208 BPM</span></button>' +
        '<button class="tool-card" data-action="nav-tab" data-view="practica" data-tab="herramientas">' +
          '<span class="tool-icon">' + icon('tuner', 20) + '</span><strong>Afinador</strong><span>Escucha tu afinación con el micrófono</span></button>' +
        '<button class="tool-card" data-action="open-quiz">' +
          '<span class="tool-icon">' + icon('quiz', 20) + '</span><strong>Quiz</strong><span>10 preguntas de técnica y digitación</span></button>' +
        '<button class="tool-card" data-action="nav-tab" data-view="practica" data-tab="canciones">' +
          '<span class="tool-icon">' + icon('music', 20) + '</span><strong>Canciones</strong><span>Melodías tradicionales para empezar</span></button>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="card">' +
        '<div class="spread">' +
          '<div><strong style="font-size:15px">Esta semana</strong><p class="small muted" style="margin-top:3px">' + weekMins + ' minutos practicados</p></div>' +
          '<div class="ring" style="--value:' + weekPct + '"><div><strong>' + weekMins + '</strong><small>min</small></div></div>' +
        '</div>' +
        '<div class="week">' + bars + '</div>' +
        '<p class="tiny muted" style="margin-top:8px">La constancia importa más que la duración: 10 minutos al día funcionan.</p>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><div><p class="eyebrow">Teoría</p><h2>Los primeros pasos</h2></div>' +
      '<span class="tag">' + done + '/' + CHAPTERS.length + ' hechos</span></div>' +
      '<div class="chapter-list">' + previewChapters + '</div>' +
      (CHAPTERS.length > 4 ? '<button class="btn btn-ghost btn-block" style="margin-top:10px" data-action="nav" data-view="teoria">Ver los ' + CHAPTERS.length + ' capítulos</button>' : '') +
      '<div class="footer-note">Contenido didáctico basado en ' + sourceCountLabel(SOURCES.length) + ' de referencia. Funciona sin conexión.</div>' +
    '</section>';
}

function chapterCard(c, i) {
  const complete = !!state.chapters[c.id];
  return '<button class="chapter-card' + (complete ? ' done' : '') + '" data-action="chapter" data-id="' + esc(c.id) + '">' +
    '<span class="chapter-icon">' + (complete ? icon('check', 19) : '<span style="font-family:var(--serif);font-size:16px">' + (i + 1) + '</span>') + '</span>' +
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
      '<div><p class="eyebrow">Teoría</p><h1>El método, paso a paso</h1>' +
      '<p class="lead" style="margin-top:10px">Diez capítulos breves: del montaje de la flauta a la articulación y la corrección de errores. Léelos en orden o vuelve al que necesites.</p></div>' +
      '<div class="ring" style="--value:' + pct + '"><div><strong>' + pct + '%</strong><small>leído</small></div></div>' +
    '</div>' +
    '<div class="section">' +
      '<div class="progress" style="margin-bottom:12px"><span style="width:' + pct + '%"></span></div>' +
      '<div class="chapter-list">' + CHAPTERS.map(function (c, i) { return chapterCard(c, i); }).join('') + '</div>' +
    '</div>' +
    '<div class="section">' +
      '<div class="card dark">' +
        '<p class="eyebrow" style="color:var(--gold-2)">Consejo de estudio</p>' +
        '<h2 style="margin-top:4px">Lee menos, practica más</h2>' +
        '<p class="lead" style="margin-top:8px">Un capítulo y cinco minutos de flauta valen más que tres capítulos seguidos. Marca cada capítulo al terminarlo y vuelve a la práctica.</p>' +
        '<button class="btn btn-gold" style="margin-top:16px" data-action="nav" data-view="practica">Ir a practicar ' + icon('arrow', 16) + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="footer-note">Fuentes consultadas: ' + SOURCES.map(function (s) { return esc(s.title.split('—')[0].trim()); }).join(' · ') + '</div>';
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
      '<button class="btn btn-ghost btn-sm" data-action="nav" data-view="teoria">' + icon('arrow', 15) + 'Teoría</button>' +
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
          (next ? '<button class="btn btn-ghost" data-action="chapter" data-id="' + esc(next.id) + '">Siguiente: ' + esc(next.title) + ' ' + icon('arrow', 16) + '</button>' :
                  '<button class="btn btn-ghost" data-action="nav" data-view="teoria">Volver a la teoría</button>') +
        '</div>' +
      '</section>' +
      '<div class="footer-note">Contenido elaborado a partir de ' + sourceCountLabel(SOURCES.length) + ' de referencia sobre técnica de flauta traversa.</div>' +
    '</div>';
}

/* ---------- digitación ---------- */

const KEY_POSITIONS = {
  L1: { x: 215, y: 72, r: 14, label: '1' },
  L2: { x: 260, y: 72, r: 14, label: '2' },
  L3: { x: 305, y: 72, r: 14, label: '3' },
  'G#': { x: 260, y: 113, r: 10.5, label: 'M' },
  R1: { x: 362, y: 72, r: 14, label: '1' },
  R2: { x: 407, y: 72, r: 14, label: '2' },
  R3: { x: 452, y: 72, r: 14, label: '3' },
  Eb: { x: 500, y: 113, r: 10.5, label: 'Mib' },
  'C#': { x: 527, y: 72, r: 11.5, label: 'Do♯' },
  C: { x: 569, y: 72, r: 11.5, label: 'Do' }
};

function renderDigitacion() {
  const note = byMidi(selectedMidi) || NOTES[0];
  const idx = NOTES.indexOf(note);
  const oct = octaveOf(note.midi);
  const freq = freqOf(note.midi);
  const levelLabel = note.level === 'basico' ? 'Básico' : note.level === 'medio' ? 'Registro medio' : 'Avanzado';

  const pills = NOTES.map(function (n) {
    return '<button class="note-pill' + (n.midi === note.midi ? ' active' : '') + '" data-action="note" data-midi="' + n.midi + '" aria-pressed="' + (n.midi === note.midi) + '">' +
      esc(noteName(n.midi)) + '<small>' + octaveOf(n.midi) + '</small></button>';
  }).join('');

  return '' +
    '<div class="spread" style="align-items:flex-start">' +
      '<div><p class="eyebrow">Digitación</p><h1>Una nota, una posición</h1>' +
      '<p class="lead" style="margin-top:10px">Elige una nota para ver las llaves, escuchar su altura y leer cómo se coloca cada dedo.</p></div>' +
      '<span class="tag">' + (idx + 1) + ' de ' + NOTES.length + '</span>' +
    '</div>' +
    '<div class="note-scroll" style="margin-top:16px">' + pills + '</div>' +
    '<div class="digi-layout" style="margin-top:6px">' +
      '<div class="card">' +
        '<div class="digi-head">' +
          '<div><div class="digi-note">' + esc(noteName(note.midi)) + '<small>' + oct + '</small></div>' +
          '<div class="digi-freq">' + freq.toFixed(1) + ' Hz · ' + levelLabel + '</div></div>' +
          '<button class="icon-btn" data-action="play-note" aria-label="Escuchar la nota">' + icon('speaker', 21) + '</button>' +
        '</div>' +
        '<div class="flute-wrap">' + fluteSvg(note) + '</div>' +
        '<div class="thumb-row">' +
          '<span class="thumb-key"><span class="thumb-dot' + (note.keys.indexOf('T') >= 0 ? ' on' : '') + '"></span>Pulgar (Si)</span>' +
          '<span class="thumb-key"><span class="thumb-dot' + (note.keys.indexOf('Bb') >= 0 ? ' on' : '') + '"></span>Palanca de Sib</span>' +
        '</div>' +
        '<div class="legend"><span><i class="closed"></i>Llave cerrada</span><span><i class="open"></i>Llave abierta</span></div>' +
        '<div class="digi-desc"><strong>Cómo se toca:</strong> ' + esc(fingeringText(note)) + '. ' + esc(note.tip) + '</div>' +
        '<div class="digi-actions">' +
          '<button class="btn btn-ghost" data-action="prev-note"' + (idx === 0 ? ' disabled' : '') + '>' + icon('arrow', 15) + 'Anterior</button>' +
          '<button class="btn btn-primary" data-action="play-note">' + icon('speaker', 16) + 'Escuchar</button>' +
          '<button class="btn btn-ghost" data-action="next-note"' + (idx === NOTES.length - 1 ? ' disabled' : '') + '>Siguiente' + icon('arrow', 15) + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="stack">' +
        '<div class="card">' +
          '<div class="spread" style="margin-bottom:4px"><strong style="font-size:13.5px">En el pentagrama</strong><span class="tag">' + esc(noteLabel(note.midi)) + '</span></div>' +
          '<div class="staff-box">' + staffSvg(note.midi) + '</div>' +
          '<p class="tiny muted" style="margin-top:8px">Clave de Sol. La nota escrita suena a la misma altura en la flauta (instrumento en Do).</p>' +
        '</div>' +
        '<div class="card flat">' +
          '<strong style="font-size:13.5px">' + icon('star', 14) + ' Recuerda</strong>' +
          '<p class="small" style="margin-top:6px;line-height:1.55">La posición cambia la altura, pero el <strong>aire</strong> decide la octava. Para subir, afina el chorro; no soples con más fuerza.</p>' +
          '<button class="btn btn-soft btn-block btn-sm" style="margin-top:10px" data-action="nav" data-view="practica">Practicar notas largas</button>' +
        '</div>' +
        '<div class="card">' +
          '<div class="spread"><strong style="font-size:13.5px">¿Ya lo dominas?</strong><span class="tag green">Quiz</span></div>' +
          '<p class="small muted" style="margin-top:6px">Comprueba lo que sabes de digitación y embocadura.</p>' +
          '<button class="btn btn-ghost btn-block btn-sm" style="margin-top:10px" data-action="open-quiz">' + icon('quiz', 15) + 'Hacer el quiz</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="footer-note">Digitaciones básicas del sistema Boehm. En el registro agudo existen alternativas según la flauta y el pasaje.</div>';
}

function fluteSvg(note) {
  const keys = Object.keys(KEY_POSITIONS).map(function (key) {
    const pos = KEY_POSITIONS[key];
    const closed = note.keys.indexOf(key) >= 0;
    const cls = 'key ' + (closed ? 'key-closed' : 'key-open');
    const labelCls = 'key-label' + (closed ? ' on' : '');
    const label = pos.label;
    return '<g>' +
      (pos.y > 90 ? '<line class="key-line" x1="' + pos.x + '" y1="89" x2="' + pos.x + '" y2="' + (pos.y - pos.r) + '"/>' : '') +
      '<circle class="' + cls + '" cx="' + pos.x + '" cy="' + pos.y + '" r="' + pos.r + '"/>' +
      '<text class="' + labelCls + '" x="' + pos.x + '" y="' + (pos.y + 3.5) + '">' + label + '</text>' +
    '</g>';
  }).join('');

  const holes = [240, 285, 340, 385, 430].map(function (x) {
    return '<circle class="flute-hole" cx="' + x + '" cy="72" r="3"/>';
  }).join('');

  return '<svg class="flute-svg" viewBox="0 0 640 150" role="img" aria-label="Diagrama de digitación de la flauta">' +
    '<defs><linearGradient id="fluteGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#FFFDF8"/><stop offset=".45" stop-color="#EDE4D2"/><stop offset="1" stop-color="#D6C8AC"/>' +
    '</linearGradient></defs>' +
    '<rect class="flute-body" x="22" y="52" width="596" height="40" rx="20"/>' +
    '<rect x="22" y="60" width="596" height="3" rx="1.5" fill="#FFFDF8" opacity=".55"/>' +
    '<ellipse cx="96" cy="72" rx="15" ry="9.5" fill="#0F4C5C" opacity=".9"/>' +
    '<ellipse cx="96" cy="72" rx="9" ry="5" fill="#082F38"/>' +
    '<rect x="590" y="60" width="28" height="24" rx="6" fill="#C9A45C" opacity=".55"/>' +
    holes + keys +
    '<text x="96" y="130" class="key-label">Embocadura</text>' +
    '<text x="255" y="138" class="key-label">Mano izquierda</text>' +
    '<text x="407" y="138" class="key-label">Mano derecha</text>' +
    '<text x="573" y="138" class="key-label">Pie</text>' +
  '</svg>';
}

function staffSvg(midi) {
  const names = { Do: 0, Re: 1, Mi: 2, Fa: 3, Sol: 4, La: 5, Si: 6 };
  const base = noteName(midi).replace(/[♯♭]/g, '');
  const alter = noteName(midi).replace(/[^♯♭]/g, '');
  const abs = octaveOf(midi) * 7 + (names[base] == null ? 4 : names[base]);
  const y = 82 - (abs - 30) * 5;

  const lines = [42, 52, 62, 72, 82].map(function (ly) {
    return '<line class="staff-line" x1="18" y1="' + ly + '" x2="246" y2="' + ly + '"/>';
  }).join('');

  let ledgers = '';
  if (y > 82) {
    for (let ly = 92; ly <= y + 1; ly += 10) {
      ledgers += '<line class="staff-ledger" x1="136" y1="' + ly + '" x2="164" y2="' + ly + '"/>';
    }
  } else if (y < 42) {
    for (let ly = 32; ly >= y - 1; ly -= 10) {
      ledgers += '<line class="staff-ledger" x1="136" y1="' + ly + '" x2="164" y2="' + ly + '"/>';
    }
  }

  const stemUp = y >= 62;
  const stem = '<line x1="' + (stemUp ? 157 : 143) + '" y1="' + y + '" x2="' + (stemUp ? 157 : 143) + '" y2="' + (stemUp ? y - 30 : y + 30) + '" stroke="#0E4A58" stroke-width="1.6"/>';
  const accidental = alter ? '<text class="staff-label" x="124" y="' + (y + 4) + '" style="font-size:15px;fill:var(--ink-soft)">' + alter + '</text>' : '';

  return '<svg class="staff-svg" viewBox="0 0 260 118" role="img" aria-label="Nota ' + esc(noteLabel(midi)) + ' en el pentagrama">' +
    lines +
    '<text class="staff-clef" x="26" y="82" style="font-size:54px;font-family:serif">𝄞</text>' +
    ledgers + accidental + stem +
    '<ellipse class="staff-note accent" cx="150" cy="' + y + '" rx="6.2" ry="4.6" transform="rotate(-18 150 ' + y + ')"/>' +
    '<text class="staff-label" x="150" y="112">' + esc(noteLabel(midi)) + '</text>' +
  '</svg>';
}

function hydrateDigitacion() {
  const box = document.querySelector('.note-scroll');
  const pill = document.querySelector('.note-pill.active');
  if (!box || !pill) return;
  box.scrollLeft = Math.max(0, pill.offsetLeft - box.clientWidth / 2 + pill.clientWidth / 2);
}

function selectNote(midi) {
  if (!byMidi(midi)) return;
  selectedMidi = Number(midi);
  state.note = selectedMidi;
  saveState();
  const y = window.scrollY;
  render();
  window.scrollTo({ top: y, behavior: 'auto' });
  hydrateDigitacion();
}
