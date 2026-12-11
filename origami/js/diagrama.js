/* ============================================================
   Origami — motor de diagramas
   Simula dobleces planos sobre polígonos y dibuja el estado del
   papel con la línea de doblez y la flecha del movimiento.
   Sin dependencias; funciona en el navegador y en Node.
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Diagrama = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var EPS = 1e-7;

  /* ---------- geometría ---------- */

  function area(poly) {
    var a = 0;
    for (var i = 0, n = poly.length; i < n; i++) {
      var p = poly[i], q = poly[(i + 1) % n];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return a / 2;
  }

  function centroid(poly) {
    var a = area(poly), cx = 0, cy = 0;
    if (Math.abs(a) < EPS) {
      for (var i = 0; i < poly.length; i++) { cx += poly[i][0]; cy += poly[i][1]; }
      return [cx / poly.length, cy / poly.length];
    }
    for (var j = 0, n = poly.length; j < n; j++) {
      var p = poly[j], q = poly[(j + 1) % n];
      var f = p[0] * q[1] - q[0] * p[1];
      cx += (p[0] + q[0]) * f;
      cy += (p[1] + q[1]) * f;
    }
    return [cx / (6 * a), cy / (6 * a)];
  }

  function cross(a, b, p) {
    return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  }

  function reflect(p, a, b) {
    var vx = b[0] - a[0], vy = b[1] - a[1];
    var t = ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy);
    var px = a[0] + t * vx, py = a[1] + t * vy;
    return [2 * px - p[0], 2 * py - p[1]];
  }

  function clean(poly) {
    var out = [];
    for (var i = 0; i < poly.length; i++) {
      var p = poly[i];
      var q = out.length ? out[out.length - 1] : null;
      if (!q || Math.abs(p[0] - q[0]) > 1e-6 || Math.abs(p[1] - q[1]) > 1e-6) out.push(p);
    }
    while (out.length > 1) {
      var f = out[0], l = out[out.length - 1];
      if (Math.abs(f[0] - l[0]) < 1e-6 && Math.abs(f[1] - l[1]) < 1e-6) out.pop();
      else break;
    }
    // Quita vértices colineales para que el trazo quede limpio.
    var res = [];
    for (var j = 0; j < out.length; j++) {
      var p0 = out[(j - 1 + out.length) % out.length];
      var p1 = out[j];
      var p2 = out[(j + 1) % out.length];
      if (Math.abs(cross(p0, p2, p1)) > 1e-9) res.push(p1);
    }
    return res.length >= 3 ? res : [];
  }

  function clipHalf(poly, a, b, keepSign) {
    var out = [], n = poly.length;
    if (!n) return out;
    var d = poly.map(function (p) { return cross(a, b, p) * keepSign; });
    var inside = function (i) { return d[i] >= -EPS; };

    for (var i = 0; i < n; i++) {
      var j = (i - 1 + n) % n;
      var p = poly[i], q = poly[j];
      if (inside(i)) {
        if (!inside(j)) out.push(hit(q, p, d[j], d[i]));
        out.push(p);
      } else if (inside(j)) {
        out.push(hit(q, p, d[j], d[i]));
      }
    }
    return clean(out);
  }

  function hit(q, p, dq, dp) {
    var t = dq / (dq - dp || 1e-12);
    return [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t];
  }

  /* ---------- estados de papel ---------- */

  function facet(poly, side, z) {
    return { p: poly, side: side || 0, z: z || 0 };
  }

  function square(w, h) {
    return [facet([[0, 0], [w || 1, 0], [w || 1, h || 1], [0, h || 1]], 0, 0)];
  }

  var MAX = 0.72;
  function split(poly, a, b, side, z) {
    var p1 = clipHalf(poly, a, b, 1);
    var p2 = clipHalf(poly, a, b, -1);
    var out = [];
    if (p1.length >= 3) out.push(facet(p1, side, z));
    if (p2.length >= 3) out.push(facet(p2, side, z));
    return out;
  }

  function initialState(kind) {
    switch (kind) {
      case 'rect':
        // Hoja A4 vertical: cabe dentro del marco 0..1 de los esquemas.
        return [facet([[0.17, 0], [0.83, 0], [0.83, 1], [0.17, 1]], 0, 0)];
      case 'rect-v':
        return square(1, 1.414);
      case 'rombo':
        return [facet([[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]], 0, 0)];
      case 'tri':
        // Triángulo rectángulo isósceles: mitad de un cuadrado cortado por
        // la diagonal. Así los dobleces de esquina a vértice son válidos.
        return [facet([[0, 0.5], [0.5, 0], [1, 0.5]], 0, 0)];
      case 'cometa':
        return [facet([[0.5, 0], [0.96, 0.42], [0.5, 1], [0.04, 0.42]], 0, 0)];
      case 'blintz': {
        var c = 0.5;
        return [
          facet([[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], 0, 0),
          facet([[0.5, 0], [1, 0], [1, 0.5], [0.5, 0.5]], 0, 1),
          facet([[1, 0.5], [1, 1], [0.5, 1], [0.5, 0.5]], 0, 2),
          facet([[0.5, 0.5], [0.5, 1], [0, 1], [0, 0.5]], 0, 3)
        ];
      }
      case 'base-cuadrada':
        return [
          facet([[0.5, 0.02], [0.06, 0.5], [0.5, 0.5]], 1, 0),
          facet([[0.06, 0.5], [0.5, 0.98], [0.5, 0.5]], 1, 1),
          facet([[0.5, 0.98], [0.94, 0.5], [0.5, 0.5]], 1, 2),
          facet([[0.94, 0.5], [0.5, 0.02], [0.5, 0.5]], 1, 3)
        ];
      case 'base-agua':
        return [
          facet([[0.5, 0.96], [0.06, 0.14], [0.5, 0.14]], 1, 0),
          facet([[0.5, 0.96], [0.5, 0.14], [0.94, 0.14]], 1, 1),
          facet([[0.5, 0.14], [0.06, 0.14], [0.28, 0.5]], 0, 2),
          facet([[0.5, 0.14], [0.72, 0.5], [0.94, 0.14]], 0, 3)
        ];
      case 'base-ave':
        return [
          facet([[0.5, 0.02], [0.12, 0.46], [0.5, 0.5]], 1, 0),
          facet([[0.5, 0.02], [0.5, 0.5], [0.88, 0.46]], 1, 1),
          facet([[0.12, 0.46], [0.34, 0.98], [0.5, 0.78], [0.5, 0.5]], 1, 2),
          facet([[0.88, 0.46], [0.5, 0.5], [0.5, 0.78], [0.66, 0.98]], 1, 3)
        ];
      default:
        return square(1, 1);
    }
  }

  function cloneFacets(fs) {
    return fs.map(function (f) { return { p: f.p.map(function (p) { return p.slice(); }), side: f.side, z: f.z }; });
  }

  function bounds(fs) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    fs.forEach(function (f) {
      f.p.forEach(function (p) {
        if (p[0] < minX) minX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] > maxY) maxY = p[1];
      });
    });
    return { minX: minX, minY: minY, maxX: maxX, maxY: maxY };
  }

  /* ---------- operaciones ---------- */

  var OP_CACHE = {};
  function prep(op) {
    if (!op || op.t !== 'foldTo') return op;
    if (op._p) return op._p;
    var from = op.from, to = op.to;
    var mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2;
    var dx = to[0] - from[0], dy = to[1] - from[1];
    var a = [mx - dy, my + dx];
    var b = [mx + dy, my - dx];
    var side = cross(a, b, from) > 0 ? '+' : '-';
    var res = { t: 'fold', a: a, b: b, side: side, titulo: op.titulo, txt: op.txt, nota: op.nota, layer: op.layer };
    op._p = res;
    return res;
  }

  function applyFold(state, raw) {
    var op = prep(raw);
    var a = op.a, b = op.b;
    var foldSign = op.side === '-' ? -1 : 1;
    var maxZ = -Infinity, minZ = Infinity;
    state.forEach(function (f) {
      if (f.z > maxZ) maxZ = f.z;
      if (f.z < minZ) minZ = f.z;
    });

    var movingBefore = [];
    var next = [];
    var above = op.layer === 'bottom' ? minZ - 1 : maxZ + 1;
    var step = op.layer === 'bottom' ? -1 : 1;
    var k = 0;

    state.forEach(function (f) {
      var keep = clipHalf(f.p, a, b, -foldSign);
      if (keep.length >= 3) next.push(facet(keep, f.side, f.z));

      var mov = clipHalf(f.p, a, b, foldSign);
      if (mov.length < 3) return;
      if (op.layer === 'top' && f.z < maxZ - 1) return;
      if (op.layer === 'bottom' && f.z > minZ + 1) return;

      movingBefore.push(mov);
      var ref = mov.map(function (p) { return reflect(p, a, b); });
      next.push(facet(clean(ref), f.side ? 0 : 1, above + step * (k++)));
    });

    return { facets: next, movingBefore: movingBefore };
  }

  function transform(state, fn) {
    return state.map(function (f) {
      return facet(f.p.map(fn), f.side, f.z);
    });
  }

  function applyOp(state, raw) {
    if (!raw) return state;
    var op = prep(raw);
    if (op.t === 'fold') return applyFold(state, op).facets;
    if (op.t === 'flip') {
      var b = bounds(state);
      var midX = (b.minX + b.maxX) / 2;
      return transform(state, function (p) { return [2 * midX - p[0], p[1]]; })
        .map(function (f) { return facet(f.p, f.side ? 0 : 1, f.z); });
    }
    if (op.t === 'rotate') {
      var bb = bounds(state);
      var cx = (bb.minX + bb.maxX) / 2, cy = (bb.minY + bb.maxY) / 2;
      var r = (op.deg || 90) * Math.PI / 180;
      var cos = Math.cos(r), sin = Math.sin(r);
      return transform(state, function (p) {
        var x = p[0] - cx, y = p[1] - cy;
        return [cx + x * cos - y * sin, cy + x * sin + y * cos];
      });
    }
    if (op.t === 'cut') {
      var sign = op.side === '-' ? -1 : 1;
      var out = [];
      state.forEach(function (f) {
        var keep = clipHalf(f.p, op.a, op.b, sign);
        if (keep.length >= 3) out.push(facet(keep, f.side, f.z));
      });
      return out;
    }
    if (op.t === 'state' && op.facets) {
      return cloneFacets(op.facets);
    }
    return state;
  }

  function buildFacets(model, upto) {
    var state = model.facets ? cloneFacets(model.facets) : initialState(model.inicio || 'cuadrado');
    var ops = model.ops || [];
    for (var i = 0; i < upto && i < ops.length; i++) state = applyOp(state, ops[i]);
    return state;
  }

  /* ---------- dibujo ---------- */

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* Encuadra un rectángulo fijo (x0, y0, x1, y1). Así el papel conserva su
     tamaño relativo entre pasos en vez de estirarse hasta llenar el lienzo. */
  function frameMapper(frame, size, pad) {
    var w = Math.max(frame[2] - frame[0], 0.2), h = Math.max(frame[3] - frame[1], 0.2);
    var s = (size - pad * 2) / Math.max(w, h);
    var ox = (size - w * s) / 2 - frame[0] * s;
    var oy = (size - h * s) / 2 - frame[1] * s;
    return {
      s: s,
      x: function (p) { return ox + p[0] * s; },
      y: function (p) { return oy + p[1] * s; },
      pt: function (p) { return [ox + p[0] * s, oy + p[1] * s]; }
    };
  }

  function mapper(fs, size, pad) {
    var b = bounds(fs);
    return frameMapper([b.minX, b.minY, b.maxX, b.maxY], size, pad);
  }

  function paperSvg(facets, opts) {
    var size = opts.size || 100;
    var pad = opts.pad == null ? 9 : opts.pad;
    var m = opts.m || mapper(facets, size, pad);
    var front = opts.front || '#cf4b34';
    var back = opts.back || '#f4e7cd';
    var ink = opts.ink || '#2b251f';

    var sorted = facets.slice().sort(function (a, b) { return a.z - b.z; });
    var body = sorted.map(function (f) {
      var d = f.p.map(function (p, i) {
        var q = m.pt(p);
        return (i ? 'L' : 'M') + q[0].toFixed(2) + ' ' + q[1].toFixed(2);
      }).join('');
      var fill = f.side ? back : front;
      return '<path d="' + d + 'Z" fill="' + fill + '" stroke="' + ink +
        '" stroke-width="' + (opts.stroke || 0.55) + '" stroke-linejoin="round" stroke-opacity=".55"/>';
    }).join('');

    return '<g filter="url(#origamiShadow)">' + body + '</g>';
  }

  function lineSvg(a, b, opts) {
    var m = opts.m;
    var p = m.pt(a), q = m.pt(b);
    return '<line x1="' + p[0].toFixed(2) + '" y1="' + p[1].toFixed(2) +
      '" x2="' + q[0].toFixed(2) + '" y2="' + q[1].toFixed(2) +
      '" stroke="' + (opts.ink || '#2b251f') + '" stroke-width="' + (opts.width || 0.75) +
      '" stroke-linecap="round" stroke-dasharray="' + (opts.dash || 2.4) + ' ' + (opts.gap || 2) +
      '" opacity="' + (opts.opacity == null ? 0.85 : opts.opacity) + '"/>';
  }

  /* Recorta una recta al rectángulo del papel (con un pequeño margen) para
     que la línea de doblez no se pierda fuera de la figura. */
  function extendToBounds(a, b, fs, margin) {
    var bb = bounds(fs);
    margin = margin == null ? 0.04 : margin;
    var dx = b[0] - a[0], dy = b[1] - a[1];
    var t0 = -Infinity, t1 = Infinity;
    function axis(p, d, lo, hi) {
      if (Math.abs(d) < 1e-9) return p >= lo && p <= hi;
      var u = (lo - p) / d, v = (hi - p) / d;
      if (u > v) { var tmp = u; u = v; v = tmp; }
      if (u > t0) t0 = u;
      if (v < t1) t1 = v;
      return true;
    }
    var okX = axis(a[0], dx, bb.minX - margin, bb.maxX + margin);
    var okY = axis(a[1], dy, bb.minY - margin, bb.maxY + margin);
    if (!okX || !okY || t0 > t1) return [a, b];
    return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]];
  }

  function arrowSvg(from, to, m, ink, k) {
    k = k || 1;
    var p = m.pt(from), q = m.pt(to);
    var dx = q[0] - p[0], dy = q[1] - p[1];
    var len = Math.hypot(dx, dy);
    if (len < 4) return '';
    var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    var nx = -dy / len, ny = dx / len;
    var bend = Math.min(16 * k, len * 0.26);
    var cx = mx + nx * bend, cy = my + ny * bend;
    // Flecha ligeramente recortada para que la punta no quede bajo el ala.
    var t = 0.9;
    var ex = (1 - t) * (1 - t) * p[0] + 2 * (1 - t) * t * cx + t * t * q[0];
    var ey = (1 - t) * (1 - t) * p[1] + 2 * (1 - t) * t * cy + t * t * q[1];
    var ang = Math.atan2(ey - cy, ex - cx);
    var size = 5.6 * k;
    var head = [
      [ex, ey],
      [ex - size * Math.cos(ang - 0.42), ey - size * Math.sin(ang - 0.42)],
      [ex - size * Math.cos(ang + 0.42), ey - size * Math.sin(ang + 0.42)]
    ].map(function (v) { return v[0].toFixed(2) + ',' + v[1].toFixed(2); }).join(' ');

    return '<path d="M' + p[0].toFixed(2) + ' ' + p[1].toFixed(2) + ' Q' + cx.toFixed(2) + ' ' +
      cy.toFixed(2) + ' ' + ex.toFixed(2) + ' ' + ey.toFixed(2) +
      '" fill="none" stroke="' + ink + '" stroke-width="' + (1.05 * k).toFixed(2) +
      '" stroke-linecap="round" opacity=".9"/>' +
      '<polygon points="' + head + '" fill="' + ink + '" opacity=".9"/>';
  }

  function iconSvg(name, m, ink) {
    var c = [50, 50];
    var out = '';
    if (name === 'flip') {
      out += '<path d="M30 42a20 20 0 0 1 34-11" fill="none" stroke="' + ink + '" stroke-width="1.5" stroke-linecap="round"/>' +
        '<polygon points="64,26 69,35 59,34" fill="' + ink + '"/>' +
        '<path d="M70 58a20 20 0 0 1-34 11" fill="none" stroke="' + ink + '" stroke-width="1.5" stroke-linecap="round"/>' +
        '<polygon points="36,74 31,65 41,66" fill="' + ink + '"/>';
    } else if (name === 'rotate') {
      out += '<path d="M30 50a20 20 0 1 1 7 15" fill="none" stroke="' + ink + '" stroke-width="1.5" stroke-linecap="round"/>' +
        '<polygon points="34,70 26,72 31,63" fill="' + ink + '"/>';
    } else if (name === 'inflate') {
      out += '<path d="M50 78c-4-16-16-24-16-38a16 16 0 0 1 32 0c0 14-12 22-16 38Z" fill="none" stroke="' + ink + '" stroke-width="1.5"/>' +
        '<path d="M50 78v8M42 84l8 4 8-4" fill="none" stroke="' + ink + '" stroke-width="1.4" stroke-linecap="round"/>';
    } else if (name === 'cut') {
      out += '<circle cx="38" cy="66" r="5" fill="none" stroke="' + ink + '" stroke-width="1.4"/>' +
        '<circle cx="50" cy="72" r="5" fill="none" stroke="' + ink + '" stroke-width="1.4"/>' +
        '<path d="M41 62 64 30M52 68 66 40" stroke="' + ink + '" stroke-width="1.4" stroke-linecap="round"/>';
    } else if (name === 'open') {
      out += '<path d="M28 60c0-12 8-20 22-20 6 0 11 2 15 5l7-6v18H54l6-6c-3-2-6-3-10-3-9 0-14 5-14 12Z" fill="none" stroke="' + ink + '" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<path d="M32 74h36" stroke="' + ink + '" stroke-width="1.2" stroke-dasharray="2 2" opacity=".6"/>';
    } else {
      out += '<path d="M50 26l4.6 12.4L68 43l-13.4 4.6L50 60l-4.6-12.4L32 43l13.4-4.6Z" fill="none" stroke="' + ink + '" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<circle cx="64" cy="62" r="2.2" fill="' + ink + '"/><circle cx="38" cy="64" r="1.6" fill="' + ink + '"/>';
    }
    return out;
  }

  function svgOpen(size) {
    return '<svg class="diagrama-svg" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-hidden="true">' +
      '<defs><filter id="origamiShadow" x="-20%" y="-20%" width="140%" height="140%">' +
      '<feDropShadow dx="0" dy="1.1" stdDeviation="1.4" flood-color="#3a2f24" flood-opacity=".18"/>' +
      '</filter></defs>';
  }

  var OPS = {
    fold: 'Dobla',
    flip: 'Gira el papel',
    rotate: 'Gira el papel',
    cut: 'Recorta',
    state: 'Colapsa',
    manual: 'Modela'
  };

  function stepSvg(model, index, opts) {
    opts = opts || {};
    var size = opts.size || 200;
    var k = size / 200;
    var ops = model.ops || [];
    var before = buildFacets(model, index);
    var raw = ops[index] || null;
    var op = prep(raw);
    var after = op ? applyOp(before, op) : before;
    var show = opts.result ? after : before;
    var pad = opts.pad == null ? 9 : opts.pad;
    var m = opts.frame ? frameMapper(opts.frame, size, pad) : mapper(show, size, pad);
    var out = svgOpen(size);
    out += paperSvg(show, { size: size, m: m, front: opts.front, back: opts.back, ink: opts.ink, stroke: 0.6 * k });

    if (op && op.t === 'fold') {
      var fs = show;
      var seg = extendToBounds(op.a, op.b, fs, 0);
      out += lineSvg(seg[0], seg[1], { m: m, ink: opts.ink, width: 0.75 * k, dash: 2.6 * k, gap: 2.1 * k });

      var fsign = op.side === '-' ? -1 : 1;
      var moving = [];
      before.forEach(function (f) {
        var part = clipHalf(f.p, op.a, op.b, fsign);
        if (part.length >= 3) moving.push(part);
      });
      if (moving.length) {
        var total = 0, cx = 0, cy = 0;
        moving.forEach(function (p) {
          var ar = Math.abs(area(p));
          var ce = centroid(p);
          total += ar; cx += ce[0] * ar; cy += ce[1] * ar;
        });
        if (total > 0) {
          var from = [cx / total, cy / total];
          var to = reflect(from, op.a, op.b);
          out += arrowSvg(from, to, m, opts.ink || '#2b251f', k);
        }
      }
    } else if (op && op.t === 'state' && (op.crease || op.arrow)) {
      // Esquema: el paso muestra la forma actual, la línea de doblez y la flecha.
      if (op.crease) {
        var cs = extendToBounds(op.crease[0], op.crease[1], show, 0);
        out += lineSvg(cs[0], cs[1], { m: m, ink: opts.ink, width: 0.95 * k, dash: 3.1 * k, gap: 2.4 * k, opacity: 0.95 });
      }
      if (op.arrow) out += arrowSvg(op.arrow[0], op.arrow[1], m, opts.ink || '#2b251f', k * 1.25);
      if (op.icons) {
        out += '<g opacity=".55" transform="translate(' + (size * 0.04) + ',' + (size * 0.04) + ') scale(' + (0.4 * k) + ')">' +
          iconSvg(op.icons, m, opts.ink || '#2b251f') + '</g>';
      }
    } else if (op && op.t === 'flip') {
      out += '<g opacity=".8" transform="translate(6,4) scale(.44)">' + iconSvg('flip', m, opts.ink || '#2b251f') + '</g>';
    } else if (op && op.t === 'rotate') {
      out += '<g opacity=".8" transform="translate(6,4) scale(.44)">' + iconSvg('rotate', m, opts.ink || '#2b251f') + '</g>';
    } else if (op && (op.t === 'manual' || op.t === 'state')) {
      out += '<g opacity=".5" transform="translate(6,4) scale(.44)">' + iconSvg(op.icon || (op.t === 'state' ? 'open' : 'spark'), m, opts.ink || '#2b251f') + '</g>';
    }

    out += '</svg>';
    return out;
  }

  /* Dibuja una forma suelta con línea de doblez y flecha opcionales.
     Se usa para los esquemas de los modelos que no tienen simulación. */
  function scene(facets, opts) {
    opts = opts || {};
    var size = opts.size || 200;
    var k = size / 200;
    var pad = opts.pad == null ? 9 : opts.pad;
    var m = opts.frame ? frameMapper(opts.frame, size, pad) : mapper(facets, size, pad);
    var ink = opts.ink || '#2b251f';
    var out = svgOpen(size);
    out += paperSvg(facets, { size: size, m: m, front: opts.front, back: opts.back, ink: ink, stroke: 0.6 * k });
    if (opts.crease) {
      var cs = extendToBounds(opts.crease[0], opts.crease[1], facets, 0);
      out += lineSvg(cs[0], cs[1], { m: m, ink: ink, width: 0.8 * k, dash: 2.8 * k, gap: 2.2 * k });
    }
    if (opts.arrow) out += arrowSvg(opts.arrow[0], opts.arrow[1], m, ink, k * 1.05);
    return out + '</svg>';
  }

  function stepLabel(model, index) {
    var ops = model.ops || [];
    var op = ops[index];
    if (!op) return 'Figura terminada';
    return op.titulo || OPS[op.t] || 'Paso';
  }

  return {
    initialState: initialState,
    buildFacets: buildFacets,
    stepSvg: stepSvg,
    stepLabel: stepLabel,
    scene: scene,
    _geom: { area: area, centroid: centroid, reflect: reflect, clipHalf: clipHalf, bounds: bounds }
  };
});
