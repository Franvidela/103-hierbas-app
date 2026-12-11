/*
 * Braille paso a paso · datos del código braille español
 *
 * Los puntos de cada signo siguen la numeración del signo generador:
 *   1 4
 *   2 5
 *   3 6
 *
 * Referencia de signografía: alfabeto braille español y signos básicos
 * (Comisión Braille Española / ONCE). El método didáctico se inspira en
 * «Ponte a Punto. Guía didáctica del braille para personas adultas» (ONCE, 2023).
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * Letras
   * ------------------------------------------------------------------ */

  const letters = {
    a: { dots: [1], series: 1, word: 'ala', hint: 'Un solo punto, el 1: arriba a la izquierda.' },
    b: { dots: [1, 2], series: 1, word: 'beso', hint: 'Puntos 1 y 2: la columna izquierda, arriba.' },
    c: { dots: [1, 4], series: 1, word: 'casa', hint: 'Puntos 1 y 4: la fila de arriba.' },
    d: { dots: [1, 4, 5], series: 1, word: 'dedo', hint: 'Puntos 1, 4 y 5: arriba y centro derecha.' },
    e: { dots: [1, 5], series: 1, word: 'ele', hint: 'Puntos 1 y 5: las dos esquinas de arriba.' },
    f: { dots: [1, 2, 4], series: 1, word: 'fila', hint: 'Puntos 1, 2 y 4: una ele invertida.' },
    g: { dots: [1, 2, 4, 5], series: 1, word: 'gato', hint: 'Puntos 1, 2, 4 y 5: el cuadrado superior completo.' },
    h: { dots: [1, 2, 5], series: 1, word: 'hola', hint: 'Puntos 1, 2 y 5.' },
    i: { dots: [2, 4], series: 1, word: 'hilo', hint: 'Puntos 2 y 4: una diagonal.' },
    j: { dots: [2, 4, 5], series: 1, word: 'ojo', hint: 'Puntos 2, 4 y 5.' },

    k: { dots: [1, 3], series: 2, word: 'kilo', hint: 'Puntos 1 y 3: la columna izquierda, arriba y abajo.' },
    l: { dots: [1, 2, 3], series: 2, word: 'ala', hint: 'Puntos 1, 2 y 3: toda la columna izquierda.' },
    m: { dots: [1, 3, 4], series: 2, word: 'mimo', hint: 'Puntos 1, 3 y 4.' },
    n: { dots: [1, 3, 4, 5], series: 2, word: 'mano', hint: 'Puntos 1, 3, 4 y 5.' },
    ñ: { dots: [1, 2, 4, 5, 6], series: 3, word: 'niño', hint: 'Como la n, más el punto 6.' },
    o: { dots: [1, 3, 5], series: 2, word: 'ola', hint: 'Puntos 1, 3 y 5.' },
    p: { dots: [1, 2, 3, 4], series: 2, word: 'pipa', hint: 'Puntos 1, 2, 3 y 4.' },
    q: { dots: [1, 2, 3, 4, 5], series: 2, word: 'queso', hint: 'Puntos 1, 2, 3, 4 y 5.' },
    r: { dots: [1, 2, 3, 5], series: 2, word: 'pera', hint: 'Puntos 1, 2, 3 y 5.' },
    s: { dots: [2, 3, 4], series: 2, word: 'mesa', hint: 'Puntos 2, 3 y 4.' },
    t: { dots: [2, 3, 4, 5], series: 2, word: 'tela', hint: 'Puntos 2, 3, 4 y 5.' },

    u: { dots: [1, 3, 6], series: 3, word: 'uva', hint: 'Puntos 1, 3 y 6.' },
    v: { dots: [1, 2, 3, 6], series: 3, word: 'vino', hint: 'Puntos 1, 2, 3 y 6.' },
    w: { dots: [2, 4, 5, 6], series: 3, word: 'kiwi', hint: 'Puntos 2, 4, 5 y 6. Es una letra añadida para palabras extranjeras.' },
    x: { dots: [1, 3, 4, 6], series: 3, word: 'taxi', hint: 'Puntos 1, 3, 4 y 6.' },
    y: { dots: [1, 3, 4, 5, 6], series: 3, word: 'rayo', hint: 'Puntos 1, 3, 4, 5 y 6.' },
    z: { dots: [1, 3, 5, 6], series: 3, word: 'zumo', hint: 'Puntos 1, 3, 5 y 6.' },

    'á': { dots: [1, 2, 3, 5, 6], series: 4, word: 'mamá', hint: 'Como la a, más los puntos 3 y 6.' },
    'é': { dots: [2, 3, 4, 6], series: 4, word: 'café', hint: 'Puntos 2, 3, 4 y 6.' },
    'í': { dots: [3, 4], series: 4, word: 'día', hint: 'Puntos 3 y 4.' },
    'ó': { dots: [3, 4, 6], series: 4, word: 'ratón', hint: 'Puntos 3, 4 y 6.' },
    'ú': { dots: [2, 3, 4, 5, 6], series: 4, word: 'menú', hint: 'Puntos 2, 3, 4, 5 y 6.' },
    'ü': { dots: [1, 2, 5, 6], series: 4, word: 'pingüino', hint: 'Puntos 1, 2, 5 y 6.' }
  };

  /* ------------------------------------------------------------------ *
   * Signos
   * ------------------------------------------------------------------ */

  const signs = {
    mayuscula: {
      label: 'Mayúscula', short: 'mayúscula', dots: [4, 6],
      hint: 'Puntos 4 y 6. Se escribe antes de la letra que va en mayúscula.',
      sample: 'Ana', intro: 'El signo de mayúscula se coloca delante de la letra: primero los puntos 4 y 6, después la letra.'
    },
    numero: {
      label: 'Número', short: 'número', dots: [3, 4, 5, 6],
      hint: 'Puntos 3, 4, 5 y 6. Se escribe una sola vez antes de la cifra.',
      sample: '2026', intro: 'El signo de número abre el modo numérico. Después, las letras de la a a la j valen del 1 al 0.'
    },
    punto: {
      label: 'Punto', short: 'punto', dots: [3],
      hint: 'Punto 3, abajo a la izquierda.',
      sample: 'Hola.', intro: 'El punto final es una sola celda con el punto 3. No lleva ningún signo delante.'
    },
    coma: {
      label: 'Coma', short: 'coma', dots: [2],
      hint: 'Punto 2, en el centro de la columna izquierda.',
      sample: 'Sí, gracias.', intro: 'La coma es el punto 2. Está un escalón por encima del punto final.'
    },
    dos_puntos: {
      label: 'Dos puntos', short: 'dos puntos', dots: [2, 5],
      hint: 'Puntos 2 y 5, los dos del centro.',
      sample: 'Tienes dos opciones: sí o no.', intro: 'Los dos puntos son los puntos 2 y 5. Anuncian una enumeración o una explicación.'
    },
    interrogacion: {
      label: 'Interrogación', short: 'interrogación', dots: [2, 6],
      hint: 'Puntos 2 y 6.',
      sample: '¿Qué tal?', intro: 'En español, la apertura y el cierre de la interrogación comparten la misma celda: puntos 2 y 6.'
    },
    exclamacion: {
      label: 'Exclamación', short: 'exclamación', dots: [2, 3, 5],
      hint: 'Puntos 2, 3 y 5.',
      sample: '¡Hola!', intro: 'La exclamación son los puntos 2, 3 y 5. La apertura y el cierre se escriben igual.'
    },
    comillas: {
      label: 'Comillas', short: 'comillas', dots: [2, 3, 6],
      hint: 'Puntos 2, 3 y 6.',
      sample: 'Dijo "hola".', intro: 'Las comillas son los puntos 2, 3 y 6. Se colocan al principio y al final de lo citado.'
    },
    guion: {
      label: 'Guion', short: 'guion', dots: [3, 6],
      hint: 'Puntos 3 y 6.',
      sample: '1809-1852', intro: 'El guion son los puntos 3 y 6. También separa fechas y palabras compuestas.'
    }
  };

  /* ------------------------------------------------------------------ *
   * Números
   * ------------------------------------------------------------------ */

  const numbers = [
    { n: '1', letter: 'a', dots: [1] },
    { n: '2', letter: 'b', dots: [1, 2] },
    { n: '3', letter: 'c', dots: [1, 4] },
    { n: '4', letter: 'd', dots: [1, 4, 5] },
    { n: '5', letter: 'e', dots: [1, 5] },
    { n: '6', letter: 'f', dots: [1, 2, 4] },
    { n: '7', letter: 'g', dots: [1, 2, 4, 5] },
    { n: '8', letter: 'h', dots: [1, 2, 5] },
    { n: '9', letter: 'i', dots: [2, 4] },
    { n: '0', letter: 'j', dots: [2, 4, 5] }
  ];

  /* ------------------------------------------------------------------ *
   * Palabras para leer y dictar
   * ------------------------------------------------------------------ */

  const words = [
    'ala', 'ama', 'mama', 'mamá', 'papá', 'mapa', 'masa', 'mesa', 'misa', 'casa',
    'cama', 'sala', 'tela', 'tele', 'mal', 'mar', 'mes', 'sol', 'oso', 'ola',
    'ojo', 'luna', 'lana', 'nube', 'dedo', 'dado', 'duna', 'rata', 'rana', 'rama',
    'pera', 'pino', 'pila', 'sopa', 'tomate', 'patata', 'camisa', 'maleta', 'paloma',
    'pelota', 'camino', 'comida', 'medicina', 'boca', 'beso', 'bala', 'bata', 'bomba',
    'fila', 'fama', 'foto', 'fiesta', 'faro', 'gato', 'goma', 'mago', 'gota', 'gente',
    'amigo', 'hola', 'hilo', 'humo', 'hada', 'helado', 'caja', 'juego', 'jirafa', 'rojo',
    'kilo', 'koala', 'queso', 'quita', 'paquete', 'vino', 'vida', 'uva', 'ave', 'nueva',
    'verde', 'taxi', 'boxeo', 'examen', 'yo', 'rayo', 'yema', 'mayo', 'playa', 'zapato',
    'pozo', 'taza', 'zumo', 'cabeza', 'wifi', 'kiwi', 'web', 'niño', 'año', 'mañana',
    'muñeca', 'piña', 'café', 'bebé', 'césped', 'médico', 'sí', 'mío', 'día', 'país',
    'río', 'tía', 'corazón', 'ratón', 'camión', 'canción', 'limón', 'sillón', 'tú',
    'menú', 'baúl', 'único', 'música', 'pingüino', 'vergüenza'
  ];

  /* ------------------------------------------------------------------ *
   * Lecciones
   * ------------------------------------------------------------------ */

  const worlds = [
    {
      id: 'vocales', title: 'Las vocales', eyebrow: 'Mundo 1',
      subtitle: 'La base del código: cinco letras, cinco formas de empezar.',
      color: 'ochre'
    },
    {
      id: 'palabras', title: 'Primeras palabras', eyebrow: 'Mundo 2',
      subtitle: 'Con las vocales y ocho consonantes ya puedes leer y escribir.',
      color: 'green'
    },
    {
      id: 'alfabeto', title: 'Todo el alfabeto', eyebrow: 'Mundo 3',
      subtitle: 'Completa las 27 letras del braille español, de la c a la ñ.',
      color: 'blue'
    },
    {
      id: 'tildes', title: 'Tildes y diéresis', eyebrow: 'Mundo 4',
      subtitle: 'Las vocales acentuadas y la ü tienen su propia celda.',
      color: 'plum'
    },
    {
      id: 'signos', title: 'Signos y números', eyebrow: 'Mundo 5',
      subtitle: 'Mayúsculas, cifras y puntuación para escribir de verdad.',
      color: 'clay'
    }
  ];

  const lessons = [
    /* Vocales */
    {
      id: 'a', world: 'vocales', kind: 'letter', ch: 'a', title: 'La letra a',
      intro: 'Empezamos por la a. Tiene un solo punto, el 1, en la esquina superior izquierda del cajetín.',
      words: ['a'], sample: 'ala'
    },
    {
      id: 'e', world: 'vocales', kind: 'letter', ch: 'e', title: 'La letra e',
      intro: 'La e son los puntos 1 y 5: las dos esquinas de arriba. Fíjate en el hueco del centro.',
      words: ['e'], sample: 'ele'
    },
    {
      id: 'i', world: 'vocales', kind: 'letter', ch: 'i', title: 'La letra i',
      intro: 'La i son los puntos 2 y 4. Están en diagonal, uno en cada columna.',
      words: ['i'], sample: 'hilo'
    },
    {
      id: 'o', world: 'vocales', kind: 'letter', ch: 'o', title: 'La letra o',
      intro: 'La o son los puntos 1, 3 y 5. Es como un triángulo: arriba izquierda, abajo izquierda y centro derecha.',
      words: ['o'], sample: 'ola'
    },
    {
      id: 'u', world: 'vocales', kind: 'letter', ch: 'u', title: 'La letra u',
      intro: 'La u son los puntos 1, 3 y 6. Tiene los dos puntos de la izquierda y el de abajo a la derecha.',
      words: ['u'], sample: 'uva'
    },

    /* Primeras palabras */
    {
      id: 'm', world: 'palabras', kind: 'letter', ch: 'm', title: 'La letra m',
      intro: 'La m son los puntos 1, 3 y 4. Con la m y las vocales ya puedes escribir «mimo» y «mama».',
      words: ['mimo', 'mama', 'momia']
    },
    {
      id: 'p', world: 'palabras', kind: 'letter', ch: 'p', title: 'La letra p',
      intro: 'La p son los puntos 1, 2, 3 y 4. Es la primera letra de «pipa» y «mapa».',
      words: ['pipa', 'mapa', 'pompa']
    },
    {
      id: 'l', world: 'palabras', kind: 'letter', ch: 'l', title: 'La letra l',
      intro: 'La l ocupa toda la columna izquierda: puntos 1, 2 y 3. Ya puedes leer «pala» y «ola».',
      words: ['pala', 'ola', 'miel']
    },
    {
      id: 's', world: 'palabras', kind: 'letter', ch: 's', title: 'La letra s',
      intro: 'La s son los puntos 2, 3 y 4. Con ella aparecen «mesa», «sopa» y «sala».',
      words: ['mesa', 'sopa', 'sala']
    },
    {
      id: 't', world: 'palabras', kind: 'letter', ch: 't', title: 'La letra t',
      intro: 'La t son los puntos 2, 3, 4 y 5. Es la última letra de la segunda serie.',
      words: ['tela', 'tele', 'tomate']
    },
    {
      id: 'n', world: 'palabras', kind: 'letter', ch: 'n', title: 'La letra n',
      intro: 'La n son los puntos 1, 3, 4 y 5. Se parece a la m, pero con el punto 5 añadido.',
      words: ['nena', 'mano', 'mono']
    },
    {
      id: 'd', world: 'palabras', kind: 'letter', ch: 'd', title: 'La letra d',
      intro: 'La d son los puntos 1, 4 y 5. Es la primera letra de «dedo» y «dado».',
      words: ['dedo', 'dado', 'nudo']
    },
    {
      id: 'r', world: 'palabras', kind: 'letter', ch: 'r', title: 'La letra r',
      intro: 'La r son los puntos 1, 2, 3 y 5. Con ella cierras el mundo de las primeras palabras.',
      words: ['pera', 'muro', 'rama']
    },

    /* Alfabeto */
    {
      id: 'c', world: 'alfabeto', kind: 'letter', ch: 'c', title: 'La letra c',
      intro: 'La c son los puntos 1 y 4: solo la fila de arriba. Es la primera letra de «casa».',
      words: ['casa', 'cama', 'copa']
    },
    {
      id: 'b', world: 'alfabeto', kind: 'letter', ch: 'b', title: 'La letra b',
      intro: 'La b son los puntos 1 y 2, la columna izquierda de arriba. No la confundas con la c.',
      words: ['boca', 'beso', 'nube']
    },
    {
      id: 'f', world: 'alfabeto', kind: 'letter', ch: 'f', title: 'La letra f',
      intro: 'La f son los puntos 1, 2 y 4. Es como una ele invertida.',
      words: ['fila', 'fama', 'foto']
    },
    {
      id: 'g', world: 'alfabeto', kind: 'letter', ch: 'g', title: 'La letra g',
      intro: 'La g son los puntos 1, 2, 4 y 5: el cuadrado superior completo. Es la primera letra de «gato».',
      words: ['gato', 'goma', 'mago']
    },
    {
      id: 'h', world: 'alfabeto', kind: 'letter', ch: 'h', title: 'La letra h',
      intro: 'La h son los puntos 1, 2 y 5. Con ella se escribe «hola» y «hilo».',
      words: ['hola', 'hilo', 'humo']
    },
    {
      id: 'j', world: 'alfabeto', kind: 'letter', ch: 'j', title: 'La letra j',
      intro: 'La j son los puntos 2, 4 y 5. Es la primera letra de «juego» y «jirafa».',
      words: ['juego', 'caja', 'ojo']
    },
    {
      id: 'k', world: 'alfabeto', kind: 'letter', ch: 'k', title: 'La letra k',
      intro: 'La k son los puntos 1 y 3: la columna izquierda, arriba y abajo. Aparece en «kilo» y «koala».',
      words: ['kilo', 'koala']
    },
    {
      id: 'q', world: 'alfabeto', kind: 'letter', ch: 'q', title: 'La letra q',
      intro: 'La q son los puntos 1, 2, 3, 4 y 5. Casi siempre va seguida de u: «queso», «quita».',
      words: ['queso', 'quita', 'paquete']
    },
    {
      id: 'v', world: 'alfabeto', kind: 'letter', ch: 'v', title: 'La letra v',
      intro: 'La v son los puntos 1, 2, 3 y 6. Es la primera letra de «vino» y «vida».',
      words: ['vino', 'vida', 'uva']
    },
    {
      id: 'x', world: 'alfabeto', kind: 'letter', ch: 'x', title: 'La letra x',
      intro: 'La x son los puntos 1, 3, 4 y 6. Aparece en «taxi» y «examen».',
      words: ['taxi', 'boxeo', 'examen']
    },
    {
      id: 'y', world: 'alfabeto', kind: 'letter', ch: 'y', title: 'La letra y',
      intro: 'La y son los puntos 1, 3, 4, 5 y 6. Puede ser letra o palabra: «y», «yo», «rayo».',
      words: ['yo', 'rayo', 'yema']
    },
    {
      id: 'z', world: 'alfabeto', kind: 'letter', ch: 'z', title: 'La letra z',
      intro: 'La z son los puntos 1, 3, 5 y 6. Es la primera letra de «zapato» y «zumo».',
      words: ['zapato', 'pozo', 'taza']
    },
    {
      id: 'w', world: 'alfabeto', kind: 'letter', ch: 'w', title: 'La letra w',
      intro: 'La w son los puntos 2, 4, 5 y 6. Es una letra añadida para palabras extranjeras: «wifi», «kiwi».',
      words: ['wifi', 'kiwi', 'web']
    },
    {
      id: 'ñ', world: 'alfabeto', kind: 'letter', ch: 'ñ', title: 'La letra ñ',
      intro: 'La ñ es como la n más el punto 6: puntos 1, 2, 4, 5 y 6. Es la letra de «niño» y «mañana».',
      words: ['niño', 'año', 'mañana']
    },

    /* Tildes */
    {
      id: 'á', world: 'tildes', kind: 'letter', ch: 'á', title: 'La letra á',
      intro: 'La á es como la a, pero con los puntos 3 y 6 añadidos: puntos 1, 2, 3, 5 y 6.',
      words: ['mamá', 'papá', 'está']
    },
    {
      id: 'é', world: 'tildes', kind: 'letter', ch: 'é', title: 'La letra é',
      intro: 'La é son los puntos 2, 3, 4 y 6. Es la tilde de «café» y «bebé».',
      words: ['café', 'bebé', 'césped']
    },
    {
      id: 'í', world: 'tildes', kind: 'letter', ch: 'í', title: 'La letra í',
      intro: 'La í son los puntos 3 y 4. Es la tilde de «día» y «mío».',
      words: ['sí', 'mío', 'día']
    },
    {
      id: 'ó', world: 'tildes', kind: 'letter', ch: 'ó', title: 'La letra ó',
      intro: 'La ó son los puntos 3, 4 y 6. Aparece en «ratón» y «corazón».',
      words: ['ratón', 'corazón', 'limón']
    },
    {
      id: 'ú', world: 'tildes', kind: 'letter', ch: 'ú', title: 'La letra ú',
      intro: 'La ú son los puntos 2, 3, 4, 5 y 6. Es la tilde de «menú» y «baúl».',
      words: ['tú', 'menú', 'baúl']
    },
    {
      id: 'ü', world: 'tildes', kind: 'letter', ch: 'ü', title: 'La letra ü',
      intro: 'La ü son los puntos 1, 2, 5 y 6. La llevan «pingüino» y «vergüenza».',
      words: ['pingüino', 'vergüenza']
    },

    /* Signos */
    {
      id: 'mayuscula', world: 'signos', kind: 'sign', sign: 'mayuscula', title: 'El signo de mayúscula',
      intro: signs.mayuscula.intro, words: [], sample: 'Ana'
    },
    {
      id: 'numero', world: 'signos', kind: 'sign', sign: 'numero', title: 'El signo de número',
      intro: signs.numero.intro, words: [], sample: '2026'
    },
    {
      id: 'punto', world: 'signos', kind: 'sign', sign: 'punto', title: 'El punto',
      intro: signs.punto.intro, words: [], sample: 'Hola.'
    },
    {
      id: 'coma', world: 'signos', kind: 'sign', sign: 'coma', title: 'La coma',
      intro: signs.coma.intro, words: [], sample: 'Sí, gracias.'
    },
    {
      id: 'dos_puntos', world: 'signos', kind: 'sign', sign: 'dos_puntos', title: 'Los dos puntos',
      intro: signs.dos_puntos.intro, words: [], sample: 'Tienes dos opciones: sí o no.'
    },
    {
      id: 'interrogacion', world: 'signos', kind: 'sign', sign: 'interrogacion', title: 'La interrogación',
      intro: signs.interrogacion.intro, words: [], sample: '¿Qué tal?'
    },
    {
      id: 'exclamacion', world: 'signos', kind: 'sign', sign: 'exclamacion', title: 'La exclamación',
      intro: signs.exclamacion.intro, words: [], sample: '¡Hola!'
    },
    {
      id: 'comillas', world: 'signos', kind: 'sign', sign: 'comillas', title: 'Las comillas',
      intro: signs.comillas.intro, words: [], sample: 'Dijo "hola".'
    },
    {
      id: 'guion', world: 'signos', kind: 'sign', sign: 'guion', title: 'El guion',
      intro: signs.guion.intro, words: [], sample: '1809-1852'
    }
  ];

  /* ------------------------------------------------------------------ *
   * Textos para la fase de afianzamiento
   * ------------------------------------------------------------------ */

  const texts = [
    {
      id: 'luis',
      title: 'Luis Braille',
      level: 1,
      body: 'Luis Braille nació en Francia en 1809. A los tres años perdió la vista en un accidente. Estudió en una escuela para personas ciegas y allí conoció un sistema de puntos en relieve. Con quince años lo mejoró y creó el código que hoy lleva su nombre. El braille permite leer con los dedos, escribir cartas, tomar notas y acceder a la cultura. Es un sistema vivo: se adapta a cada lengua y a cada necesidad.'
    },
    {
      id: 'casa',
      title: 'El braille en casa',
      level: 1,
      body: 'En casa hay muchos objetos que se pueden etiquetar en braille: el frasco de la medicina, el paquete de arroz, el mando de la televisión o la ropa del armario. Una etiqueta pequeña evita confusiones y da autonomía. También se puede escribir la lista de la compra o el número de teléfono de una amiga. Lo importante es empezar por lo que se usa todos los días.'
    },
    {
      id: 'mercado',
      title: 'Un día en el mercado',
      level: 2,
      body: 'Ana va al mercado con su lista en braille. Primero compra tomates y patatas. Después pregunta por el precio del queso. El vendedor le enseña la etiqueta y ella la lee con los dedos. Al final, guarda el ticket en el bolsillo y vuelve a casa. «Hoy he comprado todo yo sola», piensa. Es una frase pequeña, pero para ella significa mucho.'
    },
    {
      id: 'receta',
      title: 'Sopa de lentejas',
      level: 2,
      body: 'Ingredientes: lentejas, una cebolla, dos zanahorias, aceite, sal y agua. Primero se lavan las lentejas. Después se pelan la cebolla y las zanahorias y se cortan en trozos pequeños. Se pone todo en una olla con agua y un poco de aceite. Se cocina a fuego lento durante treinta minutos. Al final se prueba y se añade sal. Se sirve caliente.'
    }
  ];

  /* ------------------------------------------------------------------ *
   * Glosario (síntesis propia a partir de la guía)
   * ------------------------------------------------------------------ */

  const glossary = [
    { t: 'Cajetín', d: 'También llamado celdilla. Espacio donde se sitúan los seis puntos en relieve, en dos columnas de tres. Mide unos 5 mm de alto por 2,5 mm de ancho.' },
    { t: 'Signo generador', d: 'Los seis puntos numerados del 1 al 6 que sirven de base a todas las combinaciones braille. Se numeran de arriba abajo y de izquierda a derecha.' },
    { t: 'Macrobraille', d: 'Braille ampliado. Se usa al principio para percibir mejor la disposición de los puntos y pasar después al tamaño normal.' },
    { t: 'Coordinación bimanual', d: 'Uso conjunto y coordinado de las dos manos para leer o escribir.' },
    { t: 'Coordinación digital', d: 'Uso independiente y simultáneo de los distintos dedos de la mano.' },
    { t: 'Discriminación táctil', d: 'Capacidad de distinguir diferencias finas de relieve, textura o forma con las yemas de los dedos.' },
    { t: 'Exploración sistemática', d: 'Recorrer una lámina o un texto siguiendo un orden: de arriba abajo, de izquierda a derecha y, si hace falta, en círculos.' },
    { t: 'Lectura bimanual', d: 'Técnica en la que los dos índices recorren la línea; la mano derecha avanza y la izquierda sirve de referencia y se prepara para la línea siguiente.' },
    { t: 'Regleta positiva', d: 'Regleta para escribir braille con punzón. Se escribe de izquierda a derecha y el papel se coloca por detrás.' },
    { t: 'Pauta o regleta negativa', d: 'Regleta en la que se escribe de derecha a izquierda y los puntos quedan en espejo, porque el papel se lee por el otro lado.' },
    { t: 'Máquina Perkins', d: 'Máquina mecánica de escribir braille. Tiene seis teclas, espaciador, cambio de línea, retroceso y timbre de fin de línea.' },
    { t: 'Línea braille', d: 'Dispositivo electrónico con celdas que muestran en relieve lo que aparece en un móvil u ordenador. Permite leer y escribir.' },
    { t: 'Dymo braille', d: 'Rotuladora que imprime etiquetas en relieve. Sirve para marcar alimentos, productos de limpieza o prendas.' },
    { t: 'Lectura fácil', d: 'Conjunto de pautas para redactar y maquetar textos comprensibles. En braille incluye buen interlineado e impresión a una cara.' },
    { t: 'Tiflotecnología', d: 'Tecnología y recursos adaptados para personas con discapacidad visual: línea braille, lectores de pantalla, magnificadores…' },
    { t: 'Club Braille', d: 'Espacio de encuentro de lectores de braille para compartir actividades, lecturas y experiencias.' },
    { t: 'GOLD', d: 'Gestor ONCE de libros digitales. Aplicación móvil para descargar y leer libros en formato Daisy.' },
    { t: 'Ergonomía', d: 'Postura y condiciones de trabajo que permiten leer y escribir cómodamente, sin tensiones ni malos hábitos.' }
  ];

  /* ------------------------------------------------------------------ *
   * Consejos de la fase de prerrequisitos
   * ------------------------------------------------------------------ */

  const tips = [
    { t: 'Postura', d: 'Apoya los antebrazos sobre la mesa, con las manos relajadas y el papel perpendicular al cuerpo. La silla debe permitir que los pies toquen el suelo.' },
    { t: 'Manos', d: 'Mantén las manos extendidas, una junto a otra, y apoya las yemas sin presionar. El braille se lee con un tacto ligero, no con fuerza.' },
    { t: 'Calentamiento', d: 'Antes de leer, frota las manos para entrar en calor y abre y cierra los dedos varias veces. Unos segundos bastan.' },
    { t: 'Exploración', d: 'Recorre el cajetín siempre en el mismo orden: de arriba abajo y de izquierda a derecha. Así el dedo aprende a situarse.' },
    { t: 'Paciencia', d: 'Cada persona tiene su ritmo. La guía recomienda un curso completo, con sesiones semanales, sin cerrar el calendario antes de tiempo.' },
    { t: 'Sentido', d: 'Desde las primeras letras, forma palabras con significado. El cerebro recuerda mejor lo que tiene sentido y lo que se usa.' },
    { t: 'Refuerzo', d: 'Celebra los pequeños avances. Un aprendizaje asociado a una situación agradable se consolida mejor.' },
    { t: 'Generalización', d: 'Etiqueta objetos de casa, lee prospectos y carteles. El objetivo es usar el braille en la vida diaria, no solo en el aula.' }
  ];

  /* ------------------------------------------------------------------ *
   * Exportar
   * ------------------------------------------------------------------ */

  window.BRAILLE_DATA = {
    letters,
    signs,
    numbers,
    words,
    worlds,
    lessons,
    texts,
    glossary,
    tips,
    capitalSign: [4, 6],
    numberSign: [3, 4, 5, 6],
    series: [
      { id: 1, title: 'Primera serie', dots: '1, 2, 4, 5', letters: 'a b c d e f g h i j' },
      { id: 2, title: 'Segunda serie', dots: '1, 2, 3, 4, 5', letters: 'k l m n o p q r s t' },
      { id: 3, title: 'Tercera serie', dots: '1, 2, 3, 4, 5, 6', letters: 'u v w x y z y la ñ' },
      { id: 4, title: 'Tildes y diéresis', dots: 'Combinaciones propias', letters: 'á é í ó ú ü' }
    ]
  };
})();
