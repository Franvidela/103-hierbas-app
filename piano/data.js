/* ============================================================
   Piano paso a paso — datos y contenidos
   Teoría, técnica, ejercicios, canciones y preguntas.
   Contenido didáctico en español, con fuentes en SOURCES.
   ============================================================ */

/* ---------- notas y teclado ---------- */

const NOTE_NAMES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const NOTE_NAMES_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
const LETTERS = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
const LETTER_PC = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const BLACK_PCS = [1, 3, 6, 8, 10];

function octaveOf(midi) {
  return Math.floor(midi / 12) - 1;
}

function isBlack(midi) {
  return BLACK_PCS.indexOf(((midi % 12) + 12) % 12) >= 0;
}

function noteName(midi) {
  return NOTE_NAMES[((midi % 12) + 12) % 12];
}

function flatName(midi) {
  return NOTE_NAMES_FLAT[((midi % 12) + 12) % 12];
}

function noteLabel(midi) {
  return noteName(midi) + octaveOf(midi);
}

function freqOf(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/* Posición de la nota en el pentagrama: cada línea o espacio vale un paso. */
function diatonicIndex(midi) {
  return octaveOf(midi) * 7 + LETTER_PC[((midi % 12) + 12) % 12];
}

/* ------------------------------------------------------------
   DIBUJOS DE APOYO (pentagrama y teclado estático)
   ------------------------------------------------------------ */

function staffSvg(midi, opts) {
  const options = opts || {};
  const d = diatonicIndex(midi);
  const y = 82 - (d - 30) * 5;
  const accidental = isBlack(midi) ? '♯' : '';
  const label = noteLabel(midi);

  const lines = [42, 52, 62, 72, 82].map(function (ly) {
    return '<line class="staff-line" x1="48" y1="' + ly + '" x2="292" y2="' + ly + '"/>';
  }).join('');

  let ledgers = '';
  if (y > 82) {
    for (let ly = 92; ly <= y + 1; ly += 10) {
      ledgers += '<line class="staff-ledger" x1="176" y1="' + ly + '" x2="212" y2="' + ly + '"/>';
    }
  } else if (y < 42) {
    for (let ly = 32; ly >= y - 1; ly -= 10) {
      ledgers += '<line class="staff-ledger" x1="176" y1="' + ly + '" x2="212" y2="' + ly + '"/>';
    }
  }

  const up = y >= 62;
  const stemX = up ? 201 : 187;
  const stemY = up ? y - 31 : y + 31;

  return '<svg class="staff-svg" viewBox="0 0 310 132" role="img" aria-label="Nota ' + label + ' en clave de Sol">' +
    lines +
    '<text class="staff-clef" x="52" y="86">𝄞</text>' +
    ledgers +
    (accidental ? '<text class="staff-accidental" x="166" y="' + (y + 5) + '">' + accidental + '</text>' : '') +
    '<line class="staff-stem" x1="' + stemX + '" y1="' + y + '" x2="' + stemX + '" y2="' + stemY + '"/>' +
    '<ellipse class="staff-note" cx="194" cy="' + y + '" rx="7.2" ry="5.4" transform="rotate(-18 194 ' + y + ')"/>' +
    (options.label === false ? '' : '<text class="staff-label" x="194" y="124">' + label + '</text>') +
  '</svg>';
}

function grandStaffSvg() {
  const treble = [24, 34, 44, 54, 64].map(function (y) {
    return '<line class="staff-line" x1="54" y1="' + y + '" x2="330" y2="' + y + '"/>';
  }).join('');
  const bass = [118, 128, 138, 148, 158].map(function (y) {
    return '<line class="staff-line" x1="54" y1="' + y + '" x2="330" y2="' + y + '"/>';
  }).join('');
  return '<svg class="staff-svg grand" viewBox="0 0 350 190" role="img" aria-label="Pentagrama doble con Do central">' +
    '<path class="staff-brace" d="M44 20v148"/>' +
    treble + bass +
    '<text class="staff-clef" x="58" y="68" style="font-size:48px">𝄞</text>' +
    '<text class="staff-clef bass-clef" x="58" y="156" style="font-size:40px">𝄢</text>' +
    '<line class="staff-ledger" x1="198" y1="88" x2="232" y2="88"/>' +
    '<line class="staff-ledger" x1="198" y1="94" x2="232" y2="94"/>' +
    '<ellipse class="staff-note accent" cx="215" cy="91" rx="7.2" ry="5.4" transform="rotate(-18 215 91)"/>' +
    '<line class="staff-stem" x1="222" y1="91" x2="222" y2="61"/>' +
    '<text class="staff-side" x="244" y="96">Do central (Do4)</text>' +
    '<text class="staff-side" x="244" y="50">Clave de Sol</text>' +
    '<text class="staff-side" x="244" y="140">Clave de Fa</text>' +
  '</svg>';
}

/* Teclado estático: sirve para diagramas de escalas y acordes. */
function keysSvg(start, end, opts) {
  const options = opts || {};
  const marks = options.highlight || [];
  const fingers = options.fingers || {};
  const w = 30;
  const h = 104;
  const bw = 18;
  const bh = 64;
  const whites = [];
  const blacks = [];

  for (let m = start; m <= end; m++) {
    if (isBlack(m)) blacks.push(m); else whites.push(m);
  }

  const width = whites.length * w;
  const xOf = {};
  let body = '';

  whites.forEach(function (m, i) {
    const x = i * w;
    xOf[m] = x;
    const on = marks.indexOf(m) >= 0;
    body += '<rect class="mk-white' + (on ? ' hl' : '') + '" x="' + (x + 1) + '" y="2" width="' + (w - 2) + '" height="' + h + '" rx="4"/>';
    body += '<text class="mk-label' + (on ? ' on' : '') + '" x="' + (x + w / 2) + '" y="' + (h - 9) + '">' + noteName(m) + '</text>';
    if (m % 12 === 0) {
      body += '<text class="mk-oct" x="' + (x + w / 2) + '" y="' + (h - 25) + '">' + octaveOf(m) + '</text>';
    }
    const f = fingers[m] != null ? fingers[m] : (fingers[noteLabel(m)] != null ? fingers[noteLabel(m)] : null);
    if (f != null) {
      body += '<circle class="mk-finger-bg" cx="' + (x + w / 2) + '" cy="22" r="9"/>';
      body += '<text class="mk-finger" x="' + (x + w / 2) + '" y="26">' + f + '</text>';
    }
  });

  blacks.forEach(function (m) {
    const x = xOf[m - 1] + w - bw / 2;
    const on = marks.indexOf(m) >= 0;
    body += '<rect class="mk-black' + (on ? ' hl' : '') + '" x="' + x + '" y="2" width="' + bw + '" height="' + bh + '" rx="3"/>';
  });

  return '<svg class="keys-svg" viewBox="0 0 ' + width + ' 116" role="img" aria-label="Teclado de piano">' + body + '</svg>';
}

/* ------------------------------------------------------------
   TEORÍA
   ------------------------------------------------------------ */

const CHAPTERS = [
  {
    id: 'teclado',
    icon: 'piano',
    kicker: 'Capítulo 1 · Fundamentos',
    title: 'El teclado y las notas',
    summary: 'Doce sonidos, siete nombres y un mapa que se repite en cada octava.',
    minutes: 4,
    practice: 'toca todos los Do que encuentres: están a la izquierda de cada grupo de dos teclas negras.',
    sections: [
      {
        h: 'Doce semitonos, siete nombres',
        html: '<p>El piano repite un mismo ciclo de <strong>doce semitonos</strong>. Siete de ellos tienen nombre propio (Do, Re, Mi, Fa, Sol, La, Si) y se tocan en las teclas blancas. Los otros cinco son las teclas negras: los sostenidos y bemoles.</p>' +
          '<p>Un <strong>sostenido</strong> (♯) sube un semitono y un <strong>bemol</strong> (♭) lo baja. Do♯ y Re♭ son, en el piano, la misma tecla. Por eso se llaman <em>enarmónicos</em>.</p>' +
          '<div class="keys-box">' + keysSvg(60, 72, { highlight: [60] }) + '</div>' +
          '<p class="caption">Do4 señalado: la octava empieza de nuevo a la derecha.</p>'
      },
      {
        h: 'El mapa de las teclas negras',
        html: '<p>Las teclas negras se agrupan de dos y de tres, y ese patrón es la brújula del teclado:</p>' +
          '<ul><li><strong>Do</strong> está justo a la izquierda del grupo de <strong>dos</strong> teclas negras.</li>' +
          '<li><strong>Fa</strong> está a la izquierda del grupo de <strong>tres</strong>.</li>' +
          '<li>Entre ambas parejas quedan Re, Mi, Sol, La y Si.</li></ul>' +
          '<div class="keys-box">' + keysSvg(60, 72, { highlight: [60, 65], fingers: { 60: 'Do', 65: 'Fa' } }) + '</div>' +
          '<p class="caption">Con dos referencias —Do y Fa— puedes nombrar el teclado completo.</p>'
      },
      {
        h: 'Octavas y registro',
        html: '<p>Cuando el ciclo vuelve a Do, empieza una nueva <strong>octava</strong>. Para nombrarlas se usa un número: Do4 es el Do central, el que está cerca del centro del piano; Do5 suena una octava más agudo.</p>' +
          '<p>El piano estándar tiene 88 teclas, de La0 a Do8. El <strong>Do central</strong> se escribe en una línea adicional entre los dos pentagramas y es la referencia para ubicarse.</p>' +
          '<div class="fact-row"><div class="fact"><strong>440 Hz</strong><span>La4, afinación estándar</span></div><div class="fact"><strong>12</strong><span>semitones por octava</span></div><div class="fact"><strong>88</strong><span>teclas del piano moderno</span></div></div>'
      },
      {
        h: 'Tono y semitono',
        html: '<p>La distancia más pequeña es el <strong>semitono</strong>: dos teclas vecinas, sin importar el color. Un <strong>tono</strong> son dos semitonos.</p>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>Distancia</th><th>Teclas</th><th>Ejemplo</th></tr></thead><tbody>' +
          '<tr><td>Semitono</td><td>Vecinas</td><td>Mi–Fa, Si–Do, Do–Do♯</td></tr>' +
          '<tr><td>Tono</td><td>Una tecla entre medio</td><td>Do–Re, Re–Mi, Fa–Sol</td></tr>' +
          '<tr><td>Octava</td><td>12 semitonos</td><td>Do4–Do5</td></tr>' +
          '</tbody></table></div>' +
          '<p>Fíjate en un detalle: entre <strong>Mi y Fa</strong> y entre <strong>Si y Do</strong> no hay tecla negra. Son semitonos naturales del teclado, y por eso la escala mayor empieza con esa forma.</p>' +
          '<div class="tip"><strong>Practica hoy:</strong> recorre el teclado de Do a Do contando los semitonos en voz alta. Después toca Do–Re–Mi–Fa–Sol–La–Si–Do sin mirar los nombres.</div>'
      }
    ]
  },
  {
    id: 'pentagrama',
    icon: 'staff',
    kicker: 'Capítulo 2 · Lectura',
    title: 'El pentagrama y las claves',
    summary: 'Cómo se convierte una línea escrita en una tecla concreta.',
    minutes: 5,
    practice: 'lee cinco notas seguidas en clave de Sol y búscalas en el teclado sin nombrarlas en voz alta.',
    sections: [
      {
        h: 'Cinco líneas, cuatro espacios',
        html: '<p>La música se escribe en un <strong>pentagrama</strong> de cinco líneas y cuatro espacios. Cada línea y cada espacio representan una nota distinta; cuanto más arriba, más agudo suena.</p>' +
          '<div class="staff-box">' + staffSvg(64) + '</div>' +
          '<p class="caption">Mi4 en la primera línea de la clave de Sol. El símbolo inicial es la clave.</p>' +
          '<p>Las <strong>claves</strong> fijan qué nota corresponde a cada línea. La de Sol (𝄞) se usa para la mano derecha y los registros agudos; la de Fa (𝄢), para la izquierda y los graves.</p>'
      },
      {
        h: 'Clave de Sol y clave de Fa',
        html: '<div class="staff-box">' + grandStaffSvg() + '</div>' +
          '<p class="caption">Do central: una línea adicional entre ambos pentagramas.</p>' +
          '<p>En <strong>clave de Sol</strong>, las líneas de abajo arriba son Mi, Sol, Si, Re, Fa; los espacios, Fa, La, Do, Mi. En <strong>clave de Fa</strong>, las líneas son Sol, Si, Re, Fa, La y los espacios La, Do, Mi, Sol.</p>' +
          '<p>Una regla útil: el Do central queda justo debajo del pentagrama de Sol y justo encima del de Fa. Es la nota que une las dos manos.</p>'
      },
      {
        h: 'Líneas adicionales',
        html: '<p>Cuando una nota queda fuera del pentagrama se dibujan <strong>líneas adicionales</strong>. El Do4 usa una debajo del pentagrama de Sol; el La5, una encima.</p>' +
          '<div class="staff-pair"><div class="staff-box">' + staffSvg(60) + '</div><div class="staff-box">' + staffSvg(81) + '</div></div>' +
          '<p class="caption">Do4 y La5: los extremos más usados al empezar.</p>' +
          '<p>No memorices todas las notas de golpe. Aprende primero <strong>Do, Mi, Sol y Si</strong> (las líneas) y después los espacios. Con esas anclas, las notas intermedias se leen por distancia.</p>'
      },
      {
        h: 'Leer por intervalos',
        html: '<p>Los pianistas expertos no leen nota por nota: reconocen <strong>dibujos</strong>. Una nota en el espacio siguiente está a un grado de distancia; una nota en la línea siguiente, a dos.</p>' +
          '<ul><li>Nota en línea → nota en el espacio inmediatamente superior: segunda.</li><li>Línea → línea siguiente: tercera.</li><li>Espacio → espacio siguiente: tercera.</li><li>Línea → línea con una línea entre medio: quinta.</li></ul>' +
          '<div class="tip"><strong>Ejercicio de mirada:</strong> elige un compás sencillo y sigue la melodía con el dedo sin tocar. Antes de sonar, ya deberías saber si sube, baja o salta.</div>'
      }
    ]
  },
  {
    id: 'ritmo',
    icon: 'clock',
    kicker: 'Capítulo 3 · Ritmo',
    title: 'Pulso, compás y figuras',
    summary: 'El esqueleto temporal de la música: pulso, compás, figuras y silencios.',
    minutes: 5,
    practice: 'marca el pulso con el pie y cuenta «1 y 2 y» mientras tocas una nota por tiempo.',
    sections: [
      {
        h: 'El pulso',
        html: '<p>La música avanza sobre un <strong>pulso</strong> regular, como los pasos al caminar. Ese pulso se agrupa en <strong>compases</strong>, y el compás se repite una y otra vez.</p>' +
          '<p>La indicación <strong>4/4</strong> significa: cuatro pulsos por compás y la negra vale un pulso. Se cuenta «1, 2, 3, 4». El <strong>3/4</strong> agrupa tres pulsos, como un vals.</p>' +
          '<div class="fact-row"><div class="fact"><strong>4/4</strong><span>cuatro negras</span></div><div class="fact"><strong>3/4</strong><span>tres negras</span></div><div class="fact"><strong>2/4</strong><span>dos negras</span></div></div>'
      },
      {
        h: 'Figuras y silencios',
        html: '<div class="table-wrap"><table class="table"><thead><tr><th>Figura</th><th>Duración</th><th>Silencio</th></tr></thead><tbody>' +
          '<tr><td>Redonda</td><td>4 pulsos</td><td>Silencio de redonda</td></tr>' +
          '<tr><td>Blanca</td><td>2 pulsos</td><td>Silencio de blanca</td></tr>' +
          '<tr><td>Negra</td><td>1 pulso</td><td>Silencio de negra</td></tr>' +
          '<tr><td>Corchea</td><td>½ pulso</td><td>Silencio de corchea</td></tr>' +
          '<tr><td>Semicorchea</td><td>¼ de pulso</td><td>Silencio de semicorchea</td></tr>' +
          '</tbody></table></div>' +
          '<p>Un <strong>puntillo</strong> añade la mitad del valor: una blanca con puntillo dura tres pulsos. Una <strong>ligadura</strong> une dos notas del mismo sonido y suma sus duraciones.</p>'
      },
      {
        h: 'Contar subdivisiones',
        html: '<p>Para las corcheas se cuenta «<strong>1 y 2 y 3 y 4 y</strong>». Las sílabas «y» caen justo entre los pulsos. Al estudiar, cuenta en voz alta o con el metrónomo; el cuerpo aprende antes que la vista.</p>' +
          '<p>Empieza con el metrónomo en <strong>60 BPM</strong> (un pulso por segundo). Si te pierdes, baja a 50. La velocidad llega sola cuando el pulso ya es estable.</p>' +
          '<button class="btn btn-soft btn-sm" data-action="nav-tab" data-view="practica" data-tab="herramientas">Abrir el metrónomo</button>'
      }
    ]
  },
  {
    id: 'intervalos',
    icon: 'scale',
    kicker: 'Capítulo 4 · Distancias',
    title: 'Intervalos: la medida del salto',
    summary: 'De una nota a otra: grados, semitonos y por qué suenan como suenan.',
    minutes: 5,
    practice: 'toca Do y cada una de las notas blancas hacia arriba; nombra el intervalo antes de pulsar.',
    sections: [
      {
        h: 'Grados y semitonos',
        html: '<p>Un <strong>intervalo</strong> es la distancia entre dos notas. Se cuenta en <strong>grados</strong> (posiciones de la escala) y se mide en <strong>semitonos</strong> (teclas).</p>' +
          '<p>De Do a Mi hay una <strong>tercera</strong> (tres grados: Do, Re, Mi) y cuatro semitonos. De Do a Sol hay una <strong>quinta</strong> y siete semitonos.</p>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>Intervalo desde Do</th><th>Nota</th><th>Semitonos</th><th>Carácter</th></tr></thead><tbody>' +
          '<tr><td>Segunda mayor</td><td>Re</td><td>2</td><td>Paso</td></tr>' +
          '<tr><td>Tercera mayor</td><td>Mi</td><td>4</td><td>Sonido luminoso</td></tr>' +
          '<tr><td>Cuarta justa</td><td>Fa</td><td>5</td><td>Estable</td></tr>' +
          '<tr><td>Quinta justa</td><td>Sol</td><td>7</td><td>Muy estable</td></tr>' +
          '<tr><td>Sexta mayor</td><td>La</td><td>9</td><td>Abierta</td></tr>' +
          '<tr><td>Séptima mayor</td><td>Si</td><td>11</td><td>Tensión</td></tr>' +
          '<tr><td>Octava</td><td>Do</td><td>12</td><td>Misma nota</td></tr>' +
          '</tbody></table></div>'
      },
      {
        h: 'Mayores, menores y justos',
        html: '<p>Las segundas, terceras, sextas y séptimas pueden ser <strong>mayores</strong> o <strong>menores</strong>. La versión menor tiene un semitono menos. Por eso Do–Mi (4 semitonos) es una tercera mayor y Do–Mi♭ (3) es una tercera menor.</p>' +
          '<p>Las cuartas, quintas y octavas se llaman <strong>justas</strong> porque su sonido es especialmente estable. Si les cambias un semitono, se vuelven aumentadas o disminuidas.</p>' +
          '<div class="keys-box">' + keysSvg(60, 72, { highlight: [60, 64], fingers: { 60: '1', 64: '3' } }) + '</div>' +
          '<p class="caption">Do–Mi: tercera mayor, la base del acorde mayor.</p>'
      },
      {
        h: 'Escuchar la distancia',
        html: '<p>Los intervalos tienen personalidad. Una quinta justa suena «hueca» y sólida; una tercera mayor, cálida; una segunda menor, áspera. Educar el oído es aprender a nombrar esa sensación.</p>' +
          '<p>Prueba a tocar dos notas a la vez y luego por separado. La misma distancia suena distinta según el registro: grave, más densa; agudo, más brillante.</p>' +
          '<div class="tip"><strong>Práctica:</strong> toca Do–Sol–Do y escucha cómo la quinta «abraza» la octava. Después prueba Do–Fa–Do. Son los dos pilares de la armonía tonal.</div>'
      }
    ]
  },
  {
    id: 'escala-mayor',
    icon: 'scale',
    kicker: 'Capítulo 5 · Escalas',
    title: 'La escala mayor',
    summary: 'Siete notas, un patrón de tonos y semitonos, y la puerta a todas las tonalidades.',
    minutes: 6,
    practice: 'toca Do mayor una octava con digitación 1 2 3 1 2 3 4 5 y vuelve sin mirar.',
    sections: [
      {
        h: 'El patrón que lo explica todo',
        html: '<p>La escala mayor sigue siempre la misma receta de distancias: <strong>tono, tono, semitono, tono, tono, tono, semitono</strong> (T T S T T T S).</p>' +
          '<div class="pattern-row"><span class="pattern-step">T</span><span class="pattern-step">T</span><span class="pattern-step small">S</span><span class="pattern-step">T</span><span class="pattern-step">T</span><span class="pattern-step">T</span><span class="pattern-step small">S</span></div>' +
          '<p>En Do mayor no hace falta ninguna tecla negra: el piano ya tiene los semitonos entre Mi–Fa y Si–Do. En otras tonalidades hay que añadir sostenidos o bemoles para conservar el patrón.</p>' +
          '<div class="keys-box">' + keysSvg(60, 72, { highlight: [60, 62, 64, 65, 67, 69, 71, 72], fingers: { 60: '1', 62: '2', 64: '3', 65: '1', 67: '2', 69: '3', 71: '4', 72: '5' } }) + '</div>' +
          '<p class="caption">Do mayor con digitación de mano derecha.</p>'
      },
      {
        h: 'Las tonalidades vecinas',
        html: '<p>Sol mayor tiene un Fa♯; Re mayor tiene Fa♯ y Do♯; Fa mayor tiene Si♭. Cada tonalidad añade alteraciones en un orden fijo, que verás en el capítulo 8.</p>' +
          '<div class="scale-list">' +
          '<div class="scale-item"><strong>Do mayor</strong><span>sin alteraciones</span></div>' +
          '<div class="scale-item"><strong>Sol mayor</strong><span>Fa♯</span></div>' +
          '<div class="scale-item"><strong>Re mayor</strong><span>Fa♯, Do♯</span></div>' +
          '<div class="scale-item"><strong>Fa mayor</strong><span>Si♭</span></div>' +
          '</div>' +
          '<button class="btn btn-soft btn-sm" data-action="play-scale" data-id="C">' + 'Escuchar Do mayor' + '</button> ' +
          '<button class="btn btn-soft btn-sm" data-action="play-scale" data-id="G">Escuchar Sol mayor</button>'
      },
      {
        h: 'Los grados de la escala',
        html: '<p>Cada nota de la escala tiene un nombre según su posición: <strong>tónica</strong> (1), <strong>supertónica</strong> (2), <strong>mediante</strong> (3), <strong>subdominante</strong> (4), <strong>dominante</strong> (5), <strong>submediante</strong> (6) y <strong>sensible</strong> (7).</p>' +
          '<p>La tónica es el «hogar»; la dominante crea tensión y pide volver. Casi toda la música tonal se mueve entre esos dos polos.</p>' +
          '<div class="tip"><strong>Oído:</strong> toca Do–Sol–Do y siente el regreso. Ese pequeño viaje es la base de una cadencia.</div>'
      },
      {
        h: 'Digitación: el pulgar pasa',
        html: '<p>Para tocar una octava completa, la mano derecha usa <strong>1 2 3 1 2 3 4 5</strong>. El pulgar (1) pasa por debajo del tercer dedo después de Mi, y al bajar ocurre lo contrario: el tercer dedo pasa sobre el pulgar.</p>' +
          '<p>El movimiento no es un salto: la muñeca se mantiene flexible y el pulgar llega sin tensionar la mano. Practícalo lento, sin apretar.</p>' +
          '<button class="btn btn-primary btn-sm" data-action="open-exercise" data-id="escala-do">Practicar la escala</button>'
      }
    ]
  },
  {
    id: 'escala-menor',
    icon: 'notes',
    kicker: 'Capítulo 6 · Color',
    title: 'Escalas menores y modos',
    summary: 'El lado oscuro de la tonalidad: tres formas menores y los modos griegos.',
    minutes: 6,
    practice: 'compara Do mayor con La menor: mismas teclas, distinto centro de gravedad.',
    sections: [
      {
        h: 'La menor natural',
        html: '<p>La escala menor natural sigue el patrón <strong>T S T T S T T</strong>. Su sonido es más melancólico porque la tercera está a tres semitonos de la tónica, no a cuatro.</p>' +
          '<p><strong>La menor</strong> es la relativa de Do mayor: usa exactamente las mismas teclas, pero su tónica es La. La música «gravita» alrededor de La, no de Do.</p>' +
          '<div class="keys-box">' + keysSvg(57, 69, { highlight: [57, 59, 60, 62, 64, 65, 67, 69], fingers: { 57: '1', 59: '2', 60: '3', 62: '1', 64: '2', 65: '3', 67: '4', 69: '5' } }) + '</div>' +
          '<p class="caption">La menor natural: las teclas blancas desde La.</p>' +
          '<button class="btn btn-soft btn-sm" data-action="play-scale" data-id="Am">Escuchar La menor</button>'
      },
      {
        h: 'Armónica y melódica',
        html: '<p>La <strong>menor armónica</strong> sube el séptimo grado un semitono (Sol♯ en La menor). Ese cambio crea una tensión fuerte que empuja hacia la tónica, típica de la música clásica y del flamenco.</p>' +
          '<p>La <strong>menor melódica</strong> sube el sexto y el séptimo al ascender, y los vuelve a bajar al descender. Se usa para suavizar el salto de la armónica.</p>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>Forma</th><th>Notas en La</th><th>Uso</th></tr></thead><tbody>' +
          '<tr><td>Natural</td><td>La Si Do Re Mi Fa Sol</td><td>Popular, modal, baladas</td></tr>' +
          '<tr><td>Armónica</td><td>La Si Do Re Mi Fa Sol♯</td><td>Tensión dramática</td></tr>' +
          '<tr><td>Melódica</td><td>La Si Do Re Mi Fa♯ Sol♯</td><td>Clásica, jazzy</td></tr>' +
          '</tbody></table></div>'
      },
      {
        h: 'Los modos, en una línea',
        html: '<p>Si tocas las teclas blancas empezando en cada nota, obtienes siete <strong>modos</strong>: jónico (Do), dórico (Re), frigio (Mi), lidio (Fa), mixolidio (Sol), eólico (La) y locrio (Si).</p>' +
          '<p>No son escalas «raras»: son colores. El dórico suena jazzístico y folk; el lidio, flotante; el frigio, español. Todos comparten las mismas notas y cambian el centro.</p>' +
          '<div class="tip"><strong>Prueba de oído:</strong> toca las teclas blancas de Re a Re y termina en Re. Acabas de tocar dórico. Cambia la nota final y cambia el color.</div>'
      }
    ]
  },
  {
    id: 'acordes',
    icon: 'chord',
    kicker: 'Capítulo 7 · Armonía',
    title: 'Acordes y armonía',
    summary: 'Tres notas que sostienen una canción: tríadas, inversiones y progresiones.',
    minutes: 6,
    practice: 'toca Do–Mi–Sol, luego Fa–La–Do y Sol–Si–Re. Es la progresión I–IV–V.',
    sections: [
      {
        h: 'La tríada',
        html: '<p>Un <strong>acorde</strong> es un grupo de notas que suenan juntas. La base es la <strong>tríada</strong>: tónica, tercera y quinta. Su carácter depende de la tercera.</p>' +
          '<ul><li><strong>Mayor:</strong> 4 + 3 semitonos (Do–Mi–Sol). Luminoso.</li>' +
          '<li><strong>Menor:</strong> 3 + 4 semitonos (La–Do–Mi). Íntimo.</li>' +
          '<li><strong>Disminuido:</strong> 3 + 3 semitonos (Si–Re–Fa). Inestable.</li>' +
          '<li><strong>Aumentado:</strong> 4 + 4 semitonos (Do–Mi–Sol♯). Extraño, cinematográfico.</li></ul>' +
          '<div class="chord-row">' +
          '<div class="chord-card"><span class="chord-name">Do mayor</span>' + keysSvg(60, 72, { highlight: [60, 64, 67] }) + '<button class="btn btn-soft btn-sm" data-action="play-chord" data-id="C">Escuchar</button></div>' +
          '<div class="chord-card"><span class="chord-name">La menor</span>' + keysSvg(57, 69, { highlight: [57, 60, 64] }) + '<button class="btn btn-soft btn-sm" data-action="play-chord" data-id="Am">Escuchar</button></div>' +
          '</div>'
      },
      {
        h: 'Los acordes de una tonalidad',
        html: '<p>En Do mayor, las tríadas que se forman con las teclas blancas son siete. Las tres más importantes son la <strong>tónica</strong> (Do), la <strong>subdominante</strong> (Fa) y la <strong>dominante</strong> (Sol).</p>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>Grado</th><th>Acorde</th><th>Calidad</th></tr></thead><tbody>' +
          '<tr><td>I</td><td>Do</td><td>Mayor</td></tr>' +
          '<tr><td>ii</td><td>Re menor</td><td>Menor</td></tr>' +
          '<tr><td>iii</td><td>Mi menor</td><td>Menor</td></tr>' +
          '<tr><td>IV</td><td>Fa</td><td>Mayor</td></tr>' +
          '<tr><td>V</td><td>Sol</td><td>Mayor</td></tr>' +
          '<tr><td>vi</td><td>La menor</td><td>Menor</td></tr>' +
          '<tr><td>vii°</td><td>Si disminuido</td><td>Disminuido</td></tr>' +
          '</tbody></table></div>' +
          '<p>Una <strong>progresión</strong> es una secuencia de acordes. I–V–vi–IV es una de las más usadas en la música popular; I–IV–V–I es la cadencia clásica.</p>'
      },
      {
        h: 'Inversiones',
        html: '<p>Un acorde puede sonar con distintas notas en el bajo. Do–Mi–Sol es la <strong>posición fundamental</strong>; Mi–Sol–Do es la <strong>primera inversión</strong>; Sol–Do–Mi es la <strong>segunda</strong>.</p>' +
          '<p>Las inversiones permiten cambiar de acorde moviendo los dedos lo mínimo. Es la diferencia entre saltar por el teclado y conducir las voces con suavidad.</p>' +
          '<div class="tip"><strong>Práctica:</strong> toca Do–Mi–Sol, luego Mi–Sol–Do y después Sol–Do–Mi. Escucha cómo cambia el color sin cambiar las notas.</div>'
      },
      {
        h: 'Séptimas y color',
        html: '<p>Añadir una séptima vuelve el acorde más rico y menos estable. Do7 (Do–Mi–Sol–Si♭) pide resolver a Fa; Sol7 (Sol–Si–Re–Fa) pide volver a Do. Esa tensión es el motor de la armonía.</p>' +
          '<p>No hace falta empezar por aquí. Primero domina las tríadas y las progresiones de tres acordes; las séptimas llegarán solas cuando el oído las pida.</p>'
      }
    ]
  },
  {
    id: 'tonalidad',
    icon: 'target',
    kicker: 'Capítulo 8 · Tonalidad',
    title: 'Tonalidad y armaduras',
    summary: 'El círculo de quintas, el orden de las alteraciones y cómo saber en qué tono estás.',
    minutes: 5,
    practice: 'toca la escala de Sol y busca todos los Fa♯ del teclado.',
    sections: [
      {
        h: 'La armadura',
        html: '<p>Al inicio del pentagrama, después de la clave, aparecen los <strong>sostenidos o bemoles</strong> de la tonalidad. Eso es la <strong>armadura</strong>. Si hay un Fa♯, probablemente estás en Sol mayor o en Mi menor.</p>' +
          '<p>El orden de los sostenidos es fijo: <strong>Fa, Do, Sol, Re, La, Mi, Si</strong>. El de los bemoles es el inverso: <strong>Si, Mi, La, Re, Sol, Do, Fa</strong>.</p>' +
          '<div class="order-row"><span>♯</span><strong>Fa · Do · Sol · Re · La · Mi · Si</strong></div>' +
          '<div class="order-row"><span>♭</span><strong>Si · Mi · La · Re · Sol · Do · Fa</strong></div>'
      },
      {
        h: 'El círculo de quintas',
        html: '<p>Si subes una quinta justa desde Do llegas a Sol, de Sol a Re, de Re a La… y así hasta completar la vuelta. Cada paso añade un sostenido. Si bajas quintas, añades bemoles.</p>' +
          '<div class="circle-list">' +
          '<span class="circle-item">Do</span><span class="circle-item">Sol ♯</span><span class="circle-item">Re ♯♯</span><span class="circle-item">La ♯♯♯</span>' +
          '<span class="circle-item">Mi ♯♯♯♯</span><span class="circle-item">Si ♯♯♯♯♯</span><span class="circle-item">Fa♯ ♯♯♯♯♯♯</span>' +
          '<span class="circle-item flat">Fa ♭</span><span class="circle-item flat">Si♭ ♭♭</span><span class="circle-item flat">Mi♭ ♭♭♭</span>' +
          '</div>' +
          '<p class="caption">Cada tonalidad y su número de alteraciones. Las de la izquierda suman sostenidos; las de la derecha, bemoles.</p>'
      },
      {
        h: 'Mayor o menor',
        html: '<p>Cada tonalidad mayor tiene una <strong>relativa menor</strong> que comparte su armadura. Se encuentra bajando una tercera menor (tres semitonos) desde la tónica: Do mayor → La menor; Sol mayor → Mi menor; Fa mayor → Re menor.</p>' +
          '<p>Para distinguirlas, mira la última nota o el acorde final. Si la pieza termina en La y usa las teclas de Do mayor, está en La menor.</p>' +
          '<div class="fact-row"><div class="fact"><strong>Do / La</strong><span>misma armadura</span></div><div class="fact"><strong>Sol / Mi</strong><span>un sostenido</span></div><div class="fact"><strong>Fa / Re</strong><span>un bemol</span></div></div>'
      }
    ]
  },
  {
    id: 'expresion',
    icon: 'speaker',
    kicker: 'Capítulo 9 · Expresión',
    title: 'Ritmo, articulación y dinámica',
    summary: 'Las notas correctas no bastan: el fraseo, el toque y el pedal hacen la música.',
    minutes: 5,
    practice: 'toca la misma frase fuerte, piano, legato y staccato. Escucha qué cambia.',
    sections: [
      {
        h: 'Dinámica',
        html: '<p>La <strong>dinámica</strong> es la intensidad del sonido. Se indica con letras italianas y se trabaja con el peso del brazo, no con la tensión de los dedos.</p>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>Marca</th><th>Significado</th></tr></thead><tbody>' +
          '<tr><td><em>pp</em></td><td>Pianissimo: muy suave</td></tr>' +
          '<tr><td><em>p</em></td><td>Piano: suave</td></tr>' +
          '<tr><td><em>mf</em></td><td>Mezzo forte: medio fuerte</td></tr>' +
          '<tr><td><em>f</em></td><td>Forte: fuerte</td></tr>' +
          '<tr><td><em>ff</em></td><td>Fortissimo: muy fuerte</td></tr>' +
          '<tr><td><em>&lt;</em> / <em>&gt;</em></td><td>Crescendo / diminuendo</td></tr>' +
          '</tbody></table></div>'
      },
      {
        h: 'Legato y staccato',
        html: '<p><strong>Legato</strong> significa unido: una nota empieza antes de que la anterior termine. <strong>Staccato</strong> es lo contrario: notas cortas y separadas, marcadas con un punto.</p>' +
          '<p>En el piano el legato no se hace con el pedal, sino con los dedos: se suelta la tecla anterior justo cuando se pulsa la siguiente. El pedal solo añade resonancia.</p>' +
          '<div class="tip"><strong>Ejercicio:</strong> toca cinco notas seguidas muy lento. Primero legato perfecto, sin huecos. Después staccato, con el mismo pulso.</div>'
      },
      {
        h: 'El pedal',
        html: '<p>El pedal de la derecha (<strong>resonancia</strong>) levanta los apagadores y deja vibrar todas las cuerdas. Se cambia al inicio de cada acorde: se levanta y se vuelve a pisar justo después de tocar la nueva armonía.</p>' +
          '<p>El pedal del medio varía según el piano; el de la izquierda (<strong>una corda</strong>) suaviza el sonido. Al empezar, usa solo el de resonancia y con moderación.</p>' +
          '<div class="warn"><strong>Error frecuente:</strong> pisar el pedal y no cambiarlo nunca. El sonido se acumula y la armonía se vuelve barro. Cambia el pedal con cada acorde.</div>'
      }
    ]
  },
  {
    id: 'practicar',
    icon: 'target',
    kicker: 'Capítulo 10 · Método',
    title: 'Leer y practicar con método',
    summary: 'Cómo estudiar en 15 minutos, corregir errores y avanzar sin tensión.',
    minutes: 6,
    practice: 'elige dos compases difíciles y practícalos lentos cinco veces seguidas sin fallar.',
    sections: [
      {
        h: 'Antes de tocar',
        html: '<p>Leer bien empieza antes del primer sonido. Haz este repaso de diez segundos:</p>' +
          '<ol><li>Mira la <strong>armadura</strong>: ¿qué sostenidos o bemoles hay?</li>' +
          '<li>Mira el <strong>compás</strong>: ¿cuántos pulsos y qué figura vale uno?</li>' +
          '<li>Busca la <strong>primera nota</strong> y la posición de la mano.</li>' +
          '<li>Recorre el fragmento con la vista y detecta los <strong>saltos</strong>.</li>' +
          '<li>Cuenta un compás en voz alta antes de empezar.</li></ol>'
      },
      {
        h: 'Estudiar por fragmentos',
        html: '<p>Repetir la pieza completa una y otra vez es la forma más lenta de aprender. Divide en <strong>fragmentos de dos a cuatro compases</strong> y trabaja uno por vez.</p>' +
          '<ul><li>Manos separadas primero; juntas después.</li><li>Más lento de lo que crees necesario.</li><li>Sin pedal al principio, para oír lo que hacen los dedos.</li><li>Cinco repeticiones correctas seguidas antes de subir el tempo.</li></ul>' +
          '<p>Si fallas, el fragmento es demasiado largo o demasiado rápido. Redúcelo.</p>'
      },
      {
        h: 'La rutina de 15 minutos',
        html: '<p>Un plan simple y sostenible:</p>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>Minutos</th><th>Qué hacer</th></tr></thead><tbody>' +
          '<tr><td>2</td><td>Calentamiento y postura: notas largas, hombros sueltos.</td></tr>' +
          '<tr><td>5</td><td>Técnica: escala, arpegio o ejercicio del día.</td></tr>' +
          '<tr><td>4</td><td>Lectura o fragmento nuevo, muy lento.</td></tr>' +
          '<tr><td>3</td><td>Música: una canción o el fragmento que estás montando.</td></tr>' +
          '<tr><td>1</td><td>Repaso mental: qué mejoró y qué harás mañana.</td></tr>' +
          '</tbody></table></div>' +
          '<button class="btn btn-primary btn-sm" data-action="start-routine">Empezar la rutina guiada</button>'
      },
      {
        h: 'Errores que frenan',
        html: '<ul><li><strong>Tensión:</strong> hombros altos, muñeca rígida, mandíbula apretada. Si duele, para.</li>' +
          '<li><strong>Correr:</strong> subir el tempo antes de que el pasaje sea limpio.</li>' +
          '<li><strong>Mirar solo las manos:</strong> lee la partitura y usa el tacto para ubicarte.</li>' +
          '<li><strong>Practicar sin escuchar:</strong> graba una frase y óyela. Descubrirás cosas que en vivo no notas.</li>' +
          '<li><strong>Días heroicos y semanas vacías:</strong> diez minutos diarios valen más que dos horas un domingo.</li></ul>' +
          '<div class="tip"><strong>Regla de oro:</strong> si suena bien pero duele, está mal. La comodidad es parte de la técnica.</div>'
      }
    ]
  }
];

/* ------------------------------------------------------------
   TÉCNICA
   ------------------------------------------------------------ */

const POSTURE = {
  intro: 'Una postura cómoda permite tocar durante más tiempo y con mejor sonido. No hay una sola postura correcta, pero sí principios claros.',
  checklist: [
    'Siéntate en el borde delantero del banco, con los pies apoyados.',
    'Codos ligeramente por encima del teclado y cerca del cuerpo.',
    'Hombros bajos y sueltos; cuello largo.',
    'Muñeca alineada con el antebrazo, sin caerse ni subir.',
    'Dedos curvados, como si sostuvieras una pelota pequeña.',
    'Respira: no aguantes el aire mientras tocas.'
  ],
  errors: [
    { h: 'Banco demasiado bajo', p: 'Los codos quedan por debajo del teclado y la muñeca se quiebra para alcanzar las teclas.' },
    { h: 'Muñeca rígida', p: 'El brazo deja de acompañar y todo el esfuerzo recae en los dedos. Aparece dolor en el antebrazo.' },
    { h: 'Dedos planos', p: 'Las teclas se tocan con la yema blanda y se pierde control, sobre todo en los pasajes rápidos.' },
    { h: 'Hombros altos', p: 'Se activan músculos del cuello que no participan en el movimiento. Cansancio y tensión en pocos minutos.' }
  ]
};

const POSITIONS = [
  { id: 'C', name: 'Do', start: 60, notes: [60, 62, 64, 65, 67], rh: [1, 2, 3, 4, 5], lh: [5, 4, 3, 2, 1], tip: 'La posición más común para empezar: cinco teclas blancas, un dedo por tecla.' },
  { id: 'G', name: 'Sol', start: 67, notes: [67, 69, 71, 72, 74], rh: [1, 2, 3, 4, 5], lh: [5, 4, 3, 2, 1], tip: 'Igual que Do, pero empezando en Sol. El Fa♯ aparece si sigues la escala de Sol.' },
  { id: 'D', name: 'Re', start: 62, notes: [62, 64, 66, 67, 69], rh: [1, 2, 3, 4, 5], lh: [5, 4, 3, 2, 1], tip: 'El Fa♯ y el Do♯ son las teclas negras de esta posición.' },
  { id: 'A', name: 'La', start: 69, notes: [69, 71, 73, 74, 76], rh: [1, 2, 3, 4, 5], lh: [5, 4, 3, 2, 1], tip: 'Posición con tres teclas negras: Do♯, Fa♯ y Sol♯.' },
  { id: 'F', name: 'Fa', start: 65, notes: [65, 67, 69, 70, 72], rh: [1, 2, 3, 4, 5], lh: [5, 4, 3, 2, 1], tip: 'El Si♭ es la única tecla negra. La mano se adapta sin rigidez.' }
];

const SCALES = [
  { id: 'C', title: 'Do mayor', tonic: 60, type: 'Mayor', keySig: 'Sin alteraciones', notes: [60, 62, 64, 65, 67, 69, 71, 72], rh: [1, 2, 3, 1, 2, 3, 4, 5], lh: [5, 4, 3, 2, 1, 3, 2, 1], tip: 'El pulgar pasa después de Mi y vuelve a pasar al bajar.' },
  { id: 'G', title: 'Sol mayor', tonic: 67, type: 'Mayor', keySig: 'Fa♯', notes: [67, 69, 71, 72, 74, 76, 78, 79], rh: [1, 2, 3, 1, 2, 3, 4, 5], lh: [5, 4, 3, 2, 1, 3, 2, 1], tip: 'Misma digitación que Do; solo cambia la tecla de partida.' },
  { id: 'D', title: 'Re mayor', tonic: 62, type: 'Mayor', keySig: 'Fa♯, Do♯', notes: [62, 64, 66, 67, 69, 71, 73, 74], rh: [1, 2, 3, 1, 2, 3, 4, 5], lh: [5, 4, 3, 2, 1, 3, 2, 1], tip: 'Dos sostenidos. El pulgar pasa entre Fa♯ y Sol.' },
  { id: 'F', title: 'Fa mayor', tonic: 65, type: 'Mayor', keySig: 'Si♭', notes: [65, 67, 69, 70, 72, 74, 76, 77], rh: [1, 2, 3, 4, 1, 2, 3, 4], lh: [5, 4, 3, 2, 1, 3, 2, 1], tip: 'El pulgar pasa después de Si♭, no después de Mi. Digitación distinta a Do.' },
  { id: 'Am', title: 'La menor', tonic: 69, type: 'Menor natural', keySig: 'Sin alteraciones', notes: [69, 71, 72, 74, 76, 77, 79, 81], rh: [1, 2, 3, 1, 2, 3, 4, 5], lh: [5, 4, 3, 2, 1, 3, 2, 1], tip: 'Relativa de Do mayor: mismas teclas, otro centro tonal.' },
  { id: 'Em', title: 'Mi menor', tonic: 64, type: 'Menor natural', keySig: 'Fa♯', notes: [64, 66, 67, 69, 71, 72, 74, 76], rh: [1, 2, 3, 1, 2, 3, 4, 5], lh: [5, 4, 3, 2, 1, 3, 2, 1], tip: 'Relativa de Sol mayor. El Fa♯ aparece en la segunda nota.' }
];

const ARPEGGIOS = [
  { id: 'C', title: 'Do mayor', notes: [60, 64, 67, 72], rh: [1, 2, 3, 5], lh: [5, 4, 2, 1], tip: 'Mano relajada: el pulgar pasa por debajo sin levantar el codo.' },
  { id: 'G', title: 'Sol mayor', notes: [67, 71, 74, 79], rh: [1, 2, 3, 5], lh: [5, 4, 2, 1], tip: 'Mismo dibujo que Do mayor, una quinta más arriba.' },
  { id: 'F', title: 'Fa mayor', notes: [65, 69, 72, 77], rh: [1, 2, 3, 5], lh: [5, 4, 2, 1], tip: 'El Si♭ cambia la forma de la mano; mantenla redonda.' },
  { id: 'Am', title: 'La menor', notes: [69, 72, 76, 81], rh: [1, 2, 3, 5], lh: [5, 4, 2, 1], tip: 'Ideal para escuchar la tercera menor en el centro del acorde.' }
];

const CHORDS = [
  { id: 'C', title: 'Do mayor', symbol: 'Do', notes: [60, 64, 67], formula: '1 · 3 · 5', tip: 'La tríada más estable. Úsala para cerrar una frase.' },
  { id: 'G', title: 'Sol mayor', symbol: 'Sol', notes: [67, 71, 74], formula: '1 · 3 · 5', tip: 'Dominante de Do: crea tensión y pide volver.' },
  { id: 'F', title: 'Fa mayor', symbol: 'Fa', notes: [65, 69, 72], formula: '1 · 3 · 5', tip: 'Subdominante: abre el camino hacia la dominante.' },
  { id: 'Am', title: 'La menor', symbol: 'Lam', notes: [69, 72, 76], formula: '1 · ♭3 · 5', tip: 'Relativa menor de Do. Sonido íntimo.' },
  { id: 'Dm', title: 'Re menor', symbol: 'Rem', notes: [62, 65, 69], formula: '1 · ♭3 · 5', tip: 'El segundo grado de Do mayor.' },
  { id: 'Em', title: 'Mi menor', symbol: 'Mim', notes: [64, 67, 71], formula: '1 · ♭3 · 5', tip: 'Tercer grado. Suave y maleable.' }
];

const TECH_TIPS = [
  { icon: 'finger', h: 'El pulgar pasa, no salta', p: 'En las escalas, el pulgar se desliza por debajo de la mano. Si levantas el codo o giras la muñeca, el paso se vuelve un bache.' },
  { icon: 'target', h: 'Lento es rápido', p: 'Practicar despacio con precisión crea el circuito correcto. Repetir rápido con errores enseña a fallar.' },
  { icon: 'clock', h: 'Pausas activas', p: 'Cada 20 minutos, suelta brazos y hombros. La técnica se construye sin dolor: si algo duele, cambia la postura.' },
  { icon: 'star', h: 'Escucha el final', p: 'No cortes la última nota de una frase. El silencio también es música: deja que el sonido termine antes de levantar la mano.' }
];

/* ------------------------------------------------------------
   EJERCICIOS Y CANCIONES
   ------------------------------------------------------------ */

const EXERCISES = [
  {
    id: 'cinco-do',
    title: 'Cinco dedos en Do',
    subtitle: 'Mano derecha · posición fundamental',
    level: 'Inicial',
    hand: 'Derecha',
    minutes: 3,
    bpm: 60,
    description: 'Sube y baja por las cinco teclas de la posición de Do. Un dedo por tecla, sin mover la mano.',
    tip: 'Toca con la yema, dedos curvados y muñeca quieta. El sonido debe ser parejo: ni una nota más fuerte que otra.',
    notes: [[60, 1], [62, 1], [64, 1], [65, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 2]],
    fingers: [1, 2, 3, 4, 5, 4, 3, 2, 1]
  },
  {
    id: 'terceras',
    title: 'Saltos de tercera',
    subtitle: 'Do–Mi, Re–Fa, Mi–Sol…',
    level: 'Inicial',
    hand: 'Derecha',
    minutes: 3,
    bpm: 56,
    description: 'Alterna notas separadas por una tercera. Trabaja la independencia entre dedos vecinos.',
    tip: 'Mantén la mano quieta y deja que los dedos se muevan solos. No levantes los demás dedos como garfios.',
    notes: [[60, 1], [64, 1], [62, 1], [65, 1], [64, 1], [67, 1], [65, 1], [69, 1], [67, 2]],
    fingers: [1, 3, 2, 4, 3, 5, 4, 5, 3]
  },
  {
    id: 'escala-do',
    title: 'Escala de Do',
    subtitle: 'Una octava, manos separadas',
    level: 'Básico',
    hand: 'Derecha',
    minutes: 4,
    bpm: 60,
    description: 'La escala mayor completa con el paso del pulgar. Sube y baja sin cortar el sonido.',
    tip: 'El pulgar pasa después de Mi (tercer dedo) y el tercer dedo pasa sobre el pulgar al bajar. Lento y sin tensión.',
    notes: [[60, 1], [62, 1], [64, 1], [65, 1], [67, 1], [69, 1], [71, 1], [72, 1], [71, 1], [69, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1]],
    fingers: [1, 2, 3, 1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 2, 1]
  },
  {
    id: 'escala-sol',
    title: 'Escala de Sol',
    subtitle: 'Con Fa♯',
    level: 'Básico',
    hand: 'Derecha',
    minutes: 4,
    bpm: 56,
    description: 'La misma digitación que Do mayor, una quinta más arriba. El Fa♯ es la única tecla negra.',
    tip: 'Antes de tocar, busca el Fa♯ y coloca la mano. La digitación no cambia: 1 2 3 1 2 3 4 5.',
    notes: [[67, 1], [69, 1], [71, 1], [72, 1], [74, 1], [76, 1], [78, 1], [79, 1], [78, 1], [76, 1], [74, 1], [72, 1], [71, 1], [69, 1], [67, 1]],
    fingers: [1, 2, 3, 1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 2, 1]
  },
  {
    id: 'arpegio-do',
    title: 'Arpegio de Do',
    subtitle: 'Do–Mi–Sol–Do',
    level: 'Básico',
    hand: 'Derecha',
    minutes: 3,
    bpm: 60,
    description: 'Las notas del acorde de Do una tras otra. Base de miles de acompañamientos.',
    tip: 'El pulgar pasa después de Sol. Mantén la muñeca flexible y el codo cerca del cuerpo.',
    notes: [[60, 1], [64, 1], [67, 1], [72, 1], [67, 1], [64, 1], [60, 2]],
    fingers: [1, 2, 3, 5, 3, 2, 1]
  },
  {
    id: 'staccato',
    title: 'Legato y staccato',
    subtitle: 'El mismo dibujo, dos toques',
    level: 'Básico',
    hand: 'Derecha',
    minutes: 3,
    bpm: 66,
    description: 'Toca la frase primero unida y después corta. Compara el ataque y el silencio entre notas.',
    tip: 'En staccato, el dedo rebota desde la tecla sin levantar la mano. En legato, suelta una tecla justo al pulsar la siguiente.',
    notes: [[60, 1], [62, 1], [64, 1], [65, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 2]],
    fingers: [1, 2, 3, 4, 5, 4, 3, 2, 1]
  },
  {
    id: 'izquierda',
    title: 'Mano izquierda en Do',
    subtitle: 'Cinco dedos · dedo 5 en Do',
    level: 'Inicial',
    hand: 'Izquierda',
    minutes: 3,
    bpm: 60,
    description: 'La mano izquierda también necesita protagonismo. Empieza con el meñique en Do3.',
    tip: 'El dedo 5 (meñique) toca Do3 y el 1 (pulgar) toca Sol3. Mantén la muñeca alineada y el sonido parejo.',
    notes: [[48, 1], [50, 1], [52, 1], [53, 1], [55, 1], [53, 1], [52, 1], [50, 1], [48, 2]],
    fingers: [5, 4, 3, 2, 1, 2, 3, 4, 5]
  },
  {
    id: 'saltos-quinta',
    title: 'Saltos de quinta',
    subtitle: 'Do–Sol · Re–La · Mi–Si',
    level: 'Intermedio',
    hand: 'Derecha',
    minutes: 4,
    bpm: 52,
    description: 'Alterna tónica y dominante en varias posiciones. Prepara los cambios de acorde.',
    tip: 'Mira el destino antes de saltar. El brazo guía, la mano aterriza relajada y el dedo 5 no se hunde.',
    notes: [[60, 1], [67, 1], [62, 1], [69, 1], [64, 1], [71, 1], [65, 1], [72, 1], [67, 2]],
    fingers: [1, 5, 1, 5, 1, 5, 1, 5, 1]
  }
];

const SONGS = [
  {
    id: 'estrellita',
    title: 'Estrellita',
    subtitle: 'Canción tradicional',
    level: 'Inicial',
    bpm: 76,
    minutes: 4,
    description: 'Melodía de cinco notas que cabe entera en la posición de Do. Perfecta para la primera semana.',
    tip: 'Canta la melodía antes de tocarla. Las negras deben sonar iguales; las blancas, el doble.',
    notes: [
      [60, 1], [60, 1], [67, 1], [67, 1], [69, 1], [69, 1], [67, 2],
      [65, 1], [65, 1], [64, 1], [64, 1], [62, 1], [62, 1], [60, 2],
      [67, 1], [67, 1], [65, 1], [65, 1], [64, 1], [64, 1], [62, 2],
      [67, 1], [67, 1], [65, 1], [65, 1], [64, 1], [64, 1], [62, 2],
      [60, 1], [60, 1], [67, 1], [67, 1], [69, 1], [69, 1], [67, 2],
      [65, 1], [65, 1], [64, 1], [64, 1], [62, 1], [62, 1], [60, 2]
    ]
  },
  {
    id: 'oda',
    title: 'Oda a la Alegría',
    subtitle: 'Beethoven · dominio público',
    level: 'Inicial',
    bpm: 80,
    minutes: 4,
    description: 'La melodía del último movimiento de la Novena Sinfonía, reducida a sus notas esenciales.',
    tip: 'Frasea en grupos de cuatro compases. No todas las notas pesan igual: la primera de cada grupo guía.',
    notes: [
      [64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1],
      [60, 1], [60, 1], [62, 1], [64, 1], [64, 1.5], [62, 0.5], [62, 2],
      [64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1],
      [60, 1], [60, 1], [62, 1], [64, 1], [62, 1.5], [60, 0.5], [60, 2]
    ]
  },
  {
    id: 'lune',
    title: 'Au clair de la lune',
    subtitle: 'Tradicional francesa · dominio público',
    level: 'Inicial',
    bpm: 72,
    minutes: 4,
    description: 'Una melodía tranquila con Do, Re, Mi y Sol. Ideal para trabajar el legato.',
    tip: 'Imagina que cantas: el legato no es tocar más fuerte, es no cortar el aire entre notas.',
    notes: [
      [60, 1], [60, 1], [60, 1], [62, 1], [64, 2], [62, 2],
      [60, 1], [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [60, 2],
      [64, 1], [64, 1], [64, 1], [62, 1], [62, 1], [62, 1],
      [64, 1], [67, 1], [67, 2], [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [60, 2]
    ]
  },
  {
    id: 'corderito',
    title: 'María tenía un corderito',
    subtitle: 'Tradicional inglesa · dominio público',
    level: 'Inicial',
    bpm: 84,
    minutes: 4,
    description: 'Tres notas repetidas y un pequeño salto. Trabaja la regularidad del pulso.',
    tip: 'Las tres notas iguales deben sonar idénticas. Cuenta «1 2 3» en voz alta y no aceleres.',
    notes: [
      [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [64, 1], [64, 2],
      [62, 1], [62, 1], [62, 2], [64, 1], [67, 1], [67, 2],
      [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [64, 1], [64, 1], [64, 1],
      [62, 1], [62, 1], [64, 1], [62, 1], [60, 4]
    ]
  },
  {
    id: 'santos',
    title: 'Cuando los santos',
    subtitle: 'Tradicional estadounidense · dominio público',
    level: 'Básico',
    bpm: 88,
    minutes: 4,
    description: 'Un spiritual con ritmo vivo y síncopas suaves. Introduce el Fa♯ de la escala de Sol.',
    tip: 'Marca el pulso con el pie. Las corcheas deben ser parejas; no conviertas el swing en apuro.',
    notes: [
      [60, 1], [64, 1], [65, 1], [67, 2], [60, 1], [64, 1], [65, 1], [67, 2],
      [60, 1], [64, 1], [65, 1], [67, 2], [64, 1], [60, 1], [64, 1], [62, 2],
      [62, 1], [65, 1], [64, 1], [62, 1], [60, 2], [64, 1], [65, 1], [67, 2],
      [64, 1], [60, 1], [64, 1], [62, 2], [60, 4]
    ]
  },
  {
    id: 'jingle',
    title: 'Jingle Bells',
    subtitle: 'James Lord Pierpont, 1857 · dominio público',
    level: 'Básico',
    bpm: 92,
    minutes: 4,
    description: 'Melodía animada con notas repetidas y un salto de sexta. Excelente para el pulso.',
    tip: 'El estribillo necesita energía, no velocidad. Toca primero a 70 BPM y sube solo si suena limpio.',
    notes: [
      [64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2],
      [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4],
      [65, 1], [65, 1], [65, 1.5], [65, 0.5], [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5],
      [64, 1], [62, 1], [62, 1], [64, 1], [62, 2], [67, 2],
      [64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2],
      [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4],
      [65, 1], [65, 1], [65, 1.5], [65, 0.5], [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5],
      [67, 1], [67, 1], [65, 1], [62, 1], [60, 4]
    ]
  }
];

/* ------------------------------------------------------------
   RUTINA DIARIA
   ------------------------------------------------------------ */

const ROUTINE = [
  {
    id: 'calentamiento',
    title: 'Calentamiento y postura',
    text: 'Hombros sueltos, muñecas en círculos y cinco respiraciones lentas. Siéntate en el borde del banco y revisa la altura de los codos.',
    minutes: 2,
    icon: 'posture'
  },
  {
    id: 'tecnica',
    title: 'Técnica del día',
    text: 'Toca una escala y un arpegio muy lento. Un dedo por tecla, sonido parejo, sin tensión. Sube el tempo solo si no fallas.',
    minutes: 5,
    icon: 'finger'
  },
  {
    id: 'lectura',
    title: 'Lectura y oído',
    text: 'Lee cuatro compases nuevos sin mirar las manos. Después identifica tres notas en el juego de lectura o con el quiz.',
    minutes: 4,
    icon: 'staff'
  },
  {
    id: 'musica',
    title: 'Música',
    text: 'Toca una canción o el fragmento que estés montando. Primero despacio; si sale limpio, una vez al tempo.',
    minutes: 3,
    icon: 'music'
  },
  {
    id: 'cierre',
    title: 'Cierre',
    text: 'Repite mentalmente lo que mejoró y elige un objetivo concreto para mañana. Estira las manos y suelta los hombros.',
    minutes: 1,
    icon: 'check'
  }
];

/* ------------------------------------------------------------
   QUIZ
   ------------------------------------------------------------ */

const QUIZ_QUESTIONS = [
  {
    q: '¿Cuántas teclas blancas hay en una octava?',
    options: ['5', '7', '8', '12'],
    a: 1,
    why: 'La octava tiene siete notas naturales (Do, Re, Mi, Fa, Sol, La, Si) y cinco teclas negras.'
  },
  {
    q: '¿Qué nota está a la izquierda del grupo de dos teclas negras?',
    options: ['Fa', 'Si', 'Do', 'Sol'],
    a: 2,
    why: 'Do está justo a la izquierda de las dos teclas negras; Fa, a la izquierda de las tres.'
  },
  {
    q: '¿Cómo se llama el Do central?',
    options: ['Do3', 'Do4', 'Do5', 'Do2'],
    a: 1,
    why: 'El Do central es Do4. Está en una línea adicional entre los pentagramas y cerca del centro del piano.'
  },
  {
    q: '¿Cuál es el patrón de la escala mayor?',
    options: ['T T S T T T S', 'T S T T S T T', 'T T T S T T S', 'S T T T S T T'],
    a: 0,
    why: 'Tono, tono, semitono, tono, tono, tono, semitono. Es la receta que comparten todas las escalas mayores.'
  },
  {
    q: '¿Qué alteración tiene la tonalidad de Sol mayor?',
    options: ['Si♭', 'Fa♯', 'Do♯', 'Ninguna'],
    a: 1,
    why: 'Sol mayor tiene un Fa♯. Es la primera tonalidad del círculo de quintas después de Do.'
  },
  {
    q: '¿Qué acorde forman Do–Mi–Sol?',
    options: ['Do menor', 'Do mayor', 'Do disminuido', 'La menor'],
    a: 1,
    why: 'Do–Mi es una tercera mayor (4 semitonos) y Mi–Sol una tercera menor (3). Es un acorde mayor.'
  },
  {
    q: '¿Qué número corresponde al pulgar?',
    options: ['1', '2', '4', '5'],
    a: 0,
    why: 'En la digitación pianística el pulgar es 1 y el meñique es 5. Los dedos se numeran de dentro hacia fuera.'
  },
  {
    q: '¿Qué significa la indicación 4/4?',
    options: ['Cuatro compases por negra', 'Cuatro pulsos por compás y la negra vale uno', 'Cuatro corcheas por compás', 'Cuatro bemoles'],
    a: 1,
    why: 'El numerador indica cuatro pulsos por compás; el denominador, que la figura que vale un pulso es la negra.'
  },
  {
    q: '¿Cuántos semitonos tiene una quinta justa?',
    options: ['5', '6', '7', '8'],
    a: 2,
    why: 'Una quinta justa tiene siete semitonos: Do–Sol, por ejemplo.'
  },
  {
    q: '¿Cuál es la relativa menor de Do mayor?',
    options: ['Re menor', 'Mi menor', 'La menor', 'Sol menor'],
    a: 2,
    why: 'La menor comparte la armadura de Do mayor (ninguna alteración). Su tónica está una tercera menor abajo.'
  },
  {
    q: '¿Qué hace el pedal de resonancia?',
    options: ['Baja el volumen', 'Levanta los apagadores y prolonga el sonido', 'Cambia la afinación', 'Activa el metrónomo'],
    a: 1,
    why: 'El pedal derecho levanta los apagadores; las cuerdas siguen vibrando y el sonido se prolonga.'
  },
  {
    q: '¿Cuál es la mejor forma de estudiar un pasaje difícil?',
    options: ['Tocarlo rápido muchas veces', 'Tocarlo completo sin parar', 'Lento, por fragmentos y con manos separadas', 'Subir el pedal al máximo'],
    a: 2,
    why: 'La práctica lenta y fragmentada construye precisión. La velocidad es consecuencia, no punto de partida.'
  },
  {
    q: '¿Qué significa legato?',
    options: ['Notas cortas y separadas', 'Notas unidas sin silencio entre ellas', 'Tocar muy fuerte', 'Usar el pedal'],
    a: 1,
    why: 'Legato es unir las notas: una empieza antes de que la anterior termine. En el piano se logra con los dedos.'
  },
  {
    q: '¿Qué indica la marca forte (f)?',
    options: ['Muy suave', 'Fuerte', 'Acelerar', 'Repetir'],
    a: 1,
    why: 'Forte significa fuerte. Se logra con el peso del brazo y la velocidad de la tecla, no con rigidez.'
  }
];

/* ------------------------------------------------------------
   FUENTES
   ------------------------------------------------------------ */

const SOURCES = [
  {
    title: 'Open Music Theory — teoría musical abierta',
    url: 'https://openmusictheory.github.io/',
    note: 'Escalas, intervalos, acordes, tonalidad y ritmo con ejemplos y ejercicios.'
  },
  {
    title: 'musictheory.net — lecciones interactivas',
    url: 'https://www.musictheory.net/lessons',
    note: 'Fundamentos del pentagrama, claves, figuras, compases e intervalos.'
  },
  {
    title: 'Fundamentals of Piano Practice — Chuan C. Chang',
    url: 'https://www.pianopractice.org/',
    note: 'Método de estudio, práctica por fragmentos, relajación y memoria muscular.'
  },
  {
    title: 'Hanon — The Virtuoso Pianist (IMSLP)',
    url: 'https://imslp.org/wiki/The_Virtuoso_Pianist_(Hanon,_Charles-Louis)',
    note: 'Ejercicios clásicos de independencia y fortalecimiento, en dominio público.'
  },
  {
    title: 'Wikipedia — Equal temperament',
    url: 'https://en.wikipedia.org/wiki/Equal_temperament',
    note: 'Afinación temperada, base del piano moderno y de las 12 notas por octava.'
  }
];

const APP_VERSION = '1.0';
