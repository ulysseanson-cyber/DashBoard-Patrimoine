/* lignes.js — lignes de portefeuille (comptes d'investissement) : ajout, modification, suppression, option « valeur = somme des lignes ». */
P.lignes = (function () {
  var F = P.format, esc = F.esc, t = P.t;
  function r2(x) { return Math.round(x * 100) / 100; }
  function r4(x) { return Math.round(x * 1e4) / 1e4; }
  function de(d, id) { return d.lignes.filter(function (l) { return l.compteId === id; }); }
  function decimales(max) { return function (v) { var p = v == null ? [] : String(v).split("."); return p[1] && p[1].length > max ? t("decimalesMax", { n: max }) : ""; }; }
  // Ajoute un montant à la ligne Espèces (la crée si besoin)
  function ajouterEspeces(d, id, montant, date) {
    var e = de(d, id).find(P.calc.estEspeces);
    if (e) { e.valeur = r2(P.calc.lignes(d, id).find(function (l) { return l.nom === e.nom; }).val + montant); e.quantite = 1; delete e.cours; e.dateCours = date; }
    else d.lignes.push({ compteId: id, nom: t("especes"), especes: true, quantite: 1, valeur: r2(montant), dateCours: date });
  }
  // En mode lignes, la valeur du compte suit la somme des lignes : on écrit le relevé du jour (ecrireSnapshot)
  function resync(d, id) {
    var c = P.calc.compte(d, id), m = {}; if (!c.modeLignes) return;
    m[id] = r2(P.calc.sommeLignes(d, id)); P.store.ecrireSnapshot(d, P.store.dateMaj(d), m);
  }
  // Désactive « valeur = somme des lignes » (annulable)
  function passerEnDirect(E, id) { P.store.commit(function (d) { P.calc.compte(d, id).modeLignes = false; return t("msgValeurLibre"); }); }
  function gerer(E, id) {
    var d = E.d, c = P.calc.compte(d, id), ls = P.calc.lignes(d, id), dv = P.store.derniereValeur(d, id), somme = P.calc.sommeLignes(d, id);
    var b = ls.map(function (l, i) { return ["edit:" + i, l.nom + " — " + F.gros(l.val, c.devise)]; });
    b.push(["add", t("ajouterLigne")]); if (!ls.some(P.calc.estEspeces)) b.push(["esp", t("ligneEspeces")]);
    b.push(["mode", t(c.modeLignes ? "desactiverModeLignes" : "activerModeLignes")]);
    P.modales.ouvrir({ titre: t("gererLignesDeux", { x: c.nom }), boutons: b,
      texte: esc(t("sommeLignes")) + " <b>" + F.gros(somme, c.devise) + "</b> · " + esc(t("valeurCompte")) + " <b>" + F.gros(dv ? dv.valeur : 0, c.devise) + "</b> " + esc(t(c.modeLignes ? "modeLignesActif" : "valeurLibre")),
      onChoix: function (v) { if (v === "add") forme(E, id, null, false); else if (v === "esp") forme(E, id, null, true); else if (v === "mode") basculer(E, id); else forme(E, id, +v.split(":")[1], false); } });
  }
  function forme(E, id, i, esp) {
    var d = E.d, c = P.calc.compte(d, id), l = i == null ? null : de(d, id)[i], k = i == null ? null : P.calc.lignes(d, id)[i], cash = esp || (l && P.calc.estEspeces(l)), champs;
    if (cash) champs = [{ id: "montant", label: t("montantEspeces"), type: "nombre", requis: 1, valeur: k ? r2(k.val) : "" }];
    else champs = [{ id: "nom", label: t("nom"), requis: 1, valeur: l ? l.nom : "" }, { id: "ticker", label: t("tickerOpt"), valeur: l ? l.ticker : "" },
      { id: "quantite", label: t("quantiteLabel"), type: "nombre", requis: 1, valeur: l ? l.quantite : "", verifier: function (v) { return v <= 0 ? t("quantitePositive") : decimales(4)(v); } },
      { id: "pru", label: t("pruLabel"), type: "nombre", valeur: l ? l.pru : "", verifier: decimales(4) },
      { id: "cours", label: t("cours"), type: "nombre", requis: 1, valeur: k ? r4(k.cours) : "" }];
    var cours0 = k ? r4(k.cours) : null;
    P.modales.ouvrir({ titre: t(l ? (cash ? "modifierEspeces" : "modifierLigne") : (cash ? "ajouterEspeces" : "ajouterLigneTitre")), champs: champs, ok: t("enregistrerBtn"),
      sec: l ? { label: t("supprimerLigne"), fn: function () { P.modales.fermer(); P.store.commit(function (d) { var x = de(d, id)[i]; d.lignes.splice(d.lignes.indexOf(x), 1); resync(d, id); }); gerer(E, id); } } : null,
      onOk: function (v) {
        P.store.commit(function (d) {
          var t = F.aujourdhui(), x = i == null ? null : de(d, id)[i];
          if (cash) { if (x) { x.valeur = v.montant; x.quantite = 1; delete x.cours; delete x.pru; x.dateCours = t; } else ajouterEspeces(d, id, v.montant, t); }
          else {
            var n = x || { compteId: id }; if (!x) d.lignes.push(n);
            var inchange = x && x.cours == null && v.quantite === x.quantite && v.cours === cours0;   // ligne définie par sa valeur : on n'arrondit pas le cours
            n.nom = v.nom; if (v.ticker) n.ticker = v.ticker; else delete n.ticker;
            n.quantite = v.quantite; if (v.pru != null) n.pru = v.pru; else delete n.pru;
            if (!inchange) { n.cours = v.cours; delete n.valeur; } n.dateCours = t;
          }
          resync(d, id);
        });
        gerer(E, id);
      } });
  }
  // Option « valeur du compte = somme des lignes » : écart ≤ 0,05 (devise du compte) absorbé par Espèces, sinon confirmation
  function basculer(E, id) {
    var d = E.d, c = P.calc.compte(d, id), dv = P.store.derniereValeur(d, id);
    if (c.modeLignes) { passerEnDirect(E, id); return gerer(E, id); }
    if (!de(d, id).length) return P.modales.ouvrir({ titre: t("modeLignes"), texte: esc(t("ajouteLignesD")) });
    var ecart = (dv ? dv.valeur : 0) - P.calc.sommeLignes(d, id), absorbe = Math.abs(ecart) <= 0.05;
    if (!absorbe && !confirm(t("confirmEcart", { e: F.detail(ecart, c.devise, "visibles").replace(/<[^>]+>/g, "") }))) return;
    P.store.commit(function (d) {
      P.calc.compte(d, id).modeLignes = true;
      if (absorbe && Math.abs(ecart) > 1e-9) {
        var e = de(d, id).find(P.calc.estEspeces), v = e ? P.calc.lignes(d, id).find(function (l) { return l.nom === e.nom; }).val : 0;
        if (e) { e.valeur = Math.max(0, r2(v + ecart)); e.quantite = 1; delete e.cours; } else if (ecart > 0) ajouterEspeces(d, id, ecart, F.aujourdhui());
      }
      resync(d, id);
    });
    gerer(E, id);
  }
  return { gerer: gerer, ajouterEspeces: ajouterEspeces, passerEnDirect: passerEnDirect };
})();
