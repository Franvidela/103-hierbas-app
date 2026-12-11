/* ============================================================================
   app.js — Interfaz de Carta Astral
   ========================================================================== */
(function () {
  "use strict";

  var Astro = window.Astro;
  var T = window.Textos;
  var CIUDADES = window.CIUDADES || [];
  var ZONAS = window.ZONAS || [];
  Astro.setChironTable(window.QUIRON_TABLA);

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var $form = $("#formulario");
  var $resultado = $("#resultado");
  var $error = $("#error");
  var $lugar = $("#lugar");
  var $lat = $("#lat");
  var $lon = $("#lon");
  var $tz = $("#tz");
  var $hora = $("#hora");
  var $sinHora = $("#sinHora");
  var $ayudaTz = $("#ayuda-tz");
  var CLAVE = "carta-astral:ultima";

  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
    "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  var NOMBRE_NATAL = {
    sol: "Sol", luna: "Luna", asc: "Ascendente", mc: "Medio Cielo",
    venus: "Venus", marte: "Marte", saturno: "Saturno", jupiter: "Júpiter",
    mercurio: "Mercurio", pluton: "Plutón", nodo: "Nodo Norte", quiron: "Quirón"
  };

  var ARTICULO = {
    sol: "el Sol", luna: "la Luna", mercurio: "Mercurio", venus: "Venus",
    marte: "Marte", jupiter: "Júpiter", saturno: "Saturno", urano: "Urano",
    neptuno: "Neptuno", pluton: "Plutón", nodo: "el Nodo Norte"
  };

  /* ---------------------------------------------------------------- *
   * Utilidades
   * ---------------------------------------------------------------- */

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function capitalizar(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function fechaLarga(y, mo, d) {
    return d + " de " + MESES[mo - 1] + " de " + y;
  }

  function fechaCorta(d) {
    var dia = d.getDate();
    var mes = MESES[d.getMonth()].slice(0, 3);
    return dia + " " + mes + " " + d.getFullYear();
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // Desfase (minutos) de una zona IANA en un instante UTC dado.
  function desfase(tz, utcMs) {
    try {
      var partes = new Intl.DateTimeFormat("en-US", {
        timeZone: tz, hour12: false, year: "numeric", month: "2-digit",
        day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit"
      }).formatToParts(new Date(utcMs));
      var v = {};
      partes.forEach(function (p) { v[p.type] = p.value; });
      var comoUTC = Date.UTC(+v.year, +v.month - 1, +v.day, +v.hour % 24, +v.minute, +v.second);
      return Math.round((comoUTC - utcMs) / 60000);
    } catch (e) {
      return 0;
    }
  }

  function etiquetaDesfase(min) {
    var signo = min < 0 ? "−" : "+";
    var a = Math.abs(min);
    return "UTC" + signo + pad(Math.floor(a / 60)) + ":" + pad(a % 60);
  }

  /* ---------------------------------------------------------------- *
   * Arranque
   * ---------------------------------------------------------------- */

  function iniciar() {
    // Al imprimir, la lectura va completa aunque los bloques estén plegados.
    window.addEventListener("beforeprint", abrirLectura);
    window.addEventListener("afterprint", cerrarLectura);

    // Datalist de ciudades
    var dl = $("#lista-ciudades");
    dl.innerHTML = CIUDADES.map(function (c) {
      return '<option value="' + esc(c.nombre + ", " + c.pais) + '"></option>';
    }).join("");

    // Selector de zonas
    $tz.innerHTML = ZONAS.map(function (z) {
      return '<option value="' + z.id + '">' + esc(z.etiqueta) + "</option>";
    }).join("");

    var guardado = null;
    try { guardado = JSON.parse(localStorage.getItem(CLAVE) || "null"); } catch (e) { }
    if (guardado) restaurar(guardado);

    $lugar.addEventListener("input", function () { ubicar($lugar.value); });
    $lugar.addEventListener("change", function () { ubicar($lugar.value); });

    $sinHora.addEventListener("change", function () {
      $hora.disabled = $sinHora.checked;
      if ($sinHora.checked) $hora.value = "12:00";
    });

    $tz.addEventListener("change", actualizarAyudaTz);

    $form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var datos = leerFormulario();
      if (!datos) return;
      mostrar(datos, true);
    });

    actualizarAyudaTz();

    // Enlace compartible
    var m = /^#c=(.+)$/.exec(location.hash);
    if (m) {
      try {
        var d = JSON.parse(decodeURIComponent(m[1]));
        restaurar(d);
        var datos = leerFormulario(true);
        if (datos) mostrar(datos, false, false);
        return;
      } catch (e) { }
    }

    if (guardado && guardado.fecha) {
      var d2 = leerFormulario(true);
      if (d2) mostrar(d2, false, false);
    }
  }

  function restaurar(d) {
    if (d.nombre) $("#nombre").value = d.nombre;
    if (d.fecha) $("#fecha").value = d.fecha;
    if (d.hora) $hora.value = d.hora;
    if (d.sinHora) { $sinHora.checked = true; $hora.disabled = true; $hora.value = "12:00"; }
    if (d.lugar) $lugar.value = d.lugar;
    if (typeof d.lat === "number") $lat.value = d.lat;
    if (typeof d.lon === "number") $lon.value = d.lon;
    if (d.tz) $tz.value = d.tz;
    if (d.sistema) $("#sistema").value = d.sistema;
    actualizarAyudaTz();
  }

  // Rellena coordenadas y zona al elegir una ciudad de la lista.
  function ubicar(valor) {
    var v = valor.trim().toLowerCase();
    if (!v) return;
    var encontrada = null;
    for (var i = 0; i < CIUDADES.length; i++) {
      var c = CIUDADES[i];
      if ((c.nombre + ", " + c.pais).toLowerCase() === v) { encontrada = c; break; }
      if (c.nombre.toLowerCase() === v && !encontrada) encontrada = c;
    }
    if (!encontrada) return;
    $lat.value = encontrada.lat;
    $lon.value = encontrada.lon;
    if (ZONAS.some(function (z) { return z.id === encontrada.tz; })) $tz.value = encontrada.tz;
    $("#ayuda-lugar").textContent = encontrada.nombre + ", " + encontrada.pais +
      " · " + Math.abs(encontrada.lat).toFixed(2) + "° " + (encontrada.lat < 0 ? "S" : "N") +
      ", " + Math.abs(encontrada.lon).toFixed(2) + "° " + (encontrada.lon < 0 ? "O" : "E");
    actualizarAyudaTz();
  }

  function actualizarAyudaTz() {
    var hoy = Date.now();
    var min = desfase($tz.value || "UTC", hoy);
    $ayudaTz.textContent = "Ahora mismo: " + ($tz.value || "UTC") + " (" + etiquetaDesfase(min) + "). " +
      "Se aplica el horario de verano histórico de cada fecha.";
  }

  function leerFormulario(silencioso) {
    var fecha = $("#fecha").value;
    var hora = $hora.value || "12:00";
    var lat = parseFloat($lat.value);
    var lon = parseFloat($lon.value);
    var sinHora = $sinHora.checked;

    function fallar(msg) {
      if (!silencioso) {
        $error.textContent = msg;
        $error.hidden = false;
        if ($error.scrollIntoView) $error.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return null;
    }

    $error.hidden = true;

    if (!fecha) return fallar("Escribe tu fecha de nacimiento.");
    if (!isFinite(lat) || !isFinite(lon)) {
      return fallar("Elige una ciudad de la lista o escribe la latitud y la longitud.");
    }
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      return fallar("La latitud debe ir entre −90 y 90, y la longitud entre −180 y 180.");
    }

    var partes = fecha.split("-");
    return {
      nombre: $("#nombre").value.trim(),
      fecha: fecha,
      hora: sinHora ? "12:00" : hora,
      sinHora: sinHora,
      lugar: $lugar.value.trim(),
      lat: lat,
      lon: lon,
      tz: $tz.value,
      sistema: $("#sistema").value,
      y: +partes[0], mo: +partes[1], d: +partes[2],
      hh: +hora.split(":")[0], mm: +hora.split(":")[1]
    };
  }

  /* ---------------------------------------------------------------- *
   * Cálculo
   * ---------------------------------------------------------------- */

  function calcular(datos) {
    var localMs = Date.UTC(datos.y, datos.mo - 1, datos.d, datos.hh, datos.mm);
    var off = desfase(datos.tz, localMs);
    var utcMs = localMs - off * 60000;
    off = desfase(datos.tz, utcMs);            // ajuste en cambios de horario
    utcMs = localMs - off * 60000;
    var u = new Date(utcMs);

    var carta = Astro.carta({
      y: u.getUTCFullYear(), mo: u.getUTCMonth() + 1, d: u.getUTCDate(),
      h: u.getUTCHours(), mi: u.getUTCMinutes(),
      lat: datos.lat, lon: datos.lon, sistema: datos.sistema
    });
    carta.nombre = datos.nombre;
    carta.fechaCorta = datos.d + "·" + datos.mo + "·" + datos.y;
    carta.datos = datos;
    carta.utc = u;
    carta.desfase = off;
    return carta;
  }

  /* ---------------------------------------------------------------- *
   * Frase del día y tránsitos
   * ---------------------------------------------------------------- */

  function cieloDeHoy() {
    var ahora = new Date();
    var jd = Astro.jdFromUTC(ahora.getUTCFullYear(), ahora.getUTCMonth() + 1,
      ahora.getUTCDate(), ahora.getUTCHours() + ahora.getUTCMinutes() / 60);
    var pos = Astro.posiciones(jd);
    return {
      jd: jd,
      pos: pos,
      fase: Astro.faseLunar(jd),
      signoLuna: Astro.signoDe(pos.luna.lon),
      signoSol: Astro.signoDe(pos.sol.lon)
    };
  }

  var TRANSITOS = ["sol", "luna", "mercurio", "venus", "marte"];

  function transitoPrincipal(carta, hoy) {
    var natal = {
      sol: carta.posiciones.filter(function (p) { return p.id === "sol"; })[0],
      luna: carta.posiciones.filter(function (p) { return p.id === "luna"; })[0],
      asc: carta.ascendente,
      mc: carta.medioCielo
    };
    var mejor = null;
    TRANSITOS.forEach(function (tid) {
      var t = hoy.pos[tid];
      if (!t) return;
      ["sol", "luna", "asc", "mc"].forEach(function (nid) {
        var n = natal[nid];
        if (!n) return;
        var diff = Math.abs(((t.lon - n.lon + 540) % 360) - 180);
        Astro.ASPECTOS.forEach(function (a) {
          if (!a.mayor) return;
          var desvio = Math.abs(diff - a.angulo);
          if (desvio <= 2.5 && (!mejor || desvio < mejor.orb)) {
            mejor = { transito: tid, natal: nid, aspecto: a, orb: desvio };
          }
        });
      });
    });
    return mejor;
  }

  function fraseDelDia(carta, hoy) {
    var iso = new Date().toISOString().slice(0, 10);
    var semilla = hash(iso + "|" + (carta.nombre || "") + "|" + carta.ascendente.signo.id);
    var idx = Astro.SIGNOS.indexOf(hoy.signoLuna);
    var frase = T.frases[idx][semilla % 4];
    var tr = transitoPrincipal(carta, hoy);
    var linea = "";
    if (tr) {
      var plantilla = T.transitos[tr.aspecto.id] || "";
      linea = plantilla
        .replace("{t}", capitalizar(ARTICULO[tr.transito] || tr.transito))
        .replace("{n}", NOMBRE_NATAL[tr.natal] || tr.natal);
    }
    return {
      frase: frase, luna: hoy.signoLuna, fase: hoy.fase,
      linea: linea, transito: tr, iso: iso
    };
  }

  /* ---------------------------------------------------------------- *
   * Vistas
   * ---------------------------------------------------------------- */

  function mostrar(datos, guardar, desplazar) {
    var carta;
    try {
      carta = calcular(datos);
    } catch (e) {
      $error.textContent = "No pudimos calcular la carta: " + e.message;
      $error.hidden = false;
      return;
    }

    var hoy = cieloDeHoy();
    var fd = fraseDelDia(carta, hoy);

    $resultado.innerHTML = vistaCarta(carta, fd, hoy);
    $resultado.hidden = false;

    if (guardar) {
      try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { }
      try {
        history.replaceState(null, "", "#c=" + encodeURIComponent(JSON.stringify({
          nombre: datos.nombre, fecha: datos.fecha, hora: datos.hora,
          sinHora: datos.sinHora, lugar: datos.lugar, lat: datos.lat,
          lon: datos.lon, tz: datos.tz, sistema: datos.sistema
        })));
      } catch (e) { }
    }

    enlazarAcciones(carta, fd);
    solicitarAnimacion();

    if (desplazar !== false) {
      var y = $resultado.getBoundingClientRect().top + window.scrollY - 20;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }

  function vistaCarta(carta, fd, hoy) {
    var d = carta.datos;
    var u = carta.utc;
    var exacta = !d.sinHora;
    var html = [];

    // ---------- cabecera ----------
    html.push('<div class="carta-cabeza">');
    html.push('<div class="carta-titulo">');
    html.push('<p class="kicker">Carta natal</p>');
    html.push('<h2>' + (d.nombre ? esc(d.nombre) : "Tu cielo") + "</h2>");
    html.push('<p class="carta-datos">' + fechaLarga(d.y, d.mo, d.d) + " · " +
      (exacta ? d.hora : "hora desconocida (12:00)") + " · " + esc(d.lugar || "lugar indicado") + "</p>");
    html.push('<p class="carta-mini">' + u.getUTCDate() + "/" + pad(u.getUTCMonth() + 1) + "/" +
      u.getUTCFullYear() + " " + pad(u.getUTCHours()) + ":" + pad(u.getUTCMinutes()) + " UTC · " +
      Math.abs(d.lat).toFixed(2) + "° " + (d.lat < 0 ? "S" : "N") + ", " +
      Math.abs(d.lon).toFixed(2) + "° " + (d.lon < 0 ? "O" : "E") + " · " +
      etiquetaDesfase(carta.desfase) + " · " +
      (carta.sistema === "placidus" ? "Placidus" : carta.sistema === "iguales" ? "Casas iguales" : "Signos completos") +
      "</p>");
    if (!exacta) {
      html.push('<p class="aviso-hora">Sin hora exacta, el Ascendente y las casas son orientativos. ' +
        "El Sol, la Luna y los planetas sí son fiables.</p>");
    }
    if (carta.fallback) {
      html.push('<p class="aviso-hora">En esta latitud Placidus no existe; se usaron casas iguales.</p>');
    }
    html.push("</div>");
    html.push('<div class="acciones">' +
      '<button type="button" class="boton-fantasma" id="btn-imprimir">Imprimir</button>' +
      '<button type="button" class="boton-fantasma" id="btn-copiar">Copiar resumen</button>' +
      '<button type="button" class="boton-fantasma" id="btn-nueva">Otra carta</button>' +
      "</div>");
    html.push("</div>");

    // ---------- frase del día ----------
    html.push('<section class="frase" aria-label="Frase para hoy">');
    html.push('<p class="frase-kicker">Frase para hoy · ' + fechaCorta(new Date()) + "</p>");
    html.push('<blockquote>“' + esc(fd.frase) + '”</blockquote>');
    html.push('<p class="frase-cielo">Luna hoy en ' + fd.luna.nombre + ' <span class="glifo">' + fd.luna.glifo + "</span>" +
      " · " + fd.fase.nombre +
      " · " + Math.round(fd.fase.iluminacion * 100) + "% iluminada</p>");
    if (fd.linea) html.push('<p class="frase-transito">' + esc(fd.linea) + "</p>");
    html.push('<p class="frase-nota">La frase cambia cada día y se calcula con el cielo de hoy y tu carta.</p>');
    html.push("</section>");

    // ---------- los tres esenciales ----------
    html.push('<section class="triada" aria-label="Sol, Luna y Ascendente">');
    html.push(tarjetaEsencial("Sol", "☉", carta.posiciones[0], "Tu centro y tu vitalidad"));
    html.push(tarjetaEsencial("Luna", "☽", carta.posiciones[1], "Tu mundo emocional"));
    html.push(tarjetaEsencial("Ascendente", "ASC", carta.ascendente, "Tu puerta al mundo"));
    html.push("</section>");

    // ---------- rueda ----------
    html.push('<section class="bloque-rueda">');
    html.push('<div class="rueda-caja">' + window.Rueda.dibujar(carta) + "</div>");
    html.push('<div class="rueda-pie">' +
      "<p><strong>La rueda se lee en sentido antihorario.</strong> El Ascendente va a la izquierda y el Medio Cielo arriba. " +
      "Cada sector es un signo; las líneas interiores son las casas.</p>" +
      '<ul class="leyenda">' +
      '<li><span class="linea-aspecto" style="background:#5f9e7a"></span>Trígono · Sextil</li>' +
      '<li><span class="linea-aspecto" style="background:#c96a5a"></span>Cuadratura · Oposición</li>' +
      "</ul></div>");
    html.push("</section>");

    // ---------- posiciones ----------
    html.push('<section class="bloque">');
    html.push('<div class="bloque-cabeza"><h2>Posiciones</h2><p>Longitud tropical de la fecha, casas y estado.</p></div>');
    html.push('<div class="tabla-envoltura"><table class="tabla"><thead><tr>' +
      "<th>Punto</th><th>Signo</th><th>Grado</th><th>Casa</th><th>Estado</th>" +
      "</tr></thead><tbody>");
    carta.posiciones.concat([carta.ascendente, carta.medioCielo]).forEach(function (p) {
      var meta = T.planetas[p.id];
      var glifo = meta ? meta.glifo : "∠";
      html.push("<tr" + (p.retro ? ' class="retro"' : "") + ">" +
        '<td class="celda-punto"><span class="glifo">' + glifo + "</span> " + esc(p.nombre) + "</td>" +
        '<td><span class="glifo">' + p.signo.glifo + "</span> " + esc(p.signo.nombre) + "</td>" +
        '<td class="num">' + Astro.formatoGrados(p.lon) + "</td>" +
        '<td class="num">' + p.casa + "</td>" +
        "<td>" + (p.tipo === "angulo" ? "—" : p.retro ? "Retrógrado ℞" : "Directo") + "</td></tr>");
    });
    html.push("</tbody></table></div></section>");

    // ---------- casas ----------
    html.push('<section class="bloque">');
    html.push('<div class="bloque-cabeza"><h2>Casas</h2><p>Dónde ocurren las cosas.</p></div>');
    html.push('<div class="casas-grid">');
    for (var h = 1; h <= 12; h++) {
      var cusp = carta.casas.cusps[h];
      var sg = Astro.signoDe(cusp);
      html.push('<div class="casa-item"><span class="casa-num">' + h + "</span>" +
        "<span class=\"casa-nombre\">" + esc(T.casas[h].nombre) + "</span>" +
        '<span class="casa-cuspide">' + Astro.formatoGrados(cusp) + " " + sg.glifo + "</span></div>");
    }
    html.push("</div></section>");

    // ---------- aspectos ----------
    html.push('<section class="bloque">');
    html.push('<div class="bloque-cabeza"><h2>Aspectos</h2><p>Ángulos entre planetas, ordenados por exactitud.</p></div>');
    html.push('<div class="aspectos-lista">');
    var nombreDe = function (id) {
      if (id === "asc") return "Ascendente";
      if (id === "mc") return "Medio Cielo";
      var p = carta.posiciones.filter(function (x) { return x.id === id; })[0];
      return p ? p.nombre : id;
    };
    var glifoDe = function (id) {
      if (id === "asc") return "ASC";
      if (id === "mc") return "MC";
      var p = T.planetas[id];
      return p ? p.glifo : "•";
    };
    carta.aspectos.forEach(function (a) {
      html.push('<div class="aspecto" data-tipo="' + a.aspecto.id + '">' +
        '<span class="aspecto-par"><b>' + glifoDe(a.a) + "</b> " + esc(nombreDe(a.a)) + "</span>" +
        '<span class="aspecto-simbolo" title="' + esc(a.aspecto.nombre) + '">' + a.aspecto.glifo + "</span>" +
        '<span class="aspecto-par"><b>' + glifoDe(a.b) + "</b> " + esc(nombreDe(a.b)) + "</span>" +
        '<span class="aspecto-tipo">' + esc(a.aspecto.nombre) + "</span>" +
        '<span class="aspecto-orb">' + a.orb.toFixed(1) + "°</span></div>");
    });
    if (!carta.aspectos.length) html.push('<p class="vacio">Sin aspectos dentro del orbe.</p>');
    html.push("</div></section>");

    // ---------- equilibrio ----------
    html.push('<section class="bloque">');
    html.push('<div class="bloque-cabeza"><h2>Equilibrio</h2><p>Cómo se reparten los elementos y las modalidades.</p></div>');
    html.push('<div class="equilibrio">');
    html.push(barraElementos(carta));
    html.push(barraModalidades(carta));
    html.push("</div></section>");

    // ---------- interpretación ----------
    html.push('<section class="lectura">');
    html.push('<div class="bloque-cabeza"><h2>Tu carta, leída</h2><p>Empieza por el Sol, la Luna y el Ascendente; el resto es matiz.</p></div>');
    html.push(lectura(carta));
    html.push("</section>");

    return html.join("");
  }

  function tarjetaEsencial(titulo, glifo, punto, subtitulo) {
    var texto = "";
    if (punto.id === "asc") {
      texto = T.ascendente[Astro.SIGNOS.indexOf(punto.signo)];
    } else {
      texto = T.enSigno[punto.id][Astro.SIGNOS.indexOf(punto.signo)];
    }
    var casa = punto.id === "asc" ? "" : "Casa " + punto.casa;
    return '<article class="esencial" data-elemento="' + punto.signo.elemento + '">' +
      '<span class="esencial-glifo" aria-hidden="true">' + glifo + "</span>" +
      "<h3>" + titulo + "</h3>" +
      '<p class="esencial-signo"><span class="glifo">' + punto.signo.glifo + "</span> " + esc(punto.signo.nombre) +
      ' <span>' + Astro.formatoGrados(punto.lon) + "</span></p>" +
      '<p class="esencial-sub">' + esc(subtitulo) + (casa ? " · " + casa : "") + "</p>" +
      "<p>" + esc(texto) + "</p>" +
      "</article>";
  }

  function barraElementos(carta) {
    var cuenta = { fuego: 0, tierra: 0, aire: 0, agua: 0 };
    carta.posiciones.slice(0, 10).forEach(function (p) { cuenta[p.signo.elemento]++; });
    var total = 10;
    var max = Math.max(cuenta.fuego, cuenta.tierra, cuenta.aire, cuenta.agua);
    var dominante = null;
    for (var k in cuenta) if (cuenta[k] === max) { dominante = k; break; }

    var html = ['<div class="barras"><h3>Elementos</h3>'];
    ["fuego", "tierra", "aire", "agua"].forEach(function (el) {
      var pct = Math.round(cuenta[el] / total * 100);
      html.push('<div class="barra-fila"><span class="barra-nombre">' + T.elementos[el].nombre + "</span>" +
        '<span class="barra-pista"><span class="barra-relleno" data-el="' + el + '" style="width:' + pct + '%"></span></span>' +
        '<span class="barra-valor">' + cuenta[el] + "</span></div>");
    });
    html.push('<p class="barra-texto">' + esc(T.elementos[dominante].texto) + "</p>");
    var faltante = null;
    for (var e in cuenta) if (cuenta[e] === 0) { faltante = e; break; }
    if (faltante) html.push('<p class="barra-texto tenue">' + esc(T.elementos[faltante].falta) + "</p>");
    html.push("</div>");
    return html.join("");
  }

  function barraModalidades(carta) {
    var cuenta = { cardinal: 0, fija: 0, mutable: 0 };
    carta.posiciones.slice(0, 10).forEach(function (p) { cuenta[p.signo.modalidad]++; });
    var max = Math.max(cuenta.cardinal, cuenta.fija, cuenta.mutable);
    var dominante = null;
    for (var k in cuenta) if (cuenta[k] === max) { dominante = k; break; }
    var html = ['<div class="barras"><h3>Modalidades</h3>'];
    ["cardinal", "fija", "mutable"].forEach(function (m) {
      var pct = Math.round(cuenta[m] / 10 * 100);
      html.push('<div class="barra-fila"><span class="barra-nombre">' + capitalizar(m) + "</span>" +
        '<span class="barra-pista"><span class="barra-relleno modal" style="width:' + pct + '%"></span></span>' +
        '<span class="barra-valor">' + cuenta[m] + "</span></div>");
    });
    html.push('<p class="barra-texto">' + esc(T.modalidades[dominante].texto) + "</p></div>");
    return html.join("");
  }

  function casaTexto(n) {
    return T.casas[n].texto;
  }

  function planetaEnSignoYTexto(p) {
    var i = Astro.SIGNOS.indexOf(p.signo);
    var signoTxt = T.enSigno[p.id] ? T.enSigno[p.id][i] : "";
    var casa = " En tu carta ocupa la casa " + p.casa + ": " + casaTexto(p.casa) + ".";
    return { signoTxt: signoTxt, casa: casa };
  }

  function lectura(carta) {
    var html = [];
    var porId = {};
    carta.posiciones.forEach(function (p) { porId[p.id] = p; });

    function bloque(titulo, parrafos, abierto) {
      return "<details" + (abierto ? " open" : "") + "><summary>" + titulo + "</summary>" +
        '<div class="detalle-cuerpo">' + parrafos.join("") + "</div></details>";
    }

    function parrafoPlaneta(id, extra) {
      var p = porId[id];
      if (!p) return "";
      var t = planetaEnSignoYTexto(p);
      var meta = T.planetas[id];
      var ret = p.retro ? ' <span class="etiqueta-retro">retrógrado</span>' : "";
      return '<p class="parrafo"><strong>' + meta.nombre + " en " + p.signo.nombre + ret + ".</strong> " +
        esc(t.signoTxt) + esc(t.casa) + (extra ? " " + esc(extra) : "") + "</p>";
    }

    // 1. Esenciales
    var sol = porId.sol, luna = porId.luna;
    var iSol = Astro.SIGNOS.indexOf(sol.signo), iLuna = Astro.SIGNOS.indexOf(luna.signo);
    var iAsc = Astro.SIGNOS.indexOf(carta.ascendente.signo);
    var parr = [];
    parr.push('<p class="parrafo"><strong>Tu Sol en ' + sol.signo.nombre + ", casa " + sol.casa + ".</strong> " +
      esc(T.enSigno.sol[iSol]) + " " + esc("Se expresa en la casa " + sol.casa + ": " + casaTexto(sol.casa) + ".") + "</p>");
    parr.push('<p class="parrafo"><strong>Tu Luna en ' + luna.signo.nombre + ", casa " + luna.casa + ".</strong> " +
      esc(T.enSigno.luna[iLuna]) + " " + esc("Vive en la casa " + luna.casa + ": " + casaTexto(luna.casa) + ".") + "</p>");
    parr.push('<p class="parrafo"><strong>Ascendente en ' + carta.ascendente.signo.nombre + ".</strong> " +
      esc(T.ascendente[iAsc]) + " " + esc(T.signos[iAsc].descripcion) + "</p>");
    parr.push('<p class="parrafo"><strong>Medio Cielo en ' + carta.medioCielo.signo.nombre + ".</strong> " +
      esc(T.medioCielo[Astro.SIGNOS.indexOf(carta.medioCielo.signo)]) + "</p>");
    if (carta.regente) {
      parr.push('<p class="parrafo tenue">El regente de tu Ascendente es <strong>' + T.planetas[carta.regente.id].nombre +
        "</strong>, que tienes en " + carta.regente.signo.nombre + ", casa " + carta.regente.casa + ". " +
        "Es la energía que te acompaña cuando tienes que empezar algo.</p>");
    }
    html.push(bloque("Lo esencial: Sol, Luna, Ascendente y Medio Cielo", parr, true));

    // 2. Planetas personales
    parr = [];
    ["mercurio", "venus", "marte"].forEach(function (id) { parr.push(parrafoPlaneta(id)); });
    var casaSol = "";
    html.push(bloque("Cómo piensas, amas y actúas", parr, true));

    // 3. Sociales y transpersonales
    parr = [];
    ["jupiter", "saturno", "urano", "neptuno", "pluton"].forEach(function (id) { parr.push(parrafoPlaneta(id)); });
    html.push(bloque("Crecimiento, límites y fondo generacional", parr, false));

    // 4. Ejes
    parr = [];
    ["nodo", "lilith", "quiron"].forEach(function (id) { parr.push(parrafoPlaneta(id)); });
    html.push(bloque("Nodo, Lilith y Quirón", parr, false));

    // 5. Aspectos
    parr = [];
    if (carta.aspectos.length) {
      carta.aspectos.slice(0, 14).forEach(function (a) {
        var na = a.a === "asc" ? "Ascendente" : a.a === "mc" ? "Medio Cielo" : (T.planetas[a.a] || {}).nombre;
        var nb = a.b === "asc" ? "Ascendente" : a.b === "mc" ? "Medio Cielo" : (T.planetas[a.b] || {}).nombre;
        var donA = a.a === "asc" ? "tu manera de mostrarte" : a.a === "mc" ? "tu rumbo público" : (T.planetas[a.a] || {}).don;
        var donB = a.b === "asc" ? "tu manera de mostrarte" : a.b === "mc" ? "tu rumbo público" : (T.planetas[a.b] || {}).don;
        var artA = ARTICULO[a.a] || na;
        var artB = ARTICULO[a.b] || (a.b === "asc" ? "tu Ascendente" : a.b === "mc" ? "tu Medio Cielo" : nb);
        var conB = artB.indexOf("el ") === 0 ? "al " + artB.slice(3) : "a " + artB;
        var nat = T.aspectos[a.aspecto.id] || { naturaleza: "", matiz: "" };
        parr.push('<p class="parrafo"><strong>' + capitalizar(artA) + " hace " +
          a.aspecto.nombre.toLowerCase() + " " + conB + ".</strong> " +
          esc(nat.naturaleza) + " " +
          (donA && donB
            ? esc("Hay " + nat.matiz + " entre " + donA + " y " + donB + ".")
            : "") +
          ' <span class="orbe-num">orbe ' + a.orb.toFixed(1) + "°</span></p>");
      });
    } else {
      parr.push('<p class="parrafo">No hay aspectos mayores dentro del orbe: una carta de impulsos bastante independientes.</p>');
    }
    html.push(bloque("Tus aspectos más importantes", parr, false));

    // 6. Fase lunar
    parr = [];
    parr.push('<p class="parrafo"><strong>' + carta.fase.nombre + " al nacer.</strong> " +
      esc(T.fases[carta.fase.indice]) + "</p>");
    html.push(bloque("Fase lunar de nacimiento", parr, false));

    return html.join("");
  }

  /* ---------------------------------------------------------------- *
   * Acciones del resultado
   * ---------------------------------------------------------------- */

  function abrirLectura() {
    var ds = document.querySelectorAll("#resultado .lectura details");
    for (var i = 0; i < ds.length; i++) {
      if (!ds[i].open) {
        ds[i].open = true;
        ds[i].setAttribute("data-cerrado-antes", "1");
      }
    }
  }

  function cerrarLectura() {
    var ds = document.querySelectorAll('#resultado .lectura details[data-cerrado-antes]');
    for (var i = 0; i < ds.length; i++) {
      ds[i].open = false;
      ds[i].removeAttribute("data-cerrado-antes");
    }
  }

  function enlazarAcciones(carta, fd) {
    var bImp = $("#btn-imprimir");
    var bCop = $("#btn-copiar");
    var bNue = $("#btn-nueva");

    if (bImp) bImp.addEventListener("click", function () {
      // En el APK, el botón abre el diálogo de impresión de Android.
      if (window.CartaAstralAndroid && typeof window.CartaAstralAndroid.imprimir === "function") {
        window.CartaAstralAndroid.imprimir();
        return;
      }
      abrirLectura();
      window.print();
    });

    if (bCop) bCop.addEventListener("click", function () {
      var texto = resumenTexto(carta, fd);
      copiar(texto).then(function () {
        bCop.textContent = "¡Copiado!";
        setTimeout(function () { bCop.textContent = "Copiar resumen"; }, 1800);
      });
    });

    if (bNue) bNue.addEventListener("click", function () {
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { }
      $form.scrollIntoView({ behavior: "smooth", block: "start" });
      $("#nombre").focus({ preventScroll: true });
    });
  }

  function resumenTexto(carta, fd) {
    var d = carta.datos;
    var l = [];
    l.push("CARTA ASTRAL" + (d.nombre ? " · " + d.nombre : ""));
    l.push(fechaLarga(d.y, d.mo, d.d) + " · " + (d.sinHora ? "hora desconocida" : d.hora) + " · " + d.lugar);
    l.push("");
    l.push("Sol en " + carta.posiciones[0].signo.nombre + " " + Astro.formatoGrados(carta.posiciones[0].lon) + " (casa " + carta.posiciones[0].casa + ")");
    l.push("Luna en " + carta.posiciones[1].signo.nombre + " " + Astro.formatoGrados(carta.posiciones[1].lon) + " (casa " + carta.posiciones[1].casa + ")");
    l.push("Ascendente en " + carta.ascendente.signo.nombre + " " + Astro.formatoGrados(carta.ascendente.lon));
    l.push("Medio Cielo en " + carta.medioCielo.signo.nombre + " " + Astro.formatoGrados(carta.medioCielo.lon));
    l.push("");
    carta.posiciones.forEach(function (p) {
      l.push(p.nombre + ": " + p.signo.nombre + " " + Astro.formatoGrados(p.lon) +
        " · casa " + p.casa + (p.retro ? " ℞" : ""));
    });
    l.push("");
    var nombrePunto = function (id) {
      if (id === "asc") return "Ascendente";
      if (id === "mc") return "Medio Cielo";
      var p = T.planetas[id];
      return p ? p.nombre : id;
    };
    l.push("Aspectos: " + carta.aspectos.slice(0, 8).map(function (a) {
      return nombrePunto(a.a) + " " + a.aspecto.nombre.toLowerCase() + " " + nombrePunto(a.b);
    }).join("; "));
    l.push("");
    l.push("Frase de hoy: “" + fd.frase + "”");
    if (fd.linea) l.push(fd.linea);
    return l.join("\n");
  }

  function copiar(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texto).catch(function () { return copiarManual(texto); });
    }
    return Promise.resolve(copiarManual(texto));
  }

  function copiarManual(texto) {
    var ta = document.createElement("textarea");
    ta.value = texto;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { }
    document.body.removeChild(ta);
  }

  function solicitarAnimacion() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    $resultado.classList.remove("aparece");
    void $resultado.offsetWidth;
    $resultado.classList.add("aparece");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
