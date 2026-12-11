/*
 * Morse paso a paso · Datos
 *
 * Código morse internacional (ITU-R M.1677-1) con las extensiones
 * españolas CH (----) y Ñ (--.--). El alfabeto fonético y las señales Q
 * provienen del PDF «CODIGOS» (cortesía de XE1GXI Fco. Javier Gutiérrez).
 */
window.MORSE_DATA = (function () {
  'use strict';

  const letters = [
    { ch: 'A', code: '.-', phonetic: 'ALPHA', say: 'AL-fa', tip: 'Punto y raya: la vocal más corta después de E.' },
    { ch: 'B', code: '-...', phonetic: 'BRAVO', say: 'BRA-vo', tip: 'Una raya y tres puntos: abre con fuerza y se apaga.' },
    { ch: 'C', code: '-.-.', phonetic: 'CHARLIE', say: 'CHAR-li', tip: 'Raya, punto, raya, punto: un ritmo que va y viene.' },
    { ch: 'CH', code: '----', phonetic: '', say: '', tip: 'Cuatro rayas. En morse español, CH es un solo signo.' },
    { ch: 'D', code: '-..', phonetic: 'DELTA', say: 'DEL-ta', tip: 'Raya y dos puntos: como una D mayúscula abierta.' },
    { ch: 'E', code: '.', phonetic: 'ECHO', say: 'E-co', tip: 'Un solo punto: la letra más corta y frecuente.' },
    { ch: 'F', code: '..-.', phonetic: 'FOXTROT', say: 'FOX-trot', tip: 'Dos puntos, raya, punto: sube, baja y vuelve.' },
    { ch: 'G', code: '--.', phonetic: 'GOLF', say: 'GOLF', tip: 'Dos rayas y un punto: termina con un golpe seco.' },
    { ch: 'H', code: '....', phonetic: 'HOTEL', say: 'ho-TEL', tip: 'Cuatro puntos seguidos: el ritmo más rápido.' },
    { ch: 'I', code: '..', phonetic: 'INDIA', say: 'IN-dia', tip: 'Dos puntos: tan breve como un parpadeo.' },
    { ch: 'J', code: '.---', phonetic: 'JULIET', say: 'YU-liet', tip: 'Un punto y tres rayas: despega y se alarga.' },
    { ch: 'K', code: '-.-', phonetic: 'KILO', say: 'KI-lo', tip: 'Raya, punto, raya: el sonido de «OK» sin vocales.' },
    { ch: 'L', code: '.-..', phonetic: 'LIMA', say: 'LI-ma', tip: 'Punto, raya y dos puntos: una raya entre puntos.' },
    { ch: 'M', code: '--', phonetic: 'MIKE', say: 'MAIK', tip: 'Dos rayas: grave y sostenido.' },
    { ch: 'N', code: '-.', phonetic: 'NOVEMBER', say: 'no-VEM-ber', tip: 'Raya y punto: la mitad de una M.' },
    { ch: 'Ñ', code: '--.--', phonetic: '', say: '', tip: 'Dos rayas, punto y dos rayas: la tilde en morse.' },
    { ch: 'O', code: '---', phonetic: 'OSCAR', say: 'OS-car', tip: 'Tres rayas: largo, redondo y profundo.' },
    { ch: 'P', code: '.--.', phonetic: 'PAPA', say: 'pa-PÁ', tip: 'Punto, dos rayas, punto: un cerco.' },
    { ch: 'Q', code: '--.-', phonetic: 'QUEBEC', say: 'ke-BEK', tip: 'Dos rayas, punto, raya: la Q de «¿qué?».' },
    { ch: 'R', code: '.-.', phonetic: 'ROMEO', say: 'ro-ME-o', tip: 'Punto, raya, punto: simétrico y fácil de reconocer.' },
    { ch: 'S', code: '...', phonetic: 'SIERRA', say: 'si-E-rra', tip: 'Tres puntos: el famoso SOS empieza aquí.' },
    { ch: 'T', code: '-', phonetic: 'TANGO', say: 'TAN-go', tip: 'Una sola raya: la otra letra más frecuente.' },
    { ch: 'U', code: '..-', phonetic: 'UNIFORM', say: 'YU-ni-form', tip: 'Dos puntos y una raya: termina hacia arriba.' },
    { ch: 'V', code: '...-', phonetic: 'VICTOR', say: 'VIK-tor', tip: 'Tres puntos y una raya: como la V de victoria.' },
    { ch: 'W', code: '.--', phonetic: 'WHISKEY', say: 'WIS-ki', tip: 'Punto y dos rayas: empieza suave y se ensancha.' },
    { ch: 'X', code: '-..-', phonetic: 'X-RAY', say: 'EKS-rei', tip: 'Raya, dos puntos, raya: una cruz.' },
    { ch: 'Y', code: '-.--', phonetic: 'YANKEE', say: 'YAN-ki', tip: 'Raya, punto y dos rayas: una Y dibujada.' },
    { ch: 'Z', code: '--..', phonetic: 'ZULU', say: 'SU-lu', tip: 'Dos rayas y dos puntos: cierra con dos toques.' }
  ];

  const digits = [
    { ch: '0', code: '-----', tip: 'Cinco rayas: el número más largo.' },
    { ch: '1', code: '.----', tip: 'Un punto y cuatro rayas.' },
    { ch: '2', code: '..---', tip: 'Dos puntos y tres rayas.' },
    { ch: '3', code: '...--', tip: 'Tres puntos y dos rayas.' },
    { ch: '4', code: '....-', tip: 'Cuatro puntos y una raya.' },
    { ch: '5', code: '.....', tip: 'Cinco puntos: justo en el centro.' },
    { ch: '6', code: '-....', tip: 'Una raya y cuatro puntos.' },
    { ch: '7', code: '--...', tip: 'Dos rayas y tres puntos.' },
    { ch: '8', code: '---..', tip: 'Tres rayas y dos puntos.' },
    { ch: '9', code: '----.', tip: 'Cuatro rayas y un punto.' }
  ];

  const punctuation = [
    { ch: '.', name: 'Punto', code: '.-.-.-', tip: 'Punto, raya, punto, raya, punto, raya.' },
    { ch: ',', name: 'Coma', code: '--..--', tip: 'Dos rayas, dos puntos, dos rayas.' },
    { ch: '?', name: 'Interrogación', code: '..--..', tip: 'Dos puntos, dos rayas, dos puntos.' },
    { ch: '/', name: 'Barra', code: '-..-.', tip: 'Raya, dos puntos, raya, punto.' },
    { ch: '@', name: 'Arroba', code: '.--.-.', tip: 'Punto, dos rayas, punto, raya, punto. Se añadió a la norma en 2004.' },
    { ch: '"', name: 'Comillas', code: '.-..-.', tip: 'Punto, raya, dos puntos, raya, punto.' },
    { ch: "'", name: 'Apóstrofo', code: '.----.', tip: 'Un punto, cuatro rayas y un punto.' },
    { ch: '!', name: 'Exclamación', code: '-.-.--', tip: 'Raya, punto, raya, punto, dos rayas. Convención no oficial (KW).' },
    { ch: '(', name: 'Paréntesis izquierdo', code: '-.--.', tip: 'Raya, punto, dos rayas, punto.' },
    { ch: ')', name: 'Paréntesis derecho', code: '-.--.-', tip: 'Raya, punto, dos rayas, punto, raya.' },
    { ch: ':', name: 'Dos puntos', code: '---...', tip: 'Tres rayas y tres puntos.' },
    { ch: ';', name: 'Punto y coma', code: '-.-.-.', tip: 'Raya, punto, raya, punto, raya, punto.' },
    { ch: '=', name: 'Igual', code: '-...-', tip: 'Raya, tres puntos, raya.' },
    { ch: '+', name: 'Más', code: '.-.-.', tip: 'Punto, raya, punto, raya, punto.' },
    { ch: '-', name: 'Guion', code: '-....-', tip: 'Raya, cuatro puntos, raya.' },
    { ch: '_', name: 'Guion bajo', code: '..--.-', tip: 'Dos puntos, dos rayas, punto, raya.' },
    { ch: '$', name: 'Dólar', code: '...-..-', tip: 'Tres puntos, raya, dos puntos, raya. Convención no oficial.' },
    { ch: '&', name: 'Ampersand', code: '.-...', tip: 'Punto, raya, tres puntos. También es el prosigno AS (espera).' }
  ];

  const prosigns = [
    { ch: 'SOS', name: 'Socorro', code: '...---...', tip: 'Se envía sin pausas entre letras: es una sola señal de socorro.' },
    { ch: 'AR', name: 'Fin del mensaje', code: '.-.-.', tip: 'Fin de mensaje. No se envía como «A» y «R» separadas.' },
    { ch: 'AS', name: 'Espera', code: '.-...', tip: 'Espere / permanezca a la escucha.' },
    { ch: 'BT', name: 'Nuevo párrafo', code: '-...-', tip: 'Separación entre párrafos o ideas.' },
    { ch: 'SK', name: 'Fin del contacto', code: '...-.-', tip: 'Fin de la conversación; se usa al cerrar el QSO.' },
    { ch: 'HH', name: 'Error', code: '........', tip: 'Ocho puntos seguidos: he cometido un error, repito.' },
    { ch: 'KA', name: 'Atención', code: '-.-.-', tip: 'Señal de atención o comienzo.' },
    { ch: 'KN', name: 'Solo la estación llamada', code: '-.--.', tip: 'Invita a transmitir únicamente a la estación nombrada.' }
  ];

  const phonetic = [
    { ch: 'A', word: 'ALPHA', say: 'AL-fa' },
    { ch: 'B', word: 'BRAVO', say: 'BRA-vo' },
    { ch: 'C', word: 'CHARLIE', say: 'CHAR-li' },
    { ch: 'D', word: 'DELTA', say: 'DEL-ta' },
    { ch: 'E', word: 'ECHO', say: 'E-co' },
    { ch: 'F', word: 'FOXTROT', say: 'FOX-trot' },
    { ch: 'G', word: 'GOLF', say: 'GOLF' },
    { ch: 'H', word: 'HOTEL', say: 'ho-TEL' },
    { ch: 'I', word: 'INDIA', say: 'IN-dia' },
    { ch: 'J', word: 'JULIET', say: 'YU-liet' },
    { ch: 'K', word: 'KILO', say: 'KI-lo' },
    { ch: 'L', word: 'LIMA', say: 'LI-ma' },
    { ch: 'M', word: 'MIKE', say: 'MAIK' },
    { ch: 'N', word: 'NOVEMBER', say: 'no-VEM-ber' },
    { ch: 'O', word: 'OSCAR', say: 'OS-car' },
    { ch: 'P', word: 'PAPA', say: 'pa-PÁ' },
    { ch: 'Q', word: 'QUEBEC', say: 'ke-BEK' },
    { ch: 'R', word: 'ROMEO', say: 'ro-ME-o' },
    { ch: 'S', word: 'SIERRA', say: 'si-E-rra' },
    { ch: 'T', word: 'TANGO', say: 'TAN-go' },
    { ch: 'U', word: 'UNIFORM', say: 'YU-ni-form' },
    { ch: 'V', word: 'VICTOR', say: 'VIK-tor' },
    { ch: 'W', word: 'WHISKEY', say: 'WIS-ki' },
    { ch: 'X', word: 'X-RAY', say: 'EKS-rei' },
    { ch: 'Y', word: 'YANKEE', say: 'YAN-ki' },
    { ch: 'Z', word: 'ZULU', say: 'SU-lu' }
  ];

  const qcodes = [
    { code: 'QAP', text: 'Permanezca a la escucha; quedo pendiente.' },
    { code: 'QRA', text: '¿Cuál es el nombre de su estación?' },
    { code: 'QRB', text: '¿A qué distancia está su estación de la mía?' },
    { code: 'QRD', text: '¿Hacia dónde se dirige y de dónde viene?' },
    { code: 'QRG', text: '¿Puede indicarme en qué frecuencia estoy operando?' },
    { code: 'QRH', text: '¿Varía mi frecuencia? Me estoy desplazando.' },
    { code: 'QRI', text: '¿Cómo está el tono de mi transmisión?' },
    { code: 'QRK', text: '¿Cuál es la legibilidad de mi señal?' },
    { code: 'QRL', text: 'Estoy ocupado (transmitiendo o esperando); no interfiera.' },
    { code: 'QRM', text: 'Interferencia creada por el hombre.' },
    { code: 'QRN', text: 'Interferencia estática o ruidos atmosféricos.' },
    { code: 'QRO', text: 'Aumente la potencia de transmisión.' },
    { code: 'QRP', text: 'Reduzca la potencia de transmisión.' },
    { code: 'QRQ', text: 'Transmita más rápido (CW).' },
    { code: 'QRR', text: 'Transmisión automática (CW).' },
    { code: 'QRS', text: 'Transmita más despacio.' },
    { code: 'QRT', text: 'Deje de transmitir; fuera del aire.' },
    { code: 'QRU', text: '¿Tiene algún mensaje para mí?' },
    { code: 'QRV', text: 'Estoy listo.' },
    { code: 'QRW', text: 'Dígale que lo llamaré en la frecuencia indicada.' },
    { code: 'QRX', text: 'Espere un momento.' },
    { code: 'QRY', text: '¿Cuándo es mi turno?' },
    { code: 'QRZ', text: '¿Quién me llama? ¿Hay alguien en frecuencia?' },
    { code: 'QSA', text: 'Intensidad de la señal (informe RST).' },
    { code: 'QSB', text: 'Su señal se desvanece.' },
    { code: 'QSD', text: 'Su transmisión es defectuosa.' },
    { code: 'QSG', text: 'Transmita varios telegramas a la vez.' },
    { code: 'QSK', text: '¿Puede escucharme entre sus señales?' },
    { code: 'QSL', text: 'Confirmo la recepción de su mensaje.' },
    { code: 'QSM', text: 'Repita su último mensaje.' },
    { code: 'QSN', text: '¿Me escucha usted o escucha a otra estación?' },
    { code: 'QSO', text: 'Comunicado con…' },
    { code: 'QSP', text: 'Retransmita el mensaje.' },
    { code: 'QSQ', text: 'Se necesita médico.' },
    { code: 'QSU', text: 'Debo contestar o transmitir en esta frecuencia.' },
    { code: 'QSX', text: 'Escuche en la frecuencia indicada (MHz).' },
    { code: 'QSY', text: 'Cambie de frecuencia.' },
    { code: 'QTC', text: 'Mensaje.' },
    { code: 'QTE', text: '¿Cuál es mi rumbo con respecto a su estación?' },
    { code: 'QTH', text: '¿Cuál es su ubicación? ¿Desde dónde transmite?' },
    { code: 'QTI', text: '¿Cuál es su rumbo real (latitud y longitud)?' },
    { code: 'QTJ', text: '¿Cuál es su velocidad?' },
    { code: 'QTL', text: '¿Cuál es su destino?' },
    { code: 'QTN', text: '¿Hora de salida?' },
    { code: 'QTP', text: '¿Va a entrar a puerto, aterrizar o acuatizar?' },
    { code: 'QTQ', text: 'Use el código internacional de señales.' },
    { code: 'QTR', text: '¿Cuál es la hora actual?' },
    { code: 'QTS', text: 'Lo espero (o espéreme) en la frecuencia indicada.' },
    { code: 'QTU', text: '¿A qué hora transmite su estación?' },
    { code: 'QTX', text: 'Deje su estación encendida hasta nuevo aviso.' },
    { code: 'QUA', text: '¿Tiene noticias de…?' },
    { code: 'QUB', text: 'Información sobre visibilidad, altura de nubes, etc.' },
    { code: 'QUC', text: '¿Cuál es su último mensaje?' },
    { code: 'QUD', text: '¿Recibió la señal de emergencia de una estación móvil?' },
    { code: 'QUF', text: 'Solicito ayuda.' },
    { code: 'QUH', text: 'Presión barométrica.' }
  ];

  const abbreviations = [
    { code: 'CQ', text: 'Llamada general a cualquier estación.' },
    { code: 'DE', text: '«De…»: introduce el indicativo de quien transmite.' },
    { code: 'K', text: 'Adelante; cambio. Invita a transmitir.' },
    { code: 'KN', text: 'Adelante solo la estación nombrada.' },
    { code: 'R', text: 'Recibido.' },
    { code: '73', text: 'Saludos cordiales.' },
    { code: '88', text: 'Abrazos y besos.' },
    { code: '55', text: 'Saludos (poco usado).' },
    { code: 'TU / TNX', text: 'Gracias.' },
    { code: 'PSE', text: 'Por favor.' },
    { code: 'PSE QRS', text: 'Por favor, más despacio.' },
    { code: 'QSL', text: 'Confirmado / tarjeta de confirmación.' },
    { code: 'QTH', text: 'Ubicación.' },
    { code: 'QRM / QRN', text: 'Interferencia artificial / atmosférica.' },
    { code: 'QRP / QRO', text: 'Baja potencia / alta potencia.' },
    { code: 'OM', text: 'Operador (hombre).' },
    { code: 'YL / XYL', text: 'Mujer radioaficionada / esposa.' },
    { code: 'FB', text: 'Excelente, muy bien.' },
    { code: 'HI', text: 'Risa (se envía como dos letras).' },
    { code: 'GM / GA / GE', text: 'Buenos días / tardes / noches.' },
    { code: 'BCNU / CUL', text: 'Hasta luego.' },
    { code: 'WX', text: 'Tiempo, clima.' },
    { code: 'HR', text: 'Aquí.' },
    { code: 'ES', text: 'Y.' },
    { code: 'UR', text: 'Su / usted es.' },
    { code: 'RIG', text: 'Equipo de radio.' },
    { code: 'ANT', text: 'Antena.' },
    { code: 'PWR', text: 'Potencia.' },
    { code: 'RX / TX', text: 'Receptor / transmisor.' },
    { code: 'CW', text: 'Onda continua: la modalidad de morse.' },
    { code: 'SK', text: 'Fin del contacto.' },
    { code: '5NN', text: '599 en números abreviados (informe perfecto).' }
  ];

  const stages = [
    { id: 's1', name: 'Oído', subtitle: 'Las primeras señales', desc: 'Empiezas con dos letras y el ritmo completo. Sin contar puntos.' },
    { id: 's2', name: 'Alfabeto', subtitle: 'El resto de las letras', desc: 'Amplías el alfabeto en el orden del método Koch.' },
    { id: 's3', name: 'Español', subtitle: 'CH y Ñ', desc: 'Las dos extensiones que se usan en morse español.' },
    { id: 's4', name: 'Números', subtitle: 'Del 1 al 0', desc: 'Los diez números siguen un patrón fácil de recordar.' },
    { id: 's5', name: 'Radio', subtitle: 'Signos y prosignos', desc: 'Puntuación esencial, SOS y señales de procedimiento.' }
  ];

  const lessons = [
    { id: 'l01', stage: 's1', title: 'K y M', chars: ['K', 'M'], goal: 'Distinguir dos sonidos graves y secos.', tip: 'K es raya-punto-raya; M son dos rayas. Escucha la forma completa, no los símbolos.' },
    { id: 'l02', stage: 's1', title: 'R y S', chars: ['R', 'S'], goal: 'Un punto, una raya y varios puntos.', tip: 'R tiene una raya en el centro; S son tres puntos seguidos.' },
    { id: 'l03', stage: 's1', title: 'U y A', chars: ['U', 'A'], goal: 'Reconocer el final de cada señal.', tip: 'U termina con raya; A empieza con punto y termina con raya.' },
    { id: 'l04', stage: 's1', title: 'P y T', chars: ['P', 'T'], goal: 'Completar las primeras ocho letras.', tip: 'T es una sola raya. P es punto, dos rayas y punto.' },
    { id: 'l05', stage: 's2', title: 'L, O y W', chars: ['L', 'O', 'W'], goal: 'Vocales largas y consonantes de tres señales.', tip: 'O son tres rayas; W empieza con punto; L termina con dos puntos.' },
    { id: 'l06', stage: 's2', title: 'I, N y J', chars: ['I', 'N', 'J'], goal: 'Las señales más cortas y la J larga.', tip: 'I son dos puntos; N es raya-punto; J es punto y tres rayas.' },
    { id: 'l07', stage: 's2', title: 'E, F e Y', chars: ['E', 'F', 'Y'], goal: 'La letra más corta y dos ritmos con raya final.', tip: 'E es un punto. F es ..-. e Y es -.--.' },
    { id: 'l08', stage: 's2', title: 'V, G y Q', chars: ['V', 'G', 'Q'], goal: 'Tres señales que empiezan distinto.', tip: 'V empieza con tres puntos; G y Q empiezan con dos rayas.' },
    { id: 'l09', stage: 's2', title: 'Z, H y B', chars: ['Z', 'H', 'B'], goal: 'Combinar series de puntos y rayas.', tip: 'H son cuatro puntos; B es raya y tres puntos; Z es dos rayas y dos puntos.' },
    { id: 'l10', stage: 's2', title: 'C, X y D', chars: ['C', 'X', 'D'], goal: 'Cerrar el alfabeto internacional.', tip: 'C y X alternan puntos y rayas; D es raya y dos puntos.' },
    { id: 'l11', stage: 's3', title: 'Ñ y CH', chars: ['Ñ', 'CH'], goal: 'Las extensiones del morse español.', tip: 'Ñ es --.-- y CH es ----. En español se envían como un solo signo.' },
    { id: 'l12', stage: 's4', title: 'Números 1 a 5', chars: ['1', '2', '3', '4', '5'], goal: 'Los números que empiezan con puntos.', tip: 'Cuenta los puntos iniciales: 1 tiene uno, 5 tiene cinco. Las rayas completan hasta cinco.' },
    { id: 'l13', stage: 's4', title: 'Números 6 a 0', chars: ['6', '7', '8', '9', '0'], goal: 'Los números que empiezan con rayas.', tip: 'Cuenta las rayas iniciales: 6 tiene una, 0 tiene cinco. Los puntos completan hasta cinco.' },
    { id: 'l14', stage: 's5', title: 'Puntuación esencial', chars: ['.', ',', '?', '/', '@'], goal: 'Los signos que más se usan en un mensaje.', tip: 'Son más largos: escucha el patrón completo antes de responder.' },
    { id: 'l15', stage: 's5', title: 'SOS y prosignos', chars: ['SOS', 'AR', 'SK', 'BT'], goal: 'Señales de socorro y de procedimiento.', tip: 'Un prosigno se envía sin pausa entre sus letras: es una sola señal.' }
  ];

  const words = [
    'SOL', 'MAR', 'LUNA', 'RADIO', 'MORSE', 'CHILE', 'TIEMPO', 'AMIGO',
    'NORTE', 'PLAYA', 'FUEGO', 'AGUA', 'TIERRA', 'VIENTO', 'CAMINO',
    'NOCHE', 'DIA', 'LUZ', 'HOLA', 'GRACIAS', 'CODIGO', 'SEÑAL',
    'QUESO', 'ZAPATO', 'PERRO', 'GATO', 'CASA', 'MESA', 'LIBRO',
    'MUNDO', 'FARO', 'ISLA', 'BARCO', 'TREN', 'AVION', 'CIELO'
  ];

  const phrases = [
    'HOLA MUNDO',
    'CQ CQ CQ DE MORSE',
    'SOS SOS SOS',
    'BUENOS DIAS',
    'TE ESCUCHO',
    '73 Y BUENA SUERTE',
    'APRENDER MORSE ES ESCUCHAR',
    'MI NOMBRE ES...'
  ];

  const facts = [
    'El punto es la unidad. La raya dura tres puntos y la pausa entre señales, uno.',
    'SOS no significa «save our souls»: se eligió por su ritmo inconfundible, ...---...',
    'A 20 palabras por minuto, un punto dura 60 milisegundos. La fórmula es 1200 ÷ WPM.',
    'El código morse internacional nació en 1865, a partir del alfabeto de Hamburgo de Gerke.',
    'La última transmisión comercial de morse en EE. UU. fue en 1999. Hoy sigue vivo en radioafición y aviación.',
    'Las letras más frecuentes tienen las señales más cortas: E es un punto y T una raya.',
    'La arroba @ se añadió al morse oficial en 2004, por primera vez desde la Primera Guerra Mundial.',
    'No cuentes puntos y rayas: aprende la forma sonora completa de cada letra.',
    'El método Koch empieza con dos letras a velocidad real y añade una cuando aciertas el 90 %.',
    'El espaciado Farnsworth alarga las pausas sin bajar la velocidad de cada letra.',
    'En morse español, CH (----) y Ñ (--.--) se envían como un solo signo.',
    'Un buen informe RST 599 significa: perfectamente legible, muy fuerte y tono impecable.'
  ];

  const guide = [
    {
      id: 'oido',
      title: 'Aprende de oído, no de vista',
      lead: 'El morse se lee con los oídos. Ver la tabla está bien para consultar, pero no para practicar.',
      paragraphs: [
        'Cada letra es un sonido completo, igual que una palabra corta. Si al escuchar «.-.» piensas «punto, raya, punto» y luego buscas la letra, ya vas tarde. El objetivo es oír el ritmo y que el significado aparezca solo.',
        'Al principio puedes apoyarte en patrones visuales, pero úsalos como andamio: en cuanto reconozcas la letra, aparta la tabla. La app reproduce cada signo a velocidad real desde la primera lección para que aprendas el sonido correcto.'
      ]
    },
    {
      id: 'koch',
      title: 'Método Koch: dos letras y 90 %',
      lead: 'Ludwig Koch publicó este método en 1936. Es el más recomendado para aprender a recibir sin malos hábitos.',
      paragraphs: [
        'Empiezas con solo dos caracteres a la velocidad objetivo (20 WPM es una referencia habitual). Cuando aciertas el 90 % en grupos aleatorios, añades uno nuevo. Nunca bajas la velocidad de las letras: solo practicas más o menos tiempo con cada conjunto.',
        'La ruta de esta app sigue una versión española de esa idea: grupos pequeños, audio a velocidad real y repaso mezclado. Si una lección te cuesta, repítela antes de avanzar. El botón «Repetir» es parte del método, no un retroceso.'
      ]
    },
    {
      id: 'farnsworth',
      title: 'Farnsworth: pausas largas, letras rápidas',
      lead: 'La velocidad de carácter y la velocidad efectiva son dos cosas distintas.',
      paragraphs: [
        'La velocidad de carácter es lo rápido que suena cada letra: a 20 WPM, un punto dura 60 ms. La velocidad efectiva es lo rápido que llega el mensaje completo; se controla alargando las pausas entre letras y palabras. El método Farnsworth usa, por ejemplo, caracteres a 20 WPM y una efectiva de 10-12 WPM.',
        'Así escuchas desde el principio el ritmo verdadero de cada letra, pero tienes tiempo para pensar. En Ajustes puedes separar ambas velocidades. Cuando ganes soltura, sube primero la efectiva y deja la de carácter estable.'
      ]
    },
    {
      id: 'rutina',
      title: 'Una rutina de 20 minutos',
      lead: 'Poco y frecuente funciona mejor que una sesión larga una vez por semana.',
      paragraphs: [
        'Dedica 15-30 minutos al día, cinco o seis días por semana. Una estructura sencilla: 5 minutos de repaso de lo aprendido, 10 minutos de lección o entrenador, 5 minutos de manipulación o traducción. Termina cuando notes que la atención baja.',
        'El descanso y el sueño consolidan el reconocimiento auditivo. Si un día estás cansado, haz solo una sesión corta de repaso. La constancia importa más que la duración.'
      ]
    },
    {
      id: 'errores',
      title: 'Errores comunes',
      lead: 'Casi todos los tropiezos vienen de practicar con la vista o de correr demasiado pronto.',
      paragraphs: [
        'Contar puntos y rayas, mirar la tabla mientras escuchas, aprender las letras a 5 WPM y luego intentar subir, o practicar solo recibiendo. También es un error querer avanzar sin dominar el grupo anterior: el morse se construye sobre sonidos ya automatizados.',
        'Si te estancas, baja la velocidad efectiva, repasa los caracteres con peor precisión y cambia el contenido (palabras, grupos, frases). Un bloqueo de una semana es normal; la curva de aprendizaje no es lineal.'
      ]
    },
    {
      id: 'tiempos',
      title: 'Los tiempos del morse',
      lead: 'Todo se mide en unidades. Un punto es una unidad; una raya, tres.',
      paragraphs: [
        'Entre las señales de una misma letra hay una unidad de silencio. Entre letras, tres unidades. Entre palabras, siete. La fórmula 1200 ÷ WPM da la duración del punto en milisegundos: a 20 WPM son 60 ms; a 15 WPM, 80 ms.',
        'La app usa estos tiempos y el espaciado Farnsworth cuando la velocidad efectiva es menor que la de carácter. La barra de la lección o del entrenador muestra el patrón solo como apoyo; el audio manda.'
      ]
    },
    {
      id: 'historia',
      title: 'Breve historia',
      lead: 'Del telégrafo de 1844 a los radioaficionados del siglo XXI.',
      paragraphs: [
        'Samuel Morse y Alfred Vail desarrollaron el telégrafo eléctrico y su código a finales de la década de 1830. El primer mensaje público se envió en 1844 entre Washington y Baltimore: «What hath God wrought». Friedrich Gerke simplificó el código en 1848 y su «alfabeto de Hamburgo» dio origen al morse internacional adoptado en 1865.',
        'Con la radio, el morse se volvió el lenguaje de la telegrafía inalámbrica. Fue norma marítima de socorro hasta 1999, cuando lo reemplazó el sistema GMDSS. La Armada francesa dejó de usarlo en 1997 con un último mensaje: «Llamada a todos. Este es nuestro último mensaje antes de nuestro silencio eterno».',
        'Hoy se usa en radioafición (CW), en identificadores de ayudas a la navegación aérea como NDB y VOR, en escultismo, en señalización con linternas y en tecnologías de asistencia. En 2004 la UIT añadió la arroba @ al repertorio oficial.'
      ]
    },
    {
      id: 'sos',
      title: 'SOS y otras señales',
      lead: 'SOS es un prosigno: se envía de corrido, sin pausas entre la S y la O.',
      paragraphs: [
        'La secuencia ...---... se eligió en 1906 por ser simple, simétrica y difícil de confundir con otro mensaje. No es la abreviatura de una frase en inglés; su significado es «inicio de un mensaje de socorro». En la práctica se repite varias veces con pausas breves.',
        'Otros prosignos útiles: AR (fin de mensaje), SK (fin del contacto), BT (nuevo párrafo), AS (espera), HH (error), KA (atención) y KN (solo la estación llamada). En la referencia están todos con su código.'
      ]
    },
    {
      id: 'q',
      title: 'El código Q y el alfabeto fonético',
      lead: 'Dos sistemas que acompañan al morse en radio y aviación.',
      paragraphs: [
        'Las señales Q son abreviaturas de tres letras para preguntas y respuestas de procedimiento: QTH (ubicación), QSL (confirmación), QRM (interferencia), QRP (baja potencia). Nacieron para el tráfico radiotelegráfico y se siguen usando en CW y en voz. La lista de esta app proviene del PDF adjunto.',
        'El alfabeto fonético de la OTAN (ALPHA, BRAVO, CHARLIE…) sirve para deletrear por voz cuando hay ruido o idiomas distintos. No es morse, pero comparte el mismo problema: transmitir letras sin ambigüedad.'
      ]
    },
    {
      id: 'rst',
      title: 'El informe RST',
      lead: 'Tres números para describir cómo llega una señal de radio.',
      paragraphs: [
        'R es legibilidad (1 a 5), S es intensidad (1 a 9) y T es tono (1 a 9). En CW se usa RST; en voz solo RS. Un 599 es la señal perfecta. Los operadores experimentados abrevian 599 como 5NN usando números recortados.',
        'La R va de «ilegible» a «perfectamente legible». La S va de «apenas perceptible» a «extremadamente fuerte». La T va de un tono áspero o zumbante a un tono puro y musical.'
      ]
    }
  ];

  const rst = {
    r: [
      ['1', 'Ilegible'],
      ['2', 'Apenas legible, palabras sueltas'],
      ['3', 'Legible con dificultad'],
      ['4', 'Legible, sin dificultad'],
      ['5', 'Perfectamente legible']
    ],
    s: [
      ['1', 'Apenas perceptible'],
      ['2', 'Muy débil'],
      ['3', 'Débil'],
      ['4', 'Aceptable'],
      ['5', 'Bastante fuerte'],
      ['6', 'Fuerte'],
      ['7', 'Muy fuerte'],
      ['8', 'Muy fuerte, casi saturada'],
      ['9', 'Extremadamente fuerte']
    ],
    t: [
      ['1', 'Muy áspero, zumbante'],
      ['2', 'Muy áspero, con traqueteo'],
      ['3', 'Áspero, con tono bajo'],
      ['4', 'Algo áspero'],
      ['5', 'Tono musical, algo áspero'],
      ['6', 'Tono modulado, con zumbido'],
      ['7', 'Casi limpio, pequeño zumbido'],
      ['8', 'Limpio, traza de zumbido'],
      ['9', 'Tono perfecto']
    ]
  };

  return {
    letters,
    digits,
    punctuation,
    prosigns,
    phonetic,
    qcodes,
    abbreviations,
    stages,
    lessons,
    words,
    phrases,
    facts,
    guide,
    rst
  };
})();
