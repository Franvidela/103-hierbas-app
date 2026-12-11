/* ============================================================
   Origami - guía, reto y progreso
   Visor paso a paso, reto diario, progreso y acerca de.
   ============================================================ */
(function (root) {
  'use strict';

  var O = root.Origami;
  var esc = O.esc, icon = O.icon, cover = O.cover, dots = O.dots;

  /* ---------- visor paso a paso ---------- */

  function renderStep(id, paso) {
    var model = O.byId(id);
    if (!model) return O.renderNotFound();
    var steps = O.guideSteps(model);
    var total = steps.length;
    var n = O.clamp(parseInt(paso, 10) || 1, 1, total);
    var step = steps[n - 1] || steps[0];
    var isFinal = !!step.final;
    var done = O.isDoneToday(id);
    var comp = O.state.completados[id];
    var daily = O.dailyFor();
    var isDaily = daily.model.id === id;

    O.state.ultimo = { id: id, paso: n, ts: Date.now() };
    O.saveState();

    var prevHref = n > 1 ? '#/modelo/' + id + '/paso/' + (n - 1) : '#/modelo/' + id;
    var nextHref = n < total ? '#/modelo/' + id + '/paso/' + (n + 1) : '#/modelo/' + id;
    var progress = Math.round((n / total) * 100);

    var stage = step.svg
      ? '<div class="diagram-stage">' + step.svg + '</div>'
      : '<div class="text-stage">' + O.coverArt(model) + '<span class="text-stage-num">' + (isFinal ? '✓' : n) + '</span></div>';

    // Referencia del modelo terminado: foto libre o respaldo de polígonos.
    var photo = O.photoFor(model);
    var source = (model.fuentes && model.fuentes[0]) || null;
    var refMedia = photo
      ? '<img src="' + esc(photo.archivo) + '" alt="' + esc(model.nombre) + ' terminado" loading="lazy" decoding="async">'
      : '<div class="step-ref-art">' + O.coverArt(model) + '</div>';
    var refCredit = photo
      ? '<p class="tiny muted step-ref-credit">Foto: <a href="' + esc(photo.pagina) + '" target="_blank" rel="noopener noreferrer">' +
        esc(photo.autor) + '</a> · ' + esc(photo.licencia) + '</p>'
      : '';
    var refBox = isFinal ? '' :
      '<div class="step-ref">' +
        '<div class="step-ref-media">' + refMedia + '</div>' +
        '<div class="step-ref-text">' +
          '<p class="eyebrow">Modelo terminado</p>' +
          '<p class="tiny muted">Compárala mientras doblas: ayuda a ver proporciones y hacia dónde abren las solapas.</p>' +
          refCredit +
          (source ? '<a class="link tiny" href="' + esc(source.url) + '" target="_blank" rel="noopener">Tutorial original ' + icon('external', 13) + '</a>' : '') +
        '</div>' +
      '</div>';

    var jump = '<div class="step-jump" role="group" aria-label="Ir a un paso">' + steps.map(function (s, i) {
      var num = i + 1;
      return '<a class="step-dot' + (num === n ? ' is-current' : '') + '" href="#/modelo/' + id + '/paso/' + num +
        '"' + (num === n ? ' aria-current="step"' : '') + ' aria-label="Paso ' + num + (s.final ? ', figura terminada' : '') + '">' +
        (s.final ? icon('check', 13) : num) + '</a>';
    }).join('') + '</div>';

    var finishBox = '';
    if (isFinal) {
      finishBox = '<div class="finish-box">' +
        (isDaily ? '<p class="finish-daily">' + icon('spark', 15) + ' Esta figura es el reto de hoy.</p>' : '') +
        (done
          ? '<span class="done-badge">' + icon('check', 16) + 'Terminado hoy</span>'
          : '<button class="btn btn-primary" type="button" data-action="complete-model" data-id="' + id + '">' + icon('check', 17) + 'Marcar como terminado</button>') +
        (comp && !done ? '<p class="tiny muted">Ya lo terminaste el ' + esc(O.fmtShort(comp.fecha)) + '. Puedes repetirlo hoy.</p>' : '') +
        '</div>';
    }

    return '<div class="guide-page">' +
      '<div class="guide-top">' +
        '<a class="back-link" href="#/modelo/' + id + '">' + icon('arrow-left', 16) + esc(model.nombre) + '</a>' +
        '<div class="guide-progress"><span>Paso ' + n + ' de ' + total + '</span>' +
          '<div class="progress-track" role="progressbar" aria-valuemin="1" aria-valuemax="' + total + '" aria-valuenow="' + n + '"><i style="width:' + progress + '%"></i></div>' +
        '</div>' +
        '<button class="icon-btn" type="button" data-action="share" data-id="' + id + '" aria-label="Compartir esta figura">' + icon('share', 18) + '</button>' +
      '</div>' +

      '<section class="guide-stage">' +
        '<div class="stage-canvas">' + stage + '</div>' +
        '<div class="stage-copy">' +
          '<p class="eyebrow">' + (isFinal ? 'Figura terminada' : 'Paso ' + n + ' de ' + total) + (step.kind === 'diagram' ? ' · diagrama' : '') + '</p>' +
          '<h1>' + (isFinal ? '¡Listo!' : 'Paso ' + n) + '</h1>' +
          '<p class="step-text">' + esc(step.text) + '</p>' +
          (step.nota ? '<p class="step-note">' + icon('spark', 15) + '<span>' + esc(step.nota) + '</span></p>' : '') +
          (isFinal ? finishBox : '<p class="step-hint">' + icon('spark', 14) + ' Marca cada doblez antes de abrir. Si algo no coincide, deshaz y vuelve a intentarlo.</p>') +
          refBox +
          '<p class="key-hint">' + icon('arrow-left', 13) + icon('arrow-right', 13) + ' También puedes usar las flechas del teclado.</p>' +
        '</div>' +
      '</section>' +

      '<nav class="guide-nav" aria-label="Navegación de la guía">' +
        '<a class="btn btn-soft" href="' + prevHref + '">' + icon('arrow-left', 17) + 'Anterior</a>' +
        jump +
        (n < total
          ? '<a class="btn btn-primary" href="' + nextHref + '">Siguiente' + icon('arrow-right', 17) + '</a>'
          : '<a class="btn btn-primary" href="#/modelo/' + id + '">Volver a la ficha' + icon('arrow-right', 17) + '</a>') +
      '</nav>' +

      '<div class="guide-bottom">' +
        '<a class="link" href="#/modelo/' + id + '">' + icon('book', 15) + 'Ver la ficha completa</a>' +
        '<button class="link" type="button" data-action="print">' + icon('print', 15) + 'Imprimir la guía</button>' +
        '<button class="link" type="button" data-action="share" data-id="' + id + '">' + icon('share', 15) + 'Compartir</button>' +
      '</div>' +
    '</div>';
  }

  /* ---------- reto del día ---------- */

  function renderReto() {
    var daily = O.dailyFor();
    var st = O.stats();
    var keys = Object.keys(O.state.retos).filter(function (k) { return O.byId(O.state.retos[k].id); })
      .sort().reverse().slice(0, 10);

    var history = keys.map(function (k) {
      var rec = O.state.retos[k];
      var m = O.byId(rec.id);
      if (!m) return '';
      return '<li class="challenge-row' + (rec.hecho ? ' is-done' : '') + '">' +
        '<span class="challenge-date">' + esc(O.fmtShort(k)) + '</span>' +
        '<a class="challenge-model" href="#/modelo/' + m.id + '">' + esc(m.nombre) + '</a>' +
        '<span class="challenge-mark">' + (rec.hecho ? icon('check', 15) + 'Hecho' : 'Pendiente') + '</span>' +
      '</li>';
    }).join('');

    return '<div class="challenge-page">' +
      O.pageHead('Reto del día', 'Una figura al día',
        'Cada jornada elegimos un modelo distinto. No hay prisa: el reto es doblar, no competir. Si ya lo hiciste, tu racha queda guardada.') +

      '<section class="challenge-hero">' +
        '<div class="challenge-cover">' + cover(daily.model, { eager: true }) + '</div>' +
        '<div class="challenge-body">' +
          '<div class="spread"><p class="eyebrow">' + esc(O.fmtLong()) + '</p>' +
            (daily.hecho ? '<span class="done-badge">' + icon('check', 15) + 'Completado</span>' : '<span class="pending-badge">Te espera</span>') +
          '</div>' +
          '<h1>' + esc(daily.model.nombre) + '</h1>' +
          '<p class="lead">' + esc(daily.model.resumen) + '</p>' +
          '<div class="meta-row">' +
            '<span>' + dots(daily.model.dif) + esc(O.diffLabel(daily.model.dif)) + '</span>' +
            '<span>' + icon('clock', 14) + daily.model.min + ' min</span>' +
            '<span>' + icon('grid', 14) + esc(O.catName(daily.model.cat)) + '</span>' +
          '</div>' +
          '<div class="challenge-actions">' +
            '<a class="btn btn-primary" href="#/modelo/' + daily.model.id + '/paso/1">' + icon('play', 17) +
              (daily.hecho ? 'Volver a doblar' : 'Empezar el reto') + icon('arrow-right', 17) + '</a>' +
            (daily.hecho ? '' : '<button class="btn btn-soft" type="button" data-action="mark-daily">' + icon('check', 17) + 'Ya lo hice</button>') +
            '<button class="btn btn-ghost" type="button" data-action="random-model">' + icon('shuffle', 17) + 'Otro al azar</button>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="challenge-stats">' +
          '<div class="card stat-card"><span class="stat-icon">' + icon('flame', 22) + '</span><strong>' + st.racha + '</strong><span>' + O.plural(st.racha, 'día de racha', 'días de racha') + '</span></div>' +
          '<div class="card stat-card"><span class="stat-icon">' + icon('spark', 22) + '</span><strong>' + st.retoRacha + '</strong><span>' + O.plural(st.retoRacha, 'reto seguido', 'retos seguidos') + '</span></div>' +
          '<div class="card stat-card"><span class="stat-icon">' + icon('check', 22) + '</span><strong>' + st.retos + '</strong><span>' + O.plural(st.retos, 'reto completado', 'retos completados') + '</span></div>' +
          '<div class="card stat-card"><span class="stat-icon">' + icon('grid', 22) + '</span><strong>' + st.completados + '/' + st.total + '</strong><span>figuras hechas</span></div>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="challenge-split">' +
          '<div class="card"><p class="eyebrow">Cómo funciona</p><h2>Tres reglas simples</h2>' +
            '<ul class="rules-list">' +
              '<li><span>1</span><div><strong>Un modelo por día</strong><p>El mismo reto para todo el mundo. Cambia a medianoche.</p></div></li>' +
              '<li><span>2</span><div><strong>Termínalo a tu ritmo</strong><p>Puedes marcarlo al acabar la guía o cuando ya tengas la figura.</p></div></li>' +
              '<li><span>3</span><div><strong>La racha es un extra</strong><p>Si un día se escapa, no pasa nada: vuelve cuando quieras.</p></div></li>' +
            '</ul>' +
          '</div>' +
          '<div class="card"><p class="eyebrow">Historial</p><h2>Últimos retos</h2>' +
            (history ? '<ul class="challenge-history">' + history + '</ul>' : '<p class="small muted">Todavía no hay retos guardados. Empieza con el de hoy.</p>') +
          '</div>' +
        '</div>' +
      '</section>' +
    '</div>';
  }

  /* ---------- progreso ---------- */

  function miniRow(m, extra, type) {
    return '<a class="mini-row" href="#/modelo/' + m.id + '">' +
      '<span class="mini-cover">' + cover(m) + '</span>' +
      '<span class="mini-body"><strong>' + esc(m.nombre) + '</strong><small>' + esc(extra) + '</small></span>' +
      '<span class="mini-mark">' + icon(type === 'fav' ? 'heart' : 'check', 16, type === 'fav') + '</span>' +
    '</a>';
  }

  function renderProgreso() {
    var st = O.stats();
    var week = O.weekData();
    var max = Math.max.apply(null, week.map(function (d) { return d.count; }).concat([1]));
    var done = O.MODELOS.filter(function (m) { return O.state.completados[m.id]; })
      .sort(function (a, b) { return String(O.state.completados[b.id].fecha).localeCompare(String(O.state.completados[a.id].fecha)); });
    var favs = O.MODELOS.filter(function (m) { return O.state.favoritos[m.id]; });
    var acts = O.state.actividad.slice(0, 12).map(function (a) {
      var m = O.byId(a.id);
      if (!m) return '';
      return '<li><a class="activity-row" href="#/modelo/' + m.id + '">' +
        '<span class="activity-icon ' + (a.tipo === 'reto' ? 'is-reto' : '') + '">' + icon(a.tipo === 'reto' ? 'spark' : 'check', 15) + '</span>' +
        '<span class="activity-body"><strong>' + esc(m.nombre) + '</strong><small>' + (a.tipo === 'reto' ? 'Reto del día' : 'Modelo terminado') + ' · ' + esc(O.relativeDay(a.fecha)) + '</small></span>' +
      '</a></li>';
    }).join('');
    var pct = Math.round((st.completados / st.total) * 100);
    var bars = week.map(function (d) {
      var h = Math.max(5, Math.round((d.count / max) * 82));
      return '<div class="week-day' + (d.today ? ' today' : '') + '">' +
        '<span class="week-count">' + (d.count || '') + '</span>' +
        '<div class="week-bar" style="height:' + h + 'px" title="' + d.count + ' actividades"></div>' +
        '<span class="week-label">' + d.label + '</span></div>';
    }).join('');

    return '<div class="progress-page">' +
      O.pageHead('Tu progreso', 'La colección que ya existe',
        'Todo se guarda en este navegador, sin cuentas ni nubes. Si borras los datos del sitio, también se borra el progreso.') +

      '<section class="progress-hero card">' +
        '<div class="ring ring-lg" style="--value:' + pct + '"><div><strong>' + pct + '%</strong><small>del catálogo</small></div></div>' +
        '<div class="progress-hero-copy"><p class="eyebrow">Figuras terminadas</p><h2>' + st.completados + ' de ' + st.total + '</h2>' +
          '<p class="small muted">' + (st.completados ? 'Sigue así: cada figura suma una página a tu cuaderno de papel.' : 'Aún no hay figuras marcadas. Elige una fácil y empieza.') + '</p>' +
          '<div class="progress-hero-actions"><a class="btn btn-primary" href="#/catalogo">Explorar el catálogo' + icon('arrow-right', 16) + '</a>' +
          (st.favoritos ? '<a class="btn btn-soft" href="#/catalogo?fav=1">' + icon('heart', 16) + st.favoritos + ' favoritos</a>' : '') + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section"><div class="stat-grid">' +
        '<div class="card stat-card"><span class="stat-icon">' + icon('flame', 22) + '</span><strong>' + st.racha + '</strong><span>días de racha</span></div>' +
        '<div class="card stat-card"><span class="stat-icon">' + icon('trophy', 22) + '</span><strong>' + st.retos + '</strong><span>retos completados</span></div>' +
        '<div class="card stat-card"><span class="stat-icon">' + icon('heart', 22) + '</span><strong>' + st.favoritos + '</strong><span>favoritos guardados</span></div>' +
        '<div class="card stat-card"><span class="stat-icon">' + icon('spark', 22) + '</span><strong>' + st.retoRacha + '</strong><span>retos seguidos</span></div>' +
      '</div></section>' +

      '<section class="section"><div class="card"><div class="spread"><div><p class="eyebrow">Últimos siete días</p><h2>Tu ritmo de dobleces</h2></div>' +
        '<span class="tiny muted">' + week.reduce(function (s, d) { return s + d.count; }, 0) + ' actividades</span></div>' +
        '<div class="week">' + bars + '</div>' +
        '<p class="tiny muted">Una figura o un reto cuentan como actividad. La constancia vale más que la cantidad.</p>' +
      '</div></section>' +

      '<section class="section"><div class="progress-columns">' +
        '<div class="card"><div class="spread"><h2>Terminados</h2><span class="tiny muted">' + done.length + '</span></div>' +
          (done.length ? '<div class="mini-list">' + done.slice(0, 12).map(function (m) {
            var c = O.state.completados[m.id];
            return miniRow(m, O.catName(m.cat) + ' · ' + O.fmtShort(c.fecha) + (c.veces > 1 ? ' · ' + c.veces + ' veces' : ''), 'done');
          }).join('') + '</div>' : '<p class="small muted">Marca tus figuras como terminadas para verlas aquí.</p>') +
        '</div>' +
        '<div class="card"><div class="spread"><h2>Favoritos</h2><span class="tiny muted">' + favs.length + '</span></div>' +
          (favs.length ? '<div class="mini-list">' + favs.slice(0, 12).map(function (m) { return miniRow(m, O.catName(m.cat), 'fav'); }).join('') + '</div>' : '<p class="small muted">Toca el corazón de una figura para guardarla aquí.</p>') +
        '</div>' +
      '</div></section>' +

      '<section class="section"><div class="card"><div class="spread"><h2>Actividad reciente</h2><span class="tiny muted">' + O.state.actividad.length + '</span></div>' +
        (acts ? '<ul class="activity-list">' + acts + '</ul>' : '<p class="small muted">Aún no registramos actividad. Empieza por el reto del día.</p>') +
      '</div></section>' +

      '<section class="section"><div class="reset-card"><div><h2>Reiniciar progreso</h2><p class="small muted">Borra favoritos, figuras terminadas, retos e historial de este navegador. No se puede deshacer.</p></div>' +
        '<button class="btn btn-danger" type="button" data-action="reset-progress">' + icon('trash', 16) + 'Borrar todo</button></div></section>' +
    '</div>';
  }

  /* ---------- acerca de ---------- */

  function renderAcerca() {
    var fotos = [];
    var seen = {};
    O.MODELOS.forEach(function (m) {
      var f = O.photoFor(m);
      if (f && !seen[f.pagina]) { seen[f.pagina] = 1; fotos.push({ m: m, f: f }); }
    });
    var sources = [];
    var sourceSeen = {};
    O.MODELOS.forEach(function (m) {
      (m.fuentes || []).forEach(function (f) {
        if (!sourceSeen[f.url]) { sourceSeen[f.url] = 1; sources.push({ m: m, f: f }); }
      });
    });

    return '<div class="about-page">' +
      O.pageHead('Acerca de', 'Un cuaderno de dobleces',
        'Origami reúne 36 figuras explicadas en español, con un reto diario y un progreso que vive solo en tu navegador.') +

      '<section class="section"><div class="about-lead">' +
        '<div class="card"><p class="eyebrow">El proyecto</p><h2>Papel para todos</h2>' +
          '<p>Este es un proyecto independiente, sin publicidad ni cuentas. La idea es simple: aprender origami con instrucciones claras, respetando el trabajo de quienes publicaron los tutoriales originales. Cada ficha resume el proceso con palabras propias y enlaza a la fuente para que puedas ver los diagramas completos.</p>' +
          '<p>Los diagramas se dibujan desde cero con un pequeño simulador de dobleces planos y un repertorio de formas de papel. Cada paso muestra el estado del papel, la línea de doblez y la flecha del movimiento. Las fotografías de referencia vienen de Wikimedia Commons con licencia libre.</p>' +
        '</div>' +
        '<div class="card"><p class="eyebrow">Cómo leer una ficha</p><h2>Sin sorpresas</h2>' +
          '<ul class="about-list">' +
            '<li><strong>Dificultad:</strong> ' + dots(1) + ' principiante, ' + dots(2) + ' intermedio, ' + dots(3) + ' avanzado.</li>' +
            '<li><strong>Tiempo:</strong> estimación para una persona que dobla por primera vez.</li>' +
            '<li><strong>Papel:</strong> tamaño y tipo recomendado al inicio de cada ficha.</li>' +
            '<li><strong>Fuente:</strong> enlace al tutorial original para comparar los diagramas.</li>' +
          '</ul>' +
        '</div>' +
      '</div></section>' +

      '<section class="section"><div class="card"><p class="eyebrow">Materiales</p><h2>Qué papel usar</h2>' +
        '<div class="paper-table">' +
          '<div><strong>Papel de impresión</strong><span>80 g/m²</span><p>Barato y fácil de encontrar. Sirve para practicar; se arruga rápido en figuras complejas.</p></div>' +
          '<div><strong>Papel origami</strong><span>60–70 g/m²</span><p>El equilibrio ideal: delgado, resistente y con color por ambas caras. Empieza con 15 × 15 cm.</p></div>' +
          '<div><strong>Papel washi o seda</strong><span>30–50 g/m²</span><p>Muy flexible para flores y figuras delicadas. Necesita manos suaves.</p></div>' +
          '<div><strong>Cartulina o tarjeta</strong><span>120–200 g/m²</span><p>Para ranas saltarinas, cajas y juguetes que necesitan cuerpo. Cuesta más marcar los pliegues.</p></div>' +
        '</div>' +
        '<p class="tiny muted">Regla general: cuanto más pequeño el cuadrado, más difícil. Para empezar usa 15 cm; para flores, 20 cm.</p>' +
      '</div></section>' +

      '<section class="section"><div class="card"><p class="eyebrow">Investigación</p><h2>Fuentes consultadas</h2>' +
        '<p class="small muted">Los modelos y el orden de los dobleces se contrastaron con estos catálogos públicos. Los textos son resúmenes propios; los diagramas de terceros no se copian.</p>' +
        '<div class="source-buttons">' +
          '<a class="source-link" href="https://origami.guide/" target="_blank" rel="noopener noreferrer">' + icon('external', 18) + '<span><strong>Origami Guide</strong><small>origami.guide · catálogo de tutoriales</small></span></a>' +
          '<a class="source-link" href="https://www.foldnfly.com/" target="_blank" rel="noopener noreferrer">' + icon('external', 18) + '<span><strong>Fold\'NFly</strong><small>foldnfly.com · aviones de papel</small></span></a>' +
          '<a class="source-link" href="https://commons.wikimedia.org/" target="_blank" rel="noopener noreferrer">' + icon('external', 18) + '<span><strong>Wikimedia Commons</strong><small>fotografías con licencia libre</small></span></a>' +
        '</div>' +
        '<details class="source-details"><summary>Ver las fuentes de las 36 fichas ' + icon('chevron-down', 15) + '</summary>' +
          '<ul class="about-sources">' + sources.map(function (s) {
            return '<li><a href="' + esc(s.f.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.m.nombre) + ' — ' + esc(s.f.titulo) + '</a></li>';
          }).join('') + '</ul>' +
        '</details>' +
      '</div></section>' +

      '<section class="section"><div class="card"><p class="eyebrow">Créditos</p><h2>Fotografías</h2>' +
        '<p class="small muted">Las portadas usan fotografías de Wikimedia Commons con licencias libres. Cada imagen conserva el crédito de su autor y el enlace a su ficha original.</p>' +
        '<ul class="photo-credits">' + fotos.map(function (x) {
          return '<li><a href="' + esc(x.f.pagina) + '" target="_blank" rel="noopener noreferrer">' + esc(x.m.nombre) + '</a>' +
            '<span>' + esc(x.f.titulo) + ' · ' + esc(x.f.autor) + ' · ' + esc(x.f.licencia) + '</span></li>';
        }).join('') + '</ul>' +
      '</div></section>' +

      '<section class="section"><div class="about-lead">' +
        '<div class="card"><p class="eyebrow">Sin conexión</p><h2>Guárdala como app</h2>' +
          '<p>La app funciona sin internet después de la primera visita. En Android o escritorio, usa el botón de instalar del navegador. En iPhone o iPad: Compartir → Añadir a pantalla de inicio.</p>' +
          '<p class="tiny muted">Los datos de progreso se guardan con localStorage. No se envían a ningún servidor.</p>' +
        '</div>' +
        '<div class="card"><p class="eyebrow">Atajos</p><h2>Doblar con teclado</h2>' +
          '<ul class="shortcut-list">' +
            '<li><kbd>←</kbd><span>Paso anterior</span></li>' +
            '<li><kbd>→</kbd><span>Paso siguiente</span></li>' +
            '<li><kbd>Esc</kbd><span>Volver a la ficha</span></li>' +
            '<li><kbd>P</kbd><span>Imprimir la guía</span></li>' +
          '</ul>' +
          '<p class="tiny muted">Los atajos funcionan dentro de una guía paso a paso.</p>' +
        '</div>' +
      '</div></section>' +

      '<p class="about-foot">Origami · Versión 1.0 · Noviembre de 2026<br>Hecho con papel, paciencia y JavaScript sin dependencias.</p>' +
    '</div>';
  }

  /* ---------- 404 ---------- */

  function renderNotFound() {
    return '<div class="notfound">' + icon('search', 40) + '<p class="eyebrow">Error 404</p><h1>Esa figura no está en el catálogo</h1>' +
      '<p class="lead">Puede que el enlace esté mal escrito o que el modelo ya no exista. Vuelve al catálogo y elige otra figura.</p>' +
      '<div class="hero-actions"><a class="btn btn-primary" href="#/catalogo">Ir al catálogo' + icon('arrow-right', 17) + '</a>' +
      '<a class="btn btn-soft" href="#/inicio">Volver al inicio</a></div></div>';
  }

  O.renderStep = renderStep;
  O.renderReto = renderReto;
  O.renderProgreso = renderProgreso;
  O.renderAcerca = renderAcerca;
  O.renderNotFound = renderNotFound;
})(window);
