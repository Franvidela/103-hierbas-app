/*
 * Morse paso a paso · Traductor
 */
(function () {
  'use strict';

  const A = window.MorseApp;
  const { esc, codeHTML, icon } = A;

  const tr = {
    dir: 'toMorse',
    input: '',
    copy: ''
  };

  A.views.traductor = function () {
    renderTranslator();
  };

  function renderTranslator() {
    const isMorse = tr.dir === 'toMorse';
    const tim = A.timing();
    A.$('#main').innerHTML = `
      <div class="page translator-page">
        <header class="page-head">
          <div>
            <p class="kicker">Traductor</p>
            <h1>Texto ↔ morse</h1>
            <p class="page-lede">Escribe una frase y escúchala, o pega un mensaje en morse y descífralo. Las letras se separan con espacios y las palabras con una barra.</p>
          </div>
          <div class="speed-badge">
            <span class="mono">${tim.c} / ${tim.e} WPM</span>
            <span>carácter / efectiva</span>
          </div>
        </header>

        <div class="tr-tabs segmented" role="group" aria-label="Dirección de la traducción">
          <button type="button" data-action="tr-dir" data-dir="toMorse" class="${isMorse ? 'is-active' : ''}" aria-pressed="${isMorse}">Texto → Morse</button>
          <button type="button" data-action="tr-dir" data-dir="toText" class="${!isMorse ? 'is-active' : ''}" aria-pressed="${!isMorse}">Morse → Texto</button>
        </div>

        <div class="tr-grid">
          <section class="panel tr-panel">
            <label class="config-label" for="tr-input">${isMorse ? 'Texto de entrada' : 'Mensaje en morse'}</label>
            <textarea id="tr-input" class="tr-input" rows="6" spellcheck="false" autocapitalize="${isMorse ? 'sentences' : 'off'}" placeholder="${isMorse ? 'HOLA MUNDO' : '.... --- .-.. .- / -- ..- -. -.. ---'}">${esc(tr.input)}</textarea>
            <div class="tr-actions">
              <button class="btn btn-primary" type="button" data-action="tr-listen">${icon('play')}Escuchar</button>
              <button class="btn btn-soft" type="button" data-action="tr-copy">Copiar</button>
              <button class="btn btn-ghost" type="button" data-action="tr-swap">Invertir</button>
              <button class="btn btn-ghost" type="button" data-action="tr-clear">Limpiar</button>
            </div>
            <div class="tr-presets">
              <span class="muted">Ejemplos:</span>
              <button type="button" data-action="tr-preset" data-text="SOS SOS SOS">SOS</button>
              <button type="button" data-action="tr-preset" data-text="HOLA MUNDO">HOLA MUNDO</button>
              <button type="button" data-action="tr-preset" data-text="CQ CQ CQ DE MORSE">CQ</button>
              <button type="button" data-action="tr-preset" data-text="73 Y BUENA SUERTE">73</button>
            </div>
            <p class="config-help">${isMorse
              ? 'Se usa CH (----) y Ñ (--.--) si están activadas en Ajustes. Las tildes se normalizan: Á → A.'
              : 'Formato: letras separadas por espacios y palabras separadas por /. También acepta · y —.'}</p>
          </section>

          <section class="panel tr-panel tr-output-panel">
            <div class="tr-output-head">
              <span class="config-label">${isMorse ? 'Resultado en morse' : 'Resultado en texto'}</span>
              <span class="muted" id="tr-count"></span>
            </div>
            <div id="tr-output" class="tr-output"><p class="tr-placeholder">La traducción aparecerá aquí.</p></div>
            <p id="tr-note" class="tr-note"></p>
          </section>
        </div>

        <section class="panel tr-help">
          <p class="kicker">Recordatorio</p>
          <p>El morse no distingue mayúsculas. Los signos que no tienen equivalente se sustituyen por un espacio. Para leer morse pegado sin espacios no hay una separación única: usa espacios entre letras y <span class="mono">/</span> entre palabras.</p>
          <button class="text-link as-button" type="button" data-action="open-settings">Cambiar velocidad o CH/Ñ en Ajustes →</button>
        </section>
      </div>`;

    updateOutput();
  }

  function updateOutput() {
    const out = A.$('#tr-output');
    const note = A.$('#tr-note');
    const count = A.$('#tr-count');
    if (!out) return;

    if (!tr.input.trim()) {
      out.innerHTML = '<p class="tr-placeholder">La traducción aparecerá aquí.</p>';
      if (note) note.textContent = '';
      if (count) count.textContent = '';
      tr.copy = '';
      return;
    }

    if (tr.dir === 'toMorse') {
      const enc = A.encodeText(tr.input);
      tr.copy = enc.morse;
      if (!enc.items.length) {
        out.innerHTML = '<p class="tr-placeholder">No hay caracteres traducibles.</p>';
        if (note) note.textContent = '';
        if (count) count.textContent = '';
        return;
      }
      const blocks = [];
      let lastWord = -1;
      enc.items.forEach(function (item, idx) {
        if (item.word !== lastWord) {
          if (lastWord >= 0) blocks.push('<span class="word-sep" aria-hidden="true">/</span>');
          lastWord = item.word;
        }
        blocks.push(
          '<button class="morse-block" type="button" data-action="play-key" data-key="' + esc(item.key) + '" data-block="' + idx + '" aria-label="' + esc(item.key) + ': ' + esc(A.codeLabel(item.code)) + '">' +
          '<span class="mb-ch">' + esc(item.key) + '</span>' +
          '<span class="mb-code">' + codeHTML(item.code) + '</span>' +
          '</button>'
        );
      });
      out.innerHTML = '<div class="morse-blocks">' + blocks.join('') + '</div>' +
        '<pre class="morse-plain" aria-label="Morse en texto plano">' + esc(enc.morse) + '</pre>';
      if (count) count.textContent = enc.items.length + ' caracteres';
      if (note) {
        const normalized = A.normalizeText(tr.input).replace(/ /g, ' ');
        note.textContent = normalized !== tr.input.trim().toUpperCase()
          ? 'Se normalizaron tildes, mayúsculas o caracteres sin equivalente.'
          : '';
      }
    } else {
      const decoded = A.decodeMorse(tr.input);
      tr.copy = decoded;
      const unknown = decoded.includes('¿');
      out.innerHTML = '<div class="decoded-text">' + esc(decoded || '—') + '</div>';
      if (count) count.textContent = decoded.replace(/ /g, '').length + ' caracteres';
      if (note) note.textContent = unknown
        ? 'Hay patrones desconocidos (¿). Revisa que las letras estén separadas por espacios y las palabras por /.'
        : '';
    }
  }

  A.inputs['tr-input'] = function (el) {
    tr.input = el.value;
    updateOutput();
  };

  A.actions['tr-dir'] = function (el) {
    tr.dir = el.getAttribute('data-dir');
    tr.input = '';
    renderTranslator();
  };

  A.actions['tr-preset'] = function (el) {
    tr.input = el.getAttribute('data-text') || '';
    const input = A.$('#tr-input');
    if (input) input.value = tr.input;
    updateOutput();
  };

  A.actions['tr-clear'] = function () {
    tr.input = '';
    tr.copy = '';
    const input = A.$('#tr-input');
    if (input) { input.value = ''; input.focus(); }
    updateOutput();
  };

  A.actions['tr-swap'] = function () {
    const current = tr.copy;
    if (!current) {
      A.toast('Escribe algo para invertir la traducción.');
      return;
    }
    if (tr.dir === 'toMorse') {
      tr.dir = 'toText';
      tr.input = current;
    } else {
      tr.dir = 'toMorse';
      tr.input = current;
    }
    renderTranslator();
  };

  A.actions['tr-listen'] = function () {
    A.ensureAudio();
    if (!tr.input.trim()) {
      A.toast('Escribe algo para escucharlo.');
      return;
    }
    if (tr.dir === 'toMorse') {
      A.playText(tr.input, {
        onChar: function (idx) {
          A.$$('[data-block]').forEach(function (b) {
            b.classList.toggle('is-playing', Number(b.getAttribute('data-block')) === idx);
          });
        }
      });
    } else {
      const decoded = A.decodeMorse(tr.input);
      if (!decoded || decoded.includes('¿')) {
        A.toast('No se puede reproducir: hay patrones desconocidos.');
        return;
      }
      A.playText(decoded);
    }
  };

  A.actions['tr-copy'] = function () {
    if (!tr.copy) {
      A.toast('No hay nada que copiar.');
      return;
    }
    copyText(tr.copy);
  };

  function copyText(text) {
    const done = function () { A.toast('Copiado al portapapeles.'); };
    const fallback = function () {
      try {
        const ta = document.createElement('textarea');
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
        A.toast('No se pudo copiar en este navegador.');
      }
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }
})();
