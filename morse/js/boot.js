/*
 * Morse paso a paso · Arranque
 */
(function () {
  'use strict';

  if (window.MorseApp && typeof window.MorseApp.init === 'function') {
    window.MorseApp.init();
  } else {
    const main = document.getElementById('main');
    if (main) {
      main.innerHTML = '<p style="padding:2rem;font-family:sans-serif">No se pudo iniciar la app. Recarga la página.</p>';
    }
  }
})();
