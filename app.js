(function () {
  "use strict";

  const DATA = window.PLANTAS_DATA;
  const PLANTS = DATA.plantas;
  const BY_NUM = new Map(PLANTS.map((p) => [p.num, p]));

  const SINTOMAS = Array.isArray(window.SINTOMAS_DATA) ? window.SINTOMAS_DATA : [];
  const SINTOMA_BY_ID = new Map(SINTOMAS.map((s) => [s.id, s]));
  const GRUPOS_SINTOMAS = [
    "Digestivo",
    "Respiratorio",
    "Nervioso",
    "Dolor y reumatismo",
    "Urinario",
    "Ginecológico",
    "Piel",
    "Metabólico",
    "Circulatorio",
    "Fiebre e infección",
    "Boca y ojos",
    "Otros",
  ];
  const sintomaNums = new Map();

  const CATEGORIES = [
    "Digestivo",
    "Respiratorio",
    "Urinario",
    "Nervioso",
    "Piel",
    "Dolor y reumatismo",
    "Circulatorio",
    "Metabólico",
    "Ginecológico",
    "Fiebre e infección",
    "Boca y ojos",
  ];

  const FAV_KEY = "hierbas.favoritas.v1";

  /* ------------------------------------------------------------- helpers */
  const norm = (s) =>
    (s || "")
      .toString()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const esc = (s) =>
    (s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  function loadFavs() {
    try {
      const raw = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      return new Set(raw.filter((n) => BY_NUM.has(n)));
    } catch (e) {
      return new Set();
    }
  }
  let favs = loadFavs();

  function saveFavs() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify([...favs]));
    } catch (e) {
      /* almacenamiento no disponible */
    }
  }

  /* --------------------------------------------------------------- index */
  PLANTS.forEach((p) => {
    p._hay = norm(
      [p.nombre, p.alias.join(" "), p.cientifico, p.partes, p.usos, p.efectos, p.categorias.join(" "), Object.values(p.notas).join(" "), p.mht ? p.mht.texto : ""].join(" · ")
    );
    p._name = norm(p.nombre);
    p._sci = norm(p.cientifico);
    p._aliases = p.alias.map(norm);
    p._words = new Set(p._hay.split(/[^a-z0-9]+/).filter(Boolean));
  });

  /* ------------------------------------------------ glosario de síntomas */
  SINTOMAS.forEach((s) => {
    const tokens = norm(s.buscar).split(/\s+/).filter(Boolean);
    const nums = PLANTS.filter((p) => score(p, tokens) >= 0).map((p) => p.num);
    sintomaNums.set(s.id, new Set(nums));
  });

  // Los nombres y alias de cada síntoma se suman al índice de sus plantas,
  // para que escribir «acidez», «lumbago» o «agruras» también las encuentre.
  SINTOMAS.forEach((s) => {
    const vocab = [s.nombre, ...s.alias].map(norm).join(" · ");
    const words = vocab.split(/[^a-z0-9]+/).filter(Boolean);
    for (const num of sintomaNums.get(s.id)) {
      const p = BY_NUM.get(num);
      if (!p) continue;
      p._hay += " · " + vocab;
      words.forEach((w) => p._words.add(w));
    }
  });

  /* --------------------------------------------------------------- state */
  const state = { q: "", cats: new Set(), sort: "num", onlyFav: false, sintoma: null };

  const $ = (sel) => document.querySelector(sel);
  const el = {
    q: $("#q"),
    clear: $("#clear"),
    chips: $("#chips"),
    grid: $("#grid"),
    empty: $("#empty"),
    count: $("#count"),
    sort: $("#sort"),
    favToggle: $("#fav-toggle"),
    favCount: $("#fav-count"),
    random: $("#random"),
    reset: $("#reset"),
    modal: $("#modal"),
    sheet: $("#sheet-content"),
    filtro: $("#filtro-sintoma"),
    filtroNombre: $("#filtro-nombre"),
    filtroQuitar: $("#filtro-quitar"),
    glosario: $("#glosario"),
    glosList: $("#glosario-list"),
    qSintoma: $("#q-sintoma"),
  };

  /* --------------------------------------------------------------- chips */
  const counts = {};
  CATEGORIES.forEach((c) => (counts[c] = 0));
  PLANTS.forEach((p) => p.categorias.forEach((c) => counts[c]++));

  el.chips.innerHTML = CATEGORIES.filter((c) => counts[c]).map((c) =>
    `<button class="chip" type="button" data-cat="${esc(c)}" aria-pressed="false">${esc(c)}<span class="n">${counts[c]}</span></button>`
  ).join("");

  el.chips.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    const cat = btn.dataset.cat;
    if (state.cats.has(cat)) state.cats.delete(cat);
    else state.cats.add(cat);
    btn.setAttribute("aria-pressed", state.cats.has(cat) ? "true" : "false");
    render();
  });

  /* -------------------------------------------------------------- search */
  let timer = null;
  el.q.addEventListener("input", () => {
    el.clear.hidden = !el.q.value;
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.q = el.q.value.trim();
      render();
    }, 110);
  });

  el.clear.addEventListener("click", () => {
    el.q.value = "";
    el.clear.hidden = true;
    state.q = "";
    el.q.focus();
    render();
  });

  el.reset.addEventListener("click", resetAll);

  function resetAll() {
    el.q.value = "";
    el.clear.hidden = true;
    state.q = "";
    state.cats.clear();
    state.onlyFav = false;
    state.sintoma = null;
    el.favToggle.setAttribute("aria-pressed", "false");
    el.chips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", "false"));
    render();
  }

  /* ------------------------------------------------------ glosario de síntomas */
  let lastGlossFocus = null;

  const GLOSS_NOTE =
    '<p class="gloss-note">Este glosario explica términos y orienta la búsqueda; no es un diagnóstico. ' +
    "Si el malestar es intenso, dura varios días o empeora, consulta a un profesional de la salud.</p>";

  function renderGlosario() {
    const tokens = norm(el.qSintoma.value.trim()).split(/\s+/).filter(Boolean);
    const list = SINTOMAS.filter((s) => {
      if (!tokens.length) return true;
      const words = norm([s.nombre, ...s.alias, s.definicion].join(" "))
        .split(/[^a-z0-9]+/)
        .filter(Boolean);
      return tokens.every((t) => words.some((w) => w === t || (t.length >= 4 && w.startsWith(t))));
    });

    if (!list.length) {
      el.glosList.innerHTML = `<div class="gloss-empty">
        <p class="empty-mark">✽</p>
        <h3>Sin coincidencias</h3>
        <p>Prueba con otra palabra, como «tos», «dolor» o «piel».</p>
      </div>` + GLOSS_NOTE;
      return;
    }

    const groups = GRUPOS_SINTOMAS
      .map((grupo) => [grupo, list.filter((s) => s.grupo === grupo)])
      .filter(([, items]) => items.length);

    el.glosList.innerHTML = groups
      .map(([grupo, items]) => {
        const gid = "grupo-" + norm(grupo).replace(/[^a-z0-9]+/g, "-");
        return `<section class="gloss-group" aria-labelledby="${gid}">
          <h3 id="${gid}">${esc(grupo)}<span class="gloss-count">${items.length}</span></h3>
          <div class="sintoma-lista">
            ${items
              .map((s) => {
                const n = sintomaNums.get(s.id) ? sintomaNums.get(s.id).size : 0;
                return `<button class="sintoma" type="button" data-sintoma="${esc(s.id)}">
                  <span class="sintoma-top">
                    <span class="sintoma-nombre">${esc(s.nombre)}</span>
                    <span class="sintoma-count">${n} ${n === 1 ? "planta" : "plantas"}</span>
                  </span>
                  <span class="sintoma-def">${esc(s.definicion)}</span>
                  ${s.alias.length ? `<span class="sintoma-alias">También: ${esc(s.alias.join(" · "))}</span>` : ""}
                  <span class="sintoma-go">Ver plantas →</span>
                </button>`;
              })
              .join("")}
          </div>
        </section>`;
      })
      .join("") + GLOSS_NOTE;
  }

  function openGlosario() {
    if (!el.glosario || !SINTOMAS.length) return;
    lastGlossFocus = document.activeElement;
    el.qSintoma.value = "";
    renderGlosario();
    el.glosario.hidden = false;
    el.glosario.querySelector(".sheet").scrollTop = 0;
    el.glosList.scrollTop = 0;
    document.body.style.overflow = "hidden";
    document.querySelectorAll("[data-glosario]").forEach((b) => b.setAttribute("aria-expanded", "true"));
    el.glosario.querySelector(".close").focus({ preventScroll: true });
  }

  function closeGlosario() {
    if (!el.glosario || el.glosario.hidden) return;
    el.glosario.hidden = true;
    document.querySelectorAll("[data-glosario]").forEach((b) => b.setAttribute("aria-expanded", "false"));
    if (el.modal.hidden) document.body.style.overflow = "";
    if (lastGlossFocus && lastGlossFocus.isConnected) lastGlossFocus.focus();
    lastGlossFocus = null;
  }

  function aplicarSintoma(id) {
    const s = SINTOMA_BY_ID.get(id);
    if (!s) return;
    closeGlosario();
    state.sintoma = id;
    state.q = "";
    state.cats.clear();
    state.onlyFav = false;
    el.q.value = "";
    el.clear.hidden = true;
    el.favToggle.setAttribute("aria-pressed", "false");
    el.chips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", "false"));
    render();
    const target = document.querySelector("#filtro-sintoma");
    const header = document.querySelector(".topbar");
    if (target) {
      // El aviso queda justo bajo la barra superior fija.
      const offset = (header ? header.getBoundingClientRect().height : 0) + 10;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }

  function quitarSintoma() {
    state.sintoma = null;
    render();
  }

  document.querySelectorAll("[data-glosario]").forEach((btn) => btn.addEventListener("click", openGlosario));

  el.glosario.addEventListener("click", (e) => {
    if (e.target.closest("[data-glosario-close]")) return closeGlosario();
    const item = e.target.closest("[data-sintoma]");
    if (item) aplicarSintoma(item.dataset.sintoma);
  });

  el.qSintoma.addEventListener("input", () => {
    renderGlosario();
    el.glosList.scrollTop = 0;
  });
  el.filtroQuitar.addEventListener("click", quitarSintoma);

  el.sort.addEventListener("change", () => {
    state.sort = el.sort.value;
    render();
  });

  el.favToggle.addEventListener("click", () => {
    state.onlyFav = !state.onlyFav;
    el.favToggle.setAttribute("aria-pressed", state.onlyFav ? "true" : "false");
    render();
  });

  el.random.addEventListener("click", () => {
    const list = visible().list;
    const pool = list.length ? list : PLANTS;
    openDetail(pool[Math.floor(Math.random() * pool.length)].num);
  });

  /* ------------------------------------------------------------- filter */
  function score(p, tokens) {
    let total = 0;
    for (const t of tokens) {
      let s = 0;
      if (p._name.startsWith(t)) s = 140;
      else if (p._name.includes(t)) s = 110;
      else if (p._aliases.some((a) => a.startsWith(t))) s = 90;
      else if (p._aliases.some((a) => a.includes(t))) s = 70;
      else if (p._sci.includes(t)) s = 60;
      else if (p._words.has(t)) s = 34;
      else if (t.length >= 3 && [...p._words].some((w) => w.startsWith(t))) s = 26;
      else if (t.length >= 5 && p._hay.includes(t)) s = 12;
      if (!s) return -1;
      total += s;
    }
    return total;
  }

  function visible() {
    const tokens = norm(state.q).split(/\s+/).filter(Boolean);
    let list = PLANTS.filter((p) => {
      if (state.onlyFav && !favs.has(p.num)) return false;
      if (state.cats.size && !p.categorias.some((c) => state.cats.has(c))) return false;
      if (state.sintoma) {
        const nums = sintomaNums.get(state.sintoma);
        if (!nums || !nums.has(p.num)) return false;
      }
      return true;
    });

    if (tokens.length) {
      list = list
        .map((p) => ({ p, s: score(p, tokens) }))
        .filter((x) => x.s >= 0)
        .sort((a, b) => b.s - a.s || a.p.num - b.p.num)
        .map((x) => x.p);
    } else {
      const cmp =
        state.sort === "name"
          ? (a, b) => a.nombre.localeCompare(b.nombre, "es")
          : state.sort === "cat"
          ? (a, b) => (a.categorias[0] || "zzz").localeCompare(b.categorias[0] || "zzz", "es") || a.num - b.num
          : (a, b) => a.num - b.num;
      list = list.slice().sort(cmp);
    }
    return { list, tokens };
  }

  /* -------------------------------------------------------------- render */
  function snippet(p) {
    let s = p.indicaciones || p.usos;
    s = s.replace(/^a\)\s*uso interno:\s*/i, "").replace(/^b\)\s*uso externo:\s*/i, "");
    s = s.replace(/\s*[ab]\)\s*uso (interno|externo):\s*/gi, " · ");
    return cap(s);
  }

  function render() {
    const { list, tokens } = visible();
    const sintoma = state.sintoma ? SINTOMA_BY_ID.get(state.sintoma) : null;
    const totalSintoma = sintoma ? sintomaNums.get(sintoma.id).size : 0;

    if (sintoma && (tokens.length || state.cats.size || state.onlyFav)) {
      el.count.textContent = `${list.length} de ${totalSintoma} hierbas para «${sintoma.nombre}»`;
    } else if (sintoma) {
      el.count.textContent = `${totalSintoma} ${totalSintoma === 1 ? "hierba" : "hierbas"} para «${sintoma.nombre}»`;
    } else {
      el.count.textContent =
        list.length === PLANTS.length
          ? `${PLANTS.length} hierbas`
          : `${list.length} de ${PLANTS.length} hierbas`;
    }

    if (sintoma) {
      el.filtro.hidden = false;
      el.filtroNombre.textContent = sintoma.nombre;
    } else {
      el.filtro.hidden = true;
    }

    el.grid.innerHTML = list
      .map((p) => {
        const isFav = favs.has(p.num);
        return `<article class="card" data-num="${p.num}" tabindex="0" role="button" aria-label="${esc(p.nombre)}. ${esc(p.cientifico)}">
          <div class="thumb">
            <img src="${esc(p.imagen)}" alt="${esc(p.nombre)}" loading="lazy" decoding="async">
            <span class="num">${p.num}</span>
            <button class="fav${isFav ? " is-fav" : ""}" type="button" data-fav="${p.num}" aria-label="${isFav ? "Quitar de guardadas" : "Guardar"} ${esc(p.nombre)}" aria-pressed="${isFav}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9Z"/></svg>
            </button>
          </div>
          <div class="card-body">
            <h3>${esc(p.nombre)}</h3>
            <p class="sci">${esc(p.cientifico)}</p>
            <p class="snippet">${esc(snippet(p))}</p>
            <div class="tags">${p.categorias.slice(0, 2).map((c) => `<span class="tag">${esc(c)}</span>`).join("")}</div>
          </div>
        </article>`;
      })
      .join("");

    el.empty.hidden = list.length > 0;
    el.grid.hidden = list.length === 0;

    el.favCount.hidden = favs.size === 0;
    el.favCount.textContent = favs.size;
  }

  /* ------------------------------------------------------------ fav/click */
  function toggleFav(num, ev) {
    if (ev) ev.stopPropagation();
    if (favs.has(num)) favs.delete(num);
    else favs.add(num);
    saveFavs();
    render();
    if (!el.modal.hidden) updateSheetFav(num);
  }

  el.grid.addEventListener("click", (e) => {
    const favBtn = e.target.closest("[data-fav]");
    if (favBtn) return toggleFav(+favBtn.dataset.fav, e);
    const card = e.target.closest(".card");
    if (card) openDetail(+card.dataset.num);
  });

  el.grid.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (e.target.closest("button")) return;
    const card = e.target.closest(".card");
    if (!card) return;
    e.preventDefault();
    openDetail(+card.dataset.num);
  });

  /* --------------------------------------------------------------- modal */
  let lastFocus = null;
  let current = null;
  let fotoIndex = 0;

  function openDetail(num) {
    const target = `#planta-${num}`;
    if (location.hash !== target) {
      if (!history.state || history.state.level == null) {
        history.replaceState({ hierbas: true, level: 0 }, "", location.pathname + location.search);
      }
      const level = history.state.level || 0;
      history.pushState({ hierbas: true, level: level + 1 }, "", target);
    }
    show(num);
  }

  function closeDetail() {
    const level = (history.state && history.state.level) || 0;
    if (level > 0) {
      history.go(-level);
      return;
    }
    if (location.hash) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    hide();
  }

  function hide() {
    el.modal.hidden = true;
    document.body.style.overflow = "";
    current = null;
    if (lastFocus && lastFocus.isConnected) lastFocus.focus();
    lastFocus = null;
  }

  function fmtUsos(text) {
    return esc(text)
      .replace(/([ab])\)\s*uso (interno|externo):/gi, (m, letter, kind) => `<strong>Uso ${kind.toLowerCase()}:</strong>`)
      .replace(/SE USA EN EMPLASTOS:/g, "<strong>Se usa en emplastos:</strong>");
  }

  function licenciaHtml(lic) {
    if (!lic) return "";
    const txt = esc(lic);
    if (/cc0/i.test(lic)) {
      return `<a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">${txt}</a>`;
    }
    const m = lic.match(/CC BY(-SA)?(?:\s+([\d.]+))?/i);
    if (m) {
      const kind = m[1] ? "by-sa" : "by";
      return `<a href="https://creativecommons.org/licenses/${kind}/${m[2] || "4.0"}/" target="_blank" rel="noopener noreferrer">${txt}</a>`;
    }
    return txt;
  }

  function creditHtml(f) {
    if (!f) return "";
    const bits = [];
    if (f.nota) bits.push(esc(f.nota));
    bits.push(esc(f.autor || "Autor desconocido"));
    if (f.fuente) {
      bits.push(
        f.enlace
          ? `<a href="${esc(f.enlace)}" target="_blank" rel="noopener noreferrer">${esc(f.fuente)}</a>`
          : esc(f.fuente)
      );
    }
    if (f.lic) bits.push(licenciaHtml(f.lic));
    return `<span class="photo-label">Foto:</span> ${bits.join(" · ")}`;
  }

  function show(num) {
    const p = BY_NUM.get(num);
    if (!p) return;
    if (!current) lastFocus = document.activeElement;
    current = p;

    const list = visible().list;
    const idx = list.findIndex((x) => x.num === num);
    const pool = idx === -1 ? PLANTS : list;
    const pos = idx === -1 ? PLANTS.findIndex((x) => x.num === num) : idx;
    const prev = pool[pos - 1];
    const next = pool[pos + 1];

    const isFav = favs.has(num);
    const otrosNombres = p.alias.slice(1);
    const usedNotes = p.efectos_lista.filter((e) => e.n != null);
    const notas = [...new Set(usedNotes.map((e) => e.n))].sort((a, b) => a - b);

    const mht = p.mht && p.mht.secciones && p.mht.secciones.length ? p.mht : null;
    const mhtPages = mht
      ? mht.paginas.length > 1
        ? `págs. ${mht.paginas[0]}–${mht.paginas[mht.paginas.length - 1]}`
        : `pág. ${mht.paginas[0]}`
      : "";

    const fotos = Array.isArray(p.fotos) && p.fotos.length
      ? p.fotos
      : p.imagen
        ? [{ src: p.imagen, autor: "", lic: "", fuente: "", enlace: "" }]
        : [];
    const foto = fotos[0] || { src: "", autor: "", lic: "", fuente: "", enlace: "" };
    const tieneGaleria = fotos.length > 1;
    const tieneCredito = !!(foto.autor || foto.fuente || foto.lic);
    const altFoto = fotos.length > 1 ? `${p.nombre} — foto 1 de ${fotos.length}` : p.nombre;
    const fotosHtml = fotos
      .map(
        (f, i) => `<button type="button" class="photo-thumb${i === 0 ? " is-active" : ""}" data-foto="${i}" aria-label="Ver foto ${i + 1} de ${fotos.length}" aria-current="${i === 0 ? "true" : "false"}">
          <img src="${esc(f.src)}" alt="" decoding="async">
        </button>`
      )
      .join("");
    fotoIndex = 0;

    el.sheet.innerHTML = `
      <div class="sheet-hero">
        <img id="foto-actual" src="${esc(foto.src)}" alt="${esc(altFoto)}" decoding="async" fetchpriority="high">
        ${
          tieneGaleria
            ? `<button class="photo-nav prev" type="button" data-foto-nav="-1" aria-label="Foto anterior">‹</button>
               <button class="photo-nav next" type="button" data-foto-nav="1" aria-label="Foto siguiente">›</button>
               <span class="photo-counter" id="foto-contador" aria-hidden="true">1 / ${fotos.length}</span>`
            : ""
        }
        <span class="stamp">${p.num} · ${p.paginas.length > 1 ? "págs. " + p.paginas.join("–") : "pág. " + p.pagina}</span>
      </div>
      ${
        tieneGaleria || tieneCredito
          ? `<div class="photo-bar">
              ${tieneGaleria ? `<div class="photo-thumbs" role="group" aria-label="Fotografías de ${esc(p.nombre)}">${fotosHtml}</div>` : ""}
              <p class="photo-credit" id="foto-credito" aria-live="polite">${creditHtml(foto)}</p>
            </div>`
          : ""
      }
      <div class="sheet-body">
        <p class="eyebrow">Planta ${p.num} de ${PLANTS.length}</p>
        <h2 id="sheet-title">${esc(p.nombre)}</h2>
        <p class="sci">${esc(p.cientifico)}</p>
        ${otrosNombres.length ? `<p class="aliases"><b>También llamada:</b> ${esc(otrosNombres.join(", "))}</p>` : ""}

        <div class="meta">
          ${p.partes ? `<span class="pill"><b>Partes usadas:</b> ${esc(p.partes)}</span>` : ""}
          <span class="pill"><b>Libro:</b> ${p.paginas.length > 1 ? "págs. " + p.paginas.join("–") : "pág. " + p.pagina}</span>
          ${p.categorias.map((c) => `<span class="pill">${esc(c)}</span>`).join("")}
        </div>

        <section class="section">
          <h4>Usos tradicionales y preparación</h4>
          <p>${fmtUsos(p.usos)}</p>
        </section>

        ${
          p.efectos_lista.length
            ? `<section class="section">
                <h4>Efectos</h4>
                <div class="chip-list">
                  ${p.efectos_lista
                    .map((e) => `<span class="effect">${esc(cap(e.t))}${e.n ? `<sup>${e.n}</sup>` : ""}</span>`)
                    .join("")}
                </div>
                ${
                  notas.length
                    ? `<div class="glossary">${notas
                        .map((n) => `<div><span>${n}</span><span>${esc(p.notas[n] || "")}</span></div>`)
                        .join("")}</div>`
                    : ""
                }
              </section>`
            : ""
        }

        ${
          p.precauciones
            ? `<section class="warn">
                <h4>Precauciones</h4>
                <p>${esc(cap(p.precauciones))}</p>
              </section>`
            : ""
        }

        ${
          p.otros
            ? `<section class="section">
                <h4>Otros antecedentes</h4>
                <p>${esc(cap(p.otros))}</p>
              </section>`
            : ""
        }

        ${
          mht
            ? `<details class="mht">
                <summary>
                  <span class="mht-label">Monografía MHT 2010</span>
                  <span class="mht-pages">${mhtPages}</span>
                </summary>
                <div class="mht-body">
                  <p class="mht-src">Medicina Herbal Tradicional, Ministerio de Salud de Chile (2010) · ${mhtPages}. Texto literal del libro.</p>
                  ${mht.secciones
                    .map(
                      (s) => `<div class="mht-item">
                        ${s.sub ? `<p class="mht-sub">${esc(s.sub)}</p>` : ""}
                        <h5>${esc(s.t)}</h5>
                        <p>${esc(cap(s.x))}</p>
                      </div>`
                    )
                    .join("")}
                </div>
              </details>`
            : ""
        }

        <p class="disclaimer">Información de carácter tradicional y educativo. Usos y preparaciones: «103 Hierbas Medicinales» (FUCOA, 2022). Monografías: «Medicina Herbal Tradicional» (MINSAL, 2010). No reemplaza la consulta médica ni el tratamiento indicado por un profesional de la salud.</p>

        <nav class="pager">
          <button type="button" data-go="${prev ? prev.num : ""}" ${prev ? "" : "disabled"}>
            ← <span>${prev ? esc(prev.nombre) : "Inicio"}</span>
          </button>
          <button type="button" data-go="${next ? next.num : ""}" ${next ? "" : "disabled"}>
            <span>${next ? esc(next.nombre) : "Fin"}</span> →
          </button>
        </nav>
      </div>

      <button class="sheet-fav${isFav ? " is-fav" : ""}" type="button" data-fav="${p.num}" aria-pressed="${isFav}" aria-label="${isFav ? "Quitar de guardadas" : "Guardar"}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9Z"/></svg>
      </button>
    `;

    el.modal.hidden = false;
    document.body.style.overflow = "hidden";
    el.modal.querySelector(".sheet").scrollTop = 0;
    el.modal.querySelector(".close").focus({ preventScroll: true });
  }

  function setFoto(index) {
    if (!current) return;
    const fotos = Array.isArray(current.fotos) ? current.fotos : [];
    if (!fotos.length) return;
    fotoIndex = Math.max(0, Math.min(fotos.length - 1, index));
    const f = fotos[fotoIndex];
    const img = el.modal.querySelector("#foto-actual");
    if (img) {
      img.src = f.src;
      img.alt = fotos.length > 1 ? `${current.nombre} — foto ${fotoIndex + 1} de ${fotos.length}` : current.nombre;
    }
    const counter = el.modal.querySelector("#foto-contador");
    if (counter) counter.textContent = `${fotoIndex + 1} / ${fotos.length}`;
    const credit = el.modal.querySelector("#foto-credito");
    if (credit) credit.innerHTML = creditHtml(f);
    el.modal.querySelectorAll("[data-foto]").forEach((btn) => {
      const active = +btn.dataset.foto === fotoIndex;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-current", active ? "true" : "false");
    });
  }

  function moveFoto(delta) {
    if (!current) return;
    const fotos = Array.isArray(current.fotos) ? current.fotos : [];
    if (fotos.length < 2) return;
    setFoto((fotoIndex + delta + fotos.length) % fotos.length);
  }

  function updateSheetFav(num) {
    const btn = el.modal.querySelector(".sheet-fav");
    if (!btn) return;
    const isFav = favs.has(num);
    btn.classList.toggle("is-fav", isFav);
    btn.setAttribute("aria-pressed", String(isFav));
  }

  el.modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) return closeDetail();
    const thumb = e.target.closest("[data-foto]");
    if (thumb) return setFoto(+thumb.dataset.foto);
    const nav = e.target.closest("[data-foto-nav]");
    if (nav) return moveFoto(+nav.dataset.fotoNav);
    const favBtn = e.target.closest("[data-fav]");
    if (favBtn) return toggleFav(+favBtn.dataset.fav, e);
    const go = e.target.closest("[data-go]");
    if (go && go.dataset.go) openDetail(+go.dataset.go);
  });

  let touchX = null;
  el.modal.addEventListener(
    "touchstart",
    (e) => {
      if (e.target.closest("button")) return;
      if (e.target.closest(".sheet-hero") && e.touches.length === 1) touchX = e.touches[0].clientX;
    },
    { passive: true }
  );
  el.modal.addEventListener(
    "touchend",
    (e) => {
      if (touchX == null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 45) moveFoto(dx > 0 ? -1 : 1);
    },
    { passive: true }
  );
  el.modal.addEventListener("touchcancel", () => (touchX = null), { passive: true });

  /* ---------------------------------------------------------------- keys */
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);

    if (!el.glosario.hidden) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeGlosario();
        return;
      }
      if (e.key === "/" && document.activeElement !== el.qSintoma) {
        e.preventDefault();
        el.qSintoma.focus();
        el.qSintoma.select();
        return;
      }
      return;
    }

    if (e.key === "/" && !typing) {
      e.preventDefault();
      el.q.focus();
      el.q.select();
      return;
    }
    if (e.key === "Escape") {
      if (!el.modal.hidden) closeDetail();
      else if (typing) document.activeElement.blur();
      return;
    }
    if (el.modal.hidden) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const btns = el.modal.querySelectorAll(".pager button");
      const target = e.key === "ArrowRight" ? btns[1] : btns[0];
      if (target && !target.disabled) target.click();
    }
  });

  /* --------------------------------------------------------------- route */
  function route() {
    const m = location.hash.match(/^#planta-(\d+)/);
    if (m && BY_NUM.has(+m[1])) show(+m[1]);
    else if (!el.modal.hidden) hide();
  }

  window.addEventListener("hashchange", route);
  window.addEventListener("popstate", route);

  /* El APK usa este puente para que «Atrás» cierre la ficha antes de salir. */
  window.hierbasBack = () => {
    if (!el.glosario.hidden) {
      closeGlosario();
      return true;
    }
    if (el.modal.hidden) return false;
    closeDetail();
    return true;
  };

  window.addEventListener("beforeprint", () => {
    document.querySelectorAll("details.mht").forEach((d) => (d.open = true));
  });

  render();
  route();
})();
