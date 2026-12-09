/* saisie.js — 7C : saisie unifiée (valeur, versement / retrait, cours des lignes) en UNE opération.
   appliquerSaisieUnifiee() est pure : elle calcule les actions, l'aperçu, les avertissements et les erreurs sans toucher aux données.
   executer() applique les actions en réutilisant les fonctions existantes (ecrireSnapshot, ajouterMouvement, ajouterEspeces) ;
   valider() le fait dans UN SEUL commit() annulable. Aucune logique de calcul dupliquée : totaux, plus-value et versé viennent de P.calc. */
P.saisie = (function () {
  var F = P.format, t = P.t;
  function r2(x) { return Math.round(x * 100) / 100; }
  function copie(x) { return JSON.parse(JSON.stringify(x)); }
  function nb(x) { return typeof x === "number" && isFinite(x); }
  function present(x) { return x !== undefined && x !== null && x !== ""; }
  function dateOk(s) { return typeof s === "string" && (P.valid && P.valid.dateOk ? P.valid.dateOk(s) : /^\d{4}-\d{2}-\d{2}$/.test(s)); }
  var SENS = { versement: 1, retrait: 1, interessement: 1 };
  var SEUIL_VARIATION = 30, SEUIL_ECART = 0.05;

  // Clé stable d'une ligne : son id (7A), à défaut sa position dans le compte
  function cleLigne(l, i) { return l.id || "#" + i; }
  function lignesDe(d, id) { return d.lignes.filter(function (l) { return l.compteId === id; }); }
  function erreur(code, vars, lien) { var e = { code: code, texte: t("saisieE_" + code, vars) }; if (lien) e.lien = lien; return e; }
  function avert(code, vars) { return { code: code, texte: t("saisieW_" + code, vars) }; }

  /* ---------- Application des actions sur un état (utilisée pour l'aperçu ET pour la validation) ---------- */
  function executer(d, actions) {
    actions.forEach(function (a) {
      if (a.type === "mouvement") P.store.ajouterMouvement(d, a.compteId, a.date, a.sens, a.montant, a.note, a.devise);
      else if (a.type === "cours") {
        var l = lignesDe(d, a.compteId).filter(function (x, i) { return cleLigne(x, i) === a.ligneId; })[0];
        if (!l) return;
        if (P.calc.estEspeces(l)) { l.valeur = a.cours; l.quantite = 1; delete l.cours; } else { l.cours = a.cours; delete l.valeur; }
        l.dateCours = a.date;
      } else if (a.type === "especes") {
        var e = lignesDe(d, a.compteId).filter(P.calc.estEspeces)[0], actuel = e ? P.calc.lignes(d, a.compteId).filter(function (x) { return x.nom === e.nom; })[0].val : 0;
        if (e) { e.valeur = Math.max(0, r2(actuel + a.delta)); e.quantite = 1; delete e.cours; e.dateCours = a.date; }
        else if (a.delta > 0) P.lignes.ajouterEspeces(d, a.compteId, a.delta, a.date);
      } else if (a.type === "releve") {
        var m = {}; m[a.compteId] = a.deSomme ? r2(P.calc.sommeLignes(d, a.compteId)) : a.valeur;
        P.store.ecrireSnapshot(d, a.date, m);
      }
    });
  }

  function patrimoineA(d, date) {   // patrimoine du relevé daté (ou du dernier relevé antérieur)
    var s = P.calc.snaps(d).filter(function (x) { return x.date <= date; }).pop() || P.calc.snaps(d).pop();
    return s ? { s: s, pat: P.calc.totaux(d, s).patrimoine } : { s: null, pat: 0 };
  }

  /* ---------- Fonction pure ---------- */
  function appliquerSaisieUnifiee(saisie, etat, opts) {
    opts = opts || {}; saisie = saisie || {};
    var auj = opts.aujourdhui || F.aujourdhui(), sortie = { actions: [], apercu: null, avertissements: [], erreurs: [] }, E = sortie.erreurs, W = sortie.avertissements;
    var c = etat && saisie.compteId ? P.calc.compte(etat, saisie.compteId) : null;
    var aValeur = present(saisie.nouvelleValeur), mv = saisie.mouvement && present(saisie.mouvement.montant) ? saisie.mouvement : null;
    var cl = saisie.coursLignes && typeof saisie.coursLignes === "object" ? Object.keys(saisie.coursLignes).filter(function (k) { return present(saisie.coursLignes[k]); }) : [];
    if (!aValeur && !mv && !cl.length) { E.push(erreur("rien")); return sortie; }
    if (!c) { E.push(erreur("compte_inconnu")); return sortie; }
    if (c.dateCloture) E.push(erreur("compte_cloture", { x: c.nom }));
    if (!dateOk(saisie.date)) E.push(erreur("date_invalide")); else if (saisie.date > auj) E.push(erreur("date_future"));
    // 7D : montants saisis dans une autre devise que celle du support (« Saisir en : USD | EUR ») : convertis au taux fixe du profil
    var devS = saisie.devise || c.devise, versCompte = function (x) { return devS === c.devise ? x : P.calc.convertir(x, devS, c.devise, etat.profil); };
    if (devS !== c.devise) {
      if (!P.config.devise(devS)) E.push(erreur("nombre"));
      else if (versCompte(1) === null) { var ref0 = P.calc.deviseRef(etat.profil); E.push(erreur("taux_manquant", { x: [devS, c.devise].filter(function (z) { return z !== ref0 && P.calc.versRef(1, z, etat.profil) === null; }).join(", ") }, "taux")); }
    }
    if (aValeur && !(nb(saisie.nouvelleValeur) && saisie.nouvelleValeur >= 0)) E.push(erreur("nombre"));
    if (mv) {
      if (!SENS[mv.sens]) E.push(erreur("sens"));
      if (!nb(mv.montant)) E.push(erreur("nombre")); else if (mv.montant <= 0) E.push(erreur("montant_positif"));
    }
    cl.forEach(function (k) { if (!(nb(saisie.coursLignes[k]) && saisie.coursLignes[k] >= 0)) E.push(erreur("nombre")); });
    if (E.some(function (e) { return e.code === "date_invalide" || e.code === "taux_manquant"; })) return sortie;
    if (aValeur && c.modeLignes) E.push(erreur("mode_lignes_valeur", { x: c.nom }, "directe"));
    if (cl.length && !c.modeLignes) E.push(erreur("cours_hors_mode", { x: c.nom }));
    var ls = lignesDe(etat, c.id), cles = ls.map(cleLigne);
    cl.forEach(function (k) { if (cles.indexOf(k) < 0 && c.modeLignes) E.push(erreur("ligne_inconnue")); });
    var dv = P.store.derniereValeur(etat, c.id), avant = dv ? dv.valeur : 0, passe = !!(dv && saisie.date < dv.date);   // (la date a déjà été validée plus haut : sinon on s'est arrêté)
    if (passe && (aValeur || cl.length)) E.push(erreur("date_avant_releve", { d: F.date(dv.date) }));
    if (E.length) return sortie;

    var A = sortie.actions, signe = mv ? (mv.sens === "retrait" ? -1 : 1) : 0, montantSaisi = mv ? mv.montant : 0, montant = mv ? r2(versCompte(mv.montant)) : 0, date = saisie.date, note = saisie.note ? String(saisie.note).trim() : "";
    var finale = avant, releve = false;
    if (mv) A.push({ type: "mouvement", compteId: c.id, date: date, sens: mv.sens, montant: montantSaisi, devise: devS !== c.devise ? devS : undefined, note: note || undefined });   // le mouvement garde la devise dans laquelle il a été saisi
    if (c.modeLignes) {
      // Valeur = somme des lignes. Un écart ≤ 0,05 entre le dernier relevé et la somme (arrondis) est absorbé par « Espèces » avant de modifier les cours (comme à l'étape 2B).
      var somme0 = P.calc.sommeLignes(etat, c.id), ecart = r2(avant - somme0);
      if (dv && ecart !== 0 && Math.abs(ecart) <= SEUIL_ECART + 1e-9) A.push({ type: "especes", compteId: c.id, delta: ecart, date: date, motif: "ecart" });
      cl.forEach(function (k) { A.push({ type: "cours", compteId: c.id, ligneId: k, cours: saisie.coursLignes[k], date: date }); });
      if (mv) {
        var cash = ls.filter(P.calc.estEspeces)[0], dispo = cash ? P.calc.lignes(etat, c.id).filter(function (x) { return x.nom === cash.nom; })[0].val : 0;
        if (signe < 0 && montant > dispo + 1e-9) W.push(avert("retrait_especes", { v: F.gros(dispo, c.devise) }));
        A.push({ type: "especes", compteId: c.id, delta: signe * montant, date: date, motif: "mouvement" });
      }
      if (!passe) { A.push({ type: "releve", compteId: c.id, date: date, deSomme: true }); releve = true; }
    } else if (aValeur) {
      finale = r2(versCompte(saisie.nouvelleValeur));
      var identique = Math.abs(finale - avant) < 0.005 && !!dv;
      if (!identique || mv) { A.push({ type: "releve", compteId: c.id, date: date, valeur: finale }); releve = true; }
      if (identique && !mv) finale = avant;
    } else if (mv && !passe) {
      finale = r2(avant + signe * montant); A.push({ type: "releve", compteId: c.id, date: date, valeur: finale }); releve = true;
    }
    // Rien n'est à écrire (valeur identique, aucun mouvement) : liste d'actions vide, aucun relevé
    // Aperçu : simulation sur une copie, avec les mêmes fonctions de calcul que l'affichage
    var sim = copie(etat); executer(sim, A);
    var dvS = P.store.derniereValeur(sim, c.id), apres = dvS ? dvS.valeur : avant, ref = P.calc.deviseRef(etat.profil), invest = c.famille === "investissement";
    var pA = patrimoineA(etat, date), pB = patrimoineA(sim, date), verseA = P.calc.verseRef(etat, c, date), verseB = P.calc.verseRef(sim, c, date);
    var pvA = invest ? P.calc.eur(etat, c, avant) - verseA : null, pvB = invest ? P.calc.eur(sim, c, apres) - verseB : null;
    var valeurs = ls.length && c.modeLignes ? P.calc.lignes(etat, c.id).map(function (l, i) {
      var k = cleLigne(l, i), n = P.calc.lignes(sim, c.id)[i]; return { id: k, nom: l.nom, avant: l.val, apres: n ? n.val : l.val, cours: n ? n.cours : l.cours };
    }) : [];
    sortie.apercu = { compteId: c.id, nom: c.nom, devise: c.devise, devSaisie: devS, ref: ref, avantRef: P.calc.eur(etat, c, avant), apresRef: P.calc.eur(sim, c, apres), date: date, avant: avant, apres: apres, variation: apres - avant, pct: avant > 0 ? (apres - avant) / avant * 100 : null,
      verseAvant: verseA, verseApres: verseB, plusValueAvant: pvA, plusValueApres: pvB, patrimoineAvant: pA.pat, patrimoineApres: pB.pat, lignes: valeurs,
      releve: releve && A.some(function (a) { return a.type === "releve"; }), mouvementSeul: !!mv && passe, inchange: !A.length };
    // Avertissements non bloquants
    if (mv && mv.sens === "retrait" && !c.modeLignes && avant > 0 && montant > avant + 1e-9) W.push(avert("retrait_depasse", { v: F.gros(avant, c.devise) }));
    else if (mv && mv.sens === "retrait" && !c.modeLignes && !dv) W.push(avert("retrait_depasse", { v: F.gros(0, c.devise) }));
    if (avant > 0 && Math.abs(apres - avant) / avant * 100 > SEUIL_VARIATION) W.push(avert("variation", { p: F.pct((apres - avant) / avant * 100), n: SEUIL_VARIATION }));
    if (mv && etat.mouvements.some(function (m) { return m.compteId === c.id && m.date === date && m.type === mv.sens && P.calc.deviseMvt(etat, m) === devS && Math.abs(m.montant - signe * montantSaisi) < 0.005; })) W.push(avert("doublon", { d: F.date(date) }));
    return sortie;
  }

  /* ---------- Message affiché après validation : « Crypto : 114 € → 98 € (−14 %) » ---------- */
  // « +1,4 % » / « −14 % » : une décimale au plus, vrai signe moins
  function pctMsg(p) { var x = Number(p).toLocaleString(F.loc(), { maximumFractionDigits: 1 }).replace("-", "\u2212"); return (p > 0 ? "+" : "") + x + " %"; }
  function message(ap) {
    if (ap.mouvementSeul) return t("msgMouvementSeul", { d: F.date(ap.dateReleve || ap.date) });
    return t("saisieMsg", { x: ap.nom, a: F.gros(ap.avant, ap.devise), b: F.gros(ap.apres, ap.devise), p: ap.pct == null ? "—" : pctMsg(ap.pct) });
  }

  // Application réelle : UN commit annulable pour l'ensemble des actions. Renvoie la sortie (erreurs éventuelles : rien n'est modifié)
  function valider(E, saisie, opts) {
    var r = appliquerSaisieUnifiee(saisie, E.d, opts);
    if (r.erreurs.length || !r.actions.length) return r;
    if (r.apercu.mouvementSeul) { var dv = P.store.derniereValeur(E.d, saisie.compteId); r.apercu.dateReleve = dv && dv.date; }
    P.store.commit(function (d) { executer(d, r.actions); return message(r.apercu); });
    return r;
  }
  return { appliquerSaisieUnifiee: appliquerSaisieUnifiee, executer: executer, valider: valider, message: message, cleLigne: cleLigne, lignesDe: lignesDe };
})();
