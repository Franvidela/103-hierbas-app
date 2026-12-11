/*
 * Señario · LSCh paso a paso
 * Arranque, ajustes, accesibilidad y navegación.
 */
(function () {
  "use strict";

  var $ = SEN.$, $$ = SEN.$$;
  var modal = $("#settings-modal");
  var lastFocus = null;

  function updateSettingsUI() {
    var a = SEN.state.ajustes;
    $$("[data-texto]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-texto") === a.texto));
    });
    var contrast = $("#set-contraste");
    if (contrast) contrast.checked = !!a.contraste;
    var motion = $("#set-movimiento");
    if (motion) motion.checked = !!a.movimiento;

    var s = SEN.stats();
    var summary = $("#progreso-resumen");
    if (summary) {
      summary.textContent = s.leccionesCompletadas
        ? s.leccionesCompletadas + " de " + s.totalLecciones + " lecciones · " + s.estrellas + " estrellas · " +
          SEN.fmt(s.vistas) + " señas vistas · racha de " + s.racha + (s.racha === 1 ? " día." : " días.")
        : "Aún no hay progreso guardado.";
    }
  }

  function openSettings() {
    if (!modal) return;
    lastFocus = document.activeElement;
    updateSettingsUI();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(function () {
      var first = modal.querySelector("button, [href], input");
      if (first) first.focus();
    }, 30);
  }

  function closeSettings() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") {
      try { lastFocus.focus(); } catch (e) { /* nada */ }
    }
  }

  function focusable() {
    return $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', modal)
      .filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  }

  if (modal) {
    modal.addEventListener("click", function (e) {
      var closer = e.target.closest ? e.target.closest("[data-close-settings]") : null;
      if (closer) closeSettings();
    });
  }

  document.addEventListener("click", function (e) {
    var settings = e.target.closest ? e.target.closest("[data-open-settings]") : null;
    if (settings) {
      e.preventDefault();
      openSettings();
      return;
    }

    var link = e.target.closest ? e.target.closest('a[href^="#/"]') : null;
    if (link && link.getAttribute("href") === location.hash) {
      e.preventDefault();
      SEN.render();
      try { window.scrollTo(0, 0); } catch (err) { /* nada */ }
    }
  });

  document.addEventListener("keydown", function (e) {
    if (!modal || modal.hidden) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeSettings();
      return;
    }

    if (e.key !== "Tab") return;
    var items = focusable();
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  var settingsBtn = $("#settings-btn");
  if (settingsBtn) settingsBtn.addEventListener("click", openSettings);

  var skip = $(".skip-link");
  if (skip) skip.addEventListener("click", function (e) {
    e.preventDefault();
    var main = $("#main");
    if (!main) return;
    try { main.focus({ preventScroll: true }); } catch (err) { main.focus(); }
    main.scrollIntoView({ block: "start", behavior: "auto" });
  });

  $$("[data-texto]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      SEN.setSetting("texto", btn.getAttribute("data-texto") === "grande" ? "grande" : "normal");
      updateSettingsUI();
    });
  });

  var contrast = $("#set-contraste");
  if (contrast) contrast.addEventListener("change", function () {
    SEN.setSetting("contraste", contrast.checked);
  });

  var motion = $("#set-movimiento");
  if (motion) motion.addEventListener("change", function () {
    SEN.setSetting("movimiento", motion.checked);
  });

  var reset = $("#reset-progress");
  if (reset) reset.addEventListener("click", function () {
    var ok = window.confirm("¿Borrar todo tu progreso?\n\nSe eliminarán las lecciones, estrellas, señas vistas, favoritas y la racha de este dispositivo. Esta acción no se puede deshacer.");
    if (!ok) return;
    try {
      localStorage.removeItem(SEN.KEY);
      localStorage.removeItem(SEN.OLD_KEY);
    } catch (e) { /* modo privado */ }
    try {
      sessionStorage.removeItem("senario.aviso.migracion");
    } catch (e) { /* nada */ }
    window.location.reload();
  });

  SEN.applySettings();

  if (SEN.state.migrado) {
    setTimeout(function () {
      SEN.toast("Recuperamos tu progreso de la versión anterior de Señario.");
    }, 700);
    // Aviso único: la migración ya está hecha y no debe repetirse en cada apertura.
    SEN.state.migrado = false;
    SEN.save();
  }

  SEN.start();
})();
