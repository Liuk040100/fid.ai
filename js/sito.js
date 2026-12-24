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

  /* Il telefono di «Come funziona»: ogni scena appartiene a uno dei tre passaggi. */
  (function () {
    var gesto = document.querySelector('.gesto');
    if (!gesto) return;
    var telefono = gesto.querySelector('.telefono');
    var passi = gesto.querySelectorAll('.filo li');
    var parti = telefono.querySelectorAll('[data-parte]');
    var ferma = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var scene = {
      inizio: { passo: 0, parti: [], poi: 'scrive', dopo: 500 },
      scrive: { passo: 1, parti: ['domanda'], poi: 'prepara', dopo: 2600 },
      prepara: { passo: 2, parti: ['domanda', 'attesa'], poi: 'bozza', dopo: 1600 },
      bozza: { passo: 2, parti: ['domanda', 'bozza'], poi: 'tocco', dopo: 5200 },
      tocco: { passo: 3, parti: ['domanda', 'bozza'], poi: 'inviata', dopo: 800 },
      inviata: { passo: 3, parti: ['domanda', 'risposta'] }
    };
    var adesso, timer, inCorso = false, partito = false;
    var titoli = [].map.call(passi, function (li) { return li.querySelector('h3').textContent; });

    var comando = document.createElement('button');
    comando.type = 'button';
    comando.className = 'comando';
    if (!ferma) telefono.append(comando);

    function vai(nome) {
      var s = scene[nome];
      clearTimeout(timer);
      adesso = nome;
      telefono.dataset.scena = nome;
      parti.forEach(function (p) { p.classList.toggle('si', s.parti.indexOf(p.dataset.parte) > -1); });
      passi.forEach(function (li, i) {
        li.classList.toggle('fatto', i + 1 < s.passo);
        li.classList.toggle('attivo', i + 1 === s.passo);
      });
      telefono.querySelector('.ora').textContent = nome === 'inviata' ? '10:16' : '10:14';
      telefono.querySelector('.passo-ora').textContent = s.passo ? s.passo + '. ' + titoli[s.passo - 1] : 'Come funziona';
      if (!s.poi) inCorso = false;
      if (inCorso) timer = setTimeout(function () { vai(s.poi); }, s.dopo);
      comando.textContent = inCorso ? 'Ferma' : (s.poi ? 'Riprendi' : 'Rivedi');
    }
    function scegli(nome, continua) {
      partito = true;
      inCorso = Boolean(continua);
      vai(nome);
    }

    comando.addEventListener('click', function () {
      if (inCorso) scegli(adesso);
      else scegli(scene[adesso].poi ? adesso : 'inizio', true);
    });
    telefono.querySelector('.manda').addEventListener('click', function () { scegli('tocco', true); });
    passi.forEach(function (li, i) {
      var h = li.querySelector('h3');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'passo';
      b.textContent = titoli[i];
      h.textContent = '';
      h.append(b);
      var linea = document.createElement('span');
      linea.className = 'avanza';
      li.append(linea);
      li.addEventListener('click', function () {
        scegli(['scrive', 'bozza', 'inviata'][i]);
        telefono.scrollIntoView({ block: 'nearest', behavior: ferma ? 'auto' : 'smooth' });
      });
    });

    gesto.classList.add('filmato');
    if (ferma || !('IntersectionObserver' in window)) { scegli('bozza'); return; }
    vai('inizio');
    new IntersectionObserver(function (viste, occhio) {
      if (!viste[0].isIntersecting) return;
      occhio.disconnect();
      if (!partito) scegli('inizio', true);
    }, { threshold: 0.5 }).observe(telefono.querySelector('.cornice'));
  }());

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
