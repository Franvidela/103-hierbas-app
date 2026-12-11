/* ============================================================
   Piano paso a paso — teclado, entrada y práctica guiada
   ============================================================ */
'use strict';

/* ---------- rango del teclado ---------- */

function pianoStart() {
  return (state.octave + 1) * 12;
}

function pianoEnd() {
  return pianoStart() + (Number(state.range) === 1 ? 11 : 23);
}

function rangeForNotes(notes) {
  let min = 127;
  let max = 0;
  notes.forEach(function (ev) {
    const midis = Array.isArray(ev[0]) ? ev[0] : [ev[0]];
    midis.forEach(function (m) {
      if (m < min) min = m;
      if (m > max) max = m;
    });
  });
  if (min > max) return { start: 60, end: 83 };
  let start = Math.floor(min / 12) * 12;
  let end = start + 23;
  while (end < max) {
    start += 12;
    end += 12;
  }
  return { start: start, end: end };
}

/* ---------- teclado ---------- */

function keyboardHtml(opts) {
  const options = opts || {};
  const start = options.start == null ? pianoStart() : options.start;
  const end = options.end == null ? pianoEnd() : options.end;
  const target = options.target || [];
  const mini = !!options.mini;
  const withNames = options.names == null ? state.labels : options.names;

  const whites = [];
  const blacks = [];
  let wi = -1;
  for (let m = start; m <= end; m++) {
    if (isBlack(m)) blacks.push({ m: m, after: wi });
    else { wi++; whites.push(m); }
  }
  const wc = whites.length;

  const whiteHtml = whites.map(function (m) {
    const isC = m % 12 === 0;
    const on = target.indexOf(m) >= 0;
    const label = withNames || mini
      ? '<span class="pkey-name' + (isC ? ' is-c' : '') + '">' + noteName(m) + '</span>'
      : '';
    const oct = isC ? '<span class="pkey-oct">' + octaveOf(m) + '</span>' : '';
    return '<button class="pkey white' + (on ? ' target' : '') + (isC ? ' key-c' : '') + '" data-midi="' + m + '" type="button" aria-label="' + noteLabel(m) + '" aria-pressed="false">' +
      '<span class="pkey-face">' + label + oct + '</span>' +
    '</button>';
  }).join('');

  const blackHtml = blacks.map(function (item) {
    const left = ((item.after + 0.69) / wc) * 100;
    const width = (0.62 / wc) * 100;
    const on = target.indexOf(item.m) >= 0;
    return '<button class="pkey black' + (on ? ' target' : '') + '" data-midi="' + item.m + '" type="button" aria-label="' + noteLabel(item.m) + '" aria-pressed="false" style="left:' + left + '%;width:' + width + '%"></button>';
  }).join('');

  return '<div class="piano' + (mini ? ' mini' : '') + '" data-start="' + start + '" data-end="' + end + '">' +
    '<div class="piano-whites">' + whiteHtml + '</div>' +
    '<div class="piano-blacks">' + blackHtml + '</div>' +
  '</div>';
}

/* ---------- entrada con puntero ---------- */

const pointerNotes = new Map();

document.addEventListener('pointerdown', function (event) {
  const key = event.target.closest ? event.target.closest('.pkey') : null;
  if (!key) return;
  event.preventDefault();
  const midi = Number(key.dataset.midi);
  if (!Number.isFinite(midi)) return;
  try { key.setPointerCapture(event.pointerId); } catch (err) { /* sin captura */ }
  pointerNotes.set(event.pointerId, midi);
  noteOn(midi);
}, { passive: false });

function releasePointer(event) {
  const midi = pointerNotes.get(event.pointerId);
  if (midi == null) return;
  pointerNotes.delete(event.pointerId);
  noteOff(midi);
}

document.addEventListener('pointerup', releasePointer);
document.addEventListener('pointercancel', releasePointer);
window.addEventListener('blur', function () {
  pointerNotes.clear();
  Object.keys(typedKeys).forEach(function (k) { delete typedKeys[k]; });
  allNotesOff();
  if (sustainOn) setSustain(false);
});

/* Accesibilidad: activar con Enter o Espacio. */
document.addEventListener('click', function (event) {
  if (event.detail !== 0) return;
  const key = event.target.closest ? event.target.closest('.pkey') : null;
  if (!key) return;
  const midi = Number(key.dataset.midi);
  if (!Number.isFinite(midi)) return;
  noteOn(midi);
  setTimeout(function () { noteOff(midi); }, 420);
});

/* ---------- teclado del computador ---------- */

const COMPUTER_KEYS = {
  a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11,
  k: 12, o: 13, l: 14, p: 15, ';': 16, "'": 17
};

const typedKeys = {};

/* Si hay una hoja abierta con teclado guiado, las teclas del computador
   tocan el rango visible de esa hoja, no el rango del piano libre. */
function computerKeyRange() {
  const sheet = document.getElementById('sheet');
  const board = sheet && !sheet.hidden ? sheet.querySelector('.guide-board .piano') : null;
  if (board) {
    const start = Number(board.dataset.start);
    const end = Number(board.dataset.end);
    if (Number.isFinite(start) && Number.isFinite(end)) return { start: start, end: end };
  }
  return { start: pianoStart(), end: pianoEnd() };
}

function typingInField(el) {
  if (!el) return false;
  const tag = (el.tagName || '').toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
}

document.addEventListener('keydown', function (event) {
  if (typingInField(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;

  if (event.key === 'Shift') {
    if (!sustainOn) setSustain(true);
    return;
  }
  if (event.key === 'Escape') {
    const sheet = document.getElementById('sheet');
    if (sheet && !sheet.hidden) { closeSheet(); return; }
  }

  const key = event.key.toLowerCase();
  const offset = COMPUTER_KEYS[key];
  if (offset == null || event.repeat || typedKeys[key]) return;
  const range = computerKeyRange();
  const midi = range.start + offset;
  if (midi > range.end) return;
  event.preventDefault();
  typedKeys[key] = midi;
  noteOn(midi);
});

document.addEventListener('keyup', function (event) {
  if (event.key === 'Shift') { setSustain(false); return; }
  const key = event.key.toLowerCase();
  const midi = typedKeys[key];
  if (midi == null) return;
  delete typedKeys[key];
  noteOff(midi);
});

/* ---------- MIDI ---------- */

let midiAccess = null;
let midiInputs = [];
let midiConnected = false;

function midiSupported() {
  return typeof navigator !== 'undefined' && typeof navigator.requestMIDIAccess === 'function';
}

function connectMidi() {
  if (!midiSupported()) {
    toast('Este navegador no admite teclados MIDI. Usa las teclas o la pantalla.');
    return;
  }
  if (midiAccess) { updateMidiUi(); return; }
  navigator.requestMIDIAccess({ sysex: false }).then(function (access) {
    midiAccess = access;
    midiInputs = [];
    access.inputs.forEach(function (input) {
      midiInputs.push(input);
      input.onmidimessage = onMidiMessage;
    });
    midiAccess.onstatechange = function () {
      midiInputs = [];
      midiAccess.inputs.forEach(function (input) {
        midiInputs.push(input);
        input.onmidimessage = onMidiMessage;
      });
      updateMidiUi();
    };
    midiConnected = midiInputs.length > 0;
    updateMidiUi();
    if (midiConnected) toast('Teclado MIDI conectado: ' + midiInputs[0].name);
    else toast('MIDI disponible, pero no hay teclados conectados.');
  }).catch(function () {
    toast('No se pudo acceder a MIDI. Revisa el permiso del navegador.');
  });
}

function onMidiMessage(message) {
  const data = message.data;
  const command = data[0] & 0xf0;
  const note = data[1];
  const velocity = data[2];
  if (command === 0x90 && velocity > 0) {
    noteOn(note, 0.06 + (velocity / 127) * 0.16);
  } else if (command === 0x80 || (command === 0x90 && velocity === 0)) {
    noteOff(note);
  }
}

function updateMidiUi() {
  const el = document.getElementById('midiStatus');
  if (!el) return;
  if (midiConnected) {
    el.textContent = 'MIDI: ' + (midiInputs[0] ? midiInputs[0].name : 'conectado');
    el.classList.add('ok');
  } else if (midiAccess) {
    el.textContent = 'MIDI listo, sin teclado';
    el.classList.remove('ok');
  } else {
    el.textContent = midiSupported() ? 'Conectar teclado MIDI' : 'MIDI no disponible';
    el.classList.remove('ok');
  }
}

/* ---------- controles del piano ---------- */

function shiftOctave(delta) {
  const next = clamp(Number(state.octave) + delta, 2, 5);
  if (next === Number(state.octave)) return;
  state.octave = next;
  saveState();
  refreshView();
}

function setRange(n) {
  const value = Number(n) === 1 ? 1 : 2;
  if (value === Number(state.range)) return;
  state.range = value;
  saveState();
  refreshView();
}

function toggleLabels() {
  state.labels = !state.labels;
  saveState();
  refreshView();
}

function refreshView() {
  const y = window.scrollY;
  render();
  window.scrollTo({ top: y, behavior: 'auto' });
}

/* ------------------------------------------------------------
   PIEZAS: ejercicios y canciones
   ------------------------------------------------------------ */

let currentPiece = null;
let guided = { active: false, index: 0, correct: 0, errors: 0, pressed: {}, timer: null, startedAt: 0 };
let reading = { active: false, list: [], index: 0, score: 0, errors: 0, answered: false, timer: null };

function openPiece(meta) {
  stopMetronome();
  stopGuided();
  stopReading();
  stopRoutineTimer();
  stopPlayback();
  currentPiece = meta;
  guided = { active: false, index: 0, correct: 0, errors: 0, pressed: {}, timer: null, startedAt: 0 };
  openSheet(pieceSheetHtml(meta));
  resetPieceFrame();
}

function pieceFinger(meta, index) {
  if (!meta.fingers || meta.fingers[index] == null) return '';
  const f = meta.fingers[index];
  const names = { 1: 'pulgar', 2: 'índice', 3: 'medio', 4: 'anular', 5: 'meñique' };
  return 'Dedo ' + f + (names[f] ? ' · ' + names[f] : '');
}

function pieceSheetHtml(meta) {
  const range = rangeForNotes(meta.notes);
  return '' +
    '<div class="spread">' +
      '<div><h2 class="sheet-title" id="sheet-title">' + esc(meta.title) + '</h2>' +
      '<p class="sheet-sub">' + esc(meta.subtitle) + '</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button>' +
    '</div>' +
    '<div class="piece-tags">' +
      '<span class="tag">' + esc(meta.level) + '</span>' +
      (meta.hand ? '<span class="tag">Mano ' + esc(meta.hand.toLowerCase()) + '</span>' : '') +
      '<span class="tag">♩ = ' + meta.bpm + '</span>' +
      '<span class="tag">' + meta.notes.length + ' notas</span>' +
    '</div>' +
    '<div class="piece-stage">' +
      '<div class="piece-staff" id="guidedStaff">' + staffSvg(currentMidis(meta.notes[0])[0]) + '</div>' +
      '<div class="piece-readout">' +
        '<strong id="guidedNote">' + esc(noteLabel(currentMidis(meta.notes[0])[0])) + '</strong>' +
        '<span id="guidedFinger">' + esc(pieceFinger(meta, 0)) + '</span>' +
      '</div>' +
    '</div>' +
    '<div class="progress" style="margin-top:10px"><span id="guidedBar" style="width:2%"></span></div>' +
    '<div class="spread" style="margin-top:6px">' +
      '<span class="tiny muted" id="guidedCount">Nota 1 de ' + meta.notes.length + '</span>' +
      '<span class="tiny muted" id="guidedScore">Escucha y repite</span>' +
    '</div>' +
    '<div class="guide-board" style="margin-top:12px">' + keyboardHtml({ start: range.start, end: range.end, mini: true }) + '</div>' +
    '<p class="guide-msg" id="guidedMsg">Pulsa «Practicar» y toca la nota iluminada. También puedes usar las teclas A–K del computador o un teclado MIDI.</p>' +
    '<div class="piece-actions">' +
      '<button class="btn btn-primary" id="playerPlay" data-action="play-player">' + icon('play', 18) + '<span>Escuchar</span></button>' +
      '<button class="btn btn-gold" id="guideStart" data-action="start-guided">' + icon('target', 17) + 'Practicar</button>' +
      '<button class="btn btn-ghost" data-action="reset-piece">' + icon('reset', 16) + 'Reiniciar</button>' +
    '</div>' +
    '<div class="card flat" style="margin-top:14px">' +
      '<strong style="font-size:13.5px">' + icon('star', 14) + ' Cómo practicarlo</strong>' +
      '<p class="small" style="margin-top:6px;line-height:1.55">' + esc(meta.description) + '</p>' +
      (meta.tip ? '<p class="small muted" style="margin-top:6px;line-height:1.55">' + esc(meta.tip) + '</p>' : '') +
    '</div>' +
    '<div class="row wrap" style="margin-top:12px">' +
      '<button class="btn btn-ghost btn-sm" data-action="toggle-double">' + icon('speaker', 15) + (state.octaveDouble ? 'Doble octava: sí' : 'Doble octava: no') + '</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="open-reading">' + icon('staff', 15) + 'Juego de lectura</button>' +
    '</div>';
}

function setPieceFrame(index, showTarget, playing) {
  if (!currentPiece) return;
  const ev = currentPiece.notes[index];
  if (!ev) return;
  const midis = currentMidis(ev);
  const staff = document.getElementById('guidedStaff');
  const name = document.getElementById('guidedNote');
  const finger = document.getElementById('guidedFinger');
  const count = document.getElementById('guidedCount');
  const bar = document.getElementById('guidedBar');

  if (staff) staff.innerHTML = staffSvg(midis[0]);
  if (name) name.textContent = midis.map(noteLabel).join(' + ');
  if (finger) finger.textContent = pieceFinger(currentPiece, index);
  if (count) count.textContent = 'Nota ' + (index + 1) + ' de ' + currentPiece.notes.length;
  if (bar) bar.style.width = Math.max(2, Math.round(((index + 1) / currentPiece.notes.length) * 100)) + '%';

  document.querySelectorAll('.guide-board .pkey').forEach(function (key) {
    const m = Number(key.dataset.midi);
    key.classList.toggle('target', showTarget && midis.indexOf(m) >= 0);
    key.classList.toggle('playing', !!playing && midis.indexOf(m) >= 0);
  });
}

function resetPieceFrame() {
  if (!currentPiece) return;
  guided.index = 0;
  setPieceFrame(0, false, false);
  setGuideMessage('Pulsa «Practicar» y toca la nota iluminada. También puedes usar las teclas A–K o un teclado MIDI.');
  const startBtn = document.getElementById('guideStart');
  if (startBtn) startBtn.innerHTML = icon('target', 17) + 'Practicar';
  const score = document.getElementById('guidedScore');
  if (score) score.textContent = 'Escucha y repite';
}

function setGuideMessage(text, kind) {
  const el = document.getElementById('guidedMsg');
  if (!el) return;
  el.textContent = text;
  el.className = 'guide-msg' + (kind ? ' ' + kind : '');
}

function startGuided() {
  if (!currentPiece) return;
  /* Al repetir desde la hoja de resultados hay que reconstruir el teclado. */
  if (!document.getElementById('guidedStaff')) openPiece(currentPiece);
  stopPlayback();
  guided.active = true;
  guided.index = 0;
  guided.correct = 0;
  guided.errors = 0;
  guided.pressed = {};
  guided.startedAt = Date.now();
  setPieceFrame(0, true, false);
  setGuideMessage('Toca la tecla iluminada: ' + currentMidis(currentPiece.notes[0]).map(noteLabel).join(' + ') + '.', 'wait');
  const startBtn = document.getElementById('guideStart');
  if (startBtn) startBtn.innerHTML = icon('target', 17) + 'Escuchando…';
  const score = document.getElementById('guidedScore');
  if (score) score.textContent = 'Aciertos: 0 · Errores: 0';
  refreshGuideScore();
}

function refreshGuideScore() {
  const score = document.getElementById('guidedScore');
  if (score) score.textContent = 'Aciertos: ' + guided.correct + ' · Errores: ' + guided.errors;
}

function stopGuided() {
  if (guided.timer) clearTimeout(guided.timer);
  guided.timer = null;
  guided.active = false;
}

function handleGuidedNote(midi) {
  if (!guided.active || !currentPiece) return;
  const ev = currentPiece.notes[guided.index];
  if (!ev) return;
  const target = currentMidis(ev);

  if (target.indexOf(midi) < 0) {
    guided.errors++;
    flashKey(midi, 'wrong', 300);
    setGuideMessage('Esa no era. Busca ' + target.map(noteLabel).join(' + ') + ' y vuelve a probar.', 'bad');
    refreshGuideScore();
    return;
  }

  if (target.length > 1) {
    guided.pressed[midi] = true;
    const complete = target.every(function (m) { return guided.pressed[m]; });
    if (!complete) {
      setGuideMessage('Bien: ' + noteLabel(midi) + '. Faltan ' + target.filter(function (m) { return !guided.pressed[m]; }).map(noteLabel).join(' y ') + '.', 'wait');
      return;
    }
  }

  guided.correct++;
  guided.pressed = {};
  target.forEach(function (m) { flashKey(m, 'right', 260); });
  setGuideMessage('¡Bien! ' + target.map(noteLabel).join(' + ') + '.', 'good');
  refreshGuideScore();

  guided.timer = setTimeout(function () {
    if (!guided.active) return;
    guided.index++;
    if (guided.index >= currentPiece.notes.length) {
      finishGuided();
      return;
    }
    setPieceFrame(guided.index, true, false);
    setGuideMessage('Ahora: ' + currentMidis(currentPiece.notes[guided.index]).map(noteLabel).join(' + ') + '.', 'wait');
  }, 240);
}

function finishGuided() {
  if (!currentPiece) return;
  guided.active = false;
  const total = guided.correct + guided.errors;
  const accuracy = total ? Math.round((guided.correct / total) * 100) : 100;
  const secs = Math.max(1, Math.round((Date.now() - guided.startedAt) / 1000));

  addPractice(currentPiece.minutes);
  const prev = state.pieces[currentPiece.id] || { best: 0, plays: 0 };
  state.pieces[currentPiece.id] = {
    best: Math.max(prev.best || 0, accuracy),
    plays: (prev.plays || 0) + 1,
    date: todayKey()
  };
  saveState();

  openSheet(
    '<div class="spread"><div><h2 class="sheet-title" id="sheet-title">' + (accuracy === 100 ? 'Perfecto' : 'Buen trabajo') + '</h2>' +
      '<p class="sheet-sub">' + esc(currentPiece.title) + '</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button></div>' +
    '<div class="result-hero"><strong>' + accuracy + '%</strong><span>de precisión</span></div>' +
    '<div class="result-grid">' +
      '<div class="stat"><strong>' + guided.correct + '</strong><span>Aciertos</span></div>' +
      '<div class="stat"><strong>' + guided.errors + '</strong><span>Errores</span></div>' +
      '<div class="stat"><strong>' + secs + '</strong><span>Segundos</span></div>' +
      '<div class="stat"><strong>' + (state.pieces[currentPiece.id].best) + '%</strong><span>Tu récord</span></div>' +
    '</div>' +
    '<div class="player-block" style="margin-top:14px"><strong>Qué hacer ahora</strong><p>' +
      (accuracy >= 95 ? 'Repite una vez más y después sube un poco el tempo. La constancia vale más que la prisa.' :
        'Repite el ejercicio lento y fíjate en las notas que fallaron. Si sigues fallando, divide la pieza en fragmentos de dos compases.') +
    '</p></div>' +
    '<div class="sheet-actions">' +
      '<button class="btn btn-primary" data-action="start-guided">Repetir</button>' +
      '<button class="btn btn-ghost" data-action="nav-tab" data-view="practica" data-tab="canciones">Otras piezas</button>' +
      '<button class="btn btn-ghost" data-action="close-sheet">Cerrar</button>' +
    '</div>'
  );
}

function playDemo() {
  if (!currentPiece) return;
  stopGuided();
  resetPieceFrame();
  const notes = currentPiece.notes;
  playSequence(notes, currentPiece.bpm, {
    onEvent: function (i) {
      setPieceFrame(i, true, true);
      const score = document.getElementById('guidedScore');
      if (score) score.textContent = 'Escuchando';
    },
    onEnd: function () {
      if (!currentPiece) return;
      setPieceFrame(notes.length - 1, false, false);
      const score = document.getElementById('guidedScore');
      if (score) score.textContent = 'Escucha y repite';
      setGuideMessage('Ahora pulsa «Practicar» y hazlo tú.', 'wait');
    }
  });
}

/* ------------------------------------------------------------
   JUEGO DE LECTURA
   ------------------------------------------------------------ */

function openReading() {
  stopMetronome();
  stopGuided();
  stopRoutineTimer();
  stopPlayback();
  const pool = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83];
  reading = {
    active: true,
    list: shuffle(pool).slice(0, 10),
    index: 0,
    score: 0,
    errors: 0,
    answered: false,
    timer: null
  };
  state.readPlays = (state.readPlays || 0) + 1;
  saveState();
  renderReading();
}

function stopReading() {
  if (reading.timer) clearTimeout(reading.timer);
  reading.timer = null;
  reading.active = false;
}

function renderReading() {
  const midi = reading.list[reading.index];
  openSheet(
    '<div class="spread">' +
      '<div><h2 class="sheet-title" id="sheet-title">Lectura en clave de Sol</h2>' +
      '<p class="sheet-sub">Pregunta ' + (reading.index + 1) + ' de ' + reading.list.length + ' · toca la nota escrita</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button>' +
    '</div>' +
    '<div class="progress" style="margin-top:12px"><span style="width:' + Math.round((reading.index / reading.list.length) * 100) + '%"></span></div>' +
    '<div class="spread" style="margin-top:8px"><span class="quiz-score">Aciertos: ' + reading.score + '</span><span class="quiz-score">Mejor: ' + (state.readBest || 0) + '/10</span></div>' +
    '<div class="reading-stage"><div class="reading-staff" id="readingStaff">' + staffSvg(midi, { label: false }) + '</div></div>' +
    '<p class="reading-msg" id="readingMsg">Toca la nota en el teclado. Si dudas, cuenta las líneas desde el Do central.</p>' +
    '<div class="guide-board">' + keyboardHtml({ start: 60, end: 83, mini: true }) + '</div>' +
    '<div class="sheet-actions">' +
      '<button class="btn btn-ghost" data-action="reading-skip">Saltar esta nota</button>' +
      '<button class="btn btn-ghost" data-action="reading-hint">Ver pista</button>' +
      '<button class="btn btn-ghost" data-action="close-sheet">Salir</button>' +
    '</div>'
  );
}

function handleReadingNote(midi) {
  if (!reading.active || reading.answered) return;
  const target = reading.list[reading.index];
  if (midi !== target) {
    reading.errors++;
    flashKey(midi, 'wrong', 280);
    const msg = document.getElementById('readingMsg');
    if (msg) {
      msg.textContent = 'No es esa. La nota escrita es ' + noteLabel(target) + '. Inténtalo otra vez.';
      msg.className = 'reading-msg bad';
    }
    document.querySelectorAll('.guide-board .pkey').forEach(function (key) {
      if (Number(key.dataset.midi) === target) key.classList.add('hint');
    });
    return;
  }

  reading.answered = true;
  reading.score++;
  flashKey(midi, 'right', 320);
  const msg = document.getElementById('readingMsg');
  if (msg) {
    msg.textContent = '¡Correcto! ' + noteLabel(target) + '.';
    msg.className = 'reading-msg good';
  }
  reading.timer = setTimeout(function () {
    if (!reading.active) return;
    reading.index++;
    reading.answered = false;
    if (reading.index >= reading.list.length) finishReading();
    else renderReading();
  }, 850);
}

function skipReading() {
  if (reading.answered) return;
  reading.answered = true;
  const target = reading.list[reading.index];
  const msg = document.getElementById('readingMsg');
  if (msg) {
    msg.textContent = 'Era ' + noteLabel(target) + '. La veremos otra vez.';
    msg.className = 'reading-msg bad';
  }
  flashKey(target, 'hint', 900);
  reading.timer = setTimeout(function () {
    if (!reading.active) return;
    reading.index++;
    reading.answered = false;
    if (reading.index >= reading.list.length) finishReading();
    else renderReading();
  }, 1000);
}

function hintReading() {
  const target = reading.list[reading.index];
  flashKey(target, 'hint', 900);
  const msg = document.getElementById('readingMsg');
  if (msg) {
    msg.textContent = 'Pista: ' + noteLabel(target) + '. Está en el teclado iluminado.';
    msg.className = 'reading-msg wait';
  }
}

function finishReading() {
  reading.active = false;
  const score = reading.score;
  if (score > (state.readBest || 0)) state.readBest = score;
  saveState();
  addPractice(3);
  openSheet(
    '<div class="spread"><div><h2 class="sheet-title" id="sheet-title">Resultado de lectura</h2>' +
      '<p class="sheet-sub">' + score + ' de ' + reading.list.length + ' notas correctas</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button></div>' +
    '<div class="result-hero"><strong>' + Math.round((score / reading.list.length) * 100) + '%</strong><span>de aciertos</span></div>' +
    '<div class="player-block" style="margin-top:14px"><strong>Tu récord: ' + (state.readBest || 0) + '/10</strong><p>' +
      (score >= 9 ? 'Lees con seguridad. Prueba el modo de dos octavas y luego añade alteraciones.' :
        score >= 6 ? 'Buen nivel. Repasa las líneas y espacios del pentagrama y vuelve a intentarlo.' :
          'Ve despacio: identifica primero Do, Mi y Sol, y cuenta desde ahí. La lectura mejora con cinco minutos diarios.') +
    '</p></div>' +
    '<div class="sheet-actions">' +
      '<button class="btn btn-primary" data-action="open-reading">Repetir</button>' +
      '<button class="btn btn-ghost" data-action="nav" data-view="teoria">Repasar lectura</button>' +
      '<button class="btn btn-ghost" data-action="close-sheet">Cerrar</button>' +
    '</div>'
  );
}

/* ------------------------------------------------------------
   ENTRADA GLOBAL DE NOTAS
   ------------------------------------------------------------ */

function handleNoteInput(midi) {
  const now = document.getElementById('nowPlaying');
  if (now) now.textContent = noteLabel(midi);
  if (reading.active) { handleReadingNote(midi); return; }
  if (guided.active) { handleGuidedNote(midi); return; }
}
