# -*- coding: utf-8 -*-
"""
Primeras Manos · descarga de imágenes libres y generación de data.js

Fuentes:
- Fotos de señas ASL: Wikimedia Commons, CC BY-SA 3.0 / 4.0 (ver créditos en data.js).
- Alfabeto manual ASL: Wikimedia Commons, dominio público (wpclipart.com).

Uso: python scripts/build_assets.py
"""
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from io import BytesIO

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GROUPS_PATH = os.path.join(ROOT, "scripts", "source", "asl_groups.json")
ALPHABET_PATH = os.path.join(ROOT, "scripts", "source", "alphabet_meta.json")
UA = "PrimerasManos/1.0 (recurso educativo sin fines de lucro; contacto: proyecto local)"
WIDTH = 500

# ---------------------------------------------------------------------------
# Contenido del curso
# ---------------------------------------------------------------------------

SIGNS = [
    # Día 1
    dict(id="hello", gloss="HELLO", es="Hola", familia="Saludo",
         definition="La seña para saludar al llegar o al encontrarte con alguien.",
         como=["Levanta la mano abierta a la altura de la sien, con la palma hacia adelante.",
               "Muévela hacia afuera, como un saludo."], frames=[0, 1]),
    dict(id="thank-you", gloss="THANK-YOU", es="Gracias", familia="Cortesía",
         definition="Se usa para agradecer un favor, un regalo o un gesto amable.",
         como=["Toca el mentón con los dedos de la mano plana.",
               "Lleva la mano hacia adelante y abajo, con la palma hacia arriba."], frames=[0, 1]),
    dict(id="please", gloss="PLEASE", es="Por favor", familia="Cortesía",
         definition="La seña de cortesía para pedir algo o acompañar una petición.",
         como=["Coloca la mano plana sobre el pecho.",
               "Gira la mano en círculos suaves, con la palma hacia ti."], frames=[0]),
    dict(id="yes", gloss="YES", es="Sí", familia="Respuesta",
         definition="Sirve para afirmar, aceptar o decir que estás de acuerdo.",
         como=["Cierra el puño con el pulgar al frente.",
               "Muévelo hacia arriba y abajo, como una cabeza que asiente."], frames=[0, 1]),
    dict(id="no", gloss="NO", es="No", familia="Respuesta",
         definition="Sirve para negar, rechazar o decir que no estás de acuerdo.",
         como=["Extiende el índice y el dedo medio.",
               "Ciérralos contra el pulgar, como si cortaras la palabra."], frames=[0, 1]),
    dict(id="welcome", gloss="WELCOME", es="Bienvenido / Bienvenida", familia="Cortesía",
         definition="Se usa para recibir a alguien en un lugar o en una conversación.",
         como=["Abre la mano con la palma hacia arriba, cerca del pecho.",
               "Llévala hacia adelante, como si invitaras a pasar."], frames=[0, 1]),

    # Día 2
    dict(id="me", gloss="ME", es="Yo", familia="Pronombre",
         definition="Señala a la persona que habla: tú.",
         como=["Señala tu pecho con el dedo índice."], frames=[0]),
    dict(id="you", gloss="YOU", es="Tú", familia="Pronombre",
         definition="Señala a la persona con la que hablas.",
         como=["Señala a la otra persona con el dedo índice."], frames=[0]),
    dict(id="my", gloss="MY", es="Mi", familia="Posesivo",
         definition="Indica que algo te pertenece o forma parte de ti.",
         como=["Coloca la mano plana sobre el pecho."], frames=[0]),
    dict(id="our", gloss="OUR", es="Nuestro / Nuestra", familia="Posesivo",
         definition="Indica que algo pertenece a un grupo que incluye a quien habla.",
         como=["Toca un lado del pecho con la mano plana.",
               "Muévela en arco hacia el otro lado."], frames=[0, 1]),
    dict(id="name", gloss="NAME", es="Nombre", familia="Sustantivo",
         definition="Se usa para preguntar o decir el nombre de una persona.",
         como=["Extiende dos dedos de cada mano.",
               "Golpea dos veces los dedos de una mano contra los de la otra."], frames=[0, 1]),
    dict(id="introduce", gloss="INTRODUCE", es="Presentar", familia="Verbo",
         definition="Se usa para presentar a una persona o presentarte.",
         como=["Coloca las manos curvadas frente al pecho.",
               "Muévelas hacia adelante abriendo los dedos."], frames=[0, 1]),

    # Día 3
    dict(id="who", gloss="WHO", es="Quién", familia="Pregunta",
         definition="Pregunta por la identidad de una persona.",
         como=["Toca el mentón con la mano en forma de L.",
               "Cierra los dedos hacia la palma, como una pregunta."], frames=[0, 1]),
    dict(id="what", gloss="WHAT", es="Qué", familia="Pregunta",
         definition="Pregunta por una cosa, una acción o una información.",
         como=["Abre las manos con las palmas hacia arriba.",
               "Muévelas ligeramente de lado a lado."], frames=[0, 1]),
    dict(id="where", gloss="WHERE", es="Dónde", familia="Pregunta",
         definition="Pregunta por un lugar.",
         como=["Levanta el índice con la palma hacia adelante.",
               "Muévelo de lado a lado."], frames=[0, 1]),
    dict(id="why", gloss="WHY", es="Por qué", familia="Pregunta",
         definition="Pregunta por la causa o el motivo de algo.",
         como=["Toca la frente con la mano en forma de Y.",
               "Llévala hacia adelante y gira la palma hacia arriba."], frames=[0, 1]),
    dict(id="how", gloss="HOW", es="Cómo", familia="Pregunta",
         definition="Pregunta por la manera o la forma de hacer algo.",
         como=["Junta los dorsos de las manos curvadas.",
               "Gíralas hacia arriba hasta abrir las palmas."], frames=[0, 1]),
    dict(id="how-many", gloss="HOW-MANY", es="Cuántos / Cuántas", familia="Pregunta",
         definition="Pregunta por una cantidad.",
         como=["Coloca las manos en forma de O frente al pecho.",
               "Ábrelas y ciérralas, como si contaras."], frames=[0, 1]),

    # Día 4
    dict(id="good", gloss="GOOD", es="Bien / Bueno", familia="Estado",
         definition="Dice que algo está bien o que una situación es buena.",
         como=["Toca el mentón con la mano plana.",
               "Llévala hacia adelante y abajo, con la palma hacia arriba."], frames=[0, 1]),
    dict(id="bad", gloss="BAD", es="Mal / Malo", familia="Estado",
         definition="Dice que algo está mal o que una situación es mala.",
         como=["Toca el mentón con la mano plana.",
               "Llévala hacia adelante y abajo, con la palma hacia abajo."], frames=[0, 1]),
    dict(id="happy", gloss="HAPPY", es="Feliz", familia="Emoción",
         definition="Expresa alegría o satisfacción.",
         como=["Coloca las manos planas sobre el pecho.",
               "Haz círculos hacia arriba, acompañando con una sonrisa."], frames=[0, 1]),
    dict(id="sad", gloss="SAD", es="Triste", familia="Emoción",
         definition="Expresa tristeza o desánimo.",
         como=["Sube las manos abiertas frente a la cara.",
               "Bájalas lentamente, con la expresión de tristeza."], frames=[0, 1]),
    dict(id="angry", gloss="ANGRY", es="Enojado / Enojada", familia="Emoción",
         definition="Expresa enojo o molestia.",
         como=["Coloca la mano en garra frente a la nariz.",
               "Ciérrala con tensión y acompaña con el ceño fruncido."], frames=[0]),
    dict(id="tired", gloss="TIRED", es="Cansado / Cansada", familia="Estado",
         definition="Expresa cansancio físico o mental.",
         como=["Coloca las manos curvadas frente al pecho.",
               "Gíralas hacia abajo, como si te faltara energía."], frames=[0, 1]),

    # Día 5
    dict(id="want", gloss="WANT", es="Querer", familia="Verbo",
         definition="Expresa un deseo o una necesidad.",
         como=["Coloca las manos en garra frente al pecho.",
               "Atráelas hacia ti, como si trajeras lo que deseas."], frames=[0, 1]),
    dict(id="like", gloss="LIKE", es="Me gusta", familia="Verbo",
         definition="Dice que algo te agrada o te parece bien.",
         como=["Coloca la mano en forma de 8 sobre el pecho.",
               "Ábrela hacia adelante, como si sacaras el sentimiento."], frames=[0, 1]),
    dict(id="dont-like", gloss="DONT-LIKE", es="No me gusta", familia="Verbo",
         definition="Dice que algo no te agrada o te parece mal.",
         como=["Haz la seña de LIKE.",
               "Luego abre la mano hacia abajo, alejándola del pecho."], frames=[0, 1, 2]),
    dict(id="food", gloss="FOOD", es="Comida", familia="Sustantivo",
         definition="Se usa para hablar de comida en general.",
         como=["Junta los dedos frente a la boca.",
               "Como si llevaras un bocado a los labios."], frames=[0]),
    dict(id="eating", gloss="EATING", es="Comer", familia="Verbo",
         definition="La acción de comer.",
         como=["Lleva la mano en forma de O a la boca.",
               "Repite el movimiento dos veces."], frames=[0, 1]),
    dict(id="drink", gloss="DRINK", es="Beber", familia="Verbo",
         definition="La acción de beber o tomar un líquido.",
         como=["Coloca la mano en forma de C frente a la boca.",
               "Inclínala como si bebieras de un vaso."], frames=[0, 1]),

    # Día 6
    dict(id="go", gloss="GO", es="Ir", familia="Verbo",
         definition="Indica que alguien se dirige a un lugar.",
         como=["Extiende los índices de ambas manos.",
               "Mueve una mano hacia adelante, alejándola del cuerpo."], frames=[0, 1]),
    dict(id="sit", gloss="SIT", es="Sentarse", familia="Verbo",
         definition="La acción de sentarse.",
         como=["Coloca dos dedos de una mano sobre dos dedos de la otra.",
               "Las manos imitan unas piernas sentadas."], frames=[0]),
    dict(id="stand", gloss="STAND", es="Pararse", familia="Verbo",
         definition="La acción de estar de pie o levantarse.",
         como=["Coloca dos dedos sobre la palma de la otra mano.",
               "Los dedos imitan unas piernas de pie."], frames=[0]),
    dict(id="fall-asleep", gloss="FALL-ASLEEP", es="Dormirse", familia="Verbo",
         definition="La acción de quedarse dormido o dormida.",
         como=["Sube la mano abierta frente a la cara.",
               "Bájala y ciérrala, como si cerraras los ojos."], frames=[0, 1]),
    dict(id="practice", gloss="PRACTICE", es="Practicar", familia="Verbo",
         definition="La acción de repetir algo para aprenderlo.",
         como=["Coloca la mano en forma de A sobre el dorso de la otra.",
               "Frota en círculos, como si practicaras."], frames=[0, 1]),
    dict(id="dance", gloss="DANCE", es="Bailar", familia="Verbo",
         definition="La acción de bailar.",
         como=["Coloca dos dedos sobre la palma de la otra mano.",
               "Muévelos de lado a lado, como piernas que bailan."], frames=[0, 1]),

    # Día 7
    dict(id="understand", gloss="UNDERSTAND", es="Entender", familia="Verbo",
         definition="Dice que comprendes algo.",
         como=["Toca la sien con el dedo índice.",
               "Abre la mano hacia afuera, como si encendieras una idea."], frames=[0, 1]),
    dict(id="dont-understand", gloss="DONT-UNDERSTAND", es="No entender", familia="Verbo",
         definition="Dice que no comprendes algo.",
         como=["Toca la sien con el dedo índice.",
               "Cierra la mano hacia afuera, negando la comprensión."], frames=[0, 1]),
    dict(id="dont-know", gloss="DONT-KNOW", es="No saber", familia="Verbo",
         definition="Dice que no tienes la información o no sabes algo.",
         como=["Coloca la mano curvada en la frente.",
               "Muévela hacia un lado, como si apartaras la duda."], frames=[0, 1]),
    dict(id="think", gloss="THINK", es="Pensar", familia="Verbo",
         definition="La acción de pensar o reflexionar.",
         como=["Toca la sien con el dedo índice.",
               "Mantén la mirada y la cara pensativas."], frames=[0]),
    dict(id="remember", gloss="REMEMBER", es="Recordar", familia="Verbo",
         definition="Dice que traes algo a la memoria.",
         como=["Toca la frente con la mano en forma de A.",
               "Llévala hacia abajo y júntala con la otra mano."], frames=[0, 1]),
    dict(id="correct", gloss="CORRECT", es="Correcto", familia="Estado",
         definition="Dice que algo está bien o es correcto.",
         como=["Extiende los índices de ambas manos.",
               "Golpea suavemente uno contra el otro."], frames=[0]),
    dict(id="wrong", gloss="WRONG", es="Incorrecto", familia="Estado",
         definition="Dice que algo está mal o es incorrecto.",
         como=["Toca el mentón con la mano en forma de Y.",
               "Acompaña con una expresión de duda."], frames=[0]),
    dict(id="i-love-you", gloss="I-LOVE-YOU", es="Te quiero", familia="Expresión",
         definition="Una expresión de cariño y afecto.",
         como=["Extiende el pulgar, el índice y el meñique.",
               "Mantén los otros dedos cerrados y muestra la palma."], frames=[0]),
]

DAYS = [
    dict(n=1, title="Abrir la conversación", idea="Llegar, agradecer y responder.",
         intro=["Todo empieza con un saludo. En la comunidad sorda, saludar también es confirmar que te ven y que estás presente.",
                "Hoy aprenderás seis señas para llegar, agradecer, pedir con cortesía y responder."],
         tip="Mira a la cara de la otra persona. En una lengua de señas, la mirada es parte de la conversación.",
         mission="Saluda a alguien de tu casa con HELLO. Luego practica THANK-YOU y PLEASE frente al espejo.",
         signs=["hello", "thank-you", "please", "yes", "no", "welcome"],
         contexts=[
             dict(q="Llegas a una casa y quieres saludar.", a="hello"),
             dict(q="Alguien te ayuda y quieres agradecer.", a="thank-you"),
             dict(q="Quieres pedir algo con educación.", a="please"),
             dict(q="Estás de acuerdo con lo que te dicen.", a="yes"),
             dict(q="No estás de acuerdo.", a="no"),
             dict(q="Recibes a alguien en tu casa.", a="welcome"),
         ]),
    dict(n=2, title="Yo, tú, nosotros", idea="Presentarte y hablar de las personas.",
         intro=["Una conversación necesita personas. Las señas deícticas —como YO o TÚ— se hacen señalando, pero el significado depende del contexto y de la mirada.",
                "Hoy aprenderás a presentarte, decir tu nombre y hablar de lo que es tuyo o nuestro."],
         tip="Al deletrear tu nombre, hazlo despacio y sin separar demasiado las letras. La fluidez llega con la práctica.",
         mission="Preséntate: ME + NAME + tu nombre deletreado. Luego presenta a alguien con INTRODUCE.",
         signs=["me", "you", "my", "our", "name", "introduce"],
         contexts=[
             dict(q="Hablas de ti mismo.", a="me"),
             dict(q="Señalas a la persona con la que hablas.", a="you"),
             dict(q="Hablas de algo que te pertenece.", a="my"),
             dict(q="Hablas de algo que comparten varias personas.", a="our"),
             dict(q="Quieres saber el nombre de alguien.", a="name"),
             dict(q="Presentas a una persona.", a="introduce"),
         ]),
    dict(n=3, title="Preguntar", idea="Las seis preguntas que abren una conversación.",
         intro=["Preguntar es abrir una puerta. En ASL, la cara y las cejas indican que estás preguntando: levántalas al hacer la seña.",
                "Hoy aprenderás a preguntar quién, qué, dónde, por qué, cómo y cuántos."],
         tip="No basta con las manos: una pregunta se reconoce por la expresión de la cara y la dirección de la mirada.",
         mission="Haz tres preguntas seguidas: WHO, WHAT y WHERE. Cambia el orden y practica frente a alguien.",
         signs=["who", "what", "where", "why", "how", "how-many"],
         contexts=[
             dict(q="Quieres saber la identidad de una persona.", a="who"),
             dict(q="Quieres saber qué pasó.", a="what"),
             dict(q="Quieres saber en qué lugar está algo.", a="where"),
             dict(q="Quieres saber el motivo de algo.", a="why"),
             dict(q="Quieres saber la manera de hacer algo.", a="how"),
             dict(q="Quieres saber una cantidad.", a="how-many"),
         ]),
    dict(n=4, title="Cómo estoy", idea="Estados de ánimo y emociones.",
         intro=["Las emociones se comunican con las manos, la cara y el cuerpo. La misma seña puede cambiar si cambias la expresión.",
                "Hoy aprenderás a decir si estás bien, mal, feliz, triste, enojado o cansado."],
         tip="Exagera un poco la expresión facial. En las lenguas de señas, la cara no es decoración: es gramática.",
         mission="Responde HOW ARE YOU? con GOOD, HAPPY o TIRED. Cambia la expresión para dar énfasis.",
         signs=["good", "bad", "happy", "sad", "angry", "tired"],
         contexts=[
             dict(q="Te sientes bien y quieres decirlo.", a="good"),
             dict(q="Algo está mal y quieres decirlo.", a="bad"),
             dict(q="Estás alegre.", a="happy"),
             dict(q="Estás triste.", a="sad"),
             dict(q="Estás enojado.", a="angry"),
             dict(q="No tienes energía.", a="tired"),
         ]),
    dict(n=5, title="Querer y gustar", idea="Expresar deseos, gustos y necesidades.",
         intro=["Decir lo que quieres y lo que te gusta es parte de cualquier conversación. En ASL, la dirección del movimiento cambia el sentido.",
                "Hoy aprenderás a pedir comida y bebida, y a decir si algo te gusta o no."],
         tip="PLEASE acompaña la petición. No es obligatorio, pero hace la conversación más amable.",
         mission="Pide FOOD y DRINK con PLEASE. Luego di LIKE o DONT-LIKE sobre algo que tengas cerca.",
         signs=["want", "like", "dont-like", "food", "eating", "drink"],
         contexts=[
             dict(q="Quieres algo.", a="want"),
             dict(q="Algo te agrada.", a="like"),
             dict(q="Algo no te agrada.", a="dont-like"),
             dict(q="Tienes hambre y hablas de comida.", a="food"),
             dict(q="Estás comiendo.", a="eating"),
             dict(q="Tienes sed.", a="drink"),
         ]),
    dict(n=6, title="Mi día", idea="Acciones de la vida diaria.",
         intro=["Las lenguas de señas también narran. Puedes contar qué haces, a dónde vas y cuándo descansas.",
                "Hoy aprenderás seis acciones para contar un día completo."],
         tip="El orden de una narración puede ser distinto al del español. Primero ubica el tema y después agrega los detalles.",
         mission="Cuenta tu día con GO, SIT, PRACTICE y FALL-ASLEEP. Usa una seña para cada momento.",
         signs=["go", "sit", "stand", "fall-asleep", "practice", "dance"],
         contexts=[
             dict(q="Vas a otro lugar.", a="go"),
             dict(q="Te sientas en una silla.", a="sit"),
             dict(q="Estás de pie.", a="stand"),
             dict(q="Te quedas dormido.", a="fall-asleep"),
             dict(q="Repites algo para aprenderlo.", a="practice"),
             dict(q="Te mueves al ritmo de la música.", a="dance"),
         ]),
    dict(n=7, title="Conversar", idea="Entender, recordar y cerrar con cariño.",
         intro=["Ya tienes un vocabulario inicial. Hoy lo unes en una conversación breve: pedir ayuda, decir que no entiendes, recordar y despedirte.",
                "La meta no es hablar perfecto, sino animarte a usar las señas y a pedir ayuda cuando la necesites."],
         tip="Si no entiendes, no asientas por educación. Usa DONT-UNDERSTAND y pide que repitan o deletreen.",
         mission="Haz un mini diálogo: HELLO → HOW → GOOD → THANK-YOU → I-LOVE-YOU. Practícalo dos veces.",
         signs=["understand", "dont-understand", "dont-know", "think", "remember", "correct", "wrong", "i-love-you"],
         contexts=[
             dict(q="Comprendes lo que te dicen.", a="understand"),
             dict(q="No comprendes lo que te dicen.", a="dont-understand"),
             dict(q="No tienes la información.", a="dont-know"),
             dict(q="Estás reflexionando.", a="think"),
             dict(q="Traes algo a la memoria.", a="remember"),
             dict(q="Algo está bien.", a="correct"),
             dict(q="Algo está mal.", a="wrong"),
             dict(q="Quieres expresar cariño.", a="i-love-you"),
         ]),
]

ALPHABET_DESC = {
    "A": "Puño cerrado, con el pulgar apoyado al costado.",
    "B": "Mano abierta con los dedos juntos y el pulgar cruzado sobre la palma.",
    "C": "Mano curvada, formando una C con los dedos y el pulgar.",
    "D": "Índice hacia arriba; los otros dedos tocan el pulgar.",
    "E": "Dedos doblados hacia la palma, con el pulgar por debajo.",
    "F": "Pulgar e índice juntos; los otros tres dedos extendidos.",
    "G": "Índice y pulgar paralelos, apuntando hacia el lado.",
    "H": "Índice y dedo medio juntos, apuntando hacia el lado.",
    "I": "Meñique extendido hacia arriba, con el resto cerrado.",
    "J": "Meñique extendido que dibuja una J en el aire.",
    "K": "Índice y dedo medio arriba, con el pulgar entre ellos.",
    "L": "Índice y pulgar formando una L.",
    "M": "Tres dedos doblados sobre el pulgar.",
    "N": "Dos dedos doblados sobre el pulgar.",
    "O": "Dedos y pulgar curvados, formando una O.",
    "P": "Como la K, pero apuntando hacia abajo.",
    "Q": "Como la G, pero apuntando hacia abajo.",
    "R": "Índice y dedo medio cruzados.",
    "S": "Puño cerrado, con el pulgar por delante de los dedos.",
    "T": "Puño con el pulgar entre el índice y el dedo medio.",
    "U": "Índice y dedo medio juntos, hacia arriba.",
    "V": "Índice y dedo medio separados, formando una V.",
    "W": "Índice, dedo medio y anular extendidos y separados.",
    "X": "Índice doblado en forma de gancho.",
    "Y": "Pulgar y meñique extendidos, con el resto cerrado.",
    "Z": "Índice extendido que dibuja una Z en el aire.",
}

CULTURE = [
    dict(id="lengua", title="Una lengua, no un código",
         text="La lengua de señas americana (ASL) es la lengua natural de muchas personas sordas de Estados Unidos y partes de Canadá. Tiene su propia gramática, su vocabulario y su cultura. No es español ni inglés hecho con las manos, y tampoco es universal: cada país y cada comunidad puede tener su propia lengua de señas."),
    dict(id="cara", title="La cara también habla",
         text="En las lenguas de señas, la cara, la mirada y el cuerpo son parte de la gramática. Una ceja levantada puede convertir una frase en pregunta; una sonrisa o un ceño fruncido cambian el significado. Al practicar, presta atención a todo el cuerpo, no solo a las manos."),
    dict(id="comunidad", title="La comunidad es la mejor maestra",
         text="Esta app es un punto de partida. Para aprender de verdad, busca cursos, talleres y encuentros con personas sordas. Escucha sus historias, pregunta con respeto y acepta que ellas son las hablantes nativas de la lengua."),
    dict(id="respeto", title="Aprender con respeto",
         text="Para llamar la atención de una persona sorda, agita la mano en su campo visual o toca suavemente su hombro. No le grites ni le lances objetos. No inventes señas para nombres o conceptos que no conoces: deletrea o pregunta. Y pide permiso antes de tocar a alguien."),
    dict(id="variacion", title="Hay variaciones",
         text="Dentro de una misma lengua de señas hay variaciones regionales, generacionales y de estilo. Si una seña no coincide con la que usa una persona de tu zona, no está mal: pregunta, compara y aprende la variante local."),
]


def clean_html(s):
    s = re.sub(r"<[^>]+>", " ", s or "")
    s = s.replace("&amp;", "&").replace("&quot;", '"').replace("&#039;", "'")
    return re.sub(r"\s+", " ", s).strip()


def thumb_url(original, width=WIDTH):
    original = original.split("?")[0]
    parsed = urllib.parse.urlsplit(original)
    path = parsed.path
    # /wikipedia/commons/8/8f/File.jpg
    parts = path.split("/")
    if len(parts) < 5:
        raise ValueError("URL inesperada: " + original)
    filename = parts[-1]
    hash1, hash2 = parts[-3], parts[-2]
    is_svg = filename.lower().endswith(".svg")
    thumb_name = f"{width}px-{filename}" + (".png" if is_svg else "")
    thumb_path = f"/wikipedia/commons/thumb/{hash1}/{hash2}/{filename}/{thumb_name}"
    return urllib.parse.urlunsplit((parsed.scheme, parsed.netloc, thumb_path, "", ""))


def download(url, dest, width=WIDTH, tries=5, fallback=None):
    if os.path.exists(dest) and os.path.getsize(dest) > 1000:
        return True
    last = None
    for attempt in range(tries):
        target = url
        try:
            req = urllib.request.Request(target, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=90) as r:
                data = r.read()
            im = Image.open(BytesIO(data))
            if im.mode in ("RGBA", "LA", "P"):
                im = im.convert("RGBA")
                bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
                bg.alpha_composite(im)
                im = bg.convert("RGB")
            else:
                im = im.convert("RGB")
            im.thumbnail((width, width * 2), Image.LANCZOS)
            im.save(dest, "WEBP", quality=84, method=6)
            time.sleep(1.6)
            return True
        except urllib.error.HTTPError as e:
            last = e
            if fallback and e.code in (400, 404) and target == url:
                url, fallback = fallback, None
                print(f"  ~ uso original para {os.path.basename(dest)}")
                continue
            wait = 12 * (attempt + 1)
            print(f"  ! {e.code} {dest}; espero {wait}s")
            time.sleep(wait)
        except Exception as e:
            last = e
            print(f"  ! {e}; reintento en 5s")
            time.sleep(5)
    print(f"  x No se pudo descargar {dest}: {last}")
    return False


def build():
    os.makedirs(os.path.join(ROOT, "img", "senas"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "img", "alfabeto"), exist_ok=True)

    groups = json.load(open(GROUPS_PATH, encoding="utf-8"))
    groups.setdefault("PLEASE", [{
        "title": "File:ASL OpenB@Chest-PalmBack RoundSplane.png",
        "url": "https://upload.wikimedia.org/wikipedia/commons/8/87/ASL_OpenB%40Chest-PalmBack_RoundSplane.png",
        "w": 359, "h": 468,
        "license": "CC BY-SA 4.0",
        "artist": "Rodasmith",
        "page": "https://commons.wikimedia.org/wiki/File:ASL_OpenB@Chest-PalmBack_RoundSplane.png",
    }])

    signs_out = []
    total = len(SIGNS)
    for i, s in enumerate(SIGNS, 1):
        print(f"[{i}/{total}] {s['gloss']}")
        frames = []
        for j, idx in enumerate(s["frames"], 1):
            f = groups[s["gloss"]][idx]
            src = f"img/senas/{s['id']}-{j}.webp"
            dest = os.path.join(ROOT, *src.split("/"))
            url = f.get("url") or ""
            width = f.get("w") or 0
            if width and width <= WIDTH:
                primary, fallback = url, None
            else:
                primary, fallback = thumb_url(url), url
            ok = download(primary, dest, fallback=fallback)
            frames.append({
                "src": src,
                "ok": ok,
                "alt": f"{s['es']}, paso {j}",
                "file": f["title"],
                "author": clean_html(f.get("artist")) or "Wikimedia Commons",
                "license": f.get("license") or "Ver página de origen",
                "source": f.get("page") or "",
            })
        signs_out.append({
            "id": s["id"],
            "gloss": s["gloss"],
            "es": s["es"],
            "familia": s["familia"],
            "definition": s["definition"],
            "como": s["como"],
            "frames": frames,
        })

    # Alfabeto
    alphabet_meta = json.load(open(ALPHABET_PATH, encoding="utf-8"))
    alphabet_out = []
    for letter in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
        key = f"File:Sign language {letter}.svg"
        meta = alphabet_meta[key]
        src = f"img/alfabeto/{letter.lower()}.webp"
        dest = os.path.join(ROOT, *src.split("/"))
        ok = download(thumb_url(meta["url"]), dest, width=WIDTH)
        alphabet_out.append({
            "letter": letter,
            "src": src,
            "ok": ok,
            "desc": ALPHABET_DESC[letter],
            "author": clean_html(meta.get("artist")) or "wpclipart.com",
            "license": meta.get("license") or "Public domain",
            "source": meta.get("page") or "",
        })

    data = {
        "meta": {
            "title": "Primeras Manos",
            "subtitle": "ASL desde cero en 7 días",
            "version": "1.0",
            "language": "es",
            "signLanguage": "ASL",
            "signLanguageName": "Lengua de Señas Americana",
            "licenseText": "Textos del curso: CC BY-SA 4.0. Fotografías: las licencias indicadas en cada ficha.",
        },
        "days": DAYS,
        "signs": signs_out,
        "alphabet": alphabet_out,
        "culture": CULTURE,
    }
    out = os.path.join(ROOT, "data.js")
    with open(out, "w", encoding="utf-8") as f:
        f.write("/* Generado por scripts/build_assets.py · no editar a mano */\n")
        f.write("window.PM_DATA = ")
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write(";\n")
    print("data.js escrito:", out)

    # lista de imágenes para el service worker
    imgs = [f["src"] for s in signs_out for f in s["frames"]] + [a["src"] for a in alphabet_out]
    with open(os.path.join(ROOT, "img-list.json"), "w", encoding="utf-8") as f:
        json.dump(imgs, f, ensure_ascii=False, indent=0)
    print("imágenes:", len(imgs))


if __name__ == "__main__":
    build()
