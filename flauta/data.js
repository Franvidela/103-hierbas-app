/* ============================================================
   Flauta Traversa · Método — datos y contenidos
   Contenido didáctico en español, basado en fuentes citadas
   en SOURCES. Digitaciones básicas del sistema Boehm.
   ============================================================ */

const KEY_ORDER = ['Bb', 'T', 'L1', 'L2', 'L3', 'G#', 'R1', 'R2', 'R3', 'Eb', 'C#', 'C'];

const KEY_INFO = {
  Bb: { label: 'Sib', long: 'Palanca de Sib (pulgar)', hand: 'left' },
  T:  { label: 'P',   long: 'Pulgar (llave de Si natural)', hand: 'left' },
  L1: { label: '1',   long: 'Índice izquierdo', hand: 'left' },
  L2: { label: '2',   long: 'Medio izquierdo', hand: 'left' },
  L3: { label: '3',   long: 'Anular izquierdo', hand: 'left' },
  'G#': { label: 'M', long: 'Meñique izquierdo (Sol♯)', hand: 'left' },
  R1: { label: '1',   long: 'Índice derecho', hand: 'right' },
  R2: { label: '2',   long: 'Medio derecho', hand: 'right' },
  R3: { label: '3',   long: 'Anular derecho', hand: 'right' },
  Eb: { label: 'Mib', long: 'Meñique derecho (Mi♭)', hand: 'right' },
  'C#': { label: 'Do♯', long: 'Meñique derecho (Do♯)', hand: 'right' },
  C:  { label: 'Do',  long: 'Meñique derecho (Do grave)', hand: 'right' }
};

const SOLFA = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
const SEMITONES = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11 };
const NOTE_NAMES = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'Si♭', 'Si'];

function freqOf(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function noteLabel(midi) {
  const pc = ((midi % 12) + 12) % 12;
  const oct = Math.floor(midi / 12) - 1;
  return NOTE_NAMES[pc] + oct;
}

function noteName(midi) {
  const pc = ((midi % 12) + 12) % 12;
  return NOTE_NAMES[pc];
}

function shortName(midi) {
  return noteName(midi).replace('♯', '#').replace('♭', 'b');
}

/* ------------------------------------------------------------
   DIGITACIONES BÁSICAS (C4–C6)
   ------------------------------------------------------------ */
const NOTES = [
  { midi: 60, keys: ['T','L1','L2','L3','R1','R2','R3','C'], level: 'basico',
    tip: 'La nota más grave del pie de Do. Todos los dedos tapados; el meñique derecho baja la llave de Do grave.' },
  { midi: 61, keys: ['T','L1','L2','L3','R1','R2','R3','C#'], level: 'basico',
    tip: 'Como el Do grave, pero el meñique derecho abre la llave de Do♯ (la llave de Do queda suelta).' },
  { midi: 62, keys: ['T','L1','L2','L3','R1','R2','R3'], level: 'basico',
    tip: 'Todos los dedos principales tapados. El meñique derecho solo apoya en Mi♭.' },
  { midi: 63, keys: ['T','L1','L2','L3','R1','R2','Eb'], level: 'basico',
    tip: 'Se levanta el anular derecho y se mantiene el Mi♭ con el meñique.' },
  { midi: 64, keys: ['T','L1','L2','L3','R1','R2'], level: 'basico',
    tip: 'Misma posición que el Mi♭ grave, pero sin la llave de Mi♭: el aire hace el resto.' },
  { midi: 65, keys: ['T','L1','L2','L3','R1','Eb'], level: 'basico',
    tip: 'Se levanta el dedo medio derecho; queda solo el índice derecho.' },
  { midi: 66, keys: ['T','L1','L2','L3','R3','Eb'], level: 'basico',
    tip: 'Digitación en tenedor: mano izquierda completa y solo el anular derecho. Es la única alteración que conviene memorizar al empezar.' },
  { midi: 67, keys: ['T','L1','L2','L3','Eb'], level: 'basico',
    tip: 'Mano izquierda completa; la derecha queda libre. El meñique derecho apoya en Mi♭.' },
  { midi: 68, keys: ['T','L1','L2','L3','G#','Eb'], level: 'basico',
    tip: 'Como el Sol, añadiendo el meñique izquierdo en la llave de Sol♯.' },
  { midi: 69, keys: ['T','L1','L2','Eb'], level: 'basico',
    tip: 'Pulgar, índice y medio izquierdos. La mano derecha queda libre.' },
  { midi: 70, keys: ['Bb','L1','Eb'], level: 'basico',
    tip: 'Con la palanca de Sib del pulgar y el índice izquierdo. También existe la posición alternativa con la mano derecha.' },
  { midi: 71, keys: ['T','Eb'], level: 'basico',
    tip: 'Solo el pulgar. Es la primera nota que suele enseñarse: deja libre el resto de los dedos.' },
  { midi: 72, keys: ['T','L1','Eb'], level: 'basico',
    tip: 'Pulgar e índice izquierdo. La misma posición sirve para el Do de la segunda y tercera octava cambiando el aire.' },
  { midi: 73, keys: ['T','L1','L2','L3','R1','R2','R3','Eb','C#'], level: 'medio',
    tip: 'Como el Do♯ grave, con el aire más rápido. Existen digitaciones alternativas en el registro agudo.' },
  { midi: 74, keys: ['T','L2','L3','R1','R2','R3'], level: 'medio',
    tip: 'El índice izquierdo se levanta para ventilar (queda abierto); el resto de la mano izquierda y toda la derecha bajan.' },
  { midi: 75, keys: ['T','L2','L3','R1','R2','R3','Eb'], level: 'medio',
    tip: 'Misma base que el Re agudo, añadiendo la llave de Mi♭ con el meñique derecho.' },
  { midi: 76, keys: ['T','L1','L2','L3','R1','R2','Eb'], level: 'medio',
    tip: 'Como el Mi grave, con un chorro de aire más rápido y fino.' },
  { midi: 77, keys: ['T','L1','L2','L3','R1','Eb'], level: 'medio',
    tip: 'Como el Fa grave. Si chirría, acerca el labio y afina el chorro; no soples con más fuerza.' },
  { midi: 78, keys: ['T','L1','L2','L3','R3','Eb'], level: 'medio',
    tip: 'Como el Fa♯ grave, con el aire más compacto.' },
  { midi: 79, keys: ['T','L1','L2','L3','Eb'], level: 'medio',
    tip: 'Como el Sol grave. Es una nota cómoda para trabajar el segundo registro.' },
  { midi: 80, keys: ['T','L1','L2','L3','G#','Eb'], level: 'medio',
    tip: 'Como el Sol♯ grave, con más velocidad de aire.' },
  { midi: 81, keys: ['T','L1','L2','Eb'], level: 'medio',
    tip: 'Como el La grave. Mantén la mandíbula relajada y el chorro estable.' },
  { midi: 82, keys: ['Bb','L1','Eb'], level: 'medio',
    tip: 'Como el Sib grave, con el aire del segundo registro.' },
  { midi: 83, keys: ['T','Eb'], level: 'medio',
    tip: 'Como el Si medio, con el aire más rápido. No aprietes los labios.' },
  { midi: 84, keys: ['T','L1','Eb'], level: 'avanzado',
    tip: 'Do sobreagudo (dos octavas sobre el Do central). Necesita mucho apoyo y un chorro fino. En flautas con pie de Si, la llave gizmo ayuda.' }
];

/* Genera una descripción legible de los dedos */
function fingeringText(note) {
  const k = note.keys;
  const parts = [];
  if (k.includes('Bb')) parts.push('palanca de Sib (pulgar)');
  else if (k.includes('T')) parts.push('pulgar');
  const left = ['L1','L2','L3'].filter(x => k.includes(x));
  if (left.length) {
    const names = { L1: 'índice', L2: 'medio', L3: 'anular' };
    parts.push(left.map(x => names[x]).join(', ') + (left.length === 1 ? ' izquierdo' : ' izquierdos'));
  }
  if (k.includes('G#')) parts.push('meñique izquierdo (Sol♯)');
  const right = ['R1','R2','R3'].filter(x => k.includes(x));
  if (right.length) {
    const names = { R1: 'índice', R2: 'medio', R3: 'anular' };
    parts.push(right.map(x => names[x]).join(', ') + (right.length === 1 ? ' derecho' : ' derechos'));
  }
  if (k.includes('Eb')) parts.push('meñique derecho en Mi♭');
  if (k.includes('C#')) parts.push('meñique derecho en Do♯');
  if (k.includes('C')) parts.push('llave de Do grave');
  if (!parts.length) return 'Solo el pulgar.';
  return parts.join(' + ');
}

/* ------------------------------------------------------------
   TEORÍA
   ------------------------------------------------------------ */
const CHAPTERS = [
  {
    id: 'conoce',
    title: 'Conoce tu flauta',
    kicker: 'Fundamentos · 1',
    icon: 'flute',
    minutes: 4,
    summary: 'Las tres piezas, cómo montarla sin dañarla y cómo cuidarla para que las zapatillas duren.',
    sections: [
      {
        h: 'Tres piezas, un solo instrumento',
        html: `<p>La flauta traversa se divide en <strong>cabeza</strong>, <strong>cuerpo</strong> y <strong>pie</strong>. La cabeza contiene el orificio de embocadura y la placa labial; el cuerpo lleva la mayor parte de las llaves; el pie completa la afinación grave.</p>
        <ul>
          <li><strong>Cabeza:</strong> donde apoyas el labio. Su posición se ajusta girándola.</li>
          <li><strong>Cuerpo:</strong> llaves principales, zapatillas y resortes.</li>
          <li><strong>Pie:</strong> suele ser <em>pie de Do</em> (llega al Do grave) o <em>pie de Si</em> (una nota más grave y, a veces, llave gizmo).</li>
        </ul>`
      },
      {
        h: 'Montaje paso a paso',
        html: `<ol>
          <li>Sujeta las piezas por las zonas lisas del tubo, nunca por las llaves.</li>
          <li>Encaja la cabeza en el cuerpo <strong>girando suavemente</strong>, sin forzar.</li>
          <li>Alinea el centro del orificio de embocadura con la primera llave del cuerpo.</li>
          <li>Encaja el pie y alinea su varilla con el centro de las llaves del cuerpo.</li>
          <li>Comprueba que todas las llaves se mueven libres antes de tocar.</li>
        </ol>
        <div class="tip"><strong>Truco:</strong> si una unión cuesta, limpia el corcho y gira con paciencia. Nunca la golpees ni la fuerces: el tubo se deforma con facilidad.</div>`
      },
      {
        h: 'Cuidado y mantenimiento',
        html: `<ul>
          <li>Después de tocar, pasa un paño suave por dentro con la varilla. La humedad estropea las zapatillas.</li>
          <li>No comas ni bebas azúcar antes de tocar: los restos se pegan en las llaves.</li>
          <li>No dejes la flauta al sol, en el coche o cerca de una calefacción.</li>
          <li>Guárdala siempre en el estuche, sin objetos sueltos que presiónen las llaves.</li>
          <li>Si una llave se atasca o una zapatilla pierde, llévala a un técnico; no improvises.</li>
        </ul>
        <div class="warn"><strong>Ojo:</strong> el aceite de las llaves es para los ejes, no para las zapatillas. Un exceso de aceite las deforma.</div>`
      }
    ],
    practice: 'Monta y desmonta la flauta despacio tres veces. Después toca una nota larga con la cabeza sola y guarda el instrumento limpio.'
  },
  {
    id: 'postura',
    title: 'Postura y equilibrio',
    kicker: 'Fundamentos · 2',
    icon: 'posture',
    minutes: 4,
    summary: 'Los tres puntos de apoyo, la posición de las manos y cómo evitar la tensión que arruina el sonido.',
    sections: [
      {
        h: 'Los tres puntos de apoyo',
        html: `<p>La flauta no se agarra: se <strong>equilibra</strong>. Hay tres apoyos que sostienen el instrumento sin tensión:</p>
        <ul>
          <li>El <strong>labio inferior</strong>, donde descansa la placa labial.</li>
          <li>La <strong>base del índice izquierdo</strong>, que empuja suavemente hacia ti.</li>
          <li>El <strong>pulgar derecho</strong>, debajo del cuerpo, que empuja hacia fuera.</li>
        </ul>
        <p>Si aprietas con los dedos o levantas los hombros, el aire se corta y el sonido se vuelve duro.</p>`
      },
      {
        h: 'Cuerpo y brazos',
        html: `<ul>
          <li>Espalda recta, sin rigidez; puedes tocar de pie o sentado al borde de la silla.</li>
          <li>Hombros bajos y relajados; el cuello libre.</li>
          <li>Codos sueltos, ni pegados al cuerpo ni levantados como alas.</li>
          <li>Pies apoyados en el suelo; la flauta queda horizontal, con una ligera inclinación hacia abajo.</li>
          <li>La cabeza no se gira hacia la flauta: es la flauta la que se acerca a ti.</li>
        </ul>`
      },
      {
        h: 'Manos y dedos',
        html: `<p>Los dedos se colocan <strong>curvados</strong>, con las yemas en el centro de las llaves. Las muñecas quedan rectas, sin doblarse hacia arriba ni hacia abajo.</p>
        <ul>
          <li>No agarres la flauta con el meñique ni con la palma.</li>
          <li>Las llaves se cierran con un movimiento pequeño y relajado, no con fuerza.</li>
          <li>El pulgar izquierdo descansa en la llave de Si; el derecho, debajo del cuerpo, cerca del Fa.</li>
          <li>Si te duelen la mano o el antebrazo, para y revisa la altura de la flauta.</li>
        </ul>
        <div class="tip"><strong>Ejercicio frente al espejo:</strong> toca una nota larga y comprueba que los hombros siguen abajo y que los codos no se han levantado. La relajación se entrena.</div>`
      }
    ],
    practice: 'Toca Sol, La y Si del registro medio frente al espejo. Revisa hombros, codos y muñecas. Repite tres veces, sin apretar.'
  },
  {
    id: 'embocadura',
    title: 'La embocadura',
    kicker: 'Fundamentos · 3',
    icon: 'embouchure',
    minutes: 5,
    summary: 'Cómo se produce el sonido, el paso a paso con la cabeza sola y los ajustes de milímetros que lo cambian todo.',
    sections: [
      {
        h: 'El secreto: el aire corta el borde',
        html: `<p>El sonido no nace soplando <em>dentro</em> del orificio, sino dirigiendo un chorro fino <strong>a través</strong> del borde. Una parte del aire entra en el tubo, la otra sale; esa división hace vibrar la columna de aire.</p>
        <p>Por eso la embocadura es lo que más cuesta al principio: no es fuerza, es <strong>dirección y forma del chorro</strong>.</p>
        <div class="tip"><strong>Experimento:</strong> sopla sobre el borde de una botella hasta que suene. Es el mismo principio, con un orificio más grande.</div>`
      },
      {
        h: 'Paso a paso con la cabeza sola',
        html: `<ol>
          <li>Separa la cabeza del resto de la flauta y tapa el extremo abierto con la palma.</li>
          <li>Relaja los labios y di suavemente <strong>«pu»</strong>: se forma una abertura pequeña en el centro.</li>
          <li>Apoya el borde del orificio en el centro del labio inferior. El labio debe cubrir aproximadamente <strong>un cuarto</strong> del agujero.</li>
          <li>Dirige el aire hacia delante y ligeramente hacia abajo, como si empañaras un espejo, pero con un chorro más fino.</li>
          <li>Ajusta milímetro a milímetro: acerca o aleja el labio, cambia la dirección, reduce la abertura. Busca un sonido limpio y estable.</li>
        </ol>
        <p>No hace falta soplar fuerte. Si solo sale aire, el chorro no está cortando el borde.</p>`
      },
      {
        h: 'Errores típicos',
        html: `<table class="table">
          <thead><tr><th>Error</th><th>Cómo corregirlo</th></tr></thead>
          <tbody>
            <tr><td>Sonreír y estirar los labios</td><td>Vuelve a «pu»: labios juntos y relajados, sin comisuras hacia atrás.</td></tr>
            <tr><td>Soplar dentro del agujero</td><td>Dirige el aire por encima y a través del borde, no hacia el fondo.</td></tr>
            <tr><td>Inflar las mejillas</td><td>Mantén las mejillas firmes pero sin tensión; el aire sale del centro.</td></tr>
            <tr><td>Demasiada presión</td><td>Menos aire y más fino. La flauta responde al control, no a la fuerza.</td></tr>
            <tr><td>El labio tapa demasiado el agujero</td><td>Cubre solo una cuarta parte; si el labio tapa más, el sonido se ahoga.</td></tr>
          </tbody>
        </table>`
      }
    ],
    practice: 'Haz 10 intentos de sonido largo solo con la cabeza. Descansa entre uno y otro. No pases a la flauta completa hasta que el sonido sea estable.'
  },
  {
    id: 'respiracion',
    title: 'Respiración y sonido',
    kicker: 'Fundamentos · 4',
    icon: 'breath',
    minutes: 5,
    summary: 'Respiración diafragmática, apoyo y la diferencia entre soplar más fuerte y soplar mejor.',
    sections: [
      {
        h: 'Respira con el abdomen',
        html: `<p>Al inspirar, el abdomen se expande y los hombros se quedan quietos. Al espirar, el aire sale controlado y constante. Esa columna de aire estable es la base del sonido.</p>
        <p>Prueba tumbado con un libro sobre el abdomen: al inspirar, el libro sube. Esa es la sensación que buscas de pie.</p>
        <div class="tip"><strong>Ejercicio 4-2-8:</strong> inspira en 4 tiempos, sostén 2 y espira en 8, con un chorro fino y parejo. Repite 5 veces.</div>`
      },
      {
        h: 'Apoyo y chorro estable',
        html: `<p>El <strong>apoyo</strong> es la presión suave y constante que mantienes con los músculos del abdomen mientras tocas. No es apretar la garganta ni bloquear el aire.</p>
        <ul>
          <li>Imagina que soplas una vela sin apagarla: el aire sale largo y uniforme.</li>
          <li>Para una nota larga, cuenta 8 tiempos con el mismo volumen del principio al final.</li>
          <li>Si la nota tiembla o se cae al final, probablemente falta apoyo, no fuerza.</li>
        </ul>`
      },
      {
        h: 'Los tres registros',
        html: `<table class="table">
          <thead><tr><th>Registro</th><th>Aire</th><th>Sensación</th></tr></thead>
          <tbody>
            <tr><td><strong>Grave</strong> (Do4–Sol4)</td><td>Lento y cálido, algo hacia abajo</td><td>Labios más abiertos y relajados</td></tr>
            <tr><td><strong>Medio</strong> (La4–Si4)</td><td>Medio, estable</td><td>Punto de partida; aquí se educa el sonido</td></tr>
            <tr><td><strong>Agudo</strong> (Do5 en adelante)</td><td>Más rápido y fino, algo hacia arriba</td><td>Labios firmes, sin apretar; menos cantidad, más velocidad</td></tr>
          </tbody>
        </table>
        <div class="warn"><strong>Error clásico:</strong> para subir de octava, soplar más fuerte. Lo que sube la nota es un chorro más rápido y compacto, no más aire.</div>`
      }
    ],
    practice: 'Haz 5 ciclos de respiración 4-2-8. Luego toca Si, La y Sol durante 8 tiempos cada uno, sin que el sonido decaiga.'
  },
  {
    id: 'primeras',
    title: 'Primeras notas: Si, La, Sol',
    kicker: 'Primeras notas · 5',
    icon: 'notes',
    minutes: 4,
    summary: 'Tres notas, tres posiciones y una melodía. El primer «ya suena a música».',
    sections: [
      {
        h: 'Por qué empezar por Si, La y Sol',
        html: `<p>Muchos métodos empiezan en el registro medio porque las posiciones son sencillas y el aire está en una zona cómoda. Además, con estas tres notas ya se pueden tocar melodías reconocibles.</p>
        <ul>
          <li><strong>Si4:</strong> solo el pulgar. La posición más simple.</li>
          <li><strong>La4:</strong> pulgar + índice y medio izquierdos.</li>
          <li><strong>Sol4:</strong> pulgar + índice, medio y anular izquierdos.</li>
        </ul>
        <p>El meñique derecho puede quedarse apoyado en la llave de Mi♭ como estabilizador.</p>`
      },
      {
        h: 'Ejercicio de tres notas',
        html: `<ol>
          <li>Toca Si durante 8 tiempos, respirando antes.</li>
          <li>Repite con La y con Sol, siempre con el mismo volumen.</li>
          <li>Alterna Si–La–Sol muy despacio, sin mover los dedos de más.</li>
          <li>Cuando salga limpio, toca la melodía de tres notas: <strong>Si Si La La Sol Sol La</strong>.</li>
        </ol>
        <div class="tip"><strong>Si una nota no suena:</strong> vuelve a la cabeza sola y recupera la embocadura. No insistas con la flauta completa cuando el chorro ya se rompió.</div>`
      },
      {
        h: 'El siguiente paso',
        html: `<p>Cuando Si, La y Sol estén cómodos, añade <strong>Do5</strong> (pulgar + índice izquierdo) y <strong>Re5</strong> (pulgar + medio y anular izquierdos, ventila el índice). Con cinco notas ya hay muchas canciones.</p>
        <p>En la sección <strong>Digitación</strong> puedes ver cada posición, escucharla y hacer un quiz para memorizarla.</p>`
      }
    ],
    practice: 'Abre Digitación, escucha Si, La y Sol y reproduce cada posición. Luego toca la melodía Si–Si–La–La–Sol–Sol–La.'
  },
  {
    id: 'lectura',
    title: 'Leer música',
    kicker: 'Lenguaje musical · 6',
    icon: 'staff',
    minutes: 6,
    summary: 'Pentagrama, clave de sol, figuras, silencios y compás: lo mínimo para leer tus primeras partituras.',
    sections: [
      {
        h: 'El pentagrama y la clave de sol',
        html: `<p>La música se escribe en cinco líneas y cuatro espacios. La flauta usa la <strong>clave de sol</strong>, que sitúa el Sol4 en la segunda línea (contando desde abajo).</p>
        <ul>
          <li><strong>Líneas</strong> (de abajo arriba): Mi, Sol, Si, Re, Fa.</li>
          <li><strong>Espacios</strong> (de abajo arriba): Fa, La, Do, Mi.</li>
        </ul>
        <p>La flauta no transporta: la nota escrita suena tal cual. Puedes leer partituras de piano, guitarra o canto sin cambiar nada.</p>
        <div class="tip"><strong>Truco:</strong> empieza leyendo solo las notas que ya tocas (Do, Re, Mi, Fa, Sol, La, Si) y señálalas con el dedo mientras las nombras.</div>`
      },
      {
        h: 'Figuras y silencios',
        html: `<table class="table">
          <thead><tr><th>Figura</th><th>Duración en 4/4</th><th>Silencio</th></tr></thead>
          <tbody>
            <tr><td>Redonda</td><td>4 tiempos</td><td>Silencio de redonda</td></tr>
            <tr><td>Blanca</td><td>2 tiempos</td><td>Silencio de blanca</td></tr>
            <tr><td>Negra</td><td>1 tiempo</td><td>Silencio de negra</td></tr>
            <tr><td>Corchea</td><td>1/2 tiempo</td><td>Silencio de corchea</td></tr>
          </tbody>
        </table>
        <p>El <strong>puntillo</strong> añade la mitad del valor: una negra con puntillo dura 1,5 tiempos.</p>`
      },
      {
        h: 'Compás y pulso',
        html: `<p>El compás organiza los tiempos. En <strong>4/4</strong> hay cuatro tiempos por compás y la negra vale uno; en <strong>3/4</strong>, tres tiempos (tipo vals); en <strong>6/8</strong>, seis corcheas agrupadas de tres en tres.</p>
        <p>Practica palmando el pulso y contando en voz alta: <strong>1 y 2 y 3 y 4 y</strong>. Después toca una nota por pulso y, más tarde, dos notas por pulso.</p>`
      },
      {
        h: 'Sostenidos, bemoles y becuadro',
        html: `<ul>
          <li><strong>Sostenido (♯):</strong> sube la nota un semitono.</li>
          <li><strong>Bemol (♭):</strong> baja la nota un semitono.</li>
          <li><strong>Becuadro (♮):</strong> cancela una alteración anterior.</li>
          <li>La <strong>armadura</strong> al inicio indica qué notas se alteran en toda la obra.</li>
        </ul>
        <p>Al empezar, no te preocupes por todas las alteraciones: aprende primero Fa♯ y Si♭, que aparecen en las escalas de Sol y Fa.</p>`
      }
    ],
    practice: 'Escribe en un papel las notas de las líneas y de los espacios. Luego palméa un ritmo de negras y corcheas contando en voz alta.'
  },
  {
    id: 'escalas',
    title: 'Escalas y tonalidades',
    kicker: 'Técnica · 7',
    icon: 'scale',
    minutes: 5,
    summary: 'El patrón de la escala mayor, Do, Sol y Fa, y cómo practicar con metrónomo sin mecanizar.',
    sections: [
      {
        h: 'El patrón de la escala mayor',
        html: `<p>Una escala mayor sube con este patrón de distancias: <strong>tono–tono–semitono–tono–tono–tono–semitono</strong>.</p>
        <p>En Do mayor no hay alteraciones: Do–Re–Mi–Fa–Sol–La–Si–Do. Entre Mi–Fa y Si–Do hay semitonos; el resto son tonos.</p>
        <div class="tip"><strong>En la flauta:</strong> la escala de Do es ideal para memorizar el patrón de dedos «de todos a ninguno». Toca despacio y escucha cada nota.</div>`
      },
      {
        h: 'Sol mayor y Fa mayor',
        html: `<ul>
          <li><strong>Sol mayor:</strong> Sol–La–Si–Do–Re–Mi–Fa♯–Sol. Una alteración: Fa♯.</li>
          <li><strong>Fa mayor:</strong> Fa–Sol–La–Si♭–Do–Re–Mi–Fa. Una alteración: Si♭.</li>
        </ul>
        <p>Practica primero la escala ascendente, luego descendente y, por último, en articulaciones diferentes (ligada, picada, dos ligadas y dos picadas).</p>`
      },
      {
        h: 'Arpegios y saltos',
        html: `<p>El arpegio de Do mayor es Do–Mi–Sol–Do. Trabaja los saltos despacio: la posición cambia, pero el aire debe quedar estable.</p>
        <ul>
          <li>Empieza a 60 pulsaciones por minuto y sube solo cuando suene limpio.</li>
          <li>Usa el metrónomo en negras y luego en corcheas.</li>
          <li>No mires solo los dedos: escucha la afinación de cada nota.</li>
        </ul>`
      }
    ],
    practice: 'Toca la escala de Do mayor ascendente y descendente a 60 bpm. Repite con la escala de Sol mayor, cuidando el Fa♯.'
  },
  {
    id: 'articulacion',
    title: 'Articulación y fraseo',
    kicker: 'Técnica · 8',
    icon: 'tongue',
    minutes: 4,
    summary: '«Tu», «du», ligado y picado: cómo separar las notas sin cortar el aire.',
    sections: [
      {
        h: 'La lengua, no la garganta',
        html: `<p>Para separar notas se usa la lengua, pronunciando suavemente <strong>«tu»</strong> al inicio de cada una. La punta toca la zona detrás de los dientes superiores y vuelve rápido. El aire no se corta: solo se interrumpe un instante.</p>
        <ul>
          <li><strong>«Tu»:</strong> articulación normal, clara.</li>
          <li><strong>«Du»:</strong> más suave, para pasajes delicados.</li>
          <li><strong>Ligado:</strong> sin lengua; las notas se unen con el aire.</li>
          <li><strong>Picado:</strong> separación corta y limpia, sin golpear.</li>
        </ul>`
      },
      {
        h: 'Ejercicios',
        html: `<ol>
          <li>Toca Si cuatro veces: <strong>tu-tu-tu-tu</strong>, con el mismo aire.</li>
          <li>Haz lo mismo con La y Sol.</li>
          <li>Alterna ligado y picado: dos notas ligadas, dos picadas.</li>
          <li>Incrementa la velocidad solo cuando cada ataque sea claro y relajado.</li>
        </ol>
        <div class="warn"><strong>Evita:</strong> articular con la garganta («hu») o mover la mandíbula. La lengua se mueve sola, como al decir «tu».</div>`
      }
    ],
    practice: 'Toca una nota larga y articula «tu» cuatro veces por tiempo. Luego haz dos ligadas y dos picadas, sin perder el apoyo.'
  },
  {
    id: 'afinacion',
    title: 'Afinación y registros',
    kicker: 'Sonido · 9',
    icon: 'tuner',
    minutes: 5,
    summary: 'El La 440, cómo usar el afinador, por qué la flauta se desafina con la temperatura y cómo cambiar de octava.',
    sections: [
      {
        h: 'La referencia: La 440',
        html: `<p>La afinación estándar es <strong>La4 = 440 Hz</strong>. Si la nota suena alta, saca un poco la cabeza; si suena baja, métela. Los ajustes son pequeños: un milímetro cambia varios cents.</p>
        <ul>
          <li>Afina con la flauta a temperatura ambiente, después de unos minutos de sonido.</li>
          <li>El frío baja la afinación; el calor la sube.</li>
          <li>No afines solo una nota: comprueba varias (Sol, La, Do) y busca un equilibrio.</li>
        </ul>
        <div class="tip"><strong>En la app:</strong> usa el <em>Afinador</em> y mantén una nota larga. La aguja debe quedarse cerca del centro; no persigas cada vibración.</div>`
      },
      {
        h: 'Cambiar de registro',
        html: `<p>La misma posición de dedos sirve para varias octavas. Lo que cambia es la <strong>velocidad y el enfoque del aire</strong>:</p>
        <ul>
          <li>Para subir: chorro más rápido y fino, ligeramente hacia arriba; labios firmes, sin apretar.</li>
          <li>Para bajar: chorro más lento y cálido, más abierto; relaja la mandíbula.</li>
          <li>No levantes los hombros ni soples más cantidad de aire.</li>
        </ul>
        <p>Practica <strong>Do4–Do5</strong> sin mover los dedos: primero el grave, luego el agudo. Es el mejor ejercicio para sentir el cambio de aire.</p>`
      },
      {
        h: 'La llave de Mi♭',
        html: `<p>El meñique derecho suele quedarse apoyado en la llave de Mi♭ en casi todas las notas del registro grave y medio. No cambia la nota, pero estabiliza el sonido y mejora la afinación. Acostúmbrate a dejarlo allí desde el principio.</p>`
      }
    ],
    practice: 'Abre el Afinador y mantén Sol, La y Do durante 8 tiempos cada uno. Observa la aguja y corrige con el aire, no con los dedos.'
  },
  {
    id: 'errores',
    title: 'Errores frecuentes',
    kicker: 'Sonido · 10',
    icon: 'check',
    minutes: 4,
    summary: 'Los tropiezos más comunes al empezar y una checklist para cada sesión.',
    sections: [
      {
        h: 'Los diez errores más comunes',
        html: `<table class="table">
          <thead><tr><th>Error</th><th>Solución</th></tr></thead>
          <tbody>
            <tr><td>Solo sale aire, no suena</td><td>Vuelve a la cabeza sola; afina el chorro y ajusta el labio milímetro a milímetro.</td></tr>
            <tr><td>Soplar demasiado fuerte</td><td>Menos presión y chorro más fino. La flauta pide control, no fuerza.</td></tr>
            <tr><td>Hombros y manos tensos</td><td>Revisa los tres puntos de apoyo y baja los hombros.</td></tr>
            <tr><td>Apretar las llaves al montar</td><td>Sujeta por el tubo liso y gira con suavidad.</td></tr>
            <tr><td>Tocar sin articular</td><td>Inicia cada nota con la lengua diciendo «tu».</td></tr>
            <tr><td>Practicar solo canciones</td><td>Dedica 5 minutos a notas largas y sonido; luego la canción.</td></tr>
            <tr><td>Correr antes de sonar bien</td><td>Baja el tempo. La velocidad llega sola cuando el movimiento es limpio.</td></tr>
            <tr><td>No usar metrónomo</td><td>Practica al menos una escala o ejercicio con pulso externo.</td></tr>
            <tr><td>Cambiar de octava con fuerza</td><td>Chorro más rápido y fino, no más aire.</td></tr>
            <tr><td>Tocar con dolor</td><td>Para, revisa la postura y descansa. El dolor no es normal.</td></tr>
          </tbody>
        </table>`
      },
      {
        h: 'Checklist de cada sesión',
        html: `<ul class="checklist">
          <li>Flauta montada sin forzar y alineada.</li>
          <li>Postura relajada, hombros abajo.</li>
          <li>2 minutos de cabeza sola o notas largas.</li>
          <li>Un ejercicio técnico con metrónomo.</li>
          <li>Una melodía que disfrutes.</li>
          <li>1 minuto de nota larga suave para enfriar.</li>
          <li>Paño por dentro y flauta al estuche.</li>
        </ul>`
      },
      {
        h: 'Cuándo buscar un profesor',
        html: `<p>La app es una guía, no sustituye a un oído experto. Busca un profesor si el sonido no mejora después de varias semanas, si te duele alguna articulación o si quieres preparar exámenes o repertorio. Una clase quincenal puede corregir en minutos lo que solo tardarías meses en detectar.</p>`
      }
    ],
    practice: 'Elige los dos errores que más reconozcas en ti y practica hoy solo esos dos. Anota en Progreso cómo te fue.'
  }
];

/* ------------------------------------------------------------
   RUTINA DIARIA
   ------------------------------------------------------------ */
const ROUTINE = [
  {
    id: 'calentamiento',
    title: 'Calentamiento con la cabeza',
    minutes: 2,
    icon: 'embouchure',
    text: 'Solo la cabeza, tapando el extremo. Busca un sonido limpio y estable. No hace falta volumen: busca calidad.'
  },
  {
    id: 'largas',
    title: 'Notas largas',
    minutes: 4,
    icon: 'breath',
    text: 'Si, La y Sol durante 8 tiempos cada uno. Después Do5, Re5 y Mi5. Mantén el volumen y la afinación hasta el final.'
  },
  {
    id: 'cambios',
    title: 'Cambios de nota',
    minutes: 4,
    icon: 'notes',
    text: 'Alterna Si–La–Sol muy despacio. Primero ligado, luego articulado con «tu». Escucha que cada cambio sea limpio.'
  },
  {
    id: 'melodia',
    title: 'Una melodía',
    minutes: 4,
    icon: 'music',
    text: 'Toca Estrellita o la Oda a la alegría despacio. Si una nota falla, repite ese compás, no toda la pieza.'
  },
  {
    id: 'enfriamiento',
    title: 'Enfriamiento',
    minutes: 1,
    icon: 'check',
    text: 'Una nota larga y suave. Respira, baja los hombros y guarda la flauta limpia.'
  }
];

/* ------------------------------------------------------------
   EJERCICIOS
   ------------------------------------------------------------ */
const EXERCISES = [
  {
    id: 'largas',
    title: 'Notas largas',
    subtitle: 'La base del sonido',
    minutes: 5,
    level: 'Inicial',
    bpm: 60,
    description: 'Ocho tiempos por nota, sin que el sonido decaiga. Escucha la afinación y la estabilidad.',
    notes: [
      [71, 8], [69, 8], [67, 8], [72, 8], [74, 8], [76, 8]
    ],
    tip: 'Respira antes de cada nota. Si te quedas sin aire, no aprietes: divide la nota en dos respiraciones al principio.'
  },
  {
    id: 'escala-do',
    title: 'Escala de Do mayor',
    subtitle: 'Subir y bajar',
    minutes: 5,
    level: 'Inicial',
    bpm: 60,
    description: 'La escala completa en negras, ascendente y descendente. Cuida el aire en el paso al registro agudo.',
    notes: [
      [60,1],[62,1],[64,1],[65,1],[67,1],[69,1],[71,1],[72,1],[74,1],[76,1],[77,1],[79,1],[81,1],[83,1],[84,2],
      [83,1],[81,1],[79,1],[77,1],[76,1],[74,1],[72,1],[71,1],[69,1],[67,1],[65,1],[64,1],[62,1],[60,2]
    ],
    tip: 'Si el registro agudo chirría, reduce la cantidad de aire y afina el chorro. No aprietes los labios.'
  },
  {
    id: 'escala-sol',
    title: 'Escala de Sol mayor',
    subtitle: 'Con Fa♯',
    minutes: 5,
    level: 'Inicial',
    bpm: 60,
    description: 'Una alteración: Fa♯. Repite el patrón de dedos y escucha la afinación del Fa♯.',
    notes: [
      [67,1],[69,1],[71,1],[72,1],[74,1],[76,1],[78,1],[79,1],[81,1],[83,1],[84,2],
      [83,1],[81,1],[79,1],[78,1],[76,1],[74,1],[72,1],[71,1],[69,1],[67,2]
    ],
    tip: 'El Fa♯ usa la mano izquierda completa y el anular derecho. Memorízalo como «Fa + anular derecho».'
  },
  {
    id: 'arpegio',
    title: 'Arpegio de Do',
    subtitle: 'Saltos limpios',
    minutes: 4,
    level: 'Inicial',
    bpm: 60,
    description: 'Do–Mi–Sol–Do y vuelta. Trabaja la estabilidad del aire en los saltos.',
    notes: [
      [60,1],[64,1],[67,1],[72,2],[67,1],[64,1],[60,2],
      [60,1],[64,1],[67,1],[72,1],[76,1],[79,1],[84,2]
    ],
    tip: 'No mires solo los dedos: canta la nota antes de tocarla. El oído guía mejor que la memoria muscular.'
  },
  {
    id: 'octavas',
    title: 'Saltos de octava',
    subtitle: 'El aire, no la fuerza',
    minutes: 4,
    level: 'Intermedio',
    bpm: 60,
    description: 'Do4–Do5, Re4–Re5 y Mi4–Mi5 sin mover los dedos. Cambia solo la velocidad del aire.',
    notes: [
      [60,4],[72,4],[62,4],[74,4],[64,4],[76,4],
      [67,4],[79,4],[69,4],[81,4]
    ],
    tip: 'Mantén los dedos quietos. Si mueves las llaves al subir, el cambio de octava se vuelve impredecible.'
  },
  {
    id: 'articulacion',
    title: 'Articulación «tu»',
    subtitle: 'Claridad y relajación',
    minutes: 4,
    level: 'Inicial',
    bpm: 72,
    description: 'Cuatro ataques por nota. La lengua se mueve, el aire no se corta.',
    notes: [
      [71,1],[71,1],[71,1],[71,1],
      [69,1],[69,1],[69,1],[69,1],
      [67,1],[67,1],[67,1],[67,1],
      [72,1],[72,1],[72,1],[72,1]
    ],
    tip: 'Di «tu» suavemente, como si hablaras. Si suena un golpe fuerte, estás golpeando con demasiada fuerza.'
  }
];

/* ------------------------------------------------------------
   CANCIONES (dominio público / tradicionales)
   ------------------------------------------------------------ */
const SONGS = [
  {
    id: 'estrellita',
    title: 'Estrellita',
    subtitle: 'Tradicional · 6 notas',
    tempo: 84,
    level: 'Inicial',
    description: 'La melodía perfecta para las primeras semanas. Usa Do, Re, Mi, Fa, Sol y La.',
    notes: [
      [60,1],[60,1],[67,1],[67,1],[69,1],[69,1],[67,2],
      [65,1],[65,1],[64,1],[64,1],[62,1],[62,1],[60,2],
      [67,1],[67,1],[65,1],[65,1],[64,1],[64,1],[62,2],
      [67,1],[67,1],[65,1],[65,1],[64,1],[64,1],[62,2],
      [60,1],[60,1],[67,1],[67,1],[69,1],[69,1],[67,2],
      [65,1],[65,1],[64,1],[64,1],[62,1],[62,1],[60,2]
    ],
    tip: 'Toca despacio y articula cada nota. Cuando suene limpio, sube el tempo de 4 en 4.'
  },
  {
    id: 'oda',
    title: 'Oda a la alegría',
    subtitle: 'Beethoven · dominio público',
    tempo: 92,
    level: 'Inicial',
    description: 'Una melodía de ocho compases que usa la escala de Do. Ideal para practicar cambios de nota.',
    notes: [
      [64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1],
      [60,1],[60,1],[62,1],[64,1],[64,1.5],[62,0.5],[62,2],
      [64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1],
      [60,1],[60,1],[62,1],[64,1],[62,1.5],[60,0.5],[60,2]
    ],
    tip: 'La negra con puntillo + corchea del tercer compás es el primer ritmo con puntillo. Cuéntalo «1 y 2».'
  },
  {
    id: 'cumple',
    title: 'Cumpleaños feliz',
    subtitle: 'Tradicional · 5 notas',
    tempo: 100,
    level: 'Inicial',
    description: 'Usa Sol, La, Si, Do y Re. Un buen ejercicio para el paso al registro agudo.',
    notes: [
      [67,0.75],[67,0.25],[69,1],[67,1],[72,1],[71,2],
      [67,0.75],[67,0.25],[69,1],[67,1],[74,1],[72,2],
      [67,0.75],[67,0.25],[79,1],[76,1],[72,1],[71,1],[69,2],
      [77,0.75],[77,0.25],[76,1],[72,1],[74,1],[72,2]
    ],
    tip: 'La última frase sube al Fa5. Si te cuesta, tómala más lenta y no aumentes la presión del aire.'
  },
  {
    id: 'maria',
    title: 'María tenía un corderito',
    subtitle: 'Tradicional · 3 notas',
    tempo: 96,
    level: 'Inicial',
    description: 'Solo Mi, Re y Do. Perfecta para las primeras semanas y para articular «tu».',
    notes: [
      [64,1],[62,1],[60,1],[62,1],[64,1],[64,1],[64,2],
      [62,1],[62,1],[62,2],[64,1],[67,1],[67,2],
      [64,1],[62,1],[60,1],[62,1],[64,1],[64,1],[64,1],[64,1],
      [62,1],[62,1],[64,1],[62,1],[60,4]
    ],
    tip: 'Exagera la articulación al principio; después suavízala. La claridad del texto ayuda a la claridad del fraseo.'
  },
  {
    id: 'lune',
    title: 'Au clair de la lune',
    subtitle: 'Tradicional francés · dominio público',
    tempo: 88,
    level: 'Inicial',
    description: 'Una melodía tranquila con Do, Re, Mi, Sol y La. Trabaja el legato y el control del aire.',
    notes: [
      [60,1],[60,1],[60,1],[62,1],[64,2],[62,2],
      [60,1],[64,1],[62,1],[60,1],[62,1],[64,1],[60,2],
      [64,1],[64,1],[64,1],[62,1],[62,1],[62,1],
      [64,1],[67,1],[67,2],[64,1],[62,1],[60,1],[62,1],[64,1],[60,2]
    ],
    tip: 'Imagina que cantas la melodía. El legato no es soplar más: es no interrumpir el aire entre notas.'
  }
];

/* ------------------------------------------------------------
   FUENTES
   ------------------------------------------------------------ */
const SOURCES = [
  {
    title: 'Esfera Musical — Cómo tocar la flauta traversa: embocadura y primeras notas',
    url: 'https://www.esferamusical.com/viento/flauta-traversa/como-tocar-la-flauta-traversa',
    note: 'Postura, embocadura paso a paso, respiración, articulación y rutina de 15 minutos.'
  },
  {
    title: 'Esfera Musical — Notas y digitación de la flauta traversa',
    url: 'https://www.esferamusical.com/viento/flauta-traversa/notas-de-la-flauta-traversa',
    note: 'Primera y segunda octava, lectura de la partitura y trucos de memorización.'
  },
  {
    title: 'FluteTunes — Basic Flute Fingerings',
    url: 'https://www.flutetunes.com/fingerings/basic-fingerings.php',
    note: 'Digitaciones básicas del sistema Boehm para toda la familia de flautas.'
  },
  {
    title: 'The Woodwind Fingering Guide — Basic Fingering Chart for Flute and Piccolo',
    url: 'https://www.wfg.woodwind.org/flute/fl_bas_1.html',
    note: 'Referencia técnica de digitaciones por octava.'
  },
  {
    title: 'Yamaha — Fingering diagrams for the flute',
    url: 'https://www.yamaha.com/en/musical_instrument_guide/flute/play/play002.html',
    note: 'Diagramas interactivos y digitaciones alternativas.'
  },
  {
    title: 'National Flute Association — Basic Flute Fingering Chart',
    url: 'https://www.nfaonline.org/docs/default-source/membership-benefits/basic-flute-fingering-chart---for-dummies.pdf',
    note: 'Tabla imprimible de digitaciones básicas.'
  }
];
