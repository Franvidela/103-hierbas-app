/*
 * Señario · LSCh paso a paso
 * Diccionario, fichas de seña, alfabeto dactilológico y deletreador.
 */
(function () {
  "use strict";

  var $ = SEN.$, $$ = SEN.$$, esc = SEN.esc, fmt = SEN.fmt;
  var dict = { q: "", letra: "", fav: false, limit: 30 };
  var alphaSelected = "A";

  /* ------------------------------------------------------------ diccionario */

  function renderDictionary() {
    SEN.setTitle("Diccionario de señas");
    var letterChips = '<button type="button" class="chip" data-letra="" aria-pressed="' + (dict.letra === "") + '">Todas</button>' +
      SEN.data.meta.letras.map(function (l) {
        return '<button type="button" class="chip" data-letra="' + esc(l) + '" aria-pressed="' + (dict.letra === l) + '">' + esc(l) + "</button>";
      }).join("");

    var html = '<div class="wrap">' +
      '<div class="page-head"><p class="eyebrow">Diccionario</p><h1>Las señas, una por una</h1>' +
      "<p>" + fmt(SEN.data.signs.length) + " señas del <em>Diccionario Bilingüe Lengua de Señas Chilena–Español</em> (UMCE, 2009), con su definición, su familia y sus fotografías. Busca por palabra, glosa o definición.</p></div>" +
      '<div class="dict-toolbar">' +
        '<div class="search">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></svg>' +
          '<input id="dict-q" type="search" value="' + esc(dict.q) + '" placeholder="Buscar: agua, familia, estudiar…" aria-label="Buscar en el diccionario" autocomplete="off">' +
          '<button type="button" id="dict-clear" aria-label="Borrar búsqueda">×</button>' +
        "</div>" +
        '<button type="button" class="chip" id="dict-fav" aria-pressed="' + dict.fav + '">★ Favoritas</button>' +
      "</div>" +
      '<div class="letter-chips" role="group" aria-label="Filtrar por letra">' + letterChips + "</div>" +
      '<p class="result-count" id="dict-count" role="status"></p>' +
      '<div class="sign-grid" id="dict-grid"></div>' +
      '<div class="load-more" id="dict-more"></div>' +
      '<p class="alphabet-credit">Las definiciones y fotografías pertenecen a sus autoras y a la UMCE. Uso educativo, sin fines comerciales.</p>' +
      "</div>";

    $("#main").innerHTML = html;

    var input = $("#dict-q");
    var timer = null;
    if (input) {
      input.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          dict.q = input.value;
          dict.limit = 30;
          updateResults();
        }, 140);
      });
      input.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          input.value = "";
          dict.q = "";
          updateResults();
        }
      });
    }

    var clear = $("#dict-clear");
    if (clear) clear.addEventListener("click", function () {
      if (input) input.value = "";
      dict.q = "";
      dict.limit = 30;
      updateResults();
      if (input) input.focus();
    });

    var fav = $("#dict-fav");
    if (fav) fav.addEventListener("click", function () {
      dict.fav = !dict.fav;
      dict.limit = 30;
      fav.setAttribute("aria-pressed", String(dict.fav));
      updateResults();
    });

    $$(".letter-chips [data-letra]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        dict.letra = btn.getAttribute("data-letra") || "";
        dict.limit = 30;
        $$(".letter-chips [data-letra]").forEach(function (b) {
          b.setAttribute("aria-pressed", String((b.getAttribute("data-letra") || "") === dict.letra));
        });
        updateResults();
      });
    });

    updateResults();
  }

  function filterSigns() {
    var tokens = SEN.fold(dict.q).split(/\s+/).filter(Boolean);
    return SEN.data.signs.filter(function (s) {
      if (dict.letra && s.letra !== dict.letra) return false;
      if (dict.fav && !SEN.isFavorite(s.id)) return false;
      if (!tokens.length) return true;
      var hay = SEN.fold(s.busqueda || (s.glosa + " " + s.definicion + " " + (s.equivalentes || []).join(" ")));
      return tokens.every(function (t) { return hay.indexOf(t) !== -1; });
    });
  }

  function updateResults() {
    var rows = filterSigns();
    var grid = $("#dict-grid");
    var count = $("#dict-count");
    var more = $("#dict-more");
    if (!grid || !count || !more) return;

    var filters = [];
    if (dict.q) filters.push("«" + dict.q + "»");
    if (dict.letra) filters.push("letra " + dict.letra);
    if (dict.fav) filters.push("favoritas");
    count.textContent = fmt(rows.length) + (rows.length === 1 ? " seña" : " señas") +
      (filters.length ? " · " + filters.join(" · ") : " · todas las letras");

    if (!rows.length) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1">' +
        "<p><strong>No encontramos señas con esos filtros.</strong></p>" +
        "<p>Prueba con otra palabra, revisa la ortografía o quita la letra seleccionada.</p>" +
        '<button type="button" class="btn soft" id="dict-reset">Limpiar filtros</button></div>';
      more.innerHTML = "";
      var reset = $("#dict-reset");
      if (reset) reset.addEventListener("click", function () {
        dict = { q: "", letra: "", fav: false, limit: 30 };
        var input = $("#dict-q");
        if (input) input.value = "";
        var fav = $("#dict-fav");
        if (fav) fav.setAttribute("aria-pressed", "false");
        $$(".letter-chips [data-letra]").forEach(function (b) {
          b.setAttribute("aria-pressed", String((b.getAttribute("data-letra") || "") === ""));
        });
        updateResults();
      });
      return;
    }

    var slice = rows.slice(0, dict.limit);
    grid.innerHTML = slice.map(function (s) {
      return '<a class="sign-card" href="#/diccionario/' + s.id + '" aria-label="' + esc(SEN.displayGlosa(s.glosa) + ", seña de la letra " + s.letra) + '">' +
        '<span class="thumb">' + SEN.signPhoto(s) +
          '<span class="ltr">' + esc(s.letra) + "</span>" +
          (SEN.isFavorite(s.id) ? '<span class="ltr" style="left:auto;right:6px" aria-label="Favorita">★</span>' : "") +
        "</span>" +
        "<h3>" + esc(SEN.displayGlosa(s.glosa)) + "</h3>" +
        "<p>" + esc(s.familia || s.tipo || "") + "</p></a>";
    }).join("");

    if (rows.length > dict.limit) {
      more.innerHTML = '<button type="button" class="btn soft" id="dict-load">Mostrar más (' +
        Math.min(30, rows.length - dict.limit) + " de " + fmt(rows.length - dict.limit) + " restantes)</button>";
      var load = $("#dict-load");
      if (load) load.addEventListener("click", function () {
        dict.limit += 30;
        updateResults();
      });
    } else {
      more.innerHTML = rows.length > 30 ? '<p class="setting-help">Has visto las ' + fmt(rows.length) + " señas de este filtro.</p>" : "";
    }
  }

  /* ------------------------------------------------------------ ficha */

  function renderFicha(params) {
    var id = Number(params.id);
    var sign = SEN.data.byId.get(id);
    if (!sign) {
      SEN.setTitle("Seña no encontrada");
      $("#main").innerHTML = '<div class="wrap narrow"><div class="empty"><p><strong>No encontramos esa seña.</strong></p>' +
        '<p><a class="btn soft" href="#/diccionario">Volver al diccionario</a></p></div></div>';
      return;
    }

    SEN.touchSign(sign.id);
    SEN.setTitle(SEN.displayGlosa(sign.glosa) + " · Diccionario");

    var photos = (sign.fotos || []).map(function (f, i) {
      return '<img src="' + esc(f.src) + '" width="' + esc(f.w || 342) + '" height="' + esc(f.h || 384) +
        '" alt="Fotografía ' + (i + 1) + " de " + (sign.fotos.length) + " de la seña " + esc(SEN.displayGlosa(sign.glosa)) +
        '" loading="' + (i === 0 ? "eager" : "lazy") + '" decoding="async">';
    }).join("");

    var equivalents = (sign.equivalentes || []).filter(Boolean);
    var synonyms = (sign.sinonimos || []).filter(Boolean);
    var antonyms = (sign.antonimos || []).filter(Boolean);

    var metaRows = "";
    function metaRow(label, value) {
      if (!value) return "";
      return "<dt>" + esc(label) + "</dt><dd>" + esc(value) + "</dd>";
    }
    metaRows += metaRow("Tipo", sign.tipo || "");
    metaRows += metaRow("Categoría", sign.categoria_label || sign.categoria || "");
    metaRows += metaRow("Equivalentes", equivalents.join(", "));
    metaRows += metaRow("Sinónimos", synonyms.join(", "));
    metaRows += metaRow("Antónimos", antonyms.join(", "));
    metaRows += metaRow("Fuente", "Tomo " + sign.tomo + " · página " + sign.pagina);

    var lessons = SEN.lessonsUsing(sign.glosa);
    var lessonChips = lessons.length
      ? '<div class="chips">' + lessons.map(function (l) {
          return '<a class="chip" href="#/leccion/' + encodeURIComponent(l.id) + '">' + esc(l.titulo) + "</a>";
        }).join("") + "</div>"
      : '<p class="setting-help">Esta seña no aparece en las lecciones de la ruta. Puedes practicarla desde aquí o buscarla cuando la necesites.</p>';

    var siblings = SEN.data.signs.filter(function (s) { return s.letra === sign.letra; });
    var at = siblings.indexOf(sign);
    var prev = at > 0 ? siblings[at - 1] : null;
    var next = at >= 0 && at < siblings.length - 1 ? siblings[at + 1] : null;

    var html = '<div class="wrap ficha">' +
      '<div class="lesson-top"><a class="back-link" href="#/diccionario">← Diccionario</a>' +
        '<span class="lesson-crumb">Letra ' + esc(sign.letra) + " · página " + esc(sign.pagina) + "</span></div>" +

      '<div class="ficha-grid">' +
        '<div class="ficha-media">' +
          '<div class="shots">' + photos + "</div>" +
          '<p class="setting-help" style="margin-top:10px">' + (sign.fotos.length > 1
            ? sign.fotos.length + " fotografías del diccionario. Desliza para verlas todas."
            : "1 fotografía del diccionario.") + "</p>" +
        "</div>" +
        '<div class="ficha-body">' +
          '<div class="badges">' +
            '<span class="badge accent">' + esc(sign.familia || "Seña") + "</span>" +
            '<span class="badge blue">Letra ' + esc(sign.letra) + "</span>" +
            (SEN.isFavorite(sign.id) ? '<span class="badge amber">★ Guardada</span>' : "") +
          "</div>" +
          "<h1>" + esc(SEN.displayGlosa(sign.glosa)) + "</h1>" +
          '<div class="familia">' + esc(sign.tipo || "") + (sign.categoria ? " · " + esc(sign.categoria) : "") + "</div>" +
          '<p class="def">' + esc(sign.definicion) + "</p>" +
          '<dl class="meta-list">' + metaRows + "</dl>" +
          '<div class="ficha-actions">' +
            '<button type="button" class="btn soft" id="fav-btn" aria-pressed="' + SEN.isFavorite(sign.id) + '">' +
              (SEN.isFavorite(sign.id) ? "★ Guardada" : "☆ Guardar") + "</button>" +
            '<button type="button" class="btn primary" id="practice-sign">Practicar esta seña</button>' +
            '<a class="btn ghost" href="#/diccionario">Buscar otra</a>' +
          "</div>" +
        "</div>" +
      "</div>" +

      '<section class="section"><div class="section-head"><div><h2>Aparece en la ruta</h2>' +
        "<p>Lecciones donde se estudia esta seña.</p></div></div>" + lessonChips + "</section>" +

      '<div class="ficha-nav">' +
        (prev ? '<a class="btn soft" href="#/diccionario/' + prev.id + '">← ' + esc(SEN.displayGlosa(prev.glosa)) + "</a>" : "<span></span>") +
        (next ? '<a class="btn soft" href="#/diccionario/' + next.id + '">' + esc(SEN.displayGlosa(next.glosa)) + " →</a>" : "<span></span>") +
      "</div>" +
      "</div>";

    $("#main").innerHTML = html;

    var favBtn = $("#fav-btn");
    if (favBtn) favBtn.addEventListener("click", function () {
      var added = SEN.toggleFavorite(sign.id);
      favBtn.setAttribute("aria-pressed", String(added));
      favBtn.textContent = added ? "★ Guardada" : "☆ Guardar";
      SEN.toast(added ? "Seña guardada en favoritas." : "Seña quitada de favoritas.");
    });

    var practiceBtn = $("#practice-sign");
    if (practiceBtn) practiceBtn.addEventListener("click", function () { SEN.practiceSign(sign); });
  }

  /* ------------------------------------------------------------ alfabeto */

  function renderAlphabet() {
    SEN.setTitle("Alfabeto dactilológico");
    var cards = SEN.ALFABETO.map(function (letter) {
      return '<button type="button" class="alpha-card' + (letter === alphaSelected ? " selected" : "") +
        '" data-letra="' + esc(letter) + '" aria-pressed="' + (letter === alphaSelected) + '">' +
        '<img src="' + esc(SEN.letterPhoto(letter)) + '" alt="Letra ' + esc(letter) + ' del alfabeto dactilológico" loading="lazy" decoding="async">' +
        "<span>" + esc(letter) + "</span></button>";
    }).join("");

    var html = '<div class="wrap">' +
      '<div class="page-head"><p class="eyebrow">Alfabeto dactilológico</p><h1>Deletrea con las manos</h1>' +
      "<p>El alfabeto manual chileno tiene 27 letras: las 26 del español más la Ñ. Se usa para nombres propios, siglas y palabras que no tienen una seña propia. Los dígrafos <strong>Ch</strong> y <strong>Ll</strong> se deletrean con C + H y L + L.</p></div>" +

      '<div class="alpha-detail" id="alpha-detail">' + alphaDetail(alphaSelected) + "</div>" +
      '<div class="alpha-grid" style="margin-top:18px">' + cards + "</div>" +

      '<section class="spell-card">' +
        "<h2>Deletrea tu nombre</h2>" +
        "<p>Escribe una palabra y mira cómo se forma letra por letra. Los espacios separan palabras.</p>" +
        '<input class="spell-input" id="spell-input" type="text" maxlength="42" placeholder="Ej: Francisco Videla" autocomplete="off" aria-label="Palabra para deletrear">' +
        '<div class="spell-out" id="spell-out" aria-live="polite"><p class="setting-help">Escribe algo para verlo deletreado.</p></div>' +
        '<div class="setting-actions"><button type="button" class="btn soft small" id="spell-clear">Borrar</button>' +
          '<button type="button" class="btn primary small" id="practice-alpha">Practicar el alfabeto</button></div>' +
        '<p class="alphabet-credit">Alfabeto manual: lámina de <a href="https://commons.wikimedia.org/wiki/File:Alfabeto_Manual_Chileno.png" target="_blank" rel="noopener">Nekotaub</a> en Wikimedia Commons, licencia <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>. Recortada para esta app; las imágenes derivadas conservan la misma licencia.</p>' +
      "</section>" +
      "</div>";

    $("#main").innerHTML = html;

    $$(".alpha-card").forEach(function (btn) {
      btn.addEventListener("click", function () {
        alphaSelected = btn.getAttribute("data-letra");
        $$(".alpha-card").forEach(function (b) {
          var on = b.getAttribute("data-letra") === alphaSelected;
          b.classList.toggle("selected", on);
          b.setAttribute("aria-pressed", String(on));
        });
        $("#alpha-detail").innerHTML = alphaDetail(alphaSelected);
      });
    });

    var input = $("#spell-input");
    if (input) {
      input.addEventListener("input", function () { renderSpell(input.value); });
      renderSpell("");
    }

    var clear = $("#spell-clear");
    if (clear) clear.addEventListener("click", function () {
      if (input) { input.value = ""; input.focus(); }
      renderSpell("");
    });

    var practiceAlpha = $("#practice-alpha");
    if (practiceAlpha) practiceAlpha.addEventListener("click", function () { SEN.practiceAlphabet(10); });
  }

  function alphaDetail(letter) {
    return '<div class="alpha-detail-media"><img src="' + esc(SEN.letterPhoto(letter)) +
      '" alt="Configuración manual de la letra ' + esc(letter) + '" loading="eager" decoding="async"></div>' +
      '<div class="alpha-detail-body"><span class="letter-tag">Alfabeto dactilológico</span>' +
      "<h2>Letra " + esc(letter) + "</h2>" +
      "<p>Forma la letra " + esc(letter) + " con la mano a la altura del pecho y la palma hacia quien te lee. " +
      "Al deletrear, mantén la mano quieta y haz pausas breves entre letra y letra.</p>" +
      '<p class="setting-help">Consejo: practica tu nombre completo de memoria, primero despacio y después a velocidad de conversación.</p></div>';
  }

  function normalizeChar(ch) {
    var up = ch.toUpperCase();
    var map = { "Á": "A", "É": "E", "Í": "I", "Ó": "O", "Ú": "U", "Ü": "U", "Ñ": "Ñ" };
    return map[up] || up;
  }

  function renderSpell(text) {
    var out = $("#spell-out");
    if (!out) return;
    var letters = [];
    String(text || "").split("").forEach(function (ch) {
      if (ch === " " || ch === "-" || ch === "/") { letters.push({ gap: true }); return; }
      var c = normalizeChar(ch);
      if (c === "Ñ" || /^[A-Z]$/.test(c)) letters.push({ letter: c });
    });
    if (!letters.length) {
      out.innerHTML = '<p class="setting-help">Escribe algo para verlo deletreado.</p>';
      return;
    }
    out.innerHTML = letters.slice(0, 42).map(function (item) {
      if (item.gap) return '<span class="spell-gap" aria-hidden="true"></span>';
      return '<span class="spell-letter"><img src="' + esc(SEN.letterPhoto(item.letter)) +
        '" alt="Letra ' + esc(item.letter) + '" loading="lazy" decoding="async"><span>' + esc(item.letter) + "</span></span>";
    }).join("");
  }

  SEN.route("diccionario", renderDictionary);
  SEN.route("diccionario/:id", renderFicha);
  SEN.route("alfabeto", renderAlphabet);
})();
