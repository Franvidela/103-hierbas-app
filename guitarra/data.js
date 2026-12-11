/* ============================================================
   Guitarra paso a paso — datos y contenidos
   Afinación, acordes, escalas, capítulos, riffs, canciones y quiz.
   Contenido didáctico en español, con fuentes en SOURCES.
   ============================================================ */

/* ---------- notas, cuerdas y mástil ---------- */

const NOTE_NAMES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const NOTE_NAMES_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
const NOTE_LETTERS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

/* Cuerdas de la guitarra, de la 1.ª (aguda) a la 6.ª (grave). */
const GUITAR_STRINGS = [
  { n: 1, label: 'e', note: 'Mi', octave: 4, midi: 64, freq: 329.63 },
  { n: 2, label: 'B', note: 'Si', octave: 3, midi: 59, freq: 246.94 },
  { n: 3, label: 'G', note: 'Sol', octave: 3, midi: 55, freq: 196.00 },
  { n: 4, label: 'D', note: 'Re', octave: 3, midi: 50, freq: 146.83 },
  { n: 5, label: 'A', note: 'La', octave: 2, midi: 45, freq: 110.00 },
  { n: 6, label: 'E', note: 'Mi', octave: 2, midi: 40, freq: 82.41 }
];

const TUNING_NAMES = ['Mi', 'Si', 'Sol', 'Re', 'La', 'Mi'];
const TUNING_MIDI = [64, 59, 55, 50, 45, 40];
const TUNING_LABELS = ['e', 'B', 'G', 'D', 'A', 'E'];

function stringByNumber(n) {
  return GUITAR_STRINGS.find(function (s) { return s.n === Number(n); }) || GUITAR_STRINGS[0];
}

function midiForFret(stringNumber, fret) {
  return stringByNumber(stringNumber).midi + Math.max(0, Number(fret) || 0);
}

function octaveOf(midi) {
  return Math.floor(midi / 12) - 1;
}

function noteName(midi) {
  return NOTE_NAMES[((midi % 12) + 12) % 12];
}

function noteNameFlat(midi) {
  return NOTE_NAMES_FLAT[((midi % 12) + 12) % 12];
}

function noteLabel(midi) {
  return noteName(midi) + octaveOf(midi);
}

function noteLetter(midi) {
  return NOTE_LETTERS[((midi % 12) + 12) % 12];
}

function freqOf(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function midiFromName(name) {
  const m = String(name).match(/^([A-G])([#b]?)(-?\d)$/);
  if (!m) return 60;
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
  const acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  return 12 * (Number(m[3]) + 1) + base + acc;
}

/* ------------------------------------------------------------
   DIBUJOS DE APOYO: mástil y diagramas de acordes
   ------------------------------------------------------------ */

const FB_LEFT = 34;
const FB_OPEN = 32;
const FB_FRET = 54;
const FB_TOP = 42;
const FB_GAP = 30;
const FB_FRETS = 12;
const FB_WIDTH = FB_LEFT + FB_OPEN + FB_FRETS * FB_FRET + 16;
const FB_HEIGHT = 236;

function fbX(fret) {
  if (fret <= 0) return { x0: FB_LEFT, x1: FB_LEFT + FB_OPEN, cx: FB_LEFT + FB_OPEN / 2 };
  const x0 = FB_LEFT + FB_OPEN + (fret - 1) * FB_FRET;
  return { x0: x0, x1: x0 + FB_FRET, cx: x0 + FB_FRET / 2 };
}

function fbY(stringNumber) {
  return FB_TOP + (stringNumber - 1) * FB_GAP;
}

function fretboardSvg(opts) {
  const o = opts || {};
  const frets = o.frets || FB_FRETS;
  const width = FB_LEFT + FB_OPEN + frets * FB_FRET + 16;
  const boardW = FB_OPEN + frets * FB_FRET;
  const highlights = o.highlight || [];
  const target = o.target || null;
  const labels = o.labels !== false;
  let body = '';

  body += '<rect class="fb-board" x="' + FB_LEFT + '" y="24" width="' + boardW + '" height="180" rx="8"/>';

  /* Incrustaciones. */
  [3, 5, 7, 9, 12].forEach(function (f) {
    if (f > frets) return;
    const c = fbX(f);
    if (f === 12) {
      body += '<circle class="fb-inlay" cx="' + c.cx + '" cy="' + (fbY(3) + 15) + '" r="4.5"/>';
      body += '<circle class="fb-inlay" cx="' + c.cx + '" cy="' + (fbY(4) - 15) + '" r="4.5"/>';
    } else {
      body += '<circle class="fb-inlay" cx="' + c.cx + '" cy="' + ((fbY(3) + fbY(4)) / 2) + '" r="4.5"/>';
    }
  });

  /* Trastes y cejuela. */
  for (let f = 0; f <= frets; f++) {
    const x = FB_LEFT + FB_OPEN + f * FB_FRET;
    body += '<line class="' + (f === 0 ? 'fb-nut' : 'fb-fret') + '" x1="' + x + '" y1="24" x2="' + x + '" y2="204"/>';
  }

  /* Cuerdas. */
  for (let s = 1; s <= 6; s++) {
    const y = fbY(s);
    const sw = 1.1 + (s - 1) * 0.38;
    body += '<line class="fb-string" x1="' + FB_LEFT + '" y1="' + y + '" x2="' + (FB_LEFT + boardW) + '" y2="' + y + '" style="stroke-width:' + sw + '"/>';
    body += '<text class="fb-string-label" x="' + (FB_LEFT - 7) + '" y="' + (y + 3.5) + '">' + stringByNumber(s).label + '</text>';
  }

  /* Números de traste. */
  for (let f = 1; f <= frets; f++) {
    const c = fbX(f);
    body += '<text class="fb-fretnum" x="' + c.cx + '" y="221">' + f + '</text>';
  }

  /* Notas destacadas. */
  highlights.forEach(function (h) {
    if (!h || h.string == null || h.fret == null) return;
    const x = fbX(h.fret);
    const y = fbY(Number(h.string));
    body += '<circle class="fb-dot' + (h.root ? ' root' : '') + '" cx="' + x.cx + '" cy="' + y + '" r="12"/>';
    if (labels && h.label) {
      body += '<text class="fb-dot-label' + (h.root ? ' root' : '') + '" x="' + x.cx + '" y="' + (y + 3.2) + '">' + h.label + '</text>';
    }
  });

  /* Zonas tocables y punto objetivo. */
  for (let s = 1; s <= 6; s++) {
    for (let f = 0; f <= frets; f++) {
      const x = fbX(f);
      const y = fbY(s);
      const isTarget = target && Number(target.string) === s && Number(target.fret) === f;
      body += '<g class="fret-cell' + (isTarget ? ' target' : '') + '" data-string="' + s + '" data-fret="' + f + '">' +
        '<rect x="' + x.x0 + '" y="' + (y - 14) + '" width="' + (x.x1 - x.x0) + '" height="28" rx="5" fill="transparent"/>' +
        '<circle class="fb-cell-dot" cx="' + x.cx + '" cy="' + y + '" r="13"/>' +
        (labels ? '<text class="fb-cell-label" x="' + x.cx + '" y="' + (y + 3.2) + '">' + noteName(midiForFret(s, f)) + '</text>' : '') +
      '</g>';
    }
  }

  return '<svg class="neck-svg" viewBox="0 0 ' + width + ' ' + FB_HEIGHT + '" role="img" aria-label="Mástil de guitarra de seis cuerdas y doce trastes">' + body + '</svg>';
}

/* Diagrama vertical de acorde. */
function chordSvg(chord, opts) {
  const o = opts || {};
  const frets = chord.frets;
  const positives = frets.filter(function (f) { return f > 0; });
  const minPos = positives.length ? Math.min.apply(null, positives) : 1;
  const maxPos = positives.length ? Math.max.apply(null, positives) : 1;
  let base = chord.base || (maxPos > 4 ? minPos : 1);
  if (base < 1) base = 1;
  if (maxPos - base > 3) base = Math.max(1, maxPos - 3);

  const width = 126;
  const height = 156;
  const x0 = 20;
  const gap = 17;
  const y0 = 30;
  const fretH = 22;
  const xs = [];
  for (let i = 0; i < 6; i++) xs.push(x0 + i * gap);

  let body = '';
  body += '<rect class="chd-bg" x="0" y="0" width="' + width + '" height="' + height + '" rx="10"/>';

  for (let i = 0; i < 6; i++) {
    body += '<line class="chd-string" x1="' + xs[i] + '" y1="' + y0 + '" x2="' + xs[i] + '" y2="' + (y0 + 4 * fretH) + '"/>';
  }
  for (let f = 0; f <= 4; f++) {
    const y = y0 + f * fretH;
    body += '<line class="' + (f === 0 && base === 1 ? 'chd-nut' : 'chd-fret') + '" x1="' + x0 + '" y1="' + y + '" x2="' + (x0 + 5 * gap) + '" y2="' + y + '"/>';
  }

  if (base > 1) {
    body += '<text class="chd-base" x="' + (x0 - 9) + '" y="' + (y0 + 13) + '">' + base + 'ª</text>';
  }

  const barre = chord.barre;
  frets.forEach(function (fret, i) {
    if (fret < 0) {
      body += '<text class="chd-mute" x="' + xs[i] + '" y="20">×</text>';
    } else if (fret === 0) {
      body += '<circle class="chd-open" cx="' + xs[i] + '" cy="18" r="4"/>';
    } else if (!(barre && fret === barre.fret && i >= barre.from && i <= barre.to)) {
      const row = fret - base;
      const y = y0 + row * fretH + fretH / 2;
      body += '<circle class="chd-dot" cx="' + xs[i] + '" cy="' + y + '" r="8.2"/>';
      const finger = chord.fingers && chord.fingers[i];
      if (finger) body += '<text class="chd-finger" x="' + xs[i] + '" y="' + (y + 3) + '">' + finger + '</text>';
    }
  });

  if (barre) {
    const row = barre.fret - base;
    const y = y0 + row * fretH + fretH / 2;
    const left = xs[barre.from] - 8;
    const right = xs[barre.to] + 8;
    body += '<rect class="chd-barre" x="' + left + '" y="' + (y - 8) + '" width="' + (right - left) + '" height="16" rx="8"/>';
    if (chord.fingers && chord.fingers[barre.from]) {
      body += '<text class="chd-finger barre" x="' + xs[barre.from] + '" y="' + (y + 3) + '">' + chord.fingers[barre.from] + '</text>';
    }
  }

  const stringNames = ['E', 'A', 'D', 'G', 'B', 'e'];
  stringNames.forEach(function (n, i) {
    body += '<text class="chd-string-name" x="' + xs[i] + '" y="' + (height - 8) + '">' + n + '</text>';
  });

  return '<svg class="chord-svg" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Diagrama del acorde ' + chord.symbol + '">' + body + '</svg>';
}

/* Tablatura sencilla. events = [[cuerda, traste], ...] o [{s,f}] */
function tabHtml(events, opts) {
  const o = opts || {};
  const list = (events || []).map(function (ev) {
    return Array.isArray(ev) ? { s: ev[0], f: ev[1] } : ev;
  });
  const cols = list.length;
  const labels = ['e', 'B', 'G', 'D', 'A', 'E'];
  let html = '<div class="tab-scroll"><div class="tab-grid" style="--cols:' + cols + '">';

  for (let s = 1; s <= 6; s++) {
    html += '<span class="tab-label">' + labels[s - 1] + '</span>';
    for (let i = 0; i < cols; i++) {
      const ev = list[i];
      if (ev && Number(ev.s) === s) {
        const tag = o.static ? 'span' : 'button';
        html += '<' + tag + ' class="tab-note" data-index="' + i + '"' + (o.static ? '' : ' data-action="riff-note"') + '>' + ev.f + '</' + tag + '>';
      } else {
        html += '<span class="tab-blank"></span>';
      }
    }
  }
  html += '</div></div>';
  return html;
}

function patternHtml(steps) {
  return '<div class="rhythm-pattern">' + steps.map(function (step, i) {
    return '<span class="rhythm-step' + (step === 'D' ? ' down' : step === 'U' ? ' up' : ' rest') + '">' + (step === '-' ? '·' : step) + '</span>';
  }).join('') + '</div>';
}

/* ------------------------------------------------------------
   ACORDES
   frets: de la 6.ª cuerda (grave) a la 1.ª (aguda).
   -1 = cuerda apagada, 0 = al aire, 1.. = traste.
   ------------------------------------------------------------ */

const CHORDS = [
  /* Primeros acordes */
  { id: 'Em', symbol: 'Em', name: 'Mi menor', cat: 'primeros', level: 1, frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0], formula: '1 · ♭3 · 5', notes: 'Mi–Sol–Si', tip: 'Es el acorde más fácil: solo dos dedos. Toca las seis cuerdas y deja sonar el Mi grave.', songs: ['Oda a la alegría', 'El cóndor pasa'] },
  { id: 'Am', symbol: 'Am', name: 'La menor', cat: 'primeros', level: 1, frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0], formula: '1 · ♭3 · 5', notes: 'La–Do–Mi', tip: 'La 6.ª cuerda no se toca. Rasguea desde la 5.ª para que el bajo sea La.', songs: ['Estrellita', 'Greensleeves'] },
  { id: 'C', symbol: 'C', name: 'Do mayor', cat: 'primeros', level: 1, frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0], formula: '1 · 3 · 5', notes: 'Do–Mi–Sol', tip: 'Arquea los dedos para no rozar la 1.ª cuerda, que debe sonar al aire.', songs: ['Feliz cumpleaños', 'Estrellita'] },
  { id: 'G', symbol: 'G', name: 'Sol mayor', cat: 'primeros', level: 1, frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3], formula: '1 · 3 · 5', notes: 'Sol–Si–Re', tip: 'Toca las seis cuerdas. Si la 4.ª cuerda zumba, acerca el dedo 2 al traste.', songs: ['Feliz cumpleaños', 'Cielito lindo'] },
  { id: 'D', symbol: 'D', name: 'Re mayor', cat: 'primeros', level: 1, frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2], formula: '1 · 3 · 5', notes: 'Re–Fa♯–La', tip: 'Rasguea solo las cuatro cuerdas agudas: la 5.ª y la 6.ª van apagadas.', songs: ['Oda a la alegría'] },
  { id: 'A', symbol: 'A', name: 'La mayor', cat: 'primeros', level: 1, frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0], formula: '1 · 3 · 5', notes: 'La–Do♯–Mi', tip: 'Tres dedos juntos en el 2.º traste. Puedes probar a pisarlos con una mini cejilla.', songs: ['La cucaracha'] },
  { id: 'E', symbol: 'E', name: 'Mi mayor', cat: 'primeros', level: 1, frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0], formula: '1 · 3 · 5', notes: 'Mi–Sol♯–Si', tip: 'Suena grande y usa las seis cuerdas. Es la base de muchos riffs de rock.', songs: ['La cucaracha'] },
  { id: 'Dm', symbol: 'Dm', name: 'Re menor', cat: 'primeros', level: 2, frets: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1], formula: '1 · ♭3 · 5', notes: 'Re–Fa–La', tip: 'El dedo 1 va en la 1.ª cuerda, 1.er traste. No toques la 6.ª ni la 5.ª.', songs: ['Greensleeves'] },

  /* Cejilla */
  { id: 'F', symbol: 'F', name: 'Fa mayor', cat: 'cejilla', level: 3, frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 1, from: 0, to: 5 }, formula: '1 · 3 · 5', notes: 'Fa–La–Do', tip: 'Cejilla en el 1.er traste con el dedo 1. Gira el dedo hacia el canto y presiona cerca del traste.', songs: ['Estrellita', 'De colores'] },
  { id: 'Bm', symbol: 'Bm', name: 'Si menor', cat: 'cejilla', level: 3, frets: [-1, 2, 4, 4, 3, 2], fingers: [0, 1, 3, 4, 2, 1], barre: { fret: 2, from: 1, to: 5 }, formula: '1 · ♭3 · 5', notes: 'Si–Re–Fa♯', tip: 'Cejilla en el 2.º traste desde la 5.ª cuerda. La 6.ª no suena. Aprieta con el brazo, no solo con la mano.', songs: ['Cielito lindo'] },
  { id: 'F#m', symbol: 'F♯m', name: 'Fa♯ menor', cat: 'cejilla', level: 3, frets: [2, 4, 4, 2, 2, 2], fingers: [1, 3, 4, 1, 1, 1], barre: { fret: 2, from: 0, to: 5 }, formula: '1 · ♭3 · 5', notes: 'Fa♯–La–Do♯', tip: 'Misma forma que F, movida dos trastes: cejilla en el 2.º. Suena en muchas baladas.', songs: ['El cóndor pasa'] },
  { id: 'B', symbol: 'B', name: 'Si mayor', cat: 'cejilla', level: 3, frets: [-1, 2, 4, 4, 4, 2], fingers: [0, 1, 2, 3, 4, 1], barre: { fret: 2, from: 1, to: 5 }, formula: '1 · 3 · 5', notes: 'Si–Re♯–Fa♯', tip: 'Cejilla en el 2.º traste y tres dedos en el 4.º. Si suena apagado, revisa que el dedo 1 pise todas las cuerdas.', songs: ['Oda a la alegría'] },

  /* Séptimas */
  { id: 'C7', symbol: 'C7', name: 'Do séptima', cat: 'septimas', level: 2, frets: [-1, 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0], formula: '1 · 3 · 5 · ♭7', notes: 'Do–Mi–Sol–Si♭', tip: 'Añade tensión y ganas de resolver a Fa. Muy usado en blues y folk.', songs: ['Cielito lindo'] },
  { id: 'D7', symbol: 'D7', name: 'Re séptima', cat: 'septimas', level: 2, frets: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3], formula: '1 · 3 · 5 · ♭7', notes: 'Re–Fa♯–La–Do', tip: 'Solo cuatro cuerdas. El dedo 1 va en la 2.ª cuerda, 1.er traste.', songs: ['La cucaracha'] },
  { id: 'E7', symbol: 'E7', name: 'Mi séptima', cat: 'septimas', level: 2, frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0], formula: '1 · 3 · 5 · ♭7', notes: 'Mi–Sol♯–Si–Re', tip: 'Dos dedos y todas las cuerdas. Perfecto para blues en Mi.', songs: ['La cucaracha'] },
  { id: 'G7', symbol: 'G7', name: 'Sol séptima', cat: 'septimas', level: 2, frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1], formula: '1 · 3 · 5 · ♭7', notes: 'Sol–Si–Re–Fa', tip: 'Resuelve muy bien a Do. Mantén el dedo 2 firme en la 5.ª cuerda.', songs: ['Cielito lindo'] },
  { id: 'A7', symbol: 'A7', name: 'La séptima', cat: 'septimas', level: 2, frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0], formula: '1 · 3 · 5 · ♭7', notes: 'La–Do♯–Mi–Sol', tip: 'Deja al aire la 4.ª y la 2.ª cuerda. Suena abierto y relajado.', songs: ['De colores'] },
  { id: 'B7', symbol: 'B7', name: 'Si séptima', cat: 'septimas', level: 2, frets: [-1, 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4], formula: '1 · 3 · 5 · ♭7', notes: 'Si–Re♯–Fa♯–La', tip: 'Acorde puente hacia Mi. La 2.ª cuerda al aire le da su color.', songs: ['Cielito lindo'] },
  { id: 'Cmaj7', symbol: 'Cmaj7', name: 'Do mayor séptima', cat: 'septimas', level: 2, frets: [-1, 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0], formula: '1 · 3 · 5 · 7', notes: 'Do–Mi–Sol–Si', tip: 'Suena suave y soñador. Ideal para baladas y bossa nova.', songs: [] },
  { id: 'Fmaj7', symbol: 'Fmaj7', name: 'Fa mayor séptima', cat: 'septimas', level: 2, frets: [-1, -1, 3, 2, 1, 0], fingers: [0, 0, 3, 2, 1, 0], formula: '1 · 3 · 5 · 7', notes: 'Fa–La–Do–Mi', tip: 'Alternativa suave a Fa: no necesita cejilla y suena preciosa.', songs: ['Estrellita'] },
  { id: 'Amaj7', symbol: 'Amaj7', name: 'La mayor séptima', cat: 'septimas', level: 2, frets: [-1, 0, 2, 1, 2, 0], fingers: [0, 0, 3, 1, 2, 0], formula: '1 · 3 · 5 · 7', notes: 'La–Do♯–Mi–Sol♯', tip: 'Cambia un dedo respecto de La mayor y obtienes un color más cálido.', songs: [] },
  { id: 'Dmaj7', symbol: 'Dmaj7', name: 'Re mayor séptima', cat: 'septimas', level: 2, frets: [-1, -1, 0, 2, 2, 2], fingers: [0, 0, 0, 1, 1, 1], formula: '1 · 3 · 5 · 7', notes: 'Re–Fa♯–La–Do♯', tip: 'Puedes pisar las tres cuerdas con un solo dedo plano o con tres dedos.', songs: [] },
  { id: 'Emaj7', symbol: 'Emaj7', name: 'Mi mayor séptima', cat: 'septimas', level: 2, frets: [0, 2, 1, 1, 0, 0], fingers: [0, 3, 1, 2, 0, 0], formula: '1 · 3 · 5 · 7', notes: 'Mi–Sol♯–Si–Re♯', tip: 'Muy cómodo y brillante. Prueba a alternarlo con Em.', songs: [] },
  { id: 'Gmaj7', symbol: 'Gmaj7', name: 'Sol mayor séptima', cat: 'septimas', level: 2, frets: [3, 2, 0, 0, 0, 2], fingers: [3, 2, 0, 0, 0, 1], formula: '1 · 3 · 5 · 7', notes: 'Sol–Si–Re–Fa♯', tip: 'Solo cambia la 1.ª cuerda respecto de G. Un acorde elegante.', songs: [] },
  { id: 'Am7', symbol: 'Am7', name: 'La menor séptima', cat: 'septimas', level: 2, frets: [-1, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0], formula: '1 · ♭3 · 5 · ♭7', notes: 'La–Do–Mi–Sol', tip: 'Más suave que Am. La 3.ª cuerda al aire es la que cambia el color.', songs: [] },
  { id: 'Dm7', symbol: 'Dm7', name: 'Re menor séptima', cat: 'septimas', level: 2, frets: [-1, -1, 0, 2, 1, 1], fingers: [0, 0, 0, 3, 1, 2], formula: '1 · ♭3 · 5 · ♭7', notes: 'Re–Fa–La–Do', tip: 'Cuatro cuerdas y tres dedos. Muy usado en jazz y soul.', songs: [] },
  { id: 'Em7', symbol: 'Em7', name: 'Mi menor séptima', cat: 'septimas', level: 2, frets: [0, 2, 0, 0, 0, 0], fingers: [0, 2, 0, 0, 0, 0], formula: '1 · ♭3 · 5 · ♭7', notes: 'Mi–Sol–Si–Re', tip: 'Un solo dedo. Suena moderno y sirve para funk suave.', songs: [] },

  /* Suspendidos */
  { id: 'Asus2', symbol: 'Asus2', name: 'La suspendido 2', cat: 'sus', level: 2, frets: [-1, 0, 2, 2, 0, 0], fingers: [0, 0, 1, 2, 0, 0], formula: '1 · 2 · 5', notes: 'La–Si–Mi', tip: 'Quita el dedo 3 de La mayor y aparece esta sonoridad abierta.', songs: [] },
  { id: 'Asus4', symbol: 'Asus4', name: 'La suspendido 4', cat: 'sus', level: 2, frets: [-1, 0, 2, 2, 3, 0], fingers: [0, 0, 1, 2, 3, 0], formula: '1 · 4 · 5', notes: 'La–Re–Mi', tip: 'Resuelve a La mayor moviendo el dedo 3 al 2.º traste.', songs: [] },
  { id: 'Dsus2', symbol: 'Dsus2', name: 'Re suspendido 2', cat: 'sus', level: 2, frets: [-1, -1, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0], formula: '1 · 2 · 5', notes: 'Re–Mi–La', tip: 'Suena flotante. Perfecto antes de volver a Re mayor.', songs: [] },
  { id: 'Dsus4', symbol: 'Dsus4', name: 'Re suspendido 4', cat: 'sus', level: 2, frets: [-1, -1, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 2, 3], formula: '1 · 4 · 5', notes: 'Re–Sol–La', tip: 'Muy común en folk. Cambia a Re mayor bajando el dedo 3 un traste.', songs: [] },
  { id: 'Esus4', symbol: 'Esus4', name: 'Mi suspendido 4', cat: 'sus', level: 2, frets: [0, 2, 2, 2, 0, 0], fingers: [0, 1, 2, 3, 0, 0], formula: '1 · 4 · 5', notes: 'Mi–La–Si', tip: 'Tres dedos en el 2.º traste. Alterna con Mi mayor para crear tensión.', songs: [] },

  /* Power chords */
  { id: 'E5', symbol: 'E5', name: 'Mi quinta', cat: 'power', level: 2, frets: [0, 2, 2, -1, -1, -1], fingers: [0, 1, 2, 0, 0, 0], formula: '1 · 5', notes: 'Mi–Si', tip: 'Solo tres cuerdas. Apaga las demás con la palma de la mano derecha.', songs: ['La cucaracha'] },
  { id: 'A5', symbol: 'A5', name: 'La quinta', cat: 'power', level: 2, frets: [-1, 0, 2, 2, -1, -1], fingers: [0, 0, 1, 2, 0, 0], formula: '1 · 5', notes: 'La–Mi', tip: 'La forma de power chord más usada. Rasguea solo las tres cuerdas graves.', songs: [] },
  { id: 'D5', symbol: 'D5', name: 'Re quinta', cat: 'power', level: 2, frets: [-1, -1, 0, 2, 3, -1], fingers: [0, 0, 0, 1, 2, 0], formula: '1 · 5', notes: 'Re–La', tip: 'Power chord con la tónica en la 4.ª cuerda. Muy cómodo para rock.', songs: [] },
  { id: 'G5', symbol: 'G5', name: 'Sol quinta', cat: 'power', level: 2, frets: [3, 5, 5, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], base: 3, formula: '1 · 5', notes: 'Sol–Re', tip: 'Tónica en la 6.ª cuerda, 3.er traste. La forma se repite por todo el mástil.', songs: [] },
  { id: 'C5', symbol: 'C5', name: 'Do quinta', cat: 'power', level: 2, frets: [-1, 3, 5, 5, -1, -1], fingers: [0, 1, 3, 4, 0, 0], base: 3, formula: '1 · 5', notes: 'Do–Sol', tip: 'Tónica en la 5.ª cuerda. Ideal para riffs con palm mute.', songs: [] },
  { id: 'B5', symbol: 'B5', name: 'Si quinta', cat: 'power', level: 2, frets: [-1, 2, 4, 4, -1, -1], fingers: [0, 1, 3, 4, 0, 0], base: 2, formula: '1 · 5', notes: 'Si–Fa♯', tip: 'La misma forma de A5 dos trastes más arriba. Todo power chord es móvil.', songs: [] },
  { id: 'F5', symbol: 'F5', name: 'Fa quinta', cat: 'power', level: 2, frets: [1, 3, 3, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], base: 1, formula: '1 · 5', notes: 'Fa–Do', tip: 'Tónica en la 6.ª cuerda. La base del rock y el punk.', songs: [] }
];

const CHORD_CATS = [
  { id: 'todos', label: 'Todos' },
  { id: 'primeros', label: 'Primeros' },
  { id: 'cejilla', label: 'Cejilla' },
  { id: 'septimas', label: 'Séptimas' },
  { id: 'sus', label: 'Suspendidos' },
  { id: 'power', label: 'Power' }
];

function chordById(id) {
  return CHORDS.find(function (c) { return c.id === id; });
}

function chordLevelLabel(level) {
  return level >= 3 ? 'Avanzado' : level === 2 ? 'Intermedio' : 'Principiante';
}

function chordNotes(chord) {
  const out = [];
  chord.frets.forEach(function (fret, i) {
    if (fret < 0) return;
    const stringNumber = 6 - i;
    out.push({ string: stringNumber, fret: fret, midi: midiForFret(stringNumber, fret) });
  });
  return out;
}

function chordRowHtml(ids) {
  return '<div class="chord-row">' + ids.map(function (id) {
    const c = chordById(id);
    if (!c) return '';
    return '<div class="chord-card"><span class="chord-name">' + c.symbol + ' · ' + c.name + '</span>' + chordSvg(c) + '</div>';
  }).join('') + '</div>';
}

function chordMiniRow(ids) {
  return '<div class="chord-mini-row">' + ids.map(function (id) {
    const c = chordById(id);
    if (!c) return '';
    return '<button class="chord-mini" data-action="open-chord" data-id="' + c.id + '">' +
      '<span class="chord-mini-svg">' + chordSvg(c) + '</span>' +
      '<strong>' + c.symbol + '</strong><span>' + c.name + '</span>' +
    '</button>';
  }).join('') + '</div>';
}

/* ------------------------------------------------------------
   ESCALAS
   intervals: semitonos desde la tónica.
   ------------------------------------------------------------ */

const SCALES = [
  { id: 'mayor', name: 'Mayor', intervals: [0, 2, 4, 5, 7, 9, 11], formula: '1 · 2 · 3 · 4 · 5 · 6 · 7', level: 1, tip: 'La escala de referencia. Do mayor no tiene sostenidos ni bemoles.' },
  { id: 'menor', name: 'Menor natural', intervals: [0, 2, 3, 5, 7, 8, 10], formula: '1 · 2 · ♭3 · 4 · 5 · ♭6 · ♭7', level: 1, tip: 'La tercera y la sexta bajas le dan el carácter melancólico.' },
  { id: 'penta-menor', name: 'Pentatónica menor', intervals: [0, 3, 5, 7, 10], formula: '1 · ♭3 · 4 · 5 · ♭7', level: 1, tip: 'Cinco notas, ninguna sobra. La escala de los solos de rock y blues.' },
  { id: 'penta-mayor', name: 'Pentatónica mayor', intervals: [0, 2, 4, 7, 9], formula: '1 · 2 · 3 · 5 · 6', level: 2, tip: 'Muy usada en country, folk y pop. Suena luminosa.' },
  { id: 'blues', name: 'Blues', intervals: [0, 3, 5, 6, 7, 10], formula: '1 · ♭3 · 4 · ♭5 · 5 · ♭7', level: 2, tip: 'La blue note (♭5) es la que da ese sabor tan reconocible.' },
  { id: 'dorica', name: 'Dórica', intervals: [0, 2, 3, 5, 7, 9, 10], formula: '1 · 2 · ♭3 · 4 · 5 · 6 · ♭7', level: 3, tip: 'Menor con sexta mayor: suena jazzera y un poco misteriosa.' }
];

const ROOT_OPTIONS = [
  { pc: 0, name: 'Do' }, { pc: 1, name: 'Do♯' }, { pc: 2, name: 'Re' }, { pc: 3, name: 'Re♯' },
  { pc: 4, name: 'Mi' }, { pc: 5, name: 'Fa' }, { pc: 6, name: 'Fa♯' }, { pc: 7, name: 'Sol' },
  { pc: 8, name: 'Sol♯' }, { pc: 9, name: 'La' }, { pc: 10, name: 'La♯' }, { pc: 11, name: 'Si' }
];

function scaleById(id) {
  return SCALES.find(function (s) { return s.id === id; }) || SCALES[0];
}

function scalePcs(rootPc, scale) {
  return scale.intervals.map(function (i) { return (rootPc + i) % 12; });
}

function scalePositions(rootPc, scale, maxFret) {
  const pcs = scalePcs(rootPc, scale);
  const out = [];
  const limit = maxFret == null ? 12 : maxFret;
  for (let s = 1; s <= 6; s++) {
    for (let f = 0; f <= limit; f++) {
      const pc = (midiForFret(s, f) % 12 + 12) % 12;
      if (pcs.indexOf(pc) >= 0) {
        out.push({ string: s, fret: f, root: pc === rootPc, label: rootPc === 0 || pc === rootPc ? NOTE_NAMES[pc] : '' });
      }
    }
  }
  return out;
}

function scaleSequence(rootPc, scale) {
  let rootMidi = 40 + ((rootPc - 4 + 12) % 12);
  if (rootMidi < 40) rootMidi += 12;
  const pcs = scalePcs(rootPc, scale);
  const notes = [];
  for (let m = rootMidi; m <= rootMidi + 12; m++) {
    if (pcs.indexOf((m % 12 + 12) % 12) >= 0) notes.push(m);
  }
  return notes;
}

/* ------------------------------------------------------------
   CAPÍTULOS DE TEORÍA
   ------------------------------------------------------------ */

const CHAPTERS = [
  {
    id: 'partes',
    icon: 'guitar',
    kicker: 'Capítulo 1 · Fundamentos',
    title: 'La guitarra y sus partes',
    summary: 'Cuerpo, mástil, clavijero y cuerdas: el mapa del instrumento antes de tocarlo.',
    minutes: 4,
    sections: [
      {
        h: 'Un instrumento, seis cuerdas',
        html: '<p>La guitarra que tienes en las manos es, casi seguro, una guitarra de <strong>seis cuerdas</strong> afinadas en <strong>Mi, La, Re, Sol, Si, Mi</strong> (de la más grave a la más aguda). Cada cuerda pasa por la cejuela, recorre el mástil y llega al puente, donde se ancla.</p>' +
          '<div class="fact-row"><div class="fact"><strong>6</strong><span>cuerdas estándar</span></div><div class="fact"><strong>12</strong><span>semitones por octava</span></div><div class="fact"><strong>19–24</strong><span>trastes habituales</span></div></div>' +
          '<p>El <strong>cuerpo</strong> amplifica el sonido en las guitarras acústicas y sostiene las pastillas en las eléctricas. El <strong>mástil</strong> es la parte larga con trastes; el <strong>clavijero</strong>, la cabeza con seis clavijas que tensan o aflojan las cuerdas.</p>' +
          '<div class="tip"><strong>Antes de seguir:</strong> identifica en tu guitarra el puente, la cejuela, los trastes y las clavijas. Tocar sin saber dónde está cada cosa es como conducir mirando solo el volante.</div>'
      },
      {
        h: 'Clásica, acústica o eléctrica',
        html: '<div class="table-wrap"><table class="table"><thead><tr><th>Tipo</th><th>Cuerdas</th><th>Sonido</th><th>Ideal para</th></tr></thead><tbody>' +
          '<tr><td><strong>Clásica / española</strong></td><td>Nylon</td><td>Suave y cálido</td><td>Estudiar, dedos, música clásica</td></tr>' +
          '<tr><td><strong>Acústica</strong></td><td>Acero</td><td>Brillante y potente</td><td>Rasgueo, canciones, folk</td></tr>' +
          '<tr><td><strong>Eléctrica</strong></td><td>Acero</td><td>Depende del amplificador</td><td>Rock, blues, efectos</td></tr>' +
          '</tbody></table></div>' +
          '<p>No necesitas una guitarra cara para empezar. Lo importante es que sea <strong>cómoda</strong>, que las cuerdas no estén demasiado altas y que se mantenga afinada. Una guitarra con acción alta (cuerdas lejos del mástil) cansa la mano y desanima.</p>' +
          '<p class="caption">Si vas a comprar una, pide que la revise alguien que toque. Un ajuste básico de acción y afinación cambia por completo la experiencia.</p>'
      },
      {
        h: 'Cómo sostenerla',
        html: '<ul><li><strong>Sentado:</strong> apoya el cuerpo de la guitarra sobre la pierna derecha (o entre las piernas, estilo clásico, con la izquierda más elevada).</li>' +
          '<li><strong>De pie:</strong> usa la correa a la altura del ombligo o un poco más arriba; demasiado baja dificulta la muñeca izquierda.</li>' +
          '<li><strong>El mástil:</strong> ligeramente inclinado hacia arriba, nunca apuntando al suelo.</li>' +
          '<li><strong>La espalda:</strong> recta, hombros relajados, pies apoyados.</li></ul>' +
          '<div class="warn"><strong>Dolor no es progreso.</strong> Si sientes calambres en la mano, dolor en la muñeca o en la espalda, para, estira y corrige la postura. La técnica se construye sin tensión.</div>'
      },
      {
        h: 'Cuidados básicos',
        html: '<ul class="checklist"><li>Guarda la guitarra en su funda o atril, lejos del sol directo y de la calefacción.</li><li>Limpia las cuerdas con un paño después de tocar: el sudor las oxida.</li><li>Cambia las cuerdas cuando suenen apagadas o se oxiden; no esperes a que se rompan.</li><li>No apoyes el instrumento sobre el mástil ni lo dejes caer: el clavijero es frágil.</li><li>Antes de afinar, comprueba que la clavija corresponde a la cuerda correcta.</li></ul>' +
          '<div class="tip"><strong>Hábito de 30 segundos:</strong> al terminar de tocar, pasa un paño por las cuerdas y deja la guitarra en un lugar seguro. Tu yo del futuro te lo agradecerá.</div>'
      }
    ]
  },
  {
    id: 'afinacion',
    icon: 'tuner',
    kicker: 'Capítulo 2 · Afinación',
    title: 'Afinar y entender las cuerdas',
    summary: 'La afinación estándar, cómo comprobarla de oído y cómo usar el afinador de la app.',
    minutes: 5,
    sections: [
      {
        h: 'La afinación estándar',
        html: '<p>De la 6.ª cuerda (la más grave) a la 1.ª (la más aguda), la afinación estándar es:</p>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>Cuerda</th><th>Nota</th><th>Frecuencia</th><th>Referencia</th></tr></thead><tbody>' +
          '<tr><td>6.ª</td><td>Mi2</td><td>82,41 Hz</td><td>La más grave</td></tr>' +
          '<tr><td>5.ª</td><td>La2</td><td>110,00 Hz</td><td>—</td></tr>' +
          '<tr><td>4.ª</td><td>Re3</td><td>146,83 Hz</td><td>—</td></tr>' +
          '<tr><td>3.ª</td><td>Sol3</td><td>196,00 Hz</td><td>—</td></tr>' +
          '<tr><td>2.ª</td><td>Si3</td><td>246,94 Hz</td><td>Ojo: intervalo de 3.ª</td></tr>' +
          '<tr><td>1.ª</td><td>Mi4</td><td>329,63 Hz</td><td>La más aguda</td></tr>' +
          '</tbody></table></div>' +
          '<p>Entre cuerdas hay un intervalo de <strong>cuarta justa</strong> (cinco semitonos), salvo entre la 3.ª y la 2.ª, que hay una <strong>tercera mayor</strong> (cuatro semitonos). Esa excepción es la razón de que la 2.ª cuerda se afine en el 4.º traste y no en el 5.º.</p>'
      },
      {
        h: 'Afinar de oído, cuerda por cuerda',
        html: '<p>El método clásico usa una cuerda como referencia para la siguiente:</p>' +
          '<div class="order-row"><span>6</span><strong>La 6.ª cuerda pisada en el 5.º traste suena igual que la 5.ª cuerda al aire.</strong></div>' +
          '<ol><li>Pisa la 6.ª cuerda en el <strong>5.º traste</strong>: debe sonar como la 5.ª al aire.</li><li>Pisa la 5.ª en el <strong>5.º traste</strong>: debe sonar como la 4.ª al aire.</li><li>Pisa la 4.ª en el <strong>5.º traste</strong>: debe sonar como la 3.ª al aire.</li><li>Pisa la 3.ª en el <strong>4.º traste</strong>: debe sonar como la 2.ª al aire.</li><li>Pisa la 2.ª en el <strong>5.º traste</strong>: debe sonar como la 1.ª al aire.</li></ol>' +
          '<div class="tip"><strong>Truco:</strong> afina siempre subiendo la tensión, no bajando. Si te pasas, afloja un poco y vuelve a subir: así la cuerda se queda estable.</div>'
      },
      {
        h: 'El afinador de la app',
        html: '<p>La pestaña <strong>Afinador</strong> tiene dos modos: escuchar una cuerda de referencia o usar el micrófono para medir la altura real de tu guitarra.</p>' +
          '<ol><li>Pulsa <strong>Micrófono</strong> y acepta el permiso del navegador.</li><li>Toca una cuerda al aire, con la uña o la púa, y deja que suene.</li><li>La aguja te dirá si estás <strong>bajo</strong> (♭) o <strong>alto</strong> (♯). Gira la clavija despacio hasta centrar la nota.</li><li>Repite con las seis cuerdas. Al final, comprueba con un acorde de Mi mayor.</li></ol>' +
          '<p class="caption">El micrófono solo se usa mientras el afinador está abierto. La app no graba ni envía audio.</p>'
      },
      {
        h: 'Estirar y cambiar cuerdas',
        html: '<p>Las cuerdas nuevas se desafinan porque todavía se estiran. Después de cambiarlas, tira suavemente de cada una con dos dedos, vuelve a afinar y repite dos o tres veces.</p>' +
          '<ul><li>Cambia una cuerda por vez para no perder la referencia de las demás.</li><li>Pasa la cuerda por el puente y el clavijero en el orden correcto.</li><li>Deja unas tres vueltas alrededor de la clavija, sin cruces.</li><li>Estira, afina y corta el sobrante con cuidado.</li></ul>' +
          '<div class="warn"><strong>Nunca aflojes todas las cuerdas a la vez</strong> en una guitarra acústica sin saber lo que haces: el mástil y el puente están sometidos a tensión y conviene mantener el equilibrio.</div>'
      }
    ]
  },
  {
    id: 'postura',
    icon: 'hand',
    kicker: 'Capítulo 3 · Técnica',
    title: 'Postura y manos sin tensión',
    summary: 'Cómo colocar el cuerpo, la mano izquierda y la derecha para tocar cómodo desde el primer día.',
    minutes: 5,
    sections: [
      {
        h: 'La postura que no duele',
        html: '<p>La guitarra se sostiene con el cuerpo y la correa, no con la mano izquierda. Si el mástil se cae cuando sueltas la mano, estás haciendo fuerza de más.</p>' +
          '<ul><li>Siéntate en una silla con respaldo, con los pies apoyados y la espalda recta.</li><li>Apoya la caja sobre la pierna derecha (o entre las piernas, con la izquierda elevada).</li><li>Inclina el mástil unos 20–30 grados hacia arriba.</li><li>Deja los hombros bajos y el cuello relajado; no mires el mástil desde arriba.</li></ul>' +
          '<div class="tip"><strong>Prueba rápida:</strong> toca una cuerda al aire, suelta la mano izquierda y cuenta hasta tres. Si la guitarra no se mueve, la postura es estable.</div>'
      },
      {
        h: 'Mano izquierda: el arco',
        html: '<p>El pulgar va detrás del mástil, a la altura del dedo medio, sin agarrarlo como un bate. Los dedos se curvan y pisan con la yema, justo detrás del traste (no encima).</p>' +
          '<ul><li><strong>Dedo 1</strong> (índice), <strong>2</strong> (medio), <strong>3</strong> (anular) y <strong>4</strong> (meñique).</li><li>La muñeca no se dobla en ángulo recto: mantén una línea suave con el antebrazo.</li><li>Pisa con la punta, no con la parte plana del dedo.</li><li>La fuerza viene del peso del brazo, no de apretar con el pulgar.</li></ul>' +
          '<div class="warn"><strong>Zumbidos:</strong> casi siempre significan que el dedo está demasiado lejos del traste o que otra cuerda lo roza. Mueve el dedo un milímetro y vuelve a probar.</div>'
      },
      {
        h: 'Mano derecha: púa o dedos',
        html: '<p>Puedes empezar con los dedos o con púa. Las dos son válidas; elige una y sé constante durante unas semanas.</p>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>Con púa</th><th>Con dedos</th></tr></thead><tbody>' +
          '<tr><td>Sujeta la púa entre el pulgar y el índice, sin apretar.</td><td>Usa el pulgar para los bajos y los dedos índice, medio y anular para las agudas.</td></tr>' +
          '<tr><td>Golpea las cuerdas con un movimiento de muñeca, no de brazo.</td><td>Apoya la mano sobre el puente o cerca de él, sin tensar.</td></tr>' +
          '<tr><td>La púa sobresale unos 3–5 mm.</td><td>Las uñas cortas y limpias ayudan a un sonido claro.</td></tr>' +
          '</tbody></table></div>' +
          '<p>El movimiento de rasgueo nace en la muñeca y el antebrazo, con el codo quieto. Piensa en girar una llave pequeña, no en remar.</p>'
      },
      {
        h: 'Calentamiento de cinco minutos',
        html: '<p>Antes de canciones o acordes difíciles, calienta con ejercicios lentos:</p>' +
          '<ol><li><strong>Cromatismo:</strong> en la 6.ª cuerda, toca 0–1–2–3 con los dedos 1–2–3–4. Sube cuerda por cuerda.</li><li><strong>Cambios de acorde:</strong> alterna Em y Am diez veces, sin mirar.</li><li><strong>Rasgueo suave:</strong> cuatro pulsos abajo, cuatro arriba, con metrónomo a 60.</li><li><strong>Estiramiento:</strong> abre y cierra las manos, gira las muñecas y suelta los hombros.</li></ol>' +
          '<div class="tip"><strong>Regla de oro:</strong> si un ejercicio te obliga a tensar el cuello o a aguantar la respiración, está demasiado rápido. Baja el tempo.</div>'
      }
    ]
  },
  {
    id: 'mastil',
    icon: 'neck',
    kicker: 'Capítulo 4 · El mástil',
    title: 'Las notas en el mástil',
    summary: 'Cada traste es un semitono. Aprende a encontrar cualquier nota sin memorizar de golpe.',
    minutes: 5,
    sections: [
      {
        h: 'Doce notas que se repiten',
        html: '<p>La música occidental usa <strong>doce sonidos</strong> por octava. En la guitarra, cada traste avanza un <strong>semitono</strong>: pisar el 3.er traste de una cuerda suena tres semitonos más agudo que la cuerda al aire.</p>' +
          '<p>Los nombres son Do, Do♯/Re♭, Re, Re♯/Mi♭, Mi, Fa, Fa♯/Sol♭, Sol, Sol♯/La♭, La, La♯/Si♭ y Si. Después de Si vuelve Do, una octava más arriba.</p>' +
          '<div class="neck-box">' + fretboardSvg({ highlight: [{ string: 6, fret: 3, label: 'Sol', root: true }, { string: 5, fret: 3, label: 'Do', root: true }, { string: 4, fret: 3, label: 'Fa', root: true }], labels: true }) + '</div>' +
          '<p class="caption">En el 3.er traste: Sol en la 6.ª cuerda, Do en la 5.ª y Fa en la 4.ª. Es una buena zona de referencia.</p>'
      },
      {
        h: 'Las notas al aire',
        html: '<p>Memoriza primero las seis cuerdas al aire. Son tu brújula:</p>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>Cuerda</th><th>1.ª e</th><th>2.ª B</th><th>3.ª G</th><th>4.ª D</th><th>5.ª A</th><th>6.ª E</th></tr></thead><tbody>' +
          '<tr><td>Nota</td><td>Mi4</td><td>Si3</td><td>Sol3</td><td>Re3</td><td>La2</td><td>Mi2</td></tr>' +
          '</tbody></table></div>' +
          '<p>Desde cada cuerda al aire puedes contar trastes de semitono en semitono. Por ejemplo, en la 5.ª cuerda: La (0), La♯ (1), Si (2), Do (3), Do♯ (4), Re (5), Re♯ (6), Mi (7), Fa (8), Fa♯ (9), Sol (10), Sol♯ (11), La (12).</p>' +
          '<div class="tip"><strong>Atajo:</strong> el traste 12 repite la nota al aire, una octava más aguda. Si te pierdes, vuelve al 12 y cuenta desde ahí.</div>'
      },
      {
        h: 'Puntos de referencia',
        html: '<p>No hace falta memorizar las 72 notas de los primeros doce trastes. Empieza por estas zonas:</p>' +
          '<ul><li><strong>3.er traste:</strong> Sol en la 6.ª, Do en la 5.ª, Fa en la 4.ª.</li><li><strong>5.º traste:</strong> La en la 6.ª, Re en la 5.ª, Sol en la 4.ª, Do en la 3.ª, Mi en la 2.ª, La en la 1.ª.</li><li><strong>7.º traste:</strong> Si en la 6.ª, Mi en la 5.ª, La en la 4.ª, Re en la 3.ª, Fa♯ en la 2.ª, Si en la 1.ª.</li><li><strong>12.º traste:</strong> la octava de cada cuerda al aire.</li></ul>' +
          '<div class="neck-box">' + fretboardSvg({ highlight: [
            { string: 6, fret: 5, label: 'La', root: true }, { string: 5, fret: 5, label: 'Re', root: true }, { string: 4, fret: 5, label: 'Sol', root: true },
            { string: 3, fret: 5, label: 'Do', root: true }, { string: 2, fret: 5, label: 'Mi', root: true }, { string: 1, fret: 5, label: 'La', root: true }
          ], labels: true }) + '</div>' +
          '<p class="caption">El 5.º traste es una línea de referencia muy útil: fíjate en las notas que aparecen.</p>'
      },
      {
        h: 'Primer ejercicio en el mástil',
        html: '<p>Coloca el dedo 1 en el 1.er traste de la 6.ª cuerda, el 2 en el 2.º, el 3 en el 3.º y el 4 en el 4.º. Toca una nota por vez, con pulso lento, y sube a la siguiente cuerda.</p>' +
          '<div class="neck-box">' + fretboardSvg({ highlight: [
            { string: 6, fret: 1, label: '1' }, { string: 6, fret: 2, label: '2' }, { string: 6, fret: 3, label: '3' }, { string: 6, fret: 4, label: '4' }
          ], labels: true }) + '</div>' +
          '<p class="caption">El ejercicio 1-2-3-4: un dedo por traste. Hazlo lento y sin levantar los dedos de más.</p>' +
          '<p>Cuando suene limpio en la 6.ª cuerda, repite en la 5.ª, 4.ª, 3.ª, 2.ª y 1.ª. Después invierte el orden (4–3–2–1). Este ejercicio aparece en la pestaña <strong>Práctica → Mástil</strong> con guía nota por nota.</p>'
      }
    ]
  },
  {
    id: 'tablatura',
    icon: 'tab',
    kicker: 'Capítulo 5 · Lectura',
    title: 'Tablatura y diagramas',
    summary: 'Cómo leer los números, las líneas y los gráficos de acordes sin miedo.',
    minutes: 4,
    sections: [
      {
        h: 'Seis líneas, seis cuerdas',
        html: '<p>La <strong>tablatura</strong> (tab) tiene seis líneas, una por cuerda. La línea de arriba es la 1.ª cuerda (Mi agudo) y la de abajo es la 6.ª (Mi grave). Los números indican el traste que debes pisar.</p>' +
          tabHtml([[6, 0], [6, 1], [6, 2], [6, 3], [5, 0], [5, 2], [4, 0], [4, 2]], { static: true }) +
          '<p class="caption">Se lee de izquierda a derecha: 6.ª al aire, 6.ª en 1, 2 y 3; luego 5.ª al aire, 5.ª en 2; 4.ª al aire y 4.ª en 2.</p>' +
          '<p>Un <strong>0</strong> significa cuerda al aire. Un <strong>X</strong> significa que la cuerda se apaga o no se toca. Si varios números están en la misma columna vertical, se tocan a la vez (un acorde).</p>'
      },
      {
        h: 'El diagrama de un acorde',
        html: '<p>Los diagramas de acordes se leen en vertical: las seis líneas son las cuerdas (la 6.ª a la izquierda) y las líneas horizontales son los trastes.</p>' +
          chordRowHtml(['C', 'G', 'Am', 'F']) +
          '<ul><li><strong>Punto:</strong> pisa esa cuerda en ese traste.</li><li><strong>Número dentro del punto:</strong> dedo que usas (1 índice, 2 medio, 3 anular, 4 meñique).</li><li><strong>Círculo sobre la cuerda:</strong> cuerda al aire.</li><li><strong>×:</strong> no toques esa cuerda.</li><li><strong>Barra horizontal:</strong> cejilla, un dedo pisa varias cuerdas.</li><li><strong>Número a la izquierda:</strong> traste desde el que empieza el dibujo.</li></ul>' +
          '<div class="tip"><strong>Consejo:</strong> antes de rasguear, toca cuerda por cuerda y comprueba que todas suenan limpias. Es más rápido corregir una por una que descubrirlo con el acorde entero.</div>'
      },
      {
        h: 'El ritmo también se escribe',
        html: '<p>La tablatura suele indicar el ritmo con la separación entre números o con figuras encima. Para empezar, cuenta en voz alta:</p>' +
          '<div class="pattern-row"><span class="pattern-step">1</span><span class="pattern-step">y</span><span class="pattern-step">2</span><span class="pattern-step">y</span><span class="pattern-step">3</span><span class="pattern-step">y</span><span class="pattern-step">4</span><span class="pattern-step">y</span></div>' +
          '<p>Cada “número” cae en un pulso; cada “y” es la mitad del pulso. Un rasgueo hacia abajo en 1, 2, 3 y 4, y hacia arriba en las “y”, produce el patrón más común de todos.</p>' +
          '<div class="rhythm-box">' + patternHtml(['D', '-', 'D', 'U', '-', 'U', 'D', 'U']) + '<p class="caption">El patrón “abajo, abajo-arriba, arriba-abajo-arriba”. Empieza lento y cuenta en voz alta.</p></div>'
      },
      {
        h: 'Errores de lectura frecuentes',
        html: '<ul><li><strong>Invertir las cuerdas:</strong> la línea superior es la 1.ª (aguda), no la 6.ª.</li><li><strong>Ignorar el ritmo:</strong> la tablatura dice qué notas, pero el pulso lo pones tú.</li><li><strong>Leer acordes como melodía:</strong> si los números están apilados, se tocan juntos.</li><li><strong>No mirar la cejilla:</strong> un “3” con cejilla en el 2 significa traste 5 real.</li></ul>' +
          '<div class="tip"><strong>Práctica de hoy:</strong> abre una canción en la pestaña Canciones, mira la progresión y cuenta los pulsos en voz alta antes de tocar. Leer el ritmo es tan importante como leer las notas.</div>'
      }
    ]
  },
  {
    id: 'acordes',
    icon: 'chord',
    kicker: 'Capítulo 6 · Armonía',
    title: 'Tus primeros acordes',
    summary: 'Em, Am, C, G, D y E: seis formas para acompañar cientos de canciones.',
    minutes: 6,
    sections: [
      {
        h: 'Empieza con dos dedos',
        html: '<p>Mi menor y La menor son los acordes más amables para empezar. Solo necesitas dos o tres dedos y suenan completos.</p>' +
          chordRowHtml(['Em', 'Am']) +
          '<p>Para tocar Em, coloca el dedo 2 en la 5.ª cuerda, 2.º traste, y el dedo 3 en la 4.ª cuerda, 2.º traste. Rasguea las seis cuerdas. Para Am, añade el dedo 1 en la 2.ª cuerda, 1.er traste, y evita la 6.ª cuerda.</p>' +
          '<div class="tip"><strong>Comprueba:</strong> toca cuerda por cuerda. Si alguna zumba, mueve el dedo hacia el traste o arquea más la falange. No sigas hasta que las seis (o cinco) suenen limpias.</div>'
      },
      {
        h: 'Los cinco acordes abiertos',
        html: '<p>Con Do, Sol, Re, La y Mi mayores tienes la base de una enorme cantidad de canciones. Aprende dos por semana, no los cinco a la vez.</p>' +
          chordRowHtml(['C', 'G', 'D', 'A', 'E']) +
          '<p>Fíjate en las cuerdas apagadas: D se toca solo en las cuatro cuerdas agudas; C y A empiezan en la 5.ª; G y E usan las seis.</p>' +
          '<div class="neck-box">' + fretboardSvg({ highlight: chordNotes(chordById('C')).map(function (n) { return { string: n.string, fret: n.fret, label: noteName(n.midi), root: n.midi % 12 === 0 }; }), labels: true }) + '</div>' +
          '<p class="caption">Do mayor sobre el mástil: Do (raíz), Mi y Sol. Las notas repetidas forman el acorde.</p>'
      },
      {
        h: 'La progresión de cuatro acordes',
        html: '<p>Sol–Re–Mi menor–Do es una de las progresiones más usadas del pop. Practícala despacio, un compás por acorde:</p>' +
          chordMiniRow(['G', 'D', 'Em', 'C']) +
          '<p>Rasguea cuatro veces hacia abajo, una por pulso. Cuando puedas hacerlo sin parar, prueba el patrón “abajo, abajo-arriba, arriba-abajo-arriba”.</p>' +
          '<div class="tip"><strong>Objetivo:</strong> cambiar de acorde en menos de un pulso, sin mirar la mano. Al principio tarda; con diez minutos al día, en dos semanas sale solo.</div>'
      },
      {
        h: 'Qué hacer si suena mal',
        html: '<div class="table-wrap"><table class="table"><thead><tr><th>Síntoma</th><th>Causa probable</th><th>Solución</th></tr></thead><tbody>' +
          '<tr><td>Zumbido metálico</td><td>Dedo lejos del traste</td><td>Acércalo al traste, sin pasarte</td></tr>' +
          '<tr><td>Cuerda muda</td><td>Otro dedo la roza</td><td>Arquea los dedos y revisa la palma</td></tr>' +
          '<tr><td>Dolor en la yema</td><td>Falta de callo</td><td>Poco tiempo al día; el callo llega solo</td></tr>' +
          '<tr><td>Acorde desafinado</td><td>Exceso de presión</td><td>Afloja la mano y pisa justo detrás del traste</td></tr>' +
          '</tbody></table></div>' +
          '<p class="caption">Un acorde limpio y lento vale más que un cambio rápido y sucio.</p>'
      }
    ]
  },
  {
    id: 'cambios',
    icon: 'change',
    kicker: 'Capítulo 7 · Cambios',
    title: 'Cambiar de acorde sin perder el pulso',
    summary: 'Dedos ancla, progresiones y el entrenador de cambios de la app.',
    minutes: 5,
    sections: [
      {
        h: 'El secreto son los dedos ancla',
        html: '<p>Al cambiar de acorde, no levantes todos los dedos si alguno puede quedarse en su sitio. Esos dedos que no se mueven son <strong>anclas</strong> y ahorran tiempo.</p>' +
          '<ul><li><strong>Do → Am:</strong> el dedo 2 (4.ª cuerda, 2.º traste) y el dedo 1 (2.ª cuerda, 1.er traste) se quedan; solo se mueve el dedo 3.</li><li><strong>Sol → Do:</strong> el dedo 2 de Sol pasa a la 4.ª cuerda; el dedo 1 se queda en la 5.ª.</li><li><strong>Mi → Am:</strong> el dedo 2 y el 3 bajan una cuerda.</li></ul>' +
          '<p>Antes de tocar, imagina el acorde siguiente y mueve primero el dedo más lejano. La mano debe ir a la forma nueva, no a buscar dedo por dedo.</p>'
      },
      {
        h: 'Progresiones que ya conoces',
        html: '<p>Estas tres progresiones aparecen en infinidad de canciones. Elige una y practícala con metrónomo a 60 BPM:</p>' +
          '<div class="order-row"><span>I–V–vi–IV</span><strong>Sol – Re – Mi menor – Do</strong></div>' +
          chordMiniRow(['G', 'D', 'Em', 'C']) +
          '<div class="order-row"><span>I–V–vi–IV</span><strong>Do – Sol – La menor – Fa</strong></div>' +
          chordMiniRow(['C', 'G', 'Am', 'F']) +
          '<div class="order-row"><span>I–V–vi–IV</span><strong>Re – La – Si menor – Sol</strong></div>' +
          chordMiniRow(['D', 'A', 'Bm', 'G']) +
          '<p class="caption">El mismo patrón, en tres tonalidades. Si dominas una, las otras son la misma idea con otra forma.</p>'
      },
      {
        h: 'El reto de un minuto',
        html: '<p>Elige dos acordes que te cuesten (por ejemplo, Do y Sol). Pon el metrónomo a 60 y cambia una vez por compás durante un minuto. Cuenta cuántos cambios limpios haces.</p>' +
          '<p>La pestaña <strong>Práctica → Acordes</strong> incluye un entrenador que alterna los acordes por ti, con pulso y referencia de audio. Empieza con dos acordes y añade un tercero cuando el cambio salga sin pensar.</p>' +
          '<div class="tip"><strong>Regla de las tres veces:</strong> si un cambio sale limpio tres veces seguidas, súbelo 5 BPM. Si falla dos veces, bájalo 10.</div>'
      },
      {
        h: 'Cejilla: el siguiente escalón',
        html: '<p>La cejilla permite tocar Fa, Si menor y cualquier acorde moviendo una misma forma. Es normal que al principio suene apagada: requiere fuerza y, sobre todo, técnica.</p>' +
          chordRowHtml(['F', 'Bm']) +
          '<ol><li>Gira el dedo 1 hacia el canto del mástil, usando la parte ósea lateral, no la yema plana.</li><li>Coloca el pulgar detrás del mástil, a la altura del dedo 2.</li><li>Presiona cerca del traste, no en el medio.</li><li>Toca cuerda por cuerda y corrige las que no suenan.</li></ol>' +
          '<div class="warn"><strong>No fuerces:</strong> la cejilla duele al principio. Practica pocos minutos y alterna con acordes abiertos. Si el dolor persiste, revisa la acción de la guitarra.</div>'
      }
    ]
  },
  {
    id: 'ritmo',
    icon: 'rhythm',
    kicker: 'Capítulo 8 · Ritmo',
    title: 'Rasgueo, pulso y groove',
    summary: 'La mano derecha marca el tiempo. Aprende patrones que hacen sonar cualquier progresión.',
    minutes: 5,
    sections: [
      {
        h: 'El pulso antes que el adorno',
        html: '<p>El ritmo es la base de todo. Antes de aprender patrones complicados, toca un acorde y cuenta <strong>1, 2, 3, 4</strong> con el metrónomo a 60 BPM. Un rasgueo por pulso, siempre igual.</p>' +
          '<div class="metro-demo"><span class="metro-beat">1</span><span class="metro-beat">2</span><span class="metro-beat">3</span><span class="metro-beat">4</span></div>' +
          '<p>Si no puedes hablar mientras tocas, vas demasiado rápido. Baja el tempo hasta que el pulso sea cómodo.</p>'
      },
      {
        h: 'Abajo y arriba',
        html: '<p>El rasgueo tiene dos direcciones: <strong>D</strong> (down, hacia abajo) y <strong>U</strong> (up, hacia arriba). La mano se mueve como un péndulo continuo; en los “y” va hacia arriba aunque no toques todas las cuerdas.</p>' +
          patternHtml(['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U']) +
          '<p class="caption">Corcheas: un movimiento por cada mitad de pulso. Cuenta “1 y 2 y 3 y 4 y”.</p>' +
          '<p>El patrón clásico de acompañamiento es:</p>' +
          patternHtml(['D', '-', 'D', 'U', '-', 'U', 'D', 'U']) +
          '<p class="caption">“Abajo, abajo-arriba, arriba-abajo-arriba”. El guion es un movimiento sin tocar cuerdas.</p>'
      },
      {
        h: 'Cómo suena cada patrón',
        html: '<p>Prueba estos cuatro patrones sobre un acorde que domines. La pestaña <strong>Práctica → Ritmo</strong> los reproduce con metrónomo y resalta cada golpe.</p>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>Patrón</th><th>Conteo</th><th>Carácter</th></tr></thead><tbody>' +
          '<tr><td>Negras</td><td>D · D · D · D</td><td>Firme, para aprender</td></tr>' +
          '<tr><td>Corcheas</td><td>D U D U D U D U</td><td>Fluido, folk</td></tr>' +
          '<tr><td>Clásico</td><td>D · D U · U D U</td><td>Baladas y pop</td></tr>' +
          '<tr><td>Vals</td><td>D · U · D U</td><td>3/4, tipo vals</td></tr>' +
          '</tbody></table></div>' +
          '<div class="tip"><strong>Truco:</strong> practica el patrón con la mano derecha sobre una cuerda apagada (mute) antes de añadir acordes. Así el ritmo se independiza de la mano izquierda.</div>'
      },
      {
        h: 'Dinámica y silencio',
        html: '<p>No todos los golpes suenan igual. El primer pulso del compás suele ser más fuerte; los demás, más suaves. Esa diferencia crea el <strong>groove</strong>.</p>' +
          '<ul><li><strong>Acento:</strong> toca el pulso 1 un poco más fuerte.</li><li><strong>Palm mute:</strong> apoya la palma de la mano derecha sobre las cuerdas cerca del puente para un sonido corto y percusivo.</li><li><strong>Silencio:</strong> dejar de tocar también es ritmo. Prueba a cortar en el pulso 3 y escucha el efecto.</li></ul>' +
          '<p class="caption">La guitarra también es percusión. Un rasgueo limpio y a tiempo vale más que veinte notas rápidas fuera de pulso.</p>'
      }
    ]
  },
  {
    id: 'escalas',
    icon: 'scale',
    kicker: 'Capítulo 9 · Melodía',
    title: 'Escalas, riffs y cejilla',
    summary: 'La pentatónica, la escala mayor y las formas que te abren los solos y el rock.',
    minutes: 6,
    sections: [
      {
        h: 'La pentatónica menor',
        html: '<p>La escala pentatónica menor tiene cinco notas y ninguna sobra. Es la primera escala que aprende casi todo el mundo porque sirve para blues, rock y pop.</p>' +
          '<p>La pentatónica de La menor usa las notas <strong>La, Do, Re, Mi, Sol</strong>. Su posición más conocida está en el 5.º traste:</p>' +
          '<div class="neck-box">' + fretboardSvg({ highlight: scalePositions(9, scaleById('penta-menor')), labels: true }) + '</div>' +
          '<p class="caption">Pentatónica de La menor en los primeros doce trastes. Los puntos dorados son la tónica (La).</p>' +
          '<p>Practica la “caja” del 5.º al 8.º traste: dos notas por cuerda, subiendo y bajando. Cuando suene limpia, prueba a improvisar frases de tres o cuatro notas.</p>'
      },
      {
        h: 'La escala mayor',
        html: '<p>La escala mayor es la base de la armonía occidental. Do mayor no tiene alteraciones: Do, Re, Mi, Fa, Sol, La, Si.</p>' +
          '<div class="neck-box">' + fretboardSvg({ highlight: scalePositions(0, scaleById('mayor')), labels: true }) + '</div>' +
          '<p>Fíjate en los intervalos: <strong>tono, tono, semitono, tono, tono, tono, semitono</strong>. Esa fórmula (2–2–1–2–2–2–1) construye cualquier escala mayor desde cualquier nota.</p>' +
          '<div class="tip"><strong>Ejercicio:</strong> toca Do mayor en una sola cuerda (por ejemplo, la 2.ª) y di el nombre de cada nota. Luego hazlo en otra cuerda. El mástil empieza a tener sentido.</div>'
      },
      {
        h: 'Riffs: pocas notas, mucho carácter',
        html: '<p>Un riff es una frase corta que se repite. No necesitas velocidad: necesitas pulso, limpieza y espacio. Este es un riff original de ejemplo en la 6.ª y 5.ª cuerda:</p>' +
          tabHtml([[6, 0], [6, 3], [6, 5], [5, 0], [5, 2], [5, 3], [6, 0], [6, 3]], { static: true }) +
          '<p>Empieza a 60 BPM, con púa alternada (abajo-arriba). Cuando salga limpio, sube de 5 en 5. La pestaña <strong>Práctica → Mástil</strong> tiene riffs guiados nota por nota, incluidos el cromatismo y la pentatónica.</p>'
      },
      {
        h: 'Power chords y cejilla móvil',
        html: '<p>Los <strong>power chords</strong> son acordes de dos o tres notas (raíz y quinta) que suenan potentes y funcionan con distorsión. Su forma es móvil: la misma figura en cualquier traste.</p>' +
          chordRowHtml(['E5', 'A5', 'D5']) +
          '<p>La raíz está en la cuerda más grave que tocas. Si mueves la forma dos trastes, sube un tono. Con tres formas (raíz en 6.ª, 5.ª y 4.ª) puedes tocar cualquier progresión de rock.</p>' +
          '<div class="tip"><strong>Palm mute:</strong> apoya el canto de la mano derecha sobre las cuerdas junto al puente. El acorde suena corto y percusivo, ideal para riffs.</div>'
      }
    ]
  },
  {
    id: 'canciones',
    icon: 'music',
    kicker: 'Capítulo 10 · Música',
    title: 'Aprender canciones y practicar mejor',
    summary: 'Un método de estudio para no estancarte y una rutina de quince minutos.',
    minutes: 5,
    sections: [
      {
        h: 'Cuatro pasos para aprender una canción',
        html: '<ol><li><strong>Escúchala</strong> sin tocar. Marca el pulso con el pie y cuenta los compases.</li><li><strong>Separa los acordes.</strong> Toca cada cambio lento, sin ritmo, hasta que las formas salgan limpias.</li><li><strong>Añade el ritmo</strong> con metrónomo, aunque sea un solo rasgueo por compás.</li><li><strong>Júntalo todo</strong> a velocidad lenta y sube solo cuando suene estable.</li></ol>' +
          '<p>No empieces por la introducción si te bloquea: a veces el estribillo es más fácil. Elige el fragmento que te motive y construye desde ahí.</p>'
      },
      {
        h: 'La rutina de 15 minutos',
        html: '<div class="table-wrap"><table class="table"><thead><tr><th>Minutos</th><th>Qué hacer</th><th>Objetivo</th></tr></thead><tbody>' +
          '<tr><td>2</td><td>Afinar</td><td>Oído y estabilidad</td></tr>' +
          '<tr><td>3</td><td>Calentamiento 1-2-3-4</td><td>Dedos y coordinación</td></tr>' +
          '<tr><td>5</td><td>Cambios de acordes</td><td>Transiciones limpias</td></tr>' +
          '<tr><td>3</td><td>Ritmo o riff</td><td>Pulso y mano derecha</td></tr>' +
          '<tr><td>2</td><td>Una canción</td><td>Disfrutar y aplicar</td></tr>' +
          '</tbody></table></div>' +
          '<p>La pestaña <strong>Práctica → Rutina</strong> te guía paso a paso con temporizador. Quince minutos bien enfocados, cinco días por semana, producen más progreso que una sesión larga de domingo.</p>'
      },
      {
        h: 'Los errores que más frenan',
        html: '<ul><li><strong>Correr antes de tiempo:</strong> si suena sucio, baja el tempo. La velocidad es consecuencia de la precisión.</li><li><strong>Tensión:</strong> hombros altos, mandíbula apretada, pulgar agarrotado. Suelta y respira.</li><li><strong>Solo acordes:</strong> sin ritmo no hay música. Dedica siempre unos minutos a la mano derecha.</li><li><strong>Cambiar de canción cada día:</strong> termina una. La satisfacción de tocarla entera vale más que diez comienzos.</li><li><strong>Compararte:</strong> tu único rival es tu versión de ayer.</li></ul>' +
          '<div class="tip"><strong>Plan de 30 días:</strong> semanas 1–2, Em, Am, C, G y cambios; semanas 3–4, D, A, E, ritmo y una canción completa. Al final, grábalo con el teléfono: escucharás el progreso.</div>'
      },
      {
        h: 'Sigue tocando',
        html: '<p>Aprender guitarra es una práctica física y mental. Los callos, la coordinación y el oído llegan con repetición espaciada, no con maratones.</p>' +
          '<p>Cuando te frustres, recuerda por qué empezaste: una canción, una persona, un sonido. Vuelve a ella, toca algo que ya te salga bien y termina la sesión con una victoria pequeña.</p>' +
          '<div class="card dark" style="margin-top:16px"><p class="eyebrow" style="color:var(--gold-2)">Filosofía</p><h2 style="margin-top:4px">Poco, bien y a menudo</h2><p class="lead" style="margin-top:8px">Diez minutos conscientes al día transforman tus manos en un mes. La constancia no es intensidad: es volver.</p>' +
          '<button class="btn btn-gold" style="margin-top:14px" data-action="nav-tab" data-view="practica" data-tab="rutina">Empezar la rutina</button></div>'
      }
    ]
  }
];

/* ------------------------------------------------------------
   RIFFS Y EJERCICIOS DE MÁSTIL
   notes: [cuerda, traste, duración en pulsos]
   ------------------------------------------------------------ */

const RIFFS = [
  {
    id: 'cromatismo',
    title: 'Cromatismo 1-2-3-4',
    level: 'Principiante',
    bpm: 60,
    minutes: 3,
    description: 'Un dedo por traste en cada cuerda. El ejercicio de calentamiento más útil.',
    tip: 'Mantén los dedos cerca de las cuerdas y no levantes la mano más de lo necesario. Toca con púa alternada.',
    notes: (function () {
      const out = [];
      [6, 5, 4, 3, 2, 1].forEach(function (s) {
        [0, 1, 2, 3].forEach(function (f) { out.push([s, f, 0.5]); });
      });
      return out;
    })()
  },
  {
    id: 'penta-la',
    title: 'Pentatónica de La menor',
    level: 'Principiante',
    bpm: 64,
    minutes: 4,
    description: 'La caja del 5.º traste, subiendo y bajando. La base de miles de solos.',
    tip: 'No estires los dedos de más: cada nota tiene su traste. Deja sonar cada una y escucha la tónica La.',
    notes: [
      [6, 5, 0.5], [6, 8, 0.5], [5, 5, 0.5], [5, 7, 0.5], [4, 5, 0.5], [4, 7, 0.5],
      [3, 5, 0.5], [3, 7, 0.5], [2, 5, 0.5], [2, 8, 0.5], [1, 5, 0.5], [1, 8, 0.5],
      [2, 8, 0.5], [2, 5, 0.5], [3, 7, 0.5], [3, 5, 0.5], [4, 7, 0.5], [4, 5, 0.5],
      [5, 7, 0.5], [5, 5, 0.5], [6, 8, 0.5], [6, 5, 1]
    ]
  },
  {
    id: 'oda',
    title: 'Oda a la alegría',
    level: 'Principiante',
    bpm: 72,
    minutes: 3,
    description: 'La melodía de Beethoven en las cuerdas 1.ª y 2.ª. Ideal para empezar a leer tablatura.',
    tip: 'Canta la melodía mientras la tocas. Si te pierdes, vuelve al Mi al aire de la 1.ª cuerda.',
    notes: [
      [1, 2, 0.5], [1, 2, 0.5], [1, 3, 0.5], [1, 5, 0.5],
      [1, 5, 0.5], [1, 3, 0.5], [1, 2, 0.5], [1, 0, 0.5],
      [2, 3, 0.5], [2, 3, 0.5], [1, 0, 0.5], [1, 2, 0.5],
      [1, 2, 0.5], [1, 0, 0.5], [1, 0, 1]
    ]
  },
  {
    id: 'estrellita',
    title: 'Estrellita',
    level: 'Principiante',
    bpm: 76,
    minutes: 3,
    description: 'Melodía tradicional para practicar las cuerdas 1.ª y 2.ª en primera posición.',
    tip: 'Toca cada nota con la yema, cerca del traste. La última nota es Do, en la 2.ª cuerda, 1.er traste.',
    notes: [
      [2, 1, 0.5], [2, 1, 0.5], [1, 3, 0.5], [1, 3, 0.5], [1, 5, 0.5], [1, 5, 0.5], [1, 3, 1],
      [1, 1, 0.5], [1, 1, 0.5], [1, 0, 0.5], [1, 0, 0.5], [2, 3, 0.5], [2, 3, 0.5], [2, 1, 1]
    ]
  },
  {
    id: 'romance',
    title: 'Romance anónimo',
    level: 'Intermedio',
    bpm: 66,
    minutes: 4,
    description: 'El comienzo del Romance anónimo, una pieza sencilla y muy expresiva en Mi menor.',
    tip: 'Deja sonar las cuerdas agudas y busca un sonido suave. La mano izquierda casi no se mueve.',
    notes: [
      [2, 0, 0.5], [1, 0, 0.5], [1, 3, 0.5], [1, 2, 0.5], [1, 0, 0.5], [1, 3, 0.5],
      [1, 2, 0.5], [1, 0, 0.5], [1, 3, 0.5], [1, 2, 0.5], [1, 0, 0.5], [1, 3, 0.5],
      [1, 2, 0.5], [1, 0, 0.5], [1, 3, 0.5], [1, 2, 0.5], [1, 0, 1]
    ]
  },
  {
    id: 'blues-la',
    title: 'Blues en La',
    level: 'Intermedio',
    bpm: 70,
    minutes: 4,
    description: 'Un riff con la blue note en la 4.ª cuerda. Siente el balanceo del shuffle.',
    tip: 'Toca las corcheas con un poco de swing: la segunda nota de cada par llega un poco tarde. El silencio también suena.',
    notes: [
      [6, 5, 0.5], [6, 8, 0.5], [6, 5, 0.5], [6, 7, 0.5], [6, 5, 0.5], [5, 5, 0.5], [5, 7, 0.5], [5, 5, 0.5],
      [6, 5, 0.5], [6, 8, 0.5], [6, 5, 0.5], [6, 7, 0.5], [5, 5, 0.5], [6, 5, 1]
    ]
  },
  {
    id: 'arpegio-sol',
    title: 'Arpegio de Sol',
    level: 'Principiante',
    bpm: 60,
    minutes: 3,
    description: 'Las notas de Sol mayor una por una, de la 6.ª a la 1.ª cuerda.',
    tip: 'Deja sonar cada nota y apoya el pulgar en los bajos. Sirve para coordinar las dos manos.',
    notes: [
      [6, 3, 0.5], [5, 2, 0.5], [4, 0, 0.5], [3, 0, 0.5], [2, 0, 0.5], [1, 3, 0.5],
      [2, 0, 0.5], [3, 0, 0.5], [4, 0, 0.5], [5, 2, 0.5], [6, 3, 1]
    ]
  }
];

function riffById(id) {
  return RIFFS.find(function (r) { return r.id === id; });
}

/* ------------------------------------------------------------
   PATRONES DE RASGUEO
   steps: cada paso es un octavo. D = abajo, U = arriba, - = aire.
   ------------------------------------------------------------ */

const PATTERNS = [
  {
    id: 'negras',
    name: 'Negras',
    level: 'Principiante',
    meter: 4,
    bpm: 60,
    steps: ['D', '-', 'D', '-', 'D', '-', 'D', '-'],
    description: 'Un rasgueo por pulso. El punto de partida para cualquier canción.',
    tip: 'Cuenta 1, 2, 3, 4 en voz alta. La mano sube en el aire entre rasgueo y rasgueo.'
  },
  {
    id: 'corcheas',
    name: 'Corcheas',
    level: 'Principiante',
    bpm: 60,
    meter: 4,
    steps: ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'],
    description: 'Abajo-arriba continuo. El péndulo de la mano derecha.',
    tip: 'No pares la muñeca: el movimiento es continuo incluso cuando no tocas.'
  },
  {
    id: 'clasico',
    name: 'El clásico',
    level: 'Principiante',
    bpm: 64,
    meter: 4,
    steps: ['D', '-', 'D', 'U', '-', 'U', 'D', 'U'],
    description: 'El patrón de acompañamiento más usado en pop y baladas.',
    tip: 'Cuenta “1, 2 y, y 3 y”. El silencio del paso 2 es tan importante como los golpes.'
  },
  {
    id: 'balada',
    name: 'Balada',
    level: 'Intermedio',
    bpm: 60,
    meter: 4,
    steps: ['D', '-', 'D', '-', 'U', '-', 'D', 'U'],
    description: 'Más espacio y aire. Ideal para canciones lentas.',
    tip: 'Deja que el acorde suene entre golpe y golpe. No llenes todos los silencios.'
  },
  {
    id: 'folk',
    name: 'Folk',
    level: 'Intermedio',
    bpm: 72,
    meter: 4,
    steps: ['D', '-', 'D', 'U', 'D', '-', 'D', 'U'],
    description: 'Un patrón con impulso, típico de folk y country.',
    tip: 'Acentúa el primer pulso. La diferencia entre fuerte y suave crea el groove.'
  },
  {
    id: 'vals',
    name: 'Vals',
    level: 'Intermedio',
    bpm: 84,
    meter: 3,
    steps: ['D', '-', 'U', '-', 'D', 'U'],
    description: 'Para compases de 3/4: bajo en 1, acordes en 2 y 3.',
    tip: 'Siente el “uno, dos, tres” y deja que la mano dibuje un círculo.'
  }
];

function patternById(id) {
  return PATTERNS.find(function (p) { return p.id === id; }) || PATTERNS[0];
}

/* ------------------------------------------------------------
   CANCIONES
   bars: acordes por compás (4 pulsos salvo indicación).
   lyric: [acorde]texto para mostrar la letra con los acordes.
   ------------------------------------------------------------ */

const SONGS = [
  {
    id: 'cumple',
    title: 'Feliz cumpleaños',
    subtitle: 'Tradicional · dominio público',
    level: 'Principiante',
    bpm: 80,
    meter: 4,
    chords: ['C', 'G', 'G', 'C', 'C', 'F', 'C', 'G', 'C'],
    pattern: 'clasico',
    description: 'La canción más universal. Solo necesitas Do, Sol y Fa (o Fmaj7).',
    tip: 'Cambia de acorde justo en el pulso 1. Si Fa te cuesta, usa Fmaj7 sin cejilla.',
    lyric: [
      '[C]Cumpleaños [G]feliz, [G]cumpleaños [C]feliz,',
      '[C]cumpleaños [F]querido, [C]cumpleaños [G]feliz. [C]'
    ]
  },
  {
    id: 'estrellita',
    title: 'Estrellita',
    subtitle: 'Melodía tradicional · dominio público',
    level: 'Principiante',
    bpm: 76,
    meter: 4,
    chords: ['C', 'C', 'F', 'C', 'G', 'C', 'G', 'C'],
    pattern: 'negras',
    description: 'Una melodía infantil perfecta para los primeros cambios Do–Fa–Sol.',
    tip: 'Toca despacio y canta la letra. La mano derecha puede hacer un rasgueo por compás.',
    lyric: [
      '[C]Estrellita, [F]¿dónde [C]estás? [G]Quiero verte [C]brillar.',
      '[C]En el cielo [F]o en el [C]mar, [G]como un diamante [C]sin igual.'
    ]
  },
  {
    id: 'oda',
    title: 'Oda a la alegría',
    subtitle: 'L. van Beethoven · dominio público',
    level: 'Principiante',
    bpm: 80,
    meter: 4,
    chords: ['D', 'D', 'G', 'A', 'D', 'A', 'D'],
    pattern: 'clasico',
    description: 'La melodía de la Novena Sinfonía, con una progresión simple en Re.',
    tip: 'La progresión es Re–Sol–La. Si la cejilla de Si te bloquea, cambia el tono a Do (C–F–G).',
    lyric: [
      '[D]Escucha el canto [G]de la [A]alegría, [D]hija del [A]sol y del [D]mar.',
      '[D]Todo lo que [G]vive [A]canta, [D]todo lo que [A]sueña [D]va.'
    ]
  },
  {
    id: 'cucaracha',
    title: 'La cucaracha',
    subtitle: 'Tradicional mexicano · dominio público',
    level: 'Principiante',
    bpm: 88,
    meter: 4,
    chords: ['C', 'F', 'G', 'C', 'C', 'F', 'G', 'C'],
    pattern: 'folk',
    description: 'Ritmo alegre para practicar Do, Fa y Sol con energía.',
    tip: 'El patrón folk pide acentos en el pulso 1. Prueba a tocar con púa.',
    lyric: [
      '[C]La cucaracha, la cucaracha [F]ya no puede [G]caminar, [C]',
      '[C]porque no tiene, porque le falta [F]una patita [G]para [C]andar.'
    ]
  },
  {
    id: 'cielito',
    title: 'Cielito lindo',
    subtitle: 'Quirino Mendoza y Cortés, 1882 · dominio público',
    level: 'Intermedio',
    bpm: 84,
    meter: 4,
    chords: ['C', 'G7', 'C', 'G7', 'C', 'F', 'G7', 'C'],
    pattern: 'clasico',
    description: 'Un clásico mexicano con Do, Sol7 y Fa. Ideal para practicar el séptima.',
    tip: 'G7 resuelve a Do: hazlo sonar con intención. La cejilla de Fa puede sustituirse por Fmaj7.',
    lyric: [
      '[C]De la sierra [G7]morena, [C]cielito [G7]lindo, [C]',
      '[F]bajan un par [G7]de ojitos [C]negros, [G7]cielito [C]lindo.'
    ]
  },
  {
    id: 'condor',
    title: 'El cóndor pasa',
    subtitle: 'Daniel Alomía Robles, 1913 · dominio público',
    level: 'Intermedio',
    bpm: 72,
    meter: 4,
    chords: ['Em', 'D', 'C', 'G', 'Em', 'D', 'C', 'G'],
    pattern: 'balada',
    description: 'Melodía andina con Em, D, C y G. Una progresión que suena muy bien.',
    tip: 'Deja sonar los acordes. La canción pide un rasgueo suave y espacios.',
    lyric: [
      '[Em]El cóndor [D]pasa [C]sobre la [G]sierra,',
      '[Em]y en su [D]vuelo [C]despierta [G]la tierra.'
    ]
  },
  {
    id: 'decolores',
    title: 'De colores',
    subtitle: 'Tradicional mexicano · dominio público',
    level: 'Intermedio',
    bpm: 76,
    meter: 4,
    chords: ['C', 'F', 'G', 'C', 'C', 'F', 'G', 'C'],
    pattern: 'clasico',
    description: 'Canción tradicional con Do, Fa y Sol. Perfecta para el primer repertorio.',
    tip: 'El cambio Do–Fa es el más frecuente. Mantén el dedo 1 como ancla si puedes.',
    lyric: [
      '[C]De colores, [F]de colores [G]se visten los [C]campos en la primavera,',
      '[C]de colores, [F]de colores [G]son los pajaritos que [C]vienen de afuera.'
    ]
  }
];

function songById(id) {
  return SONGS.find(function (s) { return s.id === id; });
}

/* ------------------------------------------------------------
   RUTINA DIARIA
   ------------------------------------------------------------ */

const ROUTINE = [
  { id: 'afinar', icon: 'tuner', minutes: 2, title: 'Afinar', text: 'Abre el afinador, toca las seis cuerdas al aire y ajusta con calma.', tab: 'afinador', action: 'nav-tab', view: 'practica' },
  { id: 'calentar', icon: 'hand', minutes: 3, title: 'Calentamiento', text: 'Cromatismo 1-2-3-4 lento en las seis cuerdas, sin tensión.', tab: 'mastil', view: 'practica' },
  { id: 'acordes', icon: 'chord', minutes: 5, title: 'Acordes y cambios', text: 'Elige dos acordes y alterna con metrónomo a 60. Prioriza limpieza.', tab: 'acordes', view: 'practica' },
  { id: 'ritmo', icon: 'rhythm', minutes: 3, title: 'Ritmo', text: 'Un patrón de rasgueo con metrónomo. Cuenta en voz alta.', tab: 'ritmo', view: 'practica' },
  { id: 'cancion', icon: 'music', minutes: 2, title: 'Una canción', text: 'Toca el estribillo o una progresión que disfrutes. Termina con una victoria.', tab: 'canciones', view: 'practica' }
];

/* ------------------------------------------------------------
   QUIZ
   ------------------------------------------------------------ */

const QUIZ_QUESTIONS = [
  { q: '¿Cuál es la afinación estándar de la guitarra, de la 6.ª a la 1.ª cuerda?', options: ['Mi–La–Re–Sol–Si–Mi', 'La–Re–Sol–Do–Mi–La', 'Mi–Si–Sol–Re–La–Mi', 'Re–Sol–Do–Fa–La–Re'], a: 0, why: 'De grave a aguda: Mi2, La2, Re3, Sol3, Si3 y Mi4.' },
  { q: '¿Cuántos semitonos avanza cada traste?', options: ['Uno', 'Dos', 'Cinco', 'Doce'], a: 0, why: 'Cada traste es un semitono. Doce trastes forman una octava.' },
  { q: '¿Qué cuerda se afina en el 4.º traste de la anterior, y no en el 5.º?', options: ['La 3.ª (Sol)', 'La 2.ª (Si)', 'La 1.ª (Mi)', 'La 5.ª (La)'], a: 1, why: 'Entre Sol y Si hay una tercera mayor (4 semitonos), no una cuarta justa.' },
  { q: 'En un diagrama vertical de acorde, ¿qué representa una ×?', options: ['Cuerda apagada', 'Cuerda al aire', 'Cejilla', 'Dedo meñique'], a: 0, why: 'La × indica que esa cuerda no se toca o se apaga.' },
  { q: '¿Qué acorde usa solo dos dedos y las seis cuerdas al aire o pisadas?', options: ['Mi menor (Em)', 'Fa mayor (F)', 'Si menor (Bm)', 'Do séptima (C7)'], a: 0, why: 'Em se forma con dos dedos en el 2.º traste de las cuerdas 5.ª y 4.ª.' },
  { q: 'En una tablatura, la línea superior representa…', options: ['La 1.ª cuerda (Mi agudo)', 'La 6.ª cuerda (Mi grave)', 'El pulso', 'La cejilla'], a: 0, why: 'La tablatura se escribe como si miraras la guitarra de frente: arriba está la 1.ª cuerda.' },
  { q: '¿Qué significa un 0 en una tablatura?', options: ['Cuerda al aire', 'Cuerda apagada', 'Traste 10', 'Silencio'], a: 0, why: 'El 0 indica que la cuerda se toca sin pisar ningún traste.' },
  { q: '¿Cuál es la fórmula de intervalos de la escala mayor?', options: ['2–2–1–2–2–2–1', '2–1–2–2–1–2–2', '3–2–2–3–2', '1–2–2–2–1–2–2'], a: 0, why: 'Tono, tono, semitono, tono, tono, tono, semitono.' },
  { q: '¿Cuántas notas tiene la pentatónica menor?', options: ['Cinco', 'Siete', 'Seis', 'Cuatro'], a: 0, why: 'Pentatónica viene de “penta”, cinco. Tiene tónica, ♭3, 4, 5 y ♭7.' },
  { q: '¿Qué acorde es un power chord?', options: ['Raíz y quinta', 'Raíz, tercera y séptima', 'Solo la tónica', 'Tres terceras'], a: 0, why: 'El power chord usa la fundamental y la quinta; a veces se duplica la octava.' },
  { q: '¿Dónde va el pulgar de la mano izquierda?', options: ['Detrás del mástil, a la altura del dedo medio', 'Encima del mástil', 'Sobre las cuerdas', 'Debajo del puente'], a: 0, why: 'El pulgar detrás del mástil da estabilidad sin agarrar el instrumento.' },
  { q: '¿Qué hace la cejilla?', options: ['Pisa varias cuerdas con un dedo', 'Apaga todas las cuerdas', 'Sube la afinación', 'Cambia las cuerdas'], a: 0, why: 'La cejilla permite usar una misma forma de acorde en distintos trastes.' },
  { q: '¿Cuál es el primer pulso del compás de 4/4?', options: ['El más fuerte', 'El más suave', 'Siempre un silencio', 'El que no se cuenta'], a: 0, why: 'El pulso 1 suele acentuarse; los demás se tocan más suaves.' },
  { q: '¿Qué significa “D” en un patrón de rasgueo?', options: ['Rasgueo hacia abajo', 'Rasgueo hacia arriba', 'Dedo pulgar', 'Doble cuerda'], a: 0, why: 'D viene de down (abajo) y U de up (arriba).' },
  { q: '¿Qué nota hay en la 6.ª cuerda, 5.º traste?', options: ['La', 'Mi', 'Re', 'Sol'], a: 0, why: 'La 6.ª al aire es Mi; el 5.º traste es La, la misma nota que la 5.ª al aire.' },
  { q: '¿Qué nota hay en la 5.ª cuerda, 3.er traste?', options: ['Do', 'Re', 'Mi', 'Fa'], a: 0, why: 'La (0), La♯ (1), Si (2), Do (3). El 3.er traste es Do.' },
  { q: '¿Qué acorde es Do mayor en notación internacional?', options: ['C', 'D', 'G', 'Am'], a: 0, why: 'Do = C, Re = D, Mi = E, Fa = F, Sol = G, La = A, Si = B.' },
  { q: '¿Qué acorde menor tiene la forma más sencilla?', options: ['Mi menor', 'Si menor', 'Fa♯ menor', 'Do menor'], a: 0, why: 'Em solo necesita dos dedos y no tiene cejilla.' },
  { q: '¿Para qué sirve un metrónomo?', options: ['Mantener un pulso constante', 'Afinar la guitarra', 'Cambiar las cuerdas', 'Amplificar el sonido'], a: 0, why: 'El metrónomo marca el tempo y ayuda a tocar con regularidad.' },
  { q: '¿Qué es un arpegio?', options: ['Tocar las notas de un acorde una por una', 'Rasguear todas las cuerdas', 'Apagar el sonido', 'Subir un tono'], a: 0, why: 'El arpegio descompone el acorde en notas sucesivas, en vez de tocarlas juntas.' },
  { q: '¿Qué significa que una cuerda “zumba”?', options: ['Que no suena limpia por un pisado defectuoso', 'Que está desafinada', 'Que es nueva', 'Que se rompió'], a: 0, why: 'El zumbido suele venir de pisar lejos del traste o rozar otra cuerda.' },
  { q: '¿Cuál es la nota de la 1.ª cuerda al aire?', options: ['Mi4', 'Si3', 'Sol3', 'Re3'], a: 0, why: 'La 1.ª cuerda es Mi agudo (Mi4), la más aguda de la afinación estándar.' },
  { q: '¿Cuántas cuerdas tiene una guitarra estándar?', options: ['Seis', 'Cuatro', 'Doce', 'Ocho'], a: 0, why: 'La guitarra estándar tiene seis cuerdas; existen variantes de 7, 8 y 12.' },
  { q: '¿Qué progresión es I–V–vi–IV en Sol?', options: ['Sol–Re–Mi menor–Do', 'Sol–Do–Re–Mi', 'Do–Sol–La–Fa', 'Re–La–Si–Sol'], a: 0, why: 'En Sol: I=G, V=D, vi=Em, IV=C.' },
  { q: '¿Qué dedo se usa para la cejilla de Fa?', options: ['El índice (dedo 1)', 'El meñique (dedo 4)', 'El pulgar', 'El anular (dedo 3)'], a: 0, why: 'El dedo 1 pisa las seis cuerdas en el 1.er traste; los demás forman el acorde.' },
  { q: '¿Qué es el palm mute?', options: ['Apagar las cuerdas con la palma cerca del puente', 'Tocar con la uña', 'Afinar con el micrófono', 'Cambiar de acorde'], a: 0, why: 'El palm mute produce un sonido corto y percusivo, muy usado en rock.' },
  { q: '¿Qué escala usa las notas La, Do, Re, Mi y Sol?', options: ['Pentatónica menor de La', 'Mayor de Do', 'Blues de Mi', 'Dórica de Re'], a: 0, why: 'Es la pentatónica menor de La: 1, ♭3, 4, 5, ♭7.' },
  { q: 'Si una canción está en 4/4, ¿cuántos pulsos tiene un compás?', options: ['Cuatro', 'Tres', 'Dos', 'Seis'], a: 0, why: 'El 4 de abajo indica la figura que vale un pulso; el de arriba, cuatro pulsos por compás.' },
  { q: '¿Qué conviene hacer antes de subir la velocidad de un ejercicio?', options: ['Tocarlo limpio y relajado', 'Apretar más la mano', 'Cambiar de guitarra', 'Subir el volumen'], a: 0, why: 'La velocidad es consecuencia de la precisión; si suena sucio, aún no toca subir.' },
  { q: '¿Qué nota hay en la 2.ª cuerda, 3.er traste?', options: ['Re', 'Mi', 'Do', 'Fa'], a: 0, why: 'La 2.ª al aire es Si; el 3.er traste es Re.' }
];

const SOURCES = [
  { title: 'JustinGuitar — Beginner Guitar Course', note: 'Secuencia de acordes abiertos, cambios y ritmo para principiantes.', url: 'https://www.justinguitar.com/' },
  { title: 'Fender — How to Play Guitar', note: 'Fundamentos de postura, acordes y rasgueo.', url: 'https://www.fender.com/articles/techniques' },
  { title: 'Berklee Online — Guitar Basics', note: 'Lectura de tablatura, escalas y armonía aplicada.', url: 'https://online.berklee.edu/' },
  { title: 'Hal Leonard Guitar Method (W. Schmid y G. Koch)', note: 'Método clásico de iniciación: acordes, lectura y ritmo.', url: 'https://www.halleonard.com/' },
  { title: 'Wikipedia — Standard tuning', note: 'Frecuencias y relaciones de intervalo de la afinación estándar.', url: 'https://en.wikipedia.org/wiki/Standard_tuning' },
  { title: 'Wikipedia — Guitar chord', note: 'Construcción de acordes y notación de diagramas.', url: 'https://en.wikipedia.org/wiki/Guitar_chord' }
];

const APP_VERSION = '1.0';
