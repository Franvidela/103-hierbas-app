/* ============================================================================
   textos.js — Contenido interpretativo de Carta Astral
   ----------------------------------------------------------------------------
   Todo el texto está en español neutro. Los arreglos de 12 posiciones siguen
   siempre el mismo orden:
     0 Aries · 1 Tauro · 2 Géminis · 3 Cáncer · 4 Leo · 5 Virgo
     6 Libra · 7 Escorpio · 8 Sagitario · 9 Capricornio · 10 Acuario · 11 Piscis
   ========================================================================== */
(function (root) {
  "use strict";

  var ORDEN = ["aries", "tauro", "geminis", "cancer", "leo", "virgo",
    "libra", "escorpio", "sagitario", "capricornio", "acuario", "piscis"];

  /* ---------------------------------------------------------------- *
   * Signos
   * ---------------------------------------------------------------- */
  var signos = [
    {
      lema: "Yo soy", clave: "iniciativa",
      descripcion: "Naces para empezar. Tu energía es directa, valiente y algo impaciente: prefieres equivocarte en marcha que quedarte mirando.",
      fortaleza: "el coraje de ir primero", sombra: "la prisa y la impaciencia", cuerpo: "la cabeza"
    },
    {
      lema: "Yo tengo", clave: "constancia",
      descripcion: "Tu fuerza es la calma. Construyes con paciencia, disfrutas lo tangible y no te mueves de lo que consideras tuyo.",
      fortaleza: "la perseverancia y el gusto", sombra: "la terquedad y el apego", cuerpo: "la garganta y el cuello"
    },
    {
      lema: "Yo pienso", clave: "curiosidad",
      descripcion: "Tu mente no se queda quieta. Aprendes, nombras, conectas ideas y personas; la variedad es tu forma de estar vivo.",
      fortaleza: "la agilidad mental", sombra: "la dispersión", cuerpo: "los pulmones y las manos"
    },
    {
      lema: "Yo siento", clave: "cuidado",
      descripcion: "Percibes el clima emocional antes que nadie. Tu memoria es larga y tu forma de querer pasa por cuidar y por sentirse en casa.",
      fortaleza: "la ternura y la memoria", sombra: "la reactividad y el caparazón", cuerpo: "el pecho y el estómago"
    },
    {
      lema: "Yo creo", clave: "presencia",
      descripcion: "Necesitas crear y ser visto. Das calor, tienes orgullo y una generosidad que se enciende cuando algo te apasiona.",
      fortaleza: "la calidez y el coraje creativo", sombra: "el orgullo y la necesidad de aprobación", cuerpo: "el corazón y la espalda"
    },
    {
      lema: "Yo analizo", clave: "oficio",
      descripcion: "Ves el detalle que otros pasan por alto. Ordenas, reparas y mejoras; tu manera de amar también es hacer las cosas bien.",
      fortaleza: "la precisión y el servicio", sombra: "la autoexigencia", cuerpo: "el sistema digestivo"
    },
    {
      lema: "Yo equilibro", clave: "vínculo",
      descripcion: "Te reconoces en el otro. Buscas belleza y justicia, y piensas mejor cuando hay alguien enfrente con quien contrastar.",
      fortaleza: "la diplomacia y el sentido estético", sombra: "la indecisión y el agrado a toda costa", cuerpo: "los riñones y la piel"
    },
    {
      lema: "Yo deseo", clave: "intensidad",
      descripcion: "No te sirve la superficie. Buscas la verdad aunque duela, y tienes una capacidad de renacer que asombra a los demás.",
      fortaleza: "la profundidad y la lealtad", sombra: "el control y el rencor", cuerpo: "los órganos reproductores"
    },
    {
      lema: "Yo veo", clave: "sentido",
      descripcion: "Necesitas horizonte. Viajes, ideas, preguntas grandes: existes cuando algo te entusiasma y te saca de lo conocido.",
      fortaleza: "el optimismo y la fe", sombra: "el exceso y la huida", cuerpo: "las caderas y los muslos"
    },
    {
      lema: "Yo construyo", clave: "tiempo",
      descripcion: "Tu fuerza es la constancia. Asumes responsabilidades, piensas a largo plazo y construyes cosas que duran.",
      fortaleza: "la disciplina y la madurez", sombra: "la rigidez y el miedo al fracaso", cuerpo: "los huesos y las rodillas"
    },
    {
      lema: "Yo sé", clave: "libertad",
      descripcion: "Piensas por tu cuenta y no pides permiso. Te debes a las ideas, a la comunidad y a un futuro que todavía no existe.",
      fortaleza: "la originalidad y la visión", sombra: "la distancia emocional", cuerpo: "los tobillos y la circulación"
    },
    {
      lema: "Yo sueño", clave: "compasión",
      descripcion: "Eres poroso: sientes el clima del otro. Tu imaginación no tiene bordes y tu fuerza aparece cuando dejas de resistir.",
      fortaleza: "la empatía y la intuición", sombra: "la evasión y los límites difusos", cuerpo: "los pies y el sistema inmune"
    }
  ];

  /* ---------------------------------------------------------------- *
   * Planetas
   * ---------------------------------------------------------------- */
  var planetas = {
    sol: {
      nombre: "Sol", glifo: "☉", funcion: "tu identidad y tu vitalidad",
      don: "la confianza", sombra: "el ego", pregunta: "¿quién eres cuando nadie mira?"
    },
    luna: {
      nombre: "Luna", glifo: "☽", funcion: "tu mundo emocional y tu necesidad de refugio",
      don: "la ternura", sombra: "la reactividad", pregunta: "¿qué necesitas para sentirte a salvo?"
    },
    mercurio: {
      nombre: "Mercurio", glifo: "☿", funcion: "tu manera de pensar y comunicar",
      don: "la curiosidad", sombra: "la dispersión", pregunta: "¿cómo nombras lo que te pasa?"
    },
    venus: {
      nombre: "Venus", glifo: "♀", funcion: "tu forma de querer y de disfrutar",
      don: "el placer", sombra: "la complacencia", pregunta: "¿qué valoras de verdad?"
    },
    marte: {
      nombre: "Marte", glifo: "♂", funcion: "tu energía, tu deseo y tu enojo",
      don: "el coraje", sombra: "la rabia", pregunta: "¿cómo consigues lo que quieres?"
    },
    jupiter: {
      nombre: "Júpiter", glifo: "♃", funcion: "tu manera de crecer y de creer",
      don: "la generosidad", sombra: "el exceso", pregunta: "¿qué te hace sentir que la vida tiene sentido?"
    },
    saturno: {
      nombre: "Saturno", glifo: "♄", funcion: "tus límites y tu madurez",
      don: "la constancia", sombra: "el miedo", pregunta: "¿qué tienes que aprender a sostener?"
    },
    urano: {
      nombre: "Urano", glifo: "♅", funcion: "tu necesidad de libertad",
      don: "la originalidad", sombra: "la rebeldía sin causa", pregunta: "¿dónde necesitas ser distinto?"
    },
    neptuno: {
      nombre: "Neptuno", glifo: "♆", funcion: "tu imaginación y tu compasión",
      don: "la empatía", sombra: "la evasión", pregunta: "¿dónde se disuelven tus bordes?"
    },
    pluton: {
      nombre: "Plutón", glifo: "♇", funcion: "tu poder y tus transformaciones",
      don: "la intensidad", sombra: "el control", pregunta: "¿qué has tenido que soltar para renacer?"
    },
    nodo: {
      nombre: "Nodo Norte", glifo: "☊", funcion: "tu dirección de crecimiento",
      don: "el aprendizaje", sombra: "la comodidad", pregunta: "¿hacia dónde te empuja la vida?"
    },
    lilith: {
      nombre: "Lilith", glifo: "⚸", funcion: "tu deseo no domesticado",
      don: "la honestidad", sombra: "la herida", pregunta: "¿qué parte de ti no aceptas del todo?"
    },
    quiron: {
      nombre: "Quirón", glifo: "⚷", funcion: "tu herida y tu don para sanar",
      don: "la compasión", sombra: "el dolor", pregunta: "¿qué herida te volvió más humano?"
    }
  };

  /* ---------------------------------------------------------------- *
   * Planeta en signo (12 textos por planeta, en orden zodiacal)
   * ---------------------------------------------------------------- */
  var enSigno = {
    sol: [
      "Tu identidad se afirma en el impulso: existes cuando inicias. Necesitas un frente propio donde medirte y el valor de ir primero.",
      "Tu centro es el cuerpo y lo tangible. Te reconoces en lo que construyes con paciencia: un oficio, un hogar, un ritmo propio.",
      "Tu identidad vive en la palabra y la curiosidad. Aprendes, nombras y conectas; tu vitalidad crece cuando hay algo nuevo que entender.",
      "Tu identidad se sostiene en el arraigo. Cuidas y necesitas que te cuiden; tu fuerza aparece cuando te sientes en casa.",
      "Tu identidad pide escena y corazón. Creas, juegas y das calor; brillar no es vanidad, es tu manera de existir.",
      "Tu identidad se afirma en el oficio bien hecho. Ordenas, reparas y mejoras; tu valor aparece en el detalle.",
      "Tu identidad se reconoce en el vínculo y la belleza. Necesitas un otro con quien pensar y un acuerdo que te incluya.",
      "Tu identidad se forja en lo profundo. No te sirve la superficie: buscas la verdad aunque duela y renaces cada vez.",
      "Tu identidad necesita horizonte. Viajes, ideas, sentido: existes cuando algo te entusiasma y te saca de lo conocido.",
      "Tu identidad se construye con tiempo. Asumes responsabilidades temprano y tu fuerza es una constancia que otros no tienen.",
      "Tu identidad se afirma en la diferencia. Piensas por tu cuenta y te debes a un proyecto más grande que tú.",
      "Tu identidad es porosa: sientes el clima del otro. Tu fuerza está en la imaginación y en la compasión."
    ],
    luna: [
      "Te tranquilizas con acción. Necesitas independencia emocional y espacio para hacer las cosas a tu manera.",
      "Tu calma es física: comida, tacto, rutina. Necesitas estabilidad y tiempo lento para volver a ti.",
      "Procesas hablando. Necesitas conversación, lectura y variedad para no sentirte encerrado.",
      "Tu memoria emocional es larga. Necesitas hogar, familia y permiso para sentir sin tener que explicar.",
      "Necesitas reconocimiento y juego. Te reconforta el calor de los tuyos y crear algo que lleve tu firma.",
      "Te calma el orden. Necesitas rutinas útiles y sentir que sirves; el desorden te desordena por dentro.",
      "Necesitas compañía y armonía. La soledad te pesa y el conflicto te quita el suelo.",
      "Sientes con intensidad y no olvidas. Necesitas intimidad real y reserva para tus emociones.",
      "Te calma el movimiento y el sentido. Necesitas aire, humor y un mañana que valga la pena.",
      "Necesitas estructura para sentirte a salvo. Te cuesta pedir y aprendes a sostenerte solo.",
      "Necesitas espacio propio y amistades elegidas. Sientes mejor desde la distancia que desde la fusión.",
      "Tu emoción es marea. Necesitas silencio, arte y tiempo sin exigencias para recuperar el centro."
    ],
    mercurio: [
      "Piensas rápido y hablas antes de terminar la idea. Tu palabra es directa y abre caminos.",
      "Piensas despacio y con los pies en la tierra. Tu palabra es firme y difícil de mover.",
      "Tu mente es ágil y múltiple. Aprendes por curiosidad y necesitas nombrar todo.",
      "Piensas con memoria y emoción. Tu palabra cuida y también recuerda lo que duele.",
      "Piensas en grande y hablas con convicción. Tu palabra busca ser escuchada.",
      "Piensas con precisión y orden. Tu palabra corrige, ajusta y explica.",
      "Piensas en diálogo. Tu palabra busca el acuerdo y pesa cada lado.",
      "Piensas en profundidad y no te quedas afuera. Tu palabra es intensa y reservada.",
      "Piensas en horizontes y principios. Tu palabra enseña y entusiasma.",
      "Piensas a largo plazo. Tu palabra es sobria, concreta y comprometida.",
      "Piensas distinto y por sistema. Tu palabra es original y algo imprevisible.",
      "Piensas con imágenes. Tu palabra es intuitiva, metafórica y a veces se pierde."
    ],
    venus: [
      "Amas con impulso y franqueza. Te enamora la valentía y necesitas conquista, no costumbre.",
      "Amas con los sentidos y la constancia. El placer y la seguridad son tu lenguaje afectivo.",
      "Amas conversando. La complicidad mental te enciende más que cualquier gesto.",
      "Amas cuidando. Necesitas ternura, memoria compartida y un nido.",
      "Amas con generosidad y drama. Te gusta el romance que se ve y se celebra.",
      "Amas con hechos. Demuestras cariño resolviendo, cuidando detalles y siendo útil.",
      "Amas en equilibrio y belleza. Necesitas reciprocidad y un vínculo que se sienta justo.",
      "Amas con intensidad y entrega total. No te interesa el amor tibio.",
      "Amas con libertad y entusiasmo. Necesitas un compañero de aventura, no una jaula.",
      "Amas con compromiso y tiempo. Tu cariño se demuestra con presencia y responsabilidad.",
      "Amas con amistad y libertad. Necesitas un vínculo sin dueño y con espacio.",
      "Amas con entrega total, sin mapas. Tu afecto es compasivo y tiende a idealizar."
    ],
    marte: [
      "Actúas primero y preguntas después. Tu energía es pura y tu enojo, rápido.",
      "Actúas con calma y resistencia. Tu fuerza es la persistencia y tu enojo, lento pero firme.",
      "Actúas hablando y moviéndote. Tu energía se reparte en mil frentes.",
      "Actúas por emoción y protección. Defiendes a los tuyos con uñas y dientes.",
      "Actúas con orgullo y calor. Necesitas que tu esfuerzo se vea.",
      "Actúas con método. Tu energía se concentra en hacer las cosas bien.",
      "Actúas con diplomacia. Te cuesta el conflicto directo, pero negocias con arte.",
      "Actúas con estrategia y hondura. Tu energía es paciente y no perdona la traición.",
      "Actúas por convicción. Tu energía es aventurera y tu enojo, ideológico.",
      "Actúas con disciplina. Tu energía calcula y llega lejos.",
      "Actúas por una causa. Tu energía es rebelde e impredecible.",
      "Actúas por intuición. Tu energía es sutil y a veces se diluye."
    ],
    jupiter: [
      "Crees en ti y abres camino. Tu expansión viene de atreverte.",
      "Crees en lo que puedes tocar. Tu abundancia crece con paciencia.",
      "Crees en las ideas y en la palabra. Aprendes de todo y de todos.",
      "Crees en la familia y el hogar. Tu generosidad se vuelve refugio.",
      "Crees en tu corazón y en tu obra. Tu generosidad es cálida y visible.",
      "Crees en el oficio y el servicio. Tu expansión llega haciendo mejor las cosas.",
      "Crees en el vínculo y la justicia. Tu abundancia crece en compañía.",
      "Crees en la verdad profunda. Tu expansión llega al soltar lo que ya no es.",
      "Crees en el sentido y el horizonte. Tu fe es tu motor.",
      "Crees en el esfuerzo y el tiempo. Tu abundancia se construye.",
      "Crees en el futuro y en la comunidad. Tu generosidad es de ideas.",
      "Crees en lo invisible. Tu fe es compasiva y sin bordes."
    ],
    saturno: [
      "Aprendes a sostener tu impulso. La paciencia es tu tarea.",
      "Aprendes a confiar en lo que tienes. La seguridad se gana despacio.",
      "Aprendes a ordenar tu mente. Decir lo justo es tu disciplina.",
      "Aprendes a cuidarte sin endurecerte. La intimidad es tu tarea.",
      "Aprendes a brillar sin permiso. El orgullo es tu maestro.",
      "Aprendes a aceptar lo suficiente. La exigencia es tu límite.",
      "Aprendes a comprometerte sin desaparecer. El vínculo es tu escuela.",
      "Aprendes a soltar el control. La entrega es tu tarea.",
      "Aprendes a dar sentido sin huir. La fe se vuelve responsabilidad.",
      "Aprendes a construir sin negarte. Tu autoridad se gesta.",
      "Aprendes a pertenecer sin perderte. Tu libertad pide forma.",
      "Aprendes a poner límites al sueño. Tu sensibilidad pide cauce."
    ],
    urano: [
      "Tu generación rompe con el impulso y la guerra: la libertad se conquista.",
      "Tu generación sacude la economía y el cuerpo: cambian las formas de poseer.",
      "Tu generación transforma la palabra y la información.",
      "Tu generación cambia la familia y la memoria.",
      "Tu generación reinventa el arte y la fama.",
      "Tu generación revoluciona el trabajo y la salud.",
      "Tu generación cambia los acuerdos y el matrimonio.",
      "Tu generación transforma el poder y la sexualidad.",
      "Tu generación cambia las creencias y los viajes.",
      "Tu generación sacude las instituciones.",
      "Tu generación encarna el cambio de época.",
      "Tu generación disuelve los bordes."
    ],
    neptuno: [
      "Tu generación sueña con volver a empezar.",
      "Tu generación sueña con una vida más simple y material.",
      "Tu generación sueña con la palabra y las redes.",
      "Tu generación sueña con la casa y la tribu.",
      "Tu generación sueña con el brillo personal.",
      "Tu generación sueña con un mundo más justo y funcional.",
      "Tu generación sueña con el amor ideal.",
      "Tu generación sueña con la transformación.",
      "Tu generación sueña con otros mundos.",
      "Tu generación sueña con un orden nuevo.",
      "Tu generación sueña con la utopía.",
      "Tu generación sueña sin fronteras."
    ],
    pluton: [
      "Tu generación transforma la identidad y la guerra.",
      "Tu generación transforma la economía y la tierra.",
      "Tu generación transforma la información.",
      "Tu generación transforma la familia.",
      "Tu generación transforma el poder creativo.",
      "Tu generación transforma el trabajo.",
      "Tu generación transforma los vínculos.",
      "Tu generación transforma el poder mismo.",
      "Tu generación transforma las creencias.",
      "Tu generación transforma las estructuras.",
      "Tu generación transforma la tecnología y la sociedad.",
      "Tu generación transforma la espiritualidad."
    ],
    nodo: [
      "Crecer es atreverte a ir primero, sin esperar permiso.",
      "Crecer es elegir lo simple y sostenerlo.",
      "Crecer es preguntar, aprender y hablar.",
      "Crecer es volver a casa y sentir.",
      "Crecer es crear y mostrarte.",
      "Crecer es ordenar y servir.",
      "Crecer es escuchar y pactar.",
      "Crecer es soltar y confiar.",
      "Crecer es ampliar la mirada.",
      "Crecer es asumir tu lugar.",
      "Crecer es pensar por ti.",
      "Crecer es perdonar y soltar."
    ],
    lilith: [
      "Tu deseo indómito aparece cuando te niegas a pedir permiso para existir.",
      "Tu deseo indómito aparece cuando defiendes tu cuerpo y tu tiempo.",
      "Tu deseo indómito aparece cuando dices lo que nadie se atreve a decir.",
      "Tu deseo indómito aparece cuando dejas de sostener a todos.",
      "Tu deseo indómito aparece cuando te permites brillar sin culpa.",
      "Tu deseo indómito aparece cuando aceptas tu sombra sin corregirla.",
      "Tu deseo indómito aparece cuando eliges sin buscar aprobación.",
      "Tu deseo indómito aparece cuando no negocias tu intimidad.",
      "Tu deseo indómito aparece cuando dudas de la norma y sigues tu verdad.",
      "Tu deseo indómito aparece cuando desafías tu propio deber.",
      "Tu deseo indómito aparece cuando te sales del molde.",
      "Tu deseo indómito aparece cuando dejas de disolverte en el otro."
    ],
    quiron: [
      "Herida en la identidad: aprender que existir no requiere permiso.",
      "Herida en la seguridad: aprender que tu valor no depende de lo que tienes.",
      "Herida en la palabra: aprender que tu voz importa aunque no sea perfecta.",
      "Herida en el arraigo: aprender a crear tu propio hogar.",
      "Herida en el reconocimiento: aprender a brillar sin aplauso.",
      "Herida en la perfección: aprender que lo suficiente es suficiente.",
      "Herida en el vínculo: aprender a estar contigo antes que con otro.",
      "Herida en la confianza: aprender a entregarte sin desaparecer.",
      "Herida en la fe: aprender a creer de nuevo.",
      "Herida en la autoridad: aprender a sostenerte.",
      "Herida en la pertenencia: aprender a ser parte sin uniformarte.",
      "Herida en la sensibilidad: aprender a estar en el mundo sin perderte."
    ]
  };

  /* ---------------------------------------------------------------- *
   * Ascendente y Medio Cielo
   * ---------------------------------------------------------------- */
  var ascendente = [
    "Llegas con energía y prisa. Proyectas franqueza y te adelantas a los demás.",
    "Llegas con calma y presencia. Proyectas firmeza y paciencia.",
    "Llegas conversando. Proyectas curiosidad y agilidad.",
    "Llegas cuidando. Proyectas ternura y algo de reserva.",
    "Llegas con presencia. Proyectas calidez y orgullo.",
    "Llegas observando. Proyectas discreción y criterio.",
    "Llegas con suavidad. Proyectas amabilidad y sentido estético.",
    "Llegas con intensidad. Proyectas misterio y fuerza.",
    "Llegas con entusiasmo. Proyectas apertura y humor.",
    "Llegas con seriedad. Proyectas responsabilidad y distancia.",
    "Llegas distinto. Proyectas originalidad y cierta lejanía.",
    "Llegas con suavidad. Proyectas sensibilidad y adaptación."
  ];

  var medioCielo = [
    "Tu vocación pide iniciativa propia y liderazgo.",
    "Tu vocación pide constancia, recursos y algo que perdure.",
    "Tu vocación pide palabra, aprendizaje y versatilidad.",
    "Tu vocación pide cuidar, contener y crear pertenencia.",
    "Tu vocación pide crear y poner tu sello.",
    "Tu vocación pide servicio, método y mejora continua.",
    "Tu vocación pide vínculos, estética y acuerdos.",
    "Tu vocación pide profundidad, investigación y transformación.",
    "Tu vocación pide sentido, enseñanza y horizonte.",
    "Tu vocación pide estructura, autoridad y tiempo.",
    "Tu vocación pide innovación, comunidad y futuro.",
    "Tu vocación pide imaginar, acompañar y trascender."
  ];

  /* ---------------------------------------------------------------- *
   * Casas
   * ---------------------------------------------------------------- */
  var casas = {
    1: { nombre: "Identidad y presencia", texto: "tu manera de estar en el mundo, tu cuerpo y cómo empiezas las cosas" },
    2: { nombre: "Recursos y valor", texto: "tu dinero, tus talentos y lo que consideras que vales" },
    3: { nombre: "Comunicación y entorno", texto: "tu palabra cotidiana, tus hermanos, tus estudios y tu barrio" },
    4: { nombre: "Hogar y raíces", texto: "tu familia, tu casa, tu historia y lo que te hace sentir a salvo" },
    5: { nombre: "Creatividad y amor", texto: "el juego, el romance, los hijos, el arte y el disfrute" },
    6: { nombre: "Trabajo y salud", texto: "tu rutina, el servicio, tu cuerpo y tus hábitos" },
    7: { nombre: "Pareja y acuerdos", texto: "los vínculos de igual a igual, el matrimonio y los socios" },
    8: { nombre: "Profundidad y recursos compartidos", texto: "la intimidad, las crisis, las herencias y lo que se transforma" },
    9: { nombre: "Sentido y horizonte", texto: "tus creencias, los viajes, los estudios superiores y tu filosofía" },
    10: { nombre: "Vocación e imagen pública", texto: "tu carrera, tu reputación y el lugar que ocupas en el mundo" },
    11: { nombre: "Amistad y proyectos", texto: "los grupos, las causas, los amigos y tus sueños compartidos" },
    12: { nombre: "Interior y trascendencia", texto: "lo invisible, el descanso, tus miedos y tu mundo interior" }
  };

  /* ---------------------------------------------------------------- *
   * Aspectos
   * ---------------------------------------------------------------- */
  var aspectos = {
    conjuncion: { naturaleza: "Los dos impulsos se funden y actúan como uno.", matiz: "una mezcla intensa" },
    oposicion: { naturaleza: "Tiran hacia lados opuestos y te piden encontrar el punto medio.", matiz: "una tensión que busca equilibrio" },
    trigono: { naturaleza: "Fluyen con facilidad: es un talento que puedes dar por sentado.", matiz: "un talento natural" },
    cuadratura: { naturaleza: "Chocan y te exigen crecer: ahí está tu mejor aprendizaje.", matiz: "una fricción fértil" },
    sextil: { naturaleza: "Se ofrecen una puerta: hay oportunidad si la abres.", matiz: "una oportunidad" },
    quincuncio: { naturaleza: "No se entienden del todo y piden ajustes conscientes.", matiz: "un ajuste pendiente" },
    semisextil: { naturaleza: "Se rozan: un pequeño ajuste que cuesta ver.", matiz: "un detalle por pulir" },
    semicuadratura: { naturaleza: "Roza la fricción: una inquietud que pide atención.", matiz: "una inquietud de fondo" },
    sesquicuadratura: { naturaleza: "Fricción de fondo que se activa en las crisis.", matiz: "una tensión que vuelve" }
  };

  /* ---------------------------------------------------------------- *
   * Elementos, modalidades y fases
   * ---------------------------------------------------------------- */
  var elementos = {
    fuego: {
      nombre: "Fuego", glifo: "△",
      texto: "El fuego da impulso, entusiasmo y confianza. Te mueves por deseo y necesitas sentir que la vida vale la pena.",
      exceso: "Puede volverse impaciencia, drama o agotamiento por ir siempre al máximo.",
      falta: "Si falta, cuesta arrancar: aparece la duda, la apatía o el miedo a brillar."
    },
    tierra: {
      nombre: "Tierra", glifo: "▽",
      texto: "La tierra da cuerpo, paciencia y sentido práctico. Construyes con hechos y necesitas resultados que se puedan tocar.",
      exceso: "Puede volverse rigidez, exceso de control o miedo al cambio.",
      falta: "Si falta, cuesta concretar: las ideas quedan en el aire y la rutina se desordena."
    },
    aire: {
      nombre: "Aire", glifo: "△",
      texto: "El aire da mente, palabra y vínculo. Piensas, nombras y necesitas intercambio para sentirte vivo.",
      exceso: "Puede volverse distancia emocional, dispersión o exceso de teoría.",
      falta: "Si falta, cuesta poner en palabras: hay sensación de encierro o de no ser comprendido."
    },
    agua: {
      nombre: "Agua", glifo: "▽",
      texto: "El agua da emoción, memoria e intuición. Sientes antes de explicar y necesitas profundidad para confiar.",
      exceso: "Puede volverse reactividad, melancolía o fusión con el otro.",
      falta: "Si falta, cuesta registrar lo que sientes y aparece la sequedad o el exceso de control."
    }
  };

  var modalidades = {
    cardinal: {
      nombre: "Cardinal",
      texto: "Inicias. Tu energía abre caminos y pone las cosas en marcha, aunque a veces te cueste terminarlas."
    },
    fija: {
      nombre: "Fija",
      texto: "Sostienes. Tu energía profundiza y mantiene, aunque a veces te cueste soltar lo que ya cumplió su ciclo."
    },
    mutable: {
      nombre: "Mutable",
      texto: "Adaptas. Tu energía cambia de forma y conecta mundos, aunque a veces te cueste elegir y quedarte."
    }
  };

  var fases = [
    "Naciste en luna nueva: una página en blanco. Tu tarea es empezar algo propio, sin mapa.",
    "Naciste en luna creciente: la semilla ya rompió la tierra. Tu tarea es insistir y ajustar.",
    "Naciste en cuarto creciente: hay tensión entre lo que quieres y lo que te frena. Tu tarea es decidir.",
    "Naciste en gibosa creciente: ya ves el resultado y todavía no llega. Tu tarea es pulir y confiar.",
    "Naciste en luna llena: todo se ilumina y se ve. Tu tarea es integrar lo que descubres en el otro.",
    "Naciste en gibosa menguante: empiezas a repartir lo aprendido. Tu tarea es enseñar y ordenar.",
    "Naciste en cuarto menguante: hay que soltar una versión de ti. Tu tarea es despedirte sin culpa.",
    "Naciste en luna menguante: el ciclo se cierra. Tu tarea es descansar y preparar el siguiente comienzo."
  ];

  /* ---------------------------------------------------------------- *
   * Frase del día: cuatro variantes por signo lunar
   * ---------------------------------------------------------------- */
  var frases = [
    [ // Aries
      "Hoy el primer paso vale más que el plan perfecto: muévete antes de tenerlo todo claro.",
      "Tu energía pide salida: descarga el cuerpo y deja de esperar el momento justo.",
      "Di lo que necesitas sin rodeos; hoy la franqueza abre más puertas que la prudencia.",
      "Empieza por lo que te entusiasma, no por lo que te obliga: el resto se ordena después."
    ],
    [ // Tauro
      "Hoy el cuerpo tiene razón: come despacio, camina, toca lo que tengas cerca.",
      "No todo se resuelve hoy. Riega lo que ya plantaste y confía en el tiempo.",
      "Date un lujo pequeño y real: el placer también es una forma de sostenerte.",
      "Pon un límite amable a lo que te apura; tu ritmo es parte de tu valor."
    ],
    [ // Géminis
      "Pregunta lo que no entiendes: hoy una conversación cambia el mapa.",
      "Tu mente necesita aire: escribe, llama, sal a caminar sin destino.",
      "Di las cosas de otra manera y verás cómo se desarma el nudo.",
      "Aprende algo inútil: esa curiosidad es la que te devuelve las ganas."
    ],
    [ // Cáncer
      "Hoy vuelve a lo que te cuida: una casa, una voz, una comida de la infancia.",
      "Siente antes de decidir; tu emoción sabe cosas que tu cabeza todavía no.",
      "Protege tu energía sin culpa: no tienes que estar disponible para todos.",
      "Nombra lo que echas de menos; nombrarlo ya es una forma de recuperarlo."
    ],
    [ // Leo
      "Hoy muéstrate: lo que haces merece ser visto y celebrado.",
      "Juega en serio: la creatividad no es un lujo, es tu manera de respirar.",
      "Da calor sin esperar devolución y mira cómo vuelve.",
      "Reconoce tu esfuerzo en voz alta; nadie más va a hacerlo por ti hoy."
    ],
    [ // Virgo
      "Ordena una sola cosa y deja el resto para mañana: así también se avanza.",
      "Tu cuerpo te está hablando en voz baja; escúchalo antes de que grite.",
      "Haz menos y hazlo bien: la calidad también es una forma de descanso.",
      "Corrige sin castigarte; el detalle importa, pero tú importas más."
    ],
    [ // Libra
      "Hoy elige tú: la armonía no es decir que sí a todo.",
      "Busca a alguien con quien pensar en voz alta; tu claridad es compartida.",
      "Un gesto bello, aunque sea pequeño, puede enderezar el día.",
      "Di lo que te molesta con suavidad, sin desaparecer."
    ],
    [ // Escorpio
      "Hoy no te quedes en la superficie: lo que evitas es justo lo que te transforma.",
      "Suelta un control que ya no te protege y mira qué queda en pie.",
      "Tu intensidad es un don; elige dónde ponerla.",
      "Confía en una sola persona y deja que te vea."
    ],
    [ // Sagitario
      "Hoy amplía el horizonte: una idea, un viaje, una conversación con alguien distinto.",
      "Ríete de lo que te tiene atado; el humor también es perspectiva.",
      "Di que sí a lo que te entusiasma y no pidas permiso.",
      "Busca el sentido, pero no olvides el paso que tienes delante."
    ],
    [ // Capricornio
      "Hoy construye un ladrillo, no la casa entera.",
      "Tu constancia está dando frutos que todavía no ves; sigue.",
      "Pide ayuda: la autoridad también se ejerce delegando.",
      "Descansa sin culpa; tu cuerpo también es parte del proyecto."
    ],
    [ // Acuario
      "Hoy piensa por tu cuenta y no te disculpes por ello.",
      "Busca a tu gente: la comunidad también es un lugar de descanso.",
      "Cambia un hábito pequeño y mira cómo se mueve el sistema.",
      "Tu distancia también cuida; úsala para ver mejor."
    ],
    [ // Piscis
      "Hoy escucha lo que sientes antes de tener que explicarlo.",
      "Un poco de belleza y silencio te devuelve al centro.",
      "Perdona algo, aunque sea solo por dentro; soltar también es avanzar.",
      "Tu sensibilidad no es debilidad: es la forma en que captas el mundo."
    ]
  ];

  /* ---------------------------------------------------------------- *
   * Tránsitos: una línea según el aspecto entre el cielo de hoy y la carta
   * ---------------------------------------------------------------- */
  var transitos = {
    conjuncion: "{t} se une a tu {n}: el tema del día pasa por ahí, para bien o para mal.",
    oposicion: "{t} frente a tu {n}: algo del exterior te muestra lo que te falta o lo que te sobra.",
    trigono: "{t} en trígono a tu {n}: la energía fluye; úsala en algo concreto.",
    cuadratura: "{t} en cuadratura a tu {n}: fricción útil, si no la conviertes en pelea.",
    sextil: "{t} en sextil a tu {n}: se abre una puerta pequeña; cruza tú.",
    quincuncio: "{t} en quincuncio a tu {n}: algo no encaja y pide un ajuste consciente."
  };

  root.Textos = {
    ORDEN: ORDEN,
    signos: signos,
    planetas: planetas,
    enSigno: enSigno,
    ascendente: ascendente,
    medioCielo: medioCielo,
    casas: casas,
    aspectos: aspectos,
    elementos: elementos,
    modalidades: modalidades,
    fases: fases,
    frases: frases,
    transitos: transitos
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
