/* ============================================================================
   rueda.js — Dibuja la rueda natal en SVG (sin librerías)
   ========================================================================== */
(function (root) {
  "use strict";

  var R = 340;          // centro
  var R_SIGNO_EXT = 318;
  var R_SIGNO_INT = 276;
  var R_CASA_EXT = 276;
  var R_CASA_INT = 150;
  var R_ASPECTO = 150;

  var COLOR_ELEMENTO = {
    fuego: "#d98a5f",
    tierra: "#8fa06a",
    aire: "#8fb7cf",
    agua: "#7d8fc4"
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function dibujarRueda(carta, opciones) {
    opciones = opciones || {};
    var asc = carta.casas.asc;
    var texto = root.Textos;
    var SIGNOS = root.Astro.SIGNOS;
    var mostrarAspectos = opciones.aspectos !== false;

    function pt(lon, r) {
      var a = (180 + (lon - asc)) * Math.PI / 180;
      return [R + r * Math.cos(a), R - r * Math.sin(a)];
    }

    function sector(a0, a1, rExt, rInt) {
      var p1 = pt(a0, rExt), p2 = pt(a1, rExt);
      var p3 = pt(a1, rInt), p4 = pt(a0, rInt);
      return "M" + p1[0].toFixed(2) + " " + p1[1].toFixed(2) +
        " A" + rExt + " " + rExt + " 0 0 0 " + p2[0].toFixed(2) + " " + p2[1].toFixed(2) +
        " L" + p3[0].toFixed(2) + " " + p3[1].toFixed(2) +
        " A" + rInt + " " + rInt + " 0 0 1 " + p4[0].toFixed(2) + " " + p4[1].toFixed(2) +
        " Z";
    }

    function nombreDe(id) {
      if (id === "asc") return "Ascendente";
      if (id === "mc") return "Medio Cielo";
      var p = carta.posiciones.filter(function (x) { return x.id === id; })[0];
      return p ? p.nombre : id;
    }

    var svg = [];
    // Margen extra para que las etiquetas ASC y MC no se recorten.
    svg.push('<svg class="rueda" viewBox="-18 -18 716 716" role="img" aria-label="Rueda de la carta natal">');

    // Fondo
    svg.push('<circle cx="340" cy="340" r="332" fill="#0d1220"/>');
    svg.push('<circle cx="340" cy="340" r="326" fill="none" stroke="rgba(217,178,106,.22)" stroke-width="1"/>');

    // Sectores de signos
    for (var i = 0; i < 12; i++) {
      var s = SIGNOS[i];
      var a0 = i * 30, a1 = a0 + 30;
      var col = COLOR_ELEMENTO[s.elemento] || "#8a8a8a";
      svg.push('<path d="' + sector(a0, a1, R_SIGNO_EXT, R_SIGNO_INT) +
        '" fill="' + col + '" fill-opacity=".10" stroke="rgba(217,178,106,.28)" stroke-width="1"/>');
      var g = pt(a0 + 15, 297);
      svg.push('<text class="glifo-signo" x="' + g[0].toFixed(1) + '" y="' + g[1].toFixed(1) +
        '" fill="' + col + '" text-anchor="middle" dominant-baseline="central">' + s.glifo + "</text>");
    }

    // Ticks de grado
    for (var d = 0; d < 360; d++) {
      var r1 = 276, r2 = d % 30 === 0 ? 264 : d % 5 === 0 ? 270 : 273;
      var pA = pt(d, r1), pB = pt(d, r2);
      var op = d % 30 === 0 ? ".55" : d % 5 === 0 ? ".3" : ".14";
      var w = d % 30 === 0 ? 1.2 : 0.8;
      svg.push('<line x1="' + pA[0].toFixed(1) + '" y1="' + pA[1].toFixed(1) +
        '" x2="' + pB[0].toFixed(1) + '" y2="' + pB[1].toFixed(1) +
        '" stroke="rgba(242,233,218,' + op + ')" stroke-width="' + w + '"/>');
    }

    // Círculos de la rueda
    svg.push('<circle cx="340" cy="340" r="' + R_CASA_INT + '" fill="#111827" stroke="rgba(217,178,106,.3)" stroke-width="1"/>');

    // Líneas de casas
    var cusps = carta.casas.cusps;
    for (var h = 1; h <= 12; h++) {
      var lon = cusps[h];
      var angular = h === 1 || h === 4 || h === 7 || h === 10;
      var pa = pt(lon, R_CASA_EXT);
      var pb = pt(lon, angular ? 96 : R_CASA_INT);
      svg.push('<line x1="' + pa[0].toFixed(1) + '" y1="' + pa[1].toFixed(1) +
        '" x2="' + pb[0].toFixed(1) + '" y2="' + pb[1].toFixed(1) +
        '" stroke="' + (angular ? "rgba(217,178,106,.65)" : "rgba(242,233,218,.22)") +
        '" stroke-width="' + (angular ? 1.6 : 0.9) + '"' +
        (angular ? ' stroke-dasharray="4 3"' : "") + "/>");
      // Número de casa en el punto medio
      var next = cusps[h === 12 ? 1 : h + 1];
      var medio = lon + ((next - lon + 360) % 360) / 2;
      var pn = pt(medio, 254);
      svg.push('<text class="num-casa" x="' + pn[0].toFixed(1) + '" y="' + pn[1].toFixed(1) +
        '" text-anchor="middle" dominant-baseline="central">' + h + "</text>");
    }

    // Aspectos
    if (mostrarAspectos) {
      var porId = {};
      carta.posiciones.forEach(function (p) { porId[p.id] = p; });
      var aspMayores = ["conjuncion", "oposicion", "trigono", "cuadratura", "sextil"];
      var asps = carta.aspectos.filter(function (a) {
        return aspMayores.indexOf(a.aspecto.id) >= 0 && a.orb <= 5 && porId[a.a] && porId[a.b];
      });
      svg.push('<g class="aspectos">');
      asps.forEach(function (a) {
        if (a.aspecto.id === "conjuncion") return;
        var p1 = pt(porId[a.a].lon, R_ASPECTO - 6);
        var p2 = pt(porId[a.b].lon, R_ASPECTO - 6);
        var op = Math.max(0.18, 0.55 - a.orb * 0.06);
        svg.push('<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) +
          '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) +
          '" stroke="' + a.aspecto.color + '" stroke-opacity="' + op.toFixed(2) +
          '" stroke-width="' + (a.aspecto.mayor ? 1.3 : 0.8) + '"><title>' +
          esc(nombreDe(a.a) + " " + a.aspecto.nombre + " " + nombreDe(a.b) + " · orbe " + a.orb + "°") +
          "</title></line>");
      });
      svg.push("</g>");
    }

    // Planetas: se separan en anillos cuando quedan muy juntos
    var ordenados = carta.posiciones.slice().sort(function (a, b) {
      return ((a.lon - asc + 360) % 360) - ((b.lon - asc + 360) % 360);
    });

    var anillos = [214, 190, 166];
    var ultimo = [null, null, null];
    var MIN = 7.2;

    ordenados.forEach(function (p) {
      var a = (p.lon - asc + 360) % 360;
      var nivel = 0;
      for (var k = 0; k < anillos.length; k++) {
        if (ultimo[k] === null || a - ultimo[k] >= MIN) { nivel = k; break; }
        nivel = k;
      }
      ultimo[nivel] = a;
      var radio = anillos[nivel];
      var pos = pt(p.lon, radio);
      var meta = texto.planetas[p.id] || { glifo: "•", nombre: p.nombre };
      var col = p.retro ? "#c98a7a" : "#f2e9da";

      // guía fina desde el anillo de signos
      var pa = pt(p.lon, 276), pb = pt(p.lon, radio + 12);
      svg.push('<line x1="' + pa[0].toFixed(1) + '" y1="' + pa[1].toFixed(1) +
        '" x2="' + pb[0].toFixed(1) + '" y2="' + pb[1].toFixed(1) +
        '" stroke="rgba(242,233,218,.12)" stroke-width=".8"/>');

      svg.push('<g class="planeta"><title>' + esc(p.nombre + " en " + p.signo.nombre + " · " + (p.casa ? "casa " + p.casa : "")) + "</title>");
      svg.push('<text class="glifo-planeta" x="' + pos[0].toFixed(1) + '" y="' + pos[1].toFixed(1) +
        '" fill="' + col + '" text-anchor="middle" dominant-baseline="central">' + (meta.glifo || "•") + "</text>");
      if (p.retro) {
        svg.push('<text class="marca-retro" x="' + (pos[0] + 11).toFixed(1) + '" y="' + (pos[1] + 9).toFixed(1) +
          '" fill="#c98a7a" text-anchor="middle">℞</text>');
      }
      var grad = Math.floor(p.grados) + "°";
      svg.push('<text class="grado-planeta" x="' + pos[0].toFixed(1) + '" y="' + (pos[1] + 15).toFixed(1) +
        '" fill="rgba(242,233,218,.55)" text-anchor="middle">' + grad + "</text>");
      svg.push("</g>");
    });

    // Marcas de ASC y MC
    var angulos = [
      { lon: carta.casas.asc, etiqueta: "ASC" },
      { lon: carta.casas.mc, etiqueta: "MC" }
    ];
    angulos.forEach(function (a) {
      var p = pt(a.lon, 332);
      var pp = pt(a.lon, 322);
      svg.push('<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) +
        '" x2="' + pp[0].toFixed(1) + '" y2="' + pp[1].toFixed(1) +
        '" stroke="#d9b26a" stroke-width="2"/>');
      var lp = pt(a.lon, 343);
      svg.push('<text class="marca-angulo" x="' + lp[0].toFixed(1) + '" y="' + lp[1].toFixed(1) +
        '" fill="#d9b26a" text-anchor="middle" dominant-baseline="central">' + a.etiqueta + "</text>");
    });

    // Centro
    svg.push('<circle cx="340" cy="340" r="26" fill="none" stroke="rgba(217,178,106,.35)" stroke-width="1"/>');
    svg.push('<text x="340" y="334" text-anchor="middle" fill="#d9b26a" class="centro-arriba">' +
      esc(iniciales(carta.nombre)) + "</text>");
    svg.push('<text x="340" y="352" text-anchor="middle" fill="rgba(242,233,218,.45)" class="centro-abajo">' +
      esc(carta.fechaCorta || "") + "</text>");

    svg.push("</svg>");
    return svg.join("");
  }

  function iniciales(nombre) {
    if (!nombre) return "✦";
    var partes = nombre.trim().split(/\s+/).slice(0, 2);
    return partes.map(function (p) { return p.charAt(0).toUpperCase(); }).join("");
  }

  root.Rueda = { dibujar: dibujarRueda, COLOR_ELEMENTO: COLOR_ELEMENTO };
})(typeof globalThis !== "undefined" ? globalThis : this);
