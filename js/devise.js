/* devise.js — 7D : changer la devise d'un support existant (ex. Crypto : EUR → USD).
   Fonctions pures (aucun DOM) : apercu() décrit l'effet sans rien modifier, appliquer() convertit les données d'un état.
   Règle : les valeurs passées (relevés, lignes de portefeuille, prix d'achat) sont converties au TAUX ACTUEL ; les mouvements gardent leur devise
   d'origine (le champ « devise » du mouvement est posé s'il n'existait pas), leur montant ne change pas. Le taux de chaque devise est
   « 1 unité = X devise de référence » (profil.taux) ; la conversion passe par la référence (P.calc.convertir). */
P.deviseSupport = (function () {
  function arrondi(x, dev) { var k = Math.pow(10, P.config.decimales(dev)); return Math.round(x * k) / k; }
  function arrondi6(x) { return Math.round(x * 1e6) / 1e6; }
  function unique(l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }); }
  // Devises (hors référence) dont le taux manque pour passer de a à b
  function manquants(profil, a, b) {
    var ref = P.calc.deviseRef(profil);
    return unique([a, b]).filter(function (c) { return c && c !== ref && P.calc.versRef(1, c, profil) === null; });
  }
  function nombre(x, loc) { return Number(x).toLocaleString(loc || "fr-FR", { maximumFractionDigits: 6 }); }
  // { ok, manquants, ancienne, nouvelle, avant, apres, nbReleves, nbLignes, nbMouvements, taux: [{code, taux}] }
  function apercu(d, id, nouvelle) {
    var c = P.calc.compte(d, id), ancienne = c.devise, ref = P.calc.deviseRef(d.profil), man = manquants(d.profil, ancienne, nouvelle);
    var dv = P.store.derniereValeur(d, id), r = { ok: !man.length && nouvelle !== ancienne, manquants: man, ancienne: ancienne, nouvelle: nouvelle, ref: ref, avant: dv ? dv.valeur : null, apres: null,
      nbReleves: 0, nbLignes: d.lignes.filter(function (l) { return l.compteId === id; }).length, nbMouvements: d.mouvements.filter(function (m) { return m.compteId === id; }).length,
      taux: unique([ancienne, nouvelle]).filter(function (x) { return x !== ref && !man.length; }).map(function (x) { return { code: x, taux: d.profil.taux[x] }; }) };
    d.snapshots.forEach(function (s) { if (s.comptes.some(function (e) { return e.id === id; })) r.nbReleves++; });
    if (!man.length && dv) r.apres = arrondi(P.calc.convertir(dv.valeur, ancienne, nouvelle, d.profil), nouvelle);
    return r;
  }
  // Convertit le support dans l'état d (modifié sur place). Renvoie false (rien n'est modifié) si un taux manque.
  function appliquer(d, id, nouvelle) {
    var c = P.calc.compte(d, id), ancienne = c.devise; if (nouvelle === ancienne) return true;
    if (manquants(d.profil, ancienne, nouvelle).length) return false;
    var f = function (x) { return P.calc.convertir(x, ancienne, nouvelle, d.profil); };
    d.snapshots.forEach(function (s) { s.comptes.forEach(function (e) { if (e.id === id) e.valeur = arrondi(f(e.valeur), nouvelle); }); });
    d.lignes.forEach(function (l) {
      if (l.compteId !== id) return;
      ["cours", "pru"].forEach(function (k) { if (typeof l[k] === "number") l[k] = arrondi6(f(l[k])); });
      if (typeof l.valeur === "number") l.valeur = arrondi(f(l.valeur), nouvelle);
    });
    if (typeof c.valeurAchat === "number") c.valeurAchat = arrondi(f(c.valeurAchat), nouvelle);
    d.mouvements.forEach(function (m) {   // le mouvement garde sa devise d'origine
      if (m.compteId !== id) return;
      if (!m.devise) m.devise = ancienne;
      if (m.devise === nouvelle) delete m.devise;
    });
    c.devise = nouvelle;
    return true;
  }
  return { apercu: apercu, appliquer: appliquer, manquants: manquants, nombre: nombre };
})();
