/* ============================================================
   Origami - núcleo
   Estado, utilidades, iconos, datos y componentes compartidos.
   ============================================================ */
(function (root) {
  'use strict';

  var O = root.Origami = root.Origami || {};

  var MODELOS = root.MODELOS || [];
  var CATEGORIAS = root.CATEGORIAS || [];
  var FOTOS = root.FOTOS || {};
  var DIAGRAMAS = root.DIAGRAMAS || {};
  var Diagrama = root.Diagrama;

  var STORE_KEY = 'origami.v1';
  var MAX_ACTIVIDAD = 120;
  var DIF = { 1: 'Principiante', 2: 'Intermedio', 3: 'Avanzado' };
  var toastEl = document.getElementById('toast');
  var toastTimer = 0;
  var lastRoute = null;

  O.MODELOS = MODELOS;
  O.CATEGORIAS = CATEGORIAS;
  O.FOTOS = FOTOS;
  O.DIAGRAMAS = DIAGRAMAS;
  O.Diagrama = Diagrama;

  /* ---------- estado ---------- */

  function freshState() {
    return { favoritos: {}, completados: {}, retos: {}, dias: {}, actividad: [], ultimo: null };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return freshState();
      var saved = JSON.parse(raw);
      return {
        favoritos: saved.favoritos && typeof saved.favoritos === 'object' ? saved.favoritos : {},
        completados: saved.completados && typeof saved.completados === 'object' ? saved.completados : {},
        retos: saved.retos && typeof saved.retos === 'object' ? saved.retos : {},
        dias: saved.dias && typeof saved.dias === 'object' ? saved.dias : {},
        actividad: Array.isArray(saved.actividad) ? saved.actividad : [],
        ultimo: saved.ultimo && saved.ultimo.id ? saved.ultimo : null
      };
    } catch (err) {
      return freshState();
    }
  }

  var state = loadState();
  O.state = state;

  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (err) { /* modo privado */ }
  }
  O.saveState = saveState;

  function resetProgress() {
    state.favoritos = {};
    state.completados = {};
    state.retos = {};
    state.dias = {};
    state.actividad = [];
    state.ultimo = null;
    O.state = state;
    saveState();
  }
  O.resetProgress = resetProgress;

  /* ---------- utilidades ---------- */

  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ESC[c]; });
  }
  function norm(value) {
    return String(value == null ? '' : value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
  function hashStr(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
  function plural(n, one, many) { return n === 1 ? one : many; }

  function dateKey(d) {
    var x = d || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }
  function todayKey() { return dateKey(new Date()); }
  function parseKey(key) {
    var p = String(key || '').split('-').map(Number);
    return new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
  }
  function addDaysKey(key, delta) {
    var d = key ? parseKey(key) : new Date();
    d.setDate(d.getDate() + delta);
    return dateKey(d);
  }
  function fmtLong(key) {
    var d = key ? parseKey(key) : new Date();
    var s = new Intl.DateTimeFormat('es-CL', { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function fmtShort(key) {
    var d = key ? parseKey(key) : new Date();
    return new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short' }).format(d);
  }
  function relativeDay(key) {
    var today = todayKey();
    if (key === today) return 'Hoy';
    if (key === addDaysKey(today, -1)) return 'Ayer';
    var diff = Math.round((parseKey(today) - parseKey(key)) / 86400000);
    if (diff > 1 && diff < 8) return 'Hace ' + diff + ' días';
    return fmtShort(key);
  }

  /* ---------- iconos ---------- */

  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6h5v6"/>',
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.4"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.4"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.4"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.4"/>',
    star: '<path d="M12 3.5 14.7 9l6 .9-4.35 4.25 1.03 6-5.38-2.83L6.62 20l1.03-6L3.3 9.9l6-.9z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M9.8 9.4a2.3 2.3 0 0 1 4.5.7c0 1.6-2.3 1.7-2.3 3.3"/><circle cx="12" cy="17.2" r=".9" fill="currentColor" stroke="none"/>',
    search: '<circle cx="10.7" cy="10.7" r="6.7"/><path d="m16 16 4.5 4.5"/>',
    heart: '<path d="M12 20.5S3.8 15.6 3.8 9.7A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.2 3.1c0 5.9-8.2 10.8-8.2 10.8Z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    'arrow-left': '<path d="M20 12H4"/><path d="m10 6-6 6 6 6"/>',
    'arrow-right': '<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4M8.2 13.2l7.6 4"/>',
    print: '<path d="M7 9V3h10v6"/><path d="M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
    shuffle: '<path d="M3 7h4l10 10h4M3 17h4L17 7h4"/><path d="m18 4 3 3-3 3M18 14l3 3-3 3"/>',
    external: '<path d="M14 4h6v6"/><path d="m20 4-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/><path d="M8 7h8M8 10.5h6"/>',
    spark: '<path d="M12 3.5c.4 4.6 2.9 7.1 7.5 7.5-4.6.4-7.1 2.9-7.5 7.5-.4-4.6-2.9-7.1-7.5-7.5 4.6-.4 7.1-2.9 7.5-7.5Z"/><path d="M19 17.5c.15 1.75 1.1 2.7 2.85 2.85-1.75.15-2.7 1.1-2.85 2.85-.15-1.75-1.1-2.7-2.85-2.85 1.75-.15 2.7-1.1 2.85-2.85Z"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a3 3 0 0 1-3 3"/><path d="M12 13v4M8.5 21h7M9.5 17h5v4h-5z"/>',
    flame: '<path d="M12 21c4 0 6.5-2.5 6.5-6 0-4.5-4.5-6.5-4.5-11-2 1.5-3 3.5-3 5.5 0 1.8-1 2.5-1.8 1.7C8.2 10.3 8 9 8 8c-1.4 1.6-2.5 4-2.5 7 0 3.5 2.5 6 6.5 6Z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    box: '<path d="m12 3 9 5v8l-9 5-9-5V8z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    bird: '<path d="M3 14c4-1 5-4 6-7 2 2 3 4 3 6 3-1 6 0 9 3-4 0-6 1-8 3-2 2-5 2-8 1 2-1 3-2 4-4-2 0-4 0-6-2Z"/><circle cx="17.5" cy="12.5" r=".9" fill="currentColor" stroke="none"/>',
    flower: '<circle cx="12" cy="12" r="2.6"/><path d="M12 9.4C10 7.8 9.2 5.5 12 3c2.8 2.5 2 4.8 0 6.4M12 14.6c2 1.6 2.8 3.9 0 6.4-2.8-2.5-2-4.8 0-6.4M9.4 12C7.8 14 5.5 14.8 3 12c2.5-2.8 4.8-2 6.4 0M14.6 12c1.6-2 3.9-2.8 6.4 0-2.5 2.8-4.8 2-6.4 0"/>',
    plane: '<path d="M3 13.5 21 4l-6.5 17-3-7z"/><path d="m11.5 14 9.5-10"/>',
    pinwheel: '<path d="M12 12 3 8l9-4v8ZM12 12l4-9 4 9h-8ZM12 12l9 4-9 4v-8ZM12 12l-4 9-4-9h8Z"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    play: '<path d="M7 4.5v15l13-7.5z"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>'
  };

  function icon(name, size, filled) {
    size = size || 18;
    return '<svg class="icon" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="' +
      (filled ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      (ICONS[name] || ICONS.spark) + '</svg>';
  }

  function diffLabel(d) { return DIF[d] || 'Intermedio'; }
  function dots(d) {
    var out = '<span class="difficulty-dots" aria-hidden="true">';
    for (var i = 1; i <= 3; i++) out += '<i class="' + (i <= d ? 'on' : '') + '"></i>';
    return out + '</span>';
  }

  /* ---------- datos ---------- */

  var IDS = {};
  MODELOS.forEach(function (m) { IDS[m.id] = m; });
  var CATS = {};
  CATEGORIAS.forEach(function (c) { CATS[c.id] = c; });

  function byId(id) { return IDS[id] || null; }
  function catName(id) { return CATS[id] ? CATS[id].nombre : id; }
  function catDesc(id) { return CATS[id] ? CATS[id].desc : ''; }
  function catCount(id) {
    return MODELOS.filter(function (m) { return m.cat === id; }).length;
  }
  function photoFor(model) {
    return FOTOS[model.id] || null;
  }

  function guideSteps(model) {
    var list = [];
    var d = model.diagrama ? DIAGRAMAS[model.diagrama] : null;
    if (d && Diagrama) {
      var front = O.tint ? O.tint(model.color || '#c14a34', 0.52) : '#e8d3b4';
      var back = O.tint ? O.tint(model.color || '#c14a34', 0.14) : '#dcc09a';
      var frame = d.frame || null;
      d.ops.forEach(function (op, i) {
        list.push({
          text: op.txt || Diagrama.stepLabel(d, i),
          nota: op.nota || '',
          svg: Diagrama.stepSvg(d, i, { size: 560, front: front, back: back, ink: '#33291f', frame: frame }),
          kind: 'diagram'
        });
      });
      list.push({
        final: true,
        text: '¡Figura terminada! Abre bien los pliegues y coloca tu ' + model.nombre.toLowerCase() + ' a la vista.',
        svg: Diagrama.stepSvg(d, d.ops.length, { size: 560, front: front, back: back, ink: '#33291f', frame: frame }),
        kind: 'diagram'
      });
    } else {
      (model.pasos || []).forEach(function (text) {
        list.push({ text: text, nota: '', kind: 'text' });
      });
      list.push({
        final: true,
        text: '¡Figura terminada! Acomoda las últimas solapas y coloca tu ' + model.nombre.toLowerCase() + ' donde se vea.',
        kind: 'text'
      });
    }
    return list;
  }

  function instructionCount(model) {
    var d = model.diagrama ? DIAGRAMAS[model.diagrama] : null;
    return d ? d.ops.length : (model.pasos || []).length;
  }

  /* ---------- reto diario ---------- */

  function pickDaily(key) {
    var idx = hashStr('origami-' + key) % MODELOS.length;
    var yesterday = state.retos[addDaysKey(key, -1)];
    if (yesterday && MODELOS[idx] && MODELOS[idx].id === yesterday.id) {
      idx = (idx + 1) % MODELOS.length;
    }
    return MODELOS[idx] ? MODELOS[idx].id : MODELOS[0].id;
  }

  function dailyFor(key) {
    key = key || todayKey();
    if (!state.retos[key] || !byId(state.retos[key].id)) {
      state.retos[key] = { id: pickDaily(key), hecho: false };
      saveState();
    }
    var rec = state.retos[key];
    var model = byId(rec.id) || MODELOS[0];
    return { key: key, model: model, hecho: !!rec.hecho, rec: rec };
  }

  function markDailyDone() {
    var daily = dailyFor();
    if (daily.hecho) { toast('El reto de hoy ya está completado.'); return false; }
    state.retos[daily.key].hecho = true;
    var dia = state.dias[daily.key] || (state.dias[daily.key] = { modelos: 0, reto: false });
    dia.reto = true;
    pushActivity({ tipo: 'reto', id: daily.model.id, fecha: daily.key, ts: Date.now() });
    saveState();
    toast('¡Reto del día completado! Tu racha sigue viva.', 'ok');
    return true;
  }

  function pushActivity(item) {
    state.actividad.unshift(item);
    if (state.actividad.length > MAX_ACTIVIDAD) state.actividad.length = MAX_ACTIVIDAD;
  }

  function completeModel(id) {
    var m = byId(id);
    if (!m) return false;
    var key = todayKey();
    var prev = state.completados[id];
    if (prev && prev.fecha === key) {
      toast('Ya marcaste este modelo hoy. ¡Prueba otro!');
      return false;
    }
    state.completados[id] = { fecha: key, veces: (prev && prev.veces ? prev.veces : 0) + 1 };
    var dia = state.dias[key] || (state.dias[key] = { modelos: 0, reto: false });
    dia.modelos = (dia.modelos || 0) + 1;
    var daily = dailyFor(key);
    if (daily.model.id === id) {
      if (!state.retos[key].hecho) {
        state.retos[key].hecho = true;
        dia.reto = true;
        pushActivity({ tipo: 'reto', id: id, fecha: key, ts: Date.now() });
      }
    }
    pushActivity({ tipo: 'completado', id: id, fecha: key, ts: Date.now() });
    saveState();
    toast('¡' + m.nombre + ' terminado! Sumaste un modelo a tu progreso.', 'ok');
    return true;
  }

  function toggleFavorite(id) {
    var m = byId(id);
    if (!m) return false;
    if (state.favoritos[id]) {
      delete state.favoritos[id];
      toast('Quitaste ' + m.nombre + ' de favoritos.');
    } else {
      state.favoritos[id] = Date.now();
      toast('Guardaste ' + m.nombre + ' en favoritos.', 'ok');
    }
    saveState();
    return !!state.favoritos[id];
  }

  /* ---------- progreso ---------- */

  function dayActive(key) {
    var d = state.dias[key];
    return !!(d && ((d.modelos || 0) > 0 || d.reto));
  }

  function currentStreak() {
    var d = new Date();
    var key = dateKey(d);
    if (!dayActive(key)) {
      d.setDate(d.getDate() - 1);
      key = dateKey(d);
      if (!dayActive(key)) return 0;
    }
    var n = 0;
    while (dayActive(key) && n < 3650) {
      n++;
      d.setDate(d.getDate() - 1);
      key = dateKey(d);
    }
    return n;
  }

  function retoStreak() {
    var d = new Date();
    var key = dateKey(d);
    if (!(state.retos[key] && state.retos[key].hecho)) {
      d.setDate(d.getDate() - 1);
      key = dateKey(d);
    }
    var n = 0;
    while (state.retos[key] && state.retos[key].hecho && n < 3650) {
      n++;
      d.setDate(d.getDate() - 1);
      key = dateKey(d);
    }
    return n;
  }

  function stats() {
    return {
      total: MODELOS.length,
      completados: Object.keys(state.completados).length,
      favoritos: Object.keys(state.favoritos).length,
      racha: currentStreak(),
      retos: Object.keys(state.retos).filter(function (k) { return state.retos[k] && state.retos[k].hecho; }).length,
      retoRacha: retoStreak()
    };
  }

  function weekData() {
    var labels = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      var k = dateKey(d);
      var day = state.dias[k] || { modelos: 0, reto: false };
      out.push({
        key: k,
        label: labels[d.getDay()],
        modelos: day.modelos || 0,
        reto: !!day.reto,
        count: (day.modelos || 0) + (day.reto ? 1 : 0),
        today: i === 0
      });
    }
    return out;
  }

  function isDoneToday(id) {
    var c = state.completados[id];
    return !!(c && c.fecha === todayKey());
  }

  /* ---------- componentes ---------- */

  function pageHead(eyebrow, title, lead) {
    return '<section class="page-head"><p class="eyebrow">' + esc(eyebrow) + '</p><h1>' + title + '</h1>' +
      (lead ? '<p class="lead">' + lead + '</p>' : '') + '</section>';
  }

  function sectionHead(eyebrow, title, linkHtml) {
    return '<div class="section-head"><div>' + (eyebrow ? '<p class="eyebrow">' + esc(eyebrow) + '</p>' : '') +
      '<h2>' + title + '</h2></div>' + (linkHtml || '') + '</div>';
  }

  function emptyState(iconName, title, text, action) {
    return '<div class="empty-state">' + icon(iconName || 'spark', 30) + '<h3>' + esc(title) + '</h3>' +
      '<p>' + esc(text) + '</p>' + (action || '') + '</div>';
  }

  function sourceLinks(model) {
    if (!model.fuentes || !model.fuentes.length) return '';
    return '<ul class="source-list">' + model.fuentes.map(function (f) {
      var host = '';
      try { host = new URL(f.url).hostname.replace(/^www\./, ''); } catch (err) { host = ''; }
      return '<li><a class="source-link" href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer">' +
        icon('external', 17) + '<span><strong>' + esc(f.titulo) + '</strong><small>' + esc(host) + '</small></span></a></li>';
    }).join('') + '</ul>';
  }

  function photoCredit(model) {
    var f = photoFor(model);
    if (!f) return '';
    return '<p class="credit">Foto de portada: <a href="' + esc(f.pagina) + '" target="_blank" rel="noopener noreferrer">' +
      esc(f.titulo) + '</a> · ' + esc(f.autor) + ' · ' + esc(f.licencia) + '</p>';
  }

  function modelCard(m) {
    var done = !!state.completados[m.id];
    var fav = !!state.favoritos[m.id];
    return '<article class="model-card' + (done ? ' is-done' : '') + '">' +
      '<a class="model-card-link" href="#/modelo/' + encodeURIComponent(m.id) + '" aria-label="' + esc(m.nombre + ', ' + catName(m.cat)) + '">' +
        '<div class="card-cover">' + O.cover(m) +
          (m.destacado ? '<span class="ribbon">Destacado</span>' : '') +
          (done ? '<span class="done-pill">' + icon('check', 12) + 'Hecho</span>' : '') +
        '</div>' +
        '<div class="card-body">' +
          '<p class="card-cat">' + esc(catName(m.cat)) + '</p>' +
          '<h3>' + esc(m.nombre) + '</h3>' +
          '<p class="card-summary">' + esc(m.resumen) + '</p>' +
          '<div class="card-meta">' +
            '<span class="difficulty" title="' + esc(diffLabel(m.dif)) + '">' + dots(m.dif) + '<em>' + esc(diffLabel(m.dif)) + '</em></span>' +
            '<span>' + icon('clock', 13) + m.min + ' min</span>' +
          '</div>' +
        '</div>' +
      '</a>' +
      '<button class="fav-btn' + (fav ? ' is-fav' : '') + '" type="button" data-action="favorite" data-id="' + esc(m.id) +
        '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Quitar de favoritos: ' : 'Añadir a favoritos: ') + esc(m.nombre) + '">' +
        icon('heart', 18, fav) + '</button>' +
    '</article>';
  }

  var CAT_COLOR = {
    animales: '#c2684d', flores: '#bf6d8d', aviacion: '#5b7f9e',
    juguetes: '#c2943f', cajas: '#8b7a60', decoracion: '#7b6b9c'
  };
  var CAT_ICON = { animales: 'bird', flores: 'flower', aviacion: 'plane', juguetes: 'pinwheel', cajas: 'box', decoracion: 'star' };

  function categoryTile(cat) {
    return '<a class="cat-tile" href="#/catalogo?cat=' + encodeURIComponent(cat.id) + '" style="--paper:' + (CAT_COLOR[cat.id] || '#8b7a60') + '">' +
      '<span class="cat-glyph">' + icon(CAT_ICON[cat.id] || 'spark', 28) + '</span>' +
      '<span class="cat-body"><strong>' + esc(cat.nombre) + '</strong><small>' + catCount(cat.id) + ' modelos</small></span>' +
      '<span class="cat-desc">' + esc(cat.desc) + '</span>' +
      '<span class="cat-arrow">' + icon('arrow-right', 16) + '</span>' +
    '</a>';
  }

  /* ---------- avisos y compartir ---------- */

  function toast(message, tone) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.className = 'toast show' + (tone ? ' toast-' + tone : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.className = 'toast'; }, 3600);
  }

  function shareModel(model) {
    var base = location.href.split('#')[0];
    var url = base + '#/modelo/' + encodeURIComponent(model.id);
    var data = { title: model.nombre + ' — Origami', text: model.resumen, url: url };
    if (navigator.share) {
      navigator.share(data).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copyShare(url);
      });
    } else {
      copyShare(url);
    }
  }

  function copyShare(url) {
    function done() { toast('Enlace copiado al portapapeles.', 'ok'); }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(done).catch(function () { fallbackCopy(url, done); });
    } else {
      fallbackCopy(url, done);
    }
  }

  function fallbackCopy(text, done) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      done();
    } catch (err) {
      toast('Copia este enlace: ' + text);
    }
  }

  function randomModel() {
    if (!MODELOS.length) return;
    var current = lastRoute && lastRoute.id ? lastRoute.id : '';
    var pool = MODELOS.filter(function (m) { return m.id !== current; });
    var m = pool[Math.floor(Math.random() * pool.length)] || MODELOS[0];
    location.hash = '#/modelo/' + encodeURIComponent(m.id);
  }

  /* ---------- exportar ---------- */

  O.esc = esc;
  O.norm = norm;
  O.icon = icon;
  O.dots = dots;
  O.diffLabel = diffLabel;
  O.byId = byId;
  O.catName = catName;
  O.catDesc = catDesc;
  O.catCount = catCount;
  O.photoFor = photoFor;
  O.guideSteps = guideSteps;
  O.instructionCount = instructionCount;
  O.dailyFor = dailyFor;
  O.markDailyDone = markDailyDone;
  O.completeModel = completeModel;
  O.toggleFavorite = toggleFavorite;
  O.currentStreak = currentStreak;
  O.retoStreak = retoStreak;
  O.stats = stats;
  O.weekData = weekData;
  O.isDoneToday = isDoneToday;
  O.todayKey = todayKey;
  O.dateKey = dateKey;
  O.addDaysKey = addDaysKey;
  O.fmtLong = fmtLong;
  O.fmtShort = fmtShort;
  O.relativeDay = relativeDay;
  O.plural = plural;
  O.clamp = clamp;
  O.hashStr = hashStr;
  O.pageHead = pageHead;
  O.sectionHead = sectionHead;
  O.emptyState = emptyState;
  O.sourceLinks = sourceLinks;
  O.photoCredit = photoCredit;
  O.modelCard = modelCard;
  O.categoryTile = categoryTile;
  O.toast = toast;
  O.shareModel = shareModel;
  O.randomModel = randomModel;
  O.CAT_COLOR = CAT_COLOR;
  O.CAT_ICON = CAT_ICON;
  O.setLastRoute = function (route) { lastRoute = route; O.lastRoute = route; };
})(window);
