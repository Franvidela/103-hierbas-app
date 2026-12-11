/*
 * Señario · LSCh paso a paso
 * Vistas generales: inicio, ruta, progreso y acerca de.
 */
(function () {
  "use strict";

  var $ = SEN.$, $$ = SEN.$$, esc = SEN.esc, fmt = SEN.fmt;

  function icon(name) {
    var paths = {
      book: '<path d="M4 19V5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/><path d="M8 7h7"/>',
      hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-.6a6 6 0 0 1-5.4-3.4L6.6 14A1.5 1.5 0 0 1 9 12.2l1 1.3"/>',
      layers: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/><path d="m3 18 9 5 9-5"/>',
      chart: '<path d="M4 19V5M4 19h16"/><path d="M7 16v-4M12 16V8M17 16v-6"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (paths[name] || "") + "</svg>";
  }

  function lessonRow(lesson, status) {
    var locked = !status.unlocked;
    var done = status.stars >= 1;
    var cls = "lesson-row" + (locked ? " locked" : "") + (done ? " done" : "");
    var go = locked ? "🔒" : "→";
    var href = locked ? "#/ruta" : "#/leccion/" + encodeURIComponent(lesson.id);
    var attrs = locked
      ? ' data-locked="1" aria-disabled="true"'
      : "";
    return '<a class="' + cls + '" href="' + href + '"' + attrs + '>' +
      '<span class="lesson-index">' + (status.index + 1) + "</span>" +
      '<span class="lesson-main"><h3>' + esc(lesson.titulo) + "</h3><p>" + esc(lesson.idea) + "</p></span>" +
      (done ? SEN.starsHTML(status.stars) : "") +
      '<span class="go" aria-hidden="true">' + go + "</span></a>";
  }

  /* ------------------------------------------------------------ inicio */

  function renderHome() {
    SEN.setTitle("Aprende Lengua de Señas Chilena paso a paso");
    var s = SEN.stats();
    var next = SEN.nextLesson();
    var weak = SEN.weakSigns(4);
    var cont = next.lesson;
    var contHref = "#/leccion/" + encodeURIComponent(cont.id);

    var html = '<div class="wrap">' +
      '<section class="hero">' +
        "<div>" +
          '<p class="eyebrow">Lengua de Señas Chilena</p>' +
          "<h1>Aprende LSCh <em>paso a paso</em></h1>" +
          '<p class="lead">Treinta lecciones breves, con las señas reales del Diccionario Bilingüe de la UMCE. Empieza por el alfabeto, sigue por los saludos y termina conversando.</p>' +
          '<div class="hero-actions">' +
            '<a class="btn primary" href="' + contHref + '">' +
              (s.leccionesCompletadas ? "Continuar la ruta" : "Empezar la ruta") + " " + icon("arrow") +
            "</a>" +
            '<a class="btn soft" href="#/ruta">Ver las 30 lecciones</a>' +
          "</div>" +
          '<ul class="hero-points">' +
            "<li>Funciona sin conexión</li>" +
            "<li>" + fmt(SEN.data.signs.length) + " señas del diccionario</li>" +
            "<li>Alfabeto dactilológico</li>" +
            "<li>Progreso guardado en tu dispositivo</li>" +
          "</ul>" +
        "</div>" +
        '<div class="hero-side"><div class="ring-card">' +
          SEN.ringHTML(s.pctRuta, "de la ruta") +
          "<p><strong>" + s.leccionesCompletadas + " de " + s.totalLecciones + "</strong> lecciones completadas. " +
          (s.estrellas ? "Has ganado <strong>" + s.estrellas + " estrellas</strong>." : "Tu primera estrella está a una lección.") + "</p>" +
        "</div></div>" +
      "</section>" +

      '<div class="stat-row">' +
        stat(s.vistas, "señas vistas") +
        stat(s.leccionesCompletadas, "lecciones hechas") +
        stat(s.estrellas, "estrellas ganadas") +
        stat(s.racha, s.racha === 1 ? "día seguido" : "días seguidos") +
      "</div>" +

      '<div class="dash-grid">' +
        '<article class="continue-card">' +
          '<div><p class="eyebrow">' + (next.done ? "Repaso" : s.leccionesCompletadas ? "Siguiente paso" : "Primer paso") + "</p>" +
          "<h2>" + esc(next.done ? "Ya recorriste toda la ruta" : cont.titulo) + "</h2>" +
          "<p>" + esc(next.done ? "Puedes repasar cualquier lección o practicar con las señas que más te cuestan." : cont.idea) + "</p></div>" +
          '<a class="btn primary" href="' + contHref + '">' +
            (next.done ? "Repasar la última lección" : "Lección " + (next.index + 1) + " de " + SEN.lessons.length) +
          "</a>" +
        "</article>" +
        '<article class="daily-card">' +
          '<div class="flame" aria-hidden="true">' + (s.racha || "0") + "</div>" +
          "<h3>" + (s.racha ? s.racha + (s.racha === 1 ? " día seguido" : " días seguidos") : "Empieza tu racha") + "</h3>" +
          "<p>" + (weak.length
            ? "Hay " + SEN.plural(weak.length, "seña", "señas") + " que necesitan un repaso. Cinco minutos bastan."
            : "Una práctica corta cada día fija las señas mejor que una sesión larga.") + "</p>" +
          '<a class="btn soft btn-block" href="#/practica">Practicar ahora</a>' +
        "</article>" +
      "</div>" +

      '<section class="section">' +
        '<div class="section-head"><div><h2>Las seis etapas</h2><p>Una ruta con 30 lecciones, de la primera seña a la conversación.</p></div>' +
        '<a href="#/ruta">Ver la ruta completa</a></div>' +
        '<div class="stage-strip">' + stageTiles() + "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="section-head"><div><h2>Explora a tu manera</h2><p>La ruta es la columna vertebral; esto es todo lo demás.</p></div></div>' +
        '<div class="explore-grid">' +
          '<a class="explore" href="#/diccionario"><span class="ico">' + icon("book") + "</span><h3>Diccionario</h3><p>" + fmt(SEN.data.signs.length) + " señas con definición y fotografías del libro de la UMCE.</p></a>" +
          '<a class="explore" href="#/alfabeto"><span class="ico">' + icon("hand") + "</span><h3>Alfabeto</h3><p>Las 27 letras del dactilológico y un deletreador para tu nombre.</p></a>" +
          '<a class="explore" href="#/cultura"><span class="ico">' + icon("layers") + "</span><h3>Cultura sorda</h3><p>Historia, derechos, educación bilingüe y buenas prácticas.</p></a>" +
          '<a class="explore" href="#/progreso"><span class="ico">' + icon("chart") + "</span><h3>Mi progreso</h3><p>Tus estrellas, tu racha y las señas que conviene repasar.</p></a>" +
        "</div>" +
      "</section>" +

      '<section class="section"><div class="note-box"><strong>Un apoyo, no un reemplazo.</strong> ' +
      "Esta app te acompaña para empezar y practicar. La lengua se aprende de verdad con personas sordas: busca cursos, talleres y conversaciones reales.</div></section>" +
      "</div>";

    $("#main").innerHTML = html;
  }

  function stat(num, label) {
    return '<div class="stat"><div class="num">' + fmt(num) + '</div><div class="lbl">' + esc(label) + "</div></div>";
  }

  function stageTiles() {
    return SEN.stages.map(function (stage, i) {
      var st = SEN.stageStats(stage.id);
      return '<a class="stage-tile" href="#/ruta/' + encodeURIComponent(stage.id) + '">' +
        '<div class="stage-top"><span class="num">ETAPA ' + String(i + 1).padStart(2, "0") + "</span>" +
        '<span class="badge ' + (st.done === st.total ? "green" : "") + '">' + st.done + "/" + st.total + "</span></div>" +
        "<h3>" + esc(stage.nombre) + "</h3>" +
        "<p>" + esc(stage.lema) + "</p>" +
        '<div class="mini-bar"><i style="width:' + st.pct + '%"></i></div>' +
        "</a>";
    }).join("");
  }

  /* ------------------------------------------------------------ ruta */

  function renderRuta(params) {
    SEN.setTitle("La ruta de aprendizaje");
    var s = SEN.stats();

    var html = '<div class="wrap">' +
      '<div class="page-head"><p class="eyebrow">Tu recorrido</p><h1>La ruta, paso a paso</h1>' +
      "<p>Seis etapas y 30 lecciones. Cada lección se abre al conseguir al menos una estrella en la anterior. " +
      "Dentro de cada una: teoría breve, las señas, una frase y una práctica.</p></div>" +
      '<div class="progress-line"><div class="bar" style="--p:' + s.pctRuta + '"><i></i></div>' +
      "<span><strong>" + s.leccionesCompletadas + "</strong> de " + s.totalLecciones + " lecciones · " + s.estrellas + " estrellas</span></div>";

    html += SEN.stages.map(function (stage, si) {
      var st = SEN.stageStats(stage.id);
      var lessons = SEN.lessons.filter(function (l) { return l.etapa === stage.id; });
      return '<section class="etapa" id="etapa-' + esc(stage.id) + '">' +
        '<div class="etapa-head">' +
          '<div class="etapa-num" aria-hidden="true">' + String(si + 1).padStart(2, "0") + "</div>" +
          "<div><h2>" + esc(stage.nombre) + "</h2>" +
          '<p class="lema">' + esc(stage.lema) + "</p>" +
          "<p>" + esc(stage.descripcion) + "</p></div>" +
          '<div class="etapa-pct"><strong>' + st.pct + "%</strong>" + st.done + " de " + st.total + "</div>" +
        "</div>" +
        '<div class="lesson-list">' + lessons.map(function (l) {
          return lessonRow(l, SEN.lessonStatus(l.id));
        }).join("") + "</div>" +
        "</section>";
    }).join("");

    html += '<p class="alphabet-credit" style="text-align:center;margin-top:28px">Las señas y definiciones provienen del <em>Diccionario Bilingüe Lengua de Señas Chilena–Español</em> (UMCE, 2009).</p></div>';

    $("#main").innerHTML = html;

    $$('.lesson-row[data-locked]').forEach(function (row) {
      row.addEventListener("click", function (e) {
        e.preventDefault();
        var idx = Number(row.querySelector(".lesson-index").textContent) - 1;
        var previous = SEN.lessons[idx - 1];
        SEN.toast(previous
          ? "Primero consigue una estrella en «" + previous.titulo + "»."
          : "Completa la lección anterior para abrir esta.");
      });
    });

    if (params && params.etapa) {
      setTimeout(function () {
        var el = document.getElementById("etapa-" + params.etapa);
        if (el) {
          el.scrollIntoView({ block: "start", behavior: "auto" });
          el.setAttribute("tabindex", "-1");
          try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
        }
      }, 30);
    }
  }

  /* ------------------------------------------------------------ progreso */

  function renderProgreso() {
    SEN.setTitle("Mi progreso");
    var s = SEN.stats();
    var weak = SEN.weakSigns(8);
    var doneLessons = SEN.lessons.filter(function (l) { return SEN.lessonStars(l.id) >= 1; });

    var html = '<div class="wrap">' +
      '<div class="page-head"><p class="eyebrow">Tu avance</p><h1>Mi progreso</h1>' +
      "<p>Todo se guarda solo en este dispositivo. No hay cuentas, no hay nube y no se envía nada.</p></div>" +
      '<div class="progress-grid">' +
        '<section class="panel progress-panel">' +
          "<h2>Resumen</h2>" +
          '<div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap">' +
            '<div style="flex:0 0 auto">' + SEN.ringHTML(s.pctRuta, "de la ruta") + "</div>" +
            '<div style="flex:1;min-width:180px">' +
              '<p style="margin:0 0 10px;color:var(--muted);font-size:13px">' +
                "<strong style=\"color:var(--ink)\">" + s.leccionesCompletadas + " de " + s.totalLecciones + "</strong> lecciones completadas<br>" +
                "<strong style=\"color:var(--ink)\">" + s.estrellas + " de " + s.estrellasMax + "</strong> estrellas posibles<br>" +
                "<strong style=\"color:var(--ink)\">" + fmt(s.vistas) + "</strong> señas vistas</p>" +
              '<div class="bar" style="--p:' + s.pctRuta + '"><i></i></div>' +
            "</div>" +
          "</div>" +
          '<div class="stat-row" style="grid-template-columns:repeat(2,1fr)">' +
            stat(s.aprendidas, "señas aprendidas") +
            stat(s.respuestas, "respuestas") +
            stat(s.precision + "%", "precisión") +
            stat(s.racha, s.racha === 1 ? "día seguido" : "días seguidos") +
          "</div>" +
        "</section>" +

        '<section class="panel progress-panel">' +
          "<h2>Por etapa</h2>" +
          '<div class="stage-progress">' + SEN.stages.map(function (stage) {
            var st = SEN.stageStats(stage.id);
            return '<div class="row"><strong>' + esc(stage.nombre) + "</strong>" +
              '<div class="bar" style="--p:' + st.pct + '"><i></i></div>' +
              "<span>" + st.done + "/" + st.total + "</span></div>";
          }).join("") + "</div>" +
          '<h2 style="margin-top:26px">Esta semana</h2>' +
          '<p style="color:var(--muted);font-size:12.5px;margin:0 0 6px">Días con al menos una respuesta o lección.</p>' +
          '<div class="week">' + SEN.week().map(function (d) {
            return '<i class="' + (d.active ? "ok " : "") + (d.today ? "today" : "") + '" title="' + esc(d.key) + '"><b>' + d.num + "</b>" + d.label + "</i>";
          }).join("") + "</div>" +
        "</section>" +
      "</div>" +

      '<section class="section">' +
        '<div class="section-head"><div><h2>Lo que más cuesta</h2><p>Señas con más fallos o que todavía no están afianzadas.</p></div>' +
        (weak.length ? '<a href="#/practica">Practicar estas señas</a>' : "") + "</div>" +
        (weak.length ? '<div class="mini-list">' + weak.map(function (row) {
          var sign = row.sign, p = row.data;
          return '<a class="mini-row" href="#/diccionario/' + sign.id + '">' +
            SEN.signPhoto(sign) +
            '<span class="grow"><strong>' + esc(SEN.displayGlosa(sign.glosa)) + "</strong><span>" + esc(sign.familia || sign.tipo || "") + "</span></span>" +
            '<span class="val">' + (p.ok || 0) + " ✓ · " + (p.no || 0) + " ✗</span></a>";
        }).join("") + "</div>"
          : '<div class="empty">Todavía no hay respuestas registradas. Haz una práctica o una lección para empezar a medir tu avance.</div>') +
      "</section>" +

      '<section class="section">' +
        '<div class="section-head"><div><h2>Lecciones completadas</h2><p>' + doneLessons.length + " de " + SEN.lessons.length + ".</p></div></div>" +
        (doneLessons.length
          ? '<div class="lesson-list">' + doneLessons.map(function (l) {
              return '<a class="lesson-row done" href="#/leccion/' + encodeURIComponent(l.id) + '">' +
                '<span class="lesson-index">' + (SEN.lessonIndex(l.id) + 1) + "</span>" +
                '<span class="lesson-main"><h3>' + esc(l.titulo) + "</h3><p>" + esc(SEN.stageById(l.etapa).nombre) + "</p></span>" +
                SEN.starsHTML(SEN.lessonStars(l.id)) +
                '<span class="go" aria-hidden="true">→</span></a>';
            }).join("") + "</div>"
          : '<div class="empty">Aún no completas lecciones. <a href="#/ruta">Empieza por la primera</a>.</div>') +
      "</section>" +

      '<section class="section"><div class="setting-actions">' +
        '<button type="button" class="btn soft" data-open-settings>Ajustes y datos</button>' +
        '<a class="btn ghost" href="#/acerca">Acerca de Señario</a>' +
      "</div></section>" +
      "</div>";

    $("#main").innerHTML = html;
  }

  /* ------------------------------------------------------------ acerca */

  function renderAcerca() {
    SEN.setTitle("Acerca de Señario");
    var html = '<div class="wrap narrow">' +
      '<div class="page-head"><p class="eyebrow">Acerca de</p><h1>Señario</h1>' +
      "<p>Una app para aprender Lengua de Señas Chilena desde cero, paso a paso y sin conexión.</p></div>" +

      '<section class="panel" style="margin-bottom:16px">' +
        "<h2>Qué es</h2>" +
        "<p>Señario organiza el aprendizaje en seis etapas y 30 lecciones. Cada lección propone una idea breve, un grupo pequeño de señas, una frase de ejemplo y una práctica. El avance se mide con estrellas: 75 % para aprobar, 85 % para dos estrellas y 95 % para tres.</p>" +
        "<p>El vocabulario y las fotografías provienen del <em>Diccionario Bilingüe Lengua de Señas Chilena–Español</em>, de Ximena Acuña Robertson, Dora Adamo Quintela e Irene Cabrera Ramirez (Universidad Metropolitana de Ciencias de la Educación, UMCE, 2009). Son " + fmt(SEN.data.signs.length) + " señas con su definición y sus imágenes.</p>" +
        "<p>El alfabeto dactilológico se basa en la lámina <em>Alfabeto Manual Chileno</em> de Nekotaub (Wikimedia Commons), publicada bajo licencia CC BY-SA 3.0 y recortada para esta app. Las imágenes derivadas mantienen la misma licencia.</p>" +
      "</section>" +

      '<section class="panel" style="margin-bottom:16px">' +
        "<h2>Cómo usarla</h2>" +
        "<ol style=\"padding-left:20px;margin:0;color:var(--ink-2);font-size:14.5px;line-height:1.7\">" +
          "<li><strong>Ruta:</strong> sigue las lecciones en orden. Cada una se abre al aprobar la anterior.</li>" +
          "<li><strong>Práctica:</strong> mezcla señas de tu ruta, de todo el diccionario, las que más te cuestan o tus favoritas.</li>" +
          "<li><strong>Diccionario:</strong> busca por palabra, glosa o definición; guarda señas y ábrelas para ver todas sus fotografías.</li>" +
          "<li><strong>Alfabeto:</strong> aprende las 27 letras y deletrea tu nombre.</li>" +
          "<li><strong>Cultura:</strong> seis lecturas sobre la comunidad sorda, sus derechos y la educación bilingüe.</li>" +
        "</ol>" +
      "</section>" +

      '<section class="panel" style="margin-bottom:16px">' +
        "<h2>Fuentes y marco legal</h2>" +
        "<ul style=\"padding-left:20px;margin:0;color:var(--ink-2);font-size:14px;line-height:1.7\">" +
          "<li>Diccionario Bilingüe Lengua de Señas Chilena–Español, UMCE (2009), tomos A–H e I–Z.</li>" +
          "<li>Ley 20.422 (2010), artículos 6, 26 y 34: comunidad sorda como minoría lingüística y cultural, guía intérprete y educación.</li>" +
          "<li>Ley 21.303 (2021): reconoce la LSCh como lengua natural, originaria y patrimonio intangible de las personas sordas, y promueve su uso.</li>" +
          "<li>Wikipedia: «Lengua de señas chilena», consultada en 2026, para contexto general.</li>" +
        "</ul>" +
      "</section>" +

      '<section class="panel" style="margin-bottom:16px">' +
        "<h2>Aviso importante</h2>" +
        '<div class="note-box">Señario es un material educativo y no comercial. No reemplaza un curso con profesor o profesora sorda, ni la interpretación profesional. Las señas tienen variantes regionales: si una seña no coincide con la de tu zona, pregunta y aprende la local. No inventes señas para nombres o conceptos que no conoces: deletrea o escribe.</div>' +
        "<p style=\"margin-top:12px\">El diccionario original está protegido por derechos de autor. Su uso aquí es educativo y sin fines comerciales, con atribución a sus autoras y a la UMCE. Si eres titular de derechos y detectas un uso impropio, escríbenos para corregirlo.</p>" +
      "</section>" +

      '<section class="panel" style="margin-bottom:16px">' +
        "<h2>Privacidad y funcionamiento</h2>" +
        "<p>La app funciona sin conexión y no tiene cuentas. El progreso (lecciones, estrellas, señas vistas, favoritas y racha) se guarda solo en el almacenamiento local de este navegador o teléfono, bajo la clave <code>senario.pasoapaso.v1</code>. Al borrar el progreso desde Ajustes se elimina también la migración de la versión anterior.</p>" +
        "<p>No hay analítica, publicidad, rastreo ni envío de datos. Los enlaces a Wikimedia Commons y a la licencia solo se abren si tú los pulsas.</p>" +
      "</section>" +

      '<section class="panel">' +
        "<h2>Créditos</h2>" +
        "<p><strong>Señario · LSCh paso a paso</strong>, versión 2.0.<br>Creado por <strong>Francisco Videla Mardones</strong>.</p>" +
        "<p>Uso educativo, sin fines comerciales. Diseño y desarrollo independientes, sin dependencias externas. Fotografías y definiciones: UMCE (2009). Alfabeto: Nekotaub / Wikimedia Commons, CC BY-SA 3.0.</p>" +
        '<div class="link-row"><a class="btn soft" href="#/ruta">Ir a la ruta</a><a class="btn ghost" href="#/inicio">Volver al inicio</a></div>' +
      "</section>" +
      "</div>";

    $("#main").innerHTML = html;
  }

  SEN.route("inicio", renderHome);
  SEN.route("ruta", renderRuta);
  SEN.route("ruta/:etapa", renderRuta);
  SEN.route("progreso", renderProgreso);
  SEN.route("acerca", renderAcerca);
})();
