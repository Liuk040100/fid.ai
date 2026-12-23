(function () {
  'use strict';

  var url = (window.FIDAI_CONFIG && window.FIDAI_CONFIG.BOOKING_URL) || '';
  if (url && url.charAt(0) !== '#') {
    document.querySelectorAll('[data-booking-link]').forEach(function (link) { link.href = url; });
  }

  document.querySelectorAll('[data-anno]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  var menu = document.querySelector('.menu');
  if (menu) {
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.open = false; });
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
    });
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.open = false; });
  }

  /* Un collegamento che punta dentro una voce chiusa la apre. */
  function apriBersaglio() {
    var id = decodeURIComponent(location.hash.slice(1));
    var el = id && document.getElementById(id);
    var voce = el && el.closest('details:not(.menu)');
    if (!voce) return;
    if (!voce.open) { voce.open = true; el.scrollIntoView(); }
  }
  apriBersaglio();
  window.addEventListener('hashchange', apriBersaglio);

  /* La prova nella pagina iniziale. */
  var prova = document.querySelector('.prova');
  if (!prova) return;
  var annuncio = prova.querySelector('[role="status"]');
  var scelte = prova.querySelectorAll('.scelte button');

  /* L'altezza non diminuisce mentre si prova: la pagina sotto resta ferma. */
  var casi = prova.querySelector('.casi');
  function ferma() { casi.style.minHeight = casi.offsetHeight + 'px'; }
  window.addEventListener('resize', function () { casi.style.minHeight = ''; });

  function azzera(caso) {
    var box = caso.querySelector('.preparata');
    if (!box) return;
    box.classList.remove('inviata');
    chiudiCorrezione(box, box.dataset.testo);
  }

  function chiudiCorrezione(box, testo) {
    var campo = box.querySelector('.correzione');
    var corpo = box.querySelector('.corpo-bozza');
    if (campo) campo.remove();
    corpo.textContent = testo;
    corpo.hidden = false;
    box.querySelector('.correggi').hidden = false;
  }

  prova.querySelectorAll('.preparata').forEach(function (box) {
    var corpo = box.querySelector('.corpo-bozza');
    box.dataset.testo = corpo.textContent;

    box.querySelector('.correggi').addEventListener('click', function () {
      ferma();
      var campo = document.createElement('textarea');
      campo.className = 'correzione';
      campo.rows = 4;
      campo.maxLength = 240;
      campo.value = corpo.textContent;
      campo.setAttribute('aria-label', 'Correggi la bozza');
      corpo.hidden = true;
      corpo.after(campo);
      this.hidden = true;
      campo.focus();
    });

    box.querySelector('.approva').addEventListener('click', function () {
      ferma();
      var campo = box.querySelector('.correzione');
      chiudiCorrezione(box, (campo && campo.value.trim()) || corpo.textContent);
      box.classList.add('inviata');
      annuncio.textContent = 'Risposta approvata. ' + box.nextElementSibling.textContent.trim().replace(/\s+/g, ' ');
      var attivo = prova.querySelector('.scelte [aria-pressed="true"]');
      if (attivo) attivo.focus({ preventScroll: true });
    });
  });

  scelte.forEach(function (bottone) {
    bottone.addEventListener('click', function () {
      scelte.forEach(function (b) { b.setAttribute('aria-pressed', String(b === bottone)); });
      annuncio.textContent = '';
      casi.style.minHeight = '';
      prova.querySelectorAll('.caso').forEach(function (caso) {
        var scelto = caso.id === bottone.dataset.caso;
        caso.classList.toggle('attivo', scelto);
        if (scelto) azzera(caso);
      });
    });
  });
}());
