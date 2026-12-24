(function () {
  'use strict';

  var url = (window.FIDAI_CONFIG && window.FIDAI_CONFIG.BOOKING_URL) || '';
  if (url && url.charAt(0) !== '#') {
    document.querySelectorAll('[data-booking-link]').forEach(function (link) { link.href = url; });
  }

  document.querySelectorAll('[data-anno]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Un collegamento che punta dentro una voce chiusa la apre. */
  function apriBersaglio() {
    var id = decodeURIComponent(location.hash.slice(1));
    var el = id && document.getElementById(id);
    var voce = el && el.closest('details');
    if (!voce) return;
    if (!voce.open) { voce.open = true; el.scrollIntoView(); }
  }
  apriBersaglio();
  window.addEventListener('hashchange', apriBersaglio);

  /* La bozza da provare nella pagina iniziale. */
  document.querySelectorAll('.bozza').forEach(function (bozza) {
    var corpo = bozza.querySelector('.corpo-bozza');
    var correggi = bozza.querySelector('.correggi');
    var partita = bozza.querySelector('.partita');

    correggi.addEventListener('click', function () {
      var campo = document.createElement('textarea');
      campo.className = 'correzione';
      campo.rows = 3;
      campo.maxLength = 240;
      campo.value = corpo.textContent;
      campo.setAttribute('aria-label', 'Correggi la bozza');
      corpo.hidden = true;
      corpo.after(campo);
      correggi.hidden = true;
      campo.focus();
    });

    bozza.querySelector('.approva').addEventListener('click', function () {
      var campo = bozza.querySelector('.correzione');
      if (campo) {
        corpo.textContent = campo.value.trim() || corpo.textContent;
        campo.remove();
        corpo.hidden = false;
      }
      bozza.classList.add('inviata');
      partita.textContent = partita.dataset.testo;
      partita.focus({ preventScroll: true });
    });
  });
}());
