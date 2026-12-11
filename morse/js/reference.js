/*
 * Morse paso a paso · Referencia y guía
 */
(function () {
  'use strict';

  const A = window.MorseApp;
  const D = A.D;
  const { esc, codeHTML, entryFor, entryName, charCard, icon } = A;

  const TABS = [
    { id: 'alfabeto', label: 'Alfabeto' },
    { id: 'numeros', label: 'Números' },
    { id: 'signos', label: 'Signos' },
    { id: 'prosignos', label: 'Prosignos' },
    { id: 'q', label: 'Código Q' },
    { id: 'fonetico', label: 'Fonético' },
    { id: 'abreviaturas', label: 'Abreviaturas' },
    { id: 'guia', label: 'Guía' }
  ];

  let refTab = 'alfabeto';
  let refQuery = '';

  A.views.referencia = function (param) {
    if (param && TABS.some(function (t) { return t.id === param; })) {
      if (refTab !== param) refQuery = '';
      refTab = param;
    }
    renderReference();
  };

  function renderReference() {
    const tab = TABS.find(function (t) { return t.id === refTab; }) || TABS[0];
    A.$('#main').innerHTML = `
      <div class="page reference-page">
        <header class="page-head">
          <div>
            <p class="kicker">Guía y referencia</p>
            <h1>Todo el código, a mano</h1>
            <p class="page-lede">El alfabeto completo con CH y Ñ, números, puntuación, prosignos, las 56 señales Q del PDF, alfabeto fonético, abreviaturas y el método de estudio.</p>
          </div>
          <div class="ref-note">
            <span class="mono">...---...</span>
            <span>SOS · socorro</span>
          </div>
        </header>

        <div class="ref-tabs" role="tablist" aria-label="Secciones de referencia">
          ${TABS.map(function (t) {
            return '<button class="ref-tab' + (t.id === refTab ? ' is-active' : '') + '" type="button" role="tab" aria-selected="' + (t.id === refTab) + '" data-action="ref-tab" data-tab="' + t.id + '">' + t.label + '</button>';
          }).join('')}
        </div>

        <div class="ref-toolbar">
          <label class="search-box" for="ref-search">
            <span aria-hidden="true">⌕</span>
            <input id="ref-search" type="search" value="${esc(refQuery)}" placeholder="Buscar en ${esc(tab.label.toLowerCase())}…" autocomplete="off" spellcheck="false">
          </label>
          <span class="ref-tab-note">Toca cualquier señal para escucharla.</span>
        </div>

        <div id="ref-body">${refBody()}</div>
      </div>`;
  }

  A.actions['ref-tab'] = function (el) {
    refTab = el.getAttribute('data-tab');
    refQuery = '';
    renderReference();
  };

  A.inputs['ref-search'] = function (el) {
    refQuery = el.value.trim();
    const body = A.$('#ref-body');
    if (body) body.innerHTML = refBody();
  };

  function match(query, fields) {
    if (!query) return true;
    const q = query.toLowerCase();
    return fields.join(' ').toLowerCase().includes(q);
  }

  function emptyResult() {
    return '<div class="empty-panel panel"><h2>Sin resultados</h2><p>Prueba con otra letra, una señal Q o una palabra del significado.</p></div>';
  }

  function refBody() {
    if (refTab === 'numeros') return numbersBody();
    if (refTab === 'signos') return punctuationBody();
    if (refTab === 'prosignos') return prosignsBody();
    if (refTab === 'q') return qBody();
    if (refTab === 'fonetico') return phoneticBody();
    if (refTab === 'abreviaturas') return abbreviationsBody();
    if (refTab === 'guia') return guideBody();
    return alphabetBody();
  }

  function alphabetBody() {
    const items = D.letters.filter(function (e) {
      return match(refQuery, [e.ch, e.code, e.phonetic || '', e.tip || '']);
    });
    if (!items.length) return emptyResult();
    return `
      <section class="ref-section">
        <div class="ref-section-head">
          <div><h2>Alfabeto internacional</h2><p>26 letras, más CH y Ñ. En morse español, CH y Ñ se envían como un solo signo.</p></div>
          <span class="ref-count">${items.length} señales</span>
        </div>
        <div class="char-grid">${items.map(function (e) { return charCard(e); }).join('')}</div>
        <div class="note-inline">
          <strong>Extensiones españolas:</strong> CH = <span class="mono">----</span> y Ñ = <span class="mono">--.--</span>. En el morse internacional estricto no existen; se usan en el tráfico en español. Las vocales acentuadas se suelen enviar sin tilde.
        </div>
      </section>`;
  }

  function numbersBody() {
    const items = D.digits.filter(function (e) { return match(refQuery, [e.ch, e.code, e.tip || '']); });
    if (!items.length) return emptyResult();
    return `
      <section class="ref-section">
        <div class="ref-section-head">
          <div><h2>Números</h2><p>Los diez dígitos siguen un patrón: cuentan puntos o rayas hasta cinco.</p></div>
          <span class="ref-count">${items.length} señales</span>
        </div>
        <div class="char-grid">${items.map(function (e) { return charCard(e); }).join('')}</div>
        <div class="note-inline">
          <strong>Números recortados:</strong> en CW es habitual abreviar 0 como <span class="mono">T</span>, 9 como <span class="mono">N</span> y 599 como <span class="mono">5NN</span>. Solo se usan cuando ambas estaciones saben que se envían números.
        </div>
      </section>`;
  }

  function punctuationBody() {
    const items = D.punctuation.filter(function (e) { return match(refQuery, [e.ch, e.name || '', e.code, e.tip || '']); });
    if (!items.length) return emptyResult();
    return `
      <section class="ref-section">
        <div class="ref-section-head">
          <div><h2>Signos de puntuación</h2><p>Los signos oficiales de la UIT y algunas convenciones no oficiales, marcadas en su descripción.</p></div>
          <span class="ref-count">${items.length} señales</span>
        </div>
        <div class="char-grid char-grid-punct">${items.map(function (e) { return charCard(e); }).join('')}</div>
      </section>`;
  }

  function prosignsBody() {
    const items = D.prosigns.filter(function (e) { return match(refQuery, [e.ch, e.name || '', e.code, e.tip || '']); });
    if (!items.length) return emptyResult();
    return `
      <section class="ref-section">
        <div class="ref-section-head">
          <div><h2>Prosignos</h2><p>Señales de procedimiento que se envían sin pausa entre sus letras: son un solo símbolo.</p></div>
          <span class="ref-count">${items.length} señales</span>
        </div>
        <div class="prosign-list">${items.map(function (e) {
          return `
            <article class="prosign-card">
              <div class="prosign-main">
                <span class="prosign-ch">${esc(e.ch)}</span>
                <span class="prosign-name">${esc(e.name || '')}</span>
              </div>
              <div class="prosign-code">${codeHTML(e.code)}</div>
              <p>${esc(e.tip || '')}</p>
              <button class="play-mini" type="button" data-action="play-key" data-key="${esc(e.ch)}" aria-label="Escuchar ${esc(e.ch)}">${icon('play')}</button>
            </article>`;
        }).join('')}</div>
      </section>`;
  }

  function qBody() {
    const items = D.qcodes.filter(function (q) { return match(refQuery, [q.code, q.text]); });
    if (!items.length) return emptyResult();
    return `
      <section class="ref-section">
        <div class="ref-section-head">
          <div><h2>Señales Q</h2><p>Lista del PDF «CODIGOS», cortesía de XE1GXI Fco. Javier Gutiérrez. Se envían como tres letras: QTH se oye «Q-T-H».</p></div>
          <span class="ref-count">${items.length} de ${D.qcodes.length}</span>
        </div>
        <div class="q-list" role="list">
          ${items.map(function (q) {
            return `
              <button class="q-row" type="button" role="listitem" data-action="play-text" data-text="${esc(q.code)}" aria-label="Escuchar ${esc(q.code)}: ${esc(q.text)}">
                <code class="q-code">${esc(q.code)}</code>
                <span class="q-text">${esc(q.text)}</span>
                <span class="q-play" aria-hidden="true">▶</span>
              </button>`;
          }).join('')}
        </div>
        <p class="note-inline">Las señales Q nacieron para el tráfico radiotelegráfico: una pregunta empieza con Q y se responde con la misma señal. En voz se usan mucho QTH, QSL, QRM, QRP y QSY.</p>
      </section>`;
  }

  function phoneticBody() {
    const items = D.phonetic.filter(function (e) { return match(refQuery, [e.ch, e.word, e.say]); });
    if (!items.length) return emptyResult();
    return `
      <section class="ref-section">
        <div class="ref-section-head">
          <div><h2>Alfabeto fonético</h2><p>El alfabeto de la OTAN, tal como aparece en el PDF. No es morse: sirve para deletrear por voz.</p></div>
          <span class="ref-count">${items.length} palabras</span>
        </div>
        <div class="phon-grid">${items.map(function (e) {
          return `
            <button class="phon-card" type="button" data-action="play-key" data-key="${esc(e.ch)}" aria-label="${esc(e.ch)}, ${esc(e.word)}. Reproducir la letra en morse">
              <span class="phon-letter">${esc(e.ch)}</span>
              <span class="phon-word">${esc(e.word)}</span>
              <span class="phon-say">${esc(e.say)}</span>
            </button>`;
        }).join('')}</div>
      </section>`;
  }

  function abbreviationsBody() {
    const items = D.abbreviations.filter(function (q) { return match(refQuery, [q.code, q.text]); });
    if (!items.length) return emptyResult();
    return `
      <section class="ref-section">
        <div class="ref-section-head">
          <div><h2>Abreviaturas de radio</h2><p>Atajos habituales en CW y en voz. No sustituyen al morse: se envían como letras normales.</p></div>
          <span class="ref-count">${items.length} abreviaturas</span>
        </div>
        <div class="abbr-list">${items.map(function (q) {
          return `
            <button class="abbr-row" type="button" data-action="play-text" data-text="${esc(q.code.replace(/[^A-Z0-9 ]/g, ' '))}" aria-label="Escuchar ${esc(q.code)}">
              <code>${esc(q.code)}</code>
              <span>${esc(q.text)}</span>
              <span class="q-play" aria-hidden="true">▶</span>
            </button>`;
        }).join('')}</div>
      </section>`;
  }

  function guideBody() {
    const q = refQuery.toLowerCase();
    const sections = D.guide.filter(function (g) {
      if (!q) return true;
      return [g.title, g.lead].concat(g.paragraphs).join(' ').toLowerCase().includes(q);
    });

    const guideHTML = sections.length
      ? sections.map(function (g, i) {
        return `
          <details class="guide-section"${i === 0 && !q ? ' open' : ''}>
            <summary>${esc(g.title)}</summary>
            <div class="guide-body">
              <p class="guide-lead">${esc(g.lead)}</p>
              ${g.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('')}
            </div>
          </details>`;
      }).join('')
      : emptyResult();

    const tim = A.timing();
    const ust = Math.round(tim.u);
    const rstTable = function (title, rows, head) {
      return '<div class="rst-table"><h4>' + title + ' <span>' + head + '</span></h4><div class="rst-rows">' +
        rows.map(function (r) { return '<div class="rst-row"><strong>' + r[0] + '</strong><span>' + r[1] + '</span></div>'; }).join('') +
        '</div></div>';
    };

    return `
      <section class="ref-section">
        <div class="ref-section-head">
          <div><h2>Cómo aprender morse</h2><p>Método, tiempos, historia y señales de radio. Todo lo que no cabe en una tabla.</p></div>
        </div>
        <div class="guide-sections">${guideHTML}</div>

        <div class="timing-card panel">
          <h3>Los tiempos, en unidades</h3>
          <div class="timing-lines">
            <div class="timing-line"><span class="timing-bar dot"></span><span>Punto</span><strong>1 unidad</strong></div>
            <div class="timing-line"><span class="timing-bar dash"></span><span>Raya</span><strong>3 unidades</strong></div>
            <div class="timing-line"><span class="timing-bar gap-one"></span><span>Pausa entre señales</span><strong>1 unidad</strong></div>
            <div class="timing-line"><span class="timing-bar gap-letter"></span><span>Pausa entre letras</span><strong>3 unidades</strong></div>
            <div class="timing-line"><span class="timing-bar gap-word"></span><span>Pausa entre palabras</span><strong>7 unidades</strong></div>
          </div>
          <p>Con tu velocidad actual (<strong>${tim.c} / ${tim.e} WPM</strong>): punto ${ust} ms, raya ${ust * 3} ms, pausa de letra ${Math.round(tim.letter)} ms y de palabra ${Math.round(tim.word)} ms.</p>
          <p class="muted">Fórmula: la duración del punto en milisegundos es 1200 ÷ WPM.</p>
        </div>

        <div class="rst-card panel">
          <h3>Informe RST</h3>
          <p>R = legibilidad (1–5), S = intensidad (1–9), T = tono (1–9). Un <strong>599</strong> es la señal perfecta. En CW se abrevia como <strong>5NN</strong>.</p>
          <div class="rst-grid">
            ${rstTable('R · legibilidad', D.rst.r, '1–5')}
            ${rstTable('S · intensidad', D.rst.s, '1–9')}
            ${rstTable('T · tono', D.rst.t, '1–9')}
          </div>
        </div>

        <div class="credits-card panel">
          <h3>Créditos y fuentes</h3>
          <p>El alfabeto morse, el alfabeto fonético y las 56 señales Q provienen del PDF <em>CODIGOS</em>, cortesía de <strong>XE1GXI Fco. Javier Gutiérrez</strong>. El resto es una adaptación didáctica propia basada en la recomendación ITU-R M.1677-1, la documentación pública sobre los métodos Koch y Farnsworth y la práctica de la radioafición.</p>
          <p class="muted">Morse paso a paso es un proyecto independiente, sin afiliación con la UIT, la ARRL ni ninguna asociación de radioaficionados. Las convenciones no oficiales (por ejemplo, ! o $) se indican en su ficha.</p>
        </div>
      </section>`;
  }
})();
