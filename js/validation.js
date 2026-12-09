/* validation.js — validerEtat : contrôle strict d'un état avant import. Pure (aucun accès au DOM ni au stockage).
   Renvoie la liste des erreurs lisibles, chacune avec son chemin : « snapshots[3].comptes[1].valeur : nombre attendu ». */
P.valid = (function () {
  var t = P.t, FAMILLES = Object.keys(P.config.familles)   /* 7D : « immobilier » reste réservé (jamais proposé) */, TYPES_MVT = ["versement", "retrait", "interessement"];

  // Date AAAA-MM-JJ qui existe vraiment au calendrier (le 31 février est refusé)
  function dateOk(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if (typeof s !== "string" || !m) return false;
    var a = +m[1], mo = +m[2], j = +m[3], d = new Date(Date.UTC(a, mo - 1, j));
    return d.getUTCFullYear() === a && d.getUTCMonth() === mo - 1 && d.getUTCDate() === j;
  }
  function nombre(x) { return typeof x === "number" && isFinite(x); }
  function objet(x) { return x !== null && typeof x === "object" && !Array.isArray(x); }

  function etat(e) {
    var err = [];
    function ajouter(chemin, cle, v) { err.push(t(cle, { p: chemin, v: v == null ? "" : String(v) })); }
    function tableau(chemin, x, requis) {
      if (x == null) { if (requis) ajouter(chemin, "vTableau"); return []; }
      if (!Array.isArray(x)) { ajouter(chemin, "vTableau"); return []; }
      return x;
    }
    function texte(chemin, x, requis) { if (x == null || x === "") { if (requis) ajouter(chemin, "vTexte"); } else if (typeof x !== "string") ajouter(chemin, "vTexte"); }
    function date(chemin, x, requis) { if (x == null || x === "") { if (requis) ajouter(chemin, "vDate"); } else if (!dateOk(x)) ajouter(chemin, "vDate"); }
    function devise(chemin, x, requis) {
      if (x == null || x === "") { if (requis) ajouter(chemin, "vDevise", x); return; }
      if (typeof x !== "string" || !P.config.devise(x)) ajouter(chemin, "vDevise", x);
    }
    function num(chemin, x, requis) { if (x == null) { if (requis) ajouter(chemin, "vNombre"); } else if (!nombre(x)) ajouter(chemin, "vNombre"); }

    if (!objet(e)) { ajouter("(racine)", "vObjet"); return err; }

    // --- Profil ---
    if (e.profil != null && !objet(e.profil)) ajouter("profil", "vObjet");
    else if (e.profil) {
      var p = e.profil;
      texte("profil.nom", p.nom);
      devise("profil.deviseRef", p.deviseRef);
      date("profil.debutAffichage", p.debutAffichage);
      if (p.taux != null) {
        if (!objet(p.taux)) ajouter("profil.taux", "vObjet");
        else Object.keys(p.taux).forEach(function (c) {
          if (!P.config.devise(c)) ajouter("profil.taux." + c, "vDevise", c);
          else if (!nombre(p.taux[c]) || !(p.taux[c] > 0)) ajouter("profil.taux." + c, "vNombrePositif");
        });
      }
    }

    // --- Supports ---
    var ids = {}, comptes = tableau("comptes", e.comptes, true);
    comptes.forEach(function (c, i) {
      var ch = "comptes[" + i + "]";
      if (!objet(c)) return ajouter(ch, "vObjet");
      if (typeof c.id !== "string" || !c.id) ajouter(ch + ".id", "vTexte");
      else if (ids[c.id]) ajouter(ch + ".id", "vIdDouble", c.id); else ids[c.id] = true;
      texte(ch + ".nom", c.nom, true);
      if (FAMILLES.indexOf(c.famille) < 0) ajouter(ch + ".famille", "vValeur", c.famille);
      texte(ch + ".type", c.type);
      devise(ch + ".devise", c.devise);
      date(ch + ".dateOuverture", c.dateOuverture);
      date(ch + ".dateCloture", c.dateCloture);
      // 7D : suivi à part, biens personnels. dateAchat peut être partielle (« 2019 », « 2019-05 ») : l'année seule suffit
      if (c.horsTotal != null && typeof c.horsTotal !== "boolean") ajouter(ch + ".horsTotal", "vValeur", c.horsTotal);
      texte(ch + ".motifHorsTotal", c.motifHorsTotal); texte(ch + ".note", c.note); num(ch + ".valeurAchat", c.valeurAchat);
      if (c.dateAchat != null && c.dateAchat !== "" && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(String(c.dateAchat))) ajouter(ch + ".dateAchat", "vDate");
    });

    // --- Relevés : dates valides, triés, comptes existants, valeurs finies ---
    var snaps = tableau("snapshots", e.snapshots, true);
    snaps.forEach(function (s, i) {
      var ch = "snapshots[" + i + "]";
      if (!objet(s)) return ajouter(ch, "vObjet");
      date(ch + ".date", s.date, true);
      if (i > 0 && objet(snaps[i - 1]) && dateOk(s.date) && dateOk(snaps[i - 1].date) && s.date < snaps[i - 1].date) ajouter(ch + ".date", "vTri");
      tableau(ch + ".comptes", s.comptes, true).forEach(function (x, j) {
        var cx = ch + ".comptes[" + j + "]";
        if (!objet(x)) return ajouter(cx, "vObjet");
        if (typeof x.id !== "string" || !x.id) ajouter(cx + ".id", "vTexte"); else if (!ids[x.id]) ajouter(cx + ".id", "vRefCompte", x.id);
        num(cx + ".valeur", x.valeur, true);
      });
    });

    // --- Mouvements ---
    tableau("mouvements", e.mouvements).forEach(function (m, i) {
      var ch = "mouvements[" + i + "]";
      if (!objet(m)) return ajouter(ch, "vObjet");
      date(ch + ".date", m.date, true);
      if (typeof m.compteId !== "string" || !m.compteId) ajouter(ch + ".compteId", "vTexte"); else if (!ids[m.compteId]) ajouter(ch + ".compteId", "vRefCompte", m.compteId);
      if (TYPES_MVT.indexOf(m.type) < 0) ajouter(ch + ".type", "vValeur", m.type);
      num(ch + ".montant", m.montant, true);
      devise(ch + ".devise", m.devise);   // 7D : devise propre du mouvement (facultative)
    });

    // --- Lignes de portefeuille ---
    tableau("lignes", e.lignes).forEach(function (l, i) {
      var ch = "lignes[" + i + "]";
      if (!objet(l)) return ajouter(ch, "vObjet");
      if (typeof l.compteId !== "string" || !l.compteId) ajouter(ch + ".compteId", "vTexte"); else if (!ids[l.compteId]) ajouter(ch + ".compteId", "vRefCompte", l.compteId);
      texte(ch + ".nom", l.nom, true);
      num(ch + ".quantite", l.quantite, true); num(ch + ".cours", l.cours); num(ch + ".valeur", l.valeur); num(ch + ".pru", l.pru);
      date(ch + ".dateCours", l.dateCours);
    });

    // --- Revenus ---
    var rids = {};
    tableau("revenus", e.revenus).forEach(function (r, i) {
      var ch = "revenus[" + i + "]";
      if (!objet(r)) return ajouter(ch, "vObjet");
      if (r.id != null) { if (typeof r.id !== "string") ajouter(ch + ".id", "vTexte"); else if (rids[r.id]) ajouter(ch + ".id", "vIdDouble", r.id); else rids[r.id] = true; }
      if (!Number.isInteger(r.annee)) ajouter(ch + ".annee", "vNombre");
      if (r.mois != null && !(Number.isInteger(r.mois) && r.mois >= 1 && r.mois <= 12)) ajouter(ch + ".mois", "vValeur", r.mois);
      texte(ch + ".source", r.source, true);
      num(ch + ".montant", r.montant, true);
      devise(ch + ".devise", r.devise, true);
      texte(ch + ".note", r.note);
    });

    // --- Tombstones (7A) : traces de suppression {type, id | cle, maj, par} ---
    tableau("supprimes", e.supprimes).forEach(function (s, i) {
      var ch = "supprimes[" + i + "]";
      if (!objet(s)) return ajouter(ch, "vObjet");
      texte(ch + ".type", s.type, true);
      if (s.id == null && s.cle == null) ajouter(ch + ".id", "vTexte"); else if ((s.id != null && typeof s.id !== "string") || (s.cle != null && typeof s.cle !== "string")) ajouter(ch + ".id", "vTexte");
      texte(ch + ".maj", s.maj);
    });

    // --- Objectif et répartition cible ---
    if (e.objectif != null) { if (!objet(e.objectif)) ajouter("objectif", "vObjet"); else { num("objectif.cible", e.objectif.cible, true); var pe = e.objectif.perimetre; if (pe != null && typeof pe !== "string" && !objet(pe)) ajouter("objectif.perimetre", "vObjet"); } }
    if (e.repartitionCible != null) {
      if (!objet(e.repartitionCible)) ajouter("repartitionCible", "vObjet");
      else Object.keys(e.repartitionCible).forEach(function (k) { num("repartitionCible." + k, e.repartitionCible[k], true); });
    }
    return err;
  }
  return { etat: etat, dateOk: dateOk };
})();
P.validerEtat = P.valid.etat;
