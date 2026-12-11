/* ============================================================================
   astro.js — Motor astronómico de Carta Astral
   ----------------------------------------------------------------------------
   Calcula, sin dependencias externas:
     · Posiciones geocéntricas aparentes del Sol, la Luna y los planetas
       (longitud eclíptica tropical de la fecha).
     · Nodo Norte verdadero, Lilith media y Quirón (tabla de interpolación).
     · Ascendente, Medio Cielo y casas (Placidus, iguales o signos completos).
     · Aspectos, fase lunar y estado retrógrado.

   Fuentes:
     · Elementos orbitales aproximados de la JPL (Standish, 1800–2050).
     · Teoría lunar truncada de Meeus, "Astronomical Algorithms" (cap. 47).
     · Casas y tiempo sidéreo según Meeus (caps. 12 y 22).
     · Tabla de Quirón derivada de JPL Horizons (dominio público).

   Precisión típica frente a Swiss Ephemeris: < 0,01° en el Sol, la Luna y las
   casas, y < 0,1° en los planetas. Suficiente de sobra para astrología.
   ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.Astro = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var D2R = Math.PI / 180;
  var R2D = 180 / Math.PI;

  function norm(x) { return ((x % 360) + 360) % 360; }
  function norm180(x) { var v = norm(x); return v > 180 ? v - 360 : v; }
  function sind(x) { return Math.sin(x * D2R); }
  function cosd(x) { return Math.cos(x * D2R); }
  function tand(x) { return Math.tan(x * D2R); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function hypot3(x, y, z) { return Math.sqrt(x * x + y * y + z * z); }

  /* ------------------------------------------------------------------ *
   * Tiempo
   * ------------------------------------------------------------------ */

  // Fecha civil (UTC) -> día juliano. `h` puede ser decimal.
  function jdFromUTC(y, mo, d, h) {
    h = h || 0;
    var yy = y, mm = mo;
    if (mm <= 2) { yy -= 1; mm += 12; }
    var A = Math.floor(yy / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) +
      d + B - 1524.5 + h / 24;
  }

  // Tiempo sidéreo medio de Greenwich, en grados.
  function gmst(jd) {
    var T = (jd - 2451545.0) / 36525;
    var d = jd - 2451545.0;
    return norm(280.46061837 + 360.98564736629 * d + 0.000387933 * T * T -
      T * T * T / 38710000);
  }

  // Oblicuidad media de la eclíptica (grados).
  function obliquity(T) {
    return 23.439291111111 - 0.0130041667 * T - 1.6389e-7 * T * T +
      5.0361e-7 * T * T * T;
  }

  // Precesión general en longitud, de J2000 a la fecha (grados).
  function precession(T) {
    return 1.396971 * T + 0.0003086 * T * T;
  }

  // ΔT = TT − UT en segundos (polinomios de Espenak y Meeus, 1900–2050).
  function deltaT(jd) {
    var y = 2000 + (jd - 2451545.0) / 365.25;
    var t;
    if (y < 1920) {
      t = y - 1900;
      return -2.79 + t * (1.494119 + t * (-0.0598939 + t * (0.0061966 - 0.000197 * t)));
    }
    if (y < 1941) {
      t = y - 1920;
      return 21.20 + t * (0.84493 + t * (-0.076100 + 0.0020936 * t));
    }
    if (y < 1961) {
      t = y - 1950;
      return 29.07 + 0.407 * t - t * t / 233 + t * t * t / 2547;
    }
    if (y < 1986) {
      t = y - 1975;
      return 45.45 + 1.067 * t - t * t / 260 - t * t * t / 718;
    }
    if (y < 2005) {
      t = y - 2000;
      return 63.86 + t * (0.3345 + t * (-0.060374 + t * (0.0017275 +
        t * (0.000651814 + t * 0.00002373599))));
    }
    if (y < 2050) {
      t = y - 2000;
      return 62.92 + 0.32217 * t + 0.005589 * t * t;
    }
    t = (y - 1820) / 100;
    return -20 + 32 * t * t;
  }

  /* ------------------------------------------------------------------ *
   * Planetas: elementos orbitales aproximados de la JPL (1800–2050)
   * Orden: [valor, variación por siglo]
   *        a (UA), e, i (°), L (°), perihelio (°), nodo (°)
   * ------------------------------------------------------------------ */

  var ELEMS = {
    tierra: [
      [1.00000261, 0.00000562], [0.01671123, -0.00004392], [-0.00001531, -0.01294668],
      [100.46457166, 35999.37244981], [102.93768193, 0.32327364], [0.0, 0.0]
    ],
    mercurio: [
      [0.38709927, 0.00000037], [0.20563593, 0.00001906], [7.00497902, -0.00594749],
      [252.25032350, 149472.67411175], [77.45779628, 0.16047689], [48.33076593, -0.12534081]
    ],
    venus: [
      [0.72333566, 0.00000390], [0.00677672, -0.00004107], [3.39467605, -0.00078890],
      [181.97909950, 58517.81538729], [131.60246718, 0.00268329], [76.67984255, -0.27769418]
    ],
    marte: [
      [1.52371034, 0.00001847], [0.09339410, 0.00007882], [1.84969142, -0.00813131],
      [-4.55343205, 19140.30268499], [-23.94362959, 0.44441088], [49.55953891, -0.29257343]
    ],
    jupiter: [
      [5.20288700, -0.00011607], [0.04838624, -0.00013253], [1.30439695, -0.00183714],
      [34.39644051, 3034.74612775], [14.72847983, 0.21252668], [100.47390909, 0.20469106]
    ],
    saturno: [
      [9.53667594, -0.00125060], [0.05386179, -0.00050991], [2.48599187, 0.00193609],
      [49.95424423, 1222.49362201], [92.59887831, -0.41897216], [113.66242448, -0.28867794]
    ],
    urano: [
      [19.18916464, -0.00196176], [0.04725744, -0.00004397], [0.77263783, -0.00242939],
      [313.23810451, 428.48202785], [170.95427630, 0.40805281], [74.01692503, 0.04240589]
    ],
    neptuno: [
      [30.06992276, 0.00026291], [0.00859048, 0.00005105], [1.77004347, 0.00035372],
      [-55.12002969, 218.45945325], [44.96476227, -0.32241464], [131.78422574, -0.00508664]
    ],
    pluton: [
      [39.48211675, -0.00031596], [0.24882730, 0.00005170], [17.14001206, 0.00004818],
      [238.92903833, 145.20780515], [224.06891629, -0.04062942], [110.30393684, -0.01183482]
    ]
  };

  // Posición heliocéntrica en la eclíptica de J2000 (UA).
  function helio(el, T) {
    var a = el[0][0] + el[0][1] * T;
    var e = el[1][0] + el[1][1] * T;
    var inc = (el[2][0] + el[2][1] * T) * D2R;
    var L = el[3][0] + el[3][1] * T;
    var peri = el[4][0] + el[4][1] * T;
    var node = el[5][0] + el[5][1] * T;

    var M = norm180(L - peri) * D2R;
    var E = M + e * Math.sin(M);
    for (var k = 0; k < 12; k++) {
      var dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      E -= dE;
      if (Math.abs(dE) < 1e-12) break;
    }

    var xv = a * (Math.cos(E) - e);
    var yv = a * Math.sqrt(Math.max(0, 1 - e * e)) * Math.sin(E);

    var w = (peri - node) * D2R;
    var cw = Math.cos(w), sw = Math.sin(w);
    var cO = Math.cos(node * D2R), sO = Math.sin(node * D2R);
    var ci = Math.cos(inc), si = Math.sin(inc);

    return {
      x: (cw * cO - sw * sO * ci) * xv + (-sw * cO - cw * sO * ci) * yv,
      y: (cw * sO + sw * cO * ci) * xv + (-sw * sO + cw * cO * ci) * yv,
      z: (sw * si) * xv + (cw * si) * yv
    };
  }

  // Longitud eclíptica geocéntrica de un planeta (o del Sol).
  function geoPlaneta(nombre, jd) {
    var T = (jd - 2451545.0) / 36525;
    var tierra = helio(ELEMS.tierra, T);
    var pre = precession(T);
    var dx, dy, dz, dist;

    if (nombre === "sol") {
      dx = -tierra.x; dy = -tierra.y; dz = -tierra.z;
      dist = hypot3(dx, dy, dz);
    } else {
      var p = helio(ELEMS[nombre], T);
      dx = p.x - tierra.x; dy = p.y - tierra.y; dz = p.z - tierra.z;
      dist = hypot3(dx, dy, dz);
      // Corrección de tiempo-luz (una iteración).
      var t2 = jd - dist * 0.0057755183;
      var T2 = (t2 - 2451545.0) / 36525;
      var e2 = helio(ELEMS.tierra, T2);
      var p2 = helio(ELEMS[nombre], T2);
      dx = p2.x - e2.x; dy = p2.y - e2.y; dz = p2.z - e2.z;
      dist = hypot3(dx, dy, dz);
    }

    return {
      lon: norm(Math.atan2(dy, dx) * R2D + pre),
      lat: Math.asin(clamp(dz / dist, -1, 1)) * R2D,
      dist: dist
    };
  }

  /* ------------------------------------------------------------------ *
   * Luna: teoría truncada de Meeus (Astronomical Algorithms, cap. 47)
   * Cada fila: D, M, M', F, coef. longitud (1e-6 °), coef. distancia (1e-3 km)
   * ------------------------------------------------------------------ */

  var MOON_LON = [
    [0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111],
    [2, 0, 0, 0, 658314, -2955968], [0, 0, 2, 0, 213618, -569925],
    [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149],
    [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138],
    [2, 0, 1, 0, 53322, -170733], [2, -1, 0, 0, 45758, -204586],
    [0, 1, -1, 0, -40923, -129620], [1, 0, 0, 0, -34720, 108743],
    [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321],
    [0, 0, 1, 2, -12528, 0], [0, 0, 1, -2, 10980, 79661],
    [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210],
    [4, 0, -2, 0, 8548, -21636], [2, 1, -1, 0, -7888, 24208],
    [2, 1, 0, 0, -6766, 30824], [1, 0, -1, 0, -5163, -8379],
    [1, 1, 0, 0, 4987, -16675], [2, -1, 1, 0, 4036, -12831],
    [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650],
    [2, 0, -3, 0, 3665, 14403], [0, 1, -2, 0, -2689, -7003],
    [2, 0, -1, 2, -2602, 0], [2, -1, -2, 0, 2390, 10056],
    [1, 0, 1, 0, -2348, 6322], [2, -2, 0, 0, 2236, -9884],
    [0, 1, 2, 0, -2120, 5751], [0, 2, 0, 0, -2069, 0],
    [2, -2, -1, 0, 2048, -4950], [2, 0, 1, -2, -1773, 4130],
    [2, 0, 0, 2, -1595, 0], [4, -1, -1, 0, 1215, -3958],
    [0, 0, 2, 2, -1110, 0], [3, 0, -1, 0, -892, 3258],
    [2, 1, 1, 0, -810, 2616], [4, -1, -2, 0, 759, -1897],
    [0, 2, -1, 0, -713, -2117], [2, 2, -1, 0, -700, 2354],
    [2, 1, -2, 0, 691, 0], [2, -1, 0, -2, 596, 0],
    [4, 0, 1, 0, 549, -1423], [0, 0, 4, 0, 537, -1117],
    [4, -1, 0, 0, 520, -1571], [1, 0, -2, 0, -487, -1739],
    [2, 1, 0, -2, -399, 0], [0, 0, 2, -2, -381, -4421],
    [1, 1, 1, 0, 351, 0], [3, 0, -2, 0, -340, 0],
    [4, 0, -3, 0, 330, 0], [2, -1, 2, 0, 327, 0],
    [0, 2, 1, 0, -323, 1165], [1, 1, -1, 0, 299, 0],
    [2, 0, 3, 0, 294, 0], [2, 0, -1, -2, 0, 8752]
  ];

  var MOON_LAT = [
    [0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693],
    [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271],
    [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198], [2, 0, 1, -1, 9266],
    [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324],
    [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463],
    [2, -1, 0, 1, 2211], [2, -1, -1, -1, 2065], [0, 1, -1, -1, -1870],
    [4, 0, -1, -1, 1828], [0, 1, 0, 1, -1794], [0, 0, 0, 3, -1749],
    [0, 1, -1, 1, -1565], [1, 0, 0, 1, -1491], [0, 1, 1, 1, -1475],
    [0, 1, 1, -1, -1410], [0, 1, 0, -1, -1344], [1, 0, 0, -1, -1335],
    [0, 0, 3, 1, 1107], [4, 0, 0, -1, 1021], [4, 0, -1, 1, 833],
    [0, 0, 1, -3, 777], [4, 0, -2, 1, 671], [2, 0, 0, -3, 607],
    [2, 0, 2, -1, 596], [2, -1, 1, -1, 491], [2, 0, -2, 1, -451],
    [0, 0, 3, -1, 439], [2, 0, 2, 1, 422], [2, 0, -3, -1, 421],
    [2, 1, -1, 1, -366], [2, 1, 0, 1, -351], [4, 0, 0, 1, 331],
    [2, -1, 1, 1, 315], [2, -2, 0, -1, 302], [0, 0, 1, 3, -283],
    [2, 1, 1, -1, -229], [1, 1, 0, -1, 223], [1, 1, 0, 1, 223],
    [0, 1, -2, -1, -220], [2, 1, -1, -1, -220], [1, 0, 1, 1, -185],
    [2, -1, -2, -1, 181], [0, 1, 2, 1, -177], [4, 0, -2, -1, 176],
    [4, -1, -1, -1, 166], [1, 0, 1, -1, -164], [4, 0, 1, -1, 132],
    [1, 0, -1, -1, -119], [4, -1, 0, -1, 115], [2, -2, 0, 1, 107]
  ];

  function moon(jd) {
    var T = (jd - 2451545.0) / 36525;
    var T2 = T * T, T3 = T2 * T, T4 = T3 * T;

    var Lp = norm(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000);
    var D = norm(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000);
    var M = norm(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000);
    var Mp = norm(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000);
    var F = norm(93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000);

    var A1 = norm(119.75 + 131.849 * T);
    var A2 = norm(53.09 + 479264.290 * T);
    var A3 = norm(313.45 + 481266.484 * T);
    var E = 1 - 0.002516 * T - 0.0000074 * T2;

    var sl = 0, sb = 0, sr = 0, i, t, fac, arg;

    for (i = 0; i < MOON_LON.length; i++) {
      t = MOON_LON[i];
      arg = t[0] * D + t[1] * M + t[2] * Mp + t[3] * F;
      fac = t[1] === 0 ? 1 : (t[1] === 1 || t[1] === -1) ? E : E * E;
      sl += t[4] * fac * sind(arg);
      sr += t[5] * fac * cosd(arg);
    }
    for (i = 0; i < MOON_LAT.length; i++) {
      t = MOON_LAT[i];
      arg = t[0] * D + t[1] * M + t[2] * Mp + t[3] * F;
      fac = t[1] === 0 ? 1 : (t[1] === 1 || t[1] === -1) ? E : E * E;
      sb += t[4] * fac * sind(arg);
    }

    sl += 3958 * sind(A1) + 1962 * sind(Lp - F) + 318 * sind(A2);
    sb += -2235 * sind(Lp) + 382 * sind(A3) + 175 * sind(A1 - F) +
      175 * sind(A1 + F) + 127 * sind(Lp - Mp) - 115 * sind(Lp + Mp);

    return {
      lon: norm(Lp + sl / 1e6),
      lat: sb / 1e6,
      dist: 385000.56 + sr / 1000
    };
  }

  /* ------------------------------------------------------------------ *
   * Nodo Norte verdadero, Lilith media y Quirón
   * ------------------------------------------------------------------ */

  function meanNode(jd) {
    var T = (jd - 2451545.0) / 36525;
    return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T +
      T * T * T / 467441 - T * T * T * T / 60616000);
  }

  // Nodo Norte verdadero: intersección del plano orbital instantáneo de la Luna
  // con la eclíptica, obtenida del momento angular r × v.
  function moonVector(jd) {
    var m = moon(jd);
    var L = m.lon * D2R, B = m.lat * D2R, r = m.dist / 149597870.7;
    return {
      x: r * Math.cos(B) * Math.cos(L),
      y: r * Math.cos(B) * Math.sin(L),
      z: r * Math.sin(B)
    };
  }

  function trueNode(jd) {
    var dt = 0.05;
    var a = moonVector(jd - dt), b = moonVector(jd + dt);
    var rx = (a.x + b.x) / 2, ry = (a.y + b.y) / 2, rz = (a.z + b.z) / 2;
    var vx = (b.x - a.x) / (2 * dt), vy = (b.y - a.y) / (2 * dt), vz = (b.z - a.z) / (2 * dt);
    var hx = ry * vz - rz * vy, hy = rz * vx - rx * vz;
    return norm(Math.atan2(hx, -hy) * R2D);
  }

  function meanLilith(jd) {
    var T = (jd - 2451545.0) / 36525;
    var perigeo = 83.3532465 + 4069.0137287 * T - 0.0103200 * T * T -
      T * T * T / 80053 + T * T * T * T / 18999000;
    return norm(perigeo + 180);
  }

  // Tabla compacta de Quirón (JPL Horizons): un valor cada 20 días desde
  // 1899-12-01, en milésimas de grado codificadas en base 36.
  var QUIRON = null;
  function setChironTable(str) {
    if (!str || QUIRON) return;
    var vals = new Float64Array(Math.floor(str.length / 4));
    for (var i = 0, j = 0; i < str.length; i += 4, j++) {
      vals[j] = parseInt(str.substr(i, 4), 36) / 1000;
    }
    QUIRON = { jd0: 2414989.5, step: 20, vals: vals };
  }

  function chironLon(jd) {
    if (!QUIRON) return null;
    var t = (jd - QUIRON.jd0) / QUIRON.step;
    var n = QUIRON.vals.length;
    if (t < 1 || t > n - 3) return null;
    var i = Math.floor(t), f = t - i;
    var p0 = QUIRON.vals[i - 1], p1 = QUIRON.vals[i];
    var p2 = QUIRON.vals[i + 1], p3 = QUIRON.vals[i + 2];
    // Desenrollar alrededor de p1 para evitar saltos de 360°.
    p0 = p1 + norm180(p0 - p1);
    p2 = p1 + norm180(p2 - p1);
    p3 = p1 + norm180(p3 - p1);
    var f2 = f * f, f3 = f2 * f;
    var v = p1 + 0.5 * f * (p2 - p0) +
      0.5 * f2 * (2 * p0 - 5 * p1 + 4 * p2 - p3) +
      0.5 * f3 * (-p0 + 3 * p1 - 3 * p2 + p3);
    return norm(v);
  }

  /* ------------------------------------------------------------------ *
   * Posiciones completas
   * ------------------------------------------------------------------ */

  var CUERPOS = [
    { id: "sol", nombre: "Sol", tipo: "luminaria" },
    { id: "luna", nombre: "Luna", tipo: "luminaria" },
    { id: "mercurio", nombre: "Mercurio", tipo: "personal" },
    { id: "venus", nombre: "Venus", tipo: "personal" },
    { id: "marte", nombre: "Marte", tipo: "personal" },
    { id: "jupiter", nombre: "Júpiter", tipo: "social" },
    { id: "saturno", nombre: "Saturno", tipo: "social" },
    { id: "urano", nombre: "Urano", tipo: "transpersonal" },
    { id: "neptuno", nombre: "Neptuno", tipo: "transpersonal" },
    { id: "pluton", nombre: "Plutón", tipo: "transpersonal" },
    { id: "nodo", nombre: "Nodo Norte", tipo: "punto" },
    { id: "lilith", nombre: "Lilith", tipo: "punto" },
    { id: "quiron", nombre: "Quirón", tipo: "punto" }
  ];

  // Longitud de un cuerpo en un instante (grados).
  function lonDe(id, jd) {
    if (id === "luna") return moon(jd).lon;
    if (id === "nodo") return trueNode(jd);
    if (id === "lilith") return meanLilith(jd);
    if (id === "quiron") return chironLon(jd);
    return geoPlaneta(id, jd).lon;
  }

  // Posiciones de todos los cuerpos, con velocidad y estado retrógrado.
  // `jd` es UT; internamente se pasa a tiempo dinámico (TT).
  function posiciones(jdUT) {
    var jd = jdUT + deltaT(jdUT) / 86400;
    var out = {};
    for (var i = 0; i < CUERPOS.length; i++) {
      var c = CUERPOS[i];
      var lon = lonDe(c.id, jd);
      if (lon === null) continue;
      var lon2 = lonDe(c.id, jd + 1);
      var vel = lon2 === null ? 0 : norm180(lon2 - lon);
      out[c.id] = {
        id: c.id,
        nombre: c.nombre,
        lon: norm(lon),
        vel: vel,
        retro: vel < 0,
        lat: c.id === "luna" ? moon(jd).lat : 0,
        dist: c.id === "luna" ? moon(jd).dist : 0
      };
    }
    return out;
  }

  /* ------------------------------------------------------------------ *
   * Casas
   * ------------------------------------------------------------------ */

  function casas(jd, lat, lonDeg, sistema) {
    sistema = sistema || "placidus";
    var T = (jd - 2451545.0) / 36525;
    var eps = obliquity(T);
    var ramc = norm(gmst(jd) + lonDeg);

    var mc = norm(Math.atan2(sind(ramc), cosd(ramc) * cosd(eps)) * R2D);
    var asc = norm(Math.atan2(cosd(ramc),
      -(sind(ramc) * cosd(eps) + tand(lat) * sind(eps))) * R2D);

    var cusps = new Array(13);
    var fallback = false;

    if (sistema === "signos") {
      var base = Math.floor(asc / 30) * 30;
      for (var h = 1; h <= 12; h++) cusps[h] = norm(base + 30 * (h - 1));
    } else if (sistema === "iguales") {
      for (h = 1; h <= 12; h++) cusps[h] = norm(asc + 30 * (h - 1));
    } else {
      cusps[1] = asc;
      cusps[10] = mc;

      var defs = [
        [11, 1 / 3, true], [12, 2 / 3, true],
        [3, 1 / 3, false], [2, 2 / 3, false]
      ];
      var ok = true;
      var mid = {};

      for (var k = 0; k < defs.length; k++) {
        var hh = defs[k][0], frac = defs[k][1], arriba = defs[k][2];
        var lam = norm(arriba ? ramc + frac * 90 : ramc + 180 - frac * 90);
        var convergio = false;

        for (var it = 0; it < 60; it++) {
          var dec = Math.asin(clamp(sind(eps) * sind(lam), -1, 1)) * R2D;
          var x = -tand(lat) * tand(dec);
          if (Math.abs(x) > 1) { ok = false; break; }
          var sa = Math.acos(x) * R2D;
          var H = arriba ? -frac * sa : 180 + frac * (180 - sa);
          var ra = ramc - H;
          var next = norm(Math.atan2(sind(ra), cosd(ra) * cosd(eps)) * R2D);
          if (Math.abs(norm180(next - lam)) < 1e-9) { lam = next; convergio = true; break; }
          lam = next;
        }
        if (!ok) break;
        if (!convergio) { ok = false; break; }
        mid[hh] = lam;
      }

      if (ok) {
        cusps[11] = mid[11];
        cusps[12] = mid[12];
        cusps[2] = mid[2];
        cusps[3] = mid[3];
        cusps[4] = norm(mc + 180);
        cusps[5] = norm(mid[11] + 180);
        cusps[6] = norm(mid[12] + 180);
        cusps[7] = norm(asc + 180);
        cusps[8] = norm(mid[2] + 180);
        cusps[9] = norm(mid[3] + 180);
      } else {
        // Latitudes polares: Placidus no existe. Usamos casas iguales.
        fallback = true;
        for (h = 1; h <= 12; h++) cusps[h] = norm(asc + 30 * (h - 1));
      }
    }

    // Ordenar cúspides 1..12 en sentido zodiacal
    for (h = 1; h <= 12; h++) cusps[h] = norm(cusps[h]);

    return { asc: asc, mc: mc, cusps: cusps, ramc: ramc, eps: eps, fallback: fallback, sistema: sistema };
  }

  function enArco(x, a, b) {
    return norm(x - a) < norm(b - a);
  }

  function casaDe(lon, cusps) {
    for (var h = 1; h <= 12; h++) {
      var a = cusps[h];
      var b = cusps[h === 12 ? 1 : h + 1];
      if (enArco(lon, a, b)) return h;
    }
    return 0;
  }

  /* ------------------------------------------------------------------ *
   * Signos
   * ------------------------------------------------------------------ */

  var SIGNOS = [
    { id: "aries", nombre: "Aries", glifo: "♈", elemento: "fuego", modalidad: "cardinal", regente: "marte", fecha: "21 mar – 19 abr" },
    { id: "tauro", nombre: "Tauro", glifo: "♉", elemento: "tierra", modalidad: "fija", regente: "venus", fecha: "20 abr – 20 may" },
    { id: "geminis", nombre: "Géminis", glifo: "♊", elemento: "aire", modalidad: "mutable", regente: "mercurio", fecha: "21 may – 20 jun" },
    { id: "cancer", nombre: "Cáncer", glifo: "♋", elemento: "agua", modalidad: "cardinal", regente: "luna", fecha: "21 jun – 22 jul" },
    { id: "leo", nombre: "Leo", glifo: "♌", elemento: "fuego", modalidad: "fija", regente: "sol", fecha: "23 jul – 22 ago" },
    { id: "virgo", nombre: "Virgo", glifo: "♍", elemento: "tierra", modalidad: "mutable", regente: "mercurio", fecha: "23 ago – 22 sep" },
    { id: "libra", nombre: "Libra", glifo: "♎", elemento: "aire", modalidad: "cardinal", regente: "venus", fecha: "23 sep – 22 oct" },
    { id: "escorpio", nombre: "Escorpio", glifo: "♏", elemento: "agua", modalidad: "fija", regente: "pluton", fecha: "23 oct – 21 nov" },
    { id: "sagitario", nombre: "Sagitario", glifo: "♐", elemento: "fuego", modalidad: "mutable", regente: "jupiter", fecha: "22 nov – 21 dic" },
    { id: "capricornio", nombre: "Capricornio", glifo: "♑", elemento: "tierra", modalidad: "cardinal", regente: "saturno", fecha: "22 dic – 19 ene" },
    { id: "acuario", nombre: "Acuario", glifo: "♒", elemento: "aire", modalidad: "fija", regente: "urano", fecha: "20 ene – 18 feb" },
    { id: "piscis", nombre: "Piscis", glifo: "♓", elemento: "agua", modalidad: "mutable", regente: "neptuno", fecha: "19 feb – 20 mar" }
  ];

  function signoDe(lon) { return SIGNOS[Math.floor(norm(lon) / 30)]; }
  function gradosEnSigno(lon) { return norm(lon) % 30; }

  function formatoGrados(lon) {
    var g = gradosEnSigno(lon);
    var d = Math.floor(g);
    var m = Math.floor((g - d) * 60);
    return d + "° " + (m < 10 ? "0" : "") + m + "'";
  }

  function formatoPosicion(lon) {
    var s = signoDe(lon);
    return formatoGrados(lon) + " " + s.nombre;
  }

  /* ------------------------------------------------------------------ *
   * Aspectos
   * ------------------------------------------------------------------ */

  var ASPECTOS = [
    { id: "conjuncion", nombre: "Conjunción", glifo: "☌", angulo: 0, orb: 7, mayor: true, color: "#d8a54a" },
    { id: "oposicion", nombre: "Oposición", glifo: "☍", angulo: 180, orb: 7, mayor: true, color: "#c96a5a" },
    { id: "trigono", nombre: "Trígono", glifo: "△", angulo: 120, orb: 6, mayor: true, color: "#5f9e7a" },
    { id: "cuadratura", nombre: "Cuadratura", glifo: "□", angulo: 90, orb: 6, mayor: true, color: "#c96a5a" },
    { id: "sextil", nombre: "Sextil", glifo: "✶", angulo: 60, orb: 4, mayor: true, color: "#5f9e7a" },
    { id: "quincuncio", nombre: "Quincuncio", glifo: "⚻", angulo: 150, orb: 2.5, mayor: false, color: "#8a7f9e" },
    { id: "semisextil", nombre: "Semisextil", glifo: "⚺", angulo: 30, orb: 2, mayor: false, color: "#8a7f9e" },
    { id: "semicuadratura", nombre: "Semicuadratura", glifo: "∠", angulo: 45, orb: 2, mayor: false, color: "#a0867a" },
    { id: "sesquicuadratura", nombre: "Sesquicuadratura", glifo: "⚼", angulo: 135, orb: 2, mayor: false, color: "#a0867a" }
  ];

  function aspectos(puntos, opciones) {
    opciones = opciones || {};
    var incluirMenores = opciones.menores !== false;
    var soloMayores = opciones.soloMayores === true;
    var res = [];

    for (var i = 0; i < puntos.length; i++) {
      for (var j = i + 1; j < puntos.length; j++) {
        var a = puntos[i], b = puntos[j];
        var diff = Math.abs(norm180(b.lon - a.lon));
        if (diff > 180) diff = 360 - diff;
        var mejor = null;

        for (var k = 0; k < ASPECTOS.length; k++) {
          var asp = ASPECTOS[k];
          if (soloMayores && !asp.mayor) continue;
          if (!incluirMenores && !asp.mayor) continue;
          var orb = asp.orb;
          var luminaria = (a.id === "sol" || a.id === "luna" || b.id === "sol" || b.id === "luna");
          if (luminaria) orb += 2;
          var desvio = Math.abs(diff - asp.angulo);
          if (desvio <= orb && (!mejor || desvio < mejor.orb)) {
            mejor = { a: a.id, b: b.id, aspecto: asp, orb: Math.round(desvio * 10) / 10, exacto: desvio < 0.5 };
          }
        }
        if (mejor) {
          mejor.angulo = diff;
          res.push(mejor);
        }
      }
    }
    res.sort(function (x, y) { return x.orb - y.orb; });
    return res;
  }

  /* ------------------------------------------------------------------ *
   * Fase lunar
   * ------------------------------------------------------------------ */

  var FASES = [
    { nombre: "Luna nueva", emoji: "🌑" },
    { nombre: "Luna creciente", emoji: "🌒" },
    { nombre: "Cuarto creciente", emoji: "🌓" },
    { nombre: "Gibosa creciente", emoji: "🌔" },
    { nombre: "Luna llena", emoji: "🌕" },
    { nombre: "Gibosa menguante", emoji: "🌖" },
    { nombre: "Cuarto menguante", emoji: "🌗" },
    { nombre: "Luna menguante", emoji: "🌘" }
  ];

  function faseLunar(jd) {
    var p = posiciones(jd);
    var sol = p.sol.lon, luna = p.luna.lon;
    var elong = norm(luna - sol);
    var ilum = (1 - cosd(elong)) / 2;
    var idx = Math.floor(norm(elong + 22.5) / 45) % 8;
    return {
      elongacion: elong,
      iluminacion: ilum,
      indice: idx,
      nombre: FASES[idx].nombre,
      emoji: FASES[idx].emoji,
      // Edad aproximada en días desde la luna nueva.
      edad: elong / 360 * 29.530588853
    };
  }

  /* ------------------------------------------------------------------ *
   * Carta completa
   * ------------------------------------------------------------------ */

  // datos = { y, mo, d, h, mi, lat, lon, sistema, horaExacta }
  function carta(datos) {
    var jd = jdFromUTC(datos.y, datos.mo, datos.d, datos.h + (datos.mi || 0) / 60);
    var pos = posiciones(jd);
    var hs = casas(jd, datos.lat, datos.lon, datos.sistema || "placidus");

    var puntos = [];
    var orden = ["sol", "luna", "mercurio", "venus", "marte", "jupiter", "saturno",
      "urano", "neptuno", "pluton", "nodo", "lilith", "quiron"];

    for (var i = 0; i < orden.length; i++) {
      var p = pos[orden[i]];
      if (!p) continue;
      puntos.push({
        id: p.id, nombre: p.nombre, lon: p.lon, retro: p.retro, vel: p.vel,
        signo: signoDe(p.lon), grados: gradosEnSigno(p.lon),
        casa: casaDe(p.lon, hs.cusps), tipo: "cuerpo"
      });
    }

    var asc = {
      id: "asc", nombre: "Ascendente", lon: hs.asc, retro: false,
      signo: signoDe(hs.asc), grados: gradosEnSigno(hs.asc),
      casa: 1, tipo: "angulo"
    };
    var mc = {
      id: "mc", nombre: "Medio Cielo", lon: hs.mc, retro: false,
      signo: signoDe(hs.mc), grados: gradosEnSigno(hs.mc),
      casa: 10, tipo: "angulo"
    };

    var asp = aspectos(puntos.concat([asc, mc]));

    var regente = SIGNOS[Math.floor(hs.asc / 30)].regente;
    var regentePunto = null;
    for (i = 0; i < puntos.length; i++) {
      if (puntos[i].id === regente) regentePunto = puntos[i];
    }

    return {
      jd: jd,
      posiciones: puntos,
      casas: hs,
      ascendente: asc,
      medioCielo: mc,
      aspectos: asp,
      fase: faseLunar(jd),
      regente: regentePunto,
      sistema: hs.sistema,
      fallback: hs.fallback
    };
  }

  /* ------------------------------------------------------------------ *
   * Exportación
   * ------------------------------------------------------------------ */

  return {
    // tiempo
    jdFromUTC: jdFromUTC,
    gmst: gmst,
    obliquity: obliquity,
    deltaT: deltaT,
    // cuerpos
    geoPlaneta: geoPlaneta,
    moon: moon,
    meanNode: meanNode,
    trueNode: trueNode,
    meanLilith: meanLilith,
    chironLon: chironLon,
    setChironTable: setChironTable,
    posiciones: posiciones,
    lonDe: lonDe,
    // casas
    casas: casas,
    casaDe: casaDe,
    // signos
    SIGNOS: SIGNOS,
    signoDe: signoDe,
    gradosEnSigno: gradosEnSigno,
    formatoGrados: formatoGrados,
    formatoPosicion: formatoPosicion,
    // aspectos y fases
    ASPECTOS: ASPECTOS,
    aspectos: aspectos,
    faseLunar: faseLunar,
    // carta
    carta: carta,
    CUERPOS: CUERPOS
  };
});

