/* ============================================================
   Poemario — vistas
   Portada, antología, poema, colección y acerca.
   ============================================================ */
(function (root) {
  'use strict';

  var P = root.Poema;
  var esc = P.esc;
  var icon = P.icon;

  /* ---------- piezas compartidas ---------- */

  function pageHead(eyebrow, title, lead) {
    return '<section class="page-head"><p class="eyebrow">' + esc(eyebrow) + '</p><h1>' + esc(title) + '</h1>' +
      (lead ? '<p class="lead">' + esc(lead) + '</p>' : '') + '</section>';
  }

  function sectionHead(eyebrow, title, linkHtml) {
    return '<div class="section-head"><div>' + (eyebrow ? '<p class="eyebrow">' + esc(eyebrow) + '</p>' : '') +
      '<h2>' + esc(title) + '</h2></div>' + (linkHtml || '') + '</div>';
  }

  function emptyState(iconName, title, text, action) {
    return '<div class="empty-state">' + icon(iconName || 'feather', 32) + '<h3>' + esc(title) + '</h3>' +
      '<p>' + esc(text) + '</p>' + (action || '') + '</div>';
  }

  function tags(list, max) {
    return (list || []).slice(0, max || 3).map(function (t) {
      return '<span class="tag">' + esc(t) + '</span>';
    }).join('');
  }

  function metaRow(p) {
    var bits = [p.pais, p.epoca].filter(Boolean).join(' · ');
    return '<span>' + esc(bits) + '</span>' +
      '<span class="tag">' + esc(p.corriente) + '</span>' +
      (p.fragmento ? '<span class="tag">Fragmento</span>' : '') +
      (p.traduccion ? '<span class="tag">Trad. ' + esc(p.traduccion) + '</span>' : '');
  }

  function poemCard(p, opts) {
    opts = opts || {};
    var fav = P.isFav(p.id);
    var read = P.isRead(p.id);
    return '<li><article class="poem-card">' +
      '<a class="poem-card-link" href="#/poema/' + encodeURIComponent(p.id) + '">' +
        '<span class="poem-card-num">N.º ' + P.poemNumber(p) + ' · ' + esc(p.corriente) + (read ? ' · leído' : '') + '</span>' +
        '<span class="poem-card-title">' + esc(p.titulo) + '</span>' +
        (p.subtitulo ? '<span class="poem-card-sub">' + esc(p.subtitulo) + '</span>' : '') +
        '<span class="poem-card-author">' + esc(p.autor) + ' · ' + esc(p.pais || '') + '</span>' +
        '<span class="poem-card-excerpt">' + esc(P.excerpt(p, opts.lines || 3)) + '</span>' +
        '<span class="poem-card-foot">' +
          '<span class="poem-card-tags">' + tags(p.temas, 2) + '</span>' +
          '<span>' + esc(p.epoca || '') + '</span>' +
        '</span>' +
      '</a>' +
      '<button class="fav-btn' + (fav ? ' is-fav' : '') + '" type="button" data-action="favorite" data-id="' + esc(p.id) +
        '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Quitar de favoritos: ' : 'Añadir a favoritos: ') + esc(p.titulo) + '">' +
        icon('heart', 18, fav) +
      '</button>' +
    '</article></li>';
  }

  function poemGrid(list, opts) {
    if (!list.length) {
      return emptyState('search', 'No encontramos poemas', 'Prueba con otro autor, título, tema o corriente. También puedes borrar los filtros.');
    }
    return '<ul class="poem-grid">' + list.map(function (p) { return poemCard(p, opts); }).join('') + '</ul>';
  }

  function favButton(p, extraClass) {
    var fav = P.isFav(p.id);
    return '<button class="btn' + (fav ? ' is-fav' : '') + (extraClass ? ' ' + extraClass : '') + '" type="button" data-action="favorite" data-id="' + esc(p.id) +
      '" aria-pressed="' + fav + '">' + icon('heart', 18, fav) +
      '<span>' + (fav ? 'En favoritos' : 'Guardar') + '</span></button>';
  }

  function speakButton(p, extraClass) {
    var playing = P.speakingId() === p.id;
    return '<button class="btn' + (extraClass ? ' ' + extraClass : '') + '" type="button" data-action="speak" data-id="' + esc(p.id) +
      '" aria-pressed="' + playing + '">' + icon(playing ? 'pause' : 'play', 18, playing) +
      '<span>' + (playing ? 'Detener' : 'Escuchar') + '</span></button>';
  }

  function statBlock(value, label) {
    return '<div class="stat"><span class="stat-value">' + esc(value) + '</span><span class="stat-label">' + esc(label) + '</span></div>';
  }

  /* ---------- portada ---------- */

  function homePicks(todayId) {
    var start = P.indexOf(todayId);
    var out = [];
    var seen = {};
    seen[todayId] = true;
    for (var i = 1; i <= 12 && out.length < 6; i++) {
      var p = P.POEMAS[(start + i * 7) % P.POEMAS.length];
      if (!seen[p.id]) {
        seen[p.id] = true;
        out.push(p);
      }
    }
    return out;
  }

  function renderHome() {
    var daily = P.dailyFor();
    var p = daily.poema;
    var s = P.stats();
    var recent = P.archiveEntries().filter(function (e) { return e.key !== daily.key; }).slice(0, 3);
    var recentHtml = recent.length
      ? recent.map(function (e) {
          return '<a class="mini-day" href="#/poema/' + encodeURIComponent(e.poema.id) + '">' +
            '<strong>' + esc(e.poema.titulo) + '</strong><span>' + esc(P.relativeDay(e.key)) + '</span></a>';
        }).join('')
      : '<p class="panel-sub" style="margin:0">Tu archivo empieza hoy. Cada día que vuelvas, un poema nuevo quedará guardado aquí.</p>';

    return '<div class="page">' +
      '<section class="hero">' +
        '<article class="hero-card">' +
          '<p class="hero-date">' + icon('calendar', 15) + esc(P.fmtLong(daily.key)) + '</p>' +
          '<p class="hero-kicker">' + (daily.leido ? 'Poema de hoy · ya leído' : 'Poema de hoy') + '</p>' +
          '<h1 class="hero-title"><a href="#/poema/' + encodeURIComponent(p.id) + '">' + esc(p.titulo) + '</a></h1>' +
          (p.subtitulo ? '<p class="hero-sub">' + esc(p.subtitulo) + '</p>' : '') +
          '<p class="hero-author"><strong>' + esc(p.autor) + '</strong> · ' + esc([p.pais, p.epoca].filter(Boolean).join(', ')) + '</p>' +
          '<blockquote class="hero-excerpt">' + esc(P.excerpt(p, 9)) + '</blockquote>' +
          '<div class="hero-actions">' +
            '<a class="btn btn-primary" href="#/poema/' + encodeURIComponent(p.id) + '">' + icon('book', 18) + '<span>Leer el poema</span></a>' +
            favButton(p) +
            speakButton(p) +
            '<button class="btn" type="button" data-action="share" data-id="' + esc(p.id) + '">' + icon('share', 17) + '<span>Compartir</span></button>' +
          '</div>' +
        '</article>' +
        '<aside class="hero-side">' +
          '<section class="side-card">' +
            '<h2>Tu recorrido</h2>' +
            '<div class="stat-grid stat-grid-2">' +
              statBlock(s.racha, 'días seguidos') +
              statBlock(s.dias, 'días guardados') +
              statBlock(s.favoritos, 'favoritos') +
              statBlock(s.leidos, 'poemas leídos') +
            '</div>' +
          '</section>' +
          '<section class="side-card quote-card">' +
            '<h2>Del archivo</h2>' +
            recentHtml +
            '<div class="quote-actions"><a class="btn" href="#/coleccion">' + icon('arrow-right', 16) + '<span>Ver mi colección</span></a></div>' +
          '</section>' +
        '</aside>' +
      '</section>' +

      '<div class="rule-ornament" aria-hidden="true"><span>❧</span></div>' +

      '<section>' +
        sectionHead('Sigue explorando', 'Tesoros de la antología',
          '<a href="#/antologia">Ver los ' + P.total() + ' poemas ' + icon('arrow-right', 15) + '</a>') +
        '<div class="chip-row">' +
          ['Épica antigua', 'Siglo de Oro', 'Romanticismo', 'Modernismo', 'Generación del 27'].map(function (c) {
            return '<a class="chip" href="#/antologia?corriente=' + encodeURIComponent(c) + '">' + esc(c) + '</a>';
          }).join('') +
          '<a class="chip" href="#/antologia">Todas las corrientes</a>' +
        '</div>' +
        poemGrid(homePicks(p.id)) +
      '</section>' +

      '<section>' +
        sectionHead('Una biblioteca para volver', 'Cómo crece tu colección', '') +
        '<div class="side-card">' +
          '<p style="font-size:.94rem;color:var(--ink-soft);max-width:72ch">Cada jornada recibes un poema distinto, elegido de forma determinista entre las ' +
          P.total() + ' piezas de la antología: no se repite dentro de un ciclo y queda archivado en este dispositivo. ' +
          'Puedes guardar favoritos, escuchar los versos en voz alta, copiarlos o imprimirlos. Todo funciona sin conexión y sin cuentas.</p>' +
          '<div class="data-actions">' +
            '<a class="btn" href="#/coleccion">' + icon('book', 17) + '<span>Mi colección</span></a>' +
            '<a class="btn" href="#/acerca">' + icon('info', 17) + '<span>Acerca de la antología</span></a>' +
          '</div>' +
        '</div>' +
      '</section>' +

      footerNote() +
    '</div>';
  }

  /* ---------- antología ---------- */

  function corrienteChips(filters) {
    var counts = P.countBy('corriente');
    var all = '<button class="chip' + (!filters.corriente ? ' is-active' : '') + '" type="button" data-action="corriente-filter" data-value="" aria-pressed="' + !filters.corriente + '">Todas <small>' + P.total() + '</small></button>';
    return all + P.META.corrientes.map(function (c) {
      if (!counts[c]) return '';
      var on = filters.corriente === c;
      return '<button class="chip' + (on ? ' is-active' : '') + '" type="button" data-action="corriente-filter" data-value="' + esc(c) + '" aria-pressed="' + on + '">' +
        esc(c) + ' <small>' + counts[c] + '</small></button>';
    }).join('');
  }

  function results(filters) {
    var list = P.filterPoems(filters);
    var total = P.total();
    var meta = '<p class="results-meta"><span>' + list.length + ' de ' + total + ' ' + P.plural(list.length, 'poema', 'poemas') + '</span>' +
      (filters.q || filters.corriente || filters.tema || filters.fav
        ? '<button class="chip" type="button" data-action="clear-filters">Limpiar filtros</button>'
        : '<span>' + esc(P.META.corrientes.length) + ' corrientes · ' + esc(P.META.temas.length) + ' temas</span>') +
      '</p>';
    return meta + poemGrid(list);
  }

  function renderAntologia(filters) {
    var temaOptions = P.META.temas.map(function (t) {
      return '<option value="' + esc(t) + '"' + (filters.tema === t ? ' selected' : '') + '>' + esc(t) + '</option>';
    }).join('');
    var orders = [
      ['antologia', 'Orden de la antología'],
      ['titulo', 'Título (A–Z)'],
      ['autor', 'Autor (A–Z)'],
      ['favoritos', 'Favoritos primero']
    ];
    var orderOptions = orders.map(function (o) {
      return '<option value="' + o[0] + '"' + (filters.orden === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('');

    return '<div class="page">' +
      pageHead('Antología', 'Toda la poesía en un solo lugar',
        'De las epopeyas antiguas al haiku, con una amplia selección chilena y latinoamericana: ' + P.total() + ' piezas de dominio público, con su contexto, sus temas y sus traducciones.') +
      '<div class="toolbar">' +
        '<div class="search-box">' + icon('search', 17) +
          '<input class="search-input" id="antologia-q" type="search" value="' + esc(filters.q) + '" placeholder="Buscar por título, autor, verso o tema…" aria-label="Buscar en la antología" autocomplete="off">' +
          '<button class="search-clear" type="button" data-action="clear-search" aria-label="Borrar búsqueda"' + (filters.q ? '' : ' hidden') + '>' + icon('close', 15) + '</button>' +
        '</div>' +
        '<select class="select" id="antologia-tema" aria-label="Filtrar por tema">' +
          '<option value="">Todos los temas</option>' + temaOptions +
        '</select>' +
        '<select class="select" id="antologia-orden" aria-label="Ordenar poemas">' + orderOptions + '</select>' +
        '<button class="chip' + (filters.fav ? ' is-active' : '') + '" type="button" data-action="fav-filter" aria-pressed="' + filters.fav + '">' +
          icon('heart', 13, filters.fav) + ' Solo favoritos</button>' +
      '</div>' +
      '<div class="chip-row" id="corriente-chips">' + corrienteChips(filters) + '</div>' +
      '<div id="antologia-results">' + results(filters) + '</div>' +
      footerNote() +
    '</div>';
  }

  /* ---------- poema ---------- */

  function renderPoema(id) {
    var p = P.byId(id);
    if (!p) return renderNotFound();
    P.markRead(p.id);
    var nav = P.neighbours(p.id);
    var rel = P.related(p, 3);

    return '<div class="page poem-page">' +
      '<a class="back-link" href="#/antologia">' + icon('arrow-left', 15) + 'Volver a la antología</a>' +
      '<header class="poem-head">' +
        '<p class="poem-kicker">' + esc(p.corriente) + (p.fragmento ? ' · Fragmento' : '') + '</p>' +
        '<h1 class="poem-title">' + esc(p.titulo) + '</h1>' +
        (p.subtitulo ? '<p class="poem-subtitle">' + esc(p.subtitulo) + '</p>' : '') +
        '<p class="poem-byline">por <strong>' + esc(p.autor) + '</strong> · ' + esc(p.pais || '') + (p.epoca ? ' · ' + esc(p.epoca) : '') + '</p>' +
        '<div class="poem-meta-row">' + tags(p.temas, 4) + '</div>' +
      '</header>' +
      '<div class="poem-body" id="poem-body">' + esc(p.texto) + '</div>' +
      '<div class="poem-actions">' +
        speakButton(p) +
        favButton(p) +
        '<button class="btn" type="button" data-action="share" data-id="' + esc(p.id) + '">' + icon('share', 17) + '<span>Compartir</span></button>' +
        '<button class="btn" type="button" data-action="copy" data-id="' + esc(p.id) + '">' + icon('copy', 17) + '<span>Copiar</span></button>' +
        '<button class="btn" type="button" data-action="print">' + icon('print', 17) + '<span>Imprimir</span></button>' +
      '</div>' +
      (p.nota ? '<aside class="poem-note"><h2>Sobre este poema</h2><p>' + esc(p.nota) + '</p></aside>' : '') +
      (p.traduccion ? '<p class="poem-credit">Traducción: ' + esc(p.traduccion) + ' · Texto de dominio público.</p>' : '') +
      '<nav class="poem-nav" aria-label="Poemas anteriores y siguientes">' +
        (nav.prev ? '<a href="#/poema/' + encodeURIComponent(nav.prev.id) + '"><small>' + icon('arrow-left', 12) + ' Anterior</small><strong>' + esc(nav.prev.titulo) + '</strong></a>' : '<span></span>') +
        (nav.next ? '<a class="next" href="#/poema/' + encodeURIComponent(nav.next.id) + '"><small>Siguiente ' + icon('arrow-right', 12) + '</small><strong>' + esc(nav.next.titulo) + '</strong></a>' : '<span></span>') +
      '</nav>' +
      (rel.length ? '<section>' + sectionHead('Voces cercanas', 'También te puede gustar', '') + poemGrid(rel) + '</section>' : '') +
      footerNote() +
    '</div>';
  }

  /* ---------- colección ---------- */

  function favoriteList() {
    var favs = P.favoritePoems();
    if (!favs.length) {
      return emptyState('heart', 'Aún no tienes favoritos', 'Cuando un poema te detenga, pulsa el corazón y quedará guardado aquí para siempre.');
    }
    return '<ul class="fav-list">' + favs.map(function (p) {
      return '<li class="fav-item">' +
        '<div class="fav-item-body">' +
          '<a class="fav-item-title" href="#/poema/' + encodeURIComponent(p.id) + '">' + esc(p.titulo) + '</a>' +
          '<span class="fav-item-author">' + esc(p.autor) + ' · ' + esc(p.corriente) + '</span>' +
        '</div>' +
        '<button class="fav-btn is-fav" type="button" data-action="favorite" data-id="' + esc(p.id) + '" aria-pressed="true" aria-label="Quitar de favoritos: ' + esc(p.titulo) + '">' +
          icon('heart', 17, true) +
        '</button>' +
      '</li>';
    }).join('') + '</ul>';
  }

  function archiveTimeline() {
    var groups = P.monthGroups();
    if (!groups.length) {
      return emptyState('calendar', 'Tu archivo está vacío', 'Vuelve mañana y el poema del día se sumará a tu colección.');
    }
    return groups.map(function (g) {
      return '<h3 class="archive-month">' + esc(g.label) + '</h3>' +
        '<ul class="timeline">' + g.items.map(function (e) {
          var today = e.key === P.todayKey();
          return '<li' + (today ? ' class="today"' : '') + '>' +
            '<a class="day-card" href="#/poema/' + encodeURIComponent(e.poema.id) + '">' +
              '<p class="day-date">' + esc(P.relativeDay(e.key)) + ' · ' + esc(P.fmtMedium(e.key)) + (e.leido ? '<span class="day-badge">Leído</span>' : '') + '</p>' +
              '<p class="day-title">' + esc(e.poema.titulo) + '</p>' +
              '<p class="day-author">' + esc(e.poema.autor) + ' · ' + esc(e.poema.corriente) + '</p>' +
            '</a>' +
          '</li>';
        }).join('') + '</ul>';
    }).join('');
  }

  function renderColeccion() {
    var s = P.stats();
    var inicioTxt = P.fmtLong(s.inicio);
    return '<div class="page">' +
      pageHead('Tu biblioteca personal', 'Mi colección',
        'Los poemas que recibes cada día se guardan solos en este dispositivo, junto a los que marcas como favoritos.') +
      '<div class="collection-top">' +
        '<section class="panel streak-panel">' +
          '<div class="streak-flame" aria-hidden="true">' + icon('flame', 28) + '</div>' +
          '<div>' +
            '<strong>' + s.racha + ' ' + P.plural(s.racha, 'día', 'días') + '</strong>' +
            '<span>' + (s.racha > 0 ? 'de lectura seguida' : 'Empieza hoy tu racha') + ' · desde el ' + esc(inicioTxt) + '</span>' +
          '</div>' +
        '</section>' +
        '<section class="panel">' +
          '<div class="stat-grid" style="margin:0">' +
            statBlock(s.dias, 'días guardados') +
            statBlock(s.favoritos, 'favoritos') +
            statBlock(s.leidos, 'poemas leídos') +
            statBlock(s.total, 'en la antología') +
          '</div>' +
        '</section>' +
      '</div>' +

      '<section>' +
        sectionHead('Guardados con el corazón', 'Favoritos', '') +
        '<div class="panel">' + favoriteList() + '</div>' +
      '</section>' +

      '<section>' +
        sectionHead('Cada jornada, un poema', 'Archivo diario', '') +
        '<div class="panel">' + archiveTimeline() + '</div>' +
      '</section>' +

      '<section>' +
        sectionHead('Tu biblioteca, portable', 'Copia de seguridad', '') +
        '<div class="panel">' +
          '<p style="font-size:.92rem;color:var(--ink-soft);max-width:68ch">Tu colección vive únicamente en este navegador. Descarga una copia para no perderla o para llevarla a otro dispositivo.</p>' +
          '<div class="data-actions">' +
            '<button class="btn" type="button" data-action="export">' + icon('download', 17) + '<span>Descargar copia</span></button>' +
            '<a class="btn" href="#/acerca">' + icon('upload', 17) + '<span>Importar o reiniciar</span></a>' +
          '</div>' +
        '</div>' +
      '</section>' +

      footerNote() +
    '</div>';
  }

  /* ---------- acerca ---------- */

  function renderAcerca() {
    return '<div class="page">' +
      pageHead('Acerca de esta antología', 'Poemas para cada día',
        'Una biblioteca portátil de poesía clásica, épica, histórica y moderna. Sin cuentas, sin anuncios y sin conexión.') +
      '<div class="about-grid">' +
        '<section class="panel">' +
          '<h2>Qué es Poemario</h2>' +
          '<p>Una aplicación para leer un poema distinto cada jornada y conservar los que ya recibiste. La selección se calcula en tu dispositivo desde tu primer día, a partir de la fecha: no hay servidor, no se envía nada y el mismo día siempre trae el mismo poema.</p>' +
          '<p>La antología reúne ' + P.total() + ' piezas: epopeyas antiguas y medievales, poesía grecolatina, clásica china, persa y árabe-andalusí, Edad Media, Siglo de Oro, Romanticismo, Simbolismo, Modernismo, vanguardias, haiku, tradición oral, poesía chilena, poesía gauchesca, negrismo e indigenismo.</p>' +
        '</section>' +
        '<section class="panel">' +
          '<h2>Dominio público y traducciones</h2>' +
          '<p>Todos los textos incluidos pertenecen al dominio público. Las obras antiguas y extranjeras se presentan en traducciones también libres, o en versión libre elaborada para esta antología.</p>' +
          '<p>Las notas contextuales son redacción propia y no forman parte de la obra original.</p>' +
          '<ul class="source-list">' +
            '<li><strong>Homero</strong><small>Ilíada y Odisea · traducción de Luis Segalá y Estalella (1908, dominio público).</small></li>' +
            '<li><strong>Dante Alighieri</strong><small>Divina comedia · traducción de Bartolomé Mitre (dominio público).</small></li>' +
            '<li><strong>Luís de Camões</strong><small>Os Lusíadas · traducción de Luis Gómez de Tapia (1580, dominio público).</small></li>' +
            '<li><strong>Textos orientales y antiguos</strong><small>Gilgamesh, Bhagavad Gita, Ramayana, poesía china y persa · versión libre.</small></li>' +
          '</ul>' +
        '</section>' +
        '<section class="panel">' +
          '<h2>Cómo funciona el poema diario</h2>' +
          '<p>Cada ciclo recorre la antología completa en un orden mezclado de forma determinista. Al terminar un ciclo empieza otro con un orden nuevo. En tu primer ciclo ves los ' + P.total() + ' poemas antes de que alguno se repita; después, cada ciclo vuelve a barajar la antología.</p>' +
          '<p>Al abrir la aplicación por primera vez se guarda el poema de ese día. Cada día que vuelves se añade una jornada a tu archivo y a tu racha de lectura. Nada sale de tu navegador.</p>' +
        '</section>' +
        '<section class="panel">' +
          '<h2>Tus datos</h2>' +
          '<p>El archivo, los favoritos y las preferencias se guardan en el almacenamiento local del navegador. Si borras los datos del sitio, se pierden; por eso conviene descargar una copia de vez en cuando.</p>' +
          '<div class="data-actions">' +
            '<button class="btn" type="button" data-action="export">' + icon('download', 17) + '<span>Exportar</span></button>' +
            '<button class="btn" type="button" data-action="import">' + icon('upload', 17) + '<span>Importar</span></button>' +
            '<input id="import-file" type="file" accept="application/json,.json" hidden>' +
            '<button class="btn" type="button" data-action="reset">' + icon('trash', 17) + '<span>Reiniciar</span></button>' +
          '</div>' +
          '<p class="about-note">Al importar se combinan las lecturas y los favoritos del archivo con los que ya tienes. Reiniciar borra el archivo y los favoritos de este dispositivo.</p>' +
        '</section>' +
      '</div>' +

      '<section>' +
        sectionHead('Créditos', 'Hecho para leer despacio', '') +
        '<div class="panel">' +
          '<p style="font-size:.9rem;color:var(--ink-soft);max-width:70ch">«Poemario» es una antología independiente y sin fines comerciales. Los textos pertenecen al dominio público; la selección, las notas y el diseño son propios. Si encuentras una errata o una atribución dudosa, puedes corregirla en tu copia local del proyecto.</p>' +
          '<div class="data-actions">' +
            '<button class="btn" type="button" data-action="random">' + icon('shuffle', 17) + '<span>Poema al azar</span></button>' +
            '<button class="btn" type="button" data-action="theme">' + icon('feather', 17) + '<span>Modo día / noche</span></button>' +
          '</div>' +
        '</div>' +
      '</section>' +

      footerNote() +
    '</div>';
  }

  function footerNote() {
    return '<footer class="footer-note">' +
      '<strong>Poemario</strong> · ' + P.total() + ' poemas de dominio público · ' +
      '<span class="no-print">Una antología que crece contigo, sin conexión y sin prisas.</span>' +
    '</footer>';
  }

  /* ---------- 404 ---------- */

  function renderNotFound() {
    return '<div class="page">' +
      pageHead('Página no encontrada', 'Este poema no está en la antología',
        'El enlace puede estar incompleto o el poema ya no forma parte de la selección.') +
      emptyState('search', 'No encontramos esa página',
        'Vuelve a la portada del día o explora el índice completo de la antología.',
        '<div class="data-actions" style="justify-content:center">' +
          '<a class="btn btn-primary" href="#/hoy">' + icon('book', 17) + '<span>Volver a hoy</span></a>' +
          '<a class="btn" href="#/antologia">' + icon('list', 17) + '<span>Ver antología</span></a>' +
        '</div>') +
      footerNote() +
    '</div>';
  }

  /* ---------- API ---------- */

  P.pageHead = pageHead;
  P.sectionHead = sectionHead;
  P.emptyState = emptyState;
  P.poemCard = poemCard;
  P.poemGrid = poemGrid;
  P.antologiaResults = results;
  P.corrienteChips = corrienteChips;
  P.renderHome = renderHome;
  P.renderAntologia = renderAntologia;
  P.renderPoema = renderPoema;
  P.renderColeccion = renderColeccion;
  P.renderAcerca = renderAcerca;
  P.renderNotFound = renderNotFound;
  P.footerNote = footerNote;
})(window);
