/*
 * Señario · LSCh paso a paso
 * Lecturas de cultura sorda.
 */
(function () {
  "use strict";

  var $ = SEN.$, esc = SEN.esc;

  var RELATED = {
    lengua: "lsch",
    comunidad: "comunidad",
    ley: "derechos",
    educacion: "escuela",
    interprete: "salud",
    respeto: "comunidad"
  };

  function readTime(article) {
    var words = (article.parrafos || []).join(" ").split(/\s+/).filter(Boolean).length;
    return Math.max(2, Math.round(words / 180));
  }

  function renderCulture() {
    SEN.setTitle("Cultura sorda");
    var articles = SEN.data.curso.cultura;

    var html = '<div class="wrap">' +
      '<div class="page-head"><p class="eyebrow">Cultura sorda</p><h1>La lengua también es cultura</h1>' +
      "<p>Seis lecturas breves para entender de dónde viene la LSCh, qué significa ser una minoría lingüística y cómo acercarse a la comunidad con respeto.</p></div>" +
      '<div class="culture-grid">' + articles.map(function (a, i) {
        return '<a class="culture-card" href="#/cultura/' + encodeURIComponent(a.id) + '">' +
          '<span class="kicker">Lectura ' + String(i + 1).padStart(2, "0") + " · " + readTime(a) + " min</span>" +
          "<h3>" + esc(a.titulo) + "</h3>" +
          "<p>" + esc(a.resumen) + "</p>" +
          '<span class="more">Leer →</span></a>';
      }).join("") + "</div>" +

      '<section class="section"><div class="note-box"><strong>Una idea para llevarte:</strong> ' +
      "la comunidad sorda no se define por lo que le falta, sino por una lengua y una cultura que comparte. " +
      "Aprender LSCh es entrar en esa cultura, no hacer un favor.</div></section>" +

      '<section class="section"><div class="section-head"><div><h2>Después de leer</h2>' +
      "<p>La cultura se aprende conversando. Estas son las formas de seguir.</p></div></div>" +
      '<div class="explore-grid">' +
        '<a class="explore" href="#/ruta"><span class="ico">' + iconRoute() + "</span><h3>Volver a la ruta</h3><p>Practica las señas de las lecciones de cultura sorda.</p></a>" +
        '<a class="explore" href="#/leccion/comunidad"><span class="ico">' + iconHand() + "</span><h3>Lección de comunidad</h3><p>Una comunidad con historia, con sus señas y su vocabulario.</p></a>" +
        '<a class="explore" href="#/leccion/derechos"><span class="ico">' + iconScale() + "</span><h3>Derechos lingüísticos</h3><p>Qué dicen la Ley 20.422 y la Ley 21.303 sobre la LSCh.</p></a>" +
      "</div></section></div>";

    $("#main").innerHTML = html;
  }

  function renderArticle(params) {
    var articles = SEN.data.curso.cultura;
    var article = null;
    var index = -1;
    for (var i = 0; i < articles.length; i++) {
      if (articles[i].id === params.id) { article = articles[i]; index = i; break; }
    }

    if (!article) {
      SEN.setTitle("Lectura no encontrada");
      $("#main").innerHTML = '<div class="wrap narrow"><div class="empty"><p><strong>No encontramos esa lectura.</strong></p>' +
        '<p><a class="btn soft" href="#/cultura">Volver a cultura</a></p></div></div>';
      return;
    }

    SEN.setTitle(article.titulo);
    var prev = index > 0 ? articles[index - 1] : null;
    var next = index < articles.length - 1 ? articles[index + 1] : null;
    var relatedId = RELATED[article.id];
    var related = relatedId ? SEN.lessonById(relatedId) : null;

    var html = '<div class="wrap"><article class="article">' +
      '<div class="lesson-top"><a class="back-link" href="#/cultura">← Cultura sorda</a>' +
        '<span class="lesson-crumb">Lectura ' + String(index + 1).padStart(2, "0") + " de " + articles.length +
        " · " + readTime(article) + " min</span></div>" +
      "<h1>" + esc(article.titulo) + "</h1>" +
      '<p class="resumen">' + esc(article.resumen) + "</p>" +
      '<div class="body">' + article.parrafos.map(function (p) {
        return "<p>" + esc(p) + "</p>";
      }).join("") + "</div>" +

      (related
        ? '<div class="note-box" style="margin-top:22px"><strong>Para practicar:</strong> la lección «' +
          esc(related.titulo) + "» trabaja estas ideas con señas. " +
          '<a href="#/leccion/' + encodeURIComponent(related.id) + '">Abrir la lección →</a></div>'
        : "") +

      '<div class="fuentes"><h2>Fuentes</h2><ul>' + article.fuentes.map(function (f) {
        return "<li>" + esc(f) + "</li>";
      }).join("") + "</ul></div>" +

      '<div class="article-nav">' +
        (prev ? '<a class="btn soft" href="#/cultura/' + encodeURIComponent(prev.id) + '">← ' + esc(prev.titulo) + "</a>" : "<span></span>") +
        (next ? '<a class="btn primary" href="#/cultura/' + encodeURIComponent(next.id) + '">' + esc(next.titulo) + " →</a>"
              : '<a class="btn primary" href="#/cultura">Volver a cultura</a>') +
      "</div></article></div>";

    $("#main").innerHTML = html;
  }

  function iconRoute() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Z"/><path d="M8 7h8M8 11h8M8 15h5"/></svg>';
  }
  function iconHand() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-.6a6 6 0 0 1-5.4-3.4L6.6 14A1.5 1.5 0 0 1 9 12.2l1 1.3"/></svg>';
  }
  function iconScale() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v18M7 21h10M5 7h14M5 7l-3 6h6L5 7Zm14 0-3 6h6l-3-6Z"/></svg>';
  }

  SEN.route("cultura", renderCulture);
  SEN.route("cultura/:id", renderArticle);
})();
