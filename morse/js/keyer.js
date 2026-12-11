/*
 * Morse paso a paso · Manipulador (tecla recta)
 */
(function () {
  'use strict';

  const A = window.MorseApp;
  const { esc, codeHTML, entryFor, icon } = A;

  const keyer = {
    mode: 'practice',
    target: 'K',
    buffer: [],
    text: '',
    down: false,
    startedAt: 0,
    lastMs: 0,
    lastSym: '',
    lastResult: null,
    feedback: '',
    feedbackOk: null,
    streak: 0,
    best: 0,
    reveal: false,
    commitTimer: 0,
    newTimer: 0
  };

  function threshold() {
    return Math.max(110, Math.round(A.timing().u * 2));
  }

  function commitGap() {
    return Math.max(480, Math.round(A.timing().letter * 1.1));
  }

  function targetPool() {
    const pool = A.learnedKeys().filter(function (k) {
      return String(k).length === 1 && /^[A-Z0-9Ñ]$/.test(k) && entryFor(k);
    });
    return pool.length ? pool : ['E', 'T', 'K', 'M'];
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function newTarget() {
    const pool = targetPool();
    let next = pick(pool);
    if (pool.length > 1) {
      let guard = 0;
      while (next === keyer.target && guard++ < 10) next = pick(pool);
    }
    keyer.target = next;
    keyer.buffer = [];
    keyer.feedback = '';
    keyer.feedbackOk = null;
    keyer.reveal = false;
    keyer.lastResult = null;
    clearTimeout(keyer.newTimer);
    clearTimeout(keyer.commitTimer);
    updateKeyerDom();
  }

  function setMode(mode) {
    A.stopKeyTone();
    A.setLamp(false);
    keyer.mode = mode;
    keyer.buffer = [];
    keyer.feedback = '';
    keyer.feedbackOk = null;
    keyer.reveal = false;
    keyer.lastResult = null;
    keyer.down = false;
    clearTimeout(keyer.commitTimer);
    clearTimeout(keyer.newTimer);
    if (mode === 'practice') {
      const pool = targetPool();
      let next = pick(pool);
      if (pool.length > 1) {
        let guard = 0;
        while (next === keyer.target && guard++ < 10) next = pick(pool);
      }
      keyer.target = next;
    }
    renderManipulador();
  }

  A.views.manipulador = function () {
    renderManipulador();
  };

  function renderManipulador() {
    if (!entryFor(keyer.target)) keyer.target = 'K';
    const tim = A.timing();
    const targetEntry = entryFor(keyer.target);
    const isPractice = keyer.mode === 'practice';

    const targetHTML = `
      <div class="target-card">
        <div class="target-main">
          <p class="kicker">Envía este carácter</p>
          <div class="target-ch" id="keyer-target">${esc(keyer.target)}</div>
          <div id="keyer-code" class="target-code">${keyer.reveal ? codeHTML(targetEntry.code) : '<span class="hidden-code">•••••</span>'}</div>
        </div>
        <div class="target-side">
          <span class="target-stat"><strong id="keyer-streak">${keyer.streak}</strong> racha</span>
          <span class="target-stat"><strong>${keyer.best}</strong> récord</span>
        </div>
      </div>
      <div id="keyer-feedback" class="keyer-feedback ${keyer.feedbackOk === true ? 'ok' : keyer.feedbackOk === false ? 'bad' : ''}">${esc(keyer.feedback || 'Pulsa y suelta el manipulador. La app mide cuánto tiempo mantienes.')}</div>`;

    const freeHTML = `
      <div class="free-card">
        <p class="kicker">Modo libre</p>
        <div id="keyer-text" class="free-text">${keyer.text ? esc(keyer.text) : '<span class="empty-text">Lo que envíes aparecerá aquí.</span>'}</div>
        <div class="free-meta">${keyer.text.length} caracteres · decodificación automática</div>
      </div>`;

    A.$('#main').innerHTML = `
      <div class="page">
        <header class="page-head keyer-head">
          <div>
            <p class="kicker">Manipulador</p>
            <h1>Envía con la tecla</h1>
            <p class="page-lede">Mantén pulsado para generar el tono. Una pulsación corta es un punto; una larga, una raya. La app agrupa los símbolos en letras cuando haces una pausa.</p>
          </div>
          <div class="speed-badge">
            <span class="mono">${tim.c} WPM</span>
            <span>carácter · pausas ${tim.e} WPM</span>
          </div>
        </header>

        <div class="keyer-layout">
          <section class="panel keyer-main">
            <div class="keyer-toolbar">
              <div class="segmented" role="group" aria-label="Modo del manipulador">
                <button type="button" data-action="keyer-mode" data-mode="practice" class="${isPractice ? 'is-active' : ''}" aria-pressed="${isPractice}">Práctica</button>
                <button type="button" data-action="keyer-mode" data-mode="free" class="${!isPractice ? 'is-active' : ''}" aria-pressed="${!isPractice}">Libre</button>
              </div>
              <span class="pill">${isPractice ? 'Objetivo oculto' : 'Escribe y decodifica'}</span>
            </div>

            ${isPractice ? targetHTML : freeHTML}

            <div class="key-pad-wrap">
              <div class="key-pad" id="key-pad" role="button" tabindex="0" aria-label="Manipulador morse. Mantén pulsado para enviar un punto o una raya. También puedes usar la barra espaciadora.">
                <span class="key-pad-ring" aria-hidden="true"></span>
                <span class="key-pad-text">MANTÉN<br>PULSADO</span>
                <span class="lamp key-lamp" data-lamp aria-hidden="true"></span>
              </div>
              <p class="key-pad-hint">También puedes usar <kbd>Espacio</kbd> o <kbd>Enter</kbd>. Suelta antes de <strong>${threshold()} ms</strong> para un punto.</p>
            </div>

            <div class="symbol-strip" aria-live="polite">
              <span class="symbols-label">Tu envío</span>
              <span id="keyer-symbols" class="symbols">${keyer.buffer.length ? keyer.buffer.map(function (s) { return '<i class="sym ' + (s === '.' ? 'dot' : 'dash') + '"></i>'; }).join('') : '<span class="empty-symbols">· · ·</span>'}</span>
            </div>
            <p class="keyer-last" id="keyer-last">${keyer.lastMs ? 'Última pulsación: ' + keyer.lastMs + ' ms · ' + (keyer.lastSym === '.' ? 'punto' : 'raya') : 'Aún no has enviado nada.'}</p>

            <div class="keyer-buttons">
              ${isPractice
                ? '<button class="btn btn-soft btn-sm" type="button" data-action="keyer-play">' + icon('play') + 'Escuchar</button>' +
                  '<button class="btn btn-soft btn-sm" type="button" data-action="keyer-hint">Ver pista</button>' +
                  '<button class="btn btn-soft btn-sm" type="button" data-action="keyer-new">Otro carácter</button>' +
                  '<button class="btn btn-ghost btn-sm" type="button" data-action="keyer-clear">Limpiar intento</button>'
                : '<button class="btn btn-soft btn-sm" type="button" data-action="keyer-play">' + icon('play') + 'Reproducir texto</button>' +
                  '<button class="btn btn-soft btn-sm" type="button" data-action="keyer-space">Añadir espacio</button>' +
                  '<button class="btn btn-soft btn-sm" type="button" data-action="keyer-back">Borrar</button>' +
                  '<button class="btn btn-ghost btn-sm" type="button" data-action="keyer-clear">Limpiar todo</button>'}
            </div>
          </section>

          <aside class="keyer-side">
            <section class="panel">
              <p class="kicker">Cómo se agrupa</p>
              <h2>Silencio = letra</h2>
              <p>Los símbolos seguidos forman una letra. Si dejas de pulsar <strong>${commitGap()} ms</strong>, la app cierra la letra y la compara con el objetivo.</p>
              <div class="timing-mini">
                <div><span class="sym dot"></span><span>Punto · ${Math.round(tim.u)} ms</span></div>
                <div><span class="sym dash"></span><span>Raya · ${Math.round(tim.u * 3)} ms</span></div>
                <div><span class="gap-mark"></span><span>Pausa de letra · ${Math.round(tim.letter)} ms</span></div>
              </div>
            </section>
            <section class="panel mini-guide">
              <p class="kicker">Consejos</p>
              <ul class="clean-list">
                <li>No mires la tabla mientras envías: escucha el ritmo.</li>
                <li>Al principio exagera la diferencia entre punto y raya.</li>
                <li>Si fallas, pulsa «Ver pista» y repite el patrón completo.</li>
                <li>El modo libre decodifica al cerrar cada letra; usa «Añadir espacio» entre palabras.</li>
              </ul>
            </section>
          </aside>
        </div>
      </div>`;

    setupKeyer();
    updateKeyerDom();
  }

  function setupKeyer() {
    const pad = A.$('#key-pad');
    if (!pad) return;
    pad.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button !== 0) return;
      e.preventDefault();
      try { pad.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
      keyerDown();
    });
    pad.addEventListener('pointerup', function (e) {
      e.preventDefault();
      keyerUp();
    });
    pad.addEventListener('pointercancel', keyerUp);
    pad.addEventListener('lostpointercapture', keyerUp);
    pad.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  function keyerDown() {
    if (keyer.down) return;
    A.ensureAudio();
    keyer.down = true;
    keyer.startedAt = performance.now();
    clearTimeout(keyer.commitTimer);
    clearTimeout(keyer.newTimer);
    A.startKeyTone();
    A.setLamp(true);
    const pad = A.$('#key-pad');
    if (pad) pad.classList.add('is-down');
    A.vibrate(8);
  }

  function keyerUp() {
    if (!keyer.down) return;
    keyer.down = false;
    const duration = Math.round(performance.now() - keyer.startedAt);
    A.stopKeyTone();
    A.setLamp(false);
    const pad = A.$('#key-pad');
    if (pad) pad.classList.remove('is-down');
    if (document.body.dataset.view !== 'manipulador') return;
    if (duration < 25) {
      updateKeyerDom();
      return;
    }
    const sym = duration < threshold() ? '.' : '-';
    keyer.buffer.push(sym);
    if (keyer.buffer.length > 14) keyer.buffer.shift();
    keyer.lastMs = duration;
    keyer.lastSym = sym;
    updateKeyerDom();
    clearTimeout(keyer.commitTimer);
    keyer.commitTimer = setTimeout(commitKeyer, commitGap());
  }

  function commitKeyer() {
    if (!keyer.buffer.length || document.body.dataset.view !== 'manipulador') return;
    const pattern = keyer.buffer.join('');
    keyer.buffer = [];
    clearTimeout(keyer.commitTimer);

    if (keyer.mode === 'practice') {
      const target = entryFor(keyer.target);
      const expected = target ? target.code : '';
      const ok = pattern === expected;
      keyer.lastResult = { pattern: pattern, expected: expected, ok: ok };
      if (ok) {
        keyer.streak++;
        keyer.best = Math.max(keyer.best, keyer.streak);
        keyer.feedback = '¡Correcto! ' + keyer.target + ' = «' + expected + '».';
        keyer.feedbackOk = true;
        A.vibrate([18, 45, 24]);
        A.announce('Correcto. ' + keyer.target);
        updateKeyerDom();
        keyer.newTimer = setTimeout(function () {
          if (document.body.dataset.view === 'manipulador' && keyer.mode === 'practice') newTarget();
        }, 1100);
      } else {
        keyer.streak = 0;
        keyer.reveal = true;
        keyer.feedback = 'Era «' + expected + '»; has enviado «' + pattern + '». Inténtalo otra vez.';
        keyer.feedbackOk = false;
        A.vibrate([45, 60, 45]);
        A.announce('Incorrecto. Era ' + expected);
        updateKeyerDom();
      }
    } else {
      let decoded = A.decodeMorse(pattern);
      if (pattern === '...---...') decoded = 'SOS';
      if (!decoded || decoded === '¿') decoded = '?';
      keyer.text += decoded;
      if (keyer.text.length > 180) keyer.text = keyer.text.slice(-180);
      updateKeyerDom();
    }
  }

  function updateKeyerDom() {
    const symbols = A.$('#keyer-symbols');
    if (symbols) {
      symbols.innerHTML = keyer.buffer.length
        ? keyer.buffer.map(function (s) { return '<i class="sym ' + (s === '.' ? 'dot' : 'dash') + '"></i>'; }).join('')
        : '<span class="empty-symbols">· · ·</span>';
    }
    const last = A.$('#keyer-last');
    if (last) {
      last.textContent = keyer.lastMs
        ? 'Última pulsación: ' + keyer.lastMs + ' ms · ' + (keyer.lastSym === '.' ? 'punto' : 'raya')
        : 'Aún no has enviado nada.';
    }
    const targetEl = A.$('#keyer-target');
    if (targetEl) targetEl.textContent = keyer.target;
    const codeEl = A.$('#keyer-code');
    if (codeEl) {
      const entry = entryFor(keyer.target);
      codeEl.innerHTML = keyer.reveal && entry ? codeHTML(entry.code) : '<span class="hidden-code">•••••</span>';
    }
    const streak = A.$('#keyer-streak');
    if (streak) streak.textContent = keyer.streak;
    const feedback = A.$('#keyer-feedback');
    if (feedback) {
      feedback.className = 'keyer-feedback' + (keyer.feedbackOk === true ? ' ok' : keyer.feedbackOk === false ? ' bad' : '');
      feedback.textContent = keyer.feedback || (keyer.buffer.length ? 'Escuchando tu envío… deja una pausa para cerrar la letra.' : 'Pulsa y suelta el manipulador. La app mide cuánto tiempo mantienes.');
    }
    const text = A.$('#keyer-text');
    if (text) {
      text.innerHTML = keyer.text ? esc(keyer.text) : '<span class="empty-text">Lo que envíes aparecerá aquí.</span>';
    }
  }

  /* ------------------------------------------------------------------ *
   * Acciones
   * ------------------------------------------------------------------ */

  A.actions['keyer-mode'] = function (el) {
    setMode(el.getAttribute('data-mode'));
  };

  A.actions['keyer-new'] = function () {
    A.ensureAudio();
    newTarget();
  };

  A.actions['keyer-hint'] = function () {
    keyer.reveal = true;
    updateKeyerDom();
  };

  A.actions['keyer-play'] = function () {
    A.ensureAudio();
    if (keyer.mode === 'practice') A.playEntry(keyer.target);
    else if (keyer.text.trim()) A.playText(keyer.text);
    else A.toast('Todavía no hay texto que reproducir.');
  };

  A.actions['keyer-clear'] = function () {
    keyer.buffer = [];
    keyer.feedback = '';
    keyer.feedbackOk = null;
    keyer.reveal = false;
    keyer.lastResult = null;
    clearTimeout(keyer.commitTimer);
    clearTimeout(keyer.newTimer);
    if (keyer.mode === 'free') keyer.text = '';
    updateKeyerDom();
  };

  A.actions['keyer-space'] = function () {
    if (keyer.mode !== 'free') return;
    if (keyer.buffer.length) commitKeyer();
    keyer.text += ' ';
    updateKeyerDom();
  };

  A.actions['keyer-back'] = function () {
    if (keyer.mode === 'practice') {
      keyer.buffer.pop();
      updateKeyerDom();
      return;
    }
    if (keyer.buffer.length) keyer.buffer.pop();
    else if (keyer.text.length) keyer.text = keyer.text.slice(0, -1);
    updateKeyerDom();
  };

  /* ------------------------------------------------------------------ *
   * Teclado y salida de ruta
   * ------------------------------------------------------------------ */

  document.addEventListener('keydown', function (e) {
    if (document.body.dataset.view !== 'manipulador') return;
    const modal = document.getElementById('settings-modal');
    if (modal && !modal.hidden) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (!e.repeat) keyerDown();
    }
  });

  document.addEventListener('keyup', function (e) {
    if (document.body.dataset.view !== 'manipulador') return;
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      keyerUp();
    }
  });

  A.keyerLeave = function (view) {
    clearTimeout(keyer.commitTimer);
    clearTimeout(keyer.newTimer);
    if (keyer.down) {
      keyer.down = false;
      A.stopKeyTone();
      A.setLamp(false);
    }
    if (view !== 'manipulador') {
      const pad = A.$('#key-pad');
      if (pad) pad.classList.remove('is-down');
    }
  };
})();
