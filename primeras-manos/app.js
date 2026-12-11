/* ==========================================================================
   Primeras Manos · app
   Curso breve de ASL en español. Sin dependencias, datos en data.js.
   ========================================================================== */
(function () {
  "use strict";

  const DATA = window.PM_DATA;
  const main = document.getElementById("main");

  if (!DATA || !Array.isArray(DATA.signs)) {
    main.innerHTML = '<div class="page"><div class="empty-state"><h1>Faltan los datos</h1><p>No se encontró <code>data.js</code>. Ejecuta <code>python scripts/build_assets.py</code> para generarlo.</p></div></div>';
    return;
  }

  /* ------------------------------------------------------------------ *
   *  Utilidades
   * ------------------------------------------------------------------ */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  const licenseEs = (l) => {
    if (!l) return "Ver origen";
    if (/^public domain$/i.test(l)) return "Dominio público";
    if (/^cc0$/i.test(l)) return "CC0";
    return l;
  };

  const pad = (n) => String(n).padStart(2, "0");
  const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => dateKey();
  const yesterday = () => dateKey(new Date(Date.now() - 86400000));

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pick(list, n) { return shuffle(list).slice(0, n); }

  let toastTimer = null;
  function toast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* ------------------------------------------------------------------ *
   *  Datos
   * ------------------------------------------------------------------ */

  const SIGNS = DATA.signs;
  const DAYS = DATA.days;
  const ALPHABET = DATA.alphabet;
  const CULTURE = DATA.culture || [];

  const signById = new Map(SIGNS.map((s) => [s.id, s]));
  const dayByN = new Map(DAYS.map((d) => [d.n, d]));
  const letterByName = new Map(ALPHABET.map((a) => [a.letter, a]));

  function daySigns(day) {
    return day.signs.map((id) => signById.get(id)).filter(Boolean);
  }

  function families() {
    return Array.from(new Set(SIGNS.map((s) => s.familia))).sort((a, b) => a.localeCompare(b, "es"));
  }

  function firstFrame(sign) {
    return (sign.frames && sign.frames.find((f) => f.ok !== false)) || (sign.frames && sign.frames[0]) || null;
  }

  function frameAt(sign, i) {
    if (!sign.frames || !sign.frames.length) return null;
    return sign.frames[i] || sign.frames[0];
  }

  function imgTag(sign, index, opts = {}) {
    const f = frameAt(sign, index);
    if (!f) {
      return `<div class="img-placeholder" aria-hidden="true">${esc(sign.gloss)}</div>`;
    }
    const cls = opts.cls ? ` class="${esc(opts.cls)}"` : "";
    const loading = opts.eager ? "eager" : "lazy";
    return `<img src="${esc(f.src)}" alt="${esc(opts.alt || f.alt || sign.es)}"${cls} loading="${loading}" decoding="async">`;
  }

  /* ------------------------------------------------------------------ *
   *  Estado
   * ------------------------------------------------------------------ */

  const KEY = "primerasmanos.v1";

  function defaultState() {
    return {
      v: 1,
      seen: {},
      practice: {},
      days: {},
      streak: { count: 0, last: null },
      settings: { motion: false },
      history: []
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return {
        ...base,
        ...parsed,
        streak: { ...base.streak, ...(parsed.streak || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) },
        seen: parsed.seen || {},
        practice: parsed.practice || {},
        days: parsed.days || {},
        history: Array.isArray(parsed.history) ? parsed.history : []
      };
    } catch (e) {
      return base;
    }
  }

  let state = loadState();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* modo privado */ }
    renderStreak();
  }

  function touchStreak() {
    const t = today();
    if (state.streak.last === t) return;
    state.streak.count = state.streak.last === yesterday() ? (state.streak.count || 0) + 1 : 1;
    state.streak.last = t;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* noop */ }
  }

  function markSeen(id) {
    if (!state.seen[id]) {
      state.seen[id] = new Date().toISOString();
      save();
    }
  }

  function recordPractice(id, ok) {
    const p = state.practice[id] || { right: 0, wrong: 0 };
    if (ok) p.right += 1; else p.wrong += 1;
    p.last = new Date().toISOString();
    state.practice[id] = p;
    save();
  }

  function renderStreak() {
    const el = document.getElementById("streakText");
    if (!el) return;
    const n = state.streak.count || 0;
    el.textContent = n === 1 ? "1 día" : `${n} días`;
  }

  function seenCount() { return Object.keys(state.seen).length; }
  function completedDays() { return DAYS.filter((d) => state.days[d.n] && state.days[d.n].done).length; }

  function nextDay() {
    return DAYS.find((d) => !(state.days[d.n] && state.days[d.n].done)) || null;
  }

  function accuracy() {
    let r = 0, w = 0;
    Object.values(state.practice).forEach((p) => { r += p.right || 0; w += p.wrong || 0; });
    return (r + w) ? Math.round((r / (r + w)) * 100) : null;
  }

  function signOfDay() {
    const start = new Date(new Date().getFullYear(), 0, 0);
    const diff = Math.floor((new Date() - start) / 86400000);
    return SIGNS[diff % SIGNS.length];
  }

  function dayStatus(n) {
    const d = state.days[n];
    if (d && d.done) return { label: `Completado · ${d.score}/${d.total}`, cls: "done" };
    if (nextDay() && nextDay().n === n) return { label: "Siguiente", cls: "empty" };
    return { label: "Por empezar", cls: "empty" };
  }

  /* ------------------------------------------------------------------ *
   *  Navegación
   * ------------------------------------------------------------------ */

  const cleanups = [];
  function addCleanup(fn) { cleanups.push(fn); }
  function runCleanups() {
    while (cleanups.length) {
      const fn = cleanups.pop();
      try { fn(); } catch (e) { /* noop */ }
    }
  }

  const routes = [
    { re: /^\/?$/, nav: "home", render: () => renderHome() },
    { re: /^\/curso\/?$/, nav: "curso", render: () => renderCourse() },
    { re: /^\/dia\/(\d+)\/?$/, nav: "curso", render: (m) => renderDay(Number(m[1])) },
    { re: /^\/leccion\/(\d+)\/?$/, nav: "curso", render: (m) => renderLesson(Number(m[1])) },
    { re: /^\/quiz\/(\d+)\/?$/, nav: "curso", render: (m) => renderDayQuiz(Number(m[1])) },
    { re: /^\/alfabeto\/?$/, nav: "alfabeto", render: () => renderAlphabet() },
    { re: /^\/letra\/([a-z])\/?$/i, nav: "alfabeto", render: (m) => renderLetter(m[1].toUpperCase()) },
    { re: /^\/diccionario\/?$/, nav: "diccionario", render: () => renderDictionary() },
    { re: /^\/sena\/([a-z0-9-]+)\/?$/i, nav: "diccionario", render: (m) => renderSign(m[1]) },
    { re: /^\/repaso\/?$/, nav: "repaso", render: () => renderReview() },
    { re: /^\/repaso\/sesion\/?$/, nav: "repaso", render: () => renderReviewSession() },
    { re: /^\/progreso\/?$/, nav: "progreso", render: () => renderProgress() },
    { re: /^\/cultura\/?$/, nav: "", render: () => renderCulture() },
    { re: /^\/creditos\/?$/, nav: "", render: () => renderCredits() },
    { re: /^\/ajustes\/?$/, nav: "", render: () => renderSettings() }
  ];

  function setNav(nav) {
    $$("[data-nav]").forEach((a) => {
      if (nav && a.dataset.nav === nav) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function setTitle(t) {
    document.title = t ? `${t} · Primeras Manos` : "Primeras Manos · ASL desde cero";
  }

  function notFound() {
    main.innerHTML = `<div class="page narrow fade-in">
      <div class="empty-state">
        <h1>Esta página no existe</h1>
        <p>Puede que el enlace esté mal escrito.</p>
        <p style="margin-top:18px"><a class="btn" href="#/">Volver al inicio</a></p>
      </div>
    </div>`;
    setTitle("Página no encontrada");
  }

  function router() {
    runCleanups();
    const path = location.hash.replace(/^#/, "") || "/";
    let matched = false;
    for (const r of routes) {
      const m = path.match(r.re);
      if (m) {
        matched = true;
        setNav(r.nav);
        try {
          r.render(m);
        } catch (err) {
          console.error(err);
          main.innerHTML = `<div class="page narrow"><div class="empty-state"><h1>Algo salió mal</h1><p>${esc(err.message)}</p></div></div>`;
        }
        break;
      }
    }
    if (!matched) { setNav(""); notFound(); }
    window.scrollTo(0, 0);
    setTimeout(() => main.focus({ preventScroll: true }), 30);
  }

  function footer(extra = "") {
    return `<footer class="section" style="border-top:2px dashed rgba(32,37,31,.22);padding-top:22px;margin-top:44px">
      <div class="btn-row" style="justify-content:space-between;align-items:center">
        <div class="small muted">Primeras Manos · curso abierto de ASL para principiantes.</div>
        <nav class="btn-row" aria-label="Enlaces de la app" style="gap:16px">
          ${extra}
          <a class="section-link" href="#/cultura">Cultura sorda</a>
          <a class="section-link" href="#/creditos">Créditos</a>
          <a class="section-link" href="#/ajustes">Ajustes</a>
        </nav>
      </div>
    </footer>`;
  }

  /* ------------------------------------------------------------------ *
   *  Inicio
   * ------------------------------------------------------------------ */

  function renderHome() {
    setTitle("Inicio");
    const next = nextDay();
    const sotd = signOfDay();
    const seen = seenCount();
    const total = SIGNS.length;
    const daysDone = completedDays();
    const heroSign = signById.get("i-love-you") || sotd;

    const continueBlock = next ? `
      <div class="continue-card fade-in">
        <div class="ring">${next.n}</div>
        <div class="txt">
          <strong>Día ${next.n} · ${esc(next.title)}</strong>
          <span>${esc(next.idea)} · ${next.signs.length} señas nuevas</span>
        </div>
        <a class="btn coral" href="#/leccion/${next.n}">Continuar
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
        </a>
      </div>` : `
      <div class="continue-card fade-in">
        <div class="ring">✓</div>
        <div class="txt">
          <strong>Completaste los 7 días</strong>
          <span>Ahora toca repasar y usar las señas con otras personas.</span>
        </div>
        <a class="btn coral" href="#/repaso">Ir al repaso</a>
      </div>`;

    main.innerHTML = `<div class="page fade-in">
      <section class="hero">
        <div>
          <span class="eyebrow">ASL · nivel inicial · 7 días</span>
          <h1>Aprende con <span class="accent">las manos</span>, desde cero.</h1>
          <p class="hero-lead">Un curso corto de lengua de señas americana para saludar, presentarte, preguntar y conversar. Sin prisa, sin exámenes que asusten: una seña a la vez.</p>
          <div class="btn-row">
            <a class="btn coral" href="${next ? `#/leccion/${next.n}` : "#/repaso"}">
              ${next ? (seen ? "Seguir aprendiendo" : "Empezar el día 1") : "Repasar lo aprendido"}
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
            </a>
            <a class="btn ghost" href="#/curso">Ver el curso</a>
          </div>
          <div class="hero-meta">
            <span><b>${total}</b> señas</span>
            <span><b>7</b> días</span>
            <span><b>26</b> letras</span>
            <span><b>${seen}</b> vistas por ti</span>
          </div>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="polaroid">
            ${imgTag(heroSign, 0, { eager: true, alt: "Seña TE QUIERO en ASL" })}
            <div class="caption"><strong>Te quiero</strong><span>I love you</span></div>
          </div>
          <div class="art-stamp">Empieza<br>hoy</div>
          <div class="art-note">
            <strong>${daysDone}/7</strong>
            <span>días completados. Cada seña cuenta.</span>
          </div>
        </div>
      </section>

      <div class="hero-warning">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><path d="M12 16.5v.01"/></svg>
        <span><b>Esta app enseña ASL</b>, la lengua de señas de Estados Unidos y partes de Canadá. No es lengua de señas chilena ni española: cada comunidad tiene la suya. Para aprender de verdad, busca personas sordas y cursos locales.</span>
      </div>

      ${continueBlock}

      <section class="section">
        <div class="section-head">
          <div>
            <h2>Tu camino en 7 días</h2>
            <p>Una conversación completa, construida paso a paso.</p>
          </div>
          <a class="section-link" href="#/curso">Ver todos los días</a>
        </div>
        <div class="day-grid">
          ${DAYS.map((d) => {
            const st = dayStatus(d.n);
            const isCurrent = next && next.n === d.n;
            return `<a class="day-card ${st.cls === "done" ? "done" : ""} ${isCurrent ? "current" : ""}" href="#/dia/${d.n}">
              <div class="num"><small>Día</small>${d.n}</div>
              <h3>${esc(d.title)}</h3>
              <p>${esc(d.idea)}</p>
              <span class="status ${st.cls}">${st.cls === "done" ? "✓ " : ""}${esc(st.label)}</span>
            </a>`;
          }).join("")}
        </div>
      </section>

      <section class="section split">
        <div>
          <div class="section-head" style="margin-bottom:12px">
            <div><h2 style="font-size:1.6rem">Seña del día</h2></div>
            <a class="section-link" href="#/sena/${sotd.id}">Ver ficha</a>
          </div>
          <div class="card sotd">
            <div class="sotd-media">${imgTag(sotd, 0, { alt: sotd.es })}</div>
            <div class="sotd-body">
              <span class="pill teal">${esc(sotd.familia)}</span>
              <h3>${esc(sotd.es)}</h3>
              <span class="tiny muted" style="letter-spacing:.1em">${esc(sotd.gloss)}</span>
              <p>${esc(sotd.definition)}</p>
              <a class="btn small ghost" href="#/sena/${sotd.id}">Cómo se hace</a>
            </div>
          </div>
        </div>
        <div>
          <div class="section-head" style="margin-bottom:12px">
            <div><h2 style="font-size:1.6rem">El alfabeto</h2></div>
            <a class="section-link" href="#/alfabeto">Practicar</a>
          </div>
          <div class="alpha-teaser">
            <h3>Deletrea tu nombre</h3>
            <p>El alfabeto manual es la base para nombres, lugares y palabras que aún no conoces.</p>
            <div class="alpha-strip" aria-hidden="true">
              ${["A", "B", "C", "D", "E", "F", "G"].map((l) => {
                const a = letterByName.get(l);
                return a ? `<img src="${esc(a.src)}" alt="" loading="lazy">` : "";
              }).join("")}
            </div>
            <a class="btn small" style="background:var(--paper-2);color:var(--ink);box-shadow:3px 3px 0 var(--line)" href="#/alfabeto">Ver las 26 letras</a>
          </div>
        </div>
      </section>

      ${footer()}
    </div>`;
  }

  /* ------------------------------------------------------------------ *
   *  Curso
   * ------------------------------------------------------------------ */

  function renderCourse() {
    setTitle("El curso");
    main.innerHTML = `<div class="page mid fade-in">
      <header class="page-head">
        <span class="eyebrow">Curso completo</span>
        <h1>Siete días, una conversación.</h1>
        <p>Cada día suma seis señas (el último, ocho) y termina con una práctica corta. Puedes repetir cualquier día las veces que quieras: no hay cronómetro ni nota final.</p>
      </header>

      <div class="course-list">
        ${DAYS.map((d) => {
          const st = dayStatus(d.n);
          return `<a class="course-day ${st.cls === "done" ? "done" : ""}" href="#/dia/${d.n}">
            <div class="big-num">${d.n}</div>
            <div>
              <h3>${esc(d.title)}</h3>
              <p>${esc(d.idea)}</p>
              <div class="tags">
                <span class="pill ${st.cls === "done" ? "teal" : st.cls === "empty" && nextDay() && nextDay().n === d.n ? "sun" : ""}">${st.cls === "done" ? "✓ Completado" : esc(st.label)}</span>
                <span class="pill plain">${d.signs.length} señas</span>
                <span class="pill plain">${esc(d.signs.map((id) => (signById.get(id) || {}).gloss).filter(Boolean).slice(0, 3).join(" · "))}${d.signs.length > 3 ? " …" : ""}</span>
              </div>
            </div>
            <span class="go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></span>
          </a>`;
        }).join("")}
      </div>

      <div class="note-card mission" style="margin-top:26px">
        <h3>¿Cómo funciona?</h3>
        <p>Lee la introducción del día, mira cada seña con calma, repite el movimiento y termina con la práctica. Marca tus señas vistas: la app guarda tu avance en este dispositivo, sin cuentas ni conexión.</p>
      </div>

      ${footer()}
    </div>`;
  }

  /* ------------------------------------------------------------------ *
   *  Día
   * ------------------------------------------------------------------ */

  function renderDay(n) {
    const day = dayByN.get(n);
    if (!day) return notFound();
    setTitle(`Día ${n} · ${day.title}`);
    const signs = daySigns(day);
    const st = dayStatus(n);
    const done = st.cls === "done";

    main.innerHTML = `<div class="page mid fade-in">
      <div class="btn-row" style="margin-bottom:10px">
        <a class="section-link" href="#/curso" style="border:0">← Volver al curso</a>
      </div>

      <header class="day-hero">
        <div>
          <span class="eyebrow">Día ${n} de 7 · ${day.signs.length} señas</span>
          <h1>${esc(day.title)}</h1>
          <p class="lead">${esc(day.idea)}</p>
        </div>
        <div class="day-badge"><span><b>${n}</b>día</span></div>
      </header>

      <div class="note-card" style="margin-bottom:18px">
        ${day.intro.map((p) => `<p style="margin-bottom:.7em">${esc(p)}</p>`).join("")}
      </div>

      <div class="info-grid">
        <div class="note-card mission">
          <h3>✦ Misión del día</h3>
          <p>${esc(day.mission)}</p>
        </div>
        <div class="note-card tip">
          <h3>◑ Para tener en cuenta</h3>
          <p>${esc(day.tip)}</p>
        </div>
      </div>

      <div class="section-head" style="margin-top:30px">
        <div><h2 style="font-size:1.7rem">Las señas de hoy</h2><p>Toca una ficha para ver el detalle y los pasos.</p></div>
        <span class="pill ${done ? "teal" : ""}">${esc(st.label)}</span>
      </div>

      <div class="sign-chip-grid">
        ${signs.map((s) => `<a class="sign-chip" href="#/sena/${s.id}">
          ${imgTag(s, 0, { alt: s.es })}
          <b>${esc(s.es)}</b>
          <span>${esc(s.gloss)}</span>
        </a>`).join("")}
      </div>

      <div class="btn-row" style="margin-top:26px">
        <a class="btn coral" href="#/leccion/${n}">${done ? "Repetir la lección" : "Empezar la lección"}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
        </a>
        <a class="btn ghost" href="#/quiz/${n}">Ir directo a la práctica</a>
      </div>

      ${footer()}
    </div>`;
  }

  /* ------------------------------------------------------------------ *
   *  Lección (tarjetas de estudio)
   * ------------------------------------------------------------------ */

  let study = { day: null, i: 0, frame: 0 };

  function renderLesson(n) {
    const day = dayByN.get(n);
    if (!day) return notFound();
    setTitle(`Lección · Día ${n}`);
    if (study.day !== n) study = { day: n, i: 0, frame: 0 };

    const signs = daySigns(day);
    if (!signs.length) {
      main.innerHTML = `<div class="page narrow"><div class="empty-state">Este día no tiene señas.</div></div>`;
      return;
    }
    study.i = Math.min(Math.max(study.i, 0), signs.length - 1);
    drawLesson(day, signs);
  }

  function drawLesson(day, signs) {
    const i = study.i;
    const sign = signs[i];
    const frame = frameAt(sign, study.frame);
    const total = signs.length;
    const pct = Math.round(((i + 1) / total) * 100);
    markSeen(sign.id);

    main.innerHTML = `<div class="page mid fade-in">
      <h1 class="sr-only">Lección del día ${day.n}: ${esc(day.title)}</h1>
      <div class="study-wrap">
        <div class="study-progress">
          <span>Día ${day.n} · ${esc(day.title)}</span>
          <span class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Progreso de la lección"><i style="width:${pct}%"></i></span>
          <span>${i + 1} / ${total}</span>
        </div>

        <article class="study-card" aria-labelledby="studyTitle">
          <div class="study-media">
            <span class="gloss-tag">${esc(sign.gloss)}</span>
            ${frame ? `<img src="${esc(frame.src)}" alt="${esc(frame.alt || sign.es)}" decoding="async">` : `<div class="img-placeholder">${esc(sign.gloss)}</div>`}
            ${sign.frames.length > 1 ? `<div class="frame-tabs" role="group" aria-label="Pasos de la seña">
              ${sign.frames.map((f, fi) => `<button type="button" data-frame="${fi}" aria-pressed="${fi === study.frame}">Paso ${fi + 1}</button>`).join("")}
            </div>` : ""}
          </div>
          <div class="study-body">
            <span class="es">${esc(sign.familia)}</span>
            <h2 id="studyTitle">${esc(sign.es)}</h2>
            <p class="definition">${esc(sign.definition)}</p>
            <ol class="steps">
              ${sign.como.map((step, si) => `<li data-n="${si + 1}">${esc(step)}</li>`).join("")}
            </ol>
            <p class="credit">${frame && frame.author ? `Foto: ${esc(frame.author)} · ${esc(licenseEs(frame.license))}` : ""}</p>
          </div>
        </article>

        <div class="study-controls">
          <button class="btn ghost" type="button" id="prevSign" ${i === 0 ? "disabled" : ""}>← Anterior</button>
          <span class="mid-note">${i + 1} de ${total} · toca «Paso» para cambiar la foto</span>
          ${i === total - 1
            ? `<a class="btn coral" href="#/quiz/${day.n}">Terminar y practicar
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></a>`
            : `<button class="btn coral" type="button" id="nextSign">Siguiente seña
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></button>`}
        </div>

        <div class="btn-row" style="margin-top:14px;justify-content:space-between">
          <a class="section-link" href="#/dia/${day.n}" style="border:0">← Salir de la lección</a>
          <a class="section-link" href="#/quiz/${day.n}">Saltar a la práctica →</a>
        </div>
      </div>
    </div>`;

    $$(".frame-tabs button", main).forEach((b) => {
      b.addEventListener("click", () => {
        study.frame = Number(b.dataset.frame);
        drawLesson(day, signs);
      });
    });

    const prev = $("#prevSign");
    if (prev) prev.addEventListener("click", () => {
      if (study.i > 0) { study.i -= 1; study.frame = 0; drawLesson(day, signs); }
    });

    const next = $("#nextSign");
    if (next) next.addEventListener("click", () => {
      study.i = Math.min(study.i + 1, signs.length - 1);
      study.frame = 0;
      drawLesson(day, signs);
    });
  }

  /* ------------------------------------------------------------------ *
   *  Quiz
   * ------------------------------------------------------------------ */

  function makeOptions(answer, pool) {
    const chosen = [answer];
    const seenNames = new Set([answer.es]);
    const same = shuffle(pool.filter((s) => s.id !== answer.id && s.familia === answer.familia));
    const rest = shuffle(pool.filter((s) => s.id !== answer.id && s.familia !== answer.familia));
    for (const s of [...same, ...rest]) {
      if (chosen.length >= 4) break;
      if (seenNames.has(s.es)) continue;
      chosen.push(s);
      seenNames.add(s.es);
    }
    return shuffle(chosen);
  }

  function buildDayQuestions(day, pool) {
    const signs = daySigns(day);
    return day.contexts.map((c, idx) => {
      const answer = signById.get(c.a) || signs[idx % signs.length];
      const options = makeOptions(answer, pool);
      if (idx % 3 === 0) {
        return { kind: "image", sign: answer, prompt: "¿Qué significa esta seña?", options, answerId: answer.id };
      }
      return { kind: "situation", sign: answer, prompt: c.q, options, answerId: answer.id };
    });
  }

  function buildReviewQuestions() {
    const seen = SIGNS.filter((s) => state.seen[s.id]);
    const pool = seen.length ? seen : SIGNS;
    return shuffle(pool).slice(0, Math.min(8, pool.length)).map((s) => ({
      kind: "image",
      sign: s,
      prompt: "¿Qué significa esta seña?",
      options: makeOptions(s, SIGNS),
      answerId: s.id
    }));
  }

  function renderDayQuiz(n) {
    const day = dayByN.get(n);
    if (!day) return notFound();
    setTitle(`Práctica · Día ${n}`);
    const questions = buildDayQuestions(day, SIGNS);
    startQuiz({
      title: `Práctica del día ${n}`,
      backHref: `#/dia/${n}`,
      questions,
      onFinish: (score, total) => {
        const prev = state.days[n] || {};
        state.days[n] = {
          done: true,
          score: Math.max(score, prev.score || 0),
          total,
          date: today(),
          attempts: (prev.attempts || 0) + 1
        };
        pushHistory({ type: "day", day: n, score, total });
      },
      resultLinks: `<a class="btn coral" href="#/curso">Seguir con el curso</a>
        <button class="btn ghost" type="button" id="againBtn">Repetir práctica</button>
        <a class="btn ghost" href="#/dia/${n}">Volver al día</a>`,
      onAgain: () => renderDayQuiz(n)
    });
  }

  function renderReviewSession() {
    setTitle("Sesión de repaso");
    if (!seenCount()) {
      main.innerHTML = `<div class="page narrow fade-in"><div class="empty-state">
        <h1>Todavía no hay señas para repasar</h1>
        <p>Empieza el día 1 y vuelve cuando hayas visto algunas señas.</p>
        <p style="margin-top:16px"><a class="btn coral" href="#/leccion/1">Empezar el día 1</a></p>
      </div></div>`;
      return;
    }
    const questions = buildReviewQuestions();
    startQuiz({
      title: "Repaso general",
      backHref: "#/repaso",
      questions,
      onFinish: (score, total) => {
        pushHistory({ type: "review", score, total });
      },
      resultLinks: `<a class="btn coral" href="#/progreso">Ver mi progreso</a>
        <button class="btn ghost" type="button" id="againBtn">Otra ronda</button>
        <a class="btn ghost" href="#/repaso">Volver al repaso</a>`,
      onAgain: () => renderReviewSession()
    });
  }

  function pushHistory(entry) {
    state.history.unshift({ ...entry, date: new Date().toISOString() });
    state.history = state.history.slice(0, 30);
    save();
  }

  function startQuiz({ title, backHref, questions, onFinish, resultLinks, onAgain }) {
    let index = 0;
    let score = 0;
    let answered = false;
    let finished = false;

    function shell(inner) {
      main.innerHTML = `<div class="page mid fade-in">
        <div class="quiz-wrap">
          <h1 class="sr-only">${esc(title)}</h1>
          <div class="btn-row" style="margin-bottom:12px;justify-content:space-between">
            <a class="section-link" href="${backHref}" style="border:0">← Volver</a>
            <span class="pill">${esc(title)}</span>
          </div>
          ${inner}
        </div>
      </div>`;
    }

    function draw() {
      const q = questions[index];
      const pct = Math.round((index / questions.length) * 100);
      shell(`
        <div class="quiz-top">
          <span>Pregunta ${index + 1} de ${questions.length}</span>
          <span class="score">Aciertos: ${score}</span>
        </div>
        <div class="bar" style="margin-bottom:18px" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Progreso de la práctica"><i style="width:${pct}%"></i></div>

        <div class="quiz-card">
          <div class="quiz-kicker">${q.kind === "image" ? "Reconoce la seña" : "Elige la seña"}</div>
          <div class="quiz-prompt">${esc(q.prompt)}</div>
          ${q.kind === "image" ? `<div class="quiz-image">${imgTag(q.sign, 0, { alt: "Seña para reconocer", eager: true })}</div>` : ""}
          <div class="options" role="group" aria-label="Opciones">
            ${q.options.map((opt, oi) => `<button class="option" type="button" data-id="${esc(opt.id)}">
              <span class="key">${String.fromCharCode(65 + oi)}</span>
              <span>${esc(opt.es)}</span>
            </button>`).join("")}
          </div>
          <div class="quiz-feedback" id="feedback" aria-live="polite"></div>
        </div>
      `);

      answered = false;
      $$(".option", main).forEach((b) => b.addEventListener("click", () => choose(b.dataset.id)));
    }

    function choose(id) {
      if (answered) return;
      answered = true;
      const q = questions[index];
      const ok = id === q.answerId;
      if (ok) score += 1;
      recordPractice(q.sign.id, ok);
      markSeen(q.sign.id);

      $$(".option", main).forEach((b) => {
        b.disabled = true;
        if (b.dataset.id === q.answerId) b.classList.add("correct");
        else if (b.dataset.id === id) b.classList.add("wrong");
        else b.classList.add("dim");
      });

      const fb = $("#feedback", main);
      const isLast = index === questions.length - 1;
      fb.className = "quiz-feedback show";
      fb.innerHTML = `
        <h3>${ok ? "✓ ¡Bien!" : "✗ Casi"}</h3>
        <p>${ok ? "Esa es la seña correcta." : `La respuesta correcta era <b>${esc(q.sign.es)}</b>.`}</p>
        <div class="mini">
          ${imgTag(q.sign, 0, { alt: q.sign.es })}
          <div><b>${esc(q.sign.es)}</b><span>${esc(q.sign.gloss)} · ${esc(q.sign.familia)}</span></div>
        </div>
        <button class="btn small" type="button" id="nextQ">${isLast ? "Ver resultado" : "Siguiente pregunta"}</button>
      `;
      $("#nextQ", main).addEventListener("click", () => {
        if (isLast) finish();
        else { index += 1; draw(); }
      });
    }

    function finish() {
      if (finished) return;
      finished = true;
      onFinish(score, questions.length);
      save();
      const pct = Math.round((score / questions.length) * 100);
      let heading, msg, seal;
      if (pct === 100) { heading = "¡Perfecto!"; msg = "Las seis señas están en su sitio. Ahora úsalas con alguien."; seal = "100%"; }
      else if (pct >= 70) { heading = "Muy bien"; msg = "Ya reconoces la mayoría. Una pasada más y quedan fijadas."; seal = `${pct}%`; }
      else if (pct >= 40) { heading = "Buen comienzo"; msg = "Hay señas que todavía bailan. Repite la lección y vuelve a probar."; seal = `${pct}%`; }
      else { heading = "Sin prisa"; msg = "Lo importante es haber empezado. Mira otra vez las tarjetas y repite la práctica."; seal = `${pct}%`; }

      shell(`
        <div class="mission-done">
          <div class="seal">${seal}</div>
          <h2>${heading}</h2>
          <p>${msg}</p>
          <div class="result-grid">
            <div class="result-stat"><b>${score}</b><span>Aciertos</span></div>
            <div class="result-stat"><b>${questions.length - score}</b><span>Por repasar</span></div>
            <div class="result-stat"><b>${completedDays()}/7</b><span>Días hechos</span></div>
          </div>
          <div class="btn-row" style="justify-content:center;margin-top:18px">
            ${resultLinks}
          </div>
        </div>
      `);

      const again = $("#againBtn", main);
      if (again && onAgain) again.addEventListener("click", onAgain);
    }

    draw();
  }

  /* ------------------------------------------------------------------ *
   *  Alfabeto
   * ------------------------------------------------------------------ */

  function renderAlphabet() {
    setTitle("Alfabeto manual");
    main.innerHTML = `<div class="page fade-in">
      <header class="page-head">
        <span class="eyebrow">Alfabeto manual · 26 letras</span>
        <h1>Deletrea lo que aún no tiene seña.</h1>
        <p>El alfabeto manual se usa para nombres propios, lugares y palabras nuevas. Haz cada letra con calma: la claridad importa más que la velocidad.</p>
      </header>

      <div class="alpha-grid">
        ${ALPHABET.map((a) => `<a class="alpha-tile" href="#/letra/${a.letter}">
          <img src="${esc(a.src)}" alt="Letra ${a.letter} en el alfabeto manual ASL" loading="lazy" decoding="async">
          <b>${a.letter}</b>
        </a>`).join("")}
      </div>

      <section class="spell-box" id="deletrear">
        <div class="section-head" style="margin-bottom:10px">
          <div>
            <h2 style="font-size:1.5rem">Tu nombre, letra por letra</h2>
            <p>Escribe una palabra y mira cómo se deletrea en ASL. Las tildes y la ñ se convierten a su letra base.</p>
          </div>
        </div>
        <form class="spell-form" id="spellForm" autocomplete="off">
          <label class="sr-only" for="spellInput">Palabra o nombre para deletrear</label>
          <input id="spellInput" type="text" maxlength="28" placeholder="Por ejemplo: Ana, Chile, café…" value="">
          <button class="btn coral" type="submit">Deletrear</button>
          <button class="btn ghost" type="button" id="spellClear">Limpiar</button>
        </form>
        <div class="spell-out" id="spellOut" aria-live="polite"></div>
      </section>

      <div class="note-card" style="margin-top:22px">
        <h3>Un consejo</h3>
        <p>No deletrees todo. Si la palabra tiene una seña conocida, úsala. El alfabeto es un puente, no el destino. Y si te piden repetir, hazlo sin vergüenza: también pasa entre hablantes nativos.</p>
      </div>

      ${footer()}
    </div>`;

    const form = $("#spellForm");
    const input = $("#spellInput");
    const out = $("#spellOut");

    function spell(word) {
      const clean = word.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
      out.innerHTML = "";
      let count = 0;
      for (const ch of clean) {
        if (ch === " ") {
          const gap = document.createElement("span");
          gap.className = "spell-space";
          out.appendChild(gap);
          continue;
        }
        if (!/[A-Z]/.test(ch)) continue;
        const letter = letterByName.get(ch === "Ñ" ? "N" : ch);
        if (!letter) continue;
        const box = document.createElement("div");
        box.className = "spell-letter";
        box.style.animationDelay = `${count * 45}ms`;
        const img = document.createElement("img");
        img.src = letter.src;
        img.alt = `Letra ${letter.letter}`;
        img.loading = "lazy";
        const b = document.createElement("b");
        b.textContent = letter.letter;
        box.append(img, b);
        out.appendChild(box);
        count += 1;
      }
      if (!count) {
        out.innerHTML = '<p class="muted small">Escribe al menos una letra para ver el deletreo.</p>';
      }
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      spell(input.value);
    });
    $("#spellClear").addEventListener("click", () => {
      input.value = "";
      out.innerHTML = "";
      input.focus();
    });
  }

  function renderLetter(letter) {
    const a = letterByName.get(letter);
    if (!a) return notFound();
    setTitle(`Letra ${letter}`);
    const idx = ALPHABET.findIndex((x) => x.letter === letter);
    const prev = ALPHABET[(idx - 1 + ALPHABET.length) % ALPHABET.length];
    const next = ALPHABET[(idx + 1) % ALPHABET.length];

    main.innerHTML = `<div class="page narrow fade-in">
      <div class="btn-row" style="margin-bottom:14px">
        <a class="section-link" href="#/alfabeto" style="border:0">← Todo el alfabeto</a>
      </div>

      <div class="letter-layout">
        <div class="letter-card">
          <span class="big-letter">${letter}</span>
          <img src="${esc(a.src)}" alt="Letra ${letter} en el alfabeto manual ASL">
        </div>
        <div class="letter-copy">
          <span class="eyebrow">Alfabeto manual ASL</span>
          <h1>Letra ${letter}</h1>
          <p class="hand-name">${esc(a.desc)}</p>
          <p class="lead">Practica frente al espejo y comprueba que la palma mire hacia donde debe. Cuando la letra salga limpia, prueba a deletrear tu nombre completo.</p>
          <div class="credit-box">
            <b>Fuente de la imagen:</b> ${esc(a.author || "wpclipart.com")} · ${esc(licenseEs(a.license) || "Dominio público")}.
            ${a.source ? `<br><a href="${esc(a.source)}" target="_blank" rel="noopener">Ver la ficha original en Wikimedia Commons</a>` : ""}
          </div>
          <div class="btn-row" style="margin-top:20px">
            <a class="btn ghost small" href="#/letra/${prev.letter}">← ${prev.letter}</a>
            <a class="btn ghost small" href="#/letra/${next.letter}">${next.letter} →</a>
            <a class="btn coral small" href="#/alfabeto">Deletrear una palabra</a>
          </div>
        </div>
      </div>

      <div class="spell-box">
        <h2 style="font-size:1.4rem;margin-bottom:6px">Otras letras</h2>
        <div class="alpha-strip" style="margin-top:12px">
          ${Array.from({ length: 12 }, (_, k) => ALPHABET[(idx + 1 + k) % ALPHABET.length]).filter((x) => x.letter !== letter).map((x) => `<a href="#/letra/${x.letter}" aria-label="Letra ${x.letter}"><img src="${esc(x.src)}" alt="Letra ${x.letter}" loading="lazy" style="width:52px;height:64px;object-fit:contain;background:#fff;border:2px solid var(--line);border-radius:8px;padding:3px"></a>`).join("")}
        </div>
      </div>
    </div>`;
  }

  /* ------------------------------------------------------------------ *
   *  Diccionario
   * ------------------------------------------------------------------ */

  let dictQuery = "";
  let dictFilter = "Todas";

  function renderDictionary() {
    setTitle("Diccionario");
    main.innerHTML = `<div class="page fade-in">
      <header class="page-head">
        <span class="eyebrow">Diccionario · ${SIGNS.length} señas</span>
        <h1>Busca una seña.</h1>
        <p>Las 44 señas del curso, ordenadas y con búsqueda. Toca una tarjeta para ver los pasos, la definición y los créditos de la foto.</p>
      </header>

      <div class="search-row">
        <label class="search-field" for="dictSearch">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>
          <input id="dictSearch" type="search" placeholder="Buscar en español o en inglés: hola, gracias, hello…" value="${esc(dictQuery)}" autocomplete="off">
        </label>
        <span class="pill" id="dictCount"></span>
      </div>

      <div class="filter-chips" id="dictFilters" role="group" aria-label="Filtrar por tipo de seña">
        <button class="chip" type="button" data-fam="Todas">Todas</button>
        ${families().map((f) => `<button class="chip" type="button" data-fam="${esc(f)}">${esc(f)}</button>`).join("")}
      </div>

      <div class="dict-grid" id="dictGrid"></div>
      ${footer()}
    </div>`;

    function matches(s) {
      if (dictFilter !== "Todas" && s.familia !== dictFilter) return false;
      const q = dictQuery.trim().toLowerCase();
      if (!q) return true;
      return s.es.toLowerCase().includes(q) || s.gloss.toLowerCase().includes(q) || s.definition.toLowerCase().includes(q);
    }

    function drawGrid() {
      const grid = $("#dictGrid");
      const list = SIGNS.filter(matches);
      $("#dictCount").textContent = `${list.length} seña${list.length === 1 ? "" : "s"}`;
      if (!list.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
          <b>No encontramos esa seña.</b>
          <p style="margin:6px 0 0">Prueba con otra palabra o quita el filtro.</p>
        </div>`;
        return;
      }
      grid.innerHTML = list.map((s) => `<a class="dict-card" href="#/sena/${s.id}">
        <div class="thumb">${imgTag(s, 0, { alt: s.es })}${state.seen[s.id] ? '<span class="seen-dot" title="Ya vista"></span>' : ""}</div>
        <b>${esc(s.es)}</b>
        <span>${esc(s.gloss)}</span>
      </a>`).join("");
    }

    $$("#dictFilters .chip").forEach((chip) => {
      chip.setAttribute("aria-pressed", chip.dataset.fam === dictFilter ? "true" : "false");
      chip.addEventListener("click", () => {
        dictFilter = chip.dataset.fam;
        $$("#dictFilters .chip").forEach((c) => c.setAttribute("aria-pressed", c === chip ? "true" : "false"));
        drawGrid();
      });
    });

    $("#dictSearch").addEventListener("input", (e) => {
      dictQuery = e.target.value;
      drawGrid();
    });

    drawGrid();
  }

  /* ------------------------------------------------------------------ *
   *  Detalle de seña
   * ------------------------------------------------------------------ */

  function renderSign(id) {
    const sign = signById.get(id);
    if (!sign) return notFound();
    setTitle(`${sign.es} · ${sign.gloss}`);
    const idx = SIGNS.indexOf(sign);
    const prev = SIGNS[(idx - 1 + SIGNS.length) % SIGNS.length];
    const next = SIGNS[(idx + 1) % SIGNS.length];
    const frames = sign.frames || [];
    const day = DAYS.find((d) => d.signs.includes(sign.id));

    main.innerHTML = `<div class="page mid fade-in">
      <div class="btn-row" style="margin-bottom:14px;justify-content:space-between">
        <a class="section-link" href="#/diccionario" style="border:0">← Diccionario</a>
        ${day ? `<a class="section-link" href="#/dia/${day.n}" style="border:0">Día ${day.n}: ${esc(day.title)} →</a>` : ""}
      </div>

      <div class="sign-layout">
        <div class="sign-visual">
          <div class="stage" id="signStage">${imgTag(sign, 0, { alt: sign.es, eager: true })}</div>
          ${frames.length > 1 ? `<div class="tabs" role="group" aria-label="Pasos de la seña">
            ${frames.map((f, i) => `<button class="btn ghost small" type="button" data-frame="${i}" aria-pressed="${i === 0}">Paso ${i + 1}</button>`).join("")}
          </div>` : ""}
        </div>

        <div class="sign-copy">
          <span class="eyebrow">${esc(sign.familia)}</span>
          <h1>${esc(sign.es)}</h1>
          <div class="es-name">${esc(sign.gloss)}</div>

          <div class="btn-row" style="margin-bottom:16px">
            <span class="pill ${state.seen[sign.id] ? "teal" : "plain"}">${state.seen[sign.id] ? "✓ Ya la viste" : "Aún no la has visto"}</span>
            ${practiceText(sign)}
          </div>

          <p class="definition">${esc(sign.definition)}</p>

          <div class="detail-block">
            <h3>Cómo se hace</h3>
            <ol class="steps">
              ${sign.como.map((step, i) => `<li data-n="${i + 1}">${esc(step)}</li>`).join("")}
            </ol>
          </div>

          <div class="detail-block">
            <h3>Créditos de las fotos</h3>
            <div class="credit-box">
              <ul>
                ${frames.map((f) => `<li><b>${esc(f.file || "Fotografía")}</b> · ${esc(f.author || "Wikimedia Commons")} · ${esc(licenseEs(f.license))}${f.source ? ` · <a href="${esc(f.source)}" target="_blank" rel="noopener">ver en Commons</a>` : ""}</li>`).join("")}
              </ul>
              <p style="margin:8px 0 0">Las fotografías se muestran con su licencia original. Si reutilizas una, conserva la atribución y la licencia indicadas.</p>
            </div>
          </div>

          <div class="btn-row" style="margin-top:22px">
            <button class="btn coral" type="button" id="markPracticed">${state.seen[sign.id] ? "Practicar de nuevo" : "Marcar como vista"}</button>
            <a class="btn ghost small" href="#/sena/${prev.id}">← ${esc(prev.es)}</a>
            <a class="btn ghost small" href="#/sena/${next.id}">${esc(next.es)} →</a>
          </div>
        </div>
      </div>
    </div>`;

    $$(".sign-visual [data-frame]", main).forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.dataset.frame);
        $("#signStage").innerHTML = imgTag(sign, i, { alt: `${sign.es}, paso ${i + 1}`, eager: true });
        $$(".sign-visual [data-frame]", main).forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      });
    });

    $("#markPracticed").addEventListener("click", () => {
      markSeen(sign.id);
      toast(`«${sign.es}» guardada en tu progreso`);
      $("#markPracticed").textContent = "Practicar de nuevo";
    });
  }

  function practiceText(sign) {
    const p = state.practice[sign.id];
    if (!p || (!p.right && !p.wrong)) return "";
    const pct = Math.round((p.right / (p.right + p.wrong)) * 100);
    return `<span class="pill sun">${pct}% en práctica</span>`;
  }

  /* ------------------------------------------------------------------ *
   *  Repaso
   * ------------------------------------------------------------------ */

  function renderReview() {
    setTitle("Repaso");
    const seen = SIGNS.filter((s) => state.seen[s.id]);
    const acc = accuracy();
    const suggested = pick(seen.length ? seen : SIGNS, Math.min(8, seen.length || 6));

    main.innerHTML = `<div class="page mid fade-in">
      <header class="page-head">
        <span class="eyebrow">Repaso espaciado</span>
        <h1>Volver sobre lo aprendido.</h1>
        <p>El repaso mezcla señas de distintos días para que no las asocies solo con su lección. Si te equivocas, la app te muestra la respuesta y vuelve a contar.</p>
      </header>

      <div class="stats-grid">
        <div class="stat-card"><b>${seen.length}</b><span>Señas vistas</span></div>
        <div class="stat-card"><b>${acc === null ? "—" : acc + "%"}</b><span>Aciertos</span></div>
        <div class="stat-card"><b>${state.history.filter((h) => h.type === "review").length}</b><span>Rondas hechas</span></div>
        <div class="stat-card"><b>${state.streak.count || 0}</b><span>Días seguidos</span></div>
      </div>

      ${seen.length ? `
        <div class="card" style="padding:24px">
          <h2 style="font-size:1.7rem;margin-bottom:6px">Ronda de ${Math.min(8, seen.length)} señas</h2>
          <p class="muted" style="font-size:.9rem">Se eligen al azar entre las que ya viste. Puedes repetir tantas veces como quieras.</p>
          <div class="sign-chip-grid" style="margin:18px 0 22px">
            ${suggested.map((s) => `<a class="sign-chip" href="#/sena/${s.id}">
              ${imgTag(s, 0, { alt: s.es })}
              <b>${esc(s.es)}</b>
              <span>${esc(s.gloss)}</span>
            </a>`).join("")}
          </div>
          <div class="btn-row">
            <a class="btn coral" href="#/repaso/sesion">Empezar la ronda</a>
            <a class="btn ghost" href="#/progreso">Ver progreso</a>
          </div>
        </div>
      ` : `
        <div class="empty-state">
          <h2 style="margin-bottom:6px">Todavía no hay nada que repasar</h2>
          <p>Cuando veas tus primeras señas en el curso, aparecerán aquí para practicarlas.</p>
          <p style="margin-top:16px"><a class="btn coral" href="#/leccion/1">Empezar el día 1</a></p>
        </div>
      `}

      ${footer()}
    </div>`;
  }

  /* ------------------------------------------------------------------ *
   *  Progreso
   * ------------------------------------------------------------------ */

  function renderProgress() {
    setTitle("Tu progreso");
    const seen = seenCount();
    const daysDone = completedDays();
    const acc = accuracy();
    const pct = Math.round((seen / SIGNS.length) * 100);

    const practiced = SIGNS
      .filter((s) => state.practice[s.id])
      .map((s) => {
        const p = state.practice[s.id];
        const total = (p.right || 0) + (p.wrong || 0);
        return { s, pct: total ? Math.round((p.right / total) * 100) : 0, total };
      })
      .sort((a, b) => a.pct - b.pct)
      .slice(0, 12);

    const recent = state.history.slice(0, 5);

    main.innerHTML = `<div class="page mid fade-in">
      <header class="page-head">
        <span class="eyebrow">Tu avance</span>
        <h1>Esto es lo que llevas.</h1>
        <p>Todo se guarda solo en este dispositivo. No hay cuentas, no hay servidores y no se envía nada a ninguna parte.</p>
      </header>

      <div class="stats-grid">
        <div class="stat-card"><b>${daysDone}/7</b><span>Días completados</span></div>
        <div class="stat-card"><b>${seen}<small style="font-size:1rem;color:var(--muted)">/${SIGNS.length}</small></b><span>Señas vistas</span></div>
        <div class="stat-card"><b>${acc === null ? "—" : acc + "%"}</b><span>Precisión</span></div>
        <div class="stat-card"><b>${state.streak.count || 0}</b><span>Racha de días</span></div>
      </div>

      <div class="card" style="padding:20px 22px;margin-bottom:22px">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:10px">
          <h2 style="font-size:1.35rem">Progreso del vocabulario</h2>
          <span class="pill teal">${pct}%</span>
        </div>
        <div class="bar" style="height:14px" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Señas vistas"><i style="width:${pct}%"></i></div>
        <p class="small muted" style="margin:10px 0 0">${seen} de ${SIGNS.length} señas abiertas al menos una vez.</p>
      </div>

      <div class="section-head" style="margin-top:0">
        <div><h2 style="font-size:1.5rem">Día por día</h2></div>
        <a class="section-link" href="#/curso">Ir al curso</a>
      </div>
      <div class="day-progress">
        ${DAYS.map((d) => {
          const st = state.days[d.n];
          return `<a class="day-progress-row ${st && st.done ? "done" : ""}" href="#/dia/${d.n}">
            <span class="n">${d.n}</span>
            <span><b>${esc(d.title)}</b><span>${st && st.done ? `${st.score}/${st.total} en la práctica · ${st.attempts || 1} intento${(st.attempts || 1) === 1 ? "" : "s"}` : "Todavía sin completar"}</span></span>
            <span class="status-badge ${st && st.done ? "done" : ""}">${st && st.done ? "Hecho" : "Pendiente"}</span>
          </a>`;
        }).join("")}
      </div>

      ${practiced.length ? `
        <div class="section-head" style="margin-top:32px">
          <div><h2 style="font-size:1.5rem">Señas que necesitan cariño</h2><p>Las que tienen menor porcentaje de acierto en las prácticas.</p></div>
        </div>
        <div class="mastery-list">
          ${practiced.map(({ s, pct, total }) => `<a class="mastery-row" href="#/sena/${s.id}" style="text-decoration:none">
            <span class="name">${esc(s.es)}</span>
            <span class="bar"><i style="width:${pct}%;background:${pct >= 70 ? "var(--teal)" : "var(--coral)"}"></i></span>
            <span class="pct">${pct}%</span>
          </a>`).join("")}
        </div>
      ` : ""}

      ${recent.length ? `
        <div class="section-head" style="margin-top:32px">
          <div><h2 style="font-size:1.5rem">Últimas prácticas</h2></div>
        </div>
        <div class="day-progress">
          ${recent.map((h) => {
            const fecha = new Date(h.date);
            return `<div class="day-progress-row">
              <span class="n" style="font-size:1rem">${h.type === "day" ? "D" + h.day : "R"}</span>
              <span><b>${h.type === "day" ? "Práctica del día " + h.day : "Ronda de repaso"}</b><span>${fecha.toLocaleDateString("es", { day: "numeric", month: "long" })}</span></span>
              <span class="status-badge">${h.score}/${h.total}</span>
            </div>`;
          }).join("")}
        </div>
      ` : ""}

      <div class="btn-row" style="margin-top:30px">
        <a class="btn coral" href="#/repaso">Practicar ahora</a>
        <a class="btn ghost" href="#/ajustes">Ajustes y datos</a>
      </div>

      ${footer()}
    </div>`;
  }

  /* ------------------------------------------------------------------ *
   *  Cultura
   * ------------------------------------------------------------------ */

  function renderCulture() {
    setTitle("Cultura sorda");
    main.innerHTML = `<div class="page narrow fade-in">
      <div class="btn-row" style="margin-bottom:12px">
        <a class="section-link" href="#/" style="border:0">← Inicio</a>
      </div>
      <header class="page-head">
        <span class="eyebrow">Antes y después de las manos</span>
        <h1>Aprender una lengua también es aprender una cultura.</h1>
        <p>Estas notas no son reglas rígidas ni hablan por toda la comunidad sorda. Son puntos de partida para llegar con respeto y curiosidad.</p>
      </header>
      <div class="culture-grid">
        ${CULTURE.map((c) => `<article class="culture-card">
          <h3>${esc(c.title)}</h3>
          <p>${esc(c.text)}</p>
        </article>`).join("")}
      </div>

      <div class="note-card mission" style="margin-top:22px">
        <h3>Una nota sobre esta app</h3>
        <p>Primeras Manos enseña vocabulario inicial de ASL con fotos de Wikimedia Commons. No reemplaza a un curso, a una persona sorda ni a la comunidad local. Si te interesa seguir, busca asociaciones de personas sordas en tu ciudad y pregunta por sus talleres.</p>
      </div>

      <div class="btn-row" style="margin-top:24px">
        <a class="btn coral" href="#/creditos">Ver créditos y licencias</a>
        <a class="btn ghost" href="#/curso">Volver al curso</a>
      </div>
    </div>`;
  }

  /* ------------------------------------------------------------------ *
   *  Créditos
   * ------------------------------------------------------------------ */

  function renderCredits() {
    setTitle("Créditos y licencias");
    const files = new Map();
    SIGNS.forEach((s) => (s.frames || []).forEach((f) => {
      if (f.file) files.set(f.file, f);
    }));
    const licenses = {};
    files.forEach((f) => { const l = licenseEs(f.license) || "Sin indicar"; licenses[l] = (licenses[l] || 0) + 1; });
    const authors = Array.from(new Set(Array.from(files.values()).map((f) => f.author || "Wikimedia Commons"))).sort();

    main.innerHTML = `<div class="page narrow fade-in">
      <div class="btn-row" style="margin-bottom:12px">
        <a class="section-link" href="#/" style="border:0">← Inicio</a>
      </div>
      <header class="page-head">
        <span class="eyebrow">Transparencia</span>
        <h1>Créditos y licencias.</h1>
        <p>Las fotografías de esta app no vienen del diccionario UMCE ni de ningún libro con derechos reservados. Se usan imágenes de Wikimedia Commons con licencias libres, y cada ficha mantiene la atribución de su autor.</p>
      </header>

      <section class="credits-block">
        <h2>Fotografías de señas</h2>
        <p>${files.size} fotografías de señas de ASL, en su mayoría del usuario <b>Rodasmith</b> y de otras personas colaboradoras de Wikimedia Commons.</p>
        <p>Licencias: ${Object.entries(licenses).map(([l, n]) => `<span class="pill teal" style="margin:2px">${esc(l)}: ${n}</span>`).join(" ")}</p>
        <p class="small muted">Autores: ${authors.map(esc).join(" · ")}.</p>
        <p class="small">Origen: <a href="https://commons.wikimedia.org/wiki/Category:American_Sign_Language" target="_blank" rel="noopener">Category:American Sign Language</a> y <a href="https://commons.wikimedia.org/wiki/Category:American_manual_alphabet" target="_blank" rel="noopener">Category:American manual alphabet</a> de Wikimedia Commons.</p>
        <p class="small muted">Para esta app, las imágenes se redimensionaron y convirtieron a WebP. No se recortó su contenido salvo los archivos que ya venían recortados en Commons.</p>
      </section>

      <section class="credits-block">
        <h2>Alfabeto manual</h2>
        <p>Las 26 letras provienen de <b>wpclipart.com</b>, liberadas como <b>dominio público</b>, y se distribuyen a través de Wikimedia Commons. Se incluyen aquí como material de práctica educativo.</p>
      </section>

      <section class="credits-block">
        <h2>Textos y código</h2>
        <p>Los textos del curso, las definiciones y las misiones se escribieron para este proyecto y se comparten bajo <b>CC BY-SA 4.0</b>. El código de la app es HTML, CSS y JavaScript sin dependencias; puedes estudiarlo, adaptarlo y compartirlo.</p>
        <p>Los nombres de las señas en inglés (HELLO, THANK-YOU…) siguen la notación de glosa habitual. Las fotos muestran posturas del diccionario de ASL de Wikimedia Commons; pueden existir variantes regionales.</p>
      </section>

      <section class="credits-block">
        <h2>Atribución completa</h2>
        <p>Puedes desplegar la lista completa de archivos, autores y licencias.</p>
        <details class="card" style="padding:16px 18px">
          <summary style="cursor:pointer;font-weight:700">Ver las ${files.size} fotografías</summary>
          <div style="overflow-x:auto;margin-top:14px">
            <table class="license-table">
              <thead><tr><th>Archivo</th><th>Autor</th><th>Licencia</th><th>Origen</th></tr></thead>
              <tbody>
                ${Array.from(files.values()).map((f) => `<tr>
                  <td>${esc(f.file)}</td>
                  <td>${esc(f.author || "Wikimedia Commons")}</td>
                  <td>${esc(licenseEs(f.license))}</td>
                  <td>${f.source ? `<a href="${esc(f.source)}" target="_blank" rel="noopener">Commons</a>` : "—"}</td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </details>
      </section>

      <section class="credits-block">
        <h2>Aviso importante</h2>
        <div class="note-card">
          <p><b>ASL no es universal.</b> Esta app enseña lengua de señas americana, no lengua de señas chilena (LSCh) ni española (LSE). Si tu objetivo es comunicarte con la comunidad sorda de tu país, busca materiales y cursos de esa lengua local. Aprender una lengua de señas sin su comunidad es quedarse a medias.</p>
        </div>
      </section>

      ${footer()}
    </div>`;
  }

  /* ------------------------------------------------------------------ *
   *  Ajustes
   * ------------------------------------------------------------------ */

  function renderSettings() {
    setTitle("Ajustes");
    main.innerHTML = `<div class="page narrow fade-in">
      <div class="btn-row" style="margin-bottom:12px">
        <a class="section-link" href="#/" style="border:0">← Inicio</a>
      </div>
      <header class="page-head">
        <span class="eyebrow">Ajustes</span>
        <h1>Tu copia de la app.</h1>
        <p>Primeras Manos funciona sin conexión y guarda el progreso en este navegador. Si borras los datos del sitio, también se borra tu avance.</p>
      </header>

      <div class="card" style="padding:10px 22px;margin-bottom:22px">
        <div class="settings-row">
          <div>
            <b>Reducir animaciones</b>
            <span>Desactiva las transiciones y el movimiento de los elementos.</span>
          </div>
          <button class="switch" type="button" id="motionToggle" role="switch" aria-checked="${state.settings.motion ? "true" : "false"}" aria-label="Reducir animaciones"></button>
        </div>
        <div class="settings-row">
          <div>
            <b>Progreso guardado</b>
            <span>${seenCount()} señas vistas · ${completedDays()} de 7 días · ${state.history.length} prácticas registradas.</span>
          </div>
          <button class="btn small ghost" type="button" id="resetBtn">Borrar</button>
        </div>
        <div class="settings-row">
          <div>
            <b>Instalar en el teléfono</b>
            <span>En Safari o Chrome, usa «Añadir a pantalla de inicio» para abrirla como app.</span>
          </div>
          <span class="pill sun">PWA</span>
        </div>
      </div>

      <div class="card" style="padding:20px 22px;margin-bottom:22px">
        <h2 style="font-size:1.3rem;margin-bottom:8px">Sobre ASL</h2>
        <p class="small" style="color:var(--ink-soft);margin:0">Este curso usa la lengua de señas americana. No es LSCh ni LSE. Las señas pueden variar por región, edad y comunidad. Si conoces a una persona sorda, ella es la mejor fuente: observa, pregunta y agradece.</p>
      </div>

      <div class="btn-row">
        <a class="btn ghost" href="#/creditos">Créditos y licencias</a>
        <a class="btn ghost" href="#/cultura">Cultura sorda</a>
        <a class="btn ghost" href="#/progreso">Ver progreso</a>
      </div>

      ${footer()}
    </div>`;

    const motion = $("#motionToggle");
    motion.addEventListener("click", () => {
      state.settings.motion = !state.settings.motion;
      motion.setAttribute("aria-checked", state.settings.motion ? "true" : "false");
      document.documentElement.classList.toggle("reduce-motion", state.settings.motion);
      save();
      toast(state.settings.motion ? "Animaciones reducidas" : "Animaciones activadas");
    });

    $("#resetBtn").addEventListener("click", () => {
      const ok = window.confirm("¿Borrar todo tu progreso? Esta acción no se puede deshacer.");
      if (!ok) return;
      state = defaultState();
      save();
      document.documentElement.classList.remove("reduce-motion");
      toast("Progreso borrado");
      if (location.hash === "#/" || location.hash === "") router();
      else location.hash = "#/";
    });
  }

  /* ------------------------------------------------------------------ *
   *  Arranque
   * ------------------------------------------------------------------ */

  touchStreak();
  renderStreak();
  document.documentElement.classList.toggle("reduce-motion", !!state.settings.motion);
  window.addEventListener("hashchange", router);

  if (!location.hash) location.replace("#/");
  router();

  if (!document.querySelector('meta[name="pm-native"]') && "serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch((err) => console.warn("Service worker:", err));
    });
  }

  document.addEventListener("error", (e) => {
    const t = e.target;
    if (t && t.tagName === "IMG") {
      t.classList.add("img-broken");
      t.alt = t.alt || "Imagen no disponible";
    }
  }, true);
})();
