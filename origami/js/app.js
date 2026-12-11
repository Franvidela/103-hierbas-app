/* ============================================================
   Origami - arranque y navegación
   Router por hash, eventos, catálogo en vivo y atajos.
   ============================================================ */
(function (root) {
  'use strict';

  var O = root.Origami;
  var main = document.getElementById('main');
  var lastRoute = null;
  var searchTimer = 0;
  var catalogState = { q: '', cat: '', dif: '', orden: 'destacados', fav: false };
  var ORDENES = { destacados: 1, nombre: 1, tiempo: 1, dificultad: 1 };

  /* ---------- router ---------- */

  function parseRoute() {
    var raw = location.hash || '#/inicio';
    var body = raw.replace(/^#/, '');
    var cut = body.indexOf('?');
    var path = cut >= 0 ? body.slice(0, cut) : body;
    var query = new URLSearchParams(cut >= 0 ? body.slice(cut + 1) : '');
    var parts = path.split('/').filter(Boolean).map(function (p) {
      try { return decodeURIComponent(p); } catch (err) { return p; }
    });
    var route = { view: 'inicio', id: null, paso: 1, query: query };
    if (parts[0] === 'inicio') route.view = 'inicio';
    else if (parts[0] === 'catalogo') route.view = 'catalogo';
    else if (parts[0] === 'modelo') {
      route.view = 'modelo';
      route.id = parts[1] || '';
      if (parts[2] === 'paso') {
        route.view = 'paso';
        route.paso = parseInt(parts[3], 10) || 1;
      }
    } else if (parts[0] === 'reto' || parts[0] === 'progreso' || parts[0] === 'acerca') {
      route.view = parts[0];
    } else if (parts[0]) {
      route.view = '404';
    }
    return route;
  }

  function titleFor(route) {
    if (route.view === 'catalogo') return 'Catálogo — Origami';
    if (route.view === 'reto') return 'Reto del día — Origami';
    if (route.view === 'progreso') return 'Tu progreso — Origami';
    if (route.view === 'acerca') return 'Acerca y fuentes — Origami';
    if (route.view === 'modelo' || route.view === 'paso') {
      var m = O.byId(route.id);
      if (!m) return 'Figura no encontrada — Origami';
      return route.view === 'paso'
        ? m.nombre + ' · Paso ' + route.paso + ' — Origami'
        : m.nombre + ' — Origami';
    }
    if (route.view === '404') return 'Página no encontrada — Origami';
    return 'Origami — Un cuadrado, mil formas';
  }

  function updateNav(view) {
    var key = view === 'modelo' || view === 'paso' ? 'catalogo' : (view === '404' ? 'inicio' : view);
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
    O.setLastRoute(route);
    if (route.view === 'catalogo') catalogState = fromQuery(route.query);

    var html;
    if (route.view === 'catalogo') html = O.renderCatalog(catalogState);
    else if (route.view === 'modelo') html = O.renderModel(route.id);
    else if (route.view === 'paso') html = O.renderStep(route.id, route.paso);
    else if (route.view === 'reto') html = O.renderReto();
    else if (route.view === 'progreso') html = O.renderProgreso();
    else if (route.view === 'acerca') html = O.renderAcerca();
    else if (route.view === '404') html = O.renderNotFound();
    else html = O.renderHome();

    main.innerHTML = html;
    document.title = titleFor(route);
    updateNav(route.view);
    if (!opts.keepScroll) {
      try { window.scrollTo(0, 0); } catch (err) { /* sin scroll */ }
    }
    try { main.focus({ preventScroll: true }); } catch (err) { /* foco opcional */ }
  }

  /* ---------- catálogo en vivo ---------- */

  function fromQuery(query) {
    var p = {
      q: query.get('q') || '',
      cat: query.get('cat') || '',
      dif: query.get('dif') || '',
      orden: query.get('orden') || 'destacados',
      fav: query.get('fav') === '1'
    };
    if (p.cat && !O.CATEGORIAS.some(function (c) { return c.id === p.cat; })) p.cat = '';
    if (p.dif && ['1', '2', '3'].indexOf(p.dif) < 0) p.dif = '';
    if (!ORDENES[p.orden]) p.orden = 'destacados';
    return p;
  }

  function catalogQuery(p) {
    var params = new URLSearchParams();
    if (p.q) params.set('q', p.q);
    if (p.cat) params.set('cat', p.cat);
    if (p.dif) params.set('dif', p.dif);
    if (p.orden && p.orden !== 'destacados') params.set('orden', p.orden);
    if (p.fav) params.set('fav', '1');
    var s = params.toString();
    return s ? '?' + s : '';
  }

  function syncCatalog() {
    if (!lastRoute || lastRoute.view !== 'catalogo') return;
    var list = O.filterModels(catalogState);
    var box = document.getElementById('catalog-results');
    if (box) box.innerHTML = O.catalogResults(list, catalogState);

    var input = document.getElementById('catalog-q');
    if (input && input.value !== catalogState.q) input.value = catalogState.q;
    var clear = document.querySelector('.search-clear');
    if (clear) clear.hidden = !catalogState.q;

    var catChips = document.querySelectorAll('#cat-chips [data-action="cat-filter"]');
    for (var i = 0; i < catChips.length; i++) {
      var onCat = (catChips[i].getAttribute('data-value') || '') === catalogState.cat;
      catChips[i].classList.toggle('is-active', onCat);
      catChips[i].setAttribute('aria-pressed', String(onCat));
    }
    var difChips = document.querySelectorAll('#dif-chips [data-action="dif-filter"]');
    for (var j = 0; j < difChips.length; j++) {
      var onDif = (difChips[j].getAttribute('data-value') || '') === catalogState.dif;
      difChips[j].classList.toggle('is-active', onDif);
      difChips[j].setAttribute('aria-pressed', String(onDif));
    }
    var fav = document.querySelector('[data-action="fav-filter"]');
    if (fav) {
      fav.classList.toggle('is-active', !!catalogState.fav);
      fav.setAttribute('aria-pressed', String(!!catalogState.fav));
    }
    try {
      history.replaceState(null, '', '#/catalogo' + catalogQuery(catalogState));
    } catch (err) { /* file:// u otro entorno */ }
  }

  function clearCatalogFilters() {
    catalogState = { q: '', cat: '', dif: '', orden: 'destacados', fav: false };
    var input = document.getElementById('catalog-q');
    if (input) input.value = '';
    var sort = document.getElementById('catalog-sort');
    if (sort) sort.value = 'destacados';
    syncCatalog();
    if (input) input.focus();
  }

  /* ---------- eventos ---------- */

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    var action = el.getAttribute('data-action');

    if (action === 'favorite') {
      e.preventDefault();
      if (O.toggleFavorite(el.getAttribute('data-id'))) render({ keepScroll: true });
      else render({ keepScroll: true });
      return;
    }

    if (action === 'complete-model') {
      e.preventDefault();
      if (O.completeModel(el.getAttribute('data-id'))) render({ keepScroll: true });
      return;
    }

    if (action === 'mark-daily') {
      e.preventDefault();
      if (O.markDailyDone()) render({ keepScroll: true });
      return;
    }

    if (action === 'share') {
      e.preventDefault();
      var id = el.getAttribute('data-id') || (lastRoute && lastRoute.id);
      var m = id ? O.byId(id) : null;
      if (m) O.shareModel(m);
      else O.toast('Abre una figura para compartirla.');
      return;
    }

    if (action === 'print') {
      e.preventDefault();
      window.print();
      return;
    }

    if (action === 'random-model') {
      e.preventDefault();
      O.randomModel();
      return;
    }

    if (action === 'reset-progress') {
      e.preventDefault();
      if (window.confirm('¿Borrar todo tu progreso de este navegador? Esta acción no se puede deshacer.')) {
        O.resetProgress();
        O.toast('Progreso reiniciado. Empieza de nuevo cuando quieras.');
        if (lastRoute && lastRoute.view === 'progreso') render({ keepScroll: true });
        else location.hash = '#/progreso';
      }
      return;
    }

    if (action === 'cat-filter') {
      e.preventDefault();
      catalogState.cat = el.getAttribute('data-value') || '';
      syncCatalog();
      return;
    }

    if (action === 'dif-filter') {
      e.preventDefault();
      catalogState.dif = el.getAttribute('data-value') || '';
      syncCatalog();
      return;
    }

    if (action === 'fav-filter') {
      e.preventDefault();
      catalogState.fav = !catalogState.fav;
      syncCatalog();
      return;
    }

    if (action === 'clear-search') {
      e.preventDefault();
      clearTimeout(searchTimer);
      catalogState.q = '';
      var input = document.getElementById('catalog-q');
      if (input) { input.value = ''; input.focus(); }
      syncCatalog();
      return;
    }

    if (action === 'clear-filters') {
      e.preventDefault();
      clearCatalogFilters();
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'catalog-q') {
      clearTimeout(searchTimer);
      var value = e.target.value;
      searchTimer = setTimeout(function () {
        catalogState.q = value;
        syncCatalog();
      }, 120);
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'catalog-sort') {
      catalogState.orden = ORDENES[e.target.value] ? e.target.value : 'destacados';
      syncCatalog();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (!lastRoute || lastRoute.view !== 'paso') return;
    var tag = (e.target && e.target.tagName ? e.target.tagName : '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    var model = O.byId(lastRoute.id);
    if (!model) return;
    var total = O.instructionCount(model) + 1;
    var n = O.clamp(lastRoute.paso, 1, total);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      location.hash = n < total ? '#/modelo/' + model.id + '/paso/' + (n + 1) : '#/modelo/' + model.id;
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      location.hash = n > 1 ? '#/modelo/' + model.id + '/paso/' + (n - 1) : '#/modelo/' + model.id;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      location.hash = '#/modelo/' + model.id;
    } else if ((e.key === 'p' || e.key === 'P') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      window.print();
    }
  });

  main.addEventListener('error', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('cover-photo')) {
      e.target.classList.add('is-missing');
    }
  }, true);

  window.addEventListener('hashchange', function () { render(); });

  if (!location.hash) {
    try { history.replaceState(null, '', '#/inicio'); } catch (err) { location.hash = '#/inicio'; }
  }
  render();
})(window);
