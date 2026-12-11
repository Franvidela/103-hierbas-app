/* ============================================================
   Guitarra paso a paso — instrumento y práctica
   Mástil, acordes, afinador, cambios, riffs y canciones.
   ============================================================ */
'use strict';

/* ---------- mástil interactivo ---------- */

document.addEventListener('click', function (event) {
  const cell = event.target.closest ? event.target.closest('.fret-cell') : null;
  if (!cell) return;
  const s = Number(cell.dataset.string);
  const f = Number(cell.dataset.fret);
  if (!s && s !== 0) return;
  const midi = playFret(s, f);
  const readout = document.getElementById('fretReadout');
  if (readout) {
    readout.innerHTML = '<strong>' + noteLabel(midi) + '</strong><span>' + s + '.ª cuerda · traste ' + f + '</span>';
  }
  if (typeof handleFretPlayed === 'function') handleFretPlayed(s, f, midi);
});

/* ---------- ficha de acorde ---------- */

function openChord(id) {
  const chord = chordById(id);
  if (!chord) return;
  const rel = chord.songs && chord.songs.length ? chord.songs : [];
  const notes = chordNotes(chord);
  const highlights = notes.map(function (n) {
    return { string: n.string, fret: n.fret, label: noteName(n.midi), root: n.midi % 12 === tonicPc(chord.symbol) };
  });

  openSheet(
    '<div class="spread">' +
      '<div><h2 class="sheet-title" id="sheet-title">' + esc(chord.symbol) + ' · ' + esc(chord.name) + '</h2>' +
      '<p class="sheet-sub">' + esc(chordLevelLabel(chord.level)) + ' · ' + esc(chord.formula) + '</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button>' +
    '</div>' +
    '<div class="chord-detail">' +
      '<div class="chord-detail-svg">' + chordSvg(chord) + '</div>' +
      '<div class="chord-detail-info">' +
        '<p class="small"><strong>Notas:</strong> ' + esc(chord.notes) + '</p>' +
        '<p class="small"><strong>Fórmula:</strong> ' + esc(chord.formula) + '</p>' +
        '<p class="small" style="margin-top:6px">' + esc(chord.tip) + '</p>' +
        '<div class="sheet-actions" style="margin-top:10px">' +
          '<button class="btn btn-primary btn-sm" data-action="strum-chord" data-id="' + chord.id + '" data-dir="down">' + icon('speaker', 14) + 'Escuchar</button>' +
          '<button class="btn btn-ghost btn-sm" data-action="strum-chord" data-id="' + chord.id + '" data-dir="up">' + icon('ear', 14) + 'Hacia arriba</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="neck-box" style="margin-top:14px">' + fretboardSvg({ highlight: highlights, labels: true }) + '</div>' +
    '<p class="caption">Las notas del acorde sobre el mástil. Toca una cuerda para oírla.</p>' +
    (rel.length ? '<div class="player-block"><strong>' + icon('music', 14) + ' Canciones con este acorde</strong>' +
      '<p>' + rel.map(esc).join(' · ') + '</p></div>' : '') +
    '<div class="sheet-actions">' +
      '<button class="btn btn-primary" data-action="nav-tab" data-view="practica" data-tab="acordes">' + icon('change', 16) + 'Practicar cambios</button>' +
      '<button class="btn btn-ghost" data-action="close-sheet">Cerrar</button>' +
    '</div>'
  );
}

function tonicPc(symbol) {
  const m = String(symbol).match(/^([A-G])([#b]?)/);
  if (!m) return 0;
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
  return (base + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
}

function strumChordById(id, direction) {
  const chord = chordById(id);
  if (!chord) return;
  strumChord(chord, direction || 'down', 0, { gain: 0.16 });
  if (direction === 'up') {
    setTimeout(function () { strumChord(chord, 'down', 0, { gain: 0.13 }); }, 420);
  }
  addPractice(1);
}

/* ------------------------------------------------------------
   AFINADOR
   ------------------------------------------------------------ */

const tuner = {
  active: false,
  stream: null,
  source: null,
  analyser: null,
  raf: null,
  buffer: null,
  target: null,
  lastAt: 0,
  freq: 0,
  started: false
};

function tunerTarget() {
  return tuner.target ? stringByNumber(tuner.target) : null;
}

function selectTunerString(n) {
  const num = Number(n);
  tuner.target = num >= 1 && num <= 6 ? num : null;
  const s = tunerTarget();
  document.querySelectorAll('[data-action="tuner-string"]').forEach(function (btn) {
    const active = Number(btn.dataset.string) === tuner.target;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  const auto = document.getElementById('tunerAuto');
  if (auto) {
    auto.classList.toggle('active', !tuner.target);
    auto.setAttribute('aria-pressed', !tuner.target ? 'true' : 'false');
  }
  if (s && !tuner.active) {
    pluck(s.midi, 0, { gain: 0.3 });
    setTunerReadout(s.midi, s.midi, 0, s);
  }
  if (!tuner.active) {
    const status = document.getElementById('tunerStatus');
    if (status) status.textContent = s ? 'Referencia: ' + s.label + ' · ' + noteLabel(s.midi) : 'Elige una cuerda o activa el micrófono.';
  }
}

function setTunerReadout(freq, targetMidi, cents, stringInfo) {
  const noteEl = document.getElementById('tunerNote');
  const freqEl = document.getElementById('tunerFreq');
  const centsEl = document.getElementById('tunerCents');
  const needle = document.getElementById('tunerNeedle');
  if (!noteEl) return;
  noteEl.textContent = targetMidi != null ? noteLabel(Math.round(targetMidi)) : '—';
  if (freqEl) freqEl.textContent = freq > 0 ? freq.toFixed(1) + ' Hz' : '—';
  if (centsEl) {
    if (freq <= 0) {
      centsEl.textContent = '—';
      centsEl.className = 'tuner-cents';
    } else {
      const c = Math.round(cents);
      centsEl.textContent = (c > 0 ? '+' : '') + c + ' cents';
      centsEl.className = 'tuner-cents' + (Math.abs(c) <= 4 ? ' in-tune' : Math.abs(c) <= 15 ? ' close' : '');
    }
  }
  if (needle) {
    const pos = freq > 0 ? clamp(50 + cents / 2, 3, 97) : 50;
    needle.style.left = pos + '%';
    needle.className = 'tuner-needle' + (freq > 0 && Math.abs(cents) <= 4 ? ' in-tune' : '');
  }
  const status = document.getElementById('tunerStatus');
  if (status && tuner.active) {
    if (freq <= 0) status.textContent = 'Toca una cuerda y deja que suene…';
    else if (stringInfo && Math.abs(cents) <= 4) status.textContent = '¡' + stringInfo.label + ' afinada! Sigue con la siguiente.';
    else if (stringInfo) status.textContent = (cents < 0 ? 'Afloja un poco' : 'Tensa un poco') + ' la ' + stringInfo.n + '.ª cuerda (' + stringInfo.label + ').';
    else status.textContent = 'Nota detectada: ' + noteName(Math.round(targetMidi)) + '.';
  }
}

async function toggleTunerMic() {
  if (tuner.active) { stopTuner(); return; }
  const c = audioCtx();
  if (!c) { toast('Este dispositivo no permite reproducir audio.'); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    toast('Este navegador no permite usar el micrófono.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
    tuner.stream = stream;
    tuner.source = c.createMediaStreamSource(stream);
    tuner.analyser = c.createAnalyser();
    tuner.analyser.fftSize = 2048;
    tuner.analyser.smoothingTimeConstant = 0.2;
    tuner.source.connect(tuner.analyser);
    tuner.buffer = new Float32Array(tuner.analyser.fftSize);
    tuner.active = true;
    tuner.lastAt = 0;
    state.tunerUses = (state.tunerUses || 0) + 1;
    saveState();
    const btn = document.getElementById('tunerMicBtn');
    if (btn) btn.innerHTML = icon('stop', 16) + 'Detener micrófono';
    const status = document.getElementById('tunerStatus');
    if (status) status.textContent = 'Escuchando… toca una cuerda al aire.';
    tuner.raf = requestAnimationFrame(tunerLoop);
  } catch (err) {
    toast('No se pudo abrir el micrófono. Revisa el permiso del navegador.');
  }
}

function tunerLoop(now) {
  if (!tuner.active || !tuner.analyser) return;
  tuner.raf = requestAnimationFrame(tunerLoop);
  if (now - tuner.lastAt < 90) return;
  tuner.lastAt = now;

  tuner.analyser.getFloatTimeDomainData(tuner.buffer);
  const freq = autoCorrelate(tuner.buffer, tuner.analyser.context.sampleRate);
  const target = tunerTarget();

  if (!freq || freq < 55 || freq > 520) {
    tuner.freq = 0;
    if (target) setTunerReadout(0, target.midi, 0, target);
    else setTunerReadout(0, null, 0, null);
    return;
  }

  if (target) {
    let f = freq;
    while (f > target.freq * 1.9) f /= 2;
    while (f < target.freq / 1.9) f *= 2;
    const cents = 1200 * Math.log2(f / target.freq);
    tuner.freq = f;
    setTunerReadout(f, target.midi, cents, target);
  } else {
    const midi = 69 + 12 * Math.log2(freq / 440);
    const nearest = Math.round(midi);
    const cents = (midi - nearest) * 100;
    const stringInfo = nearestString(nearest);
    tuner.freq = freq;
    setTunerReadout(freq, nearest, cents, stringInfo);
  }
}

function nearestString(midi) {
  let best = null;
  let bestDist = 999;
  GUITAR_STRINGS.forEach(function (s) {
    const dist = Math.abs(midi - s.midi);
    if (dist < bestDist) { bestDist = dist; best = s; }
  });
  return bestDist <= 3 ? best : null;
}

/* Autocorrelación normalizada en el rango de la guitarra. */
function autoCorrelate(buf, sampleRate) {
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.006) return -1;

  const minLag = Math.floor(sampleRate / 520);
  const maxLag = Math.ceil(sampleRate / 60);
  let bestLag = -1;
  let bestCorr = 0;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let sum = 0;
    let e1 = 0;
    let e2 = 0;
    for (let i = 0; i < buf.length - lag; i += 2) {
      sum += buf[i] * buf[i + lag];
      e1 += buf[i] * buf[i];
      e2 += buf[i + lag] * buf[i + lag];
    }
    const corr = sum / Math.sqrt(e1 * e2 + 1e-9);
    if (corr > bestCorr) { bestCorr = corr; bestLag = lag; }
  }

  if (bestLag < 0 || bestCorr < 0.45) return -1;

  /* Interpolación parabólica para afinar el resultado. */
  let lag = bestLag;
  if (lag > minLag && lag < maxLag) {
    const prev = correlationAt(buf, lag - 1);
    const next = correlationAt(buf, lag + 1);
    const denom = prev + next - 2 * bestCorr;
    if (Math.abs(denom) > 1e-6) lag = lag + (prev - next) / (2 * denom);
  }

  return sampleRate / lag;
}

function correlationAt(buf, lag) {
  let sum = 0;
  let e1 = 0;
  let e2 = 0;
  for (let i = 0; i < buf.length - lag; i += 2) {
    sum += buf[i] * buf[i + lag];
    e1 += buf[i] * buf[i];
    e2 += buf[i + lag] * buf[i + lag];
  }
  return sum / Math.sqrt(e1 * e2 + 1e-9);
}

function stopTuner() {
  tuner.active = false;
  if (tuner.raf) cancelAnimationFrame(tuner.raf);
  tuner.raf = null;
  if (tuner.source) { try { tuner.source.disconnect(); } catch (err) { /* sin conexión */ } }
  tuner.source = null;
  if (tuner.stream) {
    tuner.stream.getTracks().forEach(function (t) { t.stop(); });
    tuner.stream = null;
  }
  tuner.analyser = null;
  const btn = document.getElementById('tunerMicBtn');
  if (btn) btn.innerHTML = icon('mic', 16) + 'Activar micrófono';
  const status = document.getElementById('tunerStatus');
  if (status) status.textContent = 'Micrófono detenido. Puedes usar las cuerdas de referencia.';
  const note = document.getElementById('tunerNote');
  if (note) note.textContent = '—';
  const needle = document.getElementById('tunerNeedle');
  if (needle) { needle.style.left = '50%'; needle.className = 'tuner-needle'; }
  const cents = document.getElementById('tunerCents');
  if (cents) { cents.textContent = '—'; cents.className = 'tuner-cents'; }
  const freq = document.getElementById('tunerFreq');
  if (freq) freq.textContent = '—';
}

function playTunerReference(n) {
  selectTunerString(n);
}

/* ------------------------------------------------------------
   ENTRENADOR DE CAMBIOS
   ------------------------------------------------------------ */

const trainer = {
  running: false,
  timer: null,
  beat: 0,
  index: 0,
  changes: 0,
  startedAt: 0,
  nextTime: 0,
  notes: []
};

function trainerChords() {
  return [chordById(state.trainerA) || chordById('G'), chordById(state.trainerB) || chordById('C')];
}

function trainerTick() {
  const c = audioCtx();
  if (!c || !trainer.running) return;
  const per = clamp(Number(state.trainerBeats) || 4, 2, 8);
  const bpm = clamp(Number(state.trainerBpm) || 60, 30, 140);
  const interval = 60 / bpm;

  while (trainer.nextTime < c.currentTime + 0.12) {
    const beat = trainer.beat;
    const index = Math.floor(beat / per) % 2;
    metroClick(trainer.nextTime, beat % per === 0);
    if (beat % per === 0) {
      const change = Math.floor(beat / per);
      if (change > 0) trainer.changes = change;
      const chord = trainerChords()[index];
      strumChord(chord, 'down', trainer.nextTime - c.currentTime, { gain: 0.1 });
      const delay = Math.max(0, (trainer.nextTime - c.currentTime) * 1000);
      setTimeout(function () {
        if (!trainer.running) return;
        trainer.index = index;
        updateTrainerUI();
      }, delay);
    }
    trainer.beat++;
    trainer.nextTime += interval;
  }

  const elapsed = (Date.now() - trainer.startedAt) / 1000;
  const clock = document.getElementById('trainerClock');
  if (clock) clock.textContent = formatClock(Math.max(0, 60 - elapsed));
  if (elapsed >= 60) finishTrainer();
}

function updateTrainerUI() {
  const chords = trainerChords();
  const current = document.getElementById('trainerCurrent');
  const next = document.getElementById('trainerNext');
  const changes = document.getElementById('trainerChanges');
  if (current) current.innerHTML = '<span class="tiny muted">Ahora</span>' + chordSvg(chords[trainer.index], {}) + '<strong>' + chords[trainer.index].symbol + '</strong>';
  if (next) next.innerHTML = '<span class="tiny muted">Después</span>' + chordSvg(chords[(trainer.index + 1) % 2], {}) + '<strong>' + chords[(trainer.index + 1) % 2].symbol + '</strong>';
  if (changes) changes.textContent = String(trainer.changes);
  document.querySelectorAll('#trainerDots .beat-dot').forEach(function (dot, i) {
    dot.classList.toggle('on', i === (trainer.beat % clamp(Number(state.trainerBeats) || 4, 2, 8)));
  });
}

function startTrainer() {
  if (trainer.running) { stopTrainer(); return; }
  const c = audioCtx();
  if (!c) { toast('Este dispositivo no permite reproducir audio.'); return; }
  trainer.running = true;
  trainer.beat = 0;
  trainer.index = 0;
  trainer.changes = 0;
  trainer.startedAt = Date.now();
  trainer.nextTime = c.currentTime + 0.12;
  updateTrainerUI();
  trainer.timer = setInterval(trainerTick, 25);
  const btn = document.getElementById('trainerStart');
  if (btn) btn.innerHTML = icon('stop', 16) + 'Detener';
  toast('Cambia de acorde en el pulso 1 de cada compás.');
}

function stopTrainer() {
  if (trainer.timer) clearInterval(trainer.timer);
  trainer.timer = null;
  trainer.running = false;
  const btn = document.getElementById('trainerStart');
  if (btn) btn.innerHTML = icon('play', 16) + 'Empezar reto de 1 minuto';
  const clock = document.getElementById('trainerClock');
  if (clock) clock.textContent = '01:00';
}

function finishTrainer() {
  const changes = trainer.changes;
  const pair = trainerChords();
  stopTrainer();
  const best = Math.max(state.changesBest || 0, changes);
  state.changesBest = best;
  state.changesPlays = (state.changesPlays || 0) + 1;
  saveState();
  addPractice(2);
  const msg = changes >= 12 ? '¡Buen ritmo! Ya puedes subir 5 BPM.' : changes >= 7 ? 'Buen trabajo. Repite el par y busca más limpieza.' : 'Sin prisa: baja el tempo y prioriza que cada acorde suene entero.';
  openSheet(
    '<div class="spread"><div><h2 class="sheet-title" id="sheet-title">Reto completado</h2>' +
      '<p class="sheet-sub">' + esc(pair[0].symbol) + ' ⇄ ' + esc(pair[1].symbol) + '</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button></div>' +
    '<div class="player-note" style="margin-top:16px"><div class="name" style="font-size:54px">' + changes + '</div><div class="hint">cambios en un minuto · récord ' + best + '</div></div>' +
    '<div class="player-block" style="margin-top:16px"><strong>Qué hacer ahora</strong><p>' + esc(msg) + '</p></div>' +
    '<div class="sheet-actions"><button class="btn btn-primary" data-action="trainer-restart">Otro minuto</button><button class="btn btn-ghost" data-action="close-sheet">Cerrar</button></div>'
  );
}

function setTrainerChord(which, id) {
  if (which === 'a') state.trainerA = id;
  else state.trainerB = id;
  saveState();
  if (trainer.running) stopTrainer();
  updateTrainerUI();
  render();
}

function strumTrainerChord() {
  const chords = trainerChords();
  strumChord(chords[trainer.index], 'down', 0, { gain: 0.18 });
}

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

/* ------------------------------------------------------------
   RIFFS GUIADOS
   ------------------------------------------------------------ */

let riffRun = null;

function openRiff(id, autoplay) {
  const riff = riffById(id);
  if (!riff) return;
  stopSequence();
  stopRiff();
  riffRun = { riff: riff, index: 0, correct: 0, errors: 0, active: false, finished: false };
  openSheet(riffSheetHtml(riff));
  if (autoplay) listenRiff();
}

function riffSheetHtml(riff) {
  return '<div class="spread">' +
      '<div><h2 class="sheet-title" id="sheet-title">' + esc(riff.title) + '</h2>' +
      '<p class="sheet-sub">' + esc(riff.level) + ' · ♩ = ' + riff.bpm + ' · ' + riff.minutes + ' min</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button>' +
    '</div>' +
    '<div class="player-block"><strong>' + icon('tab', 14) + ' Qué vas a tocar</strong><p>' + esc(riff.description) + '</p></div>' +
    '<div class="tab-wrap" id="riffTab">' + tabHtml(riff.notes) + '</div>' +
    '<div class="riff-stage">' +
      '<div class="neck-box" id="riffNeck">' + fretboardSvg({ labels: false }) + '</div>' +
      '<div class="riff-readout" id="riffReadout"><strong>—</strong><span>Activa «Practicar» y toca la nota marcada.</span></div>' +
    '</div>' +
    '<div class="guide-msg wait" id="riffMsg">Pulsa «Practicar» para empezar nota por nota, o «Escuchar» para oír el ejemplo.</div>' +
    '<div class="player-controls" style="flex-wrap:wrap">' +
      '<button class="btn btn-primary" data-action="start-riff">' + icon('target', 16) + 'Practicar</button>' +
      '<button class="btn btn-ghost" data-action="listen-riff">' + icon('speaker', 16) + 'Escuchar</button>' +
      '<button class="btn btn-ghost" data-action="reset-riff">' + icon('reset', 16) + 'Reiniciar</button>' +
    '</div>' +
    '<div class="player-block"><strong>' + icon('star', 14) + ' Consejo</strong><p>' + esc(riff.tip) + '</p></div>';
}

function startRiffPractice() {
  if (!riffRun) return;
  stopSequence();
  riffRun.active = true;
  riffRun.finished = false;
  riffRun.index = 0;
  riffRun.correct = 0;
  riffRun.errors = 0;
  setRiffTarget();
  setRiffMessage('Toca la nota marcada en el mástil. Si te equivocas, la app te lo dirá.', 'wait');
  addPractice(1);
}

function setRiffTarget() {
  if (!riffRun) return;
  const riff = riffRun.riff;
  const ev = riff.notes[riffRun.index];
  if (!ev) return;
  const neck = document.getElementById('riffNeck');
  if (neck) neck.innerHTML = fretboardSvg({ target: { string: ev[0], fret: ev[1] }, labels: false });
  document.querySelectorAll('#riffTab .tab-note').forEach(function (note, i) {
    note.classList.toggle('current', i === riffRun.index);
    note.classList.toggle('done', i < riffRun.index);
  });
  const readout = document.getElementById('riffReadout');
  if (readout) {
    readout.innerHTML = '<strong>' + riffRun.index + '/' + riff.notes.length + '</strong><span>Cuerda ' + ev[0] + ' · traste ' + ev[1] + '</span>';
  }
}

function handleFretPlayed(stringNumber, fret) {
  if (!riffRun || !riffRun.active || riffRun.finished) return;
  const target = riffRun.riff.notes[riffRun.index];
  if (!target) return;
  if (Number(target[0]) === Number(stringNumber) && Number(target[1]) === Number(fret)) {
    riffRun.correct++;
    const note = document.querySelector('#riffTab .tab-note[data-index="' + riffRun.index + '"]');
    if (note) note.classList.add('done');
    riffRun.index++;
    if (riffRun.index >= riffRun.riff.notes.length) {
      finishRiff();
      return;
    }
    setRiffTarget();
    setRiffMessage('¡Bien! Sigue con la siguiente.', 'good');
  } else {
    riffRun.errors++;
    setRiffMessage('Esa no es. La nota objetivo está marcada con el punto dorado: cuerda ' + target[0] + ', traste ' + target[1] + '.', 'bad');
    pluck(midiForFret(target[0], target[1]), 0.18, { gain: 0.18 });
  }
}

function listenRiff() {
  if (!riffRun) return;
  stopRiffPractice();
  const riff = riffRun.riff;
  playRiffSequence(riff, {
    gain: 0.2,
    onEvent: function (i) {
      document.querySelectorAll('#riffTab .tab-note').forEach(function (note, idx) {
        note.classList.toggle('current', idx === i);
        note.classList.remove('done');
      });
      const neck = document.getElementById('riffNeck');
      if (neck && riff.notes[i]) {
        neck.innerHTML = fretboardSvg({ target: { string: riff.notes[i][0], fret: riff.notes[i][1] }, labels: false });
      }
      setRiffMessage('Escuchando… nota ' + (i + 1) + ' de ' + riff.notes.length + '.', 'wait');
    },
    onEnd: function () {
      setRiffMessage('Fin del ejemplo. Ahora pulsa «Practicar» y hazlo tú.', 'wait');
      document.querySelectorAll('#riffTab .tab-note').forEach(function (n) { n.classList.remove('current'); });
    }
  });
}

function stopRiffPractice() {
  if (!riffRun) return;
  riffRun.active = false;
}

function stopRiff() {
  stopSequence();
  stopRiffPractice();
}

function resetRiff() {
  if (!riffRun) return;
  stopSequence();
  riffRun.active = false;
  riffRun.finished = false;
  riffRun.index = 0;
  riffRun.correct = 0;
  riffRun.errors = 0;
  const neck = document.getElementById('riffNeck');
  if (neck) neck.innerHTML = fretboardSvg({ labels: false });
  document.querySelectorAll('#riffTab .tab-note').forEach(function (n) { n.classList.remove('current', 'done'); });
  const readout = document.getElementById('riffReadout');
  if (readout) readout.innerHTML = '<strong>—</strong><span>Activa «Practicar» y toca la nota marcada.</span>';
  setRiffMessage('Listo para empezar de nuevo.', 'wait');
}

function setRiffMessage(text, kind) {
  const el = document.getElementById('riffMsg');
  if (!el) return;
  el.className = 'guide-msg ' + (kind || 'wait');
  el.textContent = text;
}

function finishRiff() {
  if (!riffRun) return;
  riffRun.active = false;
  riffRun.finished = true;
  const total = riffRun.correct + riffRun.errors;
  const accuracy = total ? Math.round((riffRun.correct / total) * 100) : 0;
  const key = 'riff-' + riffRun.riff.id;
  const prev = state.pieces[key] || { best: 0, plays: 0 };
  state.pieces[key] = { best: Math.max(prev.best || 0, accuracy), plays: (prev.plays || 0) + 1, date: todayKey() };
  saveState();
  addPractice(riffRun.riff.minutes);
  setRiffMessage('¡Riff completado con ' + accuracy + '% de precisión!', accuracy >= 85 ? 'good' : 'wait');
  openSheet(
    '<div class="spread"><div><h2 class="sheet-title" id="sheet-title">Riff completado</h2>' +
      '<p class="sheet-sub">' + esc(riffRun.riff.title) + '</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button></div>' +
    '<div class="result-hero" style="margin-top:16px"><strong>' + accuracy + '%</strong><span>precisión · récord ' + state.pieces[key].best + '%</span></div>' +
    '<div class="result-grid"><div class="stat"><strong>' + riffRun.correct + '</strong><span>Aciertos</span></div><div class="stat"><strong>' + riffRun.errors + '</strong><span>Errores</span></div><div class="stat"><strong>' + riffRun.riff.bpm + '</strong><span>BPM</span></div><div class="stat"><strong>' + riffRun.riff.minutes + '</strong><span>Minutos</span></div></div>' +
    '<div class="player-block"><strong>Qué sigue</strong><p>' + (accuracy >= 90 ? 'Excelente. Sube 5 BPM o prueba un riff nuevo.' : accuracy >= 70 ? 'Buen camino. Repite a la misma velocidad y busca limpieza.' : 'Baja el tempo y toca cada nota con calma. La precisión llega antes que la velocidad.') + '</p></div>' +
    '<div class="sheet-actions"><button class="btn btn-primary" data-action="open-riff" data-id="' + riffRun.riff.id + '">Repetir riff</button><button class="btn btn-ghost" data-action="nav-tab" data-view="practica" data-tab="mastil">Elegir otro</button></div>'
  );
}

function previewRiffNote(index) {
  if (!riffRun) return;
  const ev = riffRun.riff.notes[Number(index)];
  if (ev) pluck(midiForFret(ev[0], ev[1]), 0, { gain: 0.22 });
}

/* ------------------------------------------------------------
   CANCIONES
   ------------------------------------------------------------ */

let songRun = null;

function openSong(id, autoplay) {
  const song = songById(id);
  if (!song) return;
  stopSong();
  songRun = { song: song, index: 0, bpm: song.bpm, active: false, timers: [] };
  openSheet(songSheetHtml(song));
  if (autoplay) playSong(false);
}

function songSheetHtml(song) {
  const chords = song.chords;
  const strip = chords.map(function (id, i) {
    return '<span class="song-chord" data-index="' + i + '">' + esc(id) + '</span>';
  }).join('');
  return '<div class="spread">' +
      '<div><h2 class="sheet-title" id="sheet-title">' + esc(song.title) + '</h2>' +
      '<p class="sheet-sub">' + esc(song.subtitle) + ' · ' + esc(song.level) + '</p></div>' +
      '<button class="sheet-close" data-action="close-sheet" aria-label="Cerrar">' + icon('close', 20) + '</button>' +
    '</div>' +
    '<div class="player-block"><strong>' + icon('music', 14) + ' Cómo practicarla</strong><p>' + esc(song.description) + '</p></div>' +
    '<div class="song-strip" id="songStrip">' + strip + '</div>' +
    '<div class="song-stage">' +
      '<div class="song-chord-box" id="songCurrent"><span class="tiny muted">Ahora</span>' + chordSvg(chordById(chords[0]), {}) + '<strong>' + esc(chords[0]) + '</strong></div>' +
      '<div class="song-chord-box next" id="songNext"><span class="tiny muted">Después</span>' + chordSvg(chordById(chords[1] || chords[0]), {}) + '<strong>' + esc(chords[1] || chords[0]) + '</strong></div>' +
      '<div class="song-info">' +
        '<div class="song-tempo"><button class="icon-btn" data-action="song-tempo" data-delta="-4" aria-label="Bajar tempo">' + icon('minus', 16) + '</button>' +
        '<span><strong id="songBpm">' + song.bpm + '</strong><small>BPM</small></span>' +
        '<button class="icon-btn" data-action="song-tempo" data-delta="4" aria-label="Subir tempo">' + icon('plus', 16) + '</button></div>' +
        '<p class="tiny muted">Patrón: ' + esc(patternById(song.pattern).name) + '</p>' +
        patternHtml(patternById(song.pattern).steps) +
      '</div>' +
    '</div>' +
    (song.lyric ? '<div class="lyrics">' + song.lyric.map(function (line) { return '<p>' + renderLyric(line) + '</p>'; }).join('') + '</div>' : '') +
    '<div class="guide-msg wait" id="songMsg">Pulsa «Escuchar» para oír la progresión o «Practicar» para tocar con el pulso.</div>' +
    '<div class="player-controls" style="flex-wrap:wrap">' +
      '<button class="btn btn-primary" data-action="play-song-guide">' + icon('play', 16) + 'Practicar</button>' +
      '<button class="btn btn-ghost" data-action="play-song">' + icon('speaker', 16) + 'Escuchar</button>' +
      '<button class="btn btn-ghost" data-action="stop-song">' + icon('stop', 16) + 'Detener</button>' +
    '</div>' +
    '<div class="player-block"><strong>' + icon('star', 14) + ' Consejo</strong><p>' + esc(song.tip) + '</p></div>' +
    '<div class="sheet-actions"><button class="btn btn-soft" data-action="strum-song">' + icon('guitar', 15) + 'Rasguear el acorde actual</button><button class="btn btn-ghost" data-action="close-sheet">Cerrar</button></div>';
}

function renderLyric(line) {
  const parts = String(line).split(/(\[[^\]]+\])/).filter(function (p) { return p !== ''; });
  let out = '';
  let currentChord = '';
  parts.forEach(function (part) {
    const m = part.match(/^\[([^\]]+)\]$/);
    if (m) {
      currentChord = m[1];
    } else if (part.trim()) {
      out += '<span class="lyric-chunk"><b>' + esc(currentChord) + '</b><span>' + esc(part) + '</span></span>';
      currentChord = '';
    }
  });
  return out;
}

function playSong(guide) {
  if (!songRun) return;
  stopSongAudio();
  const c = audioCtx();
  if (!c) { toast('Este dispositivo no permite reproducir audio.'); return; }
  const song = songRun.song;
  const bpm = clamp(Number(songRun.bpm) || song.bpm, 40, 160);
  const beat = 60 / bpm;
  const perBar = song.meter || 4;
  const pattern = patternById(song.pattern);
  let at = 0.12;

  songRun.active = true;
  const buttons = document.querySelectorAll('[data-action="play-song-guide"], [data-action="play-song"]');
  buttons.forEach(function (b) { b.disabled = true; });

  song.chords.forEach(function (chordId, barIndex) {
    const chord = chordById(chordId) || chordById('C');
    const steps = pattern.steps;
    const stepDur = beat / 2;
    const stepsPerBar = perBar * 2;
    for (let stepIndex = 0; stepIndex < stepsPerBar; stepIndex++) {
      const when = at + stepIndex * stepDur;
      if (stepIndex % 2 === 0) metroClick(c.currentTime + when, stepIndex === 0);
      if (guide) {
        if (stepIndex === 0) strumChord(chord, 'down', when, { gain: 0.12 });
      } else {
        const step = steps[stepIndex % steps.length];
        if (step === 'D') strumChord(chord, 'down', when, { gain: stepIndex === 0 ? 0.16 : 0.12 });
        else if (step === 'U') strumChord(chord, 'up', when, { gain: 0.08 });
      }
    }
    at += beat * perBar;
    songRun.timers.push(setTimeout(function () {
      songRun.index = barIndex;
      updateSongUI();
    }, at * 1000 - beat * perBar * 1000));
  });

  songRun.timers.push(setTimeout(function () {
    songRun.active = false;
    buttons.forEach(function (b) { b.disabled = false; });
    setSongMessage('Fin de la canción. Repítela o cambia el tempo.', 'good');
    addPractice(2);
    const key = 'song-' + song.id;
    const prev = state.pieces[key] || { plays: 0 };
    state.pieces[key] = { plays: (prev.plays || 0) + 1, date: todayKey(), best: 100 };
    saveState();
    updateSongUI();
  }, at * 1000 + 150));

  setSongMessage(guide ? 'Sigue los acordes y rasguea tú. El pulso te guía.' : 'Escucha la progresión y fíjate en el cambio de acorde.', 'wait');
  songRun.index = 0;
  updateSongUI();
  addPractice(1);
}

function stopSongAudio() {
  if (!songRun) return;
  songRun.timers.forEach(clearTimeout);
  songRun.timers = [];
  songRun.active = false;
  document.querySelectorAll('[data-action="play-song-guide"], [data-action="play-song"]').forEach(function (b) { b.disabled = false; });
}

function stopSong() {
  stopSongAudio();
  stopSequence();
}

function updateSongUI() {
  if (!songRun) return;
  const song = songRun.song;
  const index = songRun.index || 0;
  const current = chordById(song.chords[index]) || chordById('C');
  const next = chordById(song.chords[index + 1] || song.chords[0]) || current;
  const cur = document.getElementById('songCurrent');
  const nxt = document.getElementById('songNext');
  if (cur) cur.innerHTML = '<span class="tiny muted">Ahora</span>' + chordSvg(current, {}) + '<strong>' + esc(current.symbol) + '</strong>';
  if (nxt) nxt.innerHTML = '<span class="tiny muted">Después</span>' + chordSvg(next, {}) + '<strong>' + esc(next.symbol) + '</strong>';
  document.querySelectorAll('#songStrip .song-chord').forEach(function (el, i) {
    el.classList.toggle('active', i === index);
    el.classList.toggle('passed', i < index);
  });
  const bpmEl = document.getElementById('songBpm');
  if (bpmEl) bpmEl.textContent = String(songRun.bpm);
}

function setSongMessage(text, kind) {
  const el = document.getElementById('songMsg');
  if (!el) return;
  el.className = 'guide-msg ' + (kind || 'wait');
  el.textContent = text;
}

function changeSongTempo(delta) {
  if (!songRun) return;
  songRun.bpm = clamp(Number(songRun.bpm) + delta, 40, 160);
  const bpmEl = document.getElementById('songBpm');
  if (bpmEl) bpmEl.textContent = String(songRun.bpm);
  if (songRun.active) {
    stopSongAudio();
    playSong(false);
  }
}

function strumSongChord() {
  if (!songRun) return;
  const chord = chordById(songRun.song.chords[songRun.index || 0]) || chordById('C');
  strumChord(chord, 'down', 0, { gain: 0.18 });
}
