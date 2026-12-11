/* ============================================================
   Origami - vistas
   Inicio, catálogo, ficha de modelo y guía imprimible.
   ============================================================ */
(function (root) {
  'use strict';

  var O = root.Origami;
  var esc = O.esc, icon = O.icon, dots = O.dots, cover = O.cover;

  function heroArt() {
    return '<svg class="hero-art-svg" viewBox="0 0 520 470" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<radialGradient id="heroSun" cx="50%" cy="48%" r="55%">' +
          '<stop offset="0" stop-color="#f7e6c0" stop-opacity=".95"/>' +
          '<stop offset="1" stop-color="#f7e6c0" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<linearGradient id="heroWing" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#d4583d"/><stop offset="1" stop-color="#ab3c2b"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<circle cx="268" cy="224" r="196" fill="url(#heroSun)"/>' +
      '<circle cx="268" cy="224" r="150" fill="none" stroke="#c79a4b" stroke-opacity=".34" stroke-width="1" stroke-dasharray="2 9"/>' +
      '<ellipse cx="266" cy="392" rx="156" ry="20" fill="#241f1a" opacity=".08"/>' +
      '<g class="hero-float hero-float-a" opacity=".9">' +
        '<rect x="64" y="92" width="46" height="46" rx="4" fill="#3d4a6b" opacity=".85" transform="rotate(-13 87 115)"/>' +
        '<path d="M64 138 110 92" stroke="#fffdf7" stroke-opacity=".35"/>' +
      '</g>' +
      '<g class="hero-float hero-float-b" opacity=".85">' +
        '<rect x="408" y="300" width="58" height="58" rx="5" fill="#c79a4b" opacity=".75" transform="rotate(16 437 329)"/>' +
        '<path d="M408 300 466 358" stroke="#fffdf7" stroke-opacity=".4"/>' +
      '</g>' +
      '<g class="hero-float hero-float-c" opacity=".8">' +
        '<path d="M76 306 118 284 106 330Z" fill="#7b6b9c"/>' +
      '</g>' +
      '<g transform="translate(106 104) scale(4.65)">' +
        '<path d="M17 36 32 27 47 35 32 44Z" fill="url(#heroWing)"/>' +
        '<path d="M17 36 32 27 32 44Z" fill="#8f3122"/>' +
        '<path d="M32 27 23 12 43 20Z" fill="#f6efdf"/>' +
        '<path d="M32 27 23 12 32 27Z" fill="#ddcfb3"/>' +
        '<path d="M47 35 58 22 55 38Z" fill="#3d4a6b"/>' +
        '<path d="M17 36 6 40 18 43Z" fill="#3d4a6b"/>' +
        '<path d="M32 27 32 44" fill="none" stroke="#c79a4b" stroke-width="1.1" stroke-linecap="round" opacity=".9"/>' +
      '</g>' +
      '<g fill="none" stroke="#b8893f" stroke-width="1.5" stroke-linecap="round" opacity=".8">' +
        '<path d="M422 126v18M413 135h18"/>' +
        '<path d="M114 394v14M107 401h14"/>' +
        '<path d="M76 186v11M70.5 191.5h11"/>' +
      '</g>' +
      '<path d="M352 78c-12 0-22 9-22 20 0 14 22 30 22 30s22-16 22-30c0-11-10-20-22-20Z" fill="#c14a34" opacity=".12"/>' +
    '</svg>';
  }

  function ring(pct, label, sub) {
    return '<div class="ring" style="--value:' + pct + '"><div><strong>' + label + '</strong><small>' + sub + '</small></div></div>';
  }

  function renderHome() {
    var st = O.stats();
    var daily = O.dailyFor();
    var pct = Math.round((st.completados / st.total) * 100);
    var beginner = O.MODELOS.filter(function (m) { return m.dif === 1 && m.id !== daily.model.id; })
      .sort(function (a, b) { return a.min - b.min || a.nombre.localeCompare(b.nombre, 'es'); })
      .slice(0, 4);

    var dailyActions = daily.hecho
      ? '<a class="btn btn-soft" href="#/modelo/' + daily.model.id + '">' + icon('check', 17) + 'Ver la figura</a>'
      : '<a class="btn btn-primary" href="#/modelo/' + daily.model.id + '">Aceptar el reto' + icon('arrow-right', 17) + '</a>';

    return '<div class="home">' +
      '<section class="hero">' +
        '<div class="hero-copy">' +
          '<p class="eyebrow">Papel, dobleces y calma</p>' +
          '<h1>Un cuadrado de papel.<br><em>Mil formas.</em></h1>' +
          '<p class="lead">Guías en español para doblar animales, flores, aviones y juguetes. Sin pantallas de por medio: solo papel, tus manos y un reto nuevo cada día.</p>' +
          '<div class="hero-actions">' +
            '<a class="btn btn-primary" href="#/catalogo">Explorar el catálogo' + icon('arrow-right', 17) + '</a>' +
            '<a class="btn btn-ghost" href="#/reto">' + icon('spark', 17) + 'Reto de hoy</a>' +
          '</div>' +
          '<ul class="hero-stats">' +
            '<li><strong>' + st.total + '</strong><span>figuras</span></li>' +
            '<li><strong>' + O.CATEGORIAS.length + '</strong><span>colecciones</span></li>' +
            '<li><strong>' + st.completados + '</strong><span>hechas</span></li>' +
            '<li><strong>' + st.racha + '</strong><span>' + O.plural(st.racha, 'día de racha', 'días de racha') + '</span></li>' +
          '</ul>' +
        '</div>' +
        '<div class="hero-art">' + heroArt() + '<span class="hero-note">' + icon('spark', 14) + 'Grulla tradicional</span></div>' +
      '</section>' +

      '<section class="section">' +
        O.sectionHead('Reto de hoy', 'Una figura te está esperando',
          '<a class="link" href="#/reto">Ver el reto' + icon('arrow-right', 14) + '</a>') +
        '<article class="daily-card">' +
          '<div class="daily-cover">' + cover(daily.model, { eager: true }) +
            (daily.hecho ? '<span class="daily-check">' + icon('check', 14) + 'Completado</span>' : '') +
          '</div>' +
          '<div class="daily-body">' +
            '<p class="eyebrow">' + esc(O.fmtLong()) + '</p>' +
            '<h2>' + esc(daily.model.nombre) + '</h2>' +
            '<p class="daily-summary">' + esc(daily.model.resumen) + '</p>' +
            '<div class="meta-row">' +
              '<span>' + dots(daily.model.dif) + esc(O.diffLabel(daily.model.dif)) + '</span>' +
              '<span>' + icon('clock', 14) + daily.model.min + ' min</span>' +
              '<span>' + icon('grid', 14) + esc(O.catName(daily.model.cat)) + '</span>' +
            '</div>' +
            '<div class="daily-actions">' + dailyActions +
              '<a class="btn btn-soft" href="#/reto">Cómo funciona</a>' +
            '</div>' +
          '</div>' +
        '</article>' +
      '</section>' +

      '<section class="section">' +
        O.sectionHead('Para empezar', 'Cuatro figuras de pocos minutos',
          '<a class="link" href="#/catalogo?dif=1">Ver todas' + icon('arrow-right', 14) + '</a>') +
        '<div class="model-grid cols-4">' + beginner.map(O.modelCard).join('') + '</div>' +
      '</section>' +

      '<section class="section">' +
        O.sectionHead('Colecciones', 'Elige por dónde seguir',
          '<a class="link" href="#/catalogo">Todo el catálogo' + icon('arrow-right', 14) + '</a>') +
        '<div class="category-grid">' + O.CATEGORIAS.map(O.categoryTile).join('') + '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="home-split">' +
          '<div class="card progress-mini">' +
            ring(pct, pct + '%', 'del catálogo') +
            '<div class="progress-mini-copy">' +
              '<p class="eyebrow">Tu progreso</p>' +
              '<h2>' + (st.completados ? 'Llevas ' + st.completados + ' ' + O.plural(st.completados, 'figura', 'figuras') : 'Tu primera figura') + '</h2>' +
              '<p class="small muted">' + (st.completados
                ? 'Racha de ' + st.racha + ' ' + O.plural(st.racha, 'día', 'días') + ' y ' + st.favoritos + ' ' + O.plural(st.favoritos, 'favorito', 'favoritos') + '. Cada doblez cuenta.'
                : 'Marca una figura como terminada y empieza a construir tu colección de papel.') + '</p>' +
              '<a class="link" href="#/progreso">Ver mi progreso' + icon('arrow-right', 14) + '</a>' +
            '</div>' +
          '</div>' +
          '<div class="card how-card">' +
            '<p class="eyebrow">Cómo funciona</p>' +
            '<h2>Tres pasos, cero prisa</h2>' +
            '<ol class="how-list">' +
              '<li><span>1</span><div><strong>Elige una figura</strong><p>Filtra por colección, nivel o tiempo disponible.</p></div></li>' +
              '<li><span>2</span><div><strong>Sigue los dobleces</strong><p>Diagrama original en cada paso, con la línea de doblez y la flecha.</p></div></li>' +
              '<li><span>3</span><div><strong>Marca y comparte</strong><p>Guarda tu progreso y comparte el enlace de la figura.</p></div></li>' +
            '</ol>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<p class="source-note">' + icon('book', 16) +
        ' Las secuencias están basadas en tutoriales publicados por Origami Guide y Fold\'NFly; los textos y diagramas de este proyecto son originales. ' +
        '<a href="#/acerca">Ver fuentes y créditos</a>.</p>' +
    '</div>';
  }

  /* ---------- catálogo ---------- */

  function filterModels(p) {
    var list = O.MODELOS.slice();
    if (p.cat) list = list.filter(function (m) { return m.cat === p.cat; });
    if (p.dif) list = list.filter(function (m) { return String(m.dif) === String(p.dif); });
    if (p.fav) list = list.filter(function (m) { return !!O.state.favoritos[m.id]; });
    var q = O.norm(p.q);
    if (q) {
      list = list.filter(function (m) {
        return O.norm([m.nombre, m.en, m.resumen, m.papel, O.catName(m.cat), (m.tips || []).join(' ')].join(' ')).indexOf(q) >= 0;
      });
    }
    if (p.orden === 'nombre') {
      list.sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); });
    } else if (p.orden === 'tiempo') {
      list.sort(function (a, b) { return a.min - b.min || a.dif - b.dif; });
    } else if (p.orden === 'dificultad') {
      list.sort(function (a, b) { return a.dif - b.dif || a.min - b.min; });
    } else {
      list.sort(function (a, b) {
        return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || a.dif - b.dif || a.min - b.min || a.nombre.localeCompare(b.nombre, 'es');
      });
    }
    return list;
  }

  function chip(action, value, label, active, extra) {
    return '<button class="chip' + (active ? ' is-active' : '') + (extra ? ' ' + extra : '') + '" type="button" data-action="' +
      action + '" data-value="' + esc(value) + '" aria-pressed="' + active + '">' + label + '</button>';
  }

  function countHtml(list, p) {
    var bits = [];
    if (p.cat) bits.push(O.catName(p.cat));
    if (p.dif) bits.push(O.diffLabel(Number(p.dif)));
    if (p.q) bits.push('“' + p.q + '”');
    if (p.fav) bits.push('favoritos');
    return '<div class="catalog-count" id="catalog-count"><strong>' + list.length + '</strong> ' +
      O.plural(list.length, 'modelo', 'modelos') + (bits.length ? ' · ' + esc(bits.join(' · ')) : '') + '</div>';
  }

  function catalogResults(list, p) {
    if (!list.length) {
      return '<div id="catalog-count-wrap">' + countHtml(list, p) + '</div>' +
        O.emptyState('search', 'No encontramos esa figura',
          'Prueba con otro nombre, quita un filtro o vuelve a ver todo el catálogo.',
          '<button class="btn btn-primary" type="button" data-action="clear-filters">Quitar filtros</button>');
    }
    return countHtml(list, p) + '<div class="model-grid">' + list.map(O.modelCard).join('') + '</div>';
  }

  function renderCatalog(p) {
    var list = filterModels(p);
    var catChips = chip('cat-filter', '', 'Todos', !p.cat) +
      O.CATEGORIAS.map(function (c) { return chip('cat-filter', c.id, esc(c.nombre), p.cat === c.id); }).join('');
    var difChips = chip('dif-filter', '', 'Todos', !p.dif) +
      [1, 2, 3].map(function (d) { return chip('dif-filter', String(d), O.diffLabel(d), String(p.dif) === String(d)); }).join('');
    return '<div class="catalog-page">' +
      O.pageHead('Catálogo', '36 figuras, seis colecciones',
        'Busca por nombre, nivel o tiempo. Cada ficha tiene instrucciones en español, diagramas originales paso a paso, consejos y un enlace al tutorial que sirvió de base.') +
      '<section class="catalog-tools card">' +
        '<div class="search-field">' +
          icon('search', 19) +
          '<label class="sr-only" for="catalog-q">Buscar modelos</label>' +
          '<input id="catalog-q" type="search" value="' + esc(p.q) + '" placeholder="Buscar: grulla, flor, avión, caja…" autocomplete="off" spellcheck="false">' +
          '<button class="search-clear" type="button" data-action="clear-search" aria-label="Borrar búsqueda"' + (p.q ? '' : ' hidden') + '>' + icon('close', 16) + '</button>' +
        '</div>' +
        '<div class="filter-group"><span class="filter-label">Colección</span><div class="chips" id="cat-chips">' + catChips + '</div></div>' +
        '<div class="filter-row">' +
          '<div class="filter-group"><span class="filter-label">Nivel</span><div class="chips" id="dif-chips">' + difChips + '</div></div>' +
          '<label class="select-field"><span class="filter-label">Ordenar por</span><select id="catalog-sort">' +
            '<option value="destacados"' + (p.orden === 'destacados' ? ' selected' : '') + '>Destacados</option>' +
            '<option value="nombre"' + (p.orden === 'nombre' ? ' selected' : '') + '>Nombre A–Z</option>' +
            '<option value="tiempo"' + (p.orden === 'tiempo' ? ' selected' : '') + '>Menos tiempo</option>' +
            '<option value="dificultad"' + (p.orden === 'dificultad' ? ' selected' : '') + '>Más fáciles</option>' +
          '</select></label>' +
          '<button class="chip chip-fav' + (p.fav ? ' is-active' : '') + '" type="button" data-action="fav-filter" aria-pressed="' + !!p.fav + '">' +
            icon('heart', 15, p.fav) + 'Solo favoritos</button>' +
        '</div>' +
      '</section>' +
      '<div id="catalog-results">' + catalogResults(list, p) + '</div>' +
      '<p class="source-note">' + icon('book', 16) + ' ¿No sabes qué papel usar? Revisa la <a href="#/acerca">guía de materiales</a>.</p>' +
    '</div>';
  }

  /* ---------- ficha de modelo ---------- */

  function stepPreview(model, steps) {
    var n = Math.min(4, steps.length - 1);
    return '<ol class="step-preview">' + steps.slice(0, n).map(function (s, i) {
      return '<li>' +
        '<span class="step-preview-num">' + (i + 1) + '</span>' +
        '<div class="step-preview-body"><p>' + esc(s.text) + '</p>' +
          (s.svg ? '<div class="step-thumb">' + s.svg + '</div>' : '') +
        '</div>' +
      '</li>';
    }).join('') + '</ol>';
  }

  function printGuide(model, steps) {
    return '<section class="print-guide" aria-hidden="true">' +
      '<header class="print-head"><p class="eyebrow">Origami</p><h1>' + esc(model.nombre) + '</h1>' +
        '<p>' + esc(model.resumen) + '</p>' +
        '<p class="print-meta">' + esc(O.catName(model.cat)) + ' · ' + esc(O.diffLabel(model.dif)) + ' · ' + model.min + ' min · ' + esc(model.papel) + '</p>' +
      '</header>' +
      '<ol class="print-steps">' + steps.map(function (s, i) {
        return '<li><div class="print-text"><h2>' + (s.final ? 'Figura terminada' : 'Paso ' + (i + 1)) + '</h2>' +
          '<p>' + esc(s.text) + '</p>' + (s.nota ? '<p class="print-nota">' + esc(s.nota) + '</p>' : '') + '</div>' +
          (s.svg ? '<div class="print-fig">' + s.svg + '</div>' : '') + '</li>';
      }).join('') + '</ol>' +
      '<footer class="print-foot"><p>Fuente: ' + (model.fuentes || []).map(function (f) { return esc(f.titulo) + ' — ' + esc(f.url); }).join(' · ') + '</p>' +
      '<p>Texto y diagramas originales de Origami. Fotografías con licencia libre (ver créditos en la app).</p></footer>' +
    '</section>';
  }

  function renderModel(id) {
    var model = O.byId(id);
    if (!model) return O.renderNotFound();
    var steps = O.guideSteps(model);
    var total = steps.length;
    var instructions = O.instructionCount(model);
    var comp = O.state.completados[id];
    var doneToday = O.isDoneToday(id);
    var cont = O.state.ultimo && O.state.ultimo.id === id ? O.state.ultimo.paso : 0;
    var hasDiagram = !!model.diagrama;
    var related = O.MODELOS.filter(function (m) { return m.cat === model.cat && m.id !== id; })
      .sort(function (a, b) { return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || a.dif - b.dif; })
      .slice(0, 4);
    var fav = !!O.state.favoritos[id];

    var primary = '<a class="btn btn-primary" href="#/modelo/' + id + '/paso/1">' +
      icon(comp ? 'book' : 'play', 17) + (comp ? 'Repasar la guía' : 'Empezar la guía') + icon('arrow-right', 17) + '</a>';
    var continueBtn = (cont > 1 && cont < total)
      ? '<a class="btn btn-soft" href="#/modelo/' + id + '/paso/' + cont + '">Continuar en el paso ' + cont + '</a>' : '';

    return '<div class="detail-page">' +
      '<div class="screen-only">' +
        '<div class="detail-top">' +
          '<a class="back-link" href="#/catalogo">' + icon('arrow-left', 16) + 'Catálogo</a>' +
          '<div class="detail-tools">' +
            '<button class="icon-btn" type="button" data-action="share" data-id="' + id + '" aria-label="Compartir esta figura">' + icon('share', 18) + '<span>Compartir</span></button>' +
            '<button class="icon-btn" type="button" data-action="print" aria-label="Imprimir la guía">' + icon('print', 18) + '<span>Imprimir</span></button>' +
            '<button class="icon-btn fav-top' + (fav ? ' is-fav' : '') + '" type="button" data-action="favorite" data-id="' + id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Quitar de favoritos' : 'Añadir a favoritos') + '">' + icon('heart', 19, fav) + '<span>Favorito</span></button>' +
          '</div>' +
        '</div>' +

        '<section class="model-hero">' +
          '<div class="detail-cover-wrap">' +
            cover(model, { className: 'cover-tall', eager: true }) +
            O.photoCredit(model) +
          '</div>' +
          '<div class="detail-intro">' +
            '<p class="eyebrow"><a href="#/catalogo?cat=' + model.cat + '">' + esc(O.catName(model.cat)) + '</a> · ' + esc(O.diffLabel(model.dif)) + '</p>' +
            '<h1>' + esc(model.nombre) + '</h1>' +
            '<p class="model-en">' + esc(model.en) + '</p>' +
            '<p class="lead">' + esc(model.resumen) + '</p>' +
            '<div class="meta-grid">' +
              '<div><span>Dificultad</span><strong>' + dots(model.dif) + esc(O.diffLabel(model.dif)) + '</strong></div>' +
              '<div><span>Tiempo</span><strong>' + model.min + ' min</strong></div>' +
              '<div><span>Papel</span><strong>' + esc(model.papel) + '</strong></div>' +
              '<div><span>Guía</span><strong>' + instructions + ' ' + O.plural(instructions, 'paso', 'pasos') + (hasDiagram ? ' · diagrama' : '') + '</strong></div>' +
            '</div>' +
            '<div class="detail-actions">' + primary + continueBtn + '</div>' +
            (comp ? '<p class="done-note">' + icon('check', 15) + ' Terminado el ' + esc(O.fmtShort(comp.fecha)) +
              (comp.veces > 1 ? ' · ' + comp.veces + ' veces' : '') + '</p>' : '') +
            (hasDiagram ? '<p class="diagram-note">' + icon('spark', 15) + ' Cada paso trae un diagrama original dibujado por el proyecto, con la forma del papel, la línea de doblez y la flecha del movimiento.</p>' : '') +
          '</div>' +
        '</section>' +

        '<section class="section">' +
          '<div class="paper-card">' +
            '<span class="paper-icon">' + icon('book', 22) + '</span>' +
            '<div><strong>Lo que necesitas</strong><p>' + esc(model.papel) + '</p><small>Superficie lisa, las uñas para marcar y paciencia. Nada de tijeras salvo que la guía lo indique.</small></div>' +
          '</div>' +
        '</section>' +

        '<section class="section">' +
          O.sectionHead('Paso a paso', 'Así empieza la figura',
            '<span class="tiny muted">' + (total - 1) + ' pasos + figura terminada</span>') +
          stepPreview(model, steps) +
          '<a class="btn btn-soft btn-block" href="#/modelo/' + id + '/paso/1">' + icon('play', 17) + 'Ver la guía completa' + icon('arrow-right', 17) + '</a>' +
        '</section>' +

        '<section class="section">' +
          '<div class="detail-columns">' +
            '<div class="card tips-card"><h2>Consejos</h2><ul class="tips-list">' +
              (model.tips || []).map(function (t) { return '<li>' + icon('check', 14) + '<span>' + esc(t) + '</span></li>'; }).join('') +
            '</ul></div>' +
            '<div class="card fact-card"><p class="eyebrow">¿Sabías que…?</p><blockquote>' + esc(model.dato) + '</blockquote></div>' +
          '</div>' +
        '</section>' +

        '<section class="section">' +
          '<div class="card sources-card">' +
            '<div class="sources-head"><div><p class="eyebrow">Investigación</p><h2>Fuente original</h2></div>' + icon('external', 20) + '</div>' +
            '<p class="small muted">Las instrucciones y los diagramas son originales de este proyecto. Abre el tutorial del autor para comparar los dobleces, ver fotografías del modelo terminado o consultar variantes.</p>' +
            O.sourceLinks(model) +
          '</div>' +
        '</section>' +

        '<section class="section">' +
          '<div class="complete-card">' +
            '<div><p class="eyebrow">Progreso</p><h2>¿Ya lo terminaste?</h2><p class="small muted">' +
              (doneToday ? 'Ya está guardado en tu progreso de hoy.' : 'Márcalo para sumarlo a tu colección y mantener la racha.') + '</p></div>' +
            (doneToday
              ? '<span class="done-badge">' + icon('check', 16) + 'Terminado hoy</span>'
              : '<button class="btn btn-primary" type="button" data-action="complete-model" data-id="' + id + '">' + icon('check', 17) + 'Marcar como terminado</button>') +
          '</div>' +
        '</section>' +

        (related.length ? '<section class="section">' +
          O.sectionHead('Sigue doblando', 'Más de ' + O.catName(model.cat).toLowerCase(),
            '<a class="link" href="#/catalogo?cat=' + model.cat + '">Ver la colección' + icon('arrow-right', 14) + '</a>') +
          '<div class="model-grid cols-4">' + related.map(O.modelCard).join('') + '</div>' +
        '</section>' : '') +
      '</div>' +
      printGuide(model, steps) +
    '</div>';
  }

  O.filterModels = filterModels;
  O.renderHome = renderHome;
  O.renderCatalog = renderCatalog;
  O.renderModel = renderModel;
  O.catalogResults = catalogResults;
})(window);
