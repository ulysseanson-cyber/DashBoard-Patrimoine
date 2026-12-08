/* maj.js — mise à jour mensuelle guidée : UN relevé + les mouvements, annulable en bloc (commit). */
P.maj = (function () {
  var F = P.format, esc = F.esc, t = P.t, FAM = { epargne: "famEpargne", investissement: "famInvestissement", autre: "famAutre" };
  function r2(x) { return Math.round(x * 100) / 100; }
  function bloc(d, c) {
    var dv = P.store.derniereValeur(d, c.id), id = esc(c.id);
    var ver = '<div class="champ"><label>' + esc(t("versementMois")) + '</label><input data-v="' + id + '" inputmode="decimal" autocomplete="off"></div>';
    var h = '<div class="maj-compte"><div class="maj-tete"><b>' + esc(c.nom) + '</b><span class="discret">' + esc(t("derniereValeur")) + ' ' + F.gros(dv ? dv.valeur : 0, c.devise) + "</span></div>";
    if (c.modeLignes) {   // valeur = somme des lignes : pas de valeur libre, on saisit les cours
      h += '<div class="maj-grille"><div class="discret">' + esc(t("valeurSommeLignes")) + '<div><b data-somme="' + id + '">' + F.gros(P.calc.sommeLignes(d, c.id), c.devise) + "</b></div></div>" + ver + "</div>" +
        '<details class="maj-lignes"><summary>' + esc(t("coursDesLignes")) + '</summary>' + P.calc.lignes(d, c.id).map(function (l, i) {
          var esp = P.calc.estEspeces(l);
          return '<div class="maj-ligne"><span>' + esc(l.nom) + (esp ? "" : ' <span class="discret">× ' + l.quantite + "</span>") + '</span><input data-cours="' + id + "-" + i + '" inputmode="decimal" autocomplete="off" placeholder="' + esc(esp ? t("phMontant", { v: r2(l.val) }) : t("phCours", { v: Math.round(l.cours * 1e4) / 1e4 })) + '"></div>'; }).join("") + "</details>";
    } else h += '<div class="maj-grille"><div class="champ"><label>' + esc(t("nouvelleValeur")) + '</label><input data-n="' + id + '" inputmode="decimal" autocomplete="off"></div>' + ver + "</div>";
    return h + '<div class="err" data-e="' + id + '"></div></div>';
  }
  // Lit la saisie : null = vide, undefined n'existe pas ; un texte invalide est signalé sous le compte
  function lire(d, el, actifs) {
    var items = [], erreur = false;
    actifs.forEach(function (c) {
      var err = "", dv = P.store.derniereValeur(d, c.id), av = dv ? dv.valeur : 0, it = { id: c.id, versement: 0, cours: [], espDef: false, modif: false, finale: av };
      function nb(sel) { var e = el.querySelector(sel), t = e ? e.value.trim() : ""; if (t === "") return null; var x = P.format.nombre(t); if (x === null) err = t("nombreInvalide"); return x; }
      var ver = nb('[data-v="' + c.id + '"]'); if (ver > 0) { it.versement = ver; it.modif = true; }
      if (c.modeLignes) {
        var somme = 0;
        P.calc.lignes(d, c.id).forEach(function (l, i) {
          var x = nb('[data-cours="' + c.id + '-' + i + '"]'), esp = P.calc.estEspeces(l);
          if (x !== null) { it.cours.push({ i: i, x: x }); it.modif = true; if (esp) it.espDef = true; somme += esp ? x : l.quantite * x; } else somme += l.val;
        });
        it.finale = r2(somme + (it.versement > 0 && !it.espDef ? it.versement : 0));   // sans montant d'espèces saisi, le versement va en Espèces
      } else {
        var n = nb('[data-n="' + c.id + '"]');
        if (n !== null) { it.finale = n; it.modif = true; } else if (it.versement > 0) it.finale = av + it.versement;   // valeur saisie = valeur finale ; le versement ne la modifie pas
      }
      var z = el.querySelector('[data-e="' + c.id + '"]'); if (z) z.textContent = err; if (err) erreur = true;
      items.push(it);
    });
    return { items: items, erreur: erreur };
  }
  function ouvrir(E) {
    var d = E.d, actifs = P.calc.actifs(d), dern = P.calc.snaps(d).pop();
    if (!actifs.length || !dern) return P.modales.ouvrir({ titre: t("majTitre"), texte: esc(t("ajouteSupportD")) });
    var late = P.calc.comptesEnRetard(d, F.aujourdhui()), corps = '<div class="maj">';
    if (late.length) corps += "<h3>" + esc(t("aMettreAJour")) + "</h3>" + actifs.filter(function (c) { return late.indexOf(c.id) >= 0; }).map(function (c) { return bloc(d, c); }).join("");
    ["epargne", "investissement", "autre"].forEach(function (f) { var cs = actifs.filter(function (c) { return c.famille === f && late.indexOf(c.id) < 0; }); if (cs.length) corps += "<h3>" + esc(t(FAM[f])) + "</h3>" + cs.map(function (c) { return bloc(d, c); }).join(""); });
    P.modales.ouvrir({ titre: t("majTitre"), large: true, ok: t("valider"), corps: corps + "</div>", pied: '<div class="maj-pied" id="majPied"></div>',
      champs: [{ id: "date", label: t("date"), type: "date", valeur: F.aujourdhui(), requis: 1, verifier: function (v) { return v < dern.date ? t("dateDernierReleve", { d: F.date(dern.date) }) : ""; } }],
      verifier: function (el, vals) { var r = lire(d, el, actifs); return r.erreur ? null : { date: vals.date, items: r.items }; },
      onOk: function (v) {
        P.store.commit(function (d) {
          var modifs = {};
          v.items.forEach(function (it) {
            var c = P.calc.compte(d, it.id);
            if (it.versement > 0) d.mouvements.push({ date: v.date, compteId: it.id, type: "versement", montant: it.versement });
            if (c.modeLignes) {
              var ls = d.lignes.filter(function (l) { return l.compteId === it.id; });
              it.cours.forEach(function (k) { var l = ls[k.i]; if (P.calc.estEspeces(l)) { l.valeur = k.x; l.quantite = 1; delete l.cours; } else { l.cours = k.x; delete l.valeur; } l.dateCours = v.date; });
              if (it.versement > 0 && !it.espDef) P.lignes.ajouterEspeces(d, it.id, it.versement, v.date);
              if (it.modif) modifs[it.id] = r2(P.calc.sommeLignes(d, it.id));
            } else if (it.modif) modifs[it.id] = it.finale;
          });
          P.store.ecrireSnapshot(d, v.date, modifs);
          return t("msgMajDu", { d: F.date(v.date) });
        });
      },
      apres: function (el) {   // aperçu en direct + bouton Valider désactivé tant que rien n'est saisi
        var ok = el.querySelector('[data-m="ok"]'), pied = el.querySelector("#majPied"), sg = function (v) { return (v > 0 ? "+" : "") + F.gros(v); };
        function maj() {
          var r = lire(d, el, actifs), date = el.querySelector('[data-champ="date"]').value || F.aujourdhui(), mat = d.profil.avecMateriel;
          var sim = { date: date, comptes: JSON.parse(JSON.stringify(dern.comptes)) }, mv = [];
          r.items.forEach(function (it) {
            var e = sim.comptes.find(function (x) { return x.id === it.id; }); if (e) e.valeur = it.finale; else sim.comptes.push({ id: it.id, valeur: it.finale });
            if (it.versement > 0) mv.push({ date: date, compteId: it.id, type: "versement", montant: it.versement });
            var s = el.querySelector('[data-somme="' + it.id + '"]'); if (s) s.textContent = F.gros(it.finale, P.calc.compte(d, it.id).devise);
          });
          var ds = Object.assign({}, d, { mouvements: d.mouvements.concat(mv) }), av = P.calc.totaux(d, dern, mat).patrimoine, ap = P.calc.totaux(ds, sim, mat).patrimoine, pa = P.calc.plusValue(d, dern), pb = P.calc.plusValue(ds, sim);
          pied.innerHTML = esc(t("patrimoineColon")) + " <b>" + F.gros(av) + " → " + F.gros(ap) + "</b> · " + F.delta(F.gros(Math.abs(ap - av)) + (av ? " (" + F.pct((ap - av) / av * 100) + ")" : ""), ap - av) +
            "<br>" + esc(t("pvPlacements")) + " " + sg(pa.pv) + " → <b>" + sg(pb.pv) + "</b>" + (pb.pct == null ? "" : " (" + F.pct(pb.pct) + ")");
          ok.disabled = ![].some.call(el.querySelectorAll(".maj input"), function (i) { return i.value.trim() !== ""; });
        }
        el.addEventListener("input", maj); el.addEventListener("change", maj); maj();
      } });
  }
  return { ouvrir: ouvrir };
})();
