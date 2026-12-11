/*
 * Morse paso a paso · Inicio y ruta
 */
(function () {
  'use strict';

  const A = window.MorseApp;
  const D = A.D;
  const { esc, codeHTML, entryFor, codeLabel, progressBar, starsHTML, icon } = A;

  /* ------------------------------------------------------------------ *
   * Acciones comunes
   * ------------------------------------------------------------------ */

  A.actions['play-key'] = function (el) {
    A.ensureAudio();
    A.playEntry(el.getAttribute('data-key'));
  };

  A.actions['play-text'] = function (el) {
    A.ensureAudio();
    A.playText(el.getAttribute('data-text') || '');
  };

  A.actions['demo'] = function () {
    A.ensureAudio();
    A.playText('MORSE', {
      onChar: function (idx) {
        A.$$('[data-hero-block]').forEach(function (b) {
          b.classList.toggle('is-speaking', Number(b.getAttribute('data-hero-block')) === idx);
        });
      }
    });
  };

  /* ------------------------------------------------------------------ *
   * Inicio
   * ------------------------------------------------------------------ */

  A.views.inicio = function () {
    const state = A.state;
    const next = A.nextLesson();
    const done = A.doneLessonCount();
    const total = D.lessons.length;
    const acc = A.overallAccuracy();
    const streak = A.streakDays();
    const best = state.stats.bestWpm || 0;
    const daily = A.dailyChallenge();
    const fact = D.facts[Math.floor(Math.random() * D.facts.length)];
    const dailyEntry = entryFor(daily.key);

    const heroChars = ['M', 'O', 'R', 'S', 'E'].map(function (key, idx) {
      const e = entryFor(key);
      return '<span class="hero-char" data-hero-block="' + idx + '"><b>' + key + '</b>' + codeHTML(e.code) + '</span>';
    }).join('');

    const dailyOptions = daily.options.map(function (key) {
      const cls = daily.answered ? (key === daily.key ? ' correct' : '') : '';
      return '<button class="daily-option' + cls + '" type="button" data-action="daily-option" data-key="' + esc(key) + '"' +
        (daily.answered ? ' disabled' : '') + ' aria-label="Responder ' + esc(key) + '">' + esc(key) + '</button>';
    }).join('');

    const dailyState = daily.answered
      ? '<p class="daily-result ' + (daily.correct ? 'ok' : 'bad') + '">' +
        (daily.correct ? '¡Correcto! Era ' : 'Casi. Era ') + '<strong>' + esc(daily.key) + '</strong> ' +
        codeHTML(dailyEntry.code) + '. Vuelve mañana para otro reto.</p>'
      : '<p class="daily-help">Escucha la señal y elige la letra. Un intento al día.</p>';

    const continueTitle = next ? next.title : 'Ruta completada';
    const continueText = next
      ? 'Lección ' + (D.lessons.indexOf(next) + 1) + ' de ' + total + ' · ' + D.stages.find(function (s) { return s.id === next.stage; }).name
      : 'Ya conoces todo el alfabeto. Ahora toca velocidad y constancia.';

    A.$('#main').innerHTML = `
      <div class="home">
        <section class="hero">
          <div class="hero-copy">
            <p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span>Código morse · de oído</p>
            <h1>Aprende a escuchar<br> <em>el código</em></h1>
            <p class="lede">Lecciones cortas a velocidad real, un entrenador que se adapta a tus fallos y un manipulador para enviar con la tecla. Sin conexión y sin cuentas.</p>
            <div class="hero-actions">
              ${next
                ? '<a class="btn btn-primary" href="#/leccion/' + next.id + '">' + (done ? 'Continuar' : 'Empezar') + ' la ruta' + icon('play') + '</a>'
                : '<a class="btn btn-primary" href="#/practica">Ir al entrenador' + icon('play') + '</a>'}
              <button class="btn btn-ghost" type="button" data-action="demo">Escuchar «MORSE»</button>
            </div>
            <p class="hero-meta"><span>15 lecciones</span><span>Koch + Farnsworth</span><span>Audio real</span></p>
          </div>
          <div class="hero-panel" aria-hidden="true">
            <div class="hero-panel-top"><span class="lamp" data-lamp></span><span>receptor</span><span class="mono">${state.settings.charWpm} WPM</span></div>
            <div class="hero-code">${heroChars}</div>
            <div class="hero-panel-foot"><span class="mono">...---...</span><span>SOS</span></div>
          </div>
        </section>

        <section class="stat-strip" aria-label="Tu progreso">
          <div class="stat"><span class="stat-num">${done}<small>/${total}</small></span><span class="stat-label">Lecciones</span></div>
          <div class="stat"><span class="stat-num">${acc}<small>%</small></span><span class="stat-label">Precisión</span></div>
          <div class="stat"><span class="stat-num">${streak}<small> días</small></span><span class="stat-label">Racha</span></div>
          <div class="stat"><span class="stat-num">${best || '—'}</span><span class="stat-label">Mejor WPM</span></div>
        </section>

        <section class="continue-card panel">
          <div class="continue-copy">
            <p class="kicker">Tu ruta</p>
            <h2>${esc(continueTitle)}</h2>
            <p>${esc(continueText)}</p>
          </div>
          <div class="continue-side">
            ${progressBar(done, total, 'Progreso de la ruta')}
            <span class="continue-count">${done} de ${total} completadas</span>
            ${next ? '<a class="btn btn-soft btn-sm" href="#/leccion/' + next.id + '">Abrir lección</a>' : '<a class="btn btn-soft btn-sm" href="#/practica">Practicar</a>'}
          </div>
        </section>

        <div class="home-grid">
          <section class="panel daily-card">
            <div class="panel-head">
              <div>
                <p class="kicker">Reto del día</p>
                <h2>¿Qué señal es?</h2>
              </div>
              <button class="play-big play-sm" type="button" data-action="play-key" data-key="${esc(daily.key)}" aria-label="Escuchar la señal del día">${icon('play')}</button>
            </div>
            <div class="daily-lamp-row"><span class="lamp" data-lamp></span><span class="mono">${esc(daily.key === 'SOS' ? '...---...' : (entryFor(daily.key) ? entryFor(daily.key).code : ''))}</span></div>
            <div class="daily-options">${dailyOptions}</div>
            ${dailyState}
          </section>

          <section class="panel fact-card">
            <p class="kicker">Para pensar</p>
            <blockquote>${esc(fact)}</blockquote>
            <a class="text-link" href="#/referencia/guia">Leer la guía completa →</a>
          </section>
        </div>

        <section class="feature-grid" aria-label="Secciones de la app">
          <a class="feature-card" href="#/ruta">
            <span class="feature-icon">${icon('route')}</span>
            <h3>Ruta guiada</h3>
            <p>Quince lecciones de dos o tres caracteres, con repaso mezclado y audio desde el primer día.</p>
            <span class="feature-link">Ver lecciones →</span>
          </a>
          <a class="feature-card" href="#/practica">
            <span class="feature-icon">${icon('pulse')}</span>
            <h3>Entrenador</h3>
            <p>Sesiones de 10, 20 o 30 preguntas. Elige escuchar, escribir, leer o copiar grupos.</p>
            <span class="feature-link">Empezar a practicar →</span>
          </a>
          <a class="feature-card" href="#/manipulador">
            <span class="feature-icon">${icon('key')}</span>
            <h3>Manipulador</h3>
            <p>Mantén pulsado para enviar puntos y rayas. La app mide el tiempo y corrige el patrón.</p>
            <span class="feature-link">Abrir manipulador →</span>
          </a>
          <a class="feature-card" href="#/traductor">
            <span class="feature-icon">${icon('swap')}</span>
            <h3>Traductor</h3>
            <p>Convierte texto a morse y morse a texto, con CH y Ñ, y escúchalo a tu velocidad.</p>
            <span class="feature-link">Traducir →</span>
          </a>
        </section>

        <section class="panel source-card">
          <div>
            <p class="kicker">Material de origen</p>
            <h3>La tabla del PDF, ampliada</h3>
            <p>Incluye el alfabeto morse, el alfabeto fonético y las 56 señales Q del documento «CODIGOS», más prosignos, RST, abreviaturas y guía de estudio.</p>
          </div>
          <a class="btn btn-soft btn-sm" href="#/referencia/alfabeto">Abrir referencia</a>
        </section>

        <footer class="app-footer">
          <p>Morse paso a paso · material didáctico independiente. Funciona sin conexión.</p>
          <p>Código Q y alfabeto fonético: PDF «CODIGOS», cortesía de XE1GXI Fco. Javier Gutiérrez.</p>
        </footer>
      </div>`;
  };

  A.actions['daily-play'] = function () {
    const daily = A.dailyChallenge();
    A.ensureAudio();
    A.playEntry(daily.key);
  };

  A.actions['daily-option'] = function (el) {
    const daily = A.dailyChallenge();
    if (daily.answered) return;
    A.ensureAudio();
    const key = el.getAttribute('data-key');
    daily.answered = true;
    daily.correct = key === daily.key;
    A.recordAnswer([daily.key], daily.correct);
    A.save();
    A.vibrate(daily.correct ? [18, 45, 24] : [45, 60, 45]);
    A.announce(daily.correct ? 'Correcto. Era ' + daily.key : 'Incorrecto. Era ' + daily.key);
    A.render();
  };

  /* ------------------------------------------------------------------ *
   * Ruta
   * ------------------------------------------------------------------ */

  A.views.ruta = function () {
    const done = A.doneLessonCount();
    const total = D.lessons.length;
    const next = A.nextLesson();

    const stages = D.stages.map(function (stage, si) {
      const lessons = D.lessons.filter(function (l) { return l.stage === stage.id; });
      const stageDone = lessons.filter(function (l) { return A.lessonDone(l.id); }).length;
      const rows = lessons.map(function (lesson, li) {
        const idx = D.lessons.indexOf(lesson);
        const isDone = A.lessonDone(lesson.id);
        const unlocked = A.isLessonUnlocked(lesson.id);
        const isNext = next && next.id === lesson.id;
        const rec = A.state.lessons[lesson.id];
        const chars = lesson.chars.map(function (k) {
          return '<span class="mini-code" title="' + esc(codeLabel(entryFor(k).code)) + '">' + esc(k) + '</span>';
        }).join('');

        const inner = `
          <span class="lesson-index">${String(idx + 1).padStart(2, '0')}</span>
          <span class="lesson-main">
            <span class="lesson-title-row"><strong>${esc(lesson.title)}</strong>${isNext ? '<span class="pill pill-now">Ahora</span>' : ''}${isDone ? '<span class="pill pill-done">Superada</span>' : ''}</span>
            <span class="lesson-goal">${esc(lesson.goal)}</span>
            <span class="lesson-chars">${chars}</span>
          </span>
          <span class="lesson-right">
            ${isDone ? starsHTML(rec ? rec.stars : 1) : ''}
            ${!unlocked ? '<span class="lock" aria-label="Bloqueada">' + icon('lock') + '</span>' : ''}
            ${unlocked ? '<span class="row-arrow" aria-hidden="true">→</span>' : ''}
          </span>`;

        return unlocked
          ? '<a class="lesson-row' + (isDone ? ' done' : '') + (isNext ? ' next' : '') + '" href="#/leccion/' + lesson.id + '">' + inner + '</a>'
          : '<div class="lesson-row locked" aria-disabled="true">' + inner + '</div>';
      }).join('');

      return `
        <section class="stage-block" aria-labelledby="stage-${stage.id}">
          <header class="stage-head">
            <span class="stage-num">${si + 1}</span>
            <div>
              <h2 id="stage-${stage.id}">${esc(stage.name)} <span>· ${esc(stage.subtitle)}</span></h2>
              <p>${esc(stage.desc)}</p>
            </div>
            <span class="stage-count">${stageDone}/${lessons.length}</span>
          </header>
          <div class="lesson-list">${rows}</div>
        </section>`;
    }).join('');

    A.$('#main').innerHTML = `
      <div class="page">
        <header class="page-head">
          <div>
            <p class="kicker">Ruta de aprendizaje</p>
            <h1>De dos letras al aire</h1>
            <p class="page-lede">Cada lección añade dos o tres caracteres y repasa los anteriores. El orden sigue el método Koch: primero el oído, después la velocidad. Puedes repetir cualquier lección superada.</p>
          </div>
          <div class="route-meter">
            ${progressBar(done, total, 'Progreso de la ruta')}
            <p><strong>${done}</strong> de ${total} lecciones</p>
            ${next ? '<a class="btn btn-primary btn-sm" href="#/leccion/' + next.id + '">' + (done ? 'Continuar' : 'Empezar') + '</a>' : '<a class="btn btn-primary btn-sm" href="#/practica">Entrenar</a>'}
          </div>
        </header>

        <div class="method-note">
          <strong>Cómo avanzar:</strong> acierta al menos el 75 % para desbloquear la siguiente lección. Koch recomienda el 90 %: si fallas más, repite. Cada intento nuevo mezcla los caracteres en otro orden.
        </div>

        <div class="stage-list">${stages}</div>

        <section class="panel route-end">
          <div>
            <p class="kicker">Después de la ruta</p>
            <h2>Velocidad y oído fino</h2>
            <p>Sube la velocidad efectiva poco a poco, practica palabras reales y alterna recepción con envío. El entrenador y el manipulador usan los mismos tiempos que las lecciones.</p>
          </div>
          <div class="route-end-actions">
            <a class="btn btn-soft btn-sm" href="#/practica">Entrenador</a>
            <a class="btn btn-soft btn-sm" href="#/referencia/guia">Método y consejos</a>
          </div>
        </section>
      </div>`;
  };
})();
