/* csv.js — export CSV de 5 tableaux (supports actuels, historique, mouvements, lignes, revenus).
   UTF-8 avec BOM, fins de ligne CRLF, dates ISO, nombres non arrondis. Deux formats : « fr » (; et virgule) et « int » (, et point).
   Une cellule TEXTE commençant par = + - @ tabulation ou retour chariot est préfixée par une apostrophe (pas d'exécution de formule). */
P.csv = (function () {
  var F = P.format, K = P.calc, t = P.t;
  var TABLES = ["supports", "historique", "mouvements", "lignes", "revenus"];
  var COLONNES = {
    supports: ["id", "nom", "famille", "type", "devise", "valeur", "valeur_ref", "total_verse", "plus_value", "plus_value_pct", "date_ouverture", "derniere_maj", "objectif_cible", "cible_repartition_pct", "valeur_achat", "date_achat", "hors_total", "motif_hors_total"],
    historique: ["date", "compte", "famille", "devise", "valeur", "valeur_ref"],
    mouvements: ["date", "compte", "type", "montant", "devise"],
    lignes: ["compte", "nom", "ticker", "quantite", "pru", "cours", "valeur", "plus_value"],
    revenus: ["annee", "mois", "source", "montant", "devise", "montant_ref", "note"]
  };

  // ---------- Mise en forme d'une cellule ----------
  function chiffres(x) {
    var s = String(x);
    return /e/i.test(s) ? x.toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 20 }) : s;   // jamais de notation scientifique
  }
  function separateur(fmt) { return fmt === "fr" ? ";" : ","; }
  function cellule(v, fmt) {
    if (v == null || v === "") return "";
    if (typeof v === "number") { if (!isFinite(v)) return ""; var n = chiffres(v); return fmt === "fr" ? n.replace(".", ",") : n; }
    var s = String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;   // anti-injection de formule
    if (s.indexOf(separateur(fmt)) >= 0 || /["\r\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function ligne(cases, fmt) { return cases.map(function (c) { return cellule(c, fmt); }).join(separateur(fmt)); }
  // entetes : textes ; lignes : tableaux de valeurs brutes. Résultat : BOM + lignes séparées par CRLF (dernière ligne terminée)
  function texte(entetes, lignes, fmt) {
    return "﻿" + [ligne(entetes, fmt)].concat(lignes.map(function (l) { return ligne(l, fmt); })).join("\r\n") + "\r\n";
  }

  // ---------- Construction des 5 tableaux (valeurs brutes, non arrondies) ----------
  var vide = function (x) { return x == null ? "" : x; };
  var nomCompte = function (d, id) { var c = K.compte(d, id); return c ? c.nom : id; };
  function enRef(d, montant, devise) { var r = K.versRef(montant, devise, d.profil); return r == null ? "" : r; }   // taux manquant : vide

  function tableau(nom, d) {
    var snaps = K.snaps(d), der = snaps[snaps.length - 1], r = [];
    if (nom === "supports") {
      if (der) K.actifs(d).forEach(function (c) {
        var e = der.comptes.find(function (x) { return x.id === c.id; }), val = e.valeur, ver = K.verse(d, c.id), inv = c.famille === "investissement";
        r.push([c.id, c.nom, c.famille, c.type, c.devise, val, enRef(d, val, c.devise), ver, inv ? val - ver : "", inv && ver ? (val - ver) / ver * 100 : "",
          vide(c.dateOuverture), vide(K.derniereSaisie(d, c.id)), c.objectif ? vide(c.objectif.cible) : "", vide((d.repartitionCible || {})[c.id]),
          c.famille === "autre" ? vide(c.valeurAchat) : "", c.famille === "autre" ? vide(c.dateAchat) : "", c.horsTotal ? 1 : "", vide(c.motifHorsTotal)]);
      });
    } else if (nom === "historique") {
      snaps.forEach(function (s) { s.comptes.forEach(function (e) { var c = K.compte(d, e.id) || {}; r.push([s.date, c.nom || e.id, vide(c.famille), vide(c.devise), e.valeur, c.devise ? enRef(d, e.valeur, c.devise) : ""]); }); });
    } else if (nom === "mouvements") {
      d.mouvements.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }).forEach(function (m) {
        var c = K.compte(d, m.compteId) || {}; r.push([m.date, c.nom || m.compteId, m.type, m.montant, vide(m.devise || c.devise)]); });   // 7D : devise propre du mouvement
    } else if (nom === "lignes") {
      d.comptes.forEach(function (c) { K.lignes(d, c.id).forEach(function (l) { r.push([c.nom, l.nom, vide(l.ticker), l.quantite, vide(l.pru), l.cours, l.val, vide(l.pv)]); }); });
    } else if (nom === "revenus") {
      d.revenus.forEach(function (v) { r.push([v.annee, vide(v.mois), v.source, v.montant, v.devise, enRef(d, v.montant, v.devise), vide(v.note)]); });
    }
    return { colonnes: COLONNES[nom], lignes: r };
  }
  function entetes(nom) { return COLONNES[nom].map(function (c) { return t("h_" + c); }); }
  function generer(nom, d, fmt) { var tb = tableau(nom, d); return texte(entetes(nom), tb.lignes, fmt); }
  function formatDefaut() { return P.i18n.langue === "fr" ? "fr" : "int"; }
  function nomFichier(nom) { return "patrimoine_" + nom + "_" + F.aujourdhui() + ".csv"; }

  // ---------- Fenêtre « Exporter en CSV » ----------
  function ouvrir(E) {
    P.modales.ouvrir({ titre: t("csvTitre"), ok: t("csvTelecharger"),
      champs: [
        { id: "table", label: t("csvTableau"), type: "select", valeur: "supports", options: TABLES.map(function (x) { return [x, t("csv_" + x)]; }) },
        { id: "format", label: t("csvFormat"), type: "select", valeur: formatDefaut(), options: [["fr", t("csvFmtFr")], ["int", t("csvFmtInt")]] }],
      onOk: function (v) {
        var tb = tableau(v.table, E.d);
        if (!tb.lignes.length) return t("csvVide");
        P.sauvegarde.telecharger(generer(v.table, E.d, v.format), nomFichier(v.table), "text/csv;charset=utf-8");
        P.ui.toast(t("csvOk"), false);
      } });
  }
  return { TABLES: TABLES, COLONNES: COLONNES, cellule: cellule, ligne: ligne, texte: texte, tableau: tableau, entetes: entetes, generer: generer, ouvrir: ouvrir, formatDefaut: formatDefaut };
})();
