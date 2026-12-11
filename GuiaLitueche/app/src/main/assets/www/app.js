(function () {
  "use strict";

  var G = window.GUIA;
  var mapa = {};
  G.especies.forEach(function (e) { mapa[e.id] = e; });
  var ambienteDe = {};
  G.ambientes.forEach(function (a) {
    a.especies.forEach(function (id) { ambienteDe[id] = a; });
  });

  var LS_KEY = "litueche.observadas.v1";
  var observadas = leerGuardadas();

  function leerGuardadas() {
    try {
      if (window.PuenteNativo && typeof window.PuenteNativo.leer === "function") {
        var nativo = JSON.parse(window.PuenteNativo.leer("observadas") || "[]");
        if (Object.prototype.toString.call(nativo) === "[object Array]") return nativo;
      }
    } catch (err) {}
    try {
      var local = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
      if (Object.prototype.toString.call(local) === "[object Array]") return local;
    } catch (err2) {}
    return [];
  }

  var query = "";
  var filtro = "todas";

  var view = document.getElementById("view");
  var tabs = document.getElementById("tabs");
  var modal = document.getElementById("modal");
  var modalImg = document.getElementById("modal-img");
  var modalTitle = document.getElementById("modal-title");
  var modalLink = document.getElementById("modal-link");

  var ICONO = {
    chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 19 8 12l7-7"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    qr: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/></svg>',
    alerta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".9" fill="currentColor" stroke="none"/></svg>',
    arbol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-4"/><path d="M12 17c-4.4 0-7-2.7-7-6.4C5 6.2 8 3 12 3s7 3.2 7 7.6c0 3.7-2.6 6.4-7 6.4Z"/></svg>'
  };

  /* ---------- utilidades ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function norm(s) {
    return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tipoCorto(e) {
    return String(e.tipo).replace(/\s*\([^)]*\)/g, "").split(";")[0].trim();
  }
  function esVista(id) { return observadas.indexOf(id) !== -1; }
  function guardar() {
    var texto = JSON.stringify(observadas);
    try {
      if (window.PuenteNativo && typeof window.PuenteNativo.guardar === "function") {
        window.PuenteNativo.guardar("observadas", texto);
        return;
      }
    } catch (err) {}
    try { localStorage.setItem(LS_KEY, texto); } catch (err2) {}
  }

  var heroArte =
    '<svg class="hero-arte" viewBox="0 0 200 200" aria-hidden="true">' +
    '<path d="M100 186V72"/>' +
    '<path d="M100 132c-18 0-32-8-40-24 16-3 31 5 40 24Z"/>' +
    '<path d="M100 132c18 0 32-8 40-24-16-3-31 5-40 24Z"/>' +
    '<path d="M100 104c-15 0-27-7-34-20 13-2 26 4 34 20Z"/>' +
    '<path d="M100 104c15 0 27-7 34-20-13-2-26 4-34 20Z"/>' +
    '<path d="M100 80c-10 0-18-5-23-14 9-1 18 3 23 14Z"/>' +
    '<circle cx="100" cy="40" r="9"/>' +
    '<path d="M146 44c0 10-8 18-18 18"/>' +
    '<path d="M52 66c4-8 12-12 20-10"/>' +
    "</svg>";

  /* ---------- portada + lista ---------- */
  function vistaEspecies() {
    var hechas = observadas.length;
    return (
      '<header class="hero">' +
        heroArte +
        '<div class="hero-top">' +
          '<span class="kicker">Guía de campo · Chile Central</span>' +
          '<span class="pill-offline"><span class="dot"></span>Offline</span>' +
        "</div>" +
        "<h1>Árboles nativos<br>del secano costero</h1>" +
        '<p class="hero-lugar">Litueche · O’Higgins</p>' +
        '<p class="hero-sub">15 especies para reconocer en el espinal, el bosque esclerófilo y las quebradas de la comuna.</p>' +
        '<div class="hero-meta">' +
          "<div><b>15</b><span>Especies</span></div>" +
          "<div><b>04</b><span>Ambientes</span></div>" +
          "<div><b>07</b><span>Fuentes</span></div>" +
        "</div>" +
      "</header>" +

      '<div class="stickybar">' +
        '<div class="search">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>' +
          '<input id="q" type="search" inputmode="search" autocomplete="off" placeholder="Buscar especie, hábitat o clave…" value="' + esc(query) + '" aria-label="Buscar especie">' +
        "</div>" +
        '<div class="chips" role="group" aria-label="Filtrar por ambiente">' +
          chip("todas", "Todas") +
          chip("espinal", "Espinal") +
          chip("esclerofilo", "Esclerófilo") +
          chip("quebradas", "Quebradas") +
          chip("especial", "Interés especial") +
        "</div>" +
      "</div>" +

      '<div class="progreso">' +
        "<span id=\"progTxt\">" + hechas + " de 15 observadas en terreno</span>" +
        '<div class="barra"><i id="progBar" style="width:' + Math.round((hechas / 15) * 100) + '%"></i></div>' +
      "</div>" +

      '<div class="lista-head"><h2>Especies prioritarias</h2><span id="listaCount"></span></div>' +
      '<div class="lista" id="lista"></div>' +
      '<div class="seccion" style="padding-top:6px">' +
        '<div class="aviso neutro">' +
          ICONO.info +
          "<div><h3>Consulta sin señal</h3><p>Las fichas y láminas están dentro de la app. Los enlaces a fichas botánicas y los códigos QR abren fuentes externas y requieren conexión.</p></div>" +
        "</div>" +
      "</div>"
    );
  }

  function chip(id, label) {
    return '<button class="chip" data-filtro="' + id + '" aria-pressed="' + (filtro === id) + '">' + label + "</button>";
  }

  function card(e) {
    var a = ambienteDe[e.id];
    return (
      '<a class="card" href="#/especie/' + e.id + '">' +
        '<div class="card-photo">' +
          '<img src="img/' + e.id + '.jpg" alt="Lámina de ' + esc(e.nombre) + '" loading="lazy" decoding="async">' +
          '<span class="card-num">' + pad(e.n) + "</span>" +
        "</div>" +
        '<div class="card-body">' +
          "<h3>" + esc(e.nombre) +
            (esVista(e.id) ? '<span class="visto" title="Observada en terreno">' + ICONO.check + "</span>" : "") +
          "</h3>" +
          '<p class="sci">' + esc(e.cientifico) + "</p>" +
          '<div class="card-tags"><span class="tag">' + esc(tipoCorto(e)) + '</span>' +
            (a ? '<span class="tag claro">' + esc(a.corto || a.titulo) + "</span>" : "") +
          "</div>" +
        "</div>" +
        '<span class="card-chevron">' + ICONO.chevron.replace("<svg", '<svg stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round"') + "</span>" +
      "</a>"
    );
  }

  function filtradas() {
    var q = norm(query.trim());
    return G.especies.filter(function (e) {
      if (filtro !== "todas") {
        var a = ambienteDe[e.id];
        if (!a || a.id !== filtro) return false;
      }
      if (!q) return true;
      return norm([e.nombre, e.cientifico, e.habitat, e.clave, e.tipo, e.zona].join(" ")).indexOf(q) !== -1;
    });
  }

  function actualizarLista() {
    var cont = document.getElementById("lista");
    if (!cont) return;
    var res = filtradas();
    var cnt = document.getElementById("listaCount");
    if (cnt) cnt.textContent = res.length + (res.length === 1 ? " especie" : " especies");
    if (!res.length) {
      cont.innerHTML =
        '<div class="vacio"><b>Sin coincidencias</b>Prueba con otro nombre o cambia el filtro de ambiente.</div>';
      return;
    }
    cont.innerHTML = res.map(card).join("");
  }

  /* ---------- detalle ---------- */
  function vistaDetalle(e) {
    var a = ambienteDe[e.id];
    var on = esVista(e.id);
    return (
      '<div class="fotohero">' +
        '<a class="backfab" href="#/especies" aria-label="Volver a especies">' + ICONO.back + "</a>" +
        '<img src="img/' + e.id + '.jpg" alt="Lámina botánica de ' + esc(e.nombre) + '">' +
        '<span class="foto-label">Lámina de la guía</span>' +
        '<span class="foto-credito">' + esc(e.credito) + "</span>" +
      "</div>" +

      '<div class="detalle">' +
        '<p class="eyebrow">Especie ' + pad(e.n) + "</p>" +
        "<h1>" + esc(e.nombre) + "</h1>" +
        '<p class="sci-lg">' + esc(e.cientifico) + "</p>" +
        '<div class="detalle-tags">' +
          '<span class="tag">' + esc(e.tipo) + "</span>" +
          '<span class="tag claro">' + esc(e.zona) + "</span>" +
          (a ? '<span class="tag claro">' + esc(a.titulo) + "</span>" : "") +
        "</div>" +

        '<div class="bloque">' +
          '<p class="bloque-label">Hábitat</p>' +
          "<p>" + esc(e.habitat) + "</p>" +
        "</div>" +

        '<div class="bloque">' +
          '<p class="bloque-label">Clave de identificación</p>' +
          '<div class="clave">' + esc(e.clave) + "</div>" +
        "</div>" +

        '<div class="qrbox">' +
          '<button class="qr-tap" data-action="qr" data-id="' + e.id + '" aria-label="Ampliar código QR de la foto">' +
            '<img src="img/' + e.id + '-qr.png" alt="Código QR de la foto de ' + esc(e.nombre) + '">' +
          "</button>" +
          '<div class="qr-copy">' +
            '<p class="qr-t">Escanea o pulsa el QR</p>' +
            '<p class="qr-s">Árbol completo · fuente web</p>' +
            '<span class="qr-hint">' + ICONO.qr + "Ampliar</span>" +
          "</div>" +
        "</div>" +

        '<div class="acciones">' +
          '<a class="btn" href="' + esc(e.ficha) + '" rel="noopener">' + ICONO.link + "Ficha botánica</a>" +
          '<a class="btn sec" href="' + esc(e.foto) + '" rel="noopener">' + ICONO.link + "Foto original</a>" +
        "</div>" +

        '<button class="obs' + (on ? " on" : "") + '" data-action="toggle-obs" data-id="' + e.id + '" aria-pressed="' + on + '">' +
          (on ? ICONO.check : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke-dasharray="3 3"/><path d="M12 8.5v7M8.5 12h7"/></svg>') +
          (on ? "Observada en terreno" : "Marcar como observada") +
        "</button>" +

        '<p class="pie-credito">Imagen de referencia: <b>' + esc(e.credito) + "</b>. Las láminas son ilustraciones digitales orientativas, no fotografías ni láminas taxonómicas certificadas. Contrasta siempre con las fuentes enlazadas.</p>" +
      "</div>"
    );
  }

  /* ---------- ambientes ---------- */
  function vistaAmbientes() {
    return (
      '<header class="pagehead">' +
        '<span class="kicker">Lectura del territorio</span>' +
        "<h1>Dónde reconocer estas especies</h1>" +
        "<p>Los ambientes del secano no son homogéneos. Identificar el microhábitat ayuda a interpretar qué árboles y arbolitos podrían aparecer.</p>" +
        '<div class="rule"></div>' +
      "</header>" +
      '<div class="ambientes">' +
        G.ambientes.map(function (a) {
          return (
            '<section class="ambiente" style="--acento:' + a.color + '">' +
              '<span class="ambiente-num">' + a.num + "</span>" +
              "<h2>" + esc(a.titulo) + "</h2>" +
              "<p>" + esc(a.desc) + "</p>" +
              '<div class="sp-list">' +
                a.especies.map(function (id) {
                  var e = mapa[id];
                  if (!e) return "";
                  return (
                    '<a class="sp-row" href="#/especie/' + id + '">' +
                      '<img src="img/' + id + '.jpg" alt="" loading="lazy">' +
                      '<span class="sp-n">' + esc(e.nombre) + "</span>" +
                      '<span class="sp-c">' + esc(e.cientifico) + "</span>" +
                      ICONO.chevron.replace("<svg", '<svg stroke="currentColor" fill="none" stroke-linecap="round"') +
                    "</a>"
                  );
                }).join("") +
              "</div>" +
            "</section>"
          );
        }).join("") +
      "</div>" +
      '<div class="seccion">' +
        '<div class="aviso">' +
          ICONO.alerta +
          "<div><h3>Seguridad en terreno</h3><p>No manipular litre; evitar cortar ramas, retirar frutos o entrar a predios sin autorización. Una foto de hojas, corteza y fruto ayuda más que una sola imagen general.</p></div>" +
        "</div>" +
        '<div class="aviso neutro">' +
          ICONO.info +
          "<div><h3>Sobre los hábitos</h3><p>Corcolén es un arbusto, mientras maqui y huingán suelen ser arbolitos o arbustos. Se incluyen para describir la vegetación leñosa representativa del paisaje.</p></div>" +
        "</div>" +
      "</div>"
    );
  }

  /* ---------- fuentes ---------- */
  function vistaFuentes() {
    return (
      '<header class="pagehead">' +
        '<span class="kicker">Trazabilidad técnica</span>' +
        "<h1>Fuentes y criterios</h1>" +
        "<p>Referencias técnicas verificables, presentadas de manera simple, con enlaces directos para ampliar la consulta.</p>" +
        '<div class="rule"></div>' +
      "</header>" +
      '<div class="fuentes" style="margin-top:8px">' +
        G.fuentes.map(function (f) {
          return (
            '<a class="fuente" href="' + esc(f.url) + '" rel="noopener">' +
              '<div class="fuente-org">' + esc(f.org) + "</div>" +
              '<div class="fuente-body">' +
                "<h3>" + esc(f.nombre) + "</h3>" +
                '<div class="org-n">' + esc(f.titulo) + "</div>" +
                "<p>" + esc(f.desc) + "</p>" +
                '<span class="fuente-link">Consultar fuente' + ICONO.link + "</span>" +
              "</div>" +
            "</a>"
          );
        }).join("") +
      "</div>" +
      '<div class="seccion">' +
        '<div class="aviso neutro">' +
          ICONO.info +
          "<div><h3>Cómo se eligieron las especies</h3><p>Especies arbóreas, arbolitos y una especie arbustiva de importancia ecológica, con respaldo en documentación ambiental del secano de Litueche o en registros técnicos de su entorno regional. La guía distingue características diagnósticas de evidencia de abundancia, que no se estimó.</p></div>" +
        "</div>" +
      "</div>"
    );
  }

  /* ---------- guía ---------- */
  function vistaGuia() {
    var hechas = observadas.length;
    return (
      '<header class="pagehead">' +
        '<span class="kicker">Guía de campo</span>' +
        "<h1>Árboles nativos del secano costero de Litueche</h1>" +
        "<p>15 especies de árboles, arbolitos y vegetación leñosa del bosque esclerófilo, el espinal y las quebradas de la comuna.</p>" +
        '<div class="rule"></div>' +
      "</header>" +

      '<div class="guia" style="margin-top:10px">' +
        '<div class="panel">' +
          '<p class="mini-label">Edición</p>' +
          "<h2>Divulgación técnica · noviembre 2026</h2>" +
          '<div class="meta-grid">' +
            "<div><span>Especies</span><b>15 fichas</b></div>" +
            "<div><span>Ambientes</span><b>4 lecturas</b></div>" +
            "<div><span>Marcadas</span><b>" + hechas + " de 15</b></div>" +
            "<div><span>Modo</span><b>Sin conexión</b></div>" +
          "</div>" +
        "</div>" +

        '<div class="panel">' +
          '<p class="mini-label">Alcance</p>' +
          "<h2>Una selección, no un inventario</h2>" +
          "<p>Selección de especies representativas del entorno de Litueche y del secano costero de O’Higgins; no constituye un inventario comunal exhaustivo ni un ranking de abundancia.</p>" +
          "<p>Las láminas son ilustraciones digitales orientativas. Para identificación definitiva, contrastar con fotografías y fichas botánicas enlazadas.</p>" +
        "</div>" +

        '<div class="panel">' +
          '<p class="mini-label">Uso en terreno</p>' +
          "<h2>Tres formas de recorrer la guía</h2>" +
          "<ul>" +
            "<li><b>Por ambiente.</b> Revisa qué especies son propias del espinal, del bosque esclerófilo o de las quebradas.</li>" +
            "<li><b>Por ficha.</b> Abre la clave de identificación y amplía el QR para contrastar con la foto en la web.</li>" +
            "<li><b>Por registro.</b> Marca las especies que observes: el avance queda guardado en el teléfono, incluso sin señal.</li>" +
          "</ul>" +
        "</div>" +

        '<div class="panel">' +
          '<p class="mini-label">Seguridad</p>' +
          "<h2>Antes de acercarte</h2>" +
          "<p>No manipular litre; evitar cortar ramas, retirar frutos o entrar a predios sin autorización.</p>" +
          "<p>Una foto de hojas, corteza y fruto ayuda más que una sola imagen general.</p>" +
        "</div>" +

        '<div class="panel">' +
          '<p class="mini-label">Hábitos</p>' +
          "<h2>Árboles, arbolitos y arbustos</h2>" +
          "<p>Corcolén es un arbusto, mientras maqui y huingán suelen ser arbolitos o arbustos. Se incluyen para describir la vegetación leñosa representativa del paisaje.</p>" +
        "</div>" +

        '<div class="panel">' +
          '<p class="mini-label">Trazabilidad</p>' +
          "<h2>Siete fuentes verificables</h2>" +
          "<p>MMA, SIMBIO, SEA, UdeC, CONAF e INFOR respaldan las especies y los ambientes descritos. Puedes abrirlas desde la pestaña Fuentes.</p>" +
          '<ul><li><b>Criterio de inclusión.</b> Especies con respaldo en documentación ambiental del secano de Litueche o en registros técnicos de su entorno regional.</li></ul>' +
        "</div>" +

        '<div class="firma">' +
          "<b>Guía de campo / Chile Central</b>" +
          "Árboles nativos del secano costero de Litueche<br>" +
          "Esta aplicación reproduce el contenido de la guía y funciona sin conexión.<br>" +
          "Los enlaces externos y los códigos QR requieren internet." +
        "</div>" +
      "</div>"
    );
  }

  /* ---------- router ---------- */
  function ruta() {
    var raw = location.hash.replace(/^#\/?/, "");
    var partes = raw.split("/");
    return { seg: partes[0] || "especies", param: partes[1] || "" };
  }

  function render(opciones) {
    opciones = opciones || {};
    var r = ruta();
    var html;

    if (r.seg === "especie" && mapa[r.param]) html = vistaDetalle(mapa[r.param]);
    else if (r.seg === "ambientes") html = vistaAmbientes();
    else if (r.seg === "fuentes") html = vistaFuentes();
    else if (r.seg === "guia") html = vistaGuia();
    else html = vistaEspecies();

    view.innerHTML = html;

    var esDetalle = r.seg === "especie" && !!mapa[r.param];
    document.body.classList.toggle("es-detalle", esDetalle);
    tabs.classList.toggle("oculto", esDetalle);

    var clave = esDetalle ? "especies" : r.seg;
    Array.prototype.forEach.call(tabs.querySelectorAll(".tab"), function (t) {
      if (t.getAttribute("data-tab") === clave) t.setAttribute("aria-current", "page");
      else t.removeAttribute("aria-current");
    });

    if (!opciones.keepScroll) {
      view.classList.remove("anim");
      void view.offsetWidth;
      view.classList.add("anim");
      window.scrollTo(0, 0);
    }

    if (r.seg === "especies" || r.seg === "" || !r.seg) actualizarLista();
    if (esDetalle) document.title = mapa[r.param].nombre + " · Árboles de Litueche";
    else document.title = "Árboles de Litueche";
  }

  /* ---------- QR ---------- */
  function abrirQr(id) {
    var e = mapa[id];
    if (!e) return;
    modalImg.src = "img/" + id + "-qr.png";
    modalImg.alt = "Código QR de la foto de " + e.nombre;
    modalTitle.textContent = e.nombre;
    modalLink.href = e.foto;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    modal.querySelector(".modal-close").focus();
  }
  function cerrarQr() {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
  }

  /* ---------- eventos ---------- */
  document.addEventListener("click", function (ev) {
    var chipEl = ev.target.closest(".chip");
    if (chipEl) {
      filtro = chipEl.getAttribute("data-filtro") || "todas";
      Array.prototype.forEach.call(document.querySelectorAll(".chip"), function (c) {
        c.setAttribute("aria-pressed", String(c === chipEl));
      });
      actualizarLista();
      return;
    }

    var accionEl = ev.target.closest("[data-action]");
    if (accionEl) {
      var accion = accionEl.getAttribute("data-action");
      if (accion === "qr") { abrirQr(accionEl.getAttribute("data-id")); return; }
      if (accion === "close-modal") { cerrarQr(); return; }
      if (accion === "toggle-obs") {
        var id = accionEl.getAttribute("data-id");
        var i = observadas.indexOf(id);
        if (i === -1) observadas.push(id); else observadas.splice(i, 1);
        guardar();
        render({ keepScroll: true });
        return;
      }
      if (accion === "limpiar") {
        query = "";
        var input = document.getElementById("q");
        if (input) input.value = "";
        actualizarLista();
        return;
      }
    }
  });

  view.addEventListener("input", function (ev) {
    if (ev.target && ev.target.id === "q") {
      query = ev.target.value;
      actualizarLista();
    }
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && !modal.hidden) cerrarQr();
  });

  window.addEventListener("hashchange", function () { render(); });
  window.addEventListener("storage", function (ev) {
    if (ev.key !== LS_KEY) return;
    try {
      observadas = JSON.parse(ev.newValue || "[]") || [];
      if (ruta().seg === "especie") render({ keepScroll: true });
      else actualizarLista();
    } catch (err) {}
  });

  render();
})();
