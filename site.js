// KLEIN TECH-INNOVATION — interactions du site
(function () {
  var WA = '237697928195', MAIL = 'contact@kleintechinnovation.com';

  // Menu mobile
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('menu');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    });
  }

  // Galerie de la fiche plan
  var vue = document.getElementById('vue');
  document.querySelectorAll('.thumbs button').forEach(function (b) {
    b.addEventListener('click', function () {
      vue.src = b.getAttribute('data-full');
      document.querySelectorAll('.thumbs button').forEach(function (x) { x.removeAttribute('aria-current'); });
      b.setAttribute('aria-current', 'true');
    });
  });

  // Filtres et tri de la boutique
  var cat = document.getElementById('catalogue');
  if (cat) {
    var filtre = 'all', tri = document.getElementById('tri'), vide = document.getElementById('vide');
    var items = Array.prototype.slice.call(cat.querySelectorAll('.prod'));
    var surMesure = document.getElementById('sur-mesure');
    function maj() {
      var vis = items.filter(function (el) {
        var ok = filtre === 'all' || el.getAttribute('data-cat') === filtre;
        el.hidden = !ok; return ok;
      });
      var t = tri.value, ordre = items.slice();
      if (t !== 'def') ordre.sort(function (a, b) {
        var d = (+a.getAttribute('data-price')) - (+b.getAttribute('data-price'));
        return t === 'asc' ? d : -d;
      });
      ordre.forEach(function (el) { cat.insertBefore(el, surMesure); });
      vide.hidden = vis.length > 0;
    }
    document.querySelectorAll('.fbtn').forEach(function (b) {
      b.addEventListener('click', function () {
        filtre = b.getAttribute('data-f');
        document.querySelectorAll('.fbtn').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        maj();
      });
    });
    tri.addEventListener('change', maj);
  }

  // Formulaire de devis → WhatsApp ou e-mail
  var form = document.getElementById('devis');
  if (form) {
    var via = 'wa';
    form.querySelectorAll('button[type=submit]').forEach(function (b) {
      b.addEventListener('click', function () { via = b.getAttribute('data-via'); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, err = document.getElementById('err');
      if (!f.nom.value.trim() || !f.projet.value.trim()) { err.hidden = false; (f.nom.value.trim() ? f.projet : f.nom).focus(); return; }
      err.hidden = true;
      var txt = 'Bonjour KLEIN TECH-INNOVATION,\n\n' +
        'Nom : ' + f.nom.value.trim() + '\n' +
        (f.pays.value.trim() ? 'Pays de résidence : ' + f.pays.value.trim() + '\n' : '') +
        (f.tel.value.trim() ? 'Téléphone / WhatsApp : ' + f.tel.value.trim() + '\n' : '') +
        'Besoin : ' + f.besoin.value + '\n\n' + f.projet.value.trim();
      if (via === 'mail') {
        location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Demande de devis — ' + f.besoin.value) + '&body=' + encodeURIComponent(txt);
      } else {
        window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(txt), '_blank', 'noopener');
      }
    });
  }
})();
