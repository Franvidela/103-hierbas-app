/*
 * Señario · LSCh paso a paso
 * Currículo del curso: 6 etapas, 30 lecciones y textos de cultura sorda.
 * Las señas se referencian por su glosa y se resuelven contra data/senas.js.
 */
window.SENARIO_CURSO = {
  etapas: [
    {
      id: "empezar",
      nombre: "Empezar",
      lema: "La lengua, la mirada y el alfabeto",
      descripcion: "Antes de la primera seña: qué es la LSCh, cómo se escucha con los ojos y cómo se deletrea tu nombre."
    },
    {
      id: "saludar",
      nombre: "Saludar",
      lema: "Abrir la conversación",
      descripcion: "Saludos, cortesía y presentaciones. Las primeras frases que sirven todos los días."
    },
    {
      id: "personas",
      nombre: "Personas",
      lema: "Familia, amistades y estados",
      descripcion: "Nombrar a quienes te rodean, describirlos y decir cómo están."
    },
    {
      id: "diario",
      nombre: "Vida diaria",
      lema: "Casa, comida y tiempo",
      descripcion: "El vocabulario concreto del día a día, el que más se usa en una conversación real."
    },
    {
      id: "conversar",
      nombre: "Conversar",
      lema: "Verbos, preguntas y espacio",
      descripcion: "Armar frases, negar, preguntar y usar el espacio como gramática."
    },
    {
      id: "cultura",
      nombre: "Cultura sorda",
      lema: "Comunidad, derechos e historia",
      descripcion: "La LSCh no se aprende solo con las manos: también se aprende con respeto y contexto."
    }
  ],

  lecciones: [
    {
      id: "lsch",
      etapa: "empezar",
      titulo: "La LSCh es una lengua",
      idea: "Visual, gestual y con gramática propia.",
      objetivo: "Entender qué es la Lengua de Señas Chilena y por qué no es mímica.",
      teoria: [
        "La Lengua de Señas Chilena (LSCh) es la lengua natural de la comunidad sorda de Chile. Es visual: se recibe por los ojos. Es gestual: se produce con las manos, el cuerpo, la cara y la mirada. Tiene su propio vocabulario, su gramática y sus variaciones regionales.",
        "No es mímica ni castellano hecho con las manos. Por eso se aprende como cualquier lengua: usándola, mirando a personas sordas y practicando con constancia. La legislación chilena reconoce su carácter de lengua oficial de las personas sordas."
      ],
      senas: ["LENGUA-DE-SEÑAS", "SORDO/A", "OYENTE", "CULTURA", "CHILE", "LEY"],
      frase: {
        es: "La LSCh es la lengua de la comunidad sorda.",
        glosas: ["LENGUA-DE-SEÑAS", "SORDO/A", "CULTURA"],
        nota: "En LSCh suele ir primero el tema (de qué se habla) y después el comentario."
      },
      tip: "SORDO/A no es un insulto: es la palabra con la que la comunidad se nombra a sí misma."
    },
    {
      id: "mirada",
      etapa: "empezar",
      titulo: "Escuchar con los ojos",
      idea: "La mirada es parte de la gramática.",
      objetivo: "Aprender a llamar la atención y a sostener el contacto visual.",
      teoria: [
        "La conversación empieza por la mirada. Si estás de espaldas o mirando el teléfono, la otra persona no puede «escucharte». En su cara están la pregunta, la negación y el énfasis.",
        "Para llamar la atención de una persona sorda, agita la mano en su campo visual, toca suavemente su hombro o enciende y apaga la luz. No le lances objetos ni le grites: no sirve y molesta."
      ],
      senas: ["MIRAR", "VER", "ESCUCHAR", "HABLAR", "DECIR", "CONOCER"],
      frase: {
        es: "Mírame, te estoy hablando.",
        glosas: ["MIRAR", "HABLAR"],
        nota: "En LSCh, «escuchar» es mirar: la atención visual cumple la función del oído."
      },
      tip: "Mantén la mirada en la cara, no solo en las manos. La cara también habla."
    },
    {
      id: "alfabeto-1",
      etapa: "empezar",
      titulo: "El alfabeto, primera parte",
      idea: "A, B, C… hasta la J.",
      objetivo: "Reconocer las diez primeras letras del alfabeto dactilológico.",
      teoria: [
        "El alfabeto dactilológico tiene 27 letras: las 26 del español más la Ñ. Se usa para deletrear nombres propios, siglas y palabras que no tienen una seña propia.",
        "Cada letra es una configuración de la mano. Hazlas despacio, a la altura del pecho y sin tapar la boca. Empieza por A–J y practica tu nombre completo."
      ],
      tipo: "alfabeto",
      letras: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
      senas: ["ESCRIBIR", "LEER", "NOMBRE", "FIRMA", "PRESENTAR-PERSONA"],
      frase: {
        es: "Mi nombre se escribe F-R-A-N-C-I-S-C-O.",
        glosas: ["NOMBRE", "ESCRIBIR"],
        nota: "Al deletrear no se separan las letras con pausas largas: se forma una sola palabra."
      },
      tip: "Practica cinco minutos al día. La fluidez llega por repetición corta, no por sesiones largas."
    },
    {
      id: "alfabeto-2",
      etapa: "empezar",
      titulo: "El alfabeto, segunda parte",
      idea: "De la K a la Z, con la Ñ.",
      objetivo: "Completar el alfabeto dactilológico y deletrear con soltura.",
      teoria: [
        "Las letras con movimiento de muñeca —como la J y la Z— se dibujan en el aire. Las demás son configuraciones fijas de los dedos.",
        "La Ñ tiene su propia forma y no se reemplaza por la N. Es una letra del español de Chile y aparece en nombres como «Muñoz» o «Ñuble»."
      ],
      tipo: "alfabeto",
      letras: ["K", "L", "M", "N", "Ñ", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"],
      senas: ["ESCRIBIR", "LEER", "FIRMA", "CONOCER", "PRESENTAR-PERSONA"],
      frase: {
        es: "¿Cómo se escribe tu apellido?",
        glosas: ["NOMBRE", "ESCRIBIR", "QUÉ"],
        nota: "Para preguntar por la escritura se puede señalar el aire como si se escribiera."
      },
      tip: "Deletrea tu nombre y tu apellido en voz baja, mirando la forma de cada mano."
    },
    {
      id: "saludos",
      etapa: "saludar",
      titulo: "Hola y chao",
      idea: "Abrir y cerrar una conversación.",
      objetivo: "Saludar y despedirte según el momento del día.",
      teoria: [
        "Saludar abre la conversación. En LSCh el saludo se acompaña de contacto visual y, muchas veces, de una sonrisa. HOLA también sirve para decir «qué gusto verte».",
        "BUENOS DÍAS, BUENAS TARDES y BUENAS NOCHES se eligen según la hora. CHAO cierra la conversación; también puedes usar «nos vemos»."
      ],
      senas: ["HOLA", "CHAO", "BUENOS-DÍAS", "BUENAS-TARDES", "BUENAS-NOCHES", "SALUDO"],
      frase: {
        es: "Hola, buenas tardes.",
        glosas: ["HOLA", "BUENAS-TARDES"],
        nota: "Saludar dos veces seguidas es normal al entrar a un lugar: primero a todos, después a cada persona."
      },
      tip: "Un saludo sin mirada se siente frío. Mira a la persona antes de levantar las manos."
    },
    {
      id: "cortesia",
      etapa: "saludar",
      titulo: "Por favor y gracias",
      idea: "La cortesía también se hace con la cara.",
      objetivo: "Pedir, agradecer y disculparte en LSCh.",
      teoria: [
        "POR FAVOR, GRACIAS y PERDÓN son señas de cortesía que suavizan cualquier petición. La expresión facial acompaña: una sonrisa leve para agradecer, una mirada seria para disculparse.",
        "GRACIAS tiene una forma formal y otra coloquial. Ambas son correctas; la elección depende del contexto y de la confianza."
      ],
      senas: ["POR-FAVOR", "GRACIAS", "PERDÓN", "DISCULPA", "BIENVENIDA", "FAVOR"],
      frase: {
        es: "Gracias, por favor.",
        glosas: ["GRACIAS", "POR-FAVOR"],
        nota: "Puedes tocar el pecho con la mano al agradecer: refuerza la sinceridad."
      },
      tip: "Si no entendiste algo, pide de nuevo con POR FAVOR y una cara de duda. Es mejor que asentir sin comprender."
    },
    {
      id: "quien-soy",
      etapa: "saludar",
      titulo: "Quién soy",
      idea: "Señalarse también es un pronombre.",
      objetivo: "Presentarte, decir tu nombre y explicar si eres sordo u oyente.",
      teoria: [
        "En LSCh no hace falta una seña especial para YO: te señalas con el índice. Lo mismo ocurre con TÚ y con él o ella: la dirección de la mano y el espacio hacen el trabajo.",
        "Tu nombre se puede deletrear. Muchas personas sordas tienen además un nombre-seña, una seña personal que les da la comunidad; no se inventa ni se elige uno mismo."
      ],
      senas: ["SORDO/A", "OYENTE", "NOMBRE", "EDAD", "PERSONA", "FIRMA"],
      frase: {
        es: "Yo soy oyente. Mi nombre es…",
        glosas: ["OYENTE", "NOMBRE", "ESCRIBIR"],
        nota: "La seña de YO es apuntarse al pecho; no se usa la misma seña que para señalar a otra persona."
      },
      tip: "Di «persona sorda», no «sordomudo»: la mayoría de las personas sordas habla con las manos, no es muda."
    },
    {
      id: "presentarse",
      etapa: "saludar",
      titulo: "Te presento a…",
      idea: "El espacio ordena a las personas.",
      objetivo: "Presentar a alguien y reconocer a un conocido.",
      teoria: [
        "PRESENTAR-PERSONA se usa cuando pones a dos personas en contacto. Primero señalas a una, luego a la otra, y explicas la relación: «mi amiga», «mi hermano», «mi profesora».",
        "En LSCh las personas ocupan lugares imaginarios frente a ti. Si vuelves a mencionar a alguien, señala el mismo punto: así se entiende de quién hablas sin repetir el nombre."
      ],
      senas: ["PRESENTAR-PERSONA", "CONOCER", "AMIGO/A", "NOSOTROS/AS", "TAMBIÉN", "NO"],
      frase: {
        es: "Te presento a mi amiga.",
        glosas: ["PRESENTAR-PERSONA", "AMIGO/A"],
        nota: "Mira a la persona a la que presentas, no solo a la que escucha."
      },
      tip: "Cuando te presenten, mira a la persona y saluda con la mano. Evita mirar solo a quien hace la presentación."
    },
    {
      id: "preguntas-1",
      etapa: "saludar",
      titulo: "¿Cómo estás?",
      idea: "Las cejas también preguntan.",
      objetivo: "Hacer las primeras preguntas y responder sobre tu estado.",
      teoria: [
        "Las preguntas se construyen con la cara: cejas arriba para las preguntas de sí o no; cejas fruncidas y mirada sostenida para preguntas con QUÉ, QUIÉN, CÓMO, DÓNDE.",
        "El orden de las señas puede cambiar según el énfasis, pero la cara no es opcional. Una pregunta dicha con cara neutra puede sonar a afirmación."
      ],
      senas: ["QUÉ", "QUIÉN", "CÓMO", "CÓMO-ESTÁS", "QUÉ-HACES", "BIEN", "MAL"],
      frase: {
        es: "¿Cómo estás?",
        glosas: ["CÓMO-ESTÁS"],
        nota: "Las cejas suben al preguntar y la cabeza se inclina levemente hacia la otra persona."
      },
      tip: "Si te responden «bien» con la cara seria, no está bien: la cara también significa."
    },
    {
      id: "familia",
      etapa: "personas",
      titulo: "Mi familia",
      idea: "Nombrar a los tuyos.",
      objetivo: "Presentar a los miembros de tu familia nuclear.",
      teoria: [
        "La familia se presenta en el espacio: ubica a cada persona en un punto y mantén ese punto durante la conversación. Así se evita repetir «mi mamá» cada vez.",
        "En LSCh no hacen falta artículos como «el» o «la». El contexto y el orden de las señas organizan la frase."
      ],
      senas: ["FAMILIA-NUCLEAR", "FAMILIA-EXTENSA", "MAMÁ", "PAPÁ", "HERMANO/A", "HIJO/A"],
      frase: {
        es: "Mi familia: mamá, papá y mi hermano.",
        glosas: ["FAMILIA-NUCLEAR", "MAMÁ", "PAPÁ", "HERMANO/A"],
        nota: "Puedes apoyar cada seña en un punto distinto del espacio para diferenciar a cada persona."
      },
      tip: "MAMÁ y PAPÁ se hacen cerca del rostro; no las hagas a la altura de la cintura."
    },
    {
      id: "abuelos",
      etapa: "personas",
      titulo: "Abuelos y tíos",
      idea: "La familia se extiende.",
      objetivo: "Hablar de abuelos, tíos, primos y nietos.",
      teoria: [
        "La familia extensa suma abuelos, tíos, primos y sobrinos. Muchas de estas señas se relacionan entre sí por el movimiento y la ubicación: la generación se marca en el espacio.",
        "PAREJA y ESPOSO/A nombran relaciones de afecto y compromiso. Se usan con naturalidad, sin rodeos."
      ],
      senas: ["ABUELO/A", "NIETO/A", "TÍO", "PRIMO/A", "SOBRINO/A", "PAREJA"],
      frase: {
        es: "Mi abuela y mi tío.",
        glosas: ["ABUELO/A", "TÍO"],
        nota: "Puedes presentar a varias personas seguidas, marcando un punto para cada una."
      },
      tip: "Pregunta antes de usar una seña familiar que no conoces: cada familia puede tener variantes."
    },
    {
      id: "retrato",
      etapa: "personas",
      titulo: "Describir personas",
      idea: "Edad, género y apariencia.",
      objetivo: "Describir a una persona con las señas básicas.",
      teoria: [
        "Para describir a alguien se combinan varias señas: género, edad, rasgos y ropa. El orden habitual va de lo general a lo particular.",
        "Las señas de personas se hacen en el espacio, no sobre el cuerpo de la otra persona. Señalar es normal en LSCh; no es de mala educación."
      ],
      senas: ["HOMBRE", "MUJER", "JOVEN", "NIÑO/A", "ADULTO", "VIEJO/A"],
      frase: {
        es: "Es una mujer joven.",
        glosas: ["MUJER", "JOVEN"],
        nota: "La misma frase puede llevar una seña de tamaño o de rasgo para precisar la descripción."
      },
      tip: "Describir no es juzgar. Empieza por lo que se ve y evita comentarios sobre el cuerpo que no aportan."
    },
    {
      id: "amistad",
      etapa: "personas",
      titulo: "Amistad y respeto",
      idea: "Las relaciones también se nombran.",
      objetivo: "Hablar de amistades, vecinos y compañeros.",
      teoria: [
        "AMIGO/A, VECINO/A y COMPAÑERO/A describen distintos tipos de relación. Se pueden combinar con verbos como CONOCER, QUERER o AMAR.",
        "El respeto se muestra en cómo te diriges a la otra persona: mirándola, esperando tu turno y no invadiendo su espacio."
      ],
      senas: ["AMIGO/A", "VECINO/A", "COMPAÑERO/A", "PERSONA", "AMAR", "RESPETO"],
      frase: {
        es: "Mi amiga es mi vecina.",
        glosas: ["AMIGO/A", "VECINO/A"],
        nota: "Al presentar a alguien puedes unir las dos señas con un pequeño movimiento hacia el mismo punto."
      },
      tip: "AMAR y AMIGO/A no son lo mismo. Una seña puede expresar cariño y la otra, amor."
    },
    {
      id: "estados",
      etapa: "personas",
      titulo: "Cómo estoy",
      idea: "La cara da la intensidad.",
      objetivo: "Expresar emociones y estados físicos.",
      teoria: [
        "FELIZ, TRISTE, ENOJADO/A, CANSADO/A, ENFERMO/A y TRANQUILO/A se entienden mejor cuando la cara acompaña la seña. La expresión no es decoración: es parte del mensaje.",
        "La intensidad se marca con el tamaño del movimiento y con la cara. No hace falta añadir «muy»: basta con exagerar un poco la expresión."
      ],
      senas: ["FELIZ", "TRISTE", "ENOJADO/A", "CANSADO/A", "ENFERMO/A", "TRANQUILO/A"],
      frase: {
        es: "Estoy cansado.",
        glosas: ["CANSADO/A"],
        nota: "Señálate primero y luego haz la seña del estado, con la cara correspondiente."
      },
      tip: "No exageres emociones que no sientes. La autenticidad se nota también en LSCh."
    },
    {
      id: "casa",
      etapa: "diario",
      titulo: "La casa",
      idea: "Muebles y espacios de todos los días.",
      objetivo: "Nombrar partes de la casa y algunos muebles.",
      teoria: [
        "Para hablar de la casa se usa el espacio como un plano: puedes señalar a la izquierda la cocina, a la derecha el dormitorio, al frente la puerta. Ese mapa mental se mantiene durante la conversación.",
        "Los muebles se nombran con señas concretas y muchas veces icónicas: la forma de la seña recuerda al objeto."
      ],
      senas: ["CASA", "MESA", "SILLA", "CAMA", "VENTANA", "DORMITORIO"],
      frase: {
        es: "Mi casa tiene mesa y sillas.",
        glosas: ["CASA", "MESA", "SILLA"],
        nota: "No hace falta decir «tiene»: la presencia de los objetos en el espacio ya lo indica."
      },
      tip: "Cuando visites una casa, pregunta dónde sentarte. Es una muestra de respeto y una buena oportunidad para practicar."
    },
    {
      id: "cocina",
      etapa: "diario",
      titulo: "Cocina y patio",
      idea: "Los lugares de la casa.",
      objetivo: "Ubicar las habitaciones y los objetos comunes.",
      teoria: [
        "COCINA, BAÑO, DORMITORIO y PATIO son lugares. Para ubicarlos, usa el espacio: cerca, lejos, arriba, abajo, a la izquierda o a la derecha.",
        "Los objetos como LLAVE, TELEVISIÓN o COMPUTADOR se pueden señalar si están a la vista. Señalar no reemplaza la seña: la acompaña."
      ],
      senas: ["COCINA", "BAÑO", "PATIO", "LLAVE", "TELEVISIÓN", "COMPUTADOR"],
      frase: {
        es: "La cocina está al fondo.",
        glosas: ["COCINA"],
        nota: "La dirección de la mirada y un pequeño movimiento hacia el fondo completan la idea."
      },
      tip: "Si no sabes dónde está algo, pregunta con DÓNDE y la seña del lugar. Es una frase corta y muy útil."
    },
    {
      id: "comida",
      etapa: "diario",
      titulo: "En la mesa",
      idea: "Lo que comemos y bebemos.",
      objetivo: "Nombrar alimentos y bebidas básicas.",
      teoria: [
        "AGUA, PAN, LECHE, CAFÉ, TÉ y FRUTA son señas de uso diario. Muchas se hacen cerca de la boca porque el significado está relacionado con comer o beber.",
        "En una mesa, la conversación sigue las mismas reglas: mira a la persona, espera tu turno y no hables con la boca llena de señas."
      ],
      senas: ["AGUA", "PAN", "LECHE", "CAFÉ", "TÉ", "FRUTA"],
      frase: {
        es: "Quiero agua, por favor.",
        glosas: ["AGUA", "QUERER", "POR-FAVOR"],
        nota: "El orden puede ser AGUA + QUERER + POR FAVOR; la cara de duda suaviza la petición."
      },
      tip: "En un café o restaurante, puedes escribir el pedido si el ruido o la luz dificultan la conversación."
    },
    {
      id: "comer",
      etapa: "diario",
      titulo: "Hambre y sed",
      idea: "Pedir y expresar necesidades.",
      objetivo: "Decir que tienes hambre o sed y pedir lo necesario.",
      teoria: [
        "HAMBRE y SED expresan necesidades básicas. Se pueden reforzar con COMER o BEBER para ser más claros.",
        "PLATO, VASO y CUCHARA permiten pedir lo que falta en la mesa. Si necesitas algo, pídelo directamente: en LSCh la franqueza no es descortesía."
      ],
      senas: ["COMER", "BEBER-DE-BOTELLA", "HAMBRE", "SED", "PLATO", "VASO"],
      frase: {
        es: "Tengo hambre.",
        glosas: ["HAMBRE"],
        nota: "La seña se hace sobre el estómago o cerca de él; la cara acompaña la necesidad."
      },
      tip: "BEBER-DE-BOTELLA es una seña específica. Para un vaso, usa VASO y el gesto de beber."
    },
    {
      id: "rutina",
      etapa: "diario",
      titulo: "Hoy, ayer, mañana",
      idea: "El tiempo se ubica en el espacio.",
      objetivo: "Hablar del día y de la hora.",
      teoria: [
        "El tiempo se representa en una línea imaginaria: hacia atrás lo pasado, hacia adelante lo futuro, y el presente cerca del cuerpo. Por eso AYER y MAÑANA se hacen en direcciones distintas.",
        "HORA y QUÉ-HORA-ES permiten preguntar y responder. Para los minutos se usan números, que se hacen con los dedos."
      ],
      senas: ["HOY", "AYER", "MAÑANA", "DÍA", "NOCHE", "HORA"],
      frase: {
        es: "Mañana, ¿a qué hora?",
        glosas: ["MAÑANA", "QUÉ-HORA-ES"],
        nota: "La pregunta lleva cejas fruncidas y un pequeño movimiento de cabeza."
      },
      tip: "Cuando hables de un día, apunta hacia adelante con la mano abierta: el futuro se ve «al frente»."
    },
    {
      id: "semana",
      etapa: "diario",
      titulo: "La semana y el año",
      idea: "Organizar el calendario.",
      objetivo: "Nombrar la semana, el mes, el año y los días.",
      teoria: [
        "SEMANA, MES y AÑO permiten ubicar planes. Los días de la semana tienen señas propias; no hace falta deletrearlos.",
        "MEDIODÍA, ANTES y DESPUÉS ordenan la rutina. Puedes combinar varias señas de tiempo al inicio de la frase: «el lunes en la noche»."
      ],
      senas: ["SEMANA", "MES", "AÑO", "LUNES", "DOMINGO", "MEDIODÍA", "DESPUÉS", "ANTES"],
      frase: {
        es: "El lunes en la noche.",
        glosas: ["LUNES", "NOCHE"],
        nota: "Los marcadores de tiempo suelen ir al principio de la frase."
      },
      tip: "Usa un calendario visible cuando acuerdes una cita: evita malentendidos con fechas."
    },
    {
      id: "querer",
      etapa: "conversar",
      titulo: "Querer, poder, saber",
      idea: "Los verbos que abren posibilidades.",
      objetivo: "Expresar deseos, necesidades y capacidades.",
      teoria: [
        "QUERER, NECESITAR, PODER, SABER, ENTENDER y APRENDER son verbos muy frecuentes. En LSCh no se conjugan como en castellano: la persona y el tiempo se marcan con el contexto, el espacio y la cara.",
        "PODER y SABER cambian de sentido según la expresión: afirmación, duda o pregunta. La cara es la que conjuga."
      ],
      senas: ["QUERER", "NECESITAR", "PODER", "SABER", "ENTENDER", "APRENDER"],
      frase: {
        es: "Quiero aprender LSCh.",
        glosas: ["QUERER", "APRENDER", "LENGUA-DE-SEÑAS"],
        nota: "La seña de QUERER se hace con las manos hacia el pecho, como atrayendo el deseo."
      },
      tip: "Aprender una lengua lleva tiempo. Celebra las frases pequeñas: son las que se usan de verdad."
    },
    {
      id: "hacer",
      etapa: "conversar",
      titulo: "Hacer y ayudar",
      idea: "Verbos de la vida cotidiana.",
      objetivo: "Hablar de acciones, trabajo y estudio.",
      teoria: [
        "HACER, TRABAJAR, ESTUDIAR, AYUDAR, ESPERAR, IR y VENIR describen acciones. IR y VENIR incorporan la dirección: la mano se mueve hacia el lugar real o imaginario.",
        "El verbo puede ir al final de la frase o al principio, según lo que quieras destacar. Lo importante es que el espacio y la mirada sean coherentes."
      ],
      senas: ["HACER", "TRABAJAR", "ESTUDIAR", "AYUDAR", "ESPERAR", "IR", "VENIR"],
      frase: {
        es: "Voy a trabajar.",
        glosas: ["IR", "TRABAJAR"],
        nota: "Si el trabajo está lejos, alarga el movimiento de IR hacia ese punto."
      },
      tip: "AYUDAR se ofrece con la mano abierta, no se impone. Pregunta antes de intervenir."
    },
    {
      id: "decir-no",
      etapa: "conversar",
      titulo: "Decir que no",
      idea: "Negar con las manos y con la cara.",
      objetivo: "Usar la negación y sus formas verbales.",
      teoria: [
        "La negación en LSCh no es solo una seña: la cabeza niega, las cejas se juntan y la mirada acompaña. El NO manual refuerza lo que la cara ya está diciendo.",
        "Muchos verbos tienen una forma negativa propia: NO-PODER, NO-SABER, NO-ENTENDER, NO-GUSTAR, NO-HABER. Úsalas: suenan más naturales que «NO + PODER»."
      ],
      senas: ["NO", "NO-PODER", "NO-SABER", "NO-ENTENDER", "NO-GUSTAR", "NO-HABER"],
      frase: {
        es: "No entiendo.",
        glosas: ["NO-ENTENDER"],
        nota: "Acompaña con cejas juntas y un leve movimiento de cabeza. No es falta de atención: es pedir ayuda."
      },
      tip: "Decir «no entiendo» es una señal de atención, no de fracaso. Repite o pide que te expliquen de otra forma."
    },
    {
      id: "gustos",
      etapa: "conversar",
      titulo: "Me gusta, no me gusta",
      idea: "Hablar de preferencias.",
      objetivo: "Expresar gustos y comparar preferencias.",
      teoria: [
        "GUSTAR y NO-GUSTAR permiten hablar de comidas, lugares, personas y actividades. El objeto del gusto puede ir antes o después de la seña.",
        "MÁS, MENOS y POCO/A comparan cantidades e intensidades. Con la cara, puedes decir «me gusta mucho» sin añadir una palabra extra."
      ],
      senas: ["GUSTAR", "NO-GUSTAR", "AMAR", "FAVORITO/A", "MÁS", "MENOS", "POCO/A"],
      frase: {
        es: "Me gusta el café.",
        glosas: ["CAFÉ", "GUSTAR"],
        nota: "La cara de satisfacción refuerza el gusto; no hace falta sonreír exageradamente."
      },
      tip: "Pregunta «¿te gusta?» con la cara y espera la respuesta. No des por hecho lo que le gusta a otra persona."
    },
    {
      id: "lugares",
      etapa: "conversar",
      titulo: "Ir y venir por la ciudad",
      idea: "Lugares y transporte.",
      objetivo: "Hablar de adónde vas y cómo llegas.",
      teoria: [
        "CASA, ESCUELA, TRABAJO, UNIVERSIDAD y HOSPITAL son lugares frecuentes. Al nombrarlos, puedes ubicarlos en el espacio y luego mover la mano hacia ellos al usar IR o VENIR.",
        "BUS, METRO y otras señas de transporte permiten contar cómo te desplazas. La dirección del movimiento indica el trayecto."
      ],
      senas: ["CASA", "ESCUELA", "TRABAJO", "UNIVERSIDAD", "HOSPITAL", "BUS", "METRO"],
      frase: {
        es: "Voy en metro al trabajo.",
        glosas: ["METRO", "IR", "TRABAJO"],
        nota: "El orden puede variar; lo importante es que el movimiento de IR apunte hacia el trabajo."
      },
      tip: "Si te pierdes, pide ayuda con una frase corta: «DÓNDE + METRO» y muestra el mapa del teléfono."
    },
    {
      id: "preguntas-2",
      etapa: "conversar",
      titulo: "Preguntar más",
      idea: "Dónde, cuándo, cuál, cuánto.",
      objetivo: "Ampliar el repertorio de preguntas.",
      teoria: [
        "DÓNDE, CUÁNDO, CUÁL y CUÁNTO/S amplían las preguntas. Cada una tiene una expresión facial propia: cejas fruncidas, mirada sostenida y una leve inclinación de cabeza.",
        "QUÉ-HORA-ES y HORA sirven para organizar encuentros. Para los minutos, se usan números con los dedos."
      ],
      senas: ["DÓNDE", "CUÁNDO", "CUÁL", "CUÁNTO/S", "QUÉ-HORA-ES", "HORA"],
      frase: {
        es: "¿Dónde está la escuela?",
        glosas: ["ESCUELA", "DÓNDE"],
        nota: "El orden tema + pregunta es muy común: primero el lugar, después la interrogación."
      },
      tip: "Si la otra persona frunce el ceño, no está enojada: probablemente está preguntando algo."
    },
    {
      id: "comunidad",
      etapa: "cultura",
      titulo: "Una comunidad con historia",
      idea: "No es una discapacidad: es una minoría lingüística.",
      objetivo: "Entender la comunidad sorda como comunidad cultural.",
      teoria: [
        "La comunidad sorda es una minoría lingüística y cultural. Comparte una lengua, una historia y formas propias de relacionarse. No todas las personas sordas usan LSCh, y no todas las personas que usan LSCh son sordas.",
        "La seña de identidad —el nombre-seña— suele describir un rasgo, un gusto o una anécdota. Se recibe de la comunidad y puede cambiar con el tiempo."
      ],
      senas: ["SORDO/A", "CULTURA", "LENGUA-DE-SEÑAS", "HISTORIA", "RESPETO", "DERECHO"],
      frase: {
        es: "La comunidad sorda tiene cultura e historia.",
        glosas: ["SORDO/A", "CULTURA", "HISTORIA"],
        nota: "CULTURA e HISTORIA son señas abstractas: la cara y el contexto ayudan a darles sentido."
      },
      tip: "No hables de «los sordos» como un grupo homogéneo. Hay diversidad de identidades, lenguas y experiencias."
    },
    {
      id: "derechos",
      etapa: "cultura",
      titulo: "Derechos lingüísticos",
      idea: "La ley también habla LSCh.",
      objetivo: "Conocer el reconocimiento legal de la LSCh.",
      teoria: [
        "La Ley 20.422 reconoce a la comunidad sorda como minoría lingüística y cultural. La Ley 21.303, de 2021, actualiza ese estatuto y promueve el uso de la LSCh en educación, trabajo, salud y otros ámbitos.",
        "La ley también señala que la enseñanza de la LSCh sea realizada preferentemente por personas sordas calificadas. Aprender de la comunidad no es un detalle: es parte del derecho."
      ],
      senas: ["LEY", "DERECHO", "EDUCACIÓN", "INTÉRPRETE", "CHILE", "RESPETO"],
      frase: {
        es: "La ley reconoce la LSCh.",
        glosas: ["LEY", "LENGUA-DE-SEÑAS", "DERECHO"],
        nota: "Para hablar de leyes y derechos, el contexto y la precisión importan más que la velocidad."
      },
      tip: "Pedir un intérprete es ejercer un derecho, no pedir un favor."
    },
    {
      id: "escuela",
      etapa: "cultura",
      titulo: "Aprender y enseñar",
      idea: "La educación bilingüe.",
      objetivo: "Vocabulario de escuela y aprendizaje.",
      teoria: [
        "La educación bilingüe para personas sordas propone la LSCh como primera lengua y el español escrito como segunda. No se trata de traducir palabra por palabra, sino de aprender dos lenguas completas.",
        "ESCUELA, UNIVERSIDAD, PROFESOR/A y ALUMNO/A permiten hablar de la vida educativa. APRENDER y ESTUDIAR son verbos que se usan a diario."
      ],
      senas: ["ESCUELA", "UNIVERSIDAD", "PROFESOR/A", "ALUMNO/A", "APRENDER", "ESTUDIAR"],
      frase: {
        es: "En la escuela, el profesor enseña y el alumno aprende.",
        glosas: ["ESCUELA", "PROFESOR/A", "ALUMNO/A", "APRENDER"],
        nota: "Puedes ubicar al profesor a un lado y al alumno al otro para mostrar la relación."
      },
      tip: "Una clase accesible no es solo tener intérprete: también es dar tiempo, material visual y turnos de palabra."
    },
    {
      id: "salud",
      etapa: "cultura",
      titulo: "Pedir ayuda en salud",
      idea: "Vocabulario para una urgencia.",
      objetivo: "Nombrar síntomas y pedir ayuda médica.",
      teoria: [
        "En salud, la precisión importa. MÉDICO, HOSPITAL, DOLOR, ENFERMO/A y SENTIRSE-MAL permiten explicar lo esencial y pedir ayuda.",
        "Si no hay intérprete, puedes escribir, usar el teléfono o pedir a alguien que interprete. Nunca dejes una consulta médica sin entender el diagnóstico."
      ],
      senas: ["MÉDICO", "HOSPITAL", "DOLOR", "ENFERMO/A", "SENTIRSE-MAL", "AYUDAR"],
      frase: {
        es: "Me duele. Necesito un médico.",
        glosas: ["DOLOR", "MÉDICO", "NECESITAR"],
        nota: "Señala la parte del cuerpo que duele y luego haz la seña de DOLOR."
      },
      tip: "En una urgencia, avisa primero: «SORDO/A» + «NECESITAR + INTÉRPRETE». La claridad ahorra tiempo."
    }
  ],

  cultura: [
    {
      id: "lengua",
      titulo: "La LSCh es una lengua completa",
      resumen: "Tiene gramática, vocabulario y variaciones regionales. No es mímica ni castellano con las manos.",
      parrafos: [
        "La Lengua de Señas Chilena (LSCh) es la lengua natural de la comunidad sorda de Chile. Se recibe por la vista y se produce con las manos, el cuerpo, la cara y la mirada. Como cualquier lengua, tiene un sistema fonológico, morfológico, sintáctico y semántico propio.",
        "Una de las diferencias más visibles con el castellano es que la gramática se construye en el espacio: las personas y los objetos ocupan lugares, y la dirección de las manos indica quién hace qué a quién. La expresión facial marca preguntas, negación e intensidad.",
        "También hay variación regional. Una seña puede cambiar entre Santiago, Concepción, Valparaíso o Antofagasta, igual que cambian las palabras de una región a otra. Esa diversidad no es un error: es riqueza lingüística."
      ],
      fuentes: [
        "Diccionario Bilingüe Lengua de Señas Chilena–Español, UMCE (2009).",
        "Ley 21.303 (2021), que actualiza el estatuto de la LSCh en la Ley 20.422."
      ]
    },
    {
      id: "comunidad",
      titulo: "Comunidad sorda, no discapacidad",
      resumen: "Una minoría lingüística y cultural con historia, arte y formas propias de vida.",
      parrafos: [
        "La comunidad sorda se define por compartir una lengua y una cultura, no por una falta. La Ley 20.422 la reconoce como minoría lingüística y cultural, y define a la persona sorda como alguien que se desarrolla de manera eminentemente visual y tiene derecho a usar la lengua de señas.",
        "Decir «sordomudo» es un error y suele resultar ofensivo: la mayoría de las personas sordas no es muda. Lo correcto es «persona sorda». Tampoco se dice «persona con capacidades diferentes» cuando lo que corresponde es nombrar la lengua y la cultura.",
        "En la comunidad circulan nombres-seña, historias, chistes, poesía y teatro en LSCh. Aprender la lengua es también aprender esa cultura."
      ],
      fuentes: [
        "Ley 20.422, artículo 6 (definiciones) y artículo 26.",
        "Wikipedia: Lengua de señas chilena (consultada en 2026)."
      ]
    },
    {
      id: "ley",
      titulo: "Qué dice la Ley 21.303",
      resumen: "Reconoce la LSCh como lengua oficial de las personas sordas y promueve su uso.",
      parrafos: [
        "La Ley 21.303, publicada en 2021, reconoce la lengua de señas chilena como lengua natural, originaria y patrimonio intangible de las personas sordas, y como elemento esencial de su cultura e identidad. El Estado reconoce su carácter de lengua oficial de las personas sordas.",
        "La ley promueve el uso de la LSCh en la educación, el mercado laboral, la salud y otros ámbitos. También establece que su enseñanza sea realizada preferentemente por personas sordas calificadas.",
        "El reconocimiento legal no basta por sí solo: la accesibilidad depende de intérpretes, subtítulos, materiales visuales y de una sociedad que aprenda a mirar."
      ],
      fuentes: [
        "Ley 21.303 (Biblioteca del Congreso Nacional de Chile).",
        "SENADIS, comunicado sobre la Ley 21.303 (2021)."
      ]
    },
    {
      id: "educacion",
      titulo: "Educación bilingüe",
      resumen: "LSCh como primera lengua y español escrito como segunda.",
      parrafos: [
        "La educación bilingüe para personas sordas propone que la LSCh sea la primera lengua y el español escrito, la segunda. No se trata de traducir palabra por palabra, sino de aprender dos lenguas completas y usarlas en contextos reales.",
        "Durante décadas predominó el enfoque oralista, que prohibía la lengua de señas en la escuela. Muchas personas sordas adultas recuerdan ese periodo como una pérdida de acceso al conocimiento y a la propia comunidad.",
        "Una clase accesible combina intérprete, materiales visuales, tiempo para procesar la información y participación real del estudiante sordo. La tecnología ayuda, pero no reemplaza la lengua."
      ],
      fuentes: [
        "Ley 20.422, artículo 34 (educación).",
        "Diccionario Bilingüe LSCh–Español, UMCE (2009), introducción."
      ]
    },
    {
      id: "interprete",
      titulo: "El intérprete no es un familiar",
      resumen: "Su rol es profesional: interpretar, no decidir ni acompañar todo.",
      parrafos: [
        "El intérprete de LSCh traduce entre la lengua de señas y el español. Su trabajo es facilitar la comunicación, no representar a la persona sorda ni tomar decisiones por ella.",
        "En una consulta médica, una reunión de trabajo o una clase, el intérprete debe estar en un lugar visible y con buena luz. La persona sorda habla directamente con la otra persona, no con el intérprete.",
        "Pedir un intérprete es ejercer un derecho. También lo es rechazar que un familiar improvise como intérprete en temas privados o complejos."
      ],
      fuentes: [
        "Ley 20.422, artículo 6 (guía intérprete) y artículo 26.",
        "Buenas prácticas de interpretación en lengua de señas."
      ]
    },
    {
      id: "respeto",
      titulo: "Cómo aprender con respeto",
      resumen: "Seis acuerdos para acercarte a la comunidad sin invadir.",
      parrafos: [
        "1. Aprende de personas sordas. Un curso con profesor o profesora sorda vale más que cualquier aplicación. Esta app es un apoyo, no un reemplazo.",
        "2. No inventes señas. Si no conoces una, deletrea o escribe. Inventar puede crear malentendidos y faltar el respeto a la lengua.",
        "3. Mira a la cara, no solo a las manos. La expresión facial es gramática.",
        "4. Avisa antes de tocar. Para llamar la atención, agita la mano o toca suavemente el hombro; no agarres ni empujes.",
        "5. No grabes ni publiques a personas sordas sin permiso. Su imagen y su lengua no son material de práctica.",
        "6. Ten paciencia. Aprender una lengua lleva años; equivocarse es parte del proceso."
      ],
      fuentes: [
        "Recomendaciones de la comunidad sorda y de docentes de LSCh.",
        "Ley 20.422, artículo 26."
      ]
    }
  ]
};
