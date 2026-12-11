/* =========================================================
   Señario · LSCh
   App de estudio sobre el Diccionario Bilingüe LSCh–Español
   (UMCE, 2009), tomos A–H e I–Z. Sin dependencias.
   ========================================================= */
(() => {
  'use strict';

  const DATA = window.LSCH_DATA;
  const SIGNS = DATA.senas;
  const BY_ID = new Map(SIGNS.map(s => [s.id, s]));
  const LETTERS = DATA.meta.letras || ['A', 'B', 'C', 'Ch', 'D', 'E', 'F', 'G', 'H'];
  const CHUNK = 60;
  const KEY = 'senario.v1';
  const INTERVALS = [0, 1, 3, 7, 16, 35];
  const SESSION_MAX = 15;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fold = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const fmt = n => Number(n).toLocaleString('es-CL');
  const plural = (n, one, many) => `${fmt(n)} ${n === 1 ? one : many}`;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- almacenamiento ---------------- */

  function blankStore() { return { prog: {}, fav: [], days: {} }; }

  function loadStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!raw || typeof raw !== 'object') return blankStore();
      return { prog: raw.prog || {}, fav: Array.isArray(raw.fav) ? raw.fav : [], days: raw.days || {} };
    } catch (e) { return blankStore(); }
  }

  let store = loadStore();

  function saveStore() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* modo privado */ }
  }

  /* ---------------- fechas / repaso ---------------- */

  const pad = n => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function addDays(date, n) { const d = new Date(date); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; }
  const today = () => dayKey();

  const status = id => store.prog[id] || null;
  const isLearned = p => !!p && p.n >= 3;
  const isDue = p => p && p.due && p.due <= today() && p.n < 5;

  function review(id, grade) {
    const p = store.prog[id] || { n: 0, ok: 0, no: 0 };
    if (grade === 0) {
      p.n = 0; p.no++; p.due = today();
    } else if (grade === 1) {
      p.n = Math.max(1, Math.min(p.n, 2)); p.ok++;
      p.due = dayKey(addDays(new Date(), 1));
    } else {
      p.n = Math.min(p.n + 1, 5); p.ok++;
      p.due = dayKey(addDays(new Date(), INTERVALS[p.n]));
    }
    p.last = Date.now();
    store.prog[id] = p;
    const k = today();
    store.days[k] = (store.days[k] || 0) + 1;
    saveStore();
    updateDuePill();
    return p;
  }

  function dueCount() {
    return Object.keys(store.prog).filter(id => isDue(store.prog[id])).length;
  }

  function learnedCount() {
    return Object.values(store.prog).filter(isLearned).length;
  }

  function streak() {
    let n = 0;
    let d = new Date();
    if (!store.days[dayKey(d)]) {
      d = addDays(d, -1);
      if (!store.days[dayKey(d)]) return 0;
    }
    while (store.days[dayKey(d)]) { n++; d = addDays(d, -1); }
    return n;
  }

  /* ---------------- estado ---------------- */

  const state = {
    q: '', letter: 'Todas', family: 'Todos', favOnly: false, sort: 'az',
    filtered: [], shown: 0,
    stage: { id: null, step: 0, timer: null },
    learn: { letter: 'Todas', family: 'Todos', mode: 'hoy', queue: [], idx: 0, revealed: false, ok: 0, again: 0, casi: 0 },
    quiz: { letter: 'Todas', family: 'Todos', qmode: 'mixto', len: 10, queue: [], idx: 0, score: 0, missed: [], answered: false },
    scrollY: 0,
  };

  /* ---------------- rutas ---------------- */

  const views = ['explorar', 'aprender', 'quiz', 'progreso', 'ficha'];

  function showView(name) {
    views.forEach(v => {
      const el = document.getElementById('view-' + v);
      if (el) el.classList.toggle('active', v === name);
    });
    $$('.tabs a').forEach(a => {
      const active = a.dataset.tab === name || (name === 'ficha' && a.dataset.tab === 'explorar');
      if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (name !== 'ficha') stopStage();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  function route() {
    const h = location.hash.replace(/^#/, '') || '/';
    state.stage.id = null;
    if (h.startsWith('/sena/')) {
      const id = Number(h.split('/')[2]);
      if (BY_ID.has(id)) {
        if (!document.getElementById('view-ficha').classList.contains('active')) state.scrollY = window.scrollY;
        showView('ficha');
        renderFicha(id);
        return;
      }
    }
    if (h.startsWith('/aprender')) { showView('aprender'); renderLearnSetup(); return; }
    if (h.startsWith('/quiz')) { showView('quiz'); renderQuizSetup(); return; }
    if (h.startsWith('/progreso')) { showView('progreso'); renderProgress(); return; }
    showView('explorar');
    if (state.scrollY) { const y = state.scrollY; state.scrollY = 0; requestAnimationFrame(() => window.scrollTo(0, y)); }
  }

  window.addEventListener('hashchange', route);

  /* ---------------- utilidades UI ---------------- */

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 1900);
  }

  function imgHTML(sign, idx = 0, cls = '') {
    const f = sign.fotos[idx] || sign.fotos[0];
    return `<img src="${esc(f.src)}" alt="Seña ${esc(sign.glosa)}, paso ${idx + 1} de ${sign.fotos.length}"${cls ? ` class="${cls}"` : ''} loading="lazy" decoding="async" width="${f.w}" height="${f.h}">`;
  }

  const stepsLabel = n => n === 1 ? '1 paso' : `${n} pasos`;

  /* ---------------- explorar ---------------- */

  const FAMILIES = ['Todos', 'Sustantivo', 'Verbo', 'Adjetivo', 'Expresión', 'Nombre propio', 'Adverbio', 'Otras'];

  function familyOf(s) { return FAMILIES.includes(s.familia) ? s.familia : 'Otras'; }

  function buildLetters(container, current, onPick, withAll = true) {
    const counts = {};
    SIGNS.forEach(s => { counts[s.letra] = (counts[s.letra] || 0) + 1; });
    const items = (withAll ? [{ key: 'Todas', label: 'Todas', count: SIGNS.length }] : [])
      .concat(LETTERS.map(l => ({ key: l, label: l, count: counts[l] || 0 })));
    container.innerHTML = items.map(it => `
      <button type="button" data-letter="${it.key}" aria-pressed="${it.key === current}"
        title="${it.count} señas">${it.label}</button>`).join('');
    container.onclick = e => {
      const b = e.target.closest('button[data-letter]');
      if (!b) return;
      onPick(b.dataset.letter);
      $$('button[data-letter]', container).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    };
  }

  function buildFamilies(container, current, onPick) {
    const counts = {};
    SIGNS.forEach(s => { counts[familyOf(s)] = (counts[familyOf(s)] || 0) + 1; });
    container.innerHTML = FAMILIES.map(f => {
      const n = f === 'Todos' ? SIGNS.length : (counts[f] || 0);
      if (!n) return '';
      return `<button type="button" class="chip" data-family="${f}" aria-pressed="${f === current}">${f}<small>${n}</small></button>`;
    }).join('');
    container.onclick = e => {
      const b = e.target.closest('button[data-family]');
      if (!b) return;
      onPick(b.dataset.family);
      $$('button[data-family]', container).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    };
  }

  function filterSigns() {
    const tokens = fold(state.q).split(/\s+/).filter(Boolean);
    let list = SIGNS.filter(s => {
      if (state.letter !== 'Todas' && s.letra !== state.letter) return false;
      if (state.family !== 'Todos' && familyOf(s) !== state.family) return false;
      if (state.favOnly && !store.fav.includes(s.id)) return false;
      if (tokens.length) {
        const hay = s.busqueda;
        for (const t of tokens) if (!hay.includes(t)) return false;
      }
      return true;
    });

    if (tokens.length) {
      list = list.map(s => {
        let score = 0;
        const g = fold(s.glosa);
        const q = fold(state.q).trim();
        if (g === q) score += 100;
        else if (g.startsWith(q)) score += 60;
        else if (g.includes(q)) score += 40;
        if (s.equivalentes.some(e => fold(e) === q)) score += 30;
        score += Math.min(20, s.fotos.length * 2);
        return { s, score };
      }).sort((a, b) => b.score - a.score || a.s.glosa.localeCompare(b.s.glosa, 'es')).map(x => x.s);
    } else {
      const by = {
        az: (a, b) => a.glosa.localeCompare(b.glosa, 'es') || a.id - b.id,
        za: (a, b) => b.glosa.localeCompare(a.glosa, 'es') || b.id - a.id,
        pass: (a, b) => b.fotos.length - a.fotos.length || a.glosa.localeCompare(b.glosa, 'es'),
        page: (a, b) => a.id - b.id,
      };
      list.sort(by[state.sort] || by.az);
    }
    state.filtered = list;
  }

  function cardHTML(s) {
    const p = status(s.id);
    let flag = '';
    if (store.fav.includes(s.id)) flag = `<span class="card-flag fav" title="Guardada">★</span>`;
    else if (isLearned(p)) flag = `<span class="card-flag" title="Aprendida">✓</span>`;
    return `<a class="card" href="#/sena/${s.id}" data-id="${s.id}">
      <div class="card-photo">
        ${imgHTML(s, 0)}
        ${s.fotos.length > 1 ? `<span class="card-steps"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>${stepsLabel(s.fotos.length)}</span>` : ''}
        ${flag}
      </div>
      <div class="card-body">
        <h3>${esc(s.glosa)}</h3>
        <p>${esc(s.categoria_label || 'Seña')}</p>
      </div>
    </a>`;
  }

  function renderGrid(reset = true) {
    const grid = $('#grid');
    if (reset) { state.shown = 0; grid.innerHTML = ''; }
    const slice = state.filtered.slice(state.shown, state.shown + CHUNK);
    if (slice.length) grid.insertAdjacentHTML('beforeend', slice.map(cardHTML).join(''));
    state.shown += slice.length;

    const total = state.filtered.length;
    $('#resultCount').innerHTML = total === 0
      ? 'Sin resultados'
      : `<b>${fmt(total)}</b> ${total === 1 ? 'seña' : 'señas'}${state.q ? ` para «${esc(state.q)}»` : ''}`;
    $('#resultHint').textContent = total > state.shown ? `Mostrando ${fmt(state.shown)} de ${fmt(total)}` : '';
    $('#empty').hidden = total !== 0;
    if (!total) $('#empty').innerHTML = 'No encontramos señas con esos filtros.<br>Prueba con otra palabra, una letra o quita los filtros.';
    $('#loadMoreWrap').hidden = state.shown >= total;
    updateDuePill();
  }

  function refreshExplorer() {
    filterSigns();
    renderGrid(true);
  }

  function initExplorer() {
    buildLetters($('#letters'), state.letter, l => { state.letter = l; refreshExplorer(); });
    buildFamilies($('#families'), state.family, f => { state.family = f; refreshExplorer(); });

    const q = $('#q');
    let timer;
    q.addEventListener('input', () => {
      state.q = q.value;
      $('#clearSearch').hidden = !q.value;
      clearTimeout(timer);
      timer = setTimeout(refreshExplorer, 120);
    });
    $('#clearSearch').onclick = () => {
      q.value = ''; state.q = ''; $('#clearSearch').hidden = true; refreshExplorer(); q.focus();
    };
    $('#searchForm').addEventListener('submit', e => { e.preventDefault(); refreshExplorer(); });

    $('#sort').onchange = e => { state.sort = e.target.value; refreshExplorer(); };

    $('#favFilter').onclick = e => {
      state.favOnly = !state.favOnly;
      e.currentTarget.setAttribute('aria-pressed', String(state.favOnly));
      refreshExplorer();
    };

    $('#randomBtn').onclick = () => {
      const s = SIGNS[Math.floor(Math.random() * SIGNS.length)];
      location.hash = `#/sena/${s.id}`;
    };

    $('#loadMore').onclick = () => renderGrid(false);

    const io = new IntersectionObserver(entries => {
      if (entries.some(en => en.isIntersecting) && !$('#loadMoreWrap').hidden && state.shown < state.filtered.length) renderGrid(false);
    }, { rootMargin: '400px' });
    io.observe($('#loadMoreWrap'));

    refreshExplorer();
  }

  /* ---------------- ficha ---------------- */

  function defHTML(txt) {
    const parts = String(txt).split(/\s*\/\/\s*/)
      .map(p => p.replace(/^\d+\.\s*/, '').trim())
      .filter(Boolean);
    if (parts.length < 2) return `<p class="def">${esc(txt)}</p>`;
    return `<div class="def-multi">${parts.map((p, i) =>
      `<p><span class="sense" aria-hidden="true">${i + 1}</span><span>${esc(p)}</span></p>`).join('')}</div>`;
  }

  function renderFicha(id) {
    const s = BY_ID.get(id);
    if (!s) { location.hash = '#/'; return; }
    const p = status(id);
    const fav = store.fav.includes(id);
    const learned = isLearned(p);
    const prev = BY_ID.get(id - 1);
    const next = BY_ID.get(id + 1);

    const fotos = s.fotos;
    const view = $('#view-ficha');

    view.innerHTML = `
      <button class="backlink" id="backToGrid">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>
        Volver al diccionario
      </button>

      <div class="ficha">
        <div class="ficha-media">
          <div class="stage" id="stage">
            <img id="stageImg" src="${esc(fotos[0].src)}" alt="Seña ${esc(s.glosa)}, paso 1 de ${fotos.length}"
              width="${fotos[0].w}" height="${fotos[0].h}">
            <span class="stage-badge" id="stageBadge">${fotos.length > 1 ? 'Paso 1 de ' + fotos.length : 'Seña'}</span>
            ${fotos.length > 1 ? `
            <div class="stage-nav" id="stageNav">
              <button id="prevStep" aria-label="Paso anterior">‹</button>
              <button id="nextStep" aria-label="Paso siguiente">›</button>
            </div>
            <button class="play-btn" id="playBtn" aria-pressed="false">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>
              <span>Ver secuencia</span>
            </button>` : ''}
          </div>
          ${fotos.length > 1 ? `<div class="thumbs" id="thumbs">${fotos.map((f, i) => `
            <button type="button" data-step="${i}" aria-current="${i === 0}" aria-label="Paso ${i + 1}">
              <img src="${esc(f.src)}" alt="" loading="lazy" decoding="async" width="${f.w}" height="${f.h}">
            </button>`).join('')}</div>` : ''}
        </div>

        <div class="ficha-body">
          <div class="ficha-topline">
            <span>Letra ${esc(s.letra)}</span><span class="sep"></span>
            <span>Tomo ${esc(s.tomo)} · pág. ${s.pagina}</span>
          </div>
          <h1 id="fichaTitle">${esc(s.glosa)}${s.numero ? `<span class="acepcion">${s.numero}ª acepción</span>` : ''}</h1>

          <div class="badges">
            ${s.tipo ? `<span class="badge brand">${esc(s.tipo)}</span>` : ''}
            ${s.categoria_label ? `<span class="badge">${esc(s.categoria_label)}</span>` : ''}
            ${learned ? `<span class="badge accent">Aprendida</span>` : ''}
          </div>

          ${s.definicion ? defHTML(s.definicion) : `<p class="def">El libro no incluye una definición para esta entrada.</p>`}

          ${s.equivalentes.length ? `
          <h2 class="section-label">En español</h2>
          <div class="equiv">${s.equivalentes.map(e => `<span>${esc(e)}</span>`).join('')}</div>` : ''}

          ${s.sinonimos.length ? `
          <h2 class="section-label">Sinónimos</h2>
          <div class="equiv">${s.sinonimos.map(e => `<span>${esc(e)}</span>`).join('')}</div>` : ''}

          ${s.antonimos.length ? `
          <h2 class="section-label">Antónimos</h2>
          <div class="ant">${s.antonimos.map(e => `<span>${esc(e)}</span>`).join('')}</div>` : ''}

          <div class="ficha-actions">
            <div class="ficha-actions-main">
              <button class="btn ${learned ? 'learned' : 'primary'}" id="markLearned">
                ${learned ? '✓ Aprendida' : 'Marcar como aprendida'}
              </button>
              <button class="btn ghost" id="practiceOne">Practicar esta seña</button>
            </div>
            <div class="ficha-actions-alt">
              <button class="btn ghost" id="favToggle" aria-pressed="${fav}">${fav ? '★ Guardada' : '☆ Guardar'}</button>
              <button class="btn ghost" id="copyLink">Copiar enlace</button>
            </div>
          </div>

          <p class="ficha-note">
            <b>Fuente:</b> ${esc(DATA.meta.titulo)} · ${esc(DATA.meta.autoras.join(', '))} ·
            ${DATA.meta.institucion}, ${DATA.meta.anio}. Tomo ${esc(s.tomo)}, página ${s.pagina}.
            ${p ? `<br><b>Tu repaso:</b> nivel ${p.n}/5 · ${p.ok} aciertos · ${p.no} repasos pendientes.` : ''}
          </p>

          <div class="ficha-nav">
            ${prev ? `<a href="#/sena/${prev.id}" class="prev"><small>← Anterior</small><b>${esc(prev.glosa)}</b></a>` : '<span></span>'}
            ${next ? `<a href="#/sena/${next.id}" class="next"><small>Siguiente →</small><b>${esc(next.glosa)}</b></a>` : ''}
          </div>
        </div>
      </div>`;

    $('#backToGrid').onclick = () => { location.hash = '#/'; };

    // pasos
    if (fotos.length > 1) {
      const setStep = i => {
        state.stage.step = (i + fotos.length) % fotos.length;
        const f = fotos[state.stage.step];
        const img = $('#stageImg');
        img.src = f.src; img.width = f.w; img.height = f.h;
        img.alt = `Seña ${s.glosa}, paso ${state.stage.step + 1} de ${fotos.length}`;
        $('#stageBadge').textContent = `Paso ${state.stage.step + 1} de ${fotos.length}`;
        $$('#thumbs button').forEach((b, k) => b.setAttribute('aria-current', String(k === state.stage.step)));
      };
      state.stage.id = id;
      state.stage.step = 0;
      $('#prevStep').onclick = () => setStep(state.stage.step - 1);
      $('#nextStep').onclick = () => setStep(state.stage.step + 1);
      $('#thumbs').onclick = e => {
        const b = e.target.closest('button[data-step]');
        if (b) { stopStage(); setStep(Number(b.dataset.step)); }
      };
      $('#stage').addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') setStep(state.stage.step + 1);
        if (e.key === 'ArrowLeft') setStep(state.stage.step - 1);
      });

      const play = $('#playBtn');
      play.onclick = () => {
        if (state.stage.timer) { stopStage(); return; }
        play.setAttribute('aria-pressed', 'true');
        $('.play-btn span', play).textContent = 'Detener';
        state.stage.timer = setInterval(() => setStep(state.stage.step + 1), reduceMotion ? 1800 : 1100);
      };
    }

    // acciones
    $('#markLearned').onclick = () => {
      const cur = status(id);
      if (isLearned(cur)) {
        delete store.prog[id];
        saveStore();
        toast('Quitada de aprendidas');
      } else {
        store.prog[id] = { n: 3, ok: (cur?.ok || 0), no: (cur?.no || 0), due: dayKey(addDays(new Date(), 7)), last: Date.now() };
        store.days[today()] = (store.days[today()] || 0) + 1;
        saveStore();
        toast('¡Guardada como aprendida!');
      }
      updateDuePill();
      renderFicha(id);
    };

    $('#favToggle').onclick = () => {
      toggleFav(id);
      renderFicha(id);
    };

    $('#practiceOne').onclick = () => {
      state.learn.queue = [id];
      state.learn.idx = 0;
      state.learn.revealed = false;
      state.learn.ok = state.learn.again = state.learn.casi = 0;
      state.learn.single = true;
      location.hash = '#/aprender';
      setTimeout(() => startSession([id], true), 30);
    };

    $('#copyLink').onclick = async () => {
      const url = location.href;
      try {
        await navigator.clipboard.writeText(url);
        toast('Enlace copiado');
      } catch (e) {
        toast('Copia la dirección del navegador');
      }
    };

    if (p) updateDuePill();
    updateDuePill();
  }

  function toggleFav(id) {
    const i = store.fav.indexOf(id);
    if (i >= 0) { store.fav.splice(i, 1); toast('Quitada de guardadas'); }
    else { store.fav.push(id); toast('Guardada en tu lista'); }
    saveStore();
  }

  function stopStage() {
    if (state.stage.timer) {
      clearInterval(state.stage.timer);
      state.stage.timer = null;
      const btn = $('#playBtn');
      if (btn) {
        btn.setAttribute('aria-pressed', 'false');
        const sp = $('span', btn); if (sp) sp.textContent = 'Ver secuencia';
      }
    }
  }

  /* ---------------- aprender ---------------- */

  function pool(letter, family) {
    return SIGNS.filter(s => (letter === 'Todas' || s.letra === letter) && (family === 'Todos' || familyOf(s) === family));
  }

  function buildDeck(letter, family, mode) {
    const all = pool(letter, family);
    let deck = [];
    if (mode === 'hoy') {
      deck = all.filter(s => { const p = status(s.id); return p && isDue(p); });
      deck.sort((a, b) => (status(a.id).due).localeCompare(status(b.id).due));
    } else if (mode === 'nuevas') {
      deck = all.filter(s => !status(s.id));
      deck = shuffle(deck);
    } else {
      deck = shuffle(all.slice());
      deck.sort((a, b) => {
        const pa = status(a.id), pb = status(b.id);
        const da = pa && isDue(pa) ? 0 : (pa ? 2 : 1);
        const db = pb && isDue(pb) ? 0 : (pb ? 2 : 1);
        return da - db;
      });
    }
    return deck.slice(0, SESSION_MAX);
  }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function renderLearnSetup() {
    const box = $('#learnSetup');
    if (!box) return;
    if (state.learn.running) return; // sesión activa
    $('#learnSession').hidden = true;
    $('#learnIntro').hidden = false;
    box.hidden = false;

    buildLetters($('#learnLetters'), state.learn.letter, l => { state.learn.letter = l; updateDeckSummary(); });
    buildFamilies($('#learnFamilies'), state.learn.family, f => { state.learn.family = f; updateDeckSummary(); });

    $$('#learnMode button').forEach(b => {
      b.onclick = () => {
        state.learn.mode = b.dataset.mode;
        $$('#learnMode button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        updateDeckSummary();
      };
      b.setAttribute('aria-pressed', String(b.dataset.mode === state.learn.mode));
    });

    if ($('#startLearn').dataset.bound !== '1') {
      $('#startLearn').dataset.bound = '1';
      $('#startLearn').onclick = () => {
        const deck = buildDeck(state.learn.letter, state.learn.family, state.learn.mode);
        if (!deck.length) { toast('No hay tarjetas con esos filtros'); return; }
        startSession(deck.map(s => s.id), false);
      };
    }
    updateDeckSummary();
  }

  function updateDeckSummary() {
    const el = $('#deckSummary');
    if (!el) return;
    const deck = buildDeck(state.learn.letter, state.learn.family, state.learn.mode);
    const due = Object.keys(store.prog).filter(id => isDue(store.prog[id])).length;
    if (!deck.length) {
      el.innerHTML = state.learn.mode === 'hoy'
        ? `No tienes repasos pendientes con esos filtros. <b>Prueba «Señas nuevas»</b> o vuelve más tarde.`
        : `No quedan señas nuevas con esos filtros.`;
      return;
    }
    const nuevas = deck.filter(s => !status(s.id)).length;
    const repaso = deck.length - nuevas;
    el.innerHTML = `<b>${deck.length}</b> tarjetas en la sesión · ${repaso} de repaso · ${nuevas} nuevas. ` +
      `Hoy tienes <b>${due}</b> pendientes en total.`;
  }

  function startSession(ids, single = false) {
    const L = state.learn;
    L.queue = ids.slice();
    L.idx = 0;
    L.revealed = false;
    L.ok = L.casi = L.again = 0;
    L.running = true;
    L.single = single;
    $('#learnSetup').hidden = true;
    $('#learnIntro').hidden = true;
    $('#learnSession').hidden = false;
    $('#view-aprender').classList.add('in-session');
    renderFlash();
  }

  function endSession() {
    const L = state.learn;
    L.running = false;
    L.queue = [];
    $('#view-aprender').classList.remove('in-session');
    location.hash = '#/aprender';
    renderLearnSetup();
  }

  function renderFlash() {
    const L = state.learn;
    const box = $('#learnSession');
    if (L.idx >= L.queue.length) { renderLearnDone(); return; }
    const s = BY_ID.get(L.queue[L.idx]);
    const p = status(s.id);
    const total = L.queue.length;
    const progress = Math.round((L.idx / total) * 100);

    box.innerHTML = `
      <div class="session-top">
        <button class="iconbtn" id="endLearn" aria-label="Terminar sesión">×</button>
        <div class="bar"><i style="width:${progress}%"></i></div>
        <span class="counter">${L.idx + 1} / ${total}</span>
      </div>

      <div class="flash">
        <div class="flash-card" id="flashCard">
          <div class="flash-media">
            ${s.fotos.slice(0, 4).map((f, i) => `<img src="${esc(f.src)}" alt="Seña ${esc(s.glosa)}, paso ${i + 1} de ${s.fotos.length}" width="${f.w}" height="${f.h}" decoding="async">`).join('')}
            ${s.fotos.length > 4 ? `<span class="card-steps">+${s.fotos.length - 4} pasos</span>` : ''}
            <div class="flash-tools">
              <button id="favFlash" aria-label="${store.fav.includes(s.id) ? 'Quitar de guardadas' : 'Guardar seña'}" title="Guardar">${store.fav.includes(s.id) ? '★' : '☆'}</button>
              <button id="openFlash" aria-label="Abrir ficha" title="Abrir ficha">↗</button>
            </div>
          </div>

          <div class="flash-reveal" id="flashReveal">
            ${L.revealed ? `
              <div class="flash-answer">
                <p class="flash-question">La seña significa</p>
                <h2>${esc(s.glosa)}${s.numero ? ` <span class="acepcion">${s.numero}ª</span>` : ''}</h2>
                <p>${esc(s.definicion || 'Sin definición en el libro.')}</p>
                <div class="badges">
                  ${s.tipo ? `<span class="badge brand">${esc(s.tipo)}</span>` : ''}
                  <span class="badge">${esc(s.categoria_label)}</span>
                  ${p ? `<span class="badge">Nivel ${p.n}/5</span>` : `<span class="badge accent">Nueva</span>`}
                </div>
              </div>
              <div class="grade-row">
                <button class="grade" data-grade="0"><kbd>1</kbd>Otra vez<small>en unos minutos</small></button>
                <button class="grade" data-grade="1"><kbd>2</kbd>Casi<small>mañana</small></button>
                <button class="grade" data-grade="2"><kbd>3</kbd>La sé<small>+${p ? INTERVALS[Math.min(p.n + 1, 5)] : 1} días</small></button>
              </div>
            ` : `
              <p class="flash-question">¿Qué palabra representa esta seña?</p>
              <button class="btn primary reveal-btn" id="revealBtn">Voltear tarjeta</button>
              <div class="flash-hint"><kbd>Espacio</kbd> para voltear · <kbd>Esc</kbd> para salir</div>
            `}
          </div>
        </div>
      </div>`;

    const reveal = () => {
      if (L.revealed) return;
      L.revealed = true;
      renderFlash();
    };
    $('#revealBtn')?.addEventListener('click', reveal);
    $('#flashCard').addEventListener('click', e => {
      if (e.target.closest('button')) return;
      reveal();
    });

    $$('.grade', box).forEach(b => b.onclick = e => {
      e.stopPropagation();
      gradeCurrent(Number(b.dataset.grade));
    });

    $('#endLearn').onclick = () => { if (confirm('¿Terminar la sesión? El avance ya está guardado.')) endSession(); };
    $('#favFlash').onclick = e => {
      e.stopPropagation();
      toggleFav(s.id);
      e.currentTarget.textContent = store.fav.includes(s.id) ? '★' : '☆';
      e.currentTarget.setAttribute('aria-label', store.fav.includes(s.id) ? 'Quitar de guardadas' : 'Guardar seña');
    };
    $('#openFlash').onclick = e => {
      e.stopPropagation();
      location.hash = `#/sena/${s.id}`;
    };
  }

  function gradeCurrent(grade) {
    const L = state.learn;
    const id = L.queue[L.idx];
    review(id, grade);
    if (grade === 0) L.again++;
    else if (grade === 1) L.casi++;
    else L.ok++;
    L.revealed = false;
    L.idx++;
    renderFlash();
  }

  function renderLearnDone() {
    const L = state.learn;
    const total = L.queue.length;
    const aciertos = L.ok + L.casi;
    $('#learnSession').innerHTML = `
      <div class="panel session-done">
        <p class="kicker">Sesión completada</p>
        <p class="big">${Math.round((aciertos / total) * 100)}%</p>
        <p>${aciertos === total ? 'Excelente. Todo lo que viste quedó registrado.' : 'Buen trabajo: las que fallaste volverán pronto.'}</p>
        <div class="done-stats">
          <div><b>${L.ok}</b><small>La sé</small></div>
          <div><b>${L.casi}</b><small>Casi</small></div>
          <div><b>${L.again}</b><small>Otra vez</small></div>
        </div>
        <div class="actions" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn primary" id="doneAgain">Otra sesión</button>
          <a class="btn ghost" href="#/progreso">Ver progreso</a>
        </div>
      </div>`;
    L.running = false;
    $('#doneAgain').onclick = () => {
      $('#learnSession').hidden = true;
      L.running = false;
      renderLearnSetup();
      $('#learnSetup').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    updateDuePill();
  }

  /* ---------------- quiz ---------------- */

  function renderQuizSetup() {
    const box = $('#quizSetup');
    if (!box) return;
    if (state.quiz.running) return;
    $('#view-quiz').classList.remove('in-session');
    $('#quizSession').hidden = true;
    $('#quizIntro').hidden = false;
    box.hidden = false;

    buildLetters($('#quizLetters'), state.quiz.letter, l => { state.quiz.letter = l; updateQuizSummary(); });
    buildFamilies($('#quizFamilies'), state.quiz.family, f => { state.quiz.family = f; updateQuizSummary(); });

    $$('#quizMode button').forEach(b => {
      b.onclick = () => {
        state.quiz.qmode = b.dataset.qmode;
        $$('#quizMode button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        updateQuizSummary();
      };
      b.setAttribute('aria-pressed', String(b.dataset.qmode === state.quiz.qmode));
    });
    $$('#quizLength button').forEach(b => {
      b.onclick = () => {
        state.quiz.len = Number(b.dataset.len);
        $$('#quizLength button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        updateQuizSummary();
      };
      b.setAttribute('aria-pressed', String(Number(b.dataset.len) === state.quiz.len));
    });

    if ($('#startQuiz').dataset.bound !== '1') {
      $('#startQuiz').dataset.bound = '1';
      $('#startQuiz').onclick = () => startQuiz();
    }
    updateQuizSummary();
  }

  function updateQuizSummary() {
    const el = $('#quizSummary');
    if (!el) return;
    const n = pool(state.quiz.letter, state.quiz.family).length;
    const q = Math.min(state.quiz.len, n);
    el.innerHTML = `<b>${q}</b> preguntas de ${n} señas disponibles. Cada respuesta actualiza tu repaso.`;
  }

  function startQuiz() {
    const Q = state.quiz;
    const all = pool(Q.letter, Q.family);
    if (all.length < 4) { toast('Elige un mazo con más señas'); return; }
    const picks = shuffle(all.slice()).slice(0, Math.min(Q.len, all.length));
    Q.queue = picks.map(s => buildQuestion(s, all));
    Q.idx = 0; Q.score = 0; Q.missed = []; Q.answered = false; Q.running = true;
    $('#quizSetup').hidden = true;
    $('#quizIntro').hidden = true;
    $('#quizSession').hidden = false;
    $('#view-quiz').classList.add('in-session');
    renderQuestion();
  }

  function buildQuestion(sign, all) {
    const mode = state.quiz.qmode === 'mixto' ? (Math.random() < 0.5 ? 'foto' : 'palabra') : state.quiz.qmode;
    const sameFamily = all.filter(s => s.id !== sign.id && familyOf(s) === familyOf(sign) && s.fotos.length);
    const rest = all.filter(s => s.id !== sign.id && s.fotos.length);
    const poolOpts = sameFamily.length >= 3 ? sameFamily : rest;
    const distractors = [];
    const used = new Set([sign.glosa]);
    const shuffled = shuffle(poolOpts.slice());
    for (const s of shuffled) {
      if (used.has(s.glosa)) continue;
      used.add(s.glosa);
      distractors.push(s);
      if (distractors.length === 3) break;
    }
    const options = shuffle([sign, ...distractors]);
    return { sign, mode, options, correct: options.indexOf(sign) };
  }

  function renderQuestion() {
    const Q = state.quiz;
    const box = $('#quizSession');
    if (Q.idx >= Q.queue.length) { renderQuizResult(); return; }
    const q = Q.queue[Q.idx];
    const s = q.sign;
    const progress = Math.round((Q.idx / Q.queue.length) * 100);
    const askFoto = q.mode === 'foto';

    box.innerHTML = `
      <div class="quiz-shell">
        <div class="quiz-head">
          <button class="iconbtn" id="endQuiz" aria-label="Terminar quiz" style="width:34px;height:34px;border:1px solid var(--line);background:var(--surface);border-radius:50%">×</button>
          <span class="counter">Pregunta ${Q.idx + 1} de ${Q.queue.length}</span>
          <span class="counter">${Q.score} correctas</span>
        </div>
        <div class="quiz-progress"><i style="width:${progress}%"></i></div>

        <div class="quiz-card">
          ${askFoto ? `
            <div class="quiz-prompt">
              <p>¿Qué palabra representa esta seña?</p>
            </div>
            <div class="quiz-media">
              ${s.fotos.slice(0, 3).map((f, i) => `<img src="${esc(f.src)}" alt="Seña del ejercicio, paso ${i + 1}" width="${f.w}" height="${f.h}" decoding="async">`).join('')}
            </div>` : `
            <div class="quiz-prompt">
              <p>¿Cuál de estas señas significa…</p>
              <h2 class="quiz-word">${esc(s.glosa)}</h2>
              ${s.categoria_label ? `<p style="margin-top:8px">${esc(s.categoria_label)}</p>` : ''}
            </div>`}

          <div class="options ${askFoto ? '' : 'images'}" id="options">
            ${q.options.map((o, i) => askFoto
              ? `<button class="option" data-i="${i}"><span class="key">${'ABCD'[i]}</span><span>${esc(o.glosa)}</span></button>`
              : `<button class="option" data-i="${i}" aria-label="${esc(o.glosa)}"><span class="key">${'ABCD'[i]}</span>${imgHTML(o, 0)}</button>`
            ).join('')}
          </div>

          <div id="qFeedback"></div>
        </div>
      </div>`;

    $('#endQuiz').onclick = () => { if (confirm('¿Terminar el quiz?')) finishQuiz(); };
    $('#options').onclick = e => {
      const b = e.target.closest('button[data-i]');
      if (!b || Q.answered) return;
      answerQuestion(Number(b.dataset.i), q);
      b.blur();
    };
  }

  function answerQuestion(i, q) {
    const Q = state.quiz;
    if (Q.answered) return;
    Q.answered = true;
    const ok = i === q.correct;
    const s = q.sign;
    $$('#options .option').forEach((b, k) => {
      b.disabled = true;
      if (k === q.correct) b.classList.add('correct');
      else if (k === i) b.classList.add('wrong');
    });
    if (ok) { Q.score++; review(s.id, 2); }
    else { Q.missed.push(s); review(s.id, 0); }

    $('#qFeedback').innerHTML = `
      <div class="feedback">
        <p class="msg ${ok ? 'ok' : 'bad'}">${ok ? '¡Correcto!' : 'No era esa.'}
          <small>${ok ? esc(s.glosa) : `Es <b>${esc(s.glosa)}</b> (${esc(s.categoria_label)}).`}</small>
        </p>
        <div style="display:flex;gap:8px">
          <a class="btn ghost" href="#/sena/${s.id}">Ver ficha</a>
          <button class="btn primary" id="nextQ">${Q.idx + 1 >= Q.queue.length ? 'Ver resultado' : 'Siguiente'} <span aria-hidden="true">→</span></button>
        </div>
      </div>`;
    $('#nextQ').onclick = () => {
      Q.answered = false;
      Q.idx++;
      renderQuestion();
    };
    $('#nextQ').focus();
  }

  function renderQuizResult() {
    const Q = state.quiz;
    Q.running = false;
    const total = Q.queue.length;
    const pct = Math.round((Q.score / total) * 100);
    const r = 62;
    const circ = 2 * Math.PI * r;
    const off = circ * (1 - Q.score / total);

    $('#quizSession').innerHTML = `
      <div class="panel quiz-result">
        <div class="score-ring">
          <svg width="154" height="154" viewBox="0 0 154 154" aria-hidden="true">
            <circle class="track" cx="77" cy="77" r="${r}"></circle>
            <circle class="meter" cx="77" cy="77" r="${r}"
              stroke-dasharray="${circ}" stroke-dashoffset="${circ}"></circle>
          </svg>
          <div class="num">${Q.score}/${total}</div>
        </div>
        <h2>${pct >= 90 ? '¡Impecable!' : pct >= 70 ? 'Muy bien' : pct >= 50 ? 'Buen comienzo' : 'A seguir practicando'}</h2>
        <p>${pct >= 70 ? 'Ya reconoces buena parte de estas señas.' : 'Las que fallaste quedaron marcadas para repasar.'}</p>

        ${Q.missed.length ? `
        <div class="quiz-missed">
          <h3>Para repasar (${Q.missed.length})</h3>
          <div class="missed-list">
            ${Q.missed.map(s => `<a href="#/sena/${s.id}">${imgHTML(s, 0)}<span>${esc(s.glosa)}</span></a>`).join('')}
          </div>
        </div>` : ''}

        <div class="actions">
          <button class="btn primary" id="quizAgain">Nuevo quiz</button>
          ${Q.missed.length ? '<button class="btn ghost" id="quizMissed">Practicar las falladas</button>' : ''}
        </div>
      </div>`;

    requestAnimationFrame(() => {
      const meter = $('.score-ring .meter');
      if (meter) meter.style.strokeDashoffset = String(off);
    });

    $('#quizAgain').onclick = () => {
      $('#quizSession').hidden = true;
      state.quiz.running = false;
      renderQuizSetup();
      $('#quizSetup').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    $('#quizMissed')?.addEventListener('click', () => {
      const ids = Q.missed.map(s => s.id);
      location.hash = '#/aprender';
      setTimeout(() => startSession(ids, true), 30);
    });
    updateDuePill();
  }

  function finishQuiz() {
    const Q = state.quiz;
    Q.running = false;
    Q.queue = [];
    location.hash = '#/quiz';
    renderQuizSetup();
  }

  /* ---------------- progreso ---------------- */

  function renderProgress() {
    const total = SIGNS.length;
    const learned = learnedCount();
    const inProg = Object.keys(store.prog).length;
    const practicing = inProg - learned;
    const due = dueCount();
    const reviews = Object.values(store.prog).reduce((a, p) => a + (p.ok || 0) + (p.no || 0), 0);
    const pct = Math.round((learned / total) * 100);
    const r = 68;
    const circ = 2 * Math.PI * r;
    const off = circ * (1 - learned / total);

    const byLetter = LETTERS.map(l => {
      const arr = SIGNS.filter(s => s.letra === l);
      const lr = arr.filter(s => isLearned(store.prog[s.id])).length;
      return { l, total: arr.length, learned: lr, pct: arr.length ? Math.round((lr / arr.length) * 100) : 0 };
    });

    // últimos 7 días
    const week = [];
    const todayKey = dayKey(new Date());
    for (let i = 6; i >= 0; i--) {
      const d = addDays(new Date(), -i);
      const k = dayKey(d);
      week.push({ k, label: 'DLMXJVS'[d.getDay()], on: !!store.days[k], n: store.days[k] || 0, today: k === todayKey });
    }
    const st = streak();

    const dueSigns = SIGNS.filter(s => isDue(status(s.id))).slice(0, 6);
    const recent = SIGNS.filter(s => store.fav.includes(s.id)).slice(0, 6);

    $('#progressBody').innerHTML = `
      <div class="progress-grid">
        <div class="stat-card big">
          <div class="ring">
            <svg width="168" height="168" viewBox="0 0 168 168" aria-hidden="true">
              <circle class="track" cx="84" cy="84" r="${r}"></circle>
              <circle class="meter" cx="84" cy="84" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${circ}"></circle>
            </svg>
            <div class="label"><div><b>${pct}%</b><small>aprendido</small></div></div>
          </div>
          <div>
            <h2>Señas aprendidas</h2>
            <p class="stat-num">${learned}<small> / ${fmt(total)}</small></p>
            <p class="stat-sub">${practicing} en práctica · ${due} para repasar hoy</p>
          </div>
        </div>

        <div class="stat-card">
          <h2>Racha</h2>
          <p class="stat-num">${st}<small> ${st === 1 ? 'día' : 'días'}</small></p>
          <div class="week">
            ${week.map(d => `<div class="${d.today ? 'today' : ''}" title="${d.n} repasos el ${d.k}"><i class="${d.on ? 'on' : ''}"></i>${d.label}</div>`).join('')}
          </div>
        </div>

        <div class="stat-card">
          <h2>Repasos hechos</h2>
          <p class="stat-num">${reviews}</p>
          <p class="stat-sub">${plural(Object.keys(store.prog).length, 'seña vista', 'señas vistas')} al menos una vez</p>
          <p class="stat-sub">${plural(store.fav.length, 'guardada', 'guardadas')} en tu lista</p>
        </div>
      </div>

      <div class="panel letter-progress">
        <h2 style="margin:0 0 4px;font:400 26px/1.1 var(--serif)">Avance por letra</h2>
        <p class="stat-sub" style="margin-bottom:18px">Una seña cuenta como aprendida desde el nivel 3 de 5.</p>
        <div class="letter-rows">
          ${byLetter.map(x => `
            <div class="letter-row">
              <span class="l">${x.l}</span>
              <span class="track"><i style="width:${x.pct}%"></i></span>
              <span class="n">${x.learned}/${x.total}</span>
            </div>`).join('')}
        </div>
      </div>

      <div class="progress-cols">
        <div class="panel">
          <h2 style="margin:0;font:400 24px/1.1 var(--serif)">Para repasar hoy</h2>
          ${dueSigns.length ? `<ul class="due-list">${dueSigns.map(s => `
            <li><a href="#/sena/${s.id}">${imgHTML(s, 0)}<span>${esc(s.glosa)}</span></a><span class="dot"></span></li>`).join('')}</ul>`
            : `<p class="empty-note">Nada pendiente. Puedes sumar señas nuevas en Aprender.</p>`}
          <div class="progress-actions">
            <a class="btn primary" href="#/aprender">Ir a practicar</a>
          </div>
        </div>

        <div class="panel">
          <h2 style="margin:0;font:400 24px/1.1 var(--serif)">Guardadas</h2>
          ${recent.length ? `<ul class="due-list">${recent.map(s => `
            <li><a href="#/sena/${s.id}">${imgHTML(s, 0)}<span>${esc(s.glosa)}</span></a></li>`).join('')}</ul>`
            : `<p class="empty-note">Marca señas con la estrella para tenerlas a mano.</p>`}
          <div class="progress-actions">
            <button class="btn danger" id="resetProgress">Borrar mi progreso</button>
          </div>
        </div>
      </div>`;

    requestAnimationFrame(() => {
      const m = $('.ring .meter');
      if (!m) return;
      m.style.strokeDashoffset = String(off);
      m.style.opacity = learned ? '1' : '0';
    });

    $('#resetProgress').onclick = () => {
      if (!confirm('¿Borrar todo tu progreso, guardadas y racha? Esta acción no se puede deshacer.')) return;
      store = blankStore();
      saveStore();
      renderProgress();
      updateDuePill();
      toast('Progreso borrado');
    };
  }

  /* ---------------- barra / inicio ---------------- */

  function updateDuePill() {
    const el = $('#duePill');
    if (!el) return;
    const n = dueCount();
    if (n > 0) {
      el.hidden = false;
      el.innerHTML = `<b>${n}</b> para repasar`;
    } else {
      el.hidden = true;
    }
  }

  function initShortcuts() {
    document.addEventListener('keydown', e => {
      const tag = (e.target.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
      const h = location.hash.replace(/^#/, '');

      if (e.key === '/' && !typing) {
        e.preventDefault();
        location.hash = '#/';
        setTimeout(() => $('#q')?.focus(), 50);
        return;
      }

      if (e.key === 'Escape') {
        if (typing) { e.target.blur(); return; }
        if ($('#about')?.open) { $('#about').close(); return; }
        if (h.startsWith('/sena/')) { location.hash = '#/'; return; }
        if (state.learn.running) { if (confirm('¿Terminar la sesión?')) endSession(); return; }
      }

      if (h.startsWith('/sena/') && !typing) {
        if (e.key === 'ArrowRight' && BY_ID.has(Number(h.split('/')[2]) + 1)) location.hash = `#/sena/${Number(h.split('/')[2]) + 1}`;
        if (e.key === 'ArrowLeft' && BY_ID.has(Number(h.split('/')[2]) - 1)) location.hash = `#/sena/${Number(h.split('/')[2]) - 1}`;
      }

      if (state.learn.running) {
        const L = state.learn;
        if (e.key === ' ' && !L.revealed) { e.preventDefault(); L.revealed = true; renderFlash(); }
        else if (L.revealed && ['1', '2', '3'].includes(e.key)) {
          e.preventDefault();
          gradeCurrent(Number(e.key) - 1);
        }
      }

      if (state.quiz.running && state.quiz.answered && e.key === 'Enter') {
        const b = $('#nextQ'); if (b) { e.preventDefault(); b.click(); }
      }
    });
  }

  function initAbout() {
    const dlg = $('#about');
    $('#aboutBtn').onclick = () => dlg.showModal();
    $('#aboutClose').onclick = () => dlg.close();
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  /* ---------------- arranque ---------------- */

  function initHeroStats() {
    const fotos = SIGNS.reduce((a, s) => a + s.fotos.length, 0);
    const set = (sel, txt) => { const el = $(sel); if (el) el.textContent = txt; };
    set('#leadSenas', fmt(SIGNS.length));
    set('#metaSenas', fmt(SIGNS.length));
    set('#metaFotos', fmt(fotos));
    set('#metaLetras', String(LETTERS.length));
  }

  function init() {
    if (!SIGNS || !SIGNS.length) {
      document.body.innerHTML = '<p style="padding:40px;font-family:sans-serif">No se pudieron cargar los datos. Abre la app desde la carpeta completa (data/senas.js).</p>';
      return;
    }
    initHeroStats();
    initExplorer();
    initShortcuts();
    initAbout();
    updateDuePill();
    route();
  }

  init();
})();
