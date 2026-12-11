/* ============================================================
   Origami — catálogo de modelos
   Los pasos son un resumen propio; cada ficha enlaza al tutorial
   completo de Origami Guide (u otra fuente) para ver los diagramas.
   ============================================================ */
(function (root) {
  'use strict';

  root.CATEGORIAS = [
    { id: 'animales', nombre: 'Animales', desc: 'Bichos, aves y mascotas de papel.' },
    { id: 'flores', nombre: 'Flores', desc: 'Pétalos, tallos y ramos que no se marchitan.' },
    { id: 'aviacion', nombre: 'Aviones y barcos', desc: 'Para volar, planear y navegar.' },
    { id: 'juguetes', nombre: 'Juguetes', desc: 'Cosas que se abren, saltan o se soplan.' },
    { id: 'cajas', nombre: 'Cajas y sobres', desc: 'Para guardar y regalar.' },
    { id: 'decoracion', nombre: 'Decoración', desc: 'Estrellas, corazones y adornos.' }
  ];

  var M = [
    /* ---------------- ANIMALES ---------------- */
    {
      id: 'grulla', diagrama: 'grulla', nombre: 'Grulla', en: 'Crane', cat: 'animales', dif: 3, min: 20,
      papel: 'Cuadrado de 15 × 15 cm', color: '#cf4b34', destacado: true,
      resumen: 'La figura más icónica del origami. Con paciencia y unas cuantas líneas bien marcadas, una hoja se convierte en un ave de cuello largo.',
      pasos: [
        'Coloca el cuadrado con el color hacia arriba. Marca las dos diagonales y las dos líneas medias, doblando y desdoblando.',
        'Con las cuatro líneas marcadas, colapsa el papel en un cuadrado pequeño con la abertura hacia abajo: es la base cuadrada.',
        'Dobla las dos solapas de arriba hacia la línea central y desdóblalas. Abre cada solapa hacia arriba y aplánala (petal fold). Repite por detrás.',
        'Dobla los bordes inferiores hacia la línea central para afinar las dos patas: nace la base de pájaro.',
        'Lleva la punta derecha hacia arriba y hacia adentro (reverse fold) para formar la cola. Repite con la izquierda para el cuello.',
        'Baja la punta del cuello y dóblala otra vez para hacer la cabeza y el pico.',
        'Dobla las alas hacia abajo, una a cada lado, y ábrelas un poco.',
        'Abre con cuidado el cuerpo para darle volumen. ¡Tu grulla ya puede volar!'
      ],
      tips: ['Marca cada doblez con la uña antes de abrir.', 'Si el papel es grueso, las patas quedarán abultadas: usa papel de 60 g/m².', 'No fuerces el cuerpo: se abre solo si las alas están bien dobladas.'],
      dato: 'La grulla es símbolo de longevidad y paz. La tradición japonesa dice que quien dobla mil grullas ve cumplido un deseo.',
      fuentes: [{ titulo: 'Origami Guide — Traditional Origami Crane', url: 'https://origami.guide/origami-animals/origami-birds/traditional-origami-crane/' }]
    },
    {
      id: 'rana', diagrama: 'rana', nombre: 'Rana saltarina', en: 'Jumping Frog', cat: 'animales', dif: 2, min: 10,
      papel: 'Rectángulo de 10 × 20 cm', color: '#4f7d4a', destacado: true,
      resumen: 'Una rana que salta de verdad cuando presionas su lomo. El secreto está en un pequeño pliegue en acordeón.',
      pasos: [
        'Dobla el rectángulo por la mitad a lo largo y desdobla.',
        'Dobla las dos esquinas superiores hacia la línea central.',
        'Baja el triángulo que se formó arriba.',
        'Dobla los bordes laterales hacia la línea central.',
        'Sube el borde inferior hasta la base del triángulo.',
        'Voltea la figura y dobla las esquinas inferiores hacia afuera para formar las patas traseras.',
        'Dobla la parte de abajo hacia arriba y luego un poco hacia abajo: ese pliegue en acordeón es el resorte.',
        'Presiona el lomo y suéltalo. Para que salte más, desliza el dedo por la parte de atrás.'
      ],
      tips: ['Usa un rectángulo firme, como una tarjeta o medio A4.', 'Cuanto más marcado el acordeón, mejor el salto.', 'Prueba sobre una mesa lisa, no sobre la alfombra.'],
      dato: 'En Japón se hacen competencias de ranas de papel: se miden los saltos desde una línea de salida.',
      fuentes: [{ titulo: 'Origami Guide — Origami Jumping Frog', url: 'https://origami.guide/origami-animals/origami-frogs/origami-jumping-frog/' }]
    },
    {
      id: 'zorro', nombre: 'Zorro', en: 'Fox', cat: 'animales', dif: 1, min: 5,
      papel: 'Cuadrado de 15 × 15 cm', color: '#d0642f', destacado: true, diagrama: 'zorro',
      resumen: 'Una cara de zorro con orejas y hocico, lista para dibujarle los ojos. Ideal para empezar.',
      tips: ['Dobla las orejas a la misma altura para que quede simétrico.', 'Puedes usar papel naranja con el reverso blanco.', 'Dibuja los ojos con lápiz antes de abrir del todo la figura.'],
      dato: 'El zorro es un motivo muy querido en el origami japonés: aparece en móviles, máscaras y figuras de año nuevo.',
      fuentes: [{ titulo: 'Origami Guide — Easy Origami Fox', url: 'https://origami.guide/origami-animals/origami-foxes/origami-fox/' }]
    },
    {
      id: 'gato', diagrama: 'gato', nombre: 'Gato', en: 'Cat Face', cat: 'animales', dif: 1, min: 4,
      papel: 'Cuadrado de 15 × 15 cm', color: '#6b6f8f',
      resumen: 'Una cara de gato de cuatro dobleces. Cambia el ángulo de las orejas y tendrás un gato distinto cada vez.',
      pasos: [
        'Dobla el cuadrado por la diagonal y deja el triángulo con la punta hacia arriba.',
        'Lleva las dos esquinas de la base hacia arriba y un poco hacia afuera: serán las orejas.',
        'Baja la punta superior unos 2 cm para marcar la frente.',
        'Dobla la punta de abajo hacia arriba para hacer el mentón.',
        'Voltea la cara si quieres que se vea el color liso.',
        'Dibuja ojos, nariz y bigotes.'
      ],
      tips: ['Prueba orejas más altas para un gato siamés y más bajas para un gato común.', 'Un lápiz y dos puntos redondos bastan para la cara.'],
      dato: 'El gato llegó al origami desde el siglo XX y hoy es una de las figuras favoritas de quienes empiezan.',
      fuentes: [{ titulo: 'Origami Guide — Easy Origami Cat Face', url: 'https://origami.guide/origami-animals/origami-cats/easy-origami-cat-face/' }]
    },
    {
      id: 'perro', diagrama: 'perro', nombre: 'Perro', en: 'Dog Face', cat: 'animales', dif: 1, min: 4,
      papel: 'Cuadrado de 15 × 15 cm', color: '#a9744f',
      resumen: 'Una carita de perro de pocos pasos, con las orejas caídas hacia los lados.',
      pasos: [
        'Dobla el cuadrado por la diagonal, con la punta hacia abajo.',
        'Lleva el punto derecho hacia la izquierda solo para marcar el centro; desdobla.',
        'Baja la esquina superior derecha en diagonal para formar una oreja. Repite a la izquierda.',
        'Dobla la punta inferior hacia arriba para el hocico.',
        'Voltea la cara y dibuja ojos, nariz y lengua.'
      ],
      tips: ['Orejas a distinta altura le dan personalidad.', 'Si usas papel de color, el reverso blanco puede ser el hocico.'],
      dato: 'Los perros son de las primeras figuras que se enseñan en talleres infantiles por su pocos dobleces.',
      fuentes: [{ titulo: 'Origami Guide — Easy Origami Dog Face', url: 'https://origami.guide/origami-animals/origami-dogs/easy-origami-dog-face/' }]
    },
    {
      id: 'mariposa', diagrama: 'mariposa', nombre: 'Mariposa', en: 'Butterfly', cat: 'animales', dif: 2, min: 9,
      papel: 'Cuadrado de 15 × 15 cm', color: '#b65b8f', destacado: true,
      resumen: 'La mariposa tradicional, con alas que se abren como un libro. Queda preciosa colgada de un hilo.',
      pasos: [
        'Marca las dos diagonales y las dos líneas medias; desdobla.',
        'Colapsa el papel en un triángulo doble (base de agua) con la abertura hacia arriba.',
        'Dobla las dos puntas inferiores hacia arriba, una por delante y otra por detrás.',
        'Voltea la figura.',
        'Lleva la punta de abajo hacia arriba, pasando un poco del borde superior.',
        'Dobla esa punta hacia atrás y desdóblala para dar forma a las alas.',
        'Aprieta el centro y abre las alas. Ajusta los pliegues con los dedos.'
      ],
      tips: ['Usa papel estampado o pintado a mano para las alas.', 'Abre las alas despacio para no romper el centro.', 'Pégalas en una tarjeta con un hilo: quedan como móvil.'],
      dato: 'La mariposa es un símbolo de transformación y es una de las figuras tradicionales más antiguas de Japón.',
      fuentes: [{ titulo: 'Origami Guide — Origami Butterfly', url: 'https://origami.guide/origami-animals/origami-butterflies/origami-butterfly/' }]
    },
    {
      id: 'pez', diagrama: 'pez', nombre: 'Pez', en: 'Fish', cat: 'animales', dif: 2, min: 8,
      papel: 'Cuadrado de 15 × 15 cm', color: '#3f7f9a',
      resumen: 'Un pez de cola abierta que se hace en un par de minutos. Perfecto para decorar una pecera de papel.',
      pasos: [
        'Dobla el cuadrado por la mitad y desdobla: marca la vertical central.',
        'Dobla las esquinas superiores izquierda y derecha hacia el centro.',
        'Dobla los bordes inferiores hacia la línea central.',
        'Sube la punta de abajo hasta el vértice superior.',
        'Voltea la figura.',
        'Dobla la punta de la cola hacia arriba y abre las aletas.',
        'Ajusta el cuerpo para que quede panzón.'
      ],
      tips: ['Un papel con el reverso plateado hace un pez muy vistoso.', 'Marca bien la cola: es lo que le da el movimiento.'],
      dato: 'El pez de papel (koi) representa perseverancia en la cultura japonesa y se usa en el Día de los Niños.',
      fuentes: [{ titulo: 'Origami Guide — Easy Origami Fish', url: 'https://origami.guide/origami-animals/origami-fish/easy-origami-fish/' }]
    },
    {
      id: 'ballena', diagrama: 'ballena', nombre: 'Ballena', en: 'Whale', cat: 'animales', dif: 2, min: 8,
      papel: 'Cuadrado de 15 × 15 cm', color: '#3b5f86',
      resumen: 'Una ballena de lomo redondeado y cola levantada. Se hace desde un rombo y no necesita cortes.',
      pasos: [
        'Con el papel en rombo, dobla la punta derecha sobre la izquierda y desdobla.',
        'Lleva los bordes inferiores izquierdo y derecho a la línea central.',
        'Voltea y gira la figura para que la cola quede arriba.',
        'Dobla la punta derecha hacia arriba para la cola.',
        'Dobla la punta izquierda hacia arriba para la cabeza.',
        'Abre la cola, redondea el lomo y dibuja un ojo.'
      ],
      tips: ['Haz la cola más ancha para una ballena azul o más corta para una orca.', 'Un punto blanco en el lomo le da el aspecto de ballena jorobada.'],
      dato: 'La ballena es una figura relativamente nueva en el origami, popularizada por los libros de animales marinos.',
      fuentes: [{ titulo: 'Origami Guide — Origami Whale', url: 'https://origami.guide/origami-animals/origami-whales/origami-whale/' }]
    },
    {
      id: 'tortuga', diagrama: 'tortuga', nombre: 'Tortuga', en: 'Turtle', cat: 'animales', dif: 2, min: 10,
      papel: 'Cuadrado de 15 × 15 cm', color: '#5d7c4a',
      resumen: 'Una tortuga de caparazón geométrico con cuatro patas. Queda muy bien en verde o con papel estampado.',
      pasos: [
        'Dobla el cuadrado por la diagonal y coloca el triángulo con la punta arriba.',
        'Dobla la esquina inferior derecha hasta la punta; repite con la izquierda.',
        'Baja las dos puntas superiores hacia el centro: serán las patas delanteras.',
        'Dobla las puntas inferiores hacia afuera para las patas traseras.',
        'Voltea la tortuga y redondea el caparazón con los dedos.',
        'Dibuja las placas del caparazón y los ojos.'
      ],
      tips: ['Un cuadrado de 20 cm es más fácil para manos pequeñas.', 'Dibuja el caparazón antes de volver a doblar las patas.'],
      dato: 'En Japón la tortuga es símbolo de larga vida; se regala como deseo de salud.',
      fuentes: [{ titulo: 'Origami Guide — Origami Turtle', url: 'https://origami.guide/origami-animals/origami-reptiles/origami-turtle/' }]
    },
    {
      id: 'conejo', diagrama: 'conejo', nombre: 'Conejo', en: 'Bunny', cat: 'animales', dif: 2, min: 10,
      papel: 'Cuadrado de 15 × 15 cm', color: '#b8a6c9',
      resumen: 'Un conejito sentado, con cola y orejas. Se sostiene solo y es ideal para regalar en Pascua.',
      pasos: [
        'Dobla el cuadrado por la mitad y desdobla.',
        'Lleva los bordes inferiores a la línea central.',
        'Baja la punta de arriba hasta el fondo.',
        'Sube la solapa de adelante un tercio para hacer la cola.',
        'Dobla por la mitad de derecha a izquierda.',
        'Gira la figura con la cola a la izquierda.',
        'Dobla la punta derecha hacia arriba en diagonal para la cabeza.',
        'Abre las orejas y dibuja los ojos.'
      ],
      tips: ['Las orejas se abren mejor con papel fino.', 'Haz un corte pequeño entre las orejas si quieres separarlas.'],
      dato: 'El conejo es una de las figuras más antiguas que se conservan en manuales japoneses del período Edo.',
      fuentes: [{ titulo: 'Origami Guide — Simple Origami Bunny Rabbit', url: 'https://origami.guide/origami-animals/origami-rabbits/simple-origami-bunny-rabbit/' }]
    },
    {
      id: 'cisne', diagrama: 'cisne', nombre: 'Cisne', en: 'Swan', cat: 'animales', dif: 2, min: 9,
      papel: 'Cuadrado de 15 × 15 cm', color: '#d9d4c7',
      resumen: 'Un cisne elegante de cuello largo. La clave es afinar bien el cuello antes de abrir las alas.',
      pasos: [
        'Con el papel en rombo, dobla la punta derecha a la izquierda y desdobla.',
        'Lleva los bordes inferiores a la línea central.',
        'Voltea.',
        'Dobla los bordes laterales a la línea central.',
        'Dobla la figura por la mitad.',
        'Sube el cuello y dale forma; separa la cabeza.',
        'Abre las alas y el cuerpo con cuidado.'
      ],
      tips: ['El papel blanco con reverso de color hace un cisne de dos tonos.', 'Abre las alas solo al final: antes el cuello se deforma.'],
      dato: 'El cisne es un clásico de las bodas y centros de mesa por su silueta limpia.',
      fuentes: [{ titulo: 'Origami Guide — Easy Origami Swan', url: 'https://origami.guide/origami-animals/origami-birds/origami-swan/' }]
    },
    {
      id: 'paloma', diagrama: 'paloma', nombre: 'Paloma', en: 'Dove', cat: 'animales', dif: 2, min: 8,
      papel: 'Cuadrado de 15 × 15 cm', color: '#e6e2d6',
      resumen: 'Una paloma de la paz con las alas desplegadas. Pocos dobleces y mucho aire.',
      pasos: [
        'Con el papel en rombo, dobla la punta de abajo hacia arriba.',
        'Dobla la punta derecha sobre la izquierda y desdobla.',
        'Dobla las esquinas inferiores izquierda y derecha hacia arriba.',
        'Baja las dos puntas superiores para formar las alas.',
        'Dobla el pico y abre la cola.',
        'Ajusta las alas para que la paloma se sostenga.'
      ],
      tips: ['Para colgarla, pasa un hilo por el pliegue central.', 'Las alas quedan mejor si las curvas un poco hacia arriba.'],
      dato: 'La paloma de la paz se popularizó con el símbolo de Picasso y es una figura habitual en actos escolares.',
      fuentes: [{ titulo: 'Origami Guide — Origami Dove', url: 'https://origami.guide/origami-animals/origami-birds/origami-dove/' }]
    },

    /* ---------------- FLORES ---------------- */
    {
      id: 'tulipan', diagrama: 'tulipan', nombre: 'Tulipán', en: 'Tulip', cat: 'flores', dif: 2, min: 12,
      papel: 'Cuadrado de 15 × 15 cm', color: '#c74d63', destacado: true,
      resumen: 'Un tulipán con tallo y hoja. Se hace desde una base de bomba de agua y se abre como una copa.',
      pasos: [
        'Haz una base de bomba de agua: marca las dos líneas medias y las dos diagonales, y colapsa en triángulo.',
        'Lleva las dos solapas inferiores en diagonal hasta la punta superior.',
        'Voltea una solapa de cada lado para redondear los pétalos.',
        'Abre los pétalos con un lápiz para que la flor tome volumen.',
        'Para el tallo, enrolla un rectángulo verde en tubo y pégalo a la flor.',
        'Añade una hoja doblando un cuadrado en diagonal y pegándola al tallo.'
      ],
      tips: ['Usa un lápiz para curvar los pétalos hacia afuera.', 'Si no tienes papel verde, pinta un rectángulo antes de enrollarlo.'],
      dato: 'El tulipán llegó al origami desde Europa y hoy es una de las flores de papel más regaladas.',
      fuentes: [{ titulo: 'Origami Guide — Origami Tulip Flower', url: 'https://origami.guide/origami-flowers/origami-tulip-flower/' }]
    },
    {
      id: 'loto', diagrama: 'loto', nombre: 'Loto', en: 'Lotus', cat: 'flores', dif: 2, min: 12,
      papel: 'Cuadrado de 15 × 15 cm', color: '#d78a9c',
      resumen: 'Una flor de loto de tres capas que se abre sola. Parece difícil, pero son casi todos dobleces al centro.',
      pasos: [
        'Dobla el cuadrado por la mitad y por la otra mitad, y desdobla.',
        'Lleva las cuatro esquinas al centro (base blintz).',
        'Lleva otra vez las cuatro esquinas al centro.',
        'Voltea y repite: las cuatro esquinas al centro.',
        'Voltea de nuevo y levanta los pétalos de la primera capa.',
        'Levanta la segunda y la tercera capa con cuidado.',
        'Abre el loto, separa los pétalos y dale forma.'
      ],
      tips: ['Trabaja las capas de afuera hacia adentro.', 'Un papel de 20 cm facilita las tres capas.', 'Puedes pintar los bordes de los pétalos antes de abrir.'],
      dato: 'El loto representa pureza y renacimiento: crece en el barro y florece limpio sobre el agua.',
      fuentes: [{ titulo: 'Origami Guide — Origami Lotus Flower', url: 'https://origami.guide/origami-flowers/origami-lotus-flower/' }]
    },
    {
      id: 'lirio', diagrama: 'lirio', nombre: 'Lirio', en: 'Lily', cat: 'flores', dif: 3, min: 18,
      papel: 'Cuadrado de 15 × 15 cm', color: '#e0c25a',
      resumen: 'El lirio tradicional, con pétalos largos y curvados. Es una flor de nivel intermedio que recompensa la precisión.',
      pasos: [
        'Haz una base de bomba de agua y colócala con la abertura hacia arriba.',
        'Dobla las dos solapas inferiores hacia la punta.',
        'Desdobla y abre cada solapa aplastándola (petal fold).',
        'Repite por detrás.',
        'Dobla las puntas inferiores hacia el centro.',
        'Abre los pétalos y enróllalos con un lápiz.',
        'Dobla el tallo y las hojas.'
      ],
      tips: ['El lirio necesita papel fino: con cartulina los pétalos se quiebran.', 'Enrolla cada pétalo en el mismo sentido para una flor uniforme.'],
      dato: 'El lirio blanco es símbolo de pureza en Japón y una de las flores de origami más antiguas.',
      fuentes: [{ titulo: 'Origami Guide — Origami Lily', url: 'https://origami.guide/origami-flowers/origami-lily/' }]
    },
    {
      id: 'flor-8', nombre: 'Flor de 8 pétalos', en: '8 Petal Flower', cat: 'flores', dif: 2, min: 10,
      papel: 'Cuadrado de 15 × 15 cm', color: '#cf4b34', diagrama: 'flor8',
      resumen: 'Una flor plana de ocho pétalos. Los primeros dobleces son iguales a los del comecocos; al final solo hay que abrir.',
      tips: ['Alterna dos colores de papel para un ramo vistoso.', 'Abre los pétalos de uno en uno para que no se arruguen.', 'Pégalas en una tarjeta o úsalas como posavasos decorativos.'],
      dato: 'Ocho pétalos es un número de buena suerte en varias tradiciones asiáticas.',
      fuentes: [{ titulo: 'Origami Guide — 8 Petal Origami Flower', url: 'https://origami.guide/origami-flowers/8-petal-origami-flower/' }]
    },
    {
      id: 'flor-simple', diagrama: 'flor-simple', nombre: 'Flor simple', en: 'Simple Flower', cat: 'flores', dif: 1, min: 6,
      papel: 'Cuadrado de 15 × 15 cm', color: '#e08a3c',
      resumen: 'Una flor de cinco minutos con cuatro pétalos. La primera flor perfecta para un ramo de principiante.',
      pasos: [
        'Marca las diagonales y las líneas medias; desdobla.',
        'Colapsa en base cuadrada.',
        'Dobla las dos solapas inferiores hacia la punta.',
        'Abre los pétalos hacia afuera con los dedos.',
        'Dobla un tallo con un rectángulo verde y pégalo.'
      ],
      tips: ['Haz cinco y únelas con cinta para un ramo.', 'Cambia el tamaño del cuadrado para flores más grandes o pequeñas.'],
      dato: 'Las flores simples son el primer proyecto de muchos talleres de origami porque enseñan la base cuadrada.',
      fuentes: [{ titulo: 'Origami Guide — Simple Origami Flower', url: 'https://origami.guide/origami-flowers/origami-simple-flower/' }]
    },

    /* ---------------- AVIONES Y BARCOS ---------------- */
    {
      id: 'avion-dardo', diagrama: 'avion-dardo', nombre: 'Avión dardo', en: 'Basic Dart', cat: 'aviacion', dif: 1, min: 3,
      papel: 'Hoja A4 (21 × 29,7 cm)', color: '#4a6fa5', destacado: true,
      resumen: 'El avión de papel de toda la vida: rápido, recto y fácil de ajustar. El primer modelo para probar vuelo.',
      pasos: [
        'Usa una hoja A4 vertical. Dobla por la mitad a lo largo y desdobla.',
        'Dobla las dos esquinas superiores al centro.',
        'Dobla el triángulo que se formó hacia abajo.',
        'Dobla otra vez las dos esquinas superiores al centro.',
        'Dobla la punta de abajo hacia arriba para fijar el cuerpo.',
        'Dobla por la mitad, con las alas hacia afuera.',
        'Baja las alas en diagonal y ajusta los alerones.'
      ],
      tips: ['Un pliegue de 1 cm hacia arriba en el borde de las alas lo hace planear mejor.', 'Lánzalo suave y horizontal, no hacia arriba.', 'Si se desvía, corrige el ala con los dedos.'],
      dato: 'El dardo es el diseño más reproducido del mundo: aparece en cuadernos escolares desde hace más de un siglo.',
      fuentes: [{ titulo: 'Fold\'N Fly — Basic Dart', url: 'https://www.foldnfly.com/1.html#Basic-Dart' }]
    },
    {
      id: 'avion-planeador', diagrama: 'avion-planeador', nombre: 'Avión planeador', en: 'Stealth Glider', cat: 'aviacion', dif: 2, min: 6,
      papel: 'Hoja A4 (21 × 29,7 cm)', color: '#3e7f75',
      resumen: 'Un planeador de alas anchas que vuela despacio y lejos. Necesita ajustes finos, pero vale la pena.',
      pasos: [
        'Dobla la hoja A4 por la mitad a lo largo y desdobla.',
        'Dobla las esquinas superiores al centro.',
        'Baja el triángulo superior.',
        'Dobla las esquinas superiores al centro otra vez.',
        'Dobla por la mitad y baja las alas.',
        'Haz un pequeño pliegue en las puntas de las alas para que planee.',
        'Ajusta las alas en V y prueba el vuelo.'
      ],
      tips: ['Las alas deben quedar ligeramente en V, no planas.', 'Un clip en la nariz le da peso y estabilidad.', 'Prueba en un pasillo sin viento.'],
      dato: 'Los planeadores de papel compiten en campeonatos por tiempo de vuelo: algunos superan los 20 segundos.',
      fuentes: [{ titulo: 'Fold\'N Fly — Stealth Glider', url: 'https://www.foldnfly.com/43.html#Stealth-Glider' }]
    },
    {
      id: 'barco', diagrama: 'barco', nombre: 'Barco de papel', en: 'Paper Boat', cat: 'aviacion', dif: 1, min: 6,
      papel: 'Hoja A4 (21 × 29,7 cm)', color: '#4b7fa6', destacado: true,
      resumen: 'El barco que flota de verdad. Dos pliegues maestros y una apertura final que parece magia.',
      pasos: [
        'Dobla la hoja por la mitad de arriba a abajo.',
        'Dobla las dos esquinas superiores al centro, dejando una tira abajo.',
        'Sube la tira inferior por delante y por detrás.',
        'Abre la figura desde abajo y aplánala en un cuadrado.',
        'Sube las dos puntas inferiores hacia arriba, una por cada lado.',
        'Abre otra vez desde abajo y aplana.',
        'Tira de las dos puntas superiores hacia afuera para formar el barco.',
        'Abre la base y ajusta el casco.'
      ],
      tips: ['Para que flote más tiempo, usa papel encerado o impermeabiliza con cera.', 'Abre el casco con cuidado: es el paso que más se rompe.'],
      dato: 'El barco de papel es una figura tradicional europea y japonesa; también se usa como sombrero de emergencia.',
      fuentes: [{ titulo: 'Origami Guide — Traditional Origami Boat', url: 'https://origami.guide/origami-vehicles/origami-boats/traditional-origami-boat/' }]
    },
    {
      id: 'velero', diagrama: 'velero', nombre: 'Velero', en: 'Sail Boat', cat: 'aviacion', dif: 1, min: 5,
      papel: 'Cuadrado de 15 × 15 cm', color: '#4d8fb0',
      resumen: 'Un velero de dos dobleces con una vela triangular. Se sostiene solo y decora cualquier repisa.',
      pasos: [
        'Dobla el cuadrado por la diagonal y coloca el triángulo con la punta arriba.',
        'Dobla la punta de abajo hacia arriba para el casco.',
        'Dobla la punta superior hacia abajo para la vela.',
        'Voltea y dobla la base para que se sostenga.',
        'Abre la vela y ajusta el casco.'
      ],
      tips: ['Usa papel azul por un lado y blanco por el otro.', 'Si la vela se cae, refuerza el pliegue con la uña.'],
      dato: 'Los veleros de papel son tradicionales en los puertos chilenos como recuerdo para turistas.',
      fuentes: [{ titulo: 'Origami Guide — Origami Sail Boat', url: 'https://origami.guide/origami-vehicles/origami-boats/origami-sail-boat/' }]
    },
    {
      id: 'yate', diagrama: 'yate', nombre: 'Yate', en: 'Yacht', cat: 'aviacion', dif: 2, min: 7,
      papel: 'Cuadrado de 15 × 15 cm', color: '#3f6d8f',
      resumen: 'Un yate de vela con quilla y casco ancho. Más estable que el velero y con más detalles.',
      pasos: [
        'Con el papel en rombo, dobla la punta derecha a la izquierda y desdobla.',
        'Lleva los bordes superiores a la línea central.',
        'Dobla la punta de abajo hacia arriba.',
        'Voltea y dobla la base para formar el casco.',
        'Abre la vela y ajusta el conjunto.'
      ],
      tips: ['Un papel de 20 cm da un yate que se sostiene mejor.', 'Pon una moneda en la quilla para probar la estabilidad.'],
      dato: 'El yate es una variante del velero tradicional que añade una quilla para que el barco quede de pie.',
      fuentes: [{ titulo: 'Origami Guide — Origami Yacht Toy', url: 'https://origami.guide/origami-vehicles/origami-boats/origami-yacht-toy/' }]
    },

    /* ---------------- JUGUETES ---------------- */
    {
      id: 'comecocos', nombre: 'Comecocos', en: 'Fortune Teller', cat: 'juguetes', dif: 1, min: 8,
      papel: 'Cuadrado de 15 × 15 cm', color: '#c8543e', destacado: true, diagrama: 'comecocos',
      resumen: 'El juego de papel de los recreos: abre y cierra los dedos para adivinar colores, números y respuestas.',
      tips: ['Escribe las respuestas antes de cerrar los bolsillos.', 'Usa cuatro colores distintos en las solapas.', 'Los dedos entran en los bolsillos laterales, no en el centro.'],
      dato: 'En Chile se le llama comecocos; en otros países es "sapo", "adivinador" o "fortune teller".',
      fuentes: [{ titulo: 'Origami Guide — Origami Fortune Teller', url: 'https://origami.guide/origami-toys/origami-fortune-teller/' }]
    },
    {
      id: 'sombrero', diagrama: 'sombrero', nombre: 'Sombrero de papel', en: 'Paper Hat', cat: 'juguetes', dif: 1, min: 5,
      papel: 'Hoja de diario o A4', color: '#c9a24b',
      resumen: 'Un sombrero de una hoja de diario, el clásico de las vacaciones y las obras de teatro.',
      pasos: [
        'Dobla el rectángulo por la mitad de arriba a abajo.',
        'Marca el centro doblando la derecha sobre la izquierda; desdobla.',
        'Baja las dos esquinas superiores al centro, como una casa.',
        'Sube la tira de abajo por delante.',
        'Voltea y sube la otra tira.',
        'Abre el sombrero y ajusta el ala.'
      ],
      tips: ['Una hoja de diario grande da un sombrero para adulto.', 'Refuerza el ala con dos dobleces extra si se cae.'],
      dato: 'Los sombreros de papel fueron populares entre obreros y pintores por ser baratos y prácticos.',
      fuentes: [{ titulo: 'Origami Guide — Easy Origami Hat', url: 'https://origami.guide/origami-clothes/easy-origami-hat/' }]
    },
    {
      id: 'samurai', diagrama: 'samurai', nombre: 'Casco samurái', en: 'Samurai Helmet', cat: 'juguetes', dif: 2, min: 8,
      papel: 'Cuadrado de 20 × 20 cm', color: '#b23a2f',
      resumen: 'Un casco de samurái con cuernos, también llamado kabuto. Se usa en el Día de los Niños en Japón.',
      pasos: [
        'Dobla el cuadrado por la diagonal.',
        'Dobla las dos esquinas de la base hasta la punta.',
        'Baja las dos puntas superiores.',
        'Sube la solapa inferior derecha.',
        'Dobla la punta de esa solapa hacia afuera para el cuerno.',
        'Repite al otro lado y abre el casco.'
      ],
      tips: ['Usa una hoja de periódico para un casco que se pueda llevar.', 'Los cuernos se abren mejor si el papel es firme.'],
      dato: 'El kabuto de papel es una artesanía tradicional del Día de los Niños (Kodomo no Hi), el 5 de mayo.',
      fuentes: [{ titulo: 'Origami Guide — Origami Samurai Hat', url: 'https://origami.guide/origami-clothes/origami-samurai-hat/' }]
    },
    {
      id: 'corona', diagrama: 'corona', nombre: 'Corona', en: 'Crown', cat: 'juguetes', dif: 1, min: 6,
      papel: 'Cuadrado de 15 × 15 cm', color: '#d9a62e',
      resumen: 'Una corona de papel dorado para cumpleaños, obras de teatro o simplemente para sentirse rey por un rato.',
      pasos: [
        'Dobla el cuadrado por la diagonal y desdobla.',
        'Dobla la punta de abajo hasta el centro.',
        'Dobla las dos esquinas inferiores hacia arriba.',
        'Voltea y dobla la base para que se sostenga.',
        'Abre las puntas de la corona.'
      ],
      tips: ['Pinta el papel con témpera dorada antes de doblar.', 'Ajusta la corona a la cabeza con una tira de cartón.'],
      dato: 'Las coronas de papel son un recurso clásico de cumpleaños infantiles en Chile y el mundo.',
      fuentes: [{ titulo: 'Origami Guide — Origami Crown', url: 'https://origami.guide/origami-clothes/origami-crown/' }]
    },
    {
      id: 'bomba', nombre: 'Bomba de agua', en: 'Water Bomb', cat: 'juguetes', dif: 2, min: 10,
      papel: 'Cuadrado de 15 × 15 cm', color: '#3d7fbf', diagrama: 'bomba',
      resumen: 'El globo de papel que se infla soplando. Si lo llenas de agua antes de cerrarlo, tienes una bomba de verdad.',
      tips: ['Sopla despacio y por el orificio correcto.', 'Para usarla con agua, llénala antes de cerrar la última solapa.', 'El papel encerado aguanta más.'],
      dato: 'La bomba de agua es una figura tradicional japonesa (suikazura) y también un juguete de verano en Chile.',
      fuentes: [{ titulo: 'Origami Guide — Origami Water Bomb / Balloon', url: 'https://origami.guide/origami-toys/origami-water-bomb-balloon/' }]
    },
    {
      id: 'molinete', diagrama: 'molinete', nombre: 'Molinete', en: 'Pinwheel', cat: 'juguetes', dif: 1, min: 8,
      papel: 'Cuadrado de 15 × 15 cm', color: '#d46a9f',
      resumen: 'Un molinete que gira con el viento. Necesita un alfiler y un palito, pero el resultado vale la pena.',
      pasos: [
        'Dobla el cuadrado en las dos diagonales y desdobla.',
        'Haz cuatro cortes desde cada esquina hacia el centro, sin llegar (deja 2 cm).',
        'Dobla una punta de cada triángulo hacia el centro, alternando.',
        'Pega o ensarta las cuatro puntas en el centro con un alfiler.',
        'Clava el alfiler en un palito y sopla.'
      ],
      tips: ['No aprietes demasiado el alfiler: las aspas deben girar libres.', 'Usa papel de color por un lado y blanco por el otro para ver el giro.', 'Un palito de brocheta funciona perfecto.'],
      dato: 'Los molinetes de papel son juguetes tradicionales en ferias y fiestas infantiles de todo el mundo.',
      fuentes: [{ titulo: 'Origami Guide — Origami Pinwheel Base', url: 'https://origami.guide/beginner-origami/origami-base-folds/origami-pinwheel-base/' }]
    },

    /* ---------------- CAJAS Y SOBRES ---------------- */
    {
      id: 'sobre', nombre: 'Sobre', en: 'Envelope', cat: 'cajas', dif: 1, min: 4,
      papel: 'Cuadrado de 20 × 20 cm', color: '#cfa8a0', diagrama: 'sobre',
      resumen: 'Un sobre cuadrado de una sola hoja, sin tijeras ni pegamento. Perfecto para una tarjeta pequeña.',
      tips: ['Usa papel de 20 cm para una tarjeta de 10 cm.', 'Escribe la tarjeta antes de cerrar el sobre.', 'Un sticker o washi tape cierra las solapas.'],
      dato: 'El sobre de origami se conoce como "letterfold" y fue muy usado antes de los sobres industriales.',
      fuentes: [{ titulo: 'Origami Guide — Basic Envelope Letterfold', url: 'https://origami.guide/origami-stationery/origami-letterfolds/basic-envelope-letterfold/' }]
    },
    {
      id: 'caja-masu', diagrama: 'caja-masu', nombre: 'Caja masu', en: 'Masu Box', cat: 'cajas', dif: 2, min: 12,
      papel: 'Cuadrado de 20 × 20 cm', color: '#a9744f', destacado: true,
      resumen: 'La caja cuadrada tradicional japonesa. Se hace con dos hojas iguales: base y tapa.',
      pasos: [
        'Marca las dos líneas medias y las dos diagonales.',
        'Lleva las cuatro esquinas al centro.',
        'Dobla los bordes superior e inferior al centro y desdobla.',
        'Abre las solapas laterales y levanta las paredes.',
        'Dobla las puntas hacia adentro para asegurar las esquinas.',
        'Ajusta la caja y repite con otra hoja para la tapa.'
      ],
      tips: ['Haz la tapa con un cuadrado 2 mm más grande.', 'Usa papeles de dos colores para base y tapa.', 'Marca bien las líneas antes de abrir las paredes.'],
      dato: 'El masu era una medida de volumen de arroz en el Japón Edo; la caja conserva esa forma cúbica.',
      fuentes: [{ titulo: 'Origami Guide — Origami Masu Box', url: 'https://origami.guide/origami-boxes/origami-masu-box/' }]
    },
    {
      id: 'caja-estrella', diagrama: 'caja-estrella', nombre: 'Caja estrella', en: 'Star Box', cat: 'cajas', dif: 2, min: 12,
      papel: 'Cuadrado de 20 × 20 cm', color: '#d3a13b',
      resumen: 'Una caja con tapa en forma de estrella de ocho puntas. Ideal para guardar un regalo pequeño.',
      pasos: [
        'Marca las líneas medias y las diagonales.',
        'Lleva las cuatro esquinas al centro.',
        'Voltea y vuelve a llevar las esquinas al centro.',
        'Dobla los bordes hacia el centro para marcar y desdobla.',
        'Abre la caja y levanta los pétalos.',
        'Ajusta las puntas de estrella y tapa.'
      ],
      tips: ['Usa papel de 20 cm o más: la caja necesita paredes altas.', 'La tapa queda mejor con un papel ligeramente más grande.'],
      dato: 'La caja estrella es una variante del masu que se regala en Navidad y Año Nuevo en Japón.',
      fuentes: [{ titulo: 'Origami Guide — Origami Star Box', url: 'https://origami.guide/origami-boxes/origami-star-box/' }]
    },

    /* ---------------- DECORACIÓN ---------------- */
    {
      id: 'estrella', diagrama: 'estrella', nombre: 'Estrella', en: 'Star', cat: 'decoracion', dif: 1, min: 5,
      papel: 'Cuadrado de 10 × 10 cm', color: '#d8a62e', destacado: true,
      resumen: 'Una estrella de papel de cinco minutos. Haz varias y cuelga una guirnalda.',
      pasos: [
        'Dobla el cuadrado por la mitad y luego en cuartos; desdobla.',
        'Dobla las esquinas hacia el centro (base blintz).',
        'Voltea y dobla las esquinas al centro otra vez.',
        'Dobla las puntas hacia afuera para formar la estrella.',
        'Ajusta los picos con los dedos.'
      ],
      tips: ['Usa papel metalizado para una estrella brillante.', 'Pasa un hilo por una punta para colgarla.', 'Haz estrellas de tres tamaños para un móvil.'],
      dato: 'La estrella de cinco puntas es un motivo de buena suerte en muchas culturas; en Chile adorna el árbol de Navidad.',
      fuentes: [{ titulo: 'Origami Guide — Easy Origami Star', url: 'https://origami.guide/origami-stars/easy-origami-star/' }]
    },
    {
      id: 'corazon', diagrama: 'corazon', nombre: 'Corazón', en: 'Heart', cat: 'decoracion', dif: 1, min: 5,
      papel: 'Cuadrado de 15 × 15 cm', color: '#c94a57', destacado: true,
      resumen: 'El corazón de papel de siempre. Se hace en cinco minutos y cabe en una tarjeta o en un bolsillo.',
      pasos: [
        'Dobla el cuadrado por la mitad y desdobla.',
        'Dobla el borde inferior hasta la línea central.',
        'Dobla las esquinas inferiores hacia arriba.',
        'Dobla las puntas hacia adentro para redondear.',
        'Dobla la parte superior hacia atrás.',
        'Ajusta el corazón y escribe un mensaje.'
      ],
      tips: ['Un papel rojo con reverso blanco da un corazón de dos tonos.', 'Escribe el mensaje antes de cerrar los pliegues.'],
      dato: 'El corazón de origami es la figura más regalada en San Valentín y el Día de la Madre.',
      fuentes: [{ titulo: 'Origami Guide — Origami Heart', url: 'https://origami.guide/origami-hearts/origami-heart/' }]
    },
    {
      id: 'corazon-alas', diagrama: 'corazon-alas', nombre: 'Corazón con alas', en: 'Winged Heart', cat: 'decoracion', dif: 2, min: 8,
      papel: 'Cuadrado de 15 × 15 cm', color: '#b7475c',
      resumen: 'Un corazón con dos alas desplegadas, como un mensaje que sale volando.',
      pasos: [
        'Marca las líneas medias.',
        'Dobla los bordes superior e inferior al centro.',
        'Dobla las esquinas hacia el centro para formar el corazón.',
        'Dobla las alas hacia afuera.',
        'Ajusta y abre las alas.'
      ],
      tips: ['Usa papel de 20 cm para que las alas se vean bien.', 'Puedes escribir un deseo en el interior antes de doblar.'],
      dato: 'El corazón alado es una figura moderna, popular en tarjetas y decoraciones de boda.',
      fuentes: [{ titulo: 'Origami Guide — Winged Origami Heart', url: 'https://origami.guide/origami-hearts/winged-origami-heart/' }]
    },
    {
      id: 'marcapaginas', diagrama: 'marcapaginas', nombre: 'Marcapáginas corazón', en: 'Heart Bookmark', cat: 'decoracion', dif: 1, min: 5,
      papel: 'Cuadrado de 10 × 10 cm', color: '#c0556b',
      resumen: 'Un marcapáginas que se coloca en la esquina de la página. Útil, bonito y de cinco minutos.',
      pasos: [
        'Dobla el cuadrado por la diagonal y desdobla.',
        'Lleva la esquina superior al centro.',
        'Dobla las dos esquinas laterales hacia arriba.',
        'Dobla la punta inferior hacia arriba y mete las solapas.',
        'Ajusta el corazón y colócalo en la esquina de tu libro.'
      ],
      tips: ['Haz varios y regálalos con un libro.', 'Usa cartulina fina para que dure más.', 'Decora con washi tape.'],
      dato: 'El marcapáginas de esquina es uno de los proyectos de origami útil más populares en bibliotecas escolares.',
      fuentes: [{ titulo: 'Origami Guide — Heart Corner Bookmark', url: 'https://origami.guide/origami-hearts/origami-heart-corner-bookmark/' }]
    },
    {
      id: 'arbol', diagrama: 'arbol', nombre: 'Árbol de Navidad', en: 'Christmas Tree', cat: 'decoracion', dif: 1, min: 6,
      papel: 'Cuadrado de 15 × 15 cm', color: '#3d6b4a',
      resumen: 'Un abeto de papel de tres dobleces que se sostiene solo. Haz un bosque de distintos tamaños.',
      pasos: [
        'Dobla el cuadrado por la diagonal y coloca el triángulo con la punta arriba.',
        'Lleva los bordes laterales a la línea central.',
        'Voltea y dobla las puntas laterales hacia adentro.',
        'Dobla la base para que el árbol se sostenga.',
        'Haz varios tamaños y forma un bosque.'
      ],
      tips: ['Usa papel verde con reverso marrón para el tronco.', 'Pega una estrella pequeña en la punta.', 'Un poco de purpurina blanca simula la nieve.'],
      dato: 'El abeto de origami es un adorno clásico de Navidad y se usa en tarjetas y centros de mesa.',
      fuentes: [{ titulo: 'Origami Guide — Easy Origami Fir Christmas Tree', url: 'https://origami.guide/holiday-origami/christmas-origami/easy-origami-fir-christmas-tree/' }]
    }
  ];

  root.MODELOS = M;
})(typeof window !== 'undefined' ? window : globalThis);
