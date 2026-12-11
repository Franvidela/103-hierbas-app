/*
 * Señario · LSCh paso a paso
 * Núcleo: datos, estado, progreso, persistencia y router.
 */
(function () {
  "use strict";

  var DATA = window.LSCH_DATA;
  var CURSO = window.SENARIO_CURSO;
  if (!DATA || !CURSO) {
    document.body.innerHTML = '<p style="padding:2rem;font-family:system-ui">No se pudieron cargar los datos de Señario.</p>';
    return;
  }

  var SIGNS = DATA.senas;
  var META = DATA.meta;
  var KEY = "senario.pasoapaso.v1";
  var OLD_KEY = "senario.v1";
  var ALFABETO = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
    "N", "Ñ", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"];

  /* ------------------------------------------------------------ utilidades */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function fold(value) {
    return String(value == null ? "" : value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function fmt(n) {
    var num = Number(n) || 0;
    try { return num.toLocaleString("es-CL"); } catch (e) { return String(num); }
  }

  function plural(n, one, many) {
    return fmt(n) + " " + (Number(n) === 1 ? one : many);
  }

  function pad(n) { return String(n).padStart(2, "0"); }

  function dayKey(date) {
    var d = date || new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function addDays(date, n) {
    var d = new Date(date);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + n);
    return d;
  }

  function nowISO() { return new Date().toISOString(); }

  function displayGlosa(glosa) {
    return String(glosa || "").replace(/-/g, " ");
  }

  function letterFile(letter) {
    return String(letter).toLowerCase().replace("ñ", "n-tilde");
  }

  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /* ------------------------------------------------------------ índices */

  var byId = new Map();
  var byGlosa = new Map();
  SIGNS.forEach(function (s) {
    byId.set(s.id, s);
    if (!byGlosa.has(s.glosa)) byGlosa.set(s.glosa, []);
    byGlosa.get(s.glosa).push(s);
  });

  function signByGlosa(glosa) {
    var arr = byGlosa.get(glosa);
    return arr && arr.length ? arr[0] : null;
  }

  function signsForLesson(lesson) {
    return (lesson.senas || []).map(signByGlosa).filter(Boolean);
  }

  var LESSONS = CURSO.lecciones.slice();
  var STAGES = CURSO.etapas.slice();
  var lessonById = new Map();
  var lessonOrder = LESSONS.map(function (l) { lessonById.set(l.id, l); return l.id; });
  var stageById = new Map();
  STAGES.forEach(function (e) { stageById.set(e.id, e); });

  function lessonIndex(id) { return lessonOrder.indexOf(id); }

  function lessonsUsing(glosa) {
    return LESSONS.filter(function (l) { return (l.senas || []).indexOf(glosa) !== -1; });
  }

  /* ------------------------------------------------------------ estado */

  function blankState() {
    return {
      version: 1,
      creado: nowISO(),
      lecciones: {},
      senas: {},
      favoritos: [],
      dias: {},
      ajustes: { texto: "normal", contraste: false, movimiento: false },
      ultimaLeccion: null,
      ultimaVisita: null,
      migrado: false
    };
  }

  function normalizeState(raw) {
    var st = blankState();
    if (!raw || typeof raw !== "object") return st;

    if (raw.creado) st.creado = String(raw.creado);
    if (raw.ultimaLeccion) st.ultimaLeccion = String(raw.ultimaLeccion);
    if (raw.ultimaVisita) st.ultimaVisita = String(raw.ultimaVisita);
    if (raw.migrado) st.migrado = true;

    if (raw.lecciones && typeof raw.lecciones === "object") {
      Object.keys(raw.lecciones).forEach(function (id) {
        var p = raw.lecciones[id];
        if (!p || typeof p !== "object") return;
        st.lecciones[id] = {
          estrellas: Math.max(0, Math.min(3, Number(p.estrellas) || 0)),
          mejor: Math.max(0, Math.min(100, Number(p.mejor) || 0)),
          intentos: Math.max(0, Number(p.intentos) || 0),
          ultima: p.ultima ? String(p.ultima) : null
        };
      });
    }

    if (raw.senas && typeof raw.senas === "object") {
      Object.keys(raw.senas).forEach(function (id) {
        var p = raw.senas[id];
        if (!p || typeof p !== "object" || !byId.has(Number(id))) return;
        st.senas[id] = {
          visto: Math.max(0, Number(p.visto) || 0),
          ok: Math.max(0, Number(p.ok) || 0),
          no: Math.max(0, Number(p.no) || 0),
          racha: Math.max(0, Number(p.racha) || 0),
          caja: Math.max(0, Math.min(5, Number(p.caja) || 0)),
          ultima: p.ultima ? String(p.ultima) : null
        };
      });
    }

    if (Array.isArray(raw.favoritos)) {
      raw.favoritos.forEach(function (id) {
        var n = Number(id);
        if (byId.has(n) && st.favoritos.indexOf(n) === -1) st.favoritos.push(n);
      });
    }

    if (raw.dias && typeof raw.dias === "object") {
      Object.keys(raw.dias).forEach(function (k) {
        var d = raw.dias[k];
        if (typeof d === "number") d = { respuestas: d, lecciones: 0 };
        if (!d || typeof d !== "object") return;
        st.dias[k] = {
          respuestas: Math.max(0, Number(d.respuestas) || 0),
          lecciones: Math.max(0, Number(d.lecciones) || 0)
        };
      });
    }

    if (raw.ajustes && typeof raw.ajustes === "object") {
      st.ajustes.texto = raw.ajustes.texto === "grande" ? "grande" : "normal";
      st.ajustes.contraste = !!raw.ajustes.contraste;
      st.ajustes.movimiento = !!raw.ajustes.movimiento;
    }

    return st;
  }

  function migrateOld() {
    var old = null;
    try { old = JSON.parse(localStorage.getItem(OLD_KEY) || "null"); } catch (e) { old = null; }
    if (!old || typeof old !== "object") return null;

    var st = blankState();
    var prog = old.prog || {};
    Object.keys(prog).forEach(function (id) {
      var p = prog[id];
      var n = Number(id);
      if (!p || !byId.has(n)) return;
      var caja = Math.max(0, Math.min(5, Number(p.n) || 0));
      st.senas[id] = {
        visto: (Number(p.ok) || 0) + (Number(p.no) || 0),
        ok: Math.max(0, Number(p.ok) || 0),
        no: Math.max(0, Number(p.no) || 0),
        racha: caja >= 3 ? 1 : 0,
        caja: caja,
        ultima: p.last ? new Date(Number(p.last)).toISOString() : null
      };
    });

    if (Array.isArray(old.fav)) {
      old.fav.forEach(function (id) {
        var n = Number(id);
        if (byId.has(n) && st.favoritos.indexOf(n) === -1) st.favoritos.push(n);
      });
    }

    if (old.days && typeof old.days === "object") {
      Object.keys(old.days).forEach(function (k) {
        st.dias[k] = { respuestas: Number(old.days[k]) || 0, lecciones: 0 };
      });
    }

    st.migrado = true;
    return st;
  }

  function loadState() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { raw = null; }
    if (!raw) {
      var migrated = migrateOld();
      if (migrated) return migrated;
      return blankState();
    }
    return normalizeState(raw);
  }

  var state = loadState();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* modo privado */ }
  }

  // Deja el estado recién migrado o normalizado en disco.
  save();

  /* ------------------------------------------------------------ progreso */

  function lessonInfo(id) {
    return state.lecciones[id] || null;
  }

  function lessonStars(id) {
    var info = lessonInfo(id);
    return info ? info.estrellas || 0 : 0;
  }

  function lessonStatus(id) {
    var idx = lessonIndex(id);
    if (idx < 0) return { unlocked: false, stars: 0, info: null, index: -1 };
    var stars = lessonStars(id);
    var unlocked = idx === 0 || stars > 0;
    if (!unlocked) {
      var prev = lessonStars(lessonOrder[idx - 1]);
      unlocked = prev >= 1;
    }
    return { unlocked: unlocked, stars: stars, info: lessonInfo(id), index: idx };
  }

  function nextLesson() {
    for (var i = 0; i < LESSONS.length; i++) {
      if (lessonStars(LESSONS[i].id) === 0) {
        return { lesson: LESSONS[i], index: i, done: false };
      }
    }
    return { lesson: LESSONS[LESSONS.length - 1], index: LESSONS.length - 1, done: true };
  }

  function stageStats(stageId) {
    var ids = LESSONS.filter(function (l) { return l.etapa === stageId; }).map(function (l) { return l.id; });
    var done = ids.filter(function (id) { return lessonStars(id) >= 1; }).length;
    return { total: ids.length, done: done, pct: ids.length ? Math.round(done / ids.length * 100) : 0 };
  }

  function stats() {
    var completadas = 0, estrellas = 0;
    LESSONS.forEach(function (l) {
      var s = lessonStars(l.id);
      if (s >= 1) completadas++;
      estrellas += s;
    });
    var vistas = 0, aprendidas = 0, ok = 0, no = 0;
    Object.keys(state.senas).forEach(function (id) {
      var p = state.senas[id];
      if (!p) return;
      vistas++;
      if (p.caja >= 3) aprendidas++;
      ok += p.ok || 0;
      no += p.no || 0;
    });
    var respuestas = ok + no;
    return {
      leccionesCompletadas: completadas,
      totalLecciones: LESSONS.length,
      pctRuta: LESSONS.length ? Math.round(completadas / LESSONS.length * 100) : 0,
      estrellas: estrellas,
      estrellasMax: LESSONS.length * 3,
      vistas: vistas,
      aprendidas: aprendidas,
      respuestas: respuestas,
      ok: ok,
      no: no,
      precision: respuestas ? Math.round(ok / respuestas * 100) : 0,
      racha: streak(),
      favoritas: state.favoritos.length
    };
  }

  function streak() {
    var cursor = new Date();
    if (!activeDay(dayKey(cursor))) cursor = addDays(cursor, -1);
    var n = 0;
    while (activeDay(dayKey(cursor))) {
      n++;
      if (n > 3650) break;
      cursor = addDays(cursor, -1);
    }
    return n;
  }

  function activeDay(key) {
    var d = state.dias[key];
    return !!(d && ((d.respuestas || 0) + (d.lecciones || 0) > 0));
  }

  function week() {
    var out = [];
    var labels = "DLMMJVS";
    for (var i = 6; i >= 0; i--) {
      var d = addDays(new Date(), -i);
      var k = dayKey(d);
      out.push({
        key: k,
        label: labels[d.getDay()],
        num: d.getDate(),
        active: activeDay(k),
        today: i === 0
      });
    }
    return out;
  }

  function bumpDay(field) {
    var k = dayKey();
    var d = state.dias[k] || { respuestas: 0, lecciones: 0 };
    d[field] = (d[field] || 0) + 1;
    state.dias[k] = d;
  }

  function recordAnswer(signId, isCorrect) {
    if (signId != null) {
      var id = Number(signId);
      var sign = byId.get(id);
      if (sign) {
        var p = state.senas[id] || { visto: 0, ok: 0, no: 0, racha: 0, caja: 0, ultima: null };
        p.visto++;
        p.ultima = nowISO();
        if (isCorrect) {
          p.ok++;
          p.racha++;
          p.caja = Math.min(5, (p.caja || 0) + 1);
        } else {
          p.no++;
          p.racha = 0;
          p.caja = Math.max(0, (p.caja || 0) - 1);
        }
        state.senas[id] = p;
      }
    }
    bumpDay("respuestas");
    state.ultimaVisita = nowISO();
    save();
  }

  function touchSign(signId) {
    var id = Number(signId);
    if (!byId.has(id)) return;
    var p = state.senas[id] || { visto: 0, ok: 0, no: 0, racha: 0, caja: 0, ultima: null };
    p.ultima = nowISO();
    state.senas[id] = p;
    save();
  }

  function recordLesson(lesson, correct, total) {
    var pct = total ? Math.round(correct / total * 100) : 0;
    var stars = pct >= 95 ? 3 : pct >= 85 ? 2 : pct >= 75 ? 1 : 0;
    var prev = state.lecciones[lesson.id] || { estrellas: 0, mejor: 0, intentos: 0 };
    var entry = {
      estrellas: Math.max(prev.estrellas || 0, stars),
      mejor: Math.max(prev.mejor || 0, pct),
      intentos: (prev.intentos || 0) + 1,
      ultima: nowISO()
    };
    state.lecciones[lesson.id] = entry;
    state.ultimaLeccion = lesson.id;
    if (stars >= 1) bumpDay("lecciones");
    save();
    return {
      pct: pct,
      stars: stars,
      best: entry.estrellas,
      mejor: entry.mejor,
      improved: stars > (prev.estrellas || 0),
      prevStars: prev.estrellas || 0,
      passed: stars >= 1
    };
  }

  function weakSigns(limit) {
    var rows = [];
    Object.keys(state.senas).forEach(function (id) {
      var p = state.senas[id];
      var sign = byId.get(Number(id));
      if (!p || !sign) return;
      var attempts = (p.ok || 0) + (p.no || 0);
      if (!attempts) return;
      rows.push({ sign: sign, data: p, ratio: (p.ok || 0) / attempts });
    });
    rows.sort(function (a, b) {
      if (a.ratio !== b.ratio) return a.ratio - b.ratio;
      return (b.data.no || 0) - (a.data.no || 0);
    });
    var weak = rows.filter(function (r) { return r.ratio < 0.75 || r.data.caja < 2; });
    if (!weak.length) weak = rows.slice(0, 5);
    return weak.slice(0, limit || 8);
  }

  function isFavorite(id) { return state.favoritos.indexOf(Number(id)) !== -1; }

  function toggleFavorite(id) {
    var n = Number(id);
    if (!byId.has(n)) return false;
    var i = state.favoritos.indexOf(n);
    if (i === -1) state.favoritos.push(n);
    else state.favoritos.splice(i, 1);
    save();
    return i === -1;
  }

  /* ------------------------------------------------------------ fotos / piezas */

  function signPhoto(sign, opts) {
    if (!sign || !sign.fotos || !sign.fotos.length) {
      return '<span class="photo-missing">Sin fotografía</span>';
    }
    var f = sign.fotos[0];
    var o = opts || {};
    return '<img src="' + esc(f.src) + '" width="' + esc(f.w || 342) + '" height="' + esc(f.h || 384) +
      '" alt="' + esc(o.alt || ("Fotografía de la seña " + displayGlosa(sign.glosa))) +
      '" loading="' + (o.eager ? "eager" : "lazy") + '" decoding="async">';
  }

  function letterPhoto(letter) {
    return "img/alfabeto/" + letterFile(letter) + ".webp";
  }

  function starsHTML(n, extra) {
    var v = Math.max(0, Math.min(3, Number(n) || 0));
    var out = '<span class="stars ' + (extra || "") + '" role="img" aria-label="' + v + ' de 3 estrellas">';
    for (var i = 0; i < 3; i++) {
      out += '<span class="' + (i < v ? "on" : "") + '" aria-hidden="true">★</span>';
    }
    return out + "</span>";
  }

  function ringHTML(pct, label) {
    var p = Math.max(0, Math.min(100, Number(pct) || 0));
    return '<div class="ring" style="--p:' + p + '"><span>' + p + '%<small>' + esc(label || "de la ruta") + "</small></span></div>";
  }

  function toast(message) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("show"); }, 3200);
  }

  function announce(message) {
    var el = $("#live");
    if (!el) return;
    el.textContent = "";
    setTimeout(function () { el.textContent = message; }, 40);
  }

  function setTitle(title) {
    document.title = title ? title + " · Señario" : "Señario · LSCh paso a paso";
  }

  /* ------------------------------------------------------------ ajustes */

  function applySettings() {
    var a = state.ajustes;
    document.documentElement.classList.toggle("texto-grande", a.texto === "grande");
    document.body.classList.toggle("contraste", !!a.contraste);
    document.body.classList.toggle("sin-movimiento", !!a.movimiento);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", a.contraste ? "#14120f" : "#f4efe3");
  }

  function setSetting(key, value) {
    state.ajustes[key] = value;
    save();
    applySettings();
  }

  /* ------------------------------------------------------------ router */

  var routes = [];
  var current = { path: "inicio", query: new URLSearchParams() };
  var started = false;

  function route(pattern, handler) {
    routes.push({ segs: pattern.split("/").filter(Boolean), handler: handler });
  }

  function parseHash() {
    var h = location.hash || "";
    if (h.charAt(0) === "#") h = h.slice(1);
    if (h.charAt(0) === "/") h = h.slice(1);
    var qi = h.indexOf("?");
    var path = (qi >= 0 ? h.slice(0, qi) : h).replace(/\/+$/, "") || "inicio";
    var query = new URLSearchParams(qi >= 0 ? h.slice(qi + 1) : "");
    return { path: path, query: query };
  }

  function match(path) {
    var segs = path.split("/").filter(Boolean);
    for (var r = 0; r < routes.length; r++) {
      var def = routes[r];
      if (def.segs.length !== segs.length) continue;
      var params = {};
      var ok = true;
      for (var i = 0; i < segs.length; i++) {
        var part = def.segs[i];
        if (part.charAt(0) === ":") {
          params[part.slice(1)] = decodeURIComponent(segs[i]);
        } else if (part !== segs[i]) {
          ok = false;
          break;
        }
      }
      if (ok) return { handler: def.handler, params: params };
    }
    return null;
  }

  function updateNav(path) {
    var first = path.split("/")[0];
    var map = {
      inicio: "inicio", ruta: "ruta", practica: "practica",
      diccionario: "diccionario", alfabeto: "diccionario",
      cultura: "cultura", progreso: "progreso", leccion: "ruta", acerca: ""
    };
    var active = map[first] || "";
    $$("[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function render() {
    var parsed = parseHash();
    current = parsed;
    var found = match(parsed.path);
    var main = $("#main");
    if (!main) return;

    if (!found) {
      setTitle("Página no encontrada");
      main.innerHTML = '<div class="wrap narrow"><div class="empty"><p><strong>No encontramos esta página.</strong></p>' +
        '<p><a class="btn soft" href="#/inicio">Volver al inicio</a></p></div></div>';
    } else {
      try {
        found.handler(found.params || {}, parsed.query);
      } catch (err) {
        if (window.console) console.error(err);
        setTitle("Algo salió mal");
        main.innerHTML = '<div class="wrap narrow"><div class="empty"><p><strong>Algo salió mal al abrir esta página.</strong></p>' +
          '<p>Vuelve al inicio y prueba de nuevo.</p><p><a class="btn soft" href="#/inicio">Ir al inicio</a></p></div></div>';
      }
    }

    updateNav(parsed.path);
    if (!render.keepScroll) {
      try { window.scrollTo(0, 0); } catch (e) { /* sin ventana */ }
    }
    render.keepScroll = false;
    try { main.focus({ preventScroll: true }); } catch (e) { main.focus(); }
  }

  function go(path) {
    var clean = String(path || "").replace(/^#?\/?/, "");
    var target = "#/" + clean;
    if (location.hash === target) render();
    else location.hash = target;
  }

  function start() {
    if (started) return;
    started = true;
    window.addEventListener("hashchange", render);
    if (!location.hash) {
      try { history.replaceState(null, "", "#/inicio"); } catch (e) { location.hash = "#/inicio"; }
    }
    render();
  }

  /* ------------------------------------------------------------ API */

  window.SEN = {
    KEY: KEY,
    OLD_KEY: OLD_KEY,
    ALFABETO: ALFABETO,
    data: { signs: SIGNS, meta: META, byId: byId, byGlosa: byGlosa, curso: CURSO },
    lessons: LESSONS,
    stages: STAGES,
    state: state,
    $: $, $$: $$,
    esc: esc, fold: fold, fmt: fmt, plural: plural,
    shuffle: shuffle,
    signByGlosa: signByGlosa,
    signsForLesson: signsForLesson,
    lessonById: function (id) { return lessonById.get(id) || null; },
    lessonIndex: lessonIndex,
    lessonOrder: lessonOrder,
    lessonStatus: lessonStatus,
    lessonStars: lessonStars,
    lessonsUsing: lessonsUsing,
    stageById: function (id) { return stageById.get(id) || null; },
    stageStats: stageStats,
    nextLesson: nextLesson,
    stats: stats,
    streak: streak,
    week: week,
    weakSigns: weakSigns,
    recordAnswer: recordAnswer,
    recordLesson: recordLesson,
    touchSign: touchSign,
    isFavorite: isFavorite,
    toggleFavorite: toggleFavorite,
    save: save,
    resetState: function () {
      state = blankState();
      save();
    },
    setSetting: setSetting,
    applySettings: applySettings,
    displayGlosa: displayGlosa,
    letterFile: letterFile,
    letterPhoto: letterPhoto,
    signPhoto: signPhoto,
    starsHTML: starsHTML,
    ringHTML: ringHTML,
    toast: toast,
    announce: announce,
    setTitle: setTitle,
    route: route,
    start: start,
    go: go,
    render: render,
    current: function () { return current; },
    today: dayKey
  };
})();
