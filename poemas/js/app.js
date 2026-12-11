/* ============================================================
   Poemario — arranque y navegación
   Router por hash, filtros en vivo, acciones y atajos.
   ============================================================ */
(function (root) {
  'use strict';

  var P = root.Poema;
  var main = document.getElementById('main');
  var lastRoute = null;
  var searchTimer = 0;
  var filters = { q: '', corriente: '', tema: '', orden: 'antologia', fav: false };
  var ORDENES = { antologia: 1, titulo: 1, autor: 1, favoritos: 1 };

  /* ---------- router ---------- */

  function parseRoute() {
    var raw = location.hash || '#/hoy';
    var body = raw.replace(/^#/, '');
    var cut = body.indexOf('?');
    var path = cut >= 0 ? body.slice(0, cut) : body;
    var query = new URLSearchParams(cut >= 0 ? body.slice(cut + 1) : '');
    var parts = path.split('/').filter(Boolean).map(function (p) {
      try { return decodeURIComponent(p); } catch (err) { return p; }
    });
    var route = { view: 'hoy', id: null, query: query };
    if (!parts[0] || parts[0] === 'hoy') route.view = 'hoy';
    else if (parts[0] === 'antologia') route.view = 'antologia';
    else if (parts[0] === 'poema') {
      route.view = 'poema';
      route.id = parts[1] || '';
    } else if (parts[0] === 'coleccion' || parts[0] === 'acerca') {
      route.view = parts[0];
    } else {
      route.view = '404';
    }
    return route;
  }

  function titleFor(route) {
    if (route.view === 'antologia') return 'Antología — Poemario';
    if (route.view === 'coleccion') return 'Mi colección — Poemario';
    if (route.view === 'acerca') return 'Acerca de la antología — Poemario';
    if (route.view === 'poema') {
      var p = P.byId(route.id);
      return p ? p.titulo + ' — ' + p.autor + ' · Poemario' : 'Poema no encontrado — Poemario';
    }
    if (route.view === '404') return 'Página no encontrada — Poemario';
    return 'Poemario — Una antología para cada jornada';
  }

  function updateNav(view) {
    var key = view === 'poema' ? 'antologia' : (view === '404' ? 'hoy' : view);
    var links = document.querySelectorAll('[data-nav], [data-tab]');
    for (var i = 0; i < links.length; i++) {
      var el = links[i];
      var on = el.getAttribute('data-nav') === key || el.getAttribute('data-tab') === key;
      el.classList.toggle('is-active', on);
      if (on) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    }
    document.body.setAttribute('data-view', view);
  }

  function render(opts) {
    opts = opts || {};
    var route = parseRoute();
    lastRoute = route;
    P.setLastRoute(route);

    var html;
    if (route.view === 'antologia') {
      filters = fromQuery(route.query);
      html = P.renderAntologia(filters);
    } else if (route.view === 'poema') html = P.renderPoema(route.id);
    else if (route.view === 'coleccion') html = P.renderColeccion();
    else if (route.view === 'acerca') html = P.renderAcerca();
    else if (route.view === '404') html = P.renderNotFound();
    else html = P.renderHome();

    main.innerHTML = html;
    document.title = titleFor(route);
    updateNav(route.view);
    if (!opts.keepScroll) {
      try { window.scrollTo(0, 0); } catch (err) { /* sin scroll */ }
    }
    try { main.focus({ preventScroll: true }); } catch (err) { /* foco opcional */ }
  }

  /* ---------- filtros de la antología ---------- */

  function fromQuery(query) {
    var f = {
      q: query.get('q') || '',
      corriente: query.get('corriente') || '',
      tema: query.get('tema') || '',
      orden: query.get('orden') || 'antologia',
      fav: query.get('fav') === '1'
    };
    if (f.corriente && P.META.corrientes.indexOf(f.corriente) < 0) f.corriente = '';
    if (f.tema && P.META.temas.indexOf(f.tema) < 0) f.tema = '';
    if (!ORDENES[f.orden]) f.orden = 'antologia';
    return f;
  }

  function filterQuery(f) {
    var params = new URLSearchParams();
    if (f.q) params.set('q', f.q);
    if (f.corriente) params.set('corriente', f.corriente);
    if (f.tema) params.set('tema', f.tema);
    if (f.orden && f.orden !== 'antologia') params.set('orden', f.orden);
    if (f.fav) params.set('fav', '1');
    var s = params.toString();
    return s ? '?' + s : '';
  }

  function syncAntologia() {
    if (!lastRoute || lastRoute.view !== 'antologia') return;
    var box = document.getElementById('antologia-results');
    if (box) box.innerHTML = P.antologiaResults(filters);

    var chips = document.getElementById('corriente-chips');
    if (chips) chips.innerHTML = P.corrienteChips(filters);

    var input = document.getElementById('antologia-q');
    if (input && input.value !== filters.q) input.value = filters.q;
    var clear = document.querySelector('.search-clear');
    if (clear) clear.hidden = !filters.q;

    var tema = document.getElementById('antologia-tema');
    if (tema && tema.value !== filters.tema) tema.value = filters.tema;
    var orden = document.getElementById('antologia-orden');
    if (orden && orden.value !== filters.orden) orden.value = filters.orden;

    var fav = document.querySelector('[data-action="fav-filter"]');
    if (fav) {
      fav.classList.toggle('is-active', !!filters.fav);
      fav.setAttribute('aria-pressed', String(!!filters.fav));
    }
    try {
      history.replaceState(null, '', '#/antologia' + filterQuery(filters));
    } catch (err) { /* file:// u otro entorno */ }
  }

  function resetFilters() {
    filters = { q: '', corriente: '', tema: '', orden: 'antologia', fav: false };
    var input = document.getElementById('antologia-q');
    if (input) input.value = '';
    syncAntologia();
    if (input) input.focus();
  }

  /* ---------- acciones ---------- */

  function currentPoem() {
    if (lastRoute && lastRoute.view === 'poema') return P.byId(lastRoute.id);
    var daily = P.dailyFor();
    return daily.poema;
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    var action = el.getAttribute('data-action');
    var id = el.getAttribute('data-id');

    if (action === 'skip') {
      e.preventDefault();
      try { main.focus(); } catch (err) { /* foco opcional */ }
      try { main.scrollIntoView(); } catch (err) { /* sin scroll */ }
      return;
    }

    if (action === 'favorite') {
      e.preventDefault();
      P.toggleFavorite(id || (currentPoem() && currentPoem().id));
      render({ keepScroll: true });
      return;
    }

    if (action === 'speak') {
      e.preventDefault();
      var p = P.byId(id) || currentPoem();
      if (!p) return;
      if (P.speakingId() === p.id) {
        P.stopSpeaking();
        render({ keepScroll: true });
      } else {
        var started = P.speak(p, function () {
          if (lastRoute && lastRoute.view === 'poema') render({ keepScroll: true });
        });
        if (started) render({ keepScroll: true });
      }
      return;
    }

    if (action === 'share') {
      e.preventDefault();
      var sp = P.byId(id) || currentPoem();
      if (sp) P.sharePoem(sp);
      return;
    }

    if (action === 'copy') {
      e.preventDefault();
      var cp = P.byId(id) || currentPoem();
      if (cp) P.copyPoem(cp);
      return;
    }

    if (action === 'print') {
      e.preventDefault();
      window.print();
      return;
    }

    if (action === 'random') {
      e.preventDefault();
      var current = lastRoute && lastRoute.view === 'poema' ? lastRoute.id : null;
      var pick = P.randomPoem(current);
      if (pick) location.hash = '#/poema/' + encodeURIComponent(pick.id);
      return;
    }

    if (action === 'theme') {
      e.preventDefault();
      P.toggleTheme();
      return;
    }

    if (action === 'export') {
      e.preventDefault();
      P.exportData();
      return;
    }

    if (action === 'import') {
      e.preventDefault();
      var file = document.getElementById('import-file');
      if (file) file.click();
      return;
    }

    if (action === 'reset') {
      e.preventDefault();
      if (window.confirm('¿Borrar tu archivo, tus favoritos y tus preferencias de este dispositivo? Esta acción no se puede deshacer.')) {
        P.resetData();
        P.toast('Colección reiniciada. Hoy empieza un nuevo recorrido.');
        render({ keepScroll: true });
      }
      return;
    }

    if (action === 'corriente-filter') {
      e.preventDefault();
      filters.corriente = el.getAttribute('data-value') || '';
      syncAntologia();
      return;
    }

    if (action === 'fav-filter') {
      e.preventDefault();
      filters.fav = !filters.fav;
      syncAntologia();
      return;
    }

    if (action === 'clear-search') {
      e.preventDefault();
      clearTimeout(searchTimer);
      filters.q = '';
      var input = document.getElementById('antologia-q');
      if (input) { input.value = ''; input.focus(); }
      syncAntologia();
      return;
    }

    if (action === 'clear-filters') {
      e.preventDefault();
      resetFilters();
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'antologia-q') {
      clearTimeout(searchTimer);
      var value = e.target.value;
      searchTimer = setTimeout(function () {
        filters.q = value;
        syncAntologia();
      }, 140);
    }
  });

  document.addEventListener('change', function (e) {
    if (!e.target) return;
    if (e.target.id === 'antologia-orden') {
      filters.orden = ORDENES[e.target.value] ? e.target.value : 'antologia';
      syncAntologia();
    } else if (e.target.id === 'antologia-tema') {
      filters.tema = P.META.temas.indexOf(e.target.value) >= 0 ? e.target.value : '';
      syncAntologia();
    } else if (e.target.id === 'import-file') {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var res = P.importState(String(reader.result || ''));
          P.toast('Copia importada: ' + res.dias + ' días y ' + res.favoritos + ' favoritos.', 'ok');
        } catch (err) {
          P.toast(err && err.message ? err.message : 'No se pudo importar el archivo.');
        }
        e.target.value = '';
        render({ keepScroll: true });
      };
      reader.onerror = function () {
        P.toast('No se pudo leer el archivo.');
        e.target.value = '';
      };
      reader.readAsText(file);
    }
  });

  /* ---------- teclado ---------- */

  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName ? e.target.tagName : '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select';
    if (e.key === 'Escape') {
      if (P.speakingId()) {
        P.stopSpeaking();
        render({ keepScroll: true });
      }
      return;
    }
    if (typing) return;

    if (e.key === '/' && lastRoute && lastRoute.view === 'antologia') {
      var input = document.getElementById('antologia-q');
      if (input) { e.preventDefault(); input.focus(); }
      return;
    }

    if (!lastRoute || lastRoute.view !== 'poema') return;
    var p = P.byId(lastRoute.id);
    if (!p) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      var next = P.neighbours(p.id).next;
      if (next) location.hash = '#/poema/' + encodeURIComponent(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      var prev = P.neighbours(p.id).prev;
      if (prev) location.hash = '#/poema/' + encodeURIComponent(prev.id);
    } else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      P.toggleFavorite(p.id);
      render({ keepScroll: true });
    }
  });

  /* ---------- arranque ---------- */

  window.addEventListener('hashchange', function () {
    P.stopSpeaking();
    render();
  });

  if (!location.hash) {
    try { history.replaceState(null, '', '#/hoy'); } catch (err) { location.hash = '#/hoy'; }
  }
  render();
})(window);
