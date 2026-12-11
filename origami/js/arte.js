/* ============================================================
   Origami - portadas
   Portadas: fotografías libres de Wikimedia Commons y respaldo de
   polígonos para los diagramas.
   ============================================================ */
(function (root) {
  'use strict';

  var O = root.Origami;

  function hexToRgb(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-f]{6}$/i.test(h)) return { r: 181, g: 106, b: 74 };
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }

  function toHex(c) {
    return '#' + [c.r, c.g, c.b].map(function (v) {
      var n = Math.round(Math.max(0, Math.min(255, v)));
      return n.toString(16).padStart(2, '0');
    }).join('');
  }

  function mix(a, b, t) {
    var x = hexToRgb(a), y = hexToRgb(b);
    t = Math.max(0, Math.min(1, t == null ? 0.5 : t));
    return toHex({ r: x.r + (y.r - x.r) * t, g: x.g + (y.g - x.g) * t, b: x.b + (y.b - x.b) * t });
  }

  function tint(color, amount) { return mix(color, '#fffdf7', amount); }
  function shade(color, amount) { return mix(color, '#241f1a', amount); }
  function safeColor(color) {
    var c = String(color || '#b56a4a');
    return /^#[0-9a-f]{3,6}$/i.test(c) ? c : '#b56a4a';
  }

  /* Motivos dibujados a medida para las figuras que no tienen foto. */
  function specialMotif(id, c) {
    var light = tint(c.base, 0.9);
    var pale = tint(c.base, 0.6);
    var mid = shade(c.base, 0.12);
    var dark = shade(c.base, 0.4);
    var accent = shade(c.base, 0.02);
    var st = ' stroke="' + dark + '" stroke-opacity=".28" stroke-width="1.3" stroke-linejoin="round"';

    if (id === 'corazon-alas' || id === 'marcapaginas') {
      var wings = id === 'corazon-alas'
        ? '<path d="M118 132C86 102 48 96 26 113c28 8 43 31 67 54 8-13 17-25 25-35Z" fill="' + light + '" fill-opacity=".86"' + st + '/>' +
          '<path d="M282 132c32-30 70-36 92-19-28 8-43 31-67 54-8-13-17-25-25-35Z" fill="' + light + '" fill-opacity=".86"' + st + '/>'
        : '';
      return wings +
        '<path d="M200 236C158 206 106 174 106 128c0-36 42-50 70-26l24 22 24-22c28-24 70-10 70 26 0 46-52 78-94 108Z" fill="' + pale + '"' + st + '/>' +
        '<path d="M200 124 200 236C158 206 106 174 106 128c0-36 42-50 70-26Z" fill="' + mid + '" fill-opacity=".28"/>' +
        '<path d="M200 96 214 111 200 126 186 111Z" fill="' + accent + '" fill-opacity=".55"/>';
    }

    if (id === 'arbol') {
      return '<g' + st + '>' +
        '<rect x="186" y="220" width="28" height="42" rx="3" fill="' + dark + '" fill-opacity=".75"/>' +
        '<path d="M200 34 150 116 250 116Z" fill="' + light + '"/>' +
        '<path d="M200 82 134 180 266 180Z" fill="' + pale + '"/>' +
        '<path d="M200 138 116 232 284 232Z" fill="' + mid + '" fill-opacity=".9"/>' +
        '<path d="M200 34 200 116 250 116Z" fill="' + accent + '" fill-opacity=".18"/>' +
        '</g>' +
        '<path d="M200 22 204 32 215 34 207 42 209 53 200 48 191 53 193 42 185 34 196 32Z" fill="' + accent + '"/>' +
        '<circle cx="168" cy="160" r="4" fill="' + light + '"/><circle cx="234" cy="196" r="4" fill="' + light + '"/><circle cx="196" cy="210" r="3.4" fill="' + accent + '"/>';
    }

    if (id === 'corona') {
      return '<g' + st + '>' +
        '<path d="M112 200 112 108 148 148 176 78 200 140 224 78 252 148 288 108 288 200Z" fill="' + pale + '"/>' +
        '<path d="M112 200 288 200 288 226 112 226Z" fill="' + light + '"/>' +
        '<path d="M112 200 200 200 200 140 176 78 148 148Z" fill="' + accent + '" fill-opacity=".14"/>' +
        '<circle cx="200" cy="94" r="7" fill="' + accent + '"/><circle cx="148" cy="188" r="6" fill="' + mid + '"/>' +
        '<circle cx="200" cy="188" r="6" fill="' + accent + '"/><circle cx="252" cy="188" r="6" fill="' + mid + '"/>' +
        '</g>';
    }

    if (id === 'samurai') {
      return '<g' + st + '>' +
        '<path d="M126 196a74 74 0 0 1 148 0Z" fill="' + pale + '"/>' +
        '<path d="M200 122 200 196 274 196a74 74 0 0 0-74-74Z" fill="' + accent + '" fill-opacity=".14"/>' +
        '<path d="M200 120c-20-6-32-20-36-40 16 11 28 13 36 13s20-2 36-13c-4 20-16 34-36 40Z" fill="' + accent + '" fill-opacity=".82"/>' +
        '<path d="M118 196h164l18 16H100Z" fill="' + dark + '" fill-opacity=".85"/>' +
        '<path d="M132 202 98 176 86 208 124 218Z" fill="' + mid + '"/>' +
        '<path d="M268 202 302 176 314 208 276 218Z" fill="' + mid + '"/>' +
        '<path d="M108 216q92 30 184 0l7 13q-99 32-198 0Z" fill="' + mid + '" fill-opacity=".62"/>' +
        '<path d="M116 236q84 26 168 0" fill="none" stroke="' + light + '" stroke-width="1.8" stroke-opacity=".4"/>' +
        '<circle cx="200" cy="180" r="6" fill="' + light + '"/>' +
        '</g>';
    }

    if (id === 'velero') {
      return '<g>' +
        '<path d="M200 44 200 198 104 198Z" fill="' + light + '"' + st + '/>' +
        '<path d="M214 92 214 198 300 198Z" fill="' + pale + '"' + st + '/>' +
        '<path d="M86 198 314 198 272 246 128 246Z" fill="' + dark + '" fill-opacity=".82"' + st + '/>' +
        '<path d="M104 210 296 210" stroke="' + light + '" stroke-width="2" stroke-opacity=".35"/>' +
        '<path d="M52 258q24-10 48 0t48 0 48 0 48 0 48 0" fill="none" stroke="' + dark + '" stroke-opacity=".28" stroke-width="1.4"/>' +
        '</g>';
    }

    if (id === 'yate') {
      return '<g>' +
        '<path d="M74 210 326 210 288 250 112 250Z" fill="' + dark + '" fill-opacity=".82"' + st + '/>' +
        '<path d="M146 176h108v34H146Z" fill="' + light + '"' + st + '/>' +
        '<path d="M158 184h18v12h-18Zm28 0h18v12h-18Zm28 0h18v12h-18Z" fill="' + dark + '" fill-opacity=".55"/>' +
        '<path d="M200 176V96" fill="none" stroke="' + dark + '" stroke-opacity=".55" stroke-width="2"/>' +
        '<path d="M200 96 240 108 200 120Z" fill="' + accent + '" fill-opacity=".85"/>' +
        '<path d="M118 210h164" stroke="' + light + '" stroke-width="2" stroke-opacity=".35"/>' +
        '<path d="M52 260q24-10 48 0t48 0 48 0 48 0 48 0" fill="none" stroke="' + dark + '" stroke-opacity=".28" stroke-width="1.4"/>' +
        '</g>';
    }

    if (id === 'ballena') {
      return '<g' + st + '>' +
        '<path d="M72 178c12-38 52-60 116-58 54 2 90 20 112 42-18 28-58 44-112 44-52 0-92-10-116-28Z" fill="' + light + '"/>' +
        '<path d="M300 162c22-18 38-24 54-20-10 12-12 22-8 34 6 14 4 24-4 34-18-2-34-10-46-22Z" fill="' + pale + '"' + st + '/>' +
        '<path d="M72 178c24 18 64 28 116 28 54 0 94-16 112-44-8-8-18-15-30-21-4 22-30 38-64 40-38 2-68-12-76-32-20 6-36 15-48 29Z" fill="' + accent + '" fill-opacity=".12"/>' +
        '<path d="M96 162q10-8 22-10" stroke="' + dark + '" stroke-opacity=".3" fill="none"/>' +
        '<circle cx="124" cy="168" r="3.6" fill="' + dark + '"/>' +
        '</g>';
    }

    if (id === 'rana') {
      return '<g' + st + '>' +
        '<ellipse cx="200" cy="180" rx="94" ry="60" fill="' + light + '"/>' +
        '<circle cx="156" cy="124" r="30" fill="' + pale + '"' + st + '/>' +
        '<circle cx="244" cy="124" r="30" fill="' + pale + '"' + st + '/>' +
        '<circle cx="156" cy="124" r="12" fill="' + dark + '"/><circle cx="244" cy="124" r="12" fill="' + dark + '"/>' +
        '<circle cx="152" cy="119" r="4" fill="#fffdf7"/><circle cx="240" cy="119" r="4" fill="#fffdf7"/>' +
        '<path d="M158 196q42 30 84 0" fill="none" stroke="' + dark + '" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="188" cy="160" r="2.6" fill="' + dark + '"/><circle cx="212" cy="160" r="2.6" fill="' + dark + '"/>' +
        '</g>';
    }

    if (id === 'perro') {
      return '<g' + st + '>' +
        '<ellipse cx="200" cy="172" rx="74" ry="70" fill="' + light + '"/>' +
        '<path d="M134 132C102 100 88 154 102 216c12-20 16-48 34-62Z" fill="' + mid + '" fill-opacity=".9"/>' +
        '<path d="M266 132c32-32 46 22 32 84-12-20-16-48-34-62Z" fill="' + mid + '" fill-opacity=".9"/>' +
        '<ellipse cx="200" cy="194" rx="38" ry="30" fill="' + pale + '"/>' +
        '<path d="M188 184q12-12 24 0-4 12-12 12t-12-12Z" fill="' + dark + '"/>' +
        '<circle cx="172" cy="156" r="5" fill="' + dark + '"/><circle cx="228" cy="156" r="5" fill="' + dark + '"/>' +
        '<path d="M200 208v10M200 218q-10 8-18 0M200 218q10 8 18 0" fill="none" stroke="' + dark + '" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/>' +
        '</g>';
    }

    if (id === 'sobre') {
      return '<g' + st + '>' +
        '<rect x="96" y="84" width="208" height="142" rx="5" fill="' + light + '"/>' +
        '<path d="M96 84 200 164 304 84Z" fill="' + pale + '"' + st + '/>' +
        '<path d="M96 226 172 158M304 226 228 158" fill="none" stroke="' + dark + '" stroke-opacity=".28" stroke-width="1.3"/>' +
        '<path d="M200 164 200 226" fill="none" stroke="' + dark + '" stroke-opacity=".12" stroke-width="1"/>' +
        '</g>';
    }

    return '';
  }

  function motif(cat, c) {
    var light = tint(c.base, 0.86);
    var pale = tint(c.base, 0.62);
    var mid = shade(c.base, 0.12);
    var dark = shade(c.base, 0.38);
    var accent = shade(c.base, 0.04);
    var stroke = dark;

    if (cat === 'flores') {
      var petals = '';
      for (var k = 0; k < 8; k++) {
        petals += '<g transform="rotate(' + (k * 45) + ')"><path d="M0 -16C18 -34 30 -58 0 -102C-30 -58 -18 -34 0 -16Z" fill="' +
          (k % 2 ? pale : light) + '" fill-opacity="' + (k % 2 ? 0.9 : 0.98) + '" stroke="' + stroke +
          '" stroke-opacity=".24" stroke-width="1.2" stroke-linejoin="round"/></g>';
      }
      return '<g transform="translate(200 148)">' + petals +
        '<circle r="22" fill="' + accent + '" stroke="' + stroke + '" stroke-opacity=".3"/>' +
        '<circle r="10" fill="' + light + '" opacity=".9"/></g>';
    }

    if (cat === 'aviacion') {
      return '<g stroke="' + stroke + '" stroke-opacity=".28" stroke-width="1.3" stroke-linejoin="round">' +
        '<path d="M64 214 330 72 232 238Z" fill="' + light + '"/>' +
        '<path d="M64 214 330 72 198 168Z" fill="' + pale + '" fill-opacity=".9"/>' +
        '<path d="M198 168 232 238 186 214Z" fill="' + accent + '"/>' +
        '<path d="M64 214 198 168 152 208Z" fill="' + dark + '" fill-opacity=".52"/>' +
        '</g>';
    }

    if (cat === 'juguetes') {
      var pin = '';
      for (var j = 0; j < 8; j++) {
        var a1 = (j * 45 - 90) * Math.PI / 180;
        var a2 = ((j + 1) * 45 - 90) * Math.PI / 180;
        var r = j % 2 ? 104 : 88;
        pin += '<path d="M200 150 L' + (200 + Math.cos(a1) * 112).toFixed(1) + ' ' + (150 + Math.sin(a1) * 112).toFixed(1) +
          ' L' + (200 + Math.cos(a2) * r).toFixed(1) + ' ' + (150 + Math.sin(a2) * r).toFixed(1) +
          'Z" fill="' + [light, pale, mid, dark][j % 4] + '" fill-opacity=".94" stroke="' + stroke +
          '" stroke-opacity=".24" stroke-width="1.2"/>';
      }
      return '<g>' + pin + '<circle cx="200" cy="150" r="16" fill="' + accent + '" stroke="' + stroke +
        '" stroke-opacity=".3"/><circle cx="200" cy="150" r="6" fill="' + light + '"/></g>';
    }

    if (cat === 'cajas') {
      return '<g stroke="' + stroke + '" stroke-opacity=".26" stroke-width="1.3" stroke-linejoin="round">' +
        '<path d="M78 122 200 60 322 122 200 184Z" fill="' + light + '"/>' +
        '<path d="M78 122 200 184 200 282 78 220Z" fill="' + pale + '"/>' +
        '<path d="M322 122 322 220 200 282 200 184Z" fill="' + dark + '" fill-opacity=".72"/>' +
        '<path d="M200 60 246 84 200 108 154 84Z" fill="' + accent + '" fill-opacity=".55"/>' +
        '<path d="M78 122 200 184 200 220 78 158Z" fill="' + mid + '" fill-opacity=".28"/>' +
        '</g>';
    }

    if (cat === 'decoracion') {
      var pts = [];
      for (var i = 0; i < 10; i++) {
        var ang = (i * 36 - 90) * Math.PI / 180;
        var rad = i % 2 ? 48 : 112;
        pts.push((200 + Math.cos(ang) * rad).toFixed(1) + ' ' + (150 + Math.sin(ang) * rad).toFixed(1));
      }
      var creases = '';
      for (var q = 0; q < 10; q += 2) {
        var aa = (q * 36 - 90) * Math.PI / 180;
        creases += '<path d="M200 150 L' + (200 + Math.cos(aa) * 112).toFixed(1) + ' ' + (150 + Math.sin(aa) * 112).toFixed(1) +
          '" stroke="' + stroke + '" stroke-opacity=".18" stroke-width="1" stroke-dasharray="3 4"/>';
      }
      return '<g><path d="M' + pts.join(' L') + 'Z" fill="' + light + '" stroke="' + stroke +
        '" stroke-opacity=".28" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<path d="M200 150 200 38 258 128Z" fill="' + pale + '" fill-opacity=".75"/>' +
        '<path d="M200 150 200 262 142 172Z" fill="' + mid + '" fill-opacity=".35"/>' +
        creases + '</g>';
    }

    return '<g stroke="' + stroke + '" stroke-opacity=".26" stroke-width="1.3" stroke-linejoin="round">' +
      '<path d="M200 88 238 148 200 206 162 148Z" fill="' + light + '"/>' +
      '<path d="M200 88 238 148 200 148Z" fill="' + mid + '" fill-opacity=".65"/>' +
      '<path d="M162 148 200 206 108 224 128 166Z" fill="' + accent + '" fill-opacity=".9"/>' +
      '<path d="M238 148 200 206 292 224 272 166Z" fill="' + dark + '" fill-opacity=".8"/>' +
      '<path d="M200 88 182 50 220 40 218 92Z" fill="' + light + '"/>' +
      '<path d="M200 88 218 92 220 40Z" fill="' + pale + '" fill-opacity=".65"/>' +
      '<path d="M162 148 96 132 82 170 108 224Z" fill="' + dark + '" fill-opacity=".5"/>' +
      '<path d="M200 206 176 246 200 232 224 246Z" fill="' + light + '" fill-opacity=".6"/>' +
      '</g>';
  }

  function coverArt(model) {
    var base = safeColor(model.color);
    var uid = 'o' + String(model.id || 'x').replace(/[^a-z0-9]/gi, '');
    var seed = O.hashStr(model.id || 'x');
    var rot = (seed % 15) - 7;
    var shift = (seed % 23) - 11;
    var bg1 = tint(base, 0.86);
    var bg2 = tint(base, 0.64);
    var light = tint(base, 0.94);
    var dark = shade(base, 0.4);
    var c = { base: base };
    return '<svg class="cover-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="' + uid + '-bg" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + bg1 + '"/><stop offset=".55" stop-color="' + bg2 + '"/><stop offset="1" stop-color="' + bg1 + '"/>' +
        '</linearGradient>' +
        '<pattern id="' + uid + '-dots" width="16" height="16" patternUnits="userSpaceOnUse">' +
          '<circle cx="2" cy="2" r=".85" fill="#fffdf7" opacity=".4"/>' +
          '<path d="M11 12h3" stroke="#fffdf7" stroke-width=".7" opacity=".16"/>' +
        '</pattern>' +
      '</defs>' +
      '<rect width="400" height="300" fill="url(#' + uid + '-bg)"/>' +
      '<circle cx="' + (302 + shift) + '" cy="' + (66 + shift) + '" r="104" fill="' + light + '" opacity=".36"/>' +
      '<circle cx="' + (78 - shift) + '" cy="252" r="72" fill="' + dark + '" opacity=".06"/>' +
      '<circle cx="' + (298 + shift) + '" cy="70" r="72" fill="none" stroke="#fffdf7" stroke-opacity=".32" stroke-width="1" stroke-dasharray="2 8"/>' +
      '<path d="M-20 238 420 48" stroke="#fffdf7" stroke-opacity=".22" stroke-width="1.2" stroke-dasharray="1 10"/>' +
      '<rect width="400" height="300" fill="url(#' + uid + '-dots)"/>' +
      '<ellipse cx="200" cy="250" rx="108" ry="12" fill="' + dark + '" opacity=".12"/>' +
      '<g transform="translate(200 150) rotate(' + rot + ') translate(-200 -150)">' +
        (specialMotif(model.id, c) || motif(model.cat, c)) +
      '</g>' +
      '<path d="M24 38h34M24 46h22" stroke="#fffdf7" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/>' +
      '</svg>';
  }

  function cover(model, opts) {
    opts = opts || {};
    var color = safeColor(model.color);
    var d = model.diagrama ? O.DIAGRAMAS[model.diagrama] : null;
    var photo = O.photoFor(model);
    var object = '';
    if (d && O.Diagrama && model.id !== 'sobre') {
      object = '<span class="cover-object">' + O.Diagrama.stepSvg(d, d.ops.length, {
        size: 400, front: '#fbf4e4', back: tint(color, 0.32), ink: '#33291f'
      }) + '</span>';
    }
    return '<div class="cover ' + (opts.className || '') + '" style="--paper:' + color + '" role="img" aria-label="Portada de ' +
      O.esc(model.nombre) + '">' +
      coverArt(model) + object +
      (photo ? '<img class="cover-photo" src="' + O.esc(photo.archivo) + '" alt="" ' +
        (opts.eager ? 'loading="eager"' : 'loading="lazy"') + ' decoding="async">' : '') +
      '</div>';
  }

  O.mix = mix;
  O.tint = tint;
  O.shade = shade;
  O.safeColor = safeColor;
  O.coverArt = coverArt;
  O.cover = cover;
})(window);
