/*
 * Señario · LSCh paso a paso
 * Lecciones, tarjetas de señas, motor de preguntas y práctica libre.
 */
(function () {
  "use strict";

  var $ = SEN.$, $$ = SEN.$$, esc = SEN.esc, fmt = SEN.fmt;
  var current = null;
  var practice = { modo: "ruta", n: 8 };

  function toTop() {
    try { window.scrollTo(0, 0); } catch (e) { /* sin ventana */ }
  }

  /* ------------------------------------------------------------ piezas comunes */

  function topBar(lesson, label, extra) {
    var idx = SEN.lessonIndex(lesson.id);
    var stage = SEN.stageById(lesson.etapa);
    return '<div class="lesson-top">' +
      '<a class="back-link" href="#/ruta">← Ruta</a>' +
      '<span class="lesson-crumb">' + esc(stage.nombre) + " · Lección " + (idx + 1) + " de " + SEN.lessons.length +
      (label ? " · " + esc(label) : "") + "</span>" +
      (extra || "") + "</div>";
  }

  function progressBar(pct, label) {
    var p = Math.max(0, Math.min(100, Math.round(pct)));
    return '<div class="lesson-progress"><div class="bar" style="--p:' + p + '"><i></i></div><span>' + esc(label) + "</span></div>";
  }

  function shortDefinition(sign, max) {
    var d = String(sign.definicion || "").split("//")[0].trim();
    var limit = max || 120;
    if (d.length > limit) {
      d = d.slice(0, limit - 1).replace(/\s+\S*$/, "") + "…";
    }
    return d;
  }

  function phraseCard(lesson) {
    var f = lesson.frase;
    if (!f) return "";
    var chips = (f.glosas || []).map(function (g) {
      var sign = SEN.signByGlosa(g);
      var label = SEN.displayGlosa(g);
      if (sign) return '<a class="sign-chip" href="#/diccionario/' + sign.id + '">' + esc(label) + "</a>";
      return '<span class="sign-chip">' + esc(label) + "</span>";
    }).join("");
    return '<div class="phrase-card">' +
      '<p class="label">La frase de la lección</p>' +
      '<p class="es">' + esc(f.es) + "</p>" +
      '<div class="glosas">' + chips + "</div>" +
      (f.nota ? '<p class="nota">' + esc(f.nota) + "</p>" : "") +
      "</div>";
  }

  function bigStars(n) {
    var v = Math.max(0, Math.min(3, Number(n) || 0));
    var out = '<div class="big-stars" role="img" aria-label="' + v + ' de 3 estrellas">';
    for (var i = 0; i < 3; i++) out += '<span class="' + (i < v ? "on" : "") + '" aria-hidden="true">★</span>';
    return out + "</div>";
  }

  function studyItems(lesson) {
    if (lesson.tipo === "alfabeto") {
      return (lesson.letras || []).map(function (letter) { return { letter: letter }; });
    }
    return SEN.signsForLesson(lesson).map(function (sign) { return { sign: sign }; });
  }

  /* ------------------------------------------------------------ lección */

  function openLesson(id) {
    var lesson = SEN.lessonById(id);
    if (!lesson) {
      SEN.toast("No encontramos esa lección.");
      SEN.go("ruta");
      return;
    }
    var status = SEN.lessonStatus(id);
    if (!status.unlocked) {
      var prev = SEN.lessons[status.index - 1];
      SEN.toast(prev ? "Primero aprueba «" + prev.titulo + "»." : "Esta lección todavía está bloqueada.");
      SEN.go("ruta");
      return;
    }
    current = {
      mode: "lesson",
      lesson: lesson,
      phase: "intro",
      step: 0,
      quiz: null,
      result: null,
      onExit: function () { SEN.go("ruta"); }
    };
    renderLesson();
  }

  function renderLesson() {
    if (!current || current.mode !== "lesson") return;
    if (current.phase === "summary") { renderLessonSummary(); return; }
    if (current.phase === "intro") renderIntro();
    else renderStudy();
  }

  function renderIntro() {
    var lesson = current.lesson;
    SEN.setTitle(lesson.titulo);
    var items = studyItems(lesson);
    var isAlpha = lesson.tipo === "alfabeto";
    var chips = (lesson.senas || []).map(function (g) {
      var sign = SEN.signByGlosa(g);
      var label = SEN.displayGlosa(g);
      if (sign) return '<a class="sign-chip" href="#/diccionario/' + sign.id + '">' + esc(label) + "</a>";
      return '<span class="sign-chip">' + esc(label) + "</span>";
    }).join("");

    var alphaNote = isAlpha
      ? '<div class="note-box" style="margin:18px 0"><strong>Letras de esta lección:</strong> ' +
        (lesson.letras || []).map(function (l) { return '<strong>' + esc(l) + "</strong>"; }).join(" · ") +
        ' · <a href="#/alfabeto">Ver el alfabeto completo</a></div>'
      : "";

    var html = '<div class="wrap lesson-shell">' +
      topBar(lesson, "Introducción") +
      progressBar(0, "Introducción") +
      '<article class="intro-card">' +
        '<p class="eyebrow">Lección ' + (SEN.lessonIndex(lesson.id) + 1) + " de " + SEN.lessons.length + "</p>" +
        '<h1 id="lesson-title" tabindex="-1">' + esc(lesson.titulo) + "</h1>" +
        '<p class="idea">' + esc(lesson.idea) + "</p>" +
        '<p class="objetivo"><strong>Objetivo:</strong> ' + esc(lesson.objetivo) + "</p>" +
        '<div class="teoria">' + lesson.teoria.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" +
        alphaNote +
        '<div class="lesson-signs">' + chips + "</div>" +
        (lesson.tip ? '<p class="note-box"><strong>Consejo:</strong> ' + esc(lesson.tip) + "</p>" : "") +
        '<div class="intro-actions" style="margin-top:22px">' +
          '<button type="button" class="btn primary" id="start-lesson">Ver ' +
            (isAlpha ? "las " + items.length + " letras" : "las " + items.length + " señas") + " →</button>" +
          '<a class="btn ghost" href="#/ruta">Volver a la ruta</a>' +
        "</div>" +
      "</article></div>";

    $("#main").innerHTML = html;
    toTop();
    var start = $("#start-lesson");
    if (start) start.addEventListener("click", function () {
      current.phase = "study";
      current.step = 0;
      renderStudy();
    });
    setTimeout(function () {
      var h = $("#lesson-title");
      if (h) { try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
    }, 30);
  }

  function renderStudy() {
    var lesson = current.lesson;
    var items = studyItems(lesson);
    if (!items.length) { SEN.go("ruta"); return; }
    if (current.step < 0) current.step = 0;
    if (current.step >= items.length) current.step = items.length - 1;
    var item = items[current.step];
    var isLast = current.step === items.length - 1;
    SEN.setTitle(lesson.titulo + " · " + (item.sign ? SEN.displayGlosa(item.sign.glosa) : item.letter));

    var card, ficha = "";
    if (item.sign) {
      var sign = item.sign;
      var fcount = (sign.fotos || []).length;
      card = '<div class="sign-stage" id="study-stage">' +
        '<div class="sign-photo">' + SEN.signPhoto(sign, { eager: true, alt: "Fotografía de la seña " + SEN.displayGlosa(sign.glosa) }) +
          '<span class="count">' + (fcount > 1 ? fcount + " fotografías" : "1 fotografía") + "</span></div>" +
        '<div class="sign-info">' +
          '<span class="letter-tag">Seña ' + (current.step + 1) + " de " + items.length + " · Letra " + esc(sign.letra) + "</span>" +
          '<h2 id="study-title" tabindex="-1">' + esc(SEN.displayGlosa(sign.glosa)) + "</h2>" +
          '<div class="familia">' + esc(sign.familia || "") + (sign.tipo ? " · " + esc(sign.tipo) : "") + "</div>" +
          '<p class="def">' + esc(sign.definicion) + "</p>" +
          '<p class="meta"><strong>Página ' + esc(sign.pagina) + "</strong> · Tomo " + esc(sign.tomo) +
            (fcount > 1 ? " · " + fcount + " fotografías en la ficha" : "") + "</p>" +
        "</div></div>";
      ficha = '<a class="btn ghost small" href="#/diccionario/' + sign.id + '">Ver ficha completa</a>';
    } else {
      var letter = item.letter;
      card = '<div class="sign-stage" id="study-stage">' +
        '<div class="sign-photo"><img src="' + esc(SEN.letterPhoto(letter)) + '" alt="Configuración manual de la letra ' + esc(letter) + '" loading="eager" decoding="async">' +
          '<span class="count">Letra ' + (current.step + 1) + " de " + items.length + "</span></div>" +
        '<div class="sign-info">' +
          '<span class="letter-tag">Alfabeto dactilológico</span>' +
          '<h2 id="study-title" tabindex="-1">' + esc(letter) + "</h2>" +
          '<div class="familia">Configuración de la mano</div>' +
          '<p class="def">Forma la letra ' + esc(letter) + ' con la mano a la altura del pecho y la palma hacia quien te lee. ' +
            "Al deletrear, mantén la mano quieta y haz pausas breves entre letra y letra.</p>" +
          '<p class="meta"><strong>27 letras</strong> · Incluye la Ñ</p>' +
        "</div></div>";
      ficha = '<a class="btn ghost small" href="#/alfabeto">Ver el alfabeto</a>';
    }

    var dots = items.map(function (_, i) {
      return '<i class="' + (i === current.step ? "on" : "") + '"></i>';
    }).join("");

    var html = '<div class="wrap lesson-shell">' +
      topBar(lesson, "Señas") +
      progressBar((current.step + 1) / items.length * 100, (item.sign ? "Seña " : "Letra ") + (current.step + 1) + " de " + items.length) +
      card +
      '<div class="step-nav">' +
        '<button type="button" class="btn soft" id="study-prev"' + (current.step === 0 ? " disabled" : "") + ">← Anterior</button>" +
        '<div class="dots" aria-hidden="true">' + dots + "</div>" +
        '<button type="button" class="btn primary" id="study-next">' + (isLast ? "Practicar →" : "Siguiente →") + "</button>" +
      "</div>" +
      '<div class="link-row" style="justify-content:center">' + ficha +
        '<button type="button" class="btn ghost small" id="study-skip">Saltar a la práctica</button></div>' +
      "</div>";

    $("#main").innerHTML = html;
    toTop();

    var prev = $("#study-prev");
    if (prev) prev.addEventListener("click", function () { goStep(current.step - 1); });
    var next = $("#study-next");
    if (next) next.addEventListener("click", function () {
      if (current.step >= items.length - 1) startLessonQuiz();
      else goStep(current.step + 1);
    });
    var skip = $("#study-skip");
    if (skip) skip.addEventListener("click", startLessonQuiz);

    setTimeout(function () {
      var h = $("#study-title");
      if (h) { try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
    }, 30);
  }

  function goStep(step) {
    if (!current || current.mode !== "lesson" || current.phase !== "study") return;
    var items = studyItems(current.lesson);
    if (step < 0 || step >= items.length) return;
    current.step = step;
    renderStudy();
  }

  function startLessonQuiz() {
    var lesson = current.lesson;
    var alphabet = lesson.tipo === "alfabeto";
    var items = alphabet
      ? (lesson.letras || []).slice()
      : SEN.signsForLesson(lesson);
    if (!items.length) { SEN.toast("Esta lección no tiene señas para practicar."); return; }

    var count = alphabet ? Math.min(10, items.length) : Math.min(8, Math.max(5, items.length));
    var questions = buildQuestions({ items: SEN.shuffle(items), alphabet: alphabet, count: count });
    current.mode = "lesson";
    current.phase = "quiz";
    current.quiz = {
      questions: questions,
      i: 0,
      correct: 0,
      answered: false,
      chosen: null,
      wrongIds: [],
      wrongLetters: [],
      total: questions.length
    };
    renderQuiz();
    toTop();
  }

  /* ------------------------------------------------------------ preguntas */

  function pickSigns(sign, pool, n) {
    var out = [];
    var exclude = new Set([sign.id]);
    var seenGlosa = new Set([SEN.displayGlosa(sign.glosa)]);
    var seenDef = new Set([shortDefinition(sign, 120)]);

    function accept(s) {
      if (exclude.has(s.id)) return false;
      var g = SEN.displayGlosa(s.glosa);
      var d = shortDefinition(s, 120);
      if (seenGlosa.has(g) || seenDef.has(d)) return false;
      exclude.add(s.id);
      seenGlosa.add(g);
      seenDef.add(d);
      out.push(s);
      return out.length >= n;
    }

    var shuffled = SEN.shuffle(pool);
    for (var i = 0; i < shuffled.length && out.length < n; i++) accept(shuffled[i]);

    // Si el grupo es muy pequeño, completa con señas de todo el diccionario.
    var tries = 0;
    while (out.length < n && tries < 600) {
      tries++;
      var candidate = SEN.data.signs[Math.floor(Math.random() * SEN.data.signs.length)];
      accept(candidate);
    }
    return out.slice(0, n);
  }

  function makeOptions(correct, others) {
    var entries = [{ data: correct, correct: true }].concat(others.map(function (o) {
      return { data: o, correct: false };
    }));
    entries = SEN.shuffle(entries);
    var answer = 0;
    for (var i = 0; i < entries.length; i++) if (entries[i].correct) answer = i;
    return { options: entries.map(function (e) { return e.data; }), answer: answer };
  }

  function glosaOption(sign) {
    return { label: SEN.displayGlosa(sign.glosa), text: SEN.displayGlosa(sign.glosa), sub: sign.familia || "" };
  }

  function photoOption(sign) {
    return {
      label: SEN.displayGlosa(sign.glosa),
      photo: sign.fotos && sign.fotos[0] ? sign.fotos[0].src : "",
      alt: "Opción con una fotografía de seña"
    };
  }

  function buildSignQuestion(sign, seed, pool) {
    var type = seed % 4;
    if (type === 1) {
      var defOthers = pickSigns(sign, pool, 3);
      var defOpts = makeOptions(
        { label: shortDefinition(sign, 120), text: shortDefinition(sign, 120) },
        defOthers.map(function (s) { return { label: shortDefinition(s, 120), text: shortDefinition(s, 120) }; })
      );
      return {
        kind: "glosa2def",
        sign: sign,
        prompt: "¿Qué significa esta seña?",
        body: '<div class="q-word">' + esc(SEN.displayGlosa(sign.glosa)) + "</div>",
        options: defOpts.options,
        answer: defOpts.answer,
        answerLabel: shortDefinition(sign, 90),
        explain: "«" + SEN.displayGlosa(sign.glosa) + "»: " + shortDefinition(sign, 150)
      };
    }

    if (type === 2) {
      var others2 = pickSigns(sign, pool, 3);
      var opts2 = makeOptions(glosaOption(sign), others2.map(glosaOption));
      return {
        kind: "def2glosa",
        sign: sign,
        prompt: "¿Qué seña corresponde a esta definición?",
        body: '<p class="q-def">' + esc(shortDefinition(sign, 180)) + "</p>",
        options: opts2.options,
        answer: opts2.answer,
        answerLabel: SEN.displayGlosa(sign.glosa),
        explain: "«" + SEN.displayGlosa(sign.glosa) + "»: " + shortDefinition(sign, 150)
      };
    }

    if (type === 3) {
      var others3 = pickSigns(sign, pool, 3);
      var opts3 = makeOptions(photoOption(sign), others3.map(photoOption));
      return {
        kind: "glosa2photo",
        sign: sign,
        prompt: "Elige la fotografía de esta seña",
        body: '<div class="q-word">' + esc(SEN.displayGlosa(sign.glosa)) + "</div>",
        options: opts3.options,
        answer: opts3.answer,
        answerLabel: SEN.displayGlosa(sign.glosa),
        explain: "«" + SEN.displayGlosa(sign.glosa) + "»: " + shortDefinition(sign, 150)
      };
    }

    var others = pickSigns(sign, pool, 3);
    var opts = makeOptions(glosaOption(sign), others.map(glosaOption));
    return {
      kind: "photo2glosa",
      sign: sign,
      prompt: "¿Qué seña es?",
      body: '<div class="q-photo">' + SEN.signPhoto(sign, { eager: true, alt: "Fotografía de una seña para identificar" }) + "</div>",
      options: opts.options,
      answer: opts.answer,
      answerLabel: SEN.displayGlosa(sign.glosa),
      explain: "«" + SEN.displayGlosa(sign.glosa) + "»: " + shortDefinition(sign, 150)
    };
  }

  function buildAlphaQuestion(letter, seed, pool) {
    var all = SEN.ALFABETO.filter(function (l) { return l !== letter; });
    if (seed % 2 === 1) {
      var others = SEN.shuffle(all).slice(0, 3);
      var opts = makeOptions(
        { label: letter, photo: SEN.letterPhoto(letter), alt: "Opción con una configuración manual" },
        others.map(function (l) { return { label: l, photo: SEN.letterPhoto(l), alt: "Opción con una configuración manual" }; })
      );
      return {
        kind: "letter2photo",
        letter: letter,
        prompt: "Elige la configuración de esta letra",
        body: '<div class="q-word">' + esc(letter) + "</div>",
        options: opts.options,
        answer: opts.answer,
        answerLabel: letter,
        explain: "La letra " + letter + " del alfabeto dactilológico."
      };
    }

    var others2 = SEN.shuffle(all).slice(0, 3);
    var opts2 = makeOptions(
      { label: letter, text: letter },
      others2.map(function (l) { return { label: l, text: l }; })
    );
    return {
      kind: "photo2letter",
      letter: letter,
      prompt: "¿Qué letra es?",
      body: '<div class="q-photo"><img src="' + esc(SEN.letterPhoto(letter)) + '" alt="Configuración manual de una letra" loading="eager" decoding="async"></div>',
      options: opts2.options,
      answer: opts2.answer,
      answerLabel: letter,
      explain: "Es la letra " + letter + " del alfabeto dactilológico."
    };
  }

  function buildQuestions(opts) {
    var items = opts.items || [];
    if (!items.length) return [];
    var count = Math.max(1, opts.count || Math.min(8, Math.max(5, items.length)));
    var out = [];
    for (var i = 0; i < count; i++) {
      var item = items[i % items.length];
      out.push(opts.alphabet
        ? buildAlphaQuestion(item, i, items)
        : buildSignQuestion(item, i, items));
    }
    return out;
  }

  /* ------------------------------------------------------------ motor de quiz */

  function startQuiz(opts) {
    var items = (opts.items || []).filter(Boolean);
    if (!items.length) {
      SEN.toast("No hay señas disponibles para esta práctica.");
      return;
    }
    var count = opts.count || Math.min(8, Math.max(5, items.length));
    var questions = buildQuestions({
      items: SEN.shuffle(items),
      alphabet: !!opts.alphabet,
      count: count
    });
    if (!questions.length) { SEN.toast("No se pudieron preparar las preguntas."); return; }

    var onExit = opts.onExit || function () { SEN.go("practica"); };
    current = {
      mode: opts.mode || "practice",
      lesson: opts.lesson || null,
      phase: "quiz",
      quiz: {
        questions: questions,
        i: 0,
        correct: 0,
        answered: false,
        chosen: null,
        wrongIds: [],
        wrongLetters: [],
        total: questions.length
      },
      title: opts.title || "Práctica",
      backLabel: opts.backLabel || "Volver",
      onExit: onExit,
      config: {
        items: items.slice(),
        alphabet: !!opts.alphabet,
        count: count,
        title: opts.title || "Práctica",
        backLabel: opts.backLabel || "Volver",
        onExit: onExit
      }
    };
    renderQuiz();
    toTop();
  }

  function renderQuiz() {
    var qz = current.quiz;
    var q = qz.questions[qz.i];
    if (!q) { finishQuiz(); return; }
    var isLesson = current.mode === "lesson";
    var last = qz.i === qz.questions.length - 1;
    var pct = qz.answered ? (qz.i + 1) / qz.total * 100 : qz.i / qz.total * 100;

    SEN.setTitle(isLesson ? current.lesson.titulo + " · Práctica" : current.title);

    var back = isLesson
      ? '<a class="back-link" href="#/ruta">← Salir</a>'
      : '<button type="button" class="back-link" id="quiz-exit">← ' + esc(current.backLabel) + "</button>";

    var photoOpts = q.options.some(function (o) { return !!o.photo; });
    var optionHtml = q.options.map(function (opt, i) {
      var key = String.fromCharCode(65 + i);
      var cls = "option";
      if (qz.answered) {
        if (i === q.answer) cls += " correct";
        else if (i === qz.chosen) cls += " wrong";
      }
      if (opt.photo) {
        cls += " photo-opt";
        return '<button type="button" class="' + cls + '" data-opt="' + i + '"' + (qz.answered ? " disabled" : "") + ">" +
          '<img src="' + esc(opt.photo) + '" alt="' + esc(opt.alt || ("Opción " + key)) + '" loading="eager" decoding="async">' +
          '<span class="opt-letter">' + key + "</span></button>";
      }
      return '<button type="button" class="' + cls + '" data-opt="' + i + '"' + (qz.answered ? " disabled" : "") + ">" +
        '<span class="key">' + key + "</span>" +
        '<span class="opt-text">' + esc(opt.text) +
        (opt.sub ? '<small class="opt-sub">' + esc(opt.sub) + "</small>" : "") +
        "</span></button>";
    }).join("");

    var feedback = "";
    if (qz.answered) {
      var ok = qz.chosen === q.answer;
      feedback = '<div class="feedback ' + (ok ? "ok" : "bad") + '" id="quiz-feedback" tabindex="-1" role="status">' +
        '<span class="fb-ico" aria-hidden="true">' + (ok ? "✓" : "✗") + "</span><div><p><strong>" +
        (ok ? "¡Correcto!" : "Casi.") + "</strong> " +
        (ok ? "" : "La respuesta era «" + esc(q.answerLabel) + "». ") +
        esc(q.explain) + "</p></div></div>";
    }

    var nextBtn = qz.answered
      ? '<div class="quiz-actions" id="quiz-next"><button type="button" class="btn primary" id="quiz-advance">' +
        (last ? "Ver resultado" : "Siguiente") + " →</button></div>"
      : '<div class="quiz-actions" id="quiz-next"></div>';

    var html = '<div class="wrap">' +
      '<div class="lesson-top">' + back +
        '<span class="lesson-crumb">' + esc(isLesson ? current.lesson.titulo : current.title) + "</span></div>" +
      '<div class="quiz">' +
        '<div class="quiz-head"><span>Pregunta <strong>' + (qz.i + 1) + "</strong> de " + qz.total + "</span>" +
          "<span>Aciertos: <strong>" + qz.correct + "</strong></span></div>" +
        '<div class="lesson-progress"><div class="bar" id="quiz-bar" style="--p:' + Math.round(pct) + '"><i></i></div>' +
          "<span>" + Math.round(pct) + "%</span></div>" +
        '<div class="question-card" id="question-card">' +
          '<p class="q-kicker" id="q-kicker" tabindex="-1">' + esc(q.prompt) + "</p>" +
          q.body +
          '<div class="options' + (photoOpts ? " photos" : "") + '" id="quiz-options">' + optionHtml + "</div>" +
          '<div id="quiz-feedback-wrap">' + feedback + "</div>" +
          nextBtn +
        "</div>" +
      "</div></div>";

    $("#main").innerHTML = html;

    $$("#quiz-options .option").forEach(function (btn) {
      btn.addEventListener("click", function () {
        answer(Number(btn.getAttribute("data-opt")));
      });
    });

    var exit = $("#quiz-exit");
    if (exit) exit.addEventListener("click", function () { current.onExit(); });

    var advanceBtn = $("#quiz-advance");
    if (advanceBtn) advanceBtn.addEventListener("click", advance);

    if (!qz.answered) {
      setTimeout(function () {
        var kicker = $("#q-kicker");
        if (kicker) { try { kicker.focus({ preventScroll: true }); } catch (e) { kicker.focus(); } }
      }, 30);
    } else {
      setTimeout(function () {
        var fb = $("#quiz-feedback");
        if (fb) { try { fb.focus({ preventScroll: true }); } catch (e) { fb.focus(); } }
      }, 30);
    }
  }

  function answer(index) {
    if (!current || current.phase !== "quiz") return;
    var qz = current.quiz;
    if (qz.answered) return;
    var q = qz.questions[qz.i];
    if (index < 0 || index >= q.options.length) return;

    qz.answered = true;
    qz.chosen = index;
    var ok = index === q.answer;
    if (ok) qz.correct++;
    else {
      if (q.sign) qz.wrongIds.push(q.sign.id);
      if (q.letter) qz.wrongLetters.push(q.letter);
    }

    if (q.sign) SEN.recordAnswer(q.sign.id, ok);
    else SEN.recordAnswer(null, ok);

    $$("#quiz-options .option").forEach(function (btn) {
      var i = Number(btn.getAttribute("data-opt"));
      btn.disabled = true;
      if (i === q.answer) btn.classList.add("correct");
      else if (i === index) btn.classList.add("wrong");
    });

    var wrap = $("#quiz-feedback-wrap");
    if (wrap) {
      wrap.innerHTML = '<div class="feedback ' + (ok ? "ok" : "bad") + '" id="quiz-feedback" tabindex="-1" role="status">' +
        '<span class="fb-ico" aria-hidden="true">' + (ok ? "✓" : "✗") + "</span><div><p><strong>" +
        (ok ? "¡Correcto!" : "Casi.") + "</strong> " +
        (ok ? "" : "La respuesta era «" + esc(q.answerLabel) + "». ") +
        esc(q.explain) + "</p></div></div>";
    }

    var next = $("#quiz-next");
    if (next) {
      next.innerHTML = '<button type="button" class="btn primary" id="quiz-advance">' +
        (qz.i === qz.questions.length - 1 ? "Ver resultado" : "Siguiente") + " →</button>";
      var btn = $("#quiz-advance");
      if (btn) btn.addEventListener("click", advance);
    }

    var bar = $("#quiz-bar");
    if (bar) bar.style.setProperty("--p", Math.round((qz.i + 1) / qz.total * 100));
    var pctLabel = bar && bar.parentElement ? bar.parentElement.querySelector("span") : null;
    if (pctLabel) pctLabel.textContent = Math.round((qz.i + 1) / qz.total * 100) + "%";

    SEN.announce(ok ? "Respuesta correcta" : "Respuesta incorrecta. " + q.answerLabel);
    setTimeout(function () {
      var fb = $("#quiz-feedback");
      if (fb) { try { fb.focus({ preventScroll: true }); } catch (e) { fb.focus(); } }
    }, 30);
  }

  function advance() {
    if (!current || current.phase !== "quiz" || !current.quiz.answered) return;
    var qz = current.quiz;
    if (qz.i < qz.questions.length - 1) {
      qz.i++;
      qz.answered = false;
      qz.chosen = null;
      renderQuiz();
      toTop();
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    var qz = current.quiz;
    if (current.mode === "lesson") {
      var res = SEN.recordLesson(current.lesson, qz.correct, qz.total);
      current.result = res;
      current.phase = "summary";
      renderLessonSummary();
    } else {
      current.phase = "summary";
      renderPracticeSummary();
    }
  }

  /* ------------------------------------------------------------ resumen de lección */

  function renderLessonSummary() {
    var lesson = current.lesson;
    var res = current.result;
    var qz = current.quiz;
    var idx = SEN.lessonIndex(lesson.id);
    var next = SEN.lessons[idx + 1] || null;
    var passed = res.stars >= 1;
    var stage = SEN.stageById(lesson.etapa);

    SEN.setTitle("Resultado · " + lesson.titulo);

    var title = res.stars === 3 ? "¡Excelente!" : res.stars === 2 ? "¡Muy bien!" : passed ? "Lección aprobada" : "Todavía no";
    var message;
    if (!passed) {
      message = "Necesitas al menos 75 % para aprobar y desbloquear la siguiente lección. Repasa las señas y vuelve a intentarlo.";
    } else if (next) {
      var nextStage = SEN.stageById(next.etapa);
      message = nextStage.id !== stage.id
        ? "Terminaste la etapa «" + stage.nombre + "». Se abrió «" + next.titulo + "», en «" + nextStage.nombre + "»."
        : "Se abrió la siguiente lección: «" + next.titulo + "».";
    } else {
      message = "Completaste la última lección de la ruta. Ahora puedes repasar o practicar con todo el diccionario.";
    }

    var actions = "";
    if (!passed) {
      actions = '<button type="button" class="btn primary" data-repeat>Repetir práctica</button>' +
        '<button type="button" class="btn ghost" data-study>Repasar las señas</button>';
    } else {
      actions = next
        ? '<a class="btn primary" href="#/leccion/' + encodeURIComponent(next.id) + '">Siguiente lección →</a>'
        : '<a class="btn primary" href="#/practica">Ir a práctica libre</a>';
      actions += '<button type="button" class="btn soft" data-repeat>Repetir práctica</button>';
    }
    actions += '<a class="btn ghost" href="#/ruta">Volver a la ruta</a>';

    var best = res.best > res.stars
      ? '<p class="setting-help">Tu mejor resultado en esta lección sigue siendo ' + res.best + " de 3 estrellas.</p>"
      : "";

    var html = '<div class="wrap">' +
      topBar(lesson, "Resultado") +
      '<div class="summary-card">' +
        bigStars(res.stars) +
        "<h2 id=\"summary-title\" tabindex=\"-1\">" + esc(title) + "</h2>" +
        '<p class="score"><strong>' + res.pct + "%</strong> de aciertos · " + qz.correct + " de " + qz.total + " respuestas correctas</p>" +
        '<p style="color:var(--muted);font-size:14px;max-width:52ch;margin:0 auto 18px">' + esc(message) + "</p>" +
        best +
        (passed
          ? '<div class="note-box" style="text-align:left;margin-bottom:20px"><strong>Estrellas:</strong> ' +
            "75 % para una, 85 % para dos y 95 % para tres. Tu avance queda guardado en este dispositivo.</div>"
          : '<div class="note-box" style="text-align:left;margin-bottom:20px"><strong>Para aprobar:</strong> consigue al menos 75 % en la práctica. Puedes repetirla las veces que necesites.</div>') +
        phraseCard(lesson) +
        '<div class="summary-actions">' + actions + "</div>" +
      "</div></div>";

    $("#main").innerHTML = html;
    toTop();

    var repeat = $("[data-repeat]");
    if (repeat) repeat.addEventListener("click", startLessonQuiz);
    var study = $("[data-study]");
    if (study) study.addEventListener("click", function () {
      current.phase = "study";
      current.step = 0;
      renderStudy();
    });

    setTimeout(function () {
      var h = $("#summary-title");
      if (h) { try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
    }, 30);
  }

  /* ------------------------------------------------------------ resumen de práctica */

  function renderPracticeSummary() {
    var qz = current.quiz;
    var pct = qz.total ? Math.round(qz.correct / qz.total * 100) : 0;
    var stars = pct >= 95 ? 3 : pct >= 85 ? 2 : pct >= 75 ? 1 : 0;
    var canRetry = qz.wrongIds.length > 0 || qz.wrongLetters.length > 0;

    SEN.setTitle("Resultado de la práctica");

    var html = '<div class="wrap">' +
      '<div class="lesson-top"><button type="button" class="back-link" id="summary-exit">← ' + esc(current.backLabel) + "</button>" +
        '<span class="lesson-crumb">' + esc(current.title) + "</span></div>" +
      '<div class="summary-card">' +
        bigStars(stars) +
        '<h2 id="summary-title" tabindex="-1">' + (pct >= 75 ? "¡Buena práctica!" : "Sigue practicando") + "</h2>" +
        '<p class="score"><strong>' + pct + "%</strong> de aciertos · " + qz.correct + " de " + qz.total + " respuestas correctas</p>" +
        '<p style="color:var(--muted);font-size:14px;max-width:52ch;margin:0 auto 20px">' +
          "Las respuestas actualizan tu progreso y la lista de señas que conviene repasar." + "</p>" +
        '<div class="summary-actions">' +
          '<button type="button" class="btn primary" data-again>Otra práctica</button>' +
          (canRetry ? '<button type="button" class="btn soft" data-retry>Repasar las que fallé</button>' : "") +
          '<button type="button" class="btn ghost" data-exit>Volver</button>' +
        "</div>" +
      "</div></div>";

    $("#main").innerHTML = html;
    toTop();

    var again = $("[data-again]");
    if (again) again.addEventListener("click", function () {
      var cfg = current.config;
      if (cfg) startQuiz(cfg);
      else SEN.go("practica");
    });
    var exit = $("[data-exit]");
    if (exit) exit.addEventListener("click", function () { current.onExit(); });
    var exitTop = $("#summary-exit");
    if (exitTop) exitTop.addEventListener("click", function () { current.onExit(); });
    var retry = $("[data-retry]");
    if (retry) retry.addEventListener("click", function () {
      var items = qz.wrongIds.map(function (id) { return SEN.data.byId.get(id); }).filter(Boolean);
      var letters = qz.wrongLetters.slice();
      if (!items.length && !letters.length) return;
      startQuiz({
        items: letters.length ? letters : items,
        alphabet: letters.length > 0,
        count: Math.max(4, Math.min(10, letters.length || items.length)),
        mode: "practice",
        title: current.title,
        backLabel: current.backLabel,
        onExit: current.onExit
      });
    });

    setTimeout(function () {
      var h = $("#summary-title");
      if (h) { try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
    }, 30);
  }

  /* ------------------------------------------------------------ práctica libre */

  function practiceItems(modo) {
    if (modo === "todas") return SEN.data.signs.slice();
    if (modo === "alfabeto") return SEN.ALFABETO.slice();
    if (modo === "dificiles") return SEN.weakSigns(80).map(function (r) { return r.sign; });
    if (modo === "favoritas") return SEN.state.favoritos.map(function (id) { return SEN.data.byId.get(id); }).filter(Boolean);
    var seen = new Set();
    var out = [];
    SEN.lessons.forEach(function (lesson) {
      var st = SEN.lessonStatus(lesson.id);
      if (!st.unlocked && st.stars === 0) return;
      SEN.signsForLesson(lesson).forEach(function (s) {
        if (!seen.has(s.id)) { seen.add(s.id); out.push(s); }
      });
    });
    return out;
  }

  function practiceLabel(modo) {
    return {
      ruta: "Señas de mi ruta",
      todas: "Todo el diccionario",
      dificiles: "Las que me cuestan",
      favoritas: "Mis señas favoritas",
      alfabeto: "Alfabeto dactilológico"
    }[modo] || "Práctica";
  }

  function renderPractice() {
    SEN.setTitle("Práctica libre");
    var items = practiceItems(practice.modo);
    var isAlpha = practice.modo === "alfabeto";
    var available = items.length;
    var weak = SEN.weakSigns(5);

    var modes = [
      { id: "ruta", n: practiceItems("ruta").length },
      { id: "todas", n: SEN.data.signs.length },
      { id: "dificiles", n: practiceItems("dificiles").length },
      { id: "favoritas", n: SEN.state.favoritos.length },
      { id: "alfabeto", n: SEN.ALFABETO.length }
    ];

    var modeChips = modes.map(function (m) {
      return '<button type="button" class="chip" data-modo="' + m.id + '" aria-pressed="' + (practice.modo === m.id) + '">' +
        esc(practiceLabel(m.id)) + " <small>" + m.n + "</small></button>";
    }).join("");

    var counts = [5, 8, 12].map(function (n) {
      return '<button type="button" class="chip" data-count="' + n + '" aria-pressed="' + (practice.n === n) + '">' + n + " preguntas</button>";
    }).join("");

    var summary;
    if (!available) {
      summary = practice.modo === "favoritas"
        ? "Todavía no guardaste señas favoritas. Abre una ficha del diccionario y pulsa «Guardar»."
        : "No hay señas en esta selección. Prueba con otra opción.";
    } else {
      summary = fmt(available) + (isAlpha
        ? (available === 1 ? " letra disponible" : " letras disponibles")
        : (available === 1 ? " seña disponible" : " señas disponibles")) + " · " + practice.n + " preguntas." +
        (available < 4 ? " Se repetirán algunas para completar las opciones." : "");
    }

    var html = '<div class="wrap">' +
      '<div class="page-head"><p class="eyebrow">Práctica</p><h1>Entrena a tu manera</h1>' +
      "<p>Mezcla señas de la ruta, de todo el diccionario o de las que más te cuestan. Cada respuesta ajusta tu progreso.</p></div>" +
      '<div class="practice-grid">' +
        '<section class="panel">' +
          "<h2>Arma tu práctica</h2>" +
          "<p>Elige el grupo de señas y cuántas preguntas quieres responder.</p>" +
          '<div class="field"><span class="field-label">Qué practicar</span><div class="chips" id="mode-chips">' + modeChips + "</div></div>" +
          '<div class="field"><span class="field-label">Cuántas preguntas</span><div class="chips" id="count-chips">' + counts + "</div></div>" +
          '<p class="practice-note" id="practice-summary">' + esc(summary) + "</p>" +
          '<div class="setting-actions" style="margin-top:18px">' +
            '<button type="button" class="btn primary" id="start-practice"' + (available ? "" : " disabled") + ">Comenzar práctica</button>" +
            '<a class="btn ghost" href="#/alfabeto">Ver el alfabeto</a>' +
          "</div>" +
        "</section>" +
        '<aside>' +
          '<section class="panel">' +
            "<h2>Lo que más cuesta</h2>" +
            (weak.length
              ? '<div class="mini-list">' + weak.map(function (r) {
                  return '<a class="mini-row" href="#/diccionario/' + r.sign.id + '">' + SEN.signPhoto(r.sign) +
                    '<span class="grow"><strong>' + esc(SEN.displayGlosa(r.sign.glosa)) + "</strong><span>" +
                    (r.data.ok || 0) + " ✓ · " + (r.data.no || 0) + " ✗</span></span></a>";
                }).join("") + "</div>" +
                '<button type="button" class="btn soft small btn-block" id="practice-weak" style="margin-top:12px">Repasar estas señas</button>'
              : '<p style="color:var(--muted);font-size:13.5px">Cuando respondas preguntas, aquí aparecerán las señas que conviene repasar.</p>') +
          "</section>" +
          '<section class="panel" style="margin-top:16px">' +
            "<h2>Tu racha</h2>" +
            "<p style=\"font-size:13.5px;color:var(--muted)\">" +
              (SEN.stats().racha ? "Llevas " + SEN.stats().racha + (SEN.stats().racha === 1 ? " día" : " días") + " seguidos practicando." : "Aún no empiezas una racha. Una práctica corta hoy la inicia.") +
            "</p>" +
            '<div class="week">' + SEN.week().map(function (d) {
              return '<i class="' + (d.active ? "ok " : "") + (d.today ? "today" : "") + '"><b>' + d.num + "</b>" + d.label + "</i>";
            }).join("") + "</div>" +
          "</section>" +
        "</aside>" +
      "</div></div>";

    $("#main").innerHTML = html;

    $$("#mode-chips [data-modo]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        practice.modo = btn.getAttribute("data-modo");
        renderPractice();
        var again = $('#mode-chips [data-modo="' + practice.modo + '"]');
        if (again) again.focus();
      });
    });

    $$("#count-chips [data-count]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        practice.n = Number(btn.getAttribute("data-count"));
        renderPractice();
        var again = $('#count-chips [data-count="' + practice.n + '"]');
        if (again) again.focus();
      });
    });

    var start = $("#start-practice");
    if (start) start.addEventListener("click", function () {
      var pool = practiceItems(practice.modo);
      if (!pool.length) { SEN.toast("No hay señas para practicar en esta selección."); return; }
      startQuiz({
        items: pool,
        alphabet: practice.modo === "alfabeto",
        count: practice.n,
        mode: "practice",
        title: practiceLabel(practice.modo),
        backLabel: "Volver a práctica",
        onExit: function () { SEN.go("practica"); }
      });
    });

    var weakBtn = $("#practice-weak");
    if (weakBtn) weakBtn.addEventListener("click", function () {
      var pool = SEN.weakSigns(30).map(function (r) { return r.sign; });
      if (!pool.length) return;
      startQuiz({
        items: pool,
        count: 8,
        mode: "practice",
        title: "Repaso de las que cuestan",
        backLabel: "Volver a práctica",
        onExit: function () { SEN.go("practica"); }
      });
    });
  }

  /* ------------------------------------------------------------ API externa */

  SEN.startQuiz = startQuiz;
  SEN.practiceAlphabet = function (count) {
    startQuiz({
      items: SEN.ALFABETO.slice(),
      alphabet: true,
      count: count || 10,
      mode: "practice",
      title: "Práctica del alfabeto",
      backLabel: "Volver al alfabeto",
      onExit: function () { SEN.go("alfabeto"); }
    });
  };
  SEN.practiceSign = function (sign) {
    if (!sign) return;
    var related = SEN.data.signs.filter(function (s) {
      return s.id !== sign.id && s.familia === sign.familia;
    });
    var items = [sign].concat(SEN.shuffle(related).slice(0, 5));
    startQuiz({
      items: items,
      count: items.length,
      mode: "practice",
      title: "Práctica: " + SEN.displayGlosa(sign.glosa),
      backLabel: "Volver a la ficha",
      onExit: function () { SEN.go("diccionario/" + sign.id); }
    });
  };

  /* ------------------------------------------------------------ teclado */

  document.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var tag = (e.target && e.target.tagName ? e.target.tagName : "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;

    if (document.getElementById("question-card") && current && current.phase === "quiz") {
      if (e.key === "Enter" && current.quiz.answered) { e.preventDefault(); advance(); return; }
      var num = parseInt(e.key, 10);
      if (num >= 1 && num <= 4 && !current.quiz.answered) {
        e.preventDefault();
        answer(num - 1);
        return;
      }
    }

    if (document.getElementById("study-stage") && current && current.phase === "study") {
      if (e.key === "ArrowRight") { e.preventDefault(); goStep(current.step + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goStep(current.step - 1); }
    }
  });

  SEN.route("leccion/:id", function (params) { openLesson(params.id); });
  SEN.route("practica", renderPractice);
})();
