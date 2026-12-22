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
      var full = b.getAttribute('data-full'), petite = b.querySelector('img');
      // fiches fixes : la version légère sert sur téléphone, la grande sur écran large
      if (vue.hasAttribute('srcset') && petite) vue.srcset = petite.getAttribute('src') + ' 800w, ' + full + ' ' + (vue.getAttribute('width') || 1600) + 'w';
      vue.src = full;
      document.querySelectorAll('.thumbs button').forEach(function (x) { x.removeAttribute('aria-current'); });
      b.setAttribute('aria-current', 'true');
    });
  });

  // Vidéos YouTube : image d'aperçu, le lecteur ne se charge qu'au toucher
  document.querySelectorAll('.yt[data-yt]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(b.getAttribute('data-yt')) + '?autoplay=1&rel=0';
      f.title = b.getAttribute('data-titre') || 'Vidéo KLEIN TECH-INNOVATION';
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      f.className = 'yt-frame';
      b.replaceWith(f);
      f.focus();
    });
  });

  // Filtres et tri de la boutique
  var cat = document.getElementById('catalogue');
  if (cat) {
    var filtre = 'all', tri = document.getElementById('tri'), vide = document.getElementById('vide');
    var items = [];
    var surMesure = document.getElementById('sur-mesure');
    function maj() {
      items = Array.prototype.slice.call(cat.querySelectorAll('.prod')).filter(function (el) { if (el.hasAttribute('data-off')) { el.hidden = true; return false; } return true; });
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
      var nb = document.getElementById('nb');
      if (nb) nb.textContent = vis.length + (vis.length > 1 ? ' plans' : ' plan');
    }
    document.querySelectorAll('.fbtn').forEach(function (b) {
      b.addEventListener('click', function () {
        filtre = b.getAttribute('data-f');
        document.querySelectorAll('.fbtn').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        maj();
      });
    });
    tri.addEventListener('change', maj);
    window.ktiBoutique = maj; maj();
  }

  // ---------- Contenu modifiable depuis la console éditeur (plans, prix, coordonnées, bandeau) ----------
  var RELAIS = 'https://app.kleintechinnovation.com';
  function fmt(n) { return String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function chiffres(t) { return String(t || '').replace(/\D/g, ''); }
  function telAff(t) { var d = chiffres(t); if (d.length === 12 && d.indexOf('237') === 0) return '+237 ' + d.slice(3, 4) + ' ' + d.slice(4, 6) + ' ' + d.slice(6, 8) + ' ' + d.slice(8, 10) + ' ' + d.slice(10); return t; }
  function prixHtml(o) { return fmt(o.prix) + ' FCFA' + (o.ancien ? '<s>' + fmt(o.ancien) + '</s>' : ''); }
  // Données Google (JSON-LD) : on les garde alignées sur ce qui est affiché
  var SITE = 'https://kleintechinnovation.com/';
  function noindex() { if (document.querySelector('meta[name="robots"]')) return; var m = document.createElement('meta'); m.id = 'noidx'; m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m); }
  function majProduit(o) {
    document.querySelectorAll('script[type="application/ld+json"]').forEach(function (s) {
      try { var d = JSON.parse(s.textContent); } catch (e) { return; }
      if (!d || d['@type'] !== 'Product' || !d.offers) return;
      if (o.prix) d.offers.price = Math.round(+o.prix);
      if (o.visible === false) d.offers.availability = 'https://schema.org/OutOfStock';
      else if (o.visible === true) d.offers.availability = 'https://schema.org/InStock';
      s.textContent = JSON.stringify(d);
    });
  }
  function imgUrl(x) { return /^(https?:|img\/)/.test(x) ? x : RELAIS + '/site/img/' + encodeURIComponent(x); }
  function appliquer(c) {
    if (!c || typeof c !== 'object') return;
    var co = c.coord || {};
    // numéros et adresses
    if (co.wa && chiffres(co.wa) !== WA) {
      var nw = chiffres(co.wa);
      document.querySelectorAll('a[href*="wa.me/' + WA + '"]').forEach(function (a) { a.href = a.href.replace('wa.me/' + WA, 'wa.me/' + nw); if (a.textContent.indexOf(telAff(WA)) >= 0) a.lastChild.textContent = a.lastChild.textContent.replace(telAff(WA), telAff(nw)); });
      WA = nw;
    }
    if (co.tel) document.querySelectorAll('a[href^="tel:"]').forEach(function (a) { a.href = 'tel:+' + chiffres(co.tel); if (a.getAttribute('data-k') === 'tel') a.textContent = telAff(co.tel); });
    if (co.email) document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) { a.href = 'mailto:' + co.email; if (a.textContent.indexOf('@') >= 0) a.textContent = co.email; });
    ['siege', 'bureau', 'momo', 'om'].forEach(function (k) { if (co[k]) document.querySelectorAll('[data-k="' + k + '"]').forEach(function (e) { e.textContent = co[k]; }); });
    if (co.horaires) document.querySelectorAll('[data-k="horaires"]').forEach(function (e) { e.innerHTML = esc(co.horaires).replace(/\n/g, '<br>'); });
    // réseaux sociaux (pied de page)
    var SOC = { facebook: 'facebook.com/kleintechinnovation', instagram: 'instagram.com/kleintechinnovation', tiktok: 'tiktok.com/@kleintechinnovation', linkedin: 'linkedin.com/company/kleintechinnovation', youtube: 'youtube.com/@kleintech-innovation172' };
    var so = c.social || {};
    Object.keys(SOC).forEach(function (k) { if (so[k]) document.querySelectorAll('a[href*="' + SOC[k] + '"]').forEach(function (a) { a.href = so[k]; }); });
    // bandeau d'annonce
    var an = c.annonce || {};
    if (an.on && an.texte && !document.getElementById('annonce')) {
      var b = document.createElement('div'); b.id = 'annonce'; b.className = 'annonce';
      b.innerHTML = '<div class="wrap">' + esc(an.texte) + (an.lien ? ' <a href="' + esc(an.lien) + '">' + esc(an.libelle || 'En savoir plus') + '</a>' : '') + '</div>';
      document.body.insertBefore(b, document.body.firstChild);
    }
    // plans existants : prix, ancien prix, masqué
    var P = c.plans || {};
    Object.keys(P).forEach(function (slug) {
      var o = P[slug] || {};
      document.querySelectorAll('.prod[data-slug="' + slug + '"]').forEach(function (el) {
        if (o.visible === false) el.setAttribute('data-off', ''); else el.removeAttribute('data-off');
        if (o.prix) el.setAttribute('data-price', o.prix);
        if (o.titre) { var ht = el.querySelector('.bd h2.h3, .bd h3.h3'); if (ht) ht.textContent = o.titre; }
        if (o.img3d && o.img3d.length) { var ci = el.querySelector('.im img'); if (ci) { ci.src = imgUrl(o.img3d[0]); ci.removeAttribute('srcset'); } }
      });
      if (o.prix) document.querySelectorAll('[data-prix="' + slug + '"]').forEach(function (e) { e.innerHTML = prixHtml(o); });
      var f = document.querySelector('.fiche[data-plan="' + slug + '"]');
      if (f) {
        majProduit(o);
        if (o.prix) { var t = document.querySelector('[data-prix-txt]'); if (t) t.textContent = fmt(o.prix) + ' FCFA';
          document.querySelectorAll('a[href*="wa.me/"]').forEach(function (a) { a.href = a.href.replace(/\(\d[\d%C2A0 ]*FCFA\)/, encodeURIComponent('(' + fmt(o.prix) + ' FCFA)')); }); }
        if (o.titre) { var h1 = f.querySelector('h1'); if (h1) h1.textContent = o.titre; document.title = o.titre + ' — Réf. ' + (f.getAttribute('data-ref') || '') + ' | KLEIN TECH-INNOVATION'; }
        if (o.pitch) { var pp = f.querySelector('.info > p[style*="line-height"]'); if (pp) pp.textContent = o.pitch; }
        if (o.specs && o.specs.length) { var sp = f.querySelector('.specs'); if (sp) sp.innerHTML = o.specs.map(function (s) { return '<p>' + esc(s[0]) + '</p><p>' + esc(s[1]) + '</p>'; }).join(''); }
        if (o.img3d && o.img3d.length) {
          var urls3 = o.img3d.map(imgUrl), vueEl = document.getElementById('vue');
          if (vueEl) { vueEl.src = urls3[0]; vueEl.removeAttribute('srcset'); }
          var th = f.querySelector('.thumbs');
          if (th) {
            th.innerHTML = urls3.map(function (u, i) { return '<button type="button" data-full="' + esc(u) + '"' + (i ? '' : ' aria-current="true"') + '><img src="' + esc(u) + '" alt="" loading="lazy"></button>'; }).join('');
            th.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { vueEl.src = b.getAttribute('data-full'); th.querySelectorAll('button').forEach(function (x) { x.removeAttribute('aria-current'); }); b.setAttribute('aria-current', 'true'); }); });
          }
        }
        if (o.img2d && o.img2d.length) { var dist = document.querySelector('.dist'); if (dist) { dist.src = imgUrl(o.img2d[0]); dist.removeAttribute('srcset'); } }
        if (o.visible === false && !document.getElementById('planOff')) { var n = document.createElement('p'); n.id = 'planOff'; n.className = 'note'; n.style.cssText = 'color:#F08A8A;font-weight:600'; n.textContent = "Ce plan n'est plus proposé à la vente pour le moment. Contactez-nous pour un plan similaire.";
          var inf = f.querySelector('.info'); if (inf) inf.insertBefore(n, inf.children[2] || null); document.querySelectorAll('a[href="#achat"]').forEach(function (a) { a.hidden = true; }); var ac = document.getElementById('achat'); if (ac) ac.hidden = true; }
      }
    });
    // plans ajoutés depuis la console
    var N = (c.nouveaux || []).filter(function (x) { return x && x.id && x.visible !== false; });
    var cat = document.getElementById('catalogue'), sm = document.getElementById('sur-mesure');
    if (cat && N.length) {
      N.forEach(function (x) {
        if (cat.querySelector('.prod[data-slug="' + x.id + '"]')) return;
        var a = document.createElement('article'); a.className = 'prod'; a.setAttribute('data-slug', x.id); a.setAttribute('data-cat', x.cat || 'plain'); a.setAttribute('data-price', x.prix || 0); a.setAttribute('data-ch', x.ch || 0);
        a.innerHTML = '<div class="im"><img src="' + esc(imgUrl((x.imgs || [])[0] || 'img/d601-1.webp')) + '" alt="Vue 3D — ' + esc(x.titre) + '" loading="lazy"><p class="mono tag">' + esc(x.type || '') + '</p></div>' +
          '<div class="bd"><p class="mono ref">Réf. ' + esc(x.ref || '') + '</p><h2 class="h3">' + esc(x.titre) + '</h2><p class="sp">' + esc(x.spec || '') + '</p><p class="note">' + esc(x.note || '') + '</p>' +
          '<div class="ft"><p class="price">' + prixHtml(x) + '</p><a class="btn btn-red" href="plan.html?id=' + encodeURIComponent(x.id) + '">Voir le plan</a></div></div>';
        cat.insertBefore(a, sm);
      });
    }
    // ordre des plans dans la boutique (facultatif)
    if (cat) {
      var ordreMap = {};
      Object.keys(P).forEach(function (slug) { if (P[slug] && P[slug].ordre != null) ordreMap[slug] = +P[slug].ordre; });
      (c.nouveaux || []).forEach(function (x) { if (x && x.ordre != null) ordreMap[x.id] = +x.ordre; });
      if (Object.keys(ordreMap).length) {
        var arr = Array.prototype.slice.call(cat.querySelectorAll('.prod'));
        arr.sort(function (a, b) {
          var oa = ordreMap[a.getAttribute('data-slug')], ob = ordreMap[b.getAttribute('data-slug')];
          if (oa == null && ob == null) return 0; if (oa == null) return 1; if (ob == null) return -1; return oa - ob;
        });
        arr.forEach(function (el) { cat.insertBefore(el, sm); });
      }
    }
    if (window.ktiBoutique) window.ktiBoutique();
    // témoignages clients (accueil)
    var tem = (c.temoignages || []).filter(function (t) { return t && t.nom && t.texte; });
    if (tem.length) {
      var oldTem = document.getElementById('temoignages'); if (oldTem) oldTem.remove();
      var main = document.getElementById('contenu');
      if (main) {
        var sec = document.createElement('section'); sec.className = 'sec alt'; sec.id = 'temoignages';
        sec.innerHTML = '<div class="wrap"><div class="sec-head"><h2 class="h2" style="font-size:34px">Ils nous font confiance.</h2></div><div class="products">' +
          tem.map(function (t) { return '<article class="card" style="padding:20px"><p style="color:var(--soft);line-height:1.6">\u201c' + esc(t.texte) + '\u201d</p><p class="mono" style="margin-top:10px">' + esc(t.nom) + (t.ville ? ' · ' + esc(t.ville) : '') + '</p></article>'; }).join('') +
          '</div></div>';
        main.appendChild(sec);
      }
    }
    // prix au m² par standing (boutique)
    var pm2 = (c.prixm2 || []).filter(function (x) { return x && x[0] && x[1]; });
    if (pm2.length && cat) {
      var oldP = document.getElementById('prixm2'); if (oldP) oldP.remove();
      var hote = cat.closest('section');
      if (hote) {
        var secp = document.createElement('section'); secp.className = 'sec'; secp.id = 'prixm2';
        secp.innerHTML = '<div class="wrap"><div class="sec-head"><h2 class="h2" style="font-size:30px">Prix au m² pour un plan sur mesure.</h2></div><div class="products">' +
          pm2.map(function (x) { return '<article class="card feat" style="padding:18px"><p class="mono">' + esc(x[0]) + '</p><p style="font:700 22px Archivo,sans-serif;margin-top:6px">' + fmt(x[1]) + ' FCFA/m²</p></article>'; }).join('') +
          '</div></div>';
        hote.parentNode.insertBefore(secp, hote.nextSibling);
      }
    }
    // page d'un plan ajouté
    var pd = document.getElementById('planDyn');
    if (pd) {
      var id = new URLSearchParams(location.search).get('id'), x = (c.nouveaux || []).filter(function (y) { return y.id === id; })[0];
      var set = function (k, h) { document.querySelectorAll('[data-d="' + k + '"]').forEach(function (e) { e.innerHTML = h; }); };
      if (!x || x.visible === false) { noindex(); pd.hidden = true; document.querySelector('[data-d="absent"]').hidden = false; return; }
      document.title = x.titre + ' — Réf. ' + x.ref + ' | KLEIN TECH-INNOVATION';
      var ni = document.getElementById('noidx'); if (ni) ni.remove();
      var url = SITE + 'plan.html?id=' + encodeURIComponent(x.id), lc = document.querySelector('link[rel="canonical"]'); if (lc) lc.href = url;
      var md = document.querySelector('meta[name="description"]'); if (md && (x.pitch || x.spec)) md.content = String(x.pitch || x.spec);
      if (!document.getElementById('ldDyn')) {
        var ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'ldDyn';
        var im0 = imgUrl((x.imgs || [])[0] || 'img/d601-1.webp');
        ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: x.titre, sku: x.ref, image: /^https?:/.test(im0) ? im0 : SITE + im0, description: String(x.pitch || x.spec || ''), brand: { '@type': 'Brand', name: 'KLEIN TECH-INNOVATION' },
          offers: { '@type': 'Offer', price: Math.round(+x.prix || 0), priceCurrency: 'XAF', availability: 'https://schema.org/InStock', url: url } });
        document.head.appendChild(ld);
      }
      set('ref', esc(x.ref)); set('ref2', esc(x.ref)); set('type', esc((x.type || '') + ' · Réf. ' + (x.ref || ''))); set('titre', esc(x.titre)); set('prix', prixHtml(x)); set('prix2', fmt(x.prix) + ' FCFA'); set('pitch', esc(x.pitch || x.spec || ''));
      set('specs', (x.specs || []).map(function (s) { return '<p>' + esc(s[0]) + '</p><p>' + esc(s[1]) + '</p>'; }).join(''));
      var im = (x.imgs || []).map(imgUrl), v = document.getElementById('vue');
      if (im[0]) { v.src = im[0]; v.alt = 'Vue 3D — ' + x.titre; }
      set('thumbs', im.map(function (u, i) { return '<button type="button" data-full="' + esc(u) + '"' + (i ? '' : ' aria-current="true"') + '><img src="' + esc(u) + '" alt="" loading="lazy"></button>'; }).join(''));
      document.querySelectorAll('[data-d="thumbs"] button').forEach(function (b) { b.addEventListener('click', function () { v.src = b.getAttribute('data-full'); document.querySelectorAll('[data-d="thumbs"] button').forEach(function (y) { y.removeAttribute('aria-current'); }); b.setAttribute('aria-current', 'true'); }); });
      var w = document.querySelector('[data-d="wa"]'); if (w) w.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Bonjour, je souhaite acheter le plan ' + x.ref + ' — ' + x.titre + ' (' + fmt(x.prix) + ' FCFA). Voici ma preuve de paiement :');
    }
  }
  // Modèle de fiche sans plan choisi : Google ne doit pas l'indexer
  if (document.getElementById('planDyn') && !new URLSearchParams(location.search).get('id')) noindex();
  try { var cache = JSON.parse(localStorage.getItem('kti_site') || 'null'); if (cache) appliquer(cache); } catch (e) {}
  fetch(RELAIS + '/site').then(function (r) { return r.ok ? r.json() : null; }).then(function (c) {
    if (!c) return; try { localStorage.setItem('kti_site', JSON.stringify(c)); } catch (e) {}
    if (!document.getElementById('annonce') || !(c.annonce || {}).on) { var a = document.getElementById('annonce'); if (a) a.remove(); }
    appliquer(c);
  }).catch(function () {});

  // ---------- Formulaires (demande de service, entreprise testeuse) : envoyés à l'équipe ----------
  function alleger(f) {
    return new Promise(function (ok) {
      if (f.type === 'application/pdf') { if (f.size > 320000) return ok({ err: f.name + ' : PDF trop lourd (300 Ko maximum). Envoyez-le sur WhatsApp.' }); var r = new FileReader(); r.onload = function () { ok({ d: r.result }); }; r.readAsDataURL(f); return; }
      if (!/^image\//.test(f.type)) return ok({ err: f.name + ' : format non pris en charge.' });
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var essai = function (cote, q) { var k = Math.min(1, cote / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', q); };
        var d = essai(1600, .75); if (d.length > 440000) d = essai(1200, .62); if (d.length > 440000) d = essai(900, .55); URL.revokeObjectURL(u); ok({ d: d });
      };
      im.onerror = function () { ok({ err: f.name + ' : image illisible.' }); }; im.src = u;
    });
  }
  document.querySelectorAll('form[data-kti-form]').forEach(function (form) {
    var type = form.getAttribute('data-kti-form'), err = form.querySelector('[data-err]'), btn = form.querySelector('button[type=submit]');
    function erreur(t, champ) { err.textContent = t; err.hidden = false; if (champ) champ.focus(); }
    form.addEventListener('submit', function (e) {
      e.preventDefault(); err.hidden = true;
      var f = form.elements, o = { type: type, page: location.pathname };
      Array.prototype.forEach.call(f, function (el) { if (el.name && el.type !== 'file' && el.type !== 'submit') o[el.name] = el.value.trim(); });
      if (type === 'service') {
        if (!o.nom) return erreur('Indiquez votre nom.', f.nom);
        if (!o.description) return erreur('Décrivez votre projet en quelques mots.', f.description);
      } else {
        if (!o.entreprise) return erreur("Indiquez le nom de l'entreprise.", f.entreprise);
        if (!o.email) return erreur("Indiquez l'e-mail du gérant : ce sera son identifiant.", f.email);
      }
      if (!o.tel && !o.whatsapp && !o.email) return erreur('Indiquez au moins un téléphone ou un e-mail pour que nous puissions vous répondre.', f.tel);
      if (o.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.email)) return erreur("L'adresse e-mail n'est pas valide.", f.email);
      var fichiers = f.pj ? Array.prototype.slice.call(f.pj.files || []) : [];
      if (fichiers.length > 3) return erreur('3 pièces jointes au maximum.', f.pj);
      btn.disabled = true; var lib = btn.textContent; btn.textContent = 'Envoi en cours…';
      Promise.all(fichiers.map(alleger)).then(function (R) {
        var bad = R.filter(function (x) { return x.err; })[0]; if (bad) throw { msg: bad.err };
        o.pj = R.map(function (x) { return x.d; });
        return fetch(RELAIS + '/formulaire', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }).then(function (r) { return r.json(); });
      }).then(function (r) {
        if (!r || !r.ok) throw { msg: (r && r.err) || "L'envoi a échoué." };
        var resume = type === 'service' ? 'Bonjour KLEIN TECH-INNOVATION, je viens d\'envoyer une demande sur votre site (réf. ' + r.id + ') : ' + (o.service || '') + ', ' + (o.ville || '') + '.'
          : 'Bonjour, mon entreprise ' + o.entreprise + ' vient de s\'inscrire comme entreprise testeuse (réf. ' + r.id + ').';
        form.innerHTML = '<div class="full stack" style="gap:12px"><p class="mono">Demande envoyée</p><p style="font:800 24px Archivo,sans-serif">Merci, c\'est bien reçu.</p>' +
          '<p class="muted" style="line-height:1.6">Notre équipe vous répond rapidement, du lundi au samedi. Votre référence : <b style="color:var(--text)">' + esc(r.id) + '</b>.</p>' +
          '<a class="btn btn-wa" style="align-self:flex-start" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(resume) + '" rel="noopener">Nous prévenir sur WhatsApp</a></div>';
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }).catch(function (x) {
        btn.disabled = false; btn.textContent = lib;
        erreur(((x && x.msg) || "L'envoi a échoué : vérifiez votre connexion.") + ' Vous pouvez aussi nous écrire sur WhatsApp.');
      });
    });
  });
})();

/* Accueil : curseur plan / vue 3D */
(function () {
  var r = document.getElementById('cmp'), box = document.getElementById('cmpBox');
  if (!r || !box) return;
  var touche = false;
  var set = function (v) { box.style.setProperty('--p', v + '%'); };
  r.addEventListener('input', function () { touche = true; set(r.value); });
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var t0 = null;
  set(92);
  var pas = function (t) {
    if (touche) return;
    if (t0 === null) t0 = t;
    var k = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - k, 3), v = Math.round(92 - 42 * e);
    set(v); r.value = v;
    if (k < 1) requestAnimationFrame(pas);
  };
  setTimeout(function () { requestAnimationFrame(pas); }, 400);
})();
