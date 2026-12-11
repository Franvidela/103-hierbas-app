/*
 * Morse paso a paso · Lecciones y entrenador
 */
(function () {
  'use strict';

  const A = window.MorseApp;
  const D = A.D;
  const { esc, codeHTML, entryFor, entryName, icon, progressBar, starsHTML } = A;

  let session = null;

  const MODES = [
    { id: 'listen', label: 'Escuchar y elegir', desc: 'Oyes una señal y eliges entre cuatro opciones.' },
    { id: 'type', label: 'Escuchar y escribir', desc: 'Oyes una señal y escribes la letra o el signo.' },
    { id: 'read', label: 'Leer y escribir', desc: 'Ves el patrón y escribes lo que representa.' },
    { id: 'copy', label: 'Copiar grupos', desc: 'Oyes tres caracteres seguidos y los escribes en orden.' },
    { id: 'mixed', label: 'Mixto', desc: 'Mezcla escuchar, escribir y leer en la misma sesión.' }
  ];

  const SETS = [
    { id: 'lesson', label: 'Lo aprendido en la ruta' },
    { id: 'letters', label: 'Todo el alfabeto' },
    { id: 'numbers', label: 'Números' },
    { id: 'punct', label: 'Signos de puntuación' },
    { id: 'all', label: 'Alfabeto, números y signos' },
    { id: 'weak', label: 'Lo que más me cuesta' }
  ];

  function modeLabel(id) {
    const m = MODES.find(function (x) { return x.id === id; });
    return m ? m.label : id;
  }

  function setLabel(id) {
    const s = SETS.find(function (x) { return x.id === id; });
    return s ? s.label : id;
  }

  function unique(arr) {
    return arr.filter(function (v, i) { return arr.indexOf(v) === i; });
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function currentQ() {
    if (!session || session.phase !== 'question') return null;
    return session.questions[session.index] || null;
  }

  function copyKey(value) {
    return String(value == null ? '' : value).toUpperCase().replace(/[^A-Z0-9Ñ]/g, '');
  }

  /* ------------------------------------------------------------------ *
   * Lección: introducción, preguntas y resultado
   * ------------------------------------------------------------------ */

  A.views.leccion = function (id) {
    renderLesson(id);
  };

  function renderLesson(id) {
    const lesson = A.lessonById(id);
    const main = A.$('#main');
    if (!lesson) {
      main.innerHTML = '<div class="page narrow"><div class="panel empty-panel"><h1>Lección no encontrada</h1><p>Vuelve a la ruta para elegir una lección.</p><a class="btn btn-soft" href="#/ruta">Volver a la ruta</a></div></div>';
      return;
    }
    if (!A.isLessonUnlocked(id)) {
      const idx = D.lessons.indexOf(lesson);
      const prev = idx > 0 ? D.lessons[idx - 1] : null;
      main.innerHTML = `
        <div class="page narrow">
          <div class="panel locked-panel">
            <span class="lock-big">${icon('lock')}</span>
            <p class="kicker">Lección bloqueada</p>
            <h1>${esc(lesson.title)}</h1>
            <p>Primero completa la lección anterior. El método Koch añade caracteres nuevos solo cuando el grupo actual está consolidado.</p>
            ${prev ? '<a class="btn btn-primary" href="#/leccion/' + prev.id + '">Ir a ' + esc(prev.title) + '</a>' : ''}
            <a class="btn btn-ghost" href="#/ruta">Ver la ruta</a>
          </div>
        </div>`;
      return;
    }

    if (session && session.kind === 'lesson' && session.lessonId === id) {
      if (session.phase === 'summary') renderSummary();
      else renderQuiz();
      return;
    }

    renderLessonIntro(lesson);
  }

  function renderLessonIntro(lesson) {
    const rec = A.state.lessons[lesson.id];
    const stage = D.stages.find(function (s) { return s.id === lesson.stage; });
    const idx = D.lessons.indexOf(lesson) + 1;
    const cards = lesson.chars.map(function (key) {
      const e = entryFor(key);
      return `
        <article class="learn-card">
          <div class="learn-head">
            <span class="learn-ch">${esc(key)}</span>
            <button class="play-mini" type="button" data-action="play-key" data-key="${esc(key)}" aria-label="Escuchar ${esc(key)}">${icon('play')}</button>
          </div>
          ${codeHTML(e.code, 'learn-code')}
          <p>${esc(e.tip || '')}</p>
        </article>`;
    }).join('');

    A.$('#main').innerHTML = `
      <div class="page lesson-page">
        <nav class="crumbs" aria-label="Migas de pan"><a href="#/ruta">Ruta</a><span aria-hidden="true">/</span><span>${esc(stage.name)}</span><span aria-hidden="true">/</span><span>Lección ${idx}</span></nav>

        <header class="lesson-hero">
          <div>
            <p class="kicker">Etapa ${D.stages.indexOf(stage) + 1} · ${esc(stage.name)}</p>
            <h1>${esc(lesson.title)}</h1>
            <p class="page-lede">${esc(lesson.goal)}</p>
          </div>
          <div class="lesson-badge">
            <span class="badge-num">${String(idx).padStart(2, '0')}</span>
            ${rec && rec.done ? starsHTML(rec.stars) : '<span class="badge-sub">Nueva</span>'}
          </div>
        </header>

        <div class="learn-grid">${cards}</div>

        <section class="panel tip-panel">
          <p class="kicker">Consejo de escucha</p>
          <p>${esc(lesson.tip)}</p>
          <p class="muted">Escucha cada tarjeta antes de empezar. No intentes memorizar la forma escrita: busca el ritmo completo.</p>
        </section>

        <section class="panel steps-panel">
          <div class="step"><span>1</span><div><strong>Escucha</strong><p>Reproduce los caracteres nuevos a velocidad real.</p></div></div>
          <div class="step"><span>2</span><div><strong>Reconoce</strong><p>Diez preguntas mezcladas con lo aprendido antes.</p></div></div>
          <div class="step"><span>3</span><div><strong>Repite</strong><p>Si no llegas al 90 %, vuelve a intentarlo. Es parte del método.</p></div></div>
        </section>

        <div class="lesson-start">
          <button class="btn btn-primary btn-lg" type="button" data-action="start-lesson" data-id="${lesson.id}">Empezar las 10 preguntas${icon('play')}</button>
          <p class="muted">Carácter ${A.state.settings.charWpm} WPM · pausas de ${A.state.settings.effWpm} WPM</p>
        </div>

        <p class="back-row"><a class="text-link" href="#/ruta">← Volver a la ruta</a></p>
      </div>`;
  }

  A.actions['start-lesson'] = function (el) {
    startLessonSession(el.getAttribute('data-id'));
  };

  function startLessonSession(id) {
    const lesson = A.lessonById(id);
    if (!lesson) return;
    A.ensureAudio();
    const review = A.learnedKeys().filter(function (k) { return !lesson.chars.includes(k); });
    const pool = unique(lesson.chars.concat(review));
    const questions = [];
    for (let i = 0; i < 10; i++) {
      let target;
      if (i < 3) target = pick(lesson.chars);
      else if (review.length && Math.random() < 0.35) target = pick(review);
      else target = pick(lesson.chars);
      let type;
      if (i < 3) type = 'listen';
      else type = Math.random() < 0.62 ? 'listen' : 'type';
      const q = { type: type, key: target, played: false };
      if (type === 'listen') {
        q.options = A.makeOptions(target, pool, Math.min(4, pool.length));
      }
      questions.push(q);
    }
    session = {
      kind: 'lesson',
      lessonId: id,
      title: lesson.title,
      questions: questions,
      index: 0,
      correct: 0,
      answered: false,
      choice: null,
      lastOk: null,
      answers: [],
      startedAt: Date.now(),
      shownAt: Date.now(),
      phase: 'question'
    };
    renderQuiz();
  }

  A.startLessonSession = startLessonSession;

  /* ------------------------------------------------------------------ *
   * Entrenador
   * ------------------------------------------------------------------ */

  A.views.practica = function () {
    if (session && session.kind === 'practice') {
      if (session.phase === 'summary') renderSummary();
      else renderQuiz();
      return;
    }
    renderPracticeConfig();
  };

  function renderPracticeConfig() {
    const st = A.state;
    const cfg = st.practice;
    const pool = A.practicePool(cfg.set);
    const weak = A.weakKeys(8);
    const acc = A.overallAccuracy();
    const tim = A.timing();

    const modeChips = MODES.map(function (m) {
      return '<button class="mode-chip' + (cfg.mode === m.id ? ' is-active' : '') + '" type="button" data-action="practice-mode" data-mode="' + m.id + '">' +
        '<strong>' + m.label + '</strong><span>' + m.desc + '</span></button>';
    }).join('');

    const setOptions = SETS.map(function (s) {
      return '<option value="' + s.id + '"' + (cfg.set === s.id ? ' selected' : '') + '>' + s.label + '</option>';
    }).join('');

    const countChips = [10, 20, 30].map(function (n) {
      return '<button class="count-chip' + (cfg.count === n ? ' is-active' : '') + '" type="button" data-action="practice-count" data-count="' + n + '">' + n + '</button>';
    }).join('');

    const weakHTML = weak.length
      ? weak.map(function (k) { return A.charCard(entryFor(k), { cls: 'char-card-sm' }); }).join('')
      : '<p class="muted">Todavía no hay suficientes datos. Haz una sesión y la app detectará tus puntos débiles.</p>';

    A.$('#main').innerHTML = `
      <div class="page">
        <header class="page-head">
          <div>
            <p class="kicker">Entrenador</p>
            <h1>Tu próxima sesión</h1>
            <p class="page-lede">Elige qué escuchar, cómo responder y cuántas preguntas. La velocidad se toma de Ajustes; puedes cambiarla cuando quieras.</p>
          </div>
          <div class="practice-meter">
            <span class="meter-label">Precisión global</span>
            <strong>${acc}<small>%</small></strong>
            <span class="muted">${st.stats.answers} respuestas · racha de ${A.streakDays()} días</span>
          </div>
        </header>

        <div class="practice-layout">
          <section class="panel practice-config">
            <div class="config-block">
              <label class="config-label">Qué practicar</label>
              <select id="practice-set" class="select">${setOptions}</select>
              <p class="config-help">${pool.length} caracteres disponibles en este conjunto.</p>
            </div>

            <div class="config-block">
              <span class="config-label">Cómo responder</span>
              <div class="mode-grid">${modeChips}</div>
            </div>

            <div class="config-block config-inline">
              <div>
                <span class="config-label">Preguntas</span>
                <div class="count-row">${countChips}</div>
              </div>
              <div class="speed-summary">
                <span class="config-label">Velocidad</span>
                <strong>${tim.c} / ${tim.e} WPM</strong>
                <span class="muted">carácter / efectiva</span>
                <button class="text-link as-button" type="button" data-action="open-settings">Cambiar en Ajustes</button>
              </div>
            </div>

            <button class="btn btn-primary btn-lg btn-block" type="button" data-action="practice-start">Empezar sesión${icon('play')}</button>
          </section>

          <aside class="practice-side">
            <section class="panel">
              <p class="kicker">Lo que más cuesta</p>
              <h2>Repaso recomendado</h2>
              ${weak.length ? '<div class="weak-grid">' + weakHTML + '</div>' : weakHTML}
              ${weak.length ? '<button class="btn btn-soft btn-sm" type="button" data-action="practice-weak">Practicar estos caracteres</button>' : ''}
            </section>
            <section class="panel mini-guide">
              <p class="kicker">Cómo aprovechar</p>
              <ul class="clean-list">
                <li>Escucha sin mirar la tabla. Si fallas, la app te muestra el patrón después.</li>
                <li>Empieza con «Lo aprendido» y añade conjuntos cuando superes el 90 %.</li>
                <li>Diez minutos diarios valen más que una hora el domingo.</li>
              </ul>
            </section>
          </aside>
        </div>
      </div>`;
  }

  A.actions['practice-mode'] = function (el) {
    A.state.practice.mode = el.getAttribute('data-mode');
    A.save();
    renderPracticeConfig();
  };

  A.actions['practice-count'] = function (el) {
    A.state.practice.count = Number(el.getAttribute('data-count'));
    A.save();
    renderPracticeConfig();
  };

  A.changes['practice-set'] = function (el) {
    A.state.practice.set = el.value;
    A.save();
    renderPracticeConfig();
  };

  A.actions['practice-start'] = function () {
    startPracticeSession();
  };

  A.actions['practice-weak'] = function () {
    A.state.practice.set = 'weak';
    A.save();
    renderPracticeConfig();
  };

  A.actions['practice-config'] = function () {
    session = null;
    renderPracticeConfig();
  };

  A.actions['practice-repeat'] = function () {
    startPracticeSession();
  };

  A.actions['open-settings'] = function () { A.openSettings(); };

  function startPracticeSession() {
    const cfg = A.state.practice;
    let pool = A.practicePool(cfg.set);
    if (cfg.mode === 'copy' || (cfg.mode === 'mixed' && Math.random() < 0.25)) {
      const single = pool.filter(function (k) { return String(k).length === 1 && /^[A-Z0-9Ñ]$/.test(k); });
      if (single.length >= 2) pool = single;
    }
    pool = unique(pool).filter(function (k) { return entryFor(k); });
    if (pool.length < 2) pool = ['E', 'T', 'A', 'N'];

    A.ensureAudio();
    const questions = [];
    const total = cfg.count || 20;
    for (let i = 0; i < total; i++) {
      let type = cfg.mode;
      if (type === 'mixed') type = pick(['listen', 'type', 'read']);
      if (type === 'copy' && pool.filter(function (k) { return String(k).length === 1; }).length < 2) type = 'listen';
      const target = pick(pool);
      const q = { type: type, key: target, played: false };
      if (type === 'listen') {
        q.options = A.makeOptions(target, pool, Math.min(4, pool.length));
      } else if (type === 'copy') {
        const singles = pool.filter(function (k) { return String(k).length === 1 && /^[A-Z0-9Ñ]$/.test(k); });
        const group = [];
        for (let n = 0; n < 3; n++) group.push(pick(singles.length ? singles : pool));
        q.text = group.join('');
        q.key = q.text;
        q.options = null;
        q.type = 'copy';
      }
      questions.push(q);
    }

    session = {
      kind: 'practice',
      mode: cfg.mode,
      set: cfg.set,
      questions: questions,
      index: 0,
      correct: 0,
      answered: false,
      choice: null,
      lastOk: null,
      answers: [],
      startedAt: Date.now(),
      shownAt: Date.now(),
      phase: 'question'
    };
    renderQuiz();
  }

  A.startPracticeSession = startPracticeSession;

  /* ------------------------------------------------------------------ *
   * Preguntas
   * ------------------------------------------------------------------ */

  function playCurrent() {
    const q = currentQ();
    if (!q) return;
    A.ensureAudio();
    if (q.type === 'copy') A.playText(q.text);
    else A.playEntry(q.key);
  }

  A.actions['replay'] = playCurrent;

  function submitAnswer(user, ok) {
    if (!session || session.phase !== 'question' || session.answered) return;
    const q = currentQ();
    if (!q) return;
    A.stopAudio();
    session.answered = true;
    session.choice = user;
    session.lastOk = ok;
    session.correct += ok ? 1 : 0;
    const keys = q.type === 'copy' ? q.text.split('') : [q.key];
    A.recordAnswer(keys, ok);
    session.answers.push({
      key: q.key,
      text: q.type === 'copy' ? q.text : null,
      type: q.type,
      ok: ok,
      ms: Math.max(0, Date.now() - session.shownAt)
    });
    A.vibrate(ok ? [18, 45, 24] : [45, 60, 45]);
    A.announce(ok ? 'Correcto. Era ' + displayKey(q) : 'Incorrecto. Era ' + displayKey(q));
    renderQuiz();
  }

  A.actions['option'] = function (el) {
    const q = currentQ();
    if (!q || session.answered) return;
    const opt = el.getAttribute('data-opt');
    const ok = A.canonicalAnswer(opt) === A.canonicalAnswer(q.key);
    submitAnswer(opt, ok);
  };

  A.actions['check'] = function () { checkTyped(); };

  function checkTyped() {
    const input = A.$('#answer-input');
    const q = currentQ();
    if (!input || !q || session.answered) return;
    const raw = input.value;
    if (!raw.trim()) {
      A.toast('Escribe una respuesta antes de comprobar.');
      input.focus();
      return;
    }
    let ok;
    if (q.type === 'copy') ok = copyKey(raw) === copyKey(q.text);
    else ok = A.canonicalAnswer(raw) === A.canonicalAnswer(q.key);
    submitAnswer(raw.trim(), ok);
  }

  A.actions['next'] = function () { nextQuestion(); };

  function nextQuestion() {
    if (!session || !session.answered) return;
    if (session.index + 1 >= session.questions.length) {
      finishSession();
      return;
    }
    session.index++;
    session.answered = false;
    session.choice = null;
    session.lastOk = null;
    session.shownAt = Date.now();
    renderQuiz();
  }

  function finishSession() {
    if (!session) return;
    const total = session.questions.length;
    const pct = total ? Math.round(session.correct / total * 100) : 0;
    session.pct = pct;
    if (session.kind === 'lesson') {
      const prev = A.state.lessons[session.lessonId] || {};
      const passed = pct / 100 >= A.PASS;
      let stars = 0;
      if (pct >= 95) stars = 3;
      else if (pct >= 85) stars = 2;
      else if (pct >= 75) stars = 1;
      A.state.lessons[session.lessonId] = {
        done: Boolean(prev.done || passed),
        stars: Math.max(prev.stars || 0, stars),
        best: Math.max(prev.best || 0, pct),
        attempts: (prev.attempts || 0) + 1
      };
      session.passed = passed;
      session.stars = stars;
    } else {
      if (pct >= 90 && total >= 10) {
        A.state.stats.bestWpm = Math.max(A.state.stats.bestWpm || 0, Math.round(A.timing().e));
      }
    }
    A.touchDay();
    A.save();
    session.phase = 'summary';
    session.finishedAt = Date.now();
    renderQuiz();
  }

  function displayKey(q) {
    if (!q) return '';
    if (q.type === 'copy') return q.text.split('').join(' ');
    return q.key;
  }

  function codeForQuestion(q) {
    if (!q) return '';
    if (q.type === 'copy') {
      return q.text.split('').map(function (k) {
        const e = entryFor(k);
        return e ? e.code : '';
      }).join(' ');
    }
    const e = entryFor(q.key);
    return e ? e.code : '';
  }

  function renderQuiz() {
    if (!session) {
      A.views.practica();
      return;
    }
    if (session.phase === 'summary') {
      renderSummary();
      return;
    }
    const s = session;
    const q = currentQ();
    if (!q) return;
    const total = s.questions.length;
    const backHref = s.kind === 'lesson' ? '#/ruta' : '#/practica';
    const backLabel = s.kind === 'lesson' ? 'Ruta' : 'Práctica';
    const kicker = s.kind === 'lesson' ? 'Lección · ' + s.title : 'Práctica · ' + modeLabel(s.mode);
    const pct = Math.round((s.index / total) * 100);
    const prompt = q.type === 'listen' ? 'Escucha y elige' :
      q.type === 'type' ? 'Escucha y escribe' :
        q.type === 'read' ? 'Lee el código' : 'Copia el grupo';

    let stage = '';
    if (q.type === 'listen' || q.type === 'type') {
      stage = `
        <div class="listen-stage">
          <button class="play-big" type="button" data-action="replay" aria-label="Escuchar de nuevo">${icon('play')}</button>
          <span class="lamp big" data-lamp></span>
          <p class="play-hint">${q.type === 'listen' ? 'Toca para repetir. Después elige una opción.' : 'Toca para repetir. Después escribe lo que oyes.'}</p>
        </div>`;
    } else if (q.type === 'read') {
      stage = `
        <div class="read-stage">
          <p class="kicker">Patrón</p>
          <div class="read-code">${codeHTML(codeForQuestion(q), 'code-xl')}</div>
          <p class="play-hint">Escribe la letra o el signo que corresponde.</p>
        </div>`;
    } else if (q.type === 'copy') {
      stage = `
        <div class="listen-stage">
          <button class="play-big" type="button" data-action="replay" aria-label="Escuchar el grupo">${icon('play')}</button>
          <span class="lamp big" data-lamp></span>
          <p class="play-hint">Escucha los ${q.text.length} caracteres y escríbelos en orden.</p>
        </div>`;
    }

    let answerArea = '';
    if (q.type === 'listen') {
      answerArea = '<div class="options" role="group" aria-label="Opciones">' + q.options.map(function (opt, idx) {
        let cls = 'option';
        if (s.answered) {
          if (A.canonicalAnswer(opt) === A.canonicalAnswer(q.key)) cls += ' correct';
          else if (opt === s.choice) cls += ' wrong';
        }
        return '<button class="' + cls + '" type="button" data-action="option" data-opt="' + esc(opt) + '"' + (s.answered ? ' disabled' : '') + '>' +
          '<span class="opt-key">' + (idx + 1) + '</span><span class="opt-char">' + esc(opt) + '</span></button>';
      }).join('') + '</div>';
    } else {
      const placeholder = q.type === 'copy' ? 'Escribe las letras, con o sin espacios' : (q.type === 'read' ? 'Letra o signo' : 'Lo que has oído');
      const value = s.answered && s.choice ? esc(s.choice) : '';
      answerArea = `
        <div class="answer-row">
          <input id="answer-input" class="answer-input" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${placeholder}" value="${value}"${s.answered ? ' disabled' : ''} aria-label="Tu respuesta">
          <button class="btn btn-primary" type="button" data-action="check"${s.answered ? ' disabled' : ''}>Comprobar</button>
        </div>`;
    }

    let feedback = '';
    if (s.answered) {
      const expected = displayKey(q);
      const code = codeForQuestion(q);
      const tipEntry = q.type === 'copy' ? null : entryFor(q.key);
      feedback = `
        <div class="feedback ${s.lastOk ? 'ok' : 'bad'}">
          <div class="feedback-head">
            <span class="feedback-icon" aria-hidden="true">${s.lastOk ? '✓' : '✕'}</span>
            <strong>${s.lastOk ? 'Correcto' : 'No era esa'}</strong>
            <span class="feedback-answer">${esc(expected)}</span>
          </div>
          <div class="feedback-code">${codeHTML(code)} <button class="play-mini" type="button" data-action="replay" aria-label="Escuchar la respuesta">${icon('play')}</button></div>
          ${tipEntry ? '<p>' + esc(tipEntry.tip || '') + '</p>' : '<p>El grupo era ' + esc(q.text.split('').join(' ')) + '.</p>'}
        </div>`;
    }

    const showNext = s.answered ? '<button class="btn btn-primary btn-block" type="button" data-action="next">' + (s.index + 1 >= total ? 'Ver resultado' : 'Siguiente') + '</button>' : '';

    A.$('#main').innerHTML = `
      <div class="page quiz-page">
        <div class="quiz-top">
          <a class="back-link" href="${backHref}">← ${backLabel}</a>
          <span class="quiz-kicker">${esc(kicker)}</span>
          <span class="quiz-progress-text">${s.index + 1} / ${total}</span>
        </div>
        ${progressBar(s.index, total, 'Progreso de la sesión')}
        <div class="quiz-meta">
          <span class="pill">${prompt}</span>
          <span class="quiz-score">✓ ${s.correct} correctas</span>
        </div>

        <section class="quiz-card panel" aria-live="polite">
          ${stage}
          ${answerArea}
          ${feedback}
          ${showNext}
        </section>

        <p class="quiz-help">Puedes usar <kbd>Espacio</kbd> para repetir y <kbd>1</kbd>–<kbd>4</kbd> para elegir. <kbd>Enter</kbd> comprueba o avanza.</p>
      </div>`;

    if (!s.answered && q.type !== 'read' && A.state.settings.autoplay) {
      const idx = s.index;
      setTimeout(function () {
        if (session === s && s.index === idx && !s.answered && !q.played) {
          q.played = true;
          playCurrent();
        }
      }, 420);
    }

    const input = A.$('#answer-input');
    if (input && window.matchMedia && window.matchMedia('(pointer:fine)').matches) {
      input.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------------ *
   * Resumen
   * ------------------------------------------------------------------ */

  function renderSummary() {
    if (!session) return;
    const s = session;
    const total = s.questions.length;
    const pct = s.pct != null ? s.pct : Math.round(s.correct / total * 100);
    const avg = s.answers.length ? Math.round(s.answers.reduce(function (a, b) { return a + b.ms; }, 0) / s.answers.length / 100) / 10 : 0;
    const seen = [];
    s.answers.forEach(function (a) {
      const label = a.text ? a.text.split('').join(' ') : a.key;
      if (!a.ok && !seen.some(function (x) { return x.label === label; })) {
        seen.push({ label: label, text: a.text, key: a.key, type: a.type });
      }
    });

    const reviewHTML = seen.length
      ? seen.map(function (item) {
        return item.text
          ? '<button class="review-chip" type="button" data-action="play-text" data-text="' + esc(item.text) + '"><span>' + esc(item.label) + '</span><small>repetir</small></button>'
          : '<button class="review-chip" type="button" data-action="play-key" data-key="' + esc(item.key) + '"><span>' + esc(item.label) + '</span><small>repetir</small></button>';
      }).join('')
      : '<p class="muted">Sin fallos en esta sesión. Puedes subir la velocidad o ampliar el conjunto.</p>';

    const isLesson = s.kind === 'lesson';
    const passed = isLesson ? s.passed : true;
    const next = isLesson ? A.nextLesson() : null;
    const title = isLesson
      ? (passed ? 'Lección superada' : 'Casi lo tienes')
      : 'Sesión completada';
    const message = isLesson
      ? (passed
        ? (pct >= 90 ? 'Buen control del grupo. Sigue con la siguiente lección.' : 'Has desbloqueado la siguiente lección. Koch recomienda repetir hasta el 90 %.')
        : 'Necesitas al menos el 75 % para desbloquear la siguiente. Repite con calma: el objetivo es el oído, no la prisa.')
      : (pct >= 90 ? 'Muy buena precisión. Prueba a subir la velocidad efectiva o el tamaño del conjunto.' : 'La constancia manda. Repite la sesión y fíjate en los caracteres que fallan.');

    const actions = isLesson
      ? `
        <button class="btn btn-soft" type="button" data-action="repeat-lesson">Repetir lección</button>
        ${passed && next ? '<a class="btn btn-primary" href="#/leccion/' + next.id + '">Siguiente: ' + esc(next.title) + '</a>' : ''}
        ${passed && !next ? '<a class="btn btn-primary" href="#/practica">Ir al entrenador</a>' : ''}
        <a class="btn btn-ghost" href="#/ruta">Volver a la ruta</a>`
      : `
        <button class="btn btn-soft" type="button" data-action="practice-repeat">Otra sesión</button>
        <button class="btn btn-primary" type="button" data-action="practice-config">Ajustar sesión</button>
        <a class="btn btn-ghost" href="#/manipulador">Ir al manipulador</a>`;

    A.$('#main').innerHTML = `
      <div class="page summary-page">
        <div class="summary-hero">
          <div class="score-orb ${passed ? 'pass' : 'fail'}">
            <strong>${pct}<small>%</small></strong>
            <span>${s.correct} de ${total}</span>
          </div>
          <div>
            <p class="kicker">${isLesson ? 'Resultado de la lección' : 'Resultado de la práctica'}</p>
            <h1>${title}</h1>
            ${isLesson && passed ? starsHTML(s.stars) : ''}
            <p class="page-lede">${message}</p>
          </div>
        </div>

        <div class="summary-stats">
          <div><span class="stat-num">${s.correct}</span><span class="stat-label">Aciertos</span></div>
          <div><span class="stat-num">${total - s.correct}</span><span class="stat-label">Fallos</span></div>
          <div><span class="stat-num">${avg || '—'}<small>${avg ? ' s' : ''}</small></span><span class="stat-label">Tiempo medio</span></div>
          <div><span class="stat-num">${isLesson ? (s.stars || 0) : A.state.stats.bestWpm || '—'}</span><span class="stat-label">${isLesson ? 'Estrellas' : 'Mejor WPM'}</span></div>
        </div>

        <section class="panel review-panel">
          <p class="kicker">Para repasar</p>
          <h2>${seen.length ? 'Caracteres que fallaron' : 'Sesión limpia'}</h2>
          <div class="review-list">${reviewHTML}</div>
        </section>

        <div class="summary-actions">${actions}</div>
      </div>`;

    if (isLesson && passed && next) {
      A.announce('Lección superada. Se ha desbloqueado ' + next.title + '.');
    }
  }

  A.actions['repeat-lesson'] = function () {
    if (session && session.lessonId) startLessonSession(session.lessonId);
  };

  /* ------------------------------------------------------------------ *
   * Teclado
   * ------------------------------------------------------------------ */

  document.addEventListener('keydown', function (e) {
    if (!session || session.phase !== 'question') return;
    if (!document.getElementById('settings-modal').hidden) return;
    const target = e.target;
    const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

    if (typing) {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (session.answered) nextQuestion();
        else checkTyped();
      }
      return;
    }

    if (e.code === 'Space') {
      e.preventDefault();
      playCurrent();
      return;
    }

    if (session.answered && e.key === 'Enter') {
      e.preventDefault();
      nextQuestion();
      return;
    }

    if (!session.answered && /^[1-9]$/.test(e.key)) {
      const q = currentQ();
      if (q && q.type === 'listen' && q.options) {
        const opt = q.options[Number(e.key) - 1];
        if (opt != null) {
          e.preventDefault();
          const ok = A.canonicalAnswer(opt) === A.canonicalAnswer(q.key);
          submitAnswer(opt, ok);
        }
      }
    }
  });

  A.quizLeave = function (view) {
    if (view !== 'leccion') session = null;
  };
})();
