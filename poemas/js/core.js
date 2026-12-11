/* ============================================================
   Poemario — núcleo
   Estado, selección diaria, archivo, búsqueda y utilidades.
   ============================================================ */
(function (root) {
  'use strict';

  var P = root.Poema = root.Poema || {};

  var POEMAS = root.POEMAS_DATA || [];
  var META = root.POEMAS_META || { corrientes: [], temas: [] };
  var STORE_KEY = 'poemario.v1';
  var MAX_DIAS = 4000;

  var toastEl = typeof document !== 'undefined' ? document.getElementById('toast') : null;
  var toastTimer = 0;
  var orderCache = {};
  var lastRoute = null;

  P.POEMAS = POEMAS;
  P.META = META;

  var IDS = {};
  var INDEX = {};
  POEMAS.forEach(function (p, i) {
    IDS[p.id] = p;
    INDEX[p.id] = i;
  });

  /* ---------- estado ---------- */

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

  function freshState() {
    return {
      inicio: todayKey(),
      dias: {},
      favoritos: {},
      leidos: {},
      ajustes: { tema: 'auto' }
    };
  }

  function saneState(saved) {
    var base = freshState();
    if (!saved || typeof saved !== 'object') return base;
    var out = base;
    if (/^\d{4}-\d{2}-\d{2}$/.test(saved.inicio || '') && saved.inicio >= '2000-01-01') out.inicio = saved.inicio;
    if (saved.dias && typeof saved.dias === 'object') {
      Object.keys(saved.dias).forEach(function (k) {
        var rec = saved.dias[k];
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && rec && typeof rec.id === 'string' && byId(rec.id)) {
          out.dias[k] = { id: rec.id, leido: !!rec.leido };
        }
      });
    }
    if (saved.favoritos && typeof saved.favoritos === 'object') {
      Object.keys(saved.favoritos).forEach(function (id) {
        if (byId(id)) out.favoritos[id] = Number(saved.favoritos[id]) || Date.now();
      });
    }
    if (saved.leidos && typeof saved.leidos === 'object') {
      Object.keys(saved.leidos).forEach(function (id) {
        if (byId(id)) out.leidos[id] = Number(saved.leidos[id]) || Date.now();
      });
    }
    if (saved.ajustes && typeof saved.ajustes === 'object' && /^(auto|dia|noche)$/.test(saved.ajustes.tema || '')) {
      out.ajustes.tema = saved.ajustes.tema;
    }
    return out;
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return freshState();
      return saneState(JSON.parse(raw));
    } catch (err) {
      return freshState();
    }
  }

  var state = loadState();
  P.state = state;

  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (err) { /* modo privado */ }
  }
  P.saveState = saveState;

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
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
  function plural(n, one, many) { return n === 1 ? one : many; }

  function fmtLong(key) {
    var d = key ? parseKey(key) : new Date();
    var s = new Intl.DateTimeFormat('es-CL', { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function fmtMedium(key) {
    var d = key ? parseKey(key) : new Date();
    var s = new Intl.DateTimeFormat('es-CL', { weekday: 'short', day: 'numeric', month: 'short' }).format(d);
    return s.charAt(0).toUpperCase() + s.slice(1).replace(/\.$/, '');
  }
  function fmtMonth(key) {
    var d = key ? parseKey(key) : new Date();
    var s = new Intl.DateTimeFormat('es-CL', { month: 'long', year: 'numeric' }).format(d);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function relativeDay(key) {
    var today = todayKey();
    if (key === today) return 'Hoy';
    if (key === addDaysKey(today, -1)) return 'Ayer';
    var diff = Math.round((parseKey(today) - parseKey(key)) / 86400000);
    if (diff > 1 && diff < 8) return 'Hace ' + diff + ' días';
    return fmtMedium(key);
  }

  /* ---------- iconos ---------- */

  var ICONS = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/><path d="M8 7h8M8 10.5h6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    heart: '<path d="M12 20.5S3.8 15.6 3.8 9.7A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.2 3.1c0 5.9-8.2 10.8-8.2 10.8Z"/>',
    share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4M8.2 13.2l7.6 4"/>',
    print: '<path d="M7 9V3h10v6"/><path d="M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
    play: '<path d="M7 4.5v15l13-7.5z"/>',
    pause: '<path d="M7.5 4.5v15M16.5 4.5v15"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 20h16"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 20h16"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
    shuffle: '<path d="M3 7h4l10 10h4M3 17h4L17 7h4"/><path d="m18 4 3 3-3 3M18 14l3 3-3 3"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    'arrow-left': '<path d="M20 12H4"/><path d="m10 6-6 6 6 6"/>',
    'arrow-right': '<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',
    search: '<circle cx="10.7" cy="10.7" r="6.7"/><path d="m16 16 4.5 4.5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    spark: '<path d="M12 3.5c.4 4.6 2.9 7.1 7.5 7.5-4.6.4-7.1 2.9-7.5 7.5-.4-4.6-2.9-7.1-7.5-7.5 4.6-.4 7.1-2.9 7.5-7.5Z"/><path d="M19 17.5c.15 1.75 1.1 2.7 2.85 2.85-1.75.15-2.7 1.1-2.85 2.85-.15-1.75-1.1-2.7-2.85-2.85 1.75-.15 2.7-1.1 2.85-2.85Z"/>',
    flame: '<path d="M12 21c4 0 6.5-2.5 6.5-6 0-4.5-4.5-6.5-4.5-11-2 1.5-3 3.5-3 5.5 0 1.8-1 2.5-1.8 1.7C8.2 10.3 8 9 8 8c-1.4 1.6-2.5 4-2.5 7 0 3.5 2.5 6 6.5 6Z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    quote: '<path d="M9 7H5.5A2.5 2.5 0 0 0 3 9.5V13h6V9.5"/><path d="M9 13c0 3-1.5 4.8-4 6"/><path d="M20 7h-3.5A2.5 2.5 0 0 0 14 9.5V13h6V9.5"/><path d="M20 13c0 3-1.5 4.8-4 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M9.8 9.4a2.3 2.3 0 0 1 4.5.7c0 1.6-2.3 1.7-2.3 3.3"/><circle cx="12" cy="17.2" r=".9" fill="currentColor" stroke="none"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.6" cy="6" r="1.1" fill="currentColor" stroke="none"/><circle cx="3.6" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="3.6" cy="18" r="1.1" fill="currentColor" stroke="none"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    volume: '<path d="M4 9.5h3l5-4v13l-5-4H4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
    feather: '<path d="M20 4c-6 0-10.5 3-12 8l-2 6 6-2c5-1.5 8-6 8-12Z"/><path d="M4 20c2-5 6-9 11-11"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>'
  };

  function icon(name, size, filled) {
    var s = size || 18;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="' +
      (filled ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      (ICONS[name] || ICONS.spark) + '</svg>';
  }

  /* ---------- índice de poemas ---------- */

  function byId(id) { return IDS[id] || null; }
  function indexOf(id) { return INDEX[id] == null ? -1 : INDEX[id]; }
  function poemNumber(p) {
    var n = indexOf(p.id) + 1;
    return String(n).padStart(2, '0');
  }
  function total() { return POEMAS.length; }

  function excerpt(p, lines) {
    if (!p) return '';
    var all = String(p.texto || '').split('\n');
    var max = lines || 4;
    var out = [];
    for (var i = 0; i < all.length && out.length < max; i++) {
      if (all[i].trim() === '' && out.length === 0) continue;
      out.push(all[i]);
    }
    var text = out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    if (out.length < all.length) text += '…';
    return text;
  }

  function related(p, limit) {
    if (!p) return [];
    limit = limit || 3;
    var scored = POEMAS.filter(function (x) { return x.id !== p.id; }).map(function (x) {
      var score = 0;
      if (x.corriente === p.corriente) score += 4;
      (p.temas || []).forEach(function (t) {
        if ((x.temas || []).indexOf(t) >= 0) score += 2;
      });
      if (x.autor === p.autor) score += 3;
      if (x.pais === p.pais) score += 1;
      return { p: x, score: score };
    }).filter(function (x) { return x.score > 0; })
      .sort(function (a, b) { return b.score - a.score || indexOf(a.p.id) - indexOf(b.p.id); });
    return scored.slice(0, limit).map(function (x) { return x.p; });
  }

  function neighbours(id) {
    var i = indexOf(id);
    if (i < 0) return { prev: null, next: null };
    return {
      prev: i > 0 ? POEMAS[i - 1] : POEMAS[POEMAS.length - 1],
      next: i < POEMAS.length - 1 ? POEMAS[i + 1] : POEMAS[0]
    };
  }

  function randomPoem(excludeId) {
    if (!POEMAS.length) return null;
    var pool = POEMAS.filter(function (p) { return p.id !== excludeId; });
    if (!pool.length) pool = POEMAS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /* ---------- selección diaria ---------- */

  function cycleOrder(cycle) {
    var seed = 'poemario-' + state.inicio + '-ciclo-' + cycle;
    if (orderCache[seed]) return orderCache[seed];
    var arr = POEMAS.map(function (p) { return p.id; });
    var rnd = mulberry32(hashStr(seed));
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    // Evita que el primer poema de un ciclo repita el último del anterior.
    if (cycle > 0 && arr[0] === cycleOrder(cycle - 1)[arr.length - 1]) {
      var swap = arr[0];
      arr[0] = arr[1];
      arr[1] = swap;
    }
    orderCache[seed] = arr;
    return arr;
  }

  function cyclePosition(key) {
    var n = Math.round((parseKey(key) - parseKey(state.inicio)) / 86400000);
    var N = POEMAS.length;
    var cycle = Math.floor(n / N);
    return { cycle: cycle, pos: n - cycle * N };
  }

  function rawPick(key) {
    if (!POEMAS.length) return null;
    var cp = cyclePosition(key);
    return cycleOrder(cp.cycle)[cp.pos];
  }

  function pickDaily(key) {
    if (!POEMAS.length) return null;
    return rawPick(key);
  }

  function dailyFor(key) {
    key = key || todayKey();
    var rec = state.dias[key];
    if (!rec || !byId(rec.id)) {
      rec = { id: pickDaily(key), leido: false };
      if (key === todayKey()) state.dias[key] = rec;
      saveState();
    }
    var poem = byId(rec.id) || POEMAS[0];
    return { key: key, poema: poem, leido: !!rec.leido, rec: rec };
  }

  function ensureToday() {
    var key = todayKey();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(state.inicio) || state.inicio > key) state.inicio = key;
    if (!state.dias[key] || !byId(state.dias[key].id)) {
      state.dias[key] = { id: pickDaily(key), leido: false };
      saveState();
    }
  }

  function markRead(id) {
    if (!byId(id)) return false;
    var fresh = !state.leidos[id];
    state.leidos[id] = Date.now();
    var today = state.dias[todayKey()];
    if (today && today.id === id) today.leido = true;
    if (fresh) saveState();
    return fresh;
  }

  /* ---------- archivo y progreso ---------- */

  function archiveEntries() {
    return Object.keys(state.dias)
      .filter(function (k) { return byId(state.dias[k].id); })
      .sort(function (a, b) { return b.localeCompare(a); })
      .slice(0, MAX_DIAS)
      .map(function (k) {
        return {
          key: k,
          poema: byId(state.dias[k].id),
          leido: !!state.dias[k].leido || !!state.leidos[state.dias[k].id]
        };
      });
  }

  function currentStreak() {
    var key = todayKey();
    if (!state.dias[key] || !byId(state.dias[key].id)) {
      key = addDaysKey(key, -1);
      if (!state.dias[key] || !byId(state.dias[key].id)) return 0;
    }
    var n = 0;
    while (n < MAX_DIAS && state.dias[key] && byId(state.dias[key].id)) {
      n++;
      key = addDaysKey(key, -1);
    }
    return n;
  }

  function stats() {
    var entradas = archiveEntries();
    var autores = {};
    var corrientes = {};
    Object.keys(state.favoritos).forEach(function (id) {
      var p = byId(id);
      if (p) autores[p.autor] = true;
    });
    entradas.forEach(function (e) { corrientes[e.poema.corriente] = true; });
    return {
      total: POEMAS.length,
      dias: entradas.length,
      favoritos: Object.keys(state.favoritos).filter(function (id) { return !!byId(id); }).length,
      leidos: Object.keys(state.leidos).filter(function (id) { return !!byId(id); }).length,
      racha: currentStreak(),
      autores: Object.keys(autores).length,
      corrientes: Object.keys(corrientes).length,
      inicio: state.inicio
    };
  }

  function isFav(id) { return !!state.favoritos[id]; }
  function isRead(id) { return !!state.leidos[id]; }

  function toggleFavorite(id) {
    var p = byId(id);
    if (!p) return false;
    if (state.favoritos[id]) {
      delete state.favoritos[id];
      toast('Quitaste «' + p.titulo + '» de tus favoritos.');
    } else {
      state.favoritos[id] = Date.now();
      toast('Guardaste «' + p.titulo + '» en tus favoritos.', 'ok');
    }
    saveState();
    return !!state.favoritos[id];
  }

  function favoritePoems() {
    return Object.keys(state.favoritos)
      .filter(function (id) { return !!byId(id); })
      .sort(function (a, b) { return state.favoritos[b] - state.favoritos[a]; })
      .map(function (id) { return byId(id); });
  }

  function monthGroups() {
    var groups = [];
    var current = null;
    archiveEntries().forEach(function (e) {
      var label = fmtMonth(e.key);
      if (!current || current.label !== label) {
        current = { label: label, items: [] };
        groups.push(current);
      }
      current.items.push(e);
    });
    return groups;
  }

  /* ---------- búsqueda y filtros ---------- */

  function poemHaystack(p) {
    return norm([p.titulo, p.subtitulo, p.autor, p.pais, p.epoca, p.corriente,
      (p.temas || []).join(' '), p.nota, p.texto].join(' '));
  }

  function filterPoems(opts) {
    opts = opts || {};
    var q = norm(opts.q || '');
    var corriente = opts.corriente || '';
    var tema = opts.tema || '';
    var fav = !!opts.fav;
    var orden = opts.orden || 'antologia';
    var list = POEMAS.filter(function (p) {
      if (corriente && p.corriente !== corriente) return false;
      if (tema && (p.temas || []).indexOf(tema) < 0) return false;
      if (fav && !state.favoritos[p.id]) return false;
      if (q) {
        if (poemHaystack(p).indexOf(q) < 0) return false;
        var words = q.split(/\s+/).filter(Boolean);
        for (var i = 0; i < words.length; i++) {
          if (poemHaystack(p).indexOf(words[i]) < 0) return false;
        }
      }
      return true;
    });
    if (orden === 'titulo') {
      list.sort(function (a, b) { return norm(a.titulo).localeCompare(norm(b.titulo), 'es'); });
    } else if (orden === 'autor') {
      list.sort(function (a, b) { return norm(a.autor).localeCompare(norm(b.autor), 'es') || norm(a.titulo).localeCompare(norm(b.titulo), 'es'); });
    } else if (orden === 'epoca') {
      list.sort(function (a, b) { return indexOf(a.id) - indexOf(b.id); });
    } else if (orden === 'favoritos') {
      list.sort(function (a, b) { return (state.favoritos[b.id] || 0) - (state.favoritos[a.id] || 0); });
    }
    return list;
  }

  function countBy(field) {
    var out = {};
    POEMAS.forEach(function (p) {
      if (field === 'temas') {
        (p.temas || []).forEach(function (t) { out[t] = (out[t] || 0) + 1; });
      } else {
        var v = p[field];
        if (v) out[v] = (out[v] || 0) + 1;
      }
    });
    return out;
  }

  /* ---------- avisos, copiar y compartir ---------- */

  function toast(message, tone) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.className = 'toast show' + (tone ? ' toast-' + tone : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.className = 'toast'; }, 3600);
  }

  function poemUrl(p) {
    return location.href.split('#')[0] + '#/poema/' + encodeURIComponent(p.id);
  }

  function poemPlainText(p) {
    return p.titulo + '\n' + p.autor + '\n\n' + p.texto;
  }

  function copyText(text, okMessage) {
    function done() { toast(okMessage || 'Copiado al portapapeles.', 'ok'); }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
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
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) done();
      else toast('No se pudo copiar. Selecciona el texto y cópialo a mano.');
    } catch (err) {
      toast('No se pudo copiar. Selecciona el texto y cópialo a mano.');
    }
  }

  function copyPoem(p) {
    copyText(poemPlainText(p) + '\n\n— Vía Poemario\n' + poemUrl(p), 'Poema copiado al portapapeles.');
  }

  function sharePoem(p) {
    var data = {
      title: p.titulo + ' — ' + p.autor,
      text: '«' + p.titulo + '», de ' + p.autor + '.\n\n' + excerpt(p, 6),
      url: poemUrl(p)
    };
    if (navigator.share) {
      navigator.share(data).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copyText(poemPlainText(p) + '\n\n' + poemUrl(p), 'Poema copiado para compartir.');
      });
    } else {
      copyText(poemPlainText(p) + '\n\n' + poemUrl(p), 'Poema copiado para compartir.');
    }
  }

  /* ---------- lectura en voz alta ---------- */

  var speech = {
    supported: typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
    id: null,
    utter: null
  };

  function speak(p, onEnd) {
    if (!speech.supported) {
      toast('Tu navegador no tiene lectura en voz alta. Prueba con Chrome, Edge o Safari.');
      return false;
    }
    stopSpeaking();
    if (!p) return false;
    var u = new SpeechSynthesisUtterance(p.titulo + '. ' + p.autor + '. ' + p.texto);
    u.lang = 'es-ES';
    u.rate = 0.92;
    u.pitch = 1;
    var voices = window.speechSynthesis.getVoices();
    for (var i = 0; i < voices.length; i++) {
      if (/^es(-|_)/i.test(voices[i].lang)) { u.voice = voices[i]; break; }
    }
    u.onend = function () {
      speech.id = null;
      speech.utter = null;
      if (onEnd) onEnd();
    };
    u.onerror = function () {
      speech.id = null;
      speech.utter = null;
      if (onEnd) onEnd();
    };
    speech.id = p.id;
    speech.utter = u;
    window.speechSynthesis.speak(u);
    return true;
  }

  function stopSpeaking() {
    if (!speech.supported) return;
    try { window.speechSynthesis.cancel(); } catch (err) { /* sin voz */ }
    speech.id = null;
    speech.utter = null;
  }

  function speakingId() { return speech.id; }

  /* ---------- tema ---------- */

  function systemTheme() {
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'noche' : 'dia';
    } catch (err) {
      return 'dia';
    }
  }

  function applyTheme() {
    var pref = state.ajustes.tema || 'auto';
    var effective = pref === 'auto' ? systemTheme() : pref;
    document.documentElement.setAttribute('data-theme', effective);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', effective === 'noche' ? '#17120f' : '#f6f0e4');
    P.temaEfectivo = effective;
    return effective;
  }

  function toggleTheme() {
    var current = P.temaEfectivo || applyTheme();
    state.ajustes.tema = current === 'noche' ? 'dia' : 'noche';
    saveState();
    applyTheme();
    toast(state.ajustes.tema === 'noche' ? 'Modo noche activado.' : 'Modo día activado.');
    return state.ajustes.tema;
  }

  /* ---------- exportar / importar ---------- */

  function exportState() {
    var payload = {
      app: 'poemario',
      version: 1,
      exportado: new Date().toISOString(),
      estado: state
    };
    return JSON.stringify(payload, null, 2);
  }

  function downloadExport() {
    try {
      var blob = new Blob([exportState()], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'poemario-' + todayKey() + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      toast('Copia de tu colección descargada.', 'ok');
    } catch (err) {
      toast('No se pudo descargar la copia de seguridad.');
    }
  }

  function importState(text) {
    var parsed;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      throw new Error('El archivo no contiene JSON válido.');
    }
    var incoming = parsed && parsed.estado ? parsed.estado : parsed;
    if (!incoming || typeof incoming !== 'object' || (!incoming.dias && !incoming.favoritos)) {
      throw new Error('No parece una copia de Poemario.');
    }
    var merged = saneState(incoming);
    state.inicio = state.inicio < merged.inicio ? state.inicio : merged.inicio;
    Object.keys(merged.dias).forEach(function (k) { state.dias[k] = merged.dias[k]; });
    Object.keys(merged.favoritos).forEach(function (id) { state.favoritos[id] = merged.favoritos[id]; });
    Object.keys(merged.leidos).forEach(function (id) {
      if (!state.leidos[id] || state.leidos[id] < merged.leidos[id]) state.leidos[id] = merged.leidos[id];
    });
    ensureToday();
    saveState();
    return {
      dias: Object.keys(merged.dias).length,
      favoritos: Object.keys(merged.favoritos).length
    };
  }

  function resetData() {
    state = freshState();
    P.state = state;
    saveState();
    ensureToday();
    applyTheme();
    return state;
  }

  /* ---------- arranque ---------- */

  ensureToday();
  P.applyTheme = applyTheme;
  P.temaEfectivo = applyTheme();

  try {
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      if (mq.addEventListener) mq.addEventListener('change', function () {
        if ((state.ajustes.tema || 'auto') === 'auto') applyTheme();
      });
    }
  } catch (err) { /* entorno sin matchMedia */ }

  /* ---------- exportar API ---------- */

  P.esc = esc;
  P.norm = norm;
  P.icon = icon;
  P.clamp = clamp;
  P.plural = plural;
  P.hashStr = hashStr;
  P.byId = byId;
  P.indexOf = indexOf;
  P.poemNumber = poemNumber;
  P.total = total;
  P.excerpt = excerpt;
  P.related = related;
  P.neighbours = neighbours;
  P.randomPoem = randomPoem;
  P.pickDaily = pickDaily;
  P.dailyFor = dailyFor;
  P.ensureToday = ensureToday;
  P.markRead = markRead;
  P.archiveEntries = archiveEntries;
  P.currentStreak = currentStreak;
  P.stats = stats;
  P.isFav = isFav;
  P.isRead = isRead;
  P.toggleFavorite = toggleFavorite;
  P.favoritePoems = favoritePoems;
  P.monthGroups = monthGroups;
  P.filterPoems = filterPoems;
  P.countBy = countBy;
  P.toast = toast;
  P.copyPoem = copyPoem;
  P.copyText = copyText;
  P.sharePoem = sharePoem;
  P.speak = speak;
  P.stopSpeaking = stopSpeaking;
  P.speakingId = speakingId;
  P.speechSupported = function () { return speech.supported; };
  P.toggleTheme = toggleTheme;
  P.exportState = exportState;
  P.exportData = downloadExport;
  P.importState = importState;
  P.resetData = resetData;
  P.todayKey = todayKey;
  P.dateKey = dateKey;
  P.addDaysKey = addDaysKey;
  P.parseKey = parseKey;
  P.fmtLong = fmtLong;
  P.fmtMedium = fmtMedium;
  P.fmtMonth = fmtMonth;
  P.relativeDay = relativeDay;
  P.poemUrl = poemUrl;
  P.poemPlainText = poemPlainText;
  P.setLastRoute = function (route) { lastRoute = route; P.lastRoute = route; };
  P.getLastRoute = function () { return lastRoute; };
})(window);
