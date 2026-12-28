// Outil « Quel plan pour mon terrain ? »
// Les données (terrain, emprise, chambres, budget) sont sur les cartes de quel-plan.html.
// Elles viennent des fiches plan-*.html : si une fiche change, mettre aussi la carte à jour.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var form = $('qp-form'); if (!form) return;
  var L = $('qp-l'), P = $('qp-p'), CH = $('qp-ch'), B = $('qp-b'), err = $('qp-err');
  var cartes = Array.prototype.slice.call(document.querySelectorAll('#qp-reserve .prod'));
  var dernier = null;

  function lire(champ) { var t = champ.value.trim().replace(/\s*m$/i, '').replace(',', '.'); return /^\d+(\.\d+)?$/.test(t) ? +t : NaN; }
  function valide(n) { return n >= 5 && n <= 200; }
  function m(n) { return String(Math.round(n * 100) / 100).replace('.', ','); }
  function val(c, k) { return +c.getAttribute('data-' + k); }

  // Schéma à l'échelle ; la rue est en bas
  function dessin(svg, l, p, el, ep, W, H, texte) {
    var mg = texte ? 44 : 4, k = Math.min((W - 2 * mg) / l, (H - 2 * mg) / p), w = l * k, h = p * k, x = (W - w) / 2, y = (H - h) / 2, s;
    s = '<rect class="t-sol" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>';
    if (el) s += '<rect class="t-bat" x="' + (x + (w - el * k) / 2) + '" y="' + (y + (h - ep * k) / 2) + '" width="' + el * k + '" height="' + ep * k + '"/>';
    s += '<path class="t-rue" d="M' + x + ' ' + (y + h) + 'h' + w + '"/>';
    if (texte) {
      s += '<text class="t-txt" x="' + W / 2 + '" y="' + (y - 12) + '">' + m(l) + ' m</text>' +
        '<text class="t-txt" transform="translate(' + (x - 14) + ' ' + H / 2 + ') rotate(-90)">' + m(p) + ' m</text>' +
        '<text class="t-pt" x="' + W / 2 + '" y="' + (y + h + 24) + '">Côté rue</text>' +
        '<text class="t-txt" x="' + W / 2 + '" y="' + (H / 2 + 5) + '">' + m(Math.round(l * p)) + ' m²</text>';
    }
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = s;
  }
  function apercu() {
    var l = lire(L), p = lire(P), ok = valide(l) && valide(p);
    dessin($('qp-dessin'), ok ? l : 15, ok ? p : 20, 0, 0, 480, 400, true);
    $('qp-leg').textContent = ok ? 'Votre terrain, à l’échelle' : 'Exemple : un terrain de 15 × 20 m';
  }

  // Points qui ne correspondent pas : aucun = le plan convient, un seul = à étudier, plus = écarté
  function juger(c, r) {
    var tl = val(c, 'tl'), tp = val(c, 'tp'), el = val(c, 'el'), ep = val(c, 'ep'), b1 = val(c, 'b1'), b2 = val(c, 'b2');
    var pb = [], ok = 'Convient à votre terrain', ch = +c.getAttribute('data-ch'), loc = c.hasAttribute('data-loc');
    if (r.l < tl || r.p < tp) {
      if (r.p >= tl && r.l >= tp) pb.push('Convient dans l’autre sens : orientation à étudier');
      else if (r.l >= tl * .9 && r.p >= tp * .9 && r.l >= el && r.p >= ep) {
        var q = [];
        if (r.l < tl) q.push(m(tl - r.l) + ' m de largeur');
        if (r.p < tp) q.push(m(tp - r.p) + ' m de longueur');
        pb.push('Il manque ' + q.join(' et ') + ' par rapport au terrain conseillé');
      } else return null;
    }
    // maison en limite des deux côtés : pensée pour une parcelle étroite
    if (c.hasAttribute('data-lmax') && r.l > val(c, 'lmax') && !pb.length) pb.push('Prévu pour une parcelle de 8 m de large : implantation à étudier');
    if (r.ch === 'loc') { if (!loc) return null; }
    else if (r.ch) {
      if (!ch || Math.abs(ch - r.ch) > 1) return null;
      if (ch !== +r.ch) pb.push(ch + ' chambres au lieu de ' + r.ch);
    }
    if (r.b) {
      if (b1 > r.b * 1.25) return null;
      if (b1 > r.b) pb.push('Budget à revoir : à partir de ' + m(b1) + ' millions FCFA');
      else ok += b2 <= r.b ? ' et à votre budget' : '. Budget possible selon les finitions';
    }
    if (pb.length > 1) return null;
    return { c: c, pb: pb.length, txt: pb[0] || ok, serre: r.b && b2 > r.b ? 1 : 0, prix: b1 };
  }

  function chercher() {
    if (!dernier) return;
    var r = dernier, oui = [], presque = [];
    // la console du site peut masquer un plan (data-off) ou changer son prix
    cartes.forEach(function (c) {
      c.hidden = c.hasAttribute('data-off');
      if (c.hidden) return;
      var j = juger(c, r); if (j) (j.pb ? presque : oui).push(j);
    });
    var tri = function (a, b) { return a.serre - b.serre || a.prix - b.prix; };
    oui.sort(tri); presque.sort(tri);
    presque = oui.length < 3 ? presque.slice(0, 3) : [];
    var poser = function (hote, liste) {
      hote.textContent = '';
      liste.forEach(function (j) {
        var k = j.c.cloneNode(true);
        k.querySelector('.qp-why').textContent = j.txt;
        dessin(k.querySelector('.qp-mini'), r.l, r.p, val(k, 'el'), val(k, 'ep'), 84, 84, false);
        hote.appendChild(k);
      });
      hote.hidden = !liste.length;
    };
    poser($('qp-oui'), oui); poser($('qp-presque'), presque);
    $('qp-bloc').hidden = !presque.length;
    var n = oui.length;
    $('qp-titre').textContent = n ? n + (n > 1 ? ' plans conviennent' : ' plan convient') : 'Aucun plan ne convient directement';
    var choix = CH.value ? CH.options[CH.selectedIndex].text : '', bud = B.value ? B.options[B.selectedIndex].text.replace(/ \(.*/, '') : '';
    $('qp-sous').textContent = 'Terrain de ' + m(r.l) + ' × ' + m(r.p) + ' m, soit ' + m(Math.round(r.l * r.p)) + ' m²' + (choix ? ' · ' + choix : '') + (bud ? ' · Budget : ' + bud : '') +
      (n ? '' : '. Nous pouvons adapter un plan ou dessiner le vôtre : écrivez-nous.');
    var refs = function (t, liste) { return liste.length ? '\n' + t + ' : ' + liste.slice(0, 6).map(function (j) { return j.c.querySelector('.ref').textContent.replace('Réf. ', ''); }).join(', ') + (liste.length > 6 ? '…' : '') : ''; };
    var msg = 'Bonjour, j’ai utilisé l’outil « Quel plan pour mon terrain ? ».\nTerrain : ' + m(r.l) + ' m (côté rue) × ' + m(r.p) + ' m' +
      (choix ? '\nProjet : ' + choix : '') + (bud ? '\nBudget de construction : ' + bud : '') + refs('Plans proposés', oui) + refs('À étudier', presque) +
      (n || presque.length ? '' : '\nAucun plan ne convient directement, je souhaite un plan adapté.') + '\nVille du terrain : ';
    var wa = $('qp-wa'); wa.href = wa.href.split('?')[0] + '?text=' + encodeURIComponent(msg);
    $('resultats').hidden = false; $('tous').hidden = true;
  }

  function lancer(defiler) {
    var l = lire(L), p = lire(P), mauvais = !valide(l) ? L : !valide(p) ? P : null;
    [L, P].forEach(function (c) { c.removeAttribute('aria-invalid'); });
    err.hidden = !mauvais;
    if (mauvais) {
      err.textContent = 'Indiquez la ' + (mauvais === L ? 'largeur' : 'longueur') + ' en mètres, entre 5 et 200. Exemple : 15 ou 15,5.';
      mauvais.setAttribute('aria-invalid', 'true'); if (defiler) mauvais.focus();
      dernier = null; $('resultats').hidden = true; $('tous').hidden = false;
      return;
    }
    dernier = { l: l, p: p, ch: CH.value, b: +B.value || 0 };
    chercher();
    try { history.replaceState(null, '', '?l=' + l + '&p=' + p + (CH.value ? '&ch=' + CH.value : '') + (B.value ? '&b=' + B.value : '')); } catch (e) {}
    $('qp-lien').textContent = 'Copier le lien du résultat';
    if (defiler) { $('qp-titre').focus({ preventScroll: true }); $('resultats').scrollIntoView(); }
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); lancer(true); });
  [L, P].forEach(function (c) { c.addEventListener('input', apercu); });
  // une fois le résultat affiché, il suit les changements
  [L, P, CH, B].forEach(function (c) { c.addEventListener('change', function () { if (dernier) lancer(false); }); });
  $('qp-lien').addEventListener('click', function () {
    var b = this, dit = function (t) { b.textContent = t; };
    if (!navigator.clipboard) return dit('Copiez l’adresse de la page');
    navigator.clipboard.writeText(location.href).then(function () { dit('Lien copié'); }, function () { dit('Copiez l’adresse de la page'); });
  });
  // site.js appelle cette fonction après avoir chargé les prix et plans masqués de la console
  window.ktiBoutique = function () { if (dernier) chercher(); };

  var u = new URLSearchParams(location.search);
  if (u.get('l')) L.value = u.get('l').replace('.', ',');
  if (u.get('p')) P.value = u.get('p').replace('.', ',');
  [[CH, 'ch'], [B, 'b']].forEach(function (x) { var v = u.get(x[1]); if (v && Array.prototype.some.call(x[0].options, function (o) { return o.value === v; })) x[0].value = v; });
  apercu();
  if (u.get('l') && u.get('p')) lancer(false);
})();
