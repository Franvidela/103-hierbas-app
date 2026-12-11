/* ============================================================
   Origami — diagramas originales
   Dos familias de secuencias, todas dibujadas por el proyecto:
   · simuladas: dobleces planos calculados por js/diagrama.js.
   · esquemas: formas de papel + línea de doblez + flecha.
   No se copian diagramas de terceros.
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DIAGRAMAS = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function foldTo(from, to, txt, nota) { return { t: 'foldTo', from: from, to: to, txt: txt, nota: nota }; }
  function fold(a, b, side, txt, nota) { return { t: 'fold', a: a, b: b, side: side, txt: txt, nota: nota }; }
  function flip(txt) { return { t: 'flip', txt: txt || 'Da vuelta el papel.' }; }
  function manual(icon, txt, nota) { return { t: 'manual', icon: icon, txt: txt, nota: nota }; }
  function facet(p, side, z) { return { p: p, side: side || 0, z: z || 0 }; }
  function sh(p, side, z) { return facet(p, side, z); }

  /* ---------- líneas de doblez y flechas de referencia ---------- */

  var C = {
    h: [[0.02, 0.5], [0.98, 0.5]],
    v: [[0.5, 0.02], [0.5, 0.98]],
    d1: [[0.02, 0.02], [0.98, 0.98]],
    d2: [[0.98, 0.02], [0.02, 0.98]],
    h20: [[0.02, 0.2], [0.98, 0.2]],
    h25: [[0.02, 0.25], [0.98, 0.25]],
    h30: [[0.02, 0.3], [0.98, 0.3]],
    h35: [[0.02, 0.35], [0.98, 0.35]],
    h40: [[0.02, 0.4], [0.98, 0.4]],
    h60: [[0.02, 0.6], [0.98, 0.6]],
    h70: [[0.02, 0.7], [0.98, 0.7]],
    h75: [[0.02, 0.75], [0.98, 0.75]],
    h80: [[0.02, 0.8], [0.98, 0.8]],
    h85: [[0.02, 0.85], [0.98, 0.85]],
    h88: [[0.02, 0.88], [0.98, 0.88]],
    v25: [[0.25, 0.02], [0.25, 0.98]],
    v75: [[0.75, 0.02], [0.75, 0.98]]
  };

  var A = {
    abajo: [[0.5, 0.26], [0.5, 0.72]],
    arriba: [[0.5, 0.74], [0.5, 0.28]],
    izq: [[0.72, 0.5], [0.28, 0.5]],
    der: [[0.28, 0.5], [0.72, 0.5]],
    diag: [[0.3, 0.3], [0.62, 0.62]],
    diag2: [[0.7, 0.3], [0.38, 0.62]],
    abajoIzq: [[0.68, 0.68], [0.34, 0.34]]
  };

  /* ---------- formas de papel reutilizables ---------- */

  function flor() {
    var out = [], cx = 0.5, cy = 0.5;
    for (var k = 0; k < 8; k++) {
      var a = -Math.PI / 2 + k * Math.PI / 4;
      var b1 = a - 0.34, b2 = a + 0.34;
      out.push(facet([
        [cx + 0.05 * Math.cos(a), cy + 0.05 * Math.sin(a)],
        [cx + 0.27 * Math.cos(b1), cy + 0.27 * Math.sin(b1)],
        [cx + 0.47 * Math.cos(a), cy + 0.47 * Math.sin(a)],
        [cx + 0.27 * Math.cos(b2), cy + 0.27 * Math.sin(b2)]
      ], k % 2, k));
    }
    return out;
  }

  function cubo() {
    return [
      facet([[0.5, 0.05], [0.94, 0.29], [0.5, 0.52], [0.06, 0.29]], 0, 0),
      facet([[0.06, 0.29], [0.5, 0.52], [0.5, 0.95], [0.06, 0.71]], 0, 1),
      facet([[0.94, 0.29], [0.94, 0.71], [0.5, 0.95], [0.5, 0.52]], 1, 2)
    ];
  }

  var SHAPES = {
    cuadrado: function () {
      return [sh([[0, 0], [1, 0], [1, 1], [0, 1]], 0, 0)];
    },
    mitad: function () {
      return [sh([[0, 0], [1, 0], [1, 0.5], [0, 0.5]], 0, 0)];
    },
    mitadV: function () {
      return [sh([[0, 0], [0.5, 0], [0.5, 1], [0, 1]], 0, 0)];
    },
    cuarto: function () {
      return [sh([[0.25, 0.25], [0.75, 0.25], [0.75, 0.75], [0.25, 0.75]], 0, 0)];
    },
    rect: function () {
      return [sh([[0.17, 0], [0.83, 0], [0.83, 1], [0.17, 1]], 0, 0)];
    },
    rectH: function () {
      return [sh([[0, 0.3], [1, 0.3], [1, 0.7], [0, 0.7]], 0, 0)];
    },
    rectFold: function () {
      return [sh([[0.17, 0], [0.83, 0], [0.83, 0.5], [0.17, 0.5]], 0, 0)];
    },
    rectPuntasH: function () {
      return [
        sh([[0.17, 0.14], [0.5, 0.02], [0.5, 0.5], [0.17, 0.5]], 0, 0),
        sh([[0.5, 0.02], [0.83, 0.14], [0.83, 0.5], [0.5, 0.5]], 0, 1)
      ];
    },
    rectCasaH: function () {
      return [
        sh([[0.17, 0.14], [0.83, 0.14], [0.83, 0.5], [0.17, 0.5]], 0, 0),
        sh([[0.17, 0.14], [0.83, 0.14], [0.5, 0.42]], 1, 1)
      ];
    },
    rectPuntas: function () {
      return [
        sh([[0.17, 0.34], [0.5, 0.02], [0.5, 1], [0.17, 1]], 0, 0),
        sh([[0.5, 0.02], [0.83, 0.34], [0.83, 1], [0.5, 1]], 0, 1)
      ];
    },
    rectCasa: function () {
      return [
        sh([[0.17, 0.32], [0.83, 0.32], [0.83, 1], [0.17, 1]], 0, 0),
        sh([[0.17, 0.32], [0.83, 0.32], [0.5, 0.62]], 1, 1)
      ];
    },
    rectLados: function () {
      return [
        sh([[0.32, 0.32], [0.68, 0.32], [0.68, 1], [0.32, 1]], 0, 0),
        sh([[0.32, 0.32], [0.5, 0.32], [0.5, 1], [0.32, 1]], 1, 1)
      ];
    },
    rectCorto: function () {
      return [
        sh([[0.32, 0.5], [0.68, 0.5], [0.68, 1], [0.32, 1]], 0, 0),
        sh([[0.32, 0.5], [0.5, 0.5], [0.5, 1], [0.32, 1]], 1, 1)
      ];
    },
    rectPatas: function () {
      return [
        sh([[0.34, 0.42], [0.66, 0.42], [0.66, 0.92], [0.34, 0.92]], 0, 0),
        sh([[0.34, 0.42], [0.12, 0.62], [0.34, 0.8]], 1, 1),
        sh([[0.66, 0.42], [0.88, 0.62], [0.66, 0.8]], 1, 2),
        sh([[0.34, 0.92], [0.18, 0.98], [0.34, 0.8]], 1, 3),
        sh([[0.66, 0.92], [0.82, 0.98], [0.66, 0.8]], 1, 4)
      ];
    },
    tri: function () {
      return [sh([[0.5, 0.02], [0.98, 0.98], [0.02, 0.98]], 0, 0)];
    },
    triAbajo: function () {
      return [sh([[0.02, 0.02], [0.98, 0.02], [0.5, 0.98]], 0, 0)];
    },
    triPuntas: function () {
      return [
        sh([[0.5, 0.02], [0.5, 0.98], [0.28, 0.74]], 0, 0),
        sh([[0.5, 0.02], [0.72, 0.74], [0.5, 0.98]], 0, 1)
      ];
    },
    rombo: function () {
      return [sh([[0.5, 0.02], [0.98, 0.5], [0.5, 0.98], [0.02, 0.5]], 0, 0)];
    },
    cometa: function () {
      return [sh([[0.5, 0.02], [0.9, 0.42], [0.5, 0.98], [0.1, 0.42]], 0, 0)];
    },
    casa: function () {
      return [
        sh([[0.06, 0.34], [0.5, 0.02], [0.5, 1], [0.06, 1]], 0, 0),
        sh([[0.5, 0.02], [0.94, 0.34], [0.94, 1], [0.5, 1]], 0, 1)
      ];
    },
    casaFold: function () {
      return [
        sh([[0.06, 0.34], [0.94, 0.34], [0.94, 1], [0.06, 1]], 0, 0),
        sh([[0.06, 0.34], [0.94, 0.34], [0.5, 0.62]], 1, 1)
      ];
    },
    baseCuadrada: function () {
      return [
        sh([[0.5, 0.02], [0.5, 0.98], [0.04, 0.5]], 0, 0),
        sh([[0.5, 0.02], [0.96, 0.5], [0.5, 0.98]], 0, 1)
      ];
    },
    baseAgua: function () {
      return [
        sh([[0.5, 0.02], [0.5, 0.98], [0.04, 0.98]], 0, 0),
        sh([[0.5, 0.02], [0.96, 0.98], [0.5, 0.98]], 0, 1)
      ];
    },
    baseAve: function () {
      return [
        sh([[0.5, 0.02], [0.5, 1], [0.3, 0.44]], 0, 0),
        sh([[0.5, 0.02], [0.7, 0.44], [0.5, 1]], 0, 1)
      ];
    },
    baseAveAbierta: function () {
      return [
        sh([[0.5, 0.02], [0.5, 0.62], [0.3, 0.36]], 0, 0),
        sh([[0.5, 0.02], [0.7, 0.36], [0.5, 0.62]], 0, 1),
        sh([[0.38, 0.62], [0.14, 0.86], [0.46, 0.78]], 1, 2),
        sh([[0.62, 0.62], [0.86, 0.86], [0.54, 0.78]], 1, 3)
      ];
    },
    blintz: function () {
      return [
        sh([[0.05, 0.05], [0.95, 0.05], [0.95, 0.95], [0.05, 0.95]], 0, 0),
        sh([[0.05, 0.05], [0.5, 0.05], [0.05, 0.5]], 1, 1),
        sh([[0.95, 0.05], [0.95, 0.5], [0.5, 0.05]], 1, 2),
        sh([[0.95, 0.95], [0.5, 0.95], [0.95, 0.5]], 1, 3),
        sh([[0.05, 0.95], [0.05, 0.5], [0.5, 0.95]], 1, 4)
      ];
    },
    blintz2: function () {
      return [
        sh([[0.25, 0.25], [0.75, 0.25], [0.75, 0.75], [0.25, 0.75]], 0, 0),
        sh([[0.25, 0.25], [0.5, 0.25], [0.25, 0.5]], 1, 1),
        sh([[0.75, 0.25], [0.75, 0.5], [0.5, 0.25]], 1, 2),
        sh([[0.75, 0.75], [0.5, 0.75], [0.75, 0.5]], 1, 3),
        sh([[0.25, 0.75], [0.25, 0.5], [0.5, 0.75]], 1, 4)
      ];
    },
    flor8: flor,
    cubo: cubo,
    sobre: function () {
      return [
        sh([[0.05, 0.18], [0.95, 0.18], [0.95, 0.82], [0.05, 0.82]], 0, 0),
        sh([[0.05, 0.18], [0.95, 0.18], [0.5, 0.5]], 1, 1),
        sh([[0.05, 0.82], [0.95, 0.82], [0.5, 0.5]], 1, 2),
        sh([[0.05, 0.18], [0.5, 0.5], [0.05, 0.82]], 1, 3),
        sh([[0.95, 0.18], [0.5, 0.5], [0.95, 0.82]], 1, 4)
      ];
    },
    barco: function () {
      return [
        sh([[0.04, 0.62], [0.96, 0.62], [0.82, 0.92], [0.18, 0.92]], 1, 0),
        sh([[0.5, 0.06], [0.5, 0.56], [0.22, 0.56]], 0, 1),
        sh([[0.5, 0.06], [0.78, 0.56], [0.5, 0.56]], 0, 2)
      ];
    },
    avion: function () {
      return [
        sh([[0.04, 0.4], [0.96, 0.52], [0.6, 0.6], [0.7, 0.9], [0.48, 0.62], [0.28, 0.74], [0.3, 0.58]], 0, 0),
        sh([[0.04, 0.4], [0.96, 0.52], [0.52, 0.52]], 1, 1)
      ];
    },
    avionAlas: function () {
      return [
        sh([[0.04, 0.34], [0.96, 0.5], [0.6, 0.56], [0.72, 0.94], [0.5, 0.6], [0.2, 0.86]], 0, 0),
        sh([[0.04, 0.34], [0.96, 0.5], [0.5, 0.5]], 1, 1)
      ];
    },
    sombrero: function () {
      return [
        sh([[0.02, 0.62], [0.98, 0.62], [0.86, 0.84], [0.14, 0.84]], 0, 0),
        sh([[0.26, 0.62], [0.34, 0.16], [0.66, 0.16], [0.74, 0.62]], 0, 1)
      ];
    },
    hatFold: function () {
      return [sh([[0.08, 0.26], [0.92, 0.26], [0.92, 0.62], [0.08, 0.62]], 0, 0)];
    },
    hatCasa: function () {
      return [sh([[0.5, 0.26], [0.92, 0.48], [0.92, 0.62], [0.08, 0.62], [0.08, 0.48]], 0, 0)];
    },
    molinete: function () {
      var out = [], c = [0.5, 0.5];
      for (var i = 0; i < 4; i++) {
        var a = i * Math.PI / 2 + 0.4;
        out.push(sh([
          c,
          [c[0] + Math.cos(a) * 0.46, c[1] + Math.sin(a) * 0.46],
          [c[0] + Math.cos(a + 1.1) * 0.3, c[1] + Math.sin(a + 1.1) * 0.3]
        ], i % 2, i));
      }
      return out;
    },
    estrella: function () {
      var pts = [];
      for (var i = 0; i < 10; i++) {
        var a = -Math.PI / 2 + i * Math.PI / 5;
        var r = i % 2 ? 0.2 : 0.48;
        pts.push([0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r]);
      }
      return [sh(pts, 0, 0)];
    },
    corazon: function () {
      return [sh([
        [0.5, 0.96], [0.1, 0.58], [0.04, 0.34], [0.12, 0.16], [0.3, 0.12],
        [0.5, 0.3], [0.7, 0.12], [0.88, 0.16], [0.96, 0.34], [0.9, 0.58]
      ], 0, 0)];
    },
    alas: function () {
      return [
        sh([[0.02, 0.28], [0.42, 0.34], [0.48, 0.56], [0.12, 0.6]], 1, 0),
        sh([[0.98, 0.28], [0.58, 0.34], [0.52, 0.56], [0.88, 0.6]], 1, 0),
        sh([
          [0.5, 0.96], [0.14, 0.62], [0.1, 0.44], [0.18, 0.3], [0.34, 0.28],
          [0.5, 0.44], [0.66, 0.28], [0.82, 0.3], [0.9, 0.44], [0.86, 0.62]
        ], 0, 1)
      ];
    },
    mariposa: function () {
      return [
        sh([[0.5, 0.42], [0.16, 0.12], [0.06, 0.4], [0.18, 0.62]], 0, 0),
        sh([[0.5, 0.42], [0.84, 0.12], [0.94, 0.4], [0.82, 0.62]], 0, 1),
        sh([[0.5, 0.46], [0.2, 0.72], [0.3, 0.94], [0.5, 0.8]], 1, 2),
        sh([[0.5, 0.46], [0.8, 0.72], [0.7, 0.94], [0.5, 0.8]], 1, 3),
        sh([[0.48, 0.34], [0.52, 0.34], [0.52, 0.86], [0.48, 0.86]], 1, 4)
      ];
    },
    pez: function () {
      return [
        sh([[0.08, 0.5], [0.42, 0.24], [0.7, 0.5], [0.42, 0.76]], 0, 0),
        sh([[0.7, 0.5], [0.94, 0.28], [0.86, 0.5], [0.94, 0.72]], 1, 1)
      ];
    },
    ballena: function () {
      return [
        sh([[0.08, 0.56], [0.34, 0.34], [0.72, 0.4], [0.9, 0.56], [0.72, 0.72], [0.34, 0.74]], 0, 0),
        sh([[0.9, 0.56], [0.99, 0.34], [0.96, 0.56], [0.99, 0.76]], 1, 1)
      ];
    },
    tortuga: function () {
      return [
        sh([[0.5, 0.2], [0.82, 0.42], [0.74, 0.78], [0.26, 0.78], [0.18, 0.42]], 0, 0),
        sh([[0.18, 0.42], [0.5, 0.52], [0.5, 0.84], [0.22, 0.8]], 1, 1),
        sh([[0.82, 0.42], [0.5, 0.52], [0.5, 0.84], [0.78, 0.8]], 1, 2)
      ];
    },
    conejo: function () {
      return [
        sh([[0.5, 0.34], [0.78, 0.52], [0.7, 0.92], [0.3, 0.92], [0.22, 0.52]], 0, 0),
        sh([[0.4, 0.36], [0.34, 0.06], [0.46, 0.06], [0.5, 0.34]], 0, 1),
        sh([[0.6, 0.36], [0.66, 0.06], [0.54, 0.06], [0.5, 0.34]], 0, 2),
        sh([[0.5, 0.78], [0.58, 0.84], [0.5, 0.9], [0.42, 0.84]], 1, 3)
      ];
    },
    gato: function () {
      return [
        sh([[0.5, 0.18], [0.82, 0.46], [0.76, 0.86], [0.24, 0.86], [0.18, 0.46]], 0, 0),
        sh([[0.24, 0.42], [0.18, 0.12], [0.42, 0.3]], 0, 1),
        sh([[0.76, 0.42], [0.82, 0.12], [0.58, 0.3]], 0, 2),
        sh([[0.38, 0.62], [0.62, 0.62], [0.5, 0.74]], 1, 3)
      ];
    },
    perro: function () {
      return [
        sh([[0.5, 0.14], [0.8, 0.4], [0.74, 0.86], [0.26, 0.86], [0.2, 0.4]], 0, 0),
        sh([[0.2, 0.34], [0.06, 0.5], [0.14, 0.78], [0.3, 0.66]], 1, 1),
        sh([[0.8, 0.34], [0.94, 0.5], [0.86, 0.78], [0.7, 0.66]], 1, 2),
        sh([[0.38, 0.66], [0.62, 0.66], [0.5, 0.8]], 1, 3)
      ];
    },
    rana: function () {
      return [
        sh([[0.5, 0.36], [0.9, 0.56], [0.84, 0.86], [0.16, 0.86], [0.1, 0.56]], 1, 0),
        sh([[0.3, 0.34], [0.16, 0.16], [0.4, 0.2]], 0, 1),
        sh([[0.7, 0.34], [0.84, 0.16], [0.6, 0.2]], 0, 2),
        sh([[0.1, 0.64], [0.02, 0.86], [0.24, 0.84]], 1, 3),
        sh([[0.9, 0.64], [0.98, 0.86], [0.76, 0.84]], 1, 4)
      ];
    },
    cisne: function () {
      return [
        sh([[0.12, 0.78], [0.3, 0.6], [0.62, 0.56], [0.86, 0.7], [0.6, 0.82], [0.3, 0.84]], 0, 0),
        sh([[0.62, 0.56], [0.6, 0.28], [0.68, 0.16], [0.74, 0.28], [0.7, 0.44]], 0, 1),
        sh([[0.68, 0.16], [0.82, 0.14], [0.74, 0.24]], 0, 2)
      ];
    },
    paloma: function () {
      return [
        sh([[0.14, 0.6], [0.3, 0.36], [0.66, 0.44], [0.88, 0.58], [0.62, 0.7], [0.3, 0.72]], 0, 0),
        sh([[0.66, 0.44], [0.58, 0.16], [0.72, 0.08], [0.8, 0.3]], 0, 1),
        sh([[0.3, 0.36], [0.18, 0.12], [0.4, 0.24], [0.5, 0.4]], 0, 2)
      ];
    },
    tulipan: function () {
      return [
        sh([[0.5, 0.62], [0.22, 0.26], [0.32, 0.12], [0.5, 0.3]], 0, 0),
        sh([[0.5, 0.62], [0.78, 0.26], [0.68, 0.12], [0.5, 0.3]], 0, 1),
        sh([[0.46, 0.62], [0.54, 0.62], [0.54, 0.96], [0.46, 0.96]], 1, 2)
      ];
    },
    lirio: function () {
      return [
        sh([[0.5, 0.56], [0.16, 0.22], [0.34, 0.1], [0.5, 0.34]], 0, 0),
        sh([[0.5, 0.56], [0.84, 0.22], [0.66, 0.1], [0.5, 0.34]], 0, 1),
        sh([[0.5, 0.56], [0.5, 0.12], [0.62, 0.24], [0.5, 0.4]], 0, 2),
        sh([[0.45, 0.56], [0.55, 0.56], [0.55, 0.96], [0.45, 0.96]], 1, 3)
      ];
    },
    velero: function () {
      return [
        sh([[0.06, 0.72], [0.94, 0.72], [0.8, 0.94], [0.2, 0.94]], 1, 0),
        sh([[0.5, 0.08], [0.5, 0.66], [0.16, 0.66]], 0, 1),
        sh([[0.5, 0.08], [0.84, 0.66], [0.5, 0.66]], 0, 2)
      ];
    },
    yate: function () {
      return [
        sh([[0.05, 0.68], [0.95, 0.68], [0.82, 0.92], [0.18, 0.92]], 1, 0),
        sh([[0.28, 0.68], [0.34, 0.32], [0.66, 0.32], [0.72, 0.68]], 0, 1),
        sh([[0.5, 0.3], [0.56, 0.1], [0.62, 0.3]], 0, 2)
      ];
    },
    samurai: function () {
      return [
        sh([[0.5, 0.12], [0.84, 0.3], [0.9, 0.7], [0.5, 0.8], [0.1, 0.7], [0.16, 0.3]], 0, 0),
        sh([[0.16, 0.3], [0.02, 0.2], [0.06, 0.46], [0.12, 0.56]], 1, 1),
        sh([[0.84, 0.3], [0.98, 0.2], [0.94, 0.46], [0.88, 0.56]], 1, 2),
        sh([[0.14, 0.72], [0.86, 0.72], [0.9, 0.86], [0.1, 0.86]], 1, 3)
      ];
    },
    corona: function () {
      return [sh([
        [0.08, 0.82], [0.08, 0.28], [0.28, 0.5], [0.38, 0.14], [0.5, 0.42],
        [0.62, 0.14], [0.72, 0.5], [0.92, 0.28], [0.92, 0.82]
      ], 0, 0)];
    },
    caja: function () {
      return [
        sh([[0.16, 0.3], [0.84, 0.3], [0.84, 0.86], [0.16, 0.86]], 0, 0),
        sh([[0.16, 0.3], [0.3, 0.18], [0.7, 0.18], [0.84, 0.3]], 1, 1),
        sh([[0.16, 0.86], [0.16, 0.74], [0.84, 0.74], [0.84, 0.86]], 1, 2)
      ];
    },
    marcapaginas: function () {
      return [
        sh([[0.2, 0.08], [0.8, 0.08], [0.8, 0.86], [0.5, 0.66], [0.2, 0.86]], 0, 0),
        sh([[0.62, 0.14], [0.8, 0.24], [0.66, 0.38]], 1, 1)
      ];
    },
    arbol: function () {
      return [
        sh([[0.5, 0.02], [0.68, 0.34], [0.32, 0.34]], 0, 2),
        sh([[0.5, 0.24], [0.76, 0.58], [0.24, 0.58]], 0, 1),
        sh([[0.5, 0.46], [0.84, 0.84], [0.16, 0.84]], 0, 0),
        sh([[0.44, 0.84], [0.56, 0.84], [0.56, 0.98], [0.44, 0.98]], 1, 3)
      ];
    }
  };

  /* Un paso esquemático: el visor dibuja la forma anterior con su línea de
     doblez y su flecha; al avanzar aparece la forma indicada en `facets`. */
  function st(forma, txt, extra) {
    var op = { t: 'state', facets: (SHAPES[forma] || SHAPES.cuadrado)(), txt: txt };
    if (extra) {
      if (extra.c) op.crease = extra.c;
      if (extra.a) op.arrow = extra.a;
      if (extra.i) op.icons = extra.i;
    }
    return op;
  }

  var DIAGRAMAS = {
    /* ---------------- ANIMALES ---------------- */

    grulla: {
      nombre: 'Grulla',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'De la base cuadrada a la base de ave, con el cuello y las alas al final.',
      ops: [
        st('cuadrado', 'Marca las dos diagonales y las dos líneas medias, doblando y desdoblando.', { c: C.d1, a: A.diag }),
        st('baseCuadrada', 'Colapsa el papel siguiendo las cuatro líneas: base cuadrada con la abertura abajo.', { i: 'open' }),
        st('baseCuadrada', 'Dobla las dos solapas de arriba a la línea central y desdóblalas (petal fold).', { c: C.v, a: A.izq }),
        st('baseAve', 'Abre cada solapa hacia arriba y aplánala. Repite por detrás: base de ave.', { i: 'open' }),
        st('baseAve', 'Lleva las dos puntas inferiores hacia arriba y hacia afuera: nace el cuello y la cola.', { c: C.h75, a: A.arriba }),
        st('baseAveAbierta', 'Baja la punta del cuello para la cabeza, dobla el pico y abre las alas.', { i: 'open' })
      ]
    },

    rana: {
      nombre: 'Rana saltarina',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Rectángulo, esquinas al centro y un acordeón que hace saltar la rana.',
      ops: [
        st('rect', 'Dobla el rectángulo por la mitad a lo largo y desdobla: marca la línea central.', { c: C.v, a: A.izq }),
        st('rectPuntas', 'Dobla las dos esquinas superiores hacia la línea central.', { c: [[0.17, 0], [0.5, 0.33]], a: [[0.3, 0.14], [0.46, 0.28]] }),
        st('rectCasa', 'Baja el triángulo que se formó arriba.', { c: [[0.2, 0.32], [0.8, 0.32]], a: A.abajo }),
        st('rectLados', 'Dobla los bordes laterales hacia la línea central.', { c: C.v, a: A.der }),
        st('rectCorto', 'Sube el borde inferior hasta la base del triángulo.', { c: C.h85, a: A.arriba }),
        st('rectPatas', 'Voltea la figura y dobla las esquinas inferiores hacia afuera: patas traseras.', { i: 'flip' }),
        st('rectPatas', 'Haz un pliegue en acordeón en la parte de abajo: ese es el resorte.', { c: C.h80, a: A.abajo }),
        st('rana', 'Presiona el lomo y suéltalo. Para que salte más, desliza el dedo por la parte de atrás.', { i: 'spark' })
      ]
    },

    gato: {
      nombre: 'Gato',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Un triángulo, dos orejas y un mentón: la cara de gato más sencilla.',
      ops: [
        st('tri', 'Dobla el cuadrado por la diagonal y deja el triángulo con la punta hacia arriba.', { c: C.d1, a: A.diag }),
        st('triPuntas', 'Lleva las dos esquinas de la base hacia arriba y un poco hacia afuera: orejas.', { c: C.h80, a: A.arriba }),
        st('triPuntas', 'Baja la punta superior unos dos centímetros para marcar la frente.', { c: C.h20, a: A.abajo }),
        st('gato', 'Dobla la punta de abajo hacia arriba para hacer el mentón.', { c: C.h75, a: A.arriba }),
        st('gato', 'Dibuja ojos, nariz y bigotes con un lápiz.', { i: 'spark' })
      ]
    },

    perro: {
      nombre: 'Perro',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Triángulo con orejas caídas y hocico: cuatro dobleces y a dibujar.',
      ops: [
        st('triAbajo', 'Dobla el cuadrado por la diagonal, con la punta hacia abajo.', { c: C.d2, a: A.diag2 }),
        st('triAbajo', 'Lleva el punto derecho hacia la izquierda solo para marcar el centro; desdobla.', { c: C.v, a: A.izq }),
        st('triPuntas', 'Baja las esquinas superiores en diagonal para formar las orejas.', { c: C.h20, a: A.abajo }),
        st('perro', 'Dobla la punta inferior hacia arriba para el hocico.', { c: C.h75, a: A.arriba }),
        st('perro', 'Voltea la cara y dibuja ojos, nariz y lengua.', { i: 'flip' })
      ]
    },

    mariposa: {
      nombre: 'Mariposa',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Base de agua, alas hacia arriba y un cuerpo que se aprieta en el centro.',
      ops: [
        st('cuadrado', 'Marca las dos diagonales y las dos líneas medias; desdobla.', { c: C.d1, a: A.diag }),
        st('baseAgua', 'Colapsa el papel en un triángulo doble (base de agua) con la abertura arriba.', { i: 'open' }),
        st('baseAgua', 'Dobla las dos puntas inferiores hacia arriba, una por delante y otra por detrás.', { c: C.h70, a: A.arriba }),
        st('mariposa', 'Voltea la figura y lleva la punta de abajo hacia arriba: se abren las alas.', { i: 'flip' }),
        st('mariposa', 'Aprieta el centro y separa las alas. Ajusta los pliegues con los dedos.', { i: 'open' })
      ]
    },

    pez: {
      nombre: 'Pez',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Un cometa con cola: el pez sale de doblar esquinas al centro.',
      ops: [
        st('cuadrado', 'Dobla el cuadrado por la mitad y desdobla: marca la vertical central.', { c: C.v, a: A.der }),
        st('casa', 'Dobla las esquinas superiores izquierda y derecha hacia el centro.', { c: C.h30, a: A.abajo }),
        st('casa', 'Dobla los bordes inferiores hacia la línea central.', { c: C.h70, a: A.arriba }),
        st('pez', 'Sube la punta de abajo hasta el vértice superior.', { c: C.h85, a: A.arriba }),
        st('pez', 'Voltea y dobla la punta de la cola hacia arriba; abre las aletas.', { i: 'flip' }),
        st('pez', 'Ajusta el cuerpo para que quede panzón.', { i: 'open' })
      ]
    },

    ballena: {
      nombre: 'Ballena',
      inicio: 'rombo',
      frame: [0, 0, 1, 1],
      resumen: 'Rombo, bordes al centro y dos puntas que se convierten en cola y cabeza.',
      ops: [
        st('rombo', 'Con el papel en rombo, dobla la punta derecha sobre la izquierda y desdobla.', { c: C.v, a: A.izq }),
        st('cometa', 'Lleva los bordes inferiores izquierdo y derecho a la línea central.', { c: C.h60, a: A.arriba }),
        st('ballena', 'Voltea y gira la figura para que la cola quede arriba.', { i: 'flip' }),
        st('ballena', 'Dobla la punta derecha hacia arriba para la cola.', { c: C.h70, a: A.arriba }),
        st('ballena', 'Dobla la punta izquierda hacia arriba para la cabeza.', { c: [[0.32, 0.02], [0.32, 0.98]], a: [[0.34, 0.56], [0.34, 0.3]] }),
        st('ballena', 'Abre la cola, redondea el lomo y dibuja un ojo.', { i: 'open' })
      ]
    },

    tortuga: {
      nombre: 'Tortuga',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Caparazón de triángulo con cuatro patas dobladas hacia afuera.',
      ops: [
        st('tri', 'Dobla el cuadrado por la diagonal y coloca el triángulo con la punta arriba.', { c: C.d1, a: A.diag }),
        st('triPuntas', 'Dobla la esquina inferior derecha hasta la punta; repite con la izquierda.', { c: C.h80, a: A.arriba }),
        st('triPuntas', 'Baja las dos puntas superiores hacia el centro: patas delanteras.', { c: C.h20, a: A.abajo }),
        st('tortuga', 'Dobla las puntas inferiores hacia afuera para las patas traseras.', { c: C.h80, a: A.abajo }),
        st('tortuga', 'Voltea la tortuga y redondea el caparazón con los dedos.', { i: 'flip' }),
        st('tortuga', 'Dibuja las placas del caparazón y los ojos.', { i: 'spark' })
      ]
    },

    conejo: {
      nombre: 'Conejo',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Un cometa doblado por la mitad con orejas y cola.',
      ops: [
        st('cuadrado', 'Dobla el cuadrado por la mitad y desdobla la línea central.', { c: C.v, a: A.der }),
        st('cometa', 'Lleva los bordes inferiores a la línea central.', { c: C.h60, a: A.arriba }),
        st('cometa', 'Baja la punta de arriba hasta el fondo.', { c: C.h30, a: A.abajo }),
        st('cometa', 'Sube la solapa de adelante un tercio para hacer la cola.', { c: C.h80, a: A.arriba }),
        st('cuarto', 'Dobla por la mitad de derecha a izquierda.', { c: C.v, a: A.izq }),
        st('conejo', 'Dobla la punta derecha hacia arriba en diagonal para la cabeza.', { c: C.v75, a: A.arriba }),
        st('conejo', 'Abre las orejas y dibuja los ojos.', { i: 'spark' })
      ]
    },

    cisne: {
      nombre: 'Cisne',
      inicio: 'rombo',
      frame: [0, 0, 1, 1],
      resumen: 'Base de ave alargada, cuello alto y alas que se abren al final.',
      ops: [
        st('rombo', 'Con el papel en rombo, dobla la punta derecha a la izquierda y desdobla.', { c: C.v, a: A.izq }),
        st('cometa', 'Lleva los bordes inferiores a la línea central.', { c: C.h60, a: A.arriba }),
        st('cometa', 'Voltea la figura.', { i: 'flip' }),
        st('baseAve', 'Dobla los bordes laterales a la línea central.', { c: C.v25, a: A.der }),
        st('baseAve', 'Dobla la figura por la mitad.', { c: C.h70, a: A.izq }),
        st('cisne', 'Sube el cuello y dale forma; separa la cabeza y el pico.', { c: C.v, a: A.arriba }),
        st('cisne', 'Abre las alas y el cuerpo con cuidado.', { i: 'open' })
      ]
    },

    paloma: {
      nombre: 'Paloma',
      inicio: 'rombo',
      frame: [0, 0, 1, 1],
      resumen: 'Alas dobladas hacia arriba y pico: una paloma que se sostiene sola.',
      ops: [
        st('rombo', 'Con el papel en rombo, dobla la punta de abajo hacia arriba.', { c: C.h70, a: A.arriba }),
        st('rombo', 'Dobla la punta derecha sobre la izquierda y desdobla.', { c: C.v, a: A.izq }),
        st('cometa', 'Dobla las esquinas inferiores izquierda y derecha hacia arriba.', { c: C.h60, a: A.arriba }),
        st('paloma', 'Baja las dos puntas superiores para formar las alas.', { c: C.h25, a: A.abajo }),
        st('paloma', 'Dobla el pico y abre la cola.', { c: C.v, a: A.der }),
        st('paloma', 'Ajusta las alas para que la paloma se sostenga.', { i: 'open' })
      ]
    },

    /* ---------------- FLORES ---------------- */

    tulipan: {
      nombre: 'Tulipán',
      inicio: 'base-agua',
      frame: [0, 0, 1, 1],
      resumen: 'Base de agua con los pétalos abiertos y un tallo enrollado aparte.',
      ops: [
        st('baseAgua', 'Haz una base de bomba de agua y colócala con la abertura hacia arriba.', { i: 'open' }),
        st('baseAgua', 'Lleva las dos solapas inferiores en diagonal hasta la punta superior.', { c: C.d1, a: A.diag }),
        st('tulipan', 'Voltea una solapa de cada lado para redondear los pétalos.', { c: C.v, a: A.der }),
        st('tulipan', 'Abre los pétalos con un lápiz para que la flor tome volumen.', { i: 'open' }),
        st('tulipan', 'Enrolla un rectángulo verde en tubo para el tallo y pégalo a la flor.', { i: 'spark' })
      ]
    },

    loto: {
      nombre: 'Loto',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Tres vueltas de esquinas al centro y pétalos levantados capa por capa.',
      ops: [
        st('cuadrado', 'Dobla el cuadrado por la mitad en los dos sentidos y desdobla.', { c: C.h, a: A.abajo }),
        st('blintz', 'Lleva las cuatro esquinas al centro: base blintz.', { c: C.v, a: A.der }),
        st('blintz2', 'Vuelve a llevar las cuatro esquinas al centro.', { c: C.h, a: A.abajo }),
        st('blintz2', 'Voltea y repite: las cuatro esquinas al centro.', { i: 'flip' }),
        st('flor8', 'Levanta los pétalos de la primera capa.', { c: C.v, a: A.der }),
        st('flor8', 'Levanta la segunda y la tercera capa con cuidado.', { i: 'open' })
      ]
    },

    lirio: {
      nombre: 'Lirio',
      inicio: 'base-agua',
      frame: [0, 0, 1, 1],
      resumen: 'Petal fold sobre la base de agua y pétalos que se enroscan con un lápiz.',
      ops: [
        st('baseAgua', 'Haz una base de bomba de agua y colócala con la abertura hacia arriba.', { i: 'open' }),
        st('baseAgua', 'Dobla las dos solapas inferiores hacia la punta.', { c: C.d1, a: A.diag }),
        st('baseAve', 'Desdobla y abre cada solapa aplastándola (petal fold).', { i: 'open' }),
        st('baseAve', 'Repite el petal fold por detrás.', { c: C.h75, a: A.arriba }),
        st('lirio', 'Dobla las puntas inferiores hacia el centro.', { c: C.h80, a: A.arriba }),
        st('lirio', 'Abre los pétalos y enróllalos con un lápiz.', { i: 'open' })
      ]
    },

    'flor-simple': {
      nombre: 'Flor simple',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Base cuadrada, dos solapas y pétalos que se abren hacia afuera.',
      ops: [
        st('cuadrado', 'Marca las diagonales y las líneas medias; desdobla.', { c: C.d1, a: A.diag }),
        st('baseCuadrada', 'Colapsa el papel en base cuadrada.', { i: 'open' }),
        st('baseCuadrada', 'Dobla las dos solapas inferiores hacia la punta.', { c: C.h75, a: A.arriba }),
        st('flor8', 'Abre los pétalos hacia afuera con los dedos.', { i: 'open' }),
        st('flor8', 'Dobla un tallo con un rectángulo verde y pégalo.', { i: 'spark' })
      ]
    },

    /* ---------------- AVIACIÓN ---------------- */

    'avion-dardo': {
      nombre: 'Avión dardo',
      inicio: 'rect',
      frame: [0, 0, 1, 1],
      resumen: 'El avión de punta fina: dos vueltas de esquinas al centro y alas abajo.',
      ops: [
        st('rect', 'Usa una hoja A4 vertical. Dobla por la mitad a lo largo y desdobla.', { c: C.v, a: A.izq }),
        st('rectPuntas', 'Dobla las dos esquinas superiores al centro.', { c: C.d2, a: A.diag2 }),
        st('rectCasa', 'Dobla el triángulo que se formó hacia abajo.', { c: [[0.2, 0.32], [0.8, 0.32]], a: A.abajo }),
        st('rectCasa', 'Dobla otra vez las dos esquinas superiores al centro.', { c: C.d2, a: A.diag2 }),
        st('rectFold', 'Dobla la punta de abajo hacia arriba para fijar el cuerpo.', { c: C.h85, a: A.arriba }),
        st('avion', 'Dobla por la mitad, con las alas hacia afuera.', { i: 'flip' }),
        st('avionAlas', 'Baja las alas en diagonal y ajusta los alerones.', { i: 'open' })
      ]
    },

    'avion-planeador': {
      nombre: 'Avión planeador',
      inicio: 'rect',
      frame: [0, 0, 1, 1],
      resumen: 'Alas anchas y un pequeño pliegue en las puntas para que planee.',
      ops: [
        st('rect', 'Dobla la hoja A4 por la mitad a lo largo y desdobla.', { c: C.v, a: A.izq }),
        st('rectPuntas', 'Dobla las esquinas superiores al centro.', { c: C.d2, a: A.diag2 }),
        st('rectCasa', 'Baja el triángulo superior.', { c: [[0.2, 0.32], [0.8, 0.32]], a: A.abajo }),
        st('rectCasa', 'Dobla las esquinas superiores al centro otra vez.', { c: C.d2, a: A.diag2 }),
        st('avion', 'Dobla por la mitad y baja las alas.', { i: 'flip' }),
        st('avionAlas', 'Haz un pequeño pliegue en las puntas de las alas para que planee.', { c: C.v25, a: A.abajo }),
        st('avionAlas', 'Ajusta las alas en V y prueba el vuelo.', { i: 'open' })
      ]
    },

    barco: {
      nombre: 'Barco de papel',
      inicio: 'rect',
      frame: [0, 0, 1, 1],
      resumen: 'El barco clásico: esquinas al centro, tiras arriba y dos aperturas.',
      ops: [
        st('rect', 'Dobla la hoja por la mitad de arriba a abajo.', { c: C.h, a: A.arriba }),
        st('rectCasa', 'Dobla las dos esquinas superiores al centro, dejando una tira abajo.', { c: C.d2, a: A.diag2 }),
        st('rectCasa', 'Sube la tira inferior por delante y por detrás.', { c: C.h88, a: A.arriba }),
        st('cuadrado', 'Abre la figura desde abajo y aplánala en un cuadrado.', { i: 'open' }),
        st('mitad', 'Sube las dos puntas inferiores hacia arriba, una por cada lado.', { c: C.h85, a: A.arriba }),
        st('cuadrado', 'Abre otra vez desde abajo y aplana.', { i: 'open' }),
        st('barco', 'Tira de las dos puntas superiores hacia afuera para formar el barco.', { c: C.v, a: A.der }),
        st('barco', 'Abre la base y ajusta el casco.', { i: 'open' })
      ]
    },

    velero: {
      nombre: 'Velero',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Un triángulo con casco y vela: cinco dobleces y queda de pie.',
      ops: [
        st('tri', 'Dobla el cuadrado por la diagonal y coloca el triángulo con la punta arriba.', { c: C.d1, a: A.diag }),
        st('cometa', 'Dobla la punta de abajo hacia arriba para el casco.', { c: C.h70, a: A.abajo }),
        st('velero', 'Dobla la punta superior hacia abajo para la vela.', { c: C.h35, a: A.abajo }),
        st('velero', 'Voltea y dobla la base para que se sostenga.', { i: 'flip' }),
        st('velero', 'Abre la vela y ajusta el casco.', { i: 'open' })
      ]
    },

    yate: {
      nombre: 'Yate',
      inicio: 'rombo',
      frame: [0, 0, 1, 1],
      resumen: 'Casco ancho y cabina: el yate se arma desde un rombo.',
      ops: [
        st('rombo', 'Con el papel en rombo, dobla la punta derecha a la izquierda y desdobla.', { c: C.v, a: A.izq }),
        st('cometa', 'Lleva los bordes superiores a la línea central.', { c: C.h40, a: A.abajo }),
        st('yate', 'Dobla la punta de abajo hacia arriba.', { c: C.h70, a: A.arriba }),
        st('yate', 'Voltea y dobla la base para formar el casco.', { i: 'flip' }),
        st('yate', 'Abre la vela y ajusta el conjunto.', { i: 'open' })
      ]
    },

    /* ---------------- JUGUETES ---------------- */

    sombrero: {
      nombre: 'Sombrero de papel',
      inicio: 'rect',
      frame: [0, 0, 1, 1],
      resumen: 'El gorro de periódico: esquinas al centro y dos tiras que forman el ala.',
      ops: [
        st('hatFold', 'Dobla el rectángulo por la mitad de arriba a abajo.', { c: [[0.02, 0.44], [0.98, 0.44]], a: [[0.5, 0.3], [0.5, 0.56]] }),
        st('hatFold', 'Marca el centro doblando la derecha sobre la izquierda; desdobla.', { c: C.v, a: A.izq }),
        st('hatCasa', 'Baja las dos esquinas superiores al centro, como una casa.', { c: C.v, a: [[0.26, 0.3], [0.44, 0.44]] }),
        st('hatCasa', 'Sube la tira de abajo por delante.', { c: [[0.2, 0.55], [0.8, 0.55]], a: [[0.5, 0.66], [0.5, 0.52]] }),
        st('hatCasa', 'Voltea y sube la otra tira.', { i: 'flip' }),
        st('sombrero', 'Abre el sombrero y ajusta el ala.', { i: 'open' })
      ]
    },

    samurai: {
      nombre: 'Casco samurái',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Un triángulo con dos cuernos laterales, el casco de los guerreros.',
      ops: [
        st('tri', 'Dobla el cuadrado por la diagonal.', { c: C.d1, a: A.diag }),
        st('triPuntas', 'Dobla las dos esquinas de la base hasta la punta.', { c: C.h80, a: A.arriba }),
        st('triPuntas', 'Baja las dos puntas superiores.', { c: C.h20, a: A.abajo }),
        st('samurai', 'Sube la solapa inferior derecha.', { c: C.v, a: A.der }),
        st('samurai', 'Dobla la punta de esa solapa hacia afuera para el cuerno.', { c: C.v75, a: A.der }),
        st('samurai', 'Repite al otro lado y abre el casco.', { i: 'open' })
      ]
    },

    corona: {
      nombre: 'Corona',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Cinco puntas desde un cuadrado: corona de rey en pocos minutos.',
      ops: [
        st('tri', 'Dobla el cuadrado por la diagonal y desdobla.', { c: C.d1, a: A.diag }),
        st('cometa', 'Dobla la punta de abajo hasta el centro.', { c: C.h70, a: A.arriba }),
        st('corona', 'Dobla las dos esquinas inferiores hacia arriba.', { c: C.h70, a: A.arriba }),
        st('corona', 'Voltea y dobla la base para que se sostenga.', { i: 'flip' }),
        st('corona', 'Abre las puntas de la corona.', { i: 'open' })
      ]
    },

    molinete: {
      nombre: 'Molinete',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Cuatro aspas de papel y un alfiler: el molinete gira con el viento.',
      ops: [
        st('cuadrado', 'Dobla el cuadrado en las dos diagonales y desdobla.', { c: C.d1, a: A.diag }),
        st('cuadrado', 'Haz cuatro cortes desde cada esquina hacia el centro, sin llegar.', { i: 'cut' }),
        st('molinete', 'Dobla una punta de cada triángulo hacia el centro, alternando.', { c: C.v, a: A.der }),
        st('molinete', 'Ensarta las cuatro puntas en el centro con un alfiler.', { i: 'spark' })
      ]
    },

    /* ---------------- CAJAS ---------------- */

    'caja-masu': {
      nombre: 'Caja masu',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'La caja japonesa de esquinas al centro y paredes que se levantan.',
      ops: [
        st('cuadrado', 'Marca las dos líneas medias y las dos diagonales.', { c: C.v, a: A.der }),
        st('blintz', 'Lleva las cuatro esquinas al centro.', { c: C.v, a: A.der }),
        st('blintz', 'Dobla los bordes superior e inferior al centro y desdobla.', { c: C.h, a: A.abajo }),
        st('caja', 'Abre las solapas laterales y levanta las paredes.', { i: 'open' }),
        st('caja', 'Dobla las puntas hacia adentro para asegurar las esquinas.', { i: 'spark' })
      ]
    },

    'caja-estrella': {
      nombre: 'Caja estrella',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Una caja con tapa de puntas de estrella, hecha con dos hojas.',
      ops: [
        st('cuadrado', 'Marca las líneas medias y las diagonales.', { c: C.h, a: A.abajo }),
        st('blintz', 'Lleva las cuatro esquinas al centro.', { c: C.v, a: A.der }),
        st('blintz2', 'Voltea y vuelve a llevar las esquinas al centro.', { i: 'flip' }),
        st('blintz2', 'Dobla los bordes hacia el centro para marcar y desdobla.', { c: C.h, a: A.abajo }),
        st('caja', 'Abre la caja y levanta los pétalos.', { i: 'open' }),
        st('estrella', 'Ajusta las puntas de estrella y la tapa.', { i: 'spark' })
      ]
    },

    /* ---------------- DECORACIÓN ---------------- */

    estrella: {
      nombre: 'Estrella',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Dos vueltas de esquinas al centro y cinco puntas que se abren.',
      ops: [
        st('cuadrado', 'Dobla el cuadrado por la mitad y luego en cuartos; desdobla.', { c: C.h, a: A.abajo }),
        st('blintz', 'Dobla las esquinas hacia el centro (base blintz).', { c: C.v, a: A.der }),
        st('blintz2', 'Voltea y dobla las esquinas al centro otra vez.', { i: 'flip' }),
        st('estrella', 'Dobla las puntas hacia afuera para formar la estrella.', { c: C.v, a: A.der }),
        st('estrella', 'Ajusta los picos con los dedos.', { i: 'spark' })
      ]
    },

    corazon: {
      nombre: 'Corazón',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Medio cuadrado, esquinas redondeadas y un pliegue hacia atrás.',
      ops: [
        st('cuadrado', 'Dobla el cuadrado por la mitad y desdobla.', { c: C.h, a: A.abajo }),
        st('mitad', 'Dobla el borde inferior hasta la línea central.', { c: C.h70, a: A.arriba }),
        st('mitad', 'Dobla las esquinas inferiores hacia arriba.', { c: C.v, a: A.arriba }),
        st('corazon', 'Dobla las puntas hacia adentro para redondear.', { c: C.v25, a: A.der }),
        st('corazon', 'Dobla la parte superior hacia atrás y ajusta el corazón.', { i: 'flip' })
      ]
    },

    'corazon-alas': {
      nombre: 'Corazón con alas',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Corazón central con dos alas dobladas hacia afuera.',
      ops: [
        st('cuadrado', 'Marca las líneas medias.', { c: C.v, a: A.der }),
        st('mitad', 'Dobla los bordes superior e inferior al centro.', { c: C.h, a: A.abajo }),
        st('corazon', 'Dobla las esquinas hacia el centro para formar el corazón.', { c: C.v, a: A.der }),
        st('alas', 'Dobla las alas hacia afuera.', { c: C.v, a: A.izq }),
        st('alas', 'Ajusta y abre las alas.', { i: 'open' })
      ]
    },

    marcapaginas: {
      nombre: 'Marcapáginas corazón',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Un corazón plano que se engancha en la esquina del libro.',
      ops: [
        st('cuadrado', 'Dobla el cuadrado por la diagonal y desdobla.', { c: C.d1, a: A.diag }),
        st('tri', 'Lleva la esquina superior al centro.', { c: C.h30, a: A.abajo }),
        st('cometa', 'Dobla las dos esquinas laterales hacia arriba.', { c: C.v, a: A.arriba }),
        st('marcapaginas', 'Dobla la punta inferior hacia arriba y mete las solapas.', { c: C.h80, a: A.arriba }),
        st('marcapaginas', 'Ajusta el corazón y colócalo en la esquina de tu libro.', { i: 'spark' })
      ]
    },

    arbol: {
      nombre: 'Árbol de Navidad',
      inicio: 'cuadrado',
      frame: [0, 0, 1, 1],
      resumen: 'Tres triángulos superpuestos: un abeto de papel para el árbol.',
      ops: [
        st('tri', 'Dobla el cuadrado por la diagonal y coloca el triángulo con la punta arriba.', { c: C.d1, a: A.diag }),
        st('cometa', 'Lleva los bordes laterales a la línea central.', { c: C.v, a: A.der }),
        st('arbol', 'Voltea y dobla las puntas laterales hacia adentro.', { i: 'flip' }),
        st('arbol', 'Dobla la base para que el árbol se sostenga.', { c: C.h85, a: A.abajo }),
        st('arbol', 'Haz varios tamaños y forma un bosque.', { i: 'spark' })
      ]
    },

    /* ---------------- DIAGRAMAS SIMULADOS ---------------- */

    comecocos: {
      nombre: 'Comecocos',
      inicio: 'cuadrado',
      resumen: 'El clásico juego de papel para hacer preguntas y adivinar respuestas.',
      ops: [
        foldTo([0, 0], [0.5, 0.5], 'Dobla la esquina superior izquierda al centro.'),
        foldTo([1, 0], [0.5, 0.5], 'Dobla la esquina superior derecha al centro.'),
        foldTo([1, 1], [0.5, 0.5], 'Dobla la esquina inferior derecha al centro.'),
        foldTo([0, 1], [0.5, 0.5], 'Dobla la esquina inferior izquierda al centro.'),
        flip('Da vuelta el papel. Ahora trabajas por el otro lado.'),
        foldTo([0.5, 0], [0.5, 0.5], 'Lleva el borde de arriba al centro.'),
        foldTo([1, 0.5], [0.5, 0.5], 'Lleva el borde derecho al centro.'),
        foldTo([0.5, 1], [0.5, 0.5], 'Lleva el borde de abajo al centro.'),
        foldTo([0, 0.5], [0.5, 0.5], 'Lleva el borde izquierdo al centro.'),
        fold([0, 0.5], [1, 0.5], '+', 'Dobla por la mitad hacia arriba.'),
        manual('open', 'Abre los cuatro bolsillos con los dedos.', 'Mete los pulgares y los índices en las solapas y ábrelo como una boca.')
      ]
    },

    flor8: {
      nombre: 'Flor de 8 pétalos',
      inicio: 'cuadrado',
      resumen: 'Una flor plana de ocho pétalos que se abre como un abanico.',
      ops: [
        foldTo([0, 0], [0.5, 0.5], 'Dobla la esquina superior izquierda al centro.'),
        foldTo([1, 0], [0.5, 0.5], 'Dobla la esquina superior derecha al centro.'),
        foldTo([1, 1], [0.5, 0.5], 'Dobla la esquina inferior derecha al centro.'),
        foldTo([0, 1], [0.5, 0.5], 'Dobla la esquina inferior izquierda al centro.'),
        flip('Da vuelta el papel.'),
        foldTo([0.5, 0], [0.5, 0.5], 'Lleva el borde de arriba al centro.'),
        foldTo([1, 0.5], [0.5, 0.5], 'Lleva el borde derecho al centro.'),
        foldTo([0.5, 1], [0.5, 0.5], 'Lleva el borde de abajo al centro.'),
        foldTo([0, 0.5], [0.5, 0.5], 'Lleva el borde izquierdo al centro.'),
        { t: 'state', icons: 'open', txt: 'Abre los ocho pétalos hacia afuera.', facets: flor() }
      ]
    },

    sobre: {
      nombre: 'Sobre',
      inicio: 'cuadrado',
      resumen: 'Un sobre cuadrado de una sola hoja, sin tijeras ni pegamento.',
      ops: [
        fold([0, 0.75], [1, 0.75], '+', 'Sube el borde de abajo hasta el centro.'),
        fold([0, 0.25], [1, 0.25], '-', 'Baja el borde de arriba hasta el centro.'),
        fold([0.25, 0], [0.25, 1], '+', 'Entra el borde izquierdo hasta el centro.'),
        fold([0.75, 0], [0.75, 1], '-', 'Entra el borde derecho hasta el centro.')
      ]
    },

    bomba: {
      nombre: 'Bomba de agua',
      inicio: 'base-agua',
      resumen: 'El globo de papel que se infla soplando por un extremo.',
      ops: [
        foldTo([0.06, 0.14], [0.5, 0.96], 'Lleva la esquina izquierda al vértice de abajo.'),
        foldTo([0.94, 0.14], [0.5, 0.96], 'Lleva la esquina derecha al vértice de abajo.'),
        flip('Da vuelta el papel sin desarmar los dobleces.'),
        foldTo([0.06, 0.14], [0.5, 0.96], 'Lleva la esquina izquierda al vértice.'),
        foldTo([0.94, 0.14], [0.5, 0.96], 'Lleva la esquina derecha al vértice.'),
        { t: 'state', icons: 'inflate', txt: 'Sopla con fuerza por el orificio para inflarla.', facets: cubo() }
      ]
    },

    zorro: {
      nombre: 'Zorro',
      inicio: 'tri',
      resumen: 'Una cara de zorro con orejas puntiagudas y hocico.',
      ops: [
        foldTo([0, 0.5], [0.5, 0], 'Dobla la esquina izquierda hasta el vértice de arriba.'),
        foldTo([1, 0.5], [0.5, 0], 'Dobla la esquina derecha hasta el mismo vértice.'),
        foldTo([0.5, 0], [0.5, 0.25], 'Baja la punta de arriba para formar la frente y las orejas.'),
        foldTo([0.5, 0.5], [0.5, 0.36], 'Sube la punta de abajo para formar el hocico.'),
        manual('spark', 'Dibuja los ojos y la nariz.', 'Usa un lápiz: dos ojos rasgados y un punto para la nariz.')
      ]
    }
  };

  return DIAGRAMAS;
});
