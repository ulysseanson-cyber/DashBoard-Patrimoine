/* calc.js — tous les calculs (aucun affichage). Les montants sont convertis en EUR au taux fixe du profil. */
P.calc = {
  snaps: function (d) { return d.snapshots.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }); },
  compte: function (d, id) { return d.comptes.find(function (c) { return c.id === id; }); },
  // Conversion d'un montant d'un compte vers la devise de référence (taux manquant → 0, signalé par devisesSansTaux)
  eur: function (d, c, v) { return P.calc.versRef(v, c ? c.devise : null, d.profil) || 0; },
  /* ---- Devises (étape 5A) : profil.deviseRef + profil.taux = { CODE : valeur d'1 unité exprimée en devise de référence } ---- */
  deviseRef: function (profil) { return (profil && profil.deviseRef) || "EUR"; },
  // montant si devise = devise de référence, sinon montant × taux ; null si le taux manque.
  // (ancienne forme tolérée : 3e argument = nombre = taux AUD → EUR)
  versRef: function (montant, devise, profil) {
    if (typeof profil === "number") profil = { deviseRef: "EUR", taux: { AUD: profil } };
    if (!devise || devise === P.calc.deviseRef(profil)) return montant;
    var t = profil && profil.taux ? profil.taux[devise] : null;
    return typeof t === "number" && isFinite(t) && t > 0 ? montant * t : null;
  },
  // Codes des devises présentes dans les comptes, les revenus et les actifs suivis hors total
  devisesUtilisees: function (etat) {
    var u = {};
    (etat.comptes || []).forEach(function (c) { if (c.devise) u[c.devise] = 1; });
    (etat.revenus || []).forEach(function (r) { if (r.devise) u[r.devise] = 1; });
    (etat.mouvements || []).forEach(function (m) { if (m.devise) u[m.devise] = 1; });   // 7D : un mouvement garde sa devise d'origine
    return Object.keys(u).sort();
  },
  // Devises utilisées (hors référence) dont le taux est absent ou invalide
  devisesSansTaux: function (profil, etat) {
    return P.calc.devisesUtilisees(etat).filter(function (c) { return c !== P.calc.deviseRef(profil) && P.calc.versRef(1, c, profil) === null; });
  },
  // 7D : devises utilisées (hors référence) dont le taux a une date (tauxDate) vieille de plus de 60 jours
  tauxAnciens: function (profil, etat, aujourdhui) {
    var td = profil.tauxDate || {}, ref = P.calc.deviseRef(profil), lim = P.config.periSeuilTauxJours;
    return P.calc.devisesUtilisees(etat).filter(function (c) { return c !== ref && typeof td[c] === "string" && td[c] && P.calc.versRef(1, c, profil) !== null && P.calc.jours(td[c], aujourdhui) > lim; });
  },
  // Liste des devises à renseigner : taux ≤ 0 ou non fini, ou taux absent pour une devise utilisée (liste vide = tout est valide)
  validerTaux: function (profil, devisesUtilisees) {
    var ref = P.calc.deviseRef(profil), taux = profil.taux || {}, liste = [];
    Object.keys(taux).forEach(function (c) { if (c !== ref && !(typeof taux[c] === "number" && isFinite(taux[c]) && taux[c] > 0)) liste.push(c); });
    (devisesUtilisees || []).forEach(function (c) { if (c !== ref && liste.indexOf(c) < 0 && !(typeof taux[c] === "number" && isFinite(taux[c]) && taux[c] > 0)) liste.push(c); });
    return liste;
  },
  /* ---- 7D : périmètre par famille, supports « hors total », conversions entre devises ---- */
  // Périmètre du patrimoine : { epargne, investissement, autre, immobilier } (profil.perimetre). Ancienne forme tolérée : 2e argument booléen = « avec biens personnels ».
  perimetre: function (profil, avecMat) {
    var b = Object.assign({ epargne: true, investissement: true, autre: true }, profil && profil.perimetre);
    if (typeof avecMat === "boolean") b.autre = avecMat; else if (avecMat && typeof avecMat === "object") b = Object.assign(b, avecMat);
    b.immobilier = false; return b;
  },
  // Un support entre-t-il dans les totaux ? Jamais s'il est suivi à part (horsTotal), quel que soit le périmètre ; sinon selon sa famille.
  dansTotal: function (c, per) { return !!c && !c.horsTotal && per[c.famille] === true; },
  // Supports actifs comptés dans le patrimoine (financier = sans la famille « autre »)
  actifsTotal: function (d, financier) {
    var per = P.calc.perimetre(d.profil); return P.calc.actifs(d).filter(function (c) { return P.calc.dansTotal(c, per) && (!financier || c.famille !== "autre"); });
  },
  // Convertit un montant d'une devise à une autre au taux fixe du profil (via la devise de référence) ; null si un taux manque
  convertir: function (montant, de, vers, profil) {
    if (!de || !vers || de === vers) return montant;
    var r = P.calc.versRef(montant, de, profil); if (r === null) return null;
    if (vers === P.calc.deviseRef(profil)) return r;
    var t = profil && profil.taux ? profil.taux[vers] : null;
    return typeof t === "number" && isFinite(t) && t > 0 ? r / t : null;
  },
  // Devise d'un mouvement : la sienne, à défaut celle de son compte
  deviseMvt: function (d, m) { var c = P.calc.compte(d, m.compteId); return m.devise || (c ? c.devise : null); },
  // Total versé d'un compte, dans la devise du compte : chaque mouvement est converti depuis sa propre devise (taux manquant : 0, signalé par le bandeau)
  verse: function (d, id, date) {
    var c = id ? P.calc.compte(d, id) : null, vers = c ? c.devise : P.calc.deviseRef(d.profil);
    return d.mouvements.reduce(function (s, m) {
      if ((id && m.compteId !== id) || (date && m.date > date)) return s;
      return s + (P.calc.convertir(m.montant, P.calc.deviseMvt(d, m), vers, d.profil) || 0);
    }, 0);
  },
  // Total versé converti en devise de référence : chaque mouvement part de sa propre devise, au taux fixe courant
  verseRef: function (d, c, date) {
    return d.mouvements.reduce(function (s, m) {
      if (m.compteId !== c.id || (date && m.date > date)) return s;
      return s + (P.calc.versRef(m.montant, m.devise || c.devise, d.profil) || 0);
    }, 0);
  },
  // Mouvements convertis en devise de référence (pour le rythme réel des objectifs)
  mouvementsRef: function (d) { return d.mouvements.map(function (m) { return Object.assign({}, m, { montant: P.calc.versRef(m.montant, P.calc.deviseMvt(d, m), d.profil) || 0 }); }); },
  // Totaux par famille d'un relevé : seuls les supports comptés (pas les « hors total »). Le patrimoine additionne les familles du périmètre.
  totaux: function (d, s, avecMat) {
    var per = P.calc.perimetre(d.profil, avecMat), t = { epargne: 0, investissement: 0, autre: 0 };
    s.comptes.forEach(function (e) { var c = P.calc.compte(d, e.id); if (c && !c.horsTotal) t[c.famille] = (t[c.famille] || 0) + P.calc.eur(d, c, e.valeur); });
    t.patrimoine = Object.keys(t).filter(function (f) { return per[f] === true; }).reduce(function (a, f) { return a + t[f]; }, 0);
    return t;
  },
  // Plus-value : famille investissement comptée uniquement (valeur − total versé)
  plusValue: function (d, s) {
    var v = 0, ver = 0, per = P.calc.perimetre(d.profil);
    s.comptes.forEach(function (e) { var c = P.calc.compte(d, e.id);
      if (c && c.famille === "investissement" && P.calc.dansTotal(c, per)) { v += P.calc.eur(d, c, e.valeur); ver += P.calc.verseRef(d, c, s.date); } });
    return { pv: v - ver, verse: ver, pct: ver ? (v - ver) / ver * 100 : null };
  },
  /* ---- 7D : biens personnels — date d'achat (l'année seule suffit) et durée de détention ---- */
  // Texte saisi → { ok, iso } avec iso = "" | "AAAA" | "AAAA-MM" | "AAAA-MM-JJ" (accepte aussi jj/mm/aaaa et mm/aaaa)
  dateAchat: function (brut) {
    var x = String(brut == null ? "" : brut).trim(), m;
    if (x === "") return { ok: true, iso: "" };
    if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(x))) x = m[3] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2);
    else if ((m = /^(\d{1,2})\/(\d{4})$/.exec(x))) x = m[2] + "-" + ("0" + m[1]).slice(-2);
    if (/^\d{4}$/.test(x)) return { ok: +x >= 1900 && +x <= 2200, iso: x };
    if (/^\d{4}-\d{2}$/.test(x)) { var mo = +x.slice(5); return { ok: mo >= 1 && mo <= 12, iso: x }; }
    return { ok: P.valid ? P.valid.dateOk(x) : /^\d{4}-\d{2}-\d{2}$/.test(x), iso: x };
  },
  // Durée de détention : { mois, approx } (approx = année seule : durée connue à l'année près) ; null si pas de date ou date dans le futur
  detention: function (dateAchat, aujourdhui) {
    if (!dateAchat) return null;
    var p = String(dateAchat).split("-").map(Number), a = aujourdhui.split("-").map(Number), n;
    if (p.length === 1) { n = (a[0] - p[0]) * 12; return n < 0 ? null : { mois: n, approx: true }; }
    n = (a[0] - p[0]) * 12 + (a[1] - p[1]) - (p.length === 3 && a[2] < p[2] ? 1 : 0);
    return n < 0 ? null : { mois: n, approx: false };
  },
  // Lignes d'un compte : si le cours manque, cours = valeur / quantité ; PV = qté×cours − qté×PRU
  lignes: function (d, id) {
    return d.lignes.filter(function (l) { return l.compteId === id; }).map(function (l) {
      var cours = l.cours != null ? l.cours : (l.quantite ? (l.valeur || 0) / l.quantite : 0), val = l.quantite * cours;
      return Object.assign({}, l, { cours: cours, val: val, pv: l.pru != null ? val - l.quantite * l.pru : null });
    });
  },
  // Comptes actifs = non clôturés ET présents dans le dernier relevé (un ancien compte remplacé, comme l'agrégat « Livrets », n'en fait pas partie)
  actifs: function (d) { var s = P.calc.snaps(d).pop(); return d.comptes.filter(function (c) { return !c.dateCloture && s && s.comptes.some(function (e) { return e.id === c.id; }); }); },
  estEspeces: function (l) { return !!l.especes || /^(esp[èe]ces|cash)/i.test(l.nom || ""); },
  sommeLignes: function (d, id) { return P.calc.lignes(d, id).reduce(function (s, l) { return s + l.val; }, 0); },
  /* ---- Étape 3 : fonctions pures. Aucun arrondi ici (arrondi à l'affichage seulement). ---- */
  jours: function (a, b) { var t = function (i) { var p = i.split("-"); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }; return Math.round((t(b) - t(a)) / 864e5); },   // nombre de jours de a à b
  ajouterMois: function (iso, n) {
    var p = iso.split("-").map(Number), m0 = p[1] - 1 + n, y = p[0] + Math.floor(m0 / 12), m = ((m0 % 12) + 12) % 12, j = Math.min(p[2], new Date(Date.UTC(y, m + 1, 0)).getUTCDate());
    return y + "-" + ("0" + (m + 1)).slice(-2) + "-" + ("0" + j).slice(-2);
  },
  // Mois calendaires jusqu'à l'échéance (minimum 1), +1 si le jour de l'échéance dépasse celui d'aujourd'hui
  moisRestants: function (aujourdhui, echeance) {
    var a = aujourdhui.split("-").map(Number), e = echeance.split("-").map(Number), n = (e[0] - a[0]) * 12 + e[1] - a[1] + (e[2] > a[2] ? 1 : 0);
    return Math.max(1, n);   // le minimum 1 s'applique APRÈS le +1 (7A) : 2026-12-13 depuis 2026-12-03 = 0 mois + 1 = 1
  },
  objectif: function (o) {
    var restant = Math.max(0, o.cible - o.valeur), r = { restant: restant, atteint: restant === 0, progression: o.cible > 0 ? Math.min(1, o.valeur / o.cible) : 1, echeanceDepassee: false };
    if (o.mode === "mensuel") {
      if (!(o.mensuel > 0)) throw new Error("err_mensuel_nul");   // clé de texte (traduite à l'affichage)
      r.mensuel = o.mensuel; r.mois = Math.ceil(restant / o.mensuel); r.dateAtteinte = P.calc.ajouterMois(o.aujourdhui, r.mois);
    } else {
      r.mois = P.calc.moisRestants(o.aujourdhui, o.echeance); r.mensuel = restant / r.mois; r.dateAtteinte = o.echeance; r.echeanceDepassee = o.echeance < o.aujourdhui && !r.atteint;
    }
    r.annuel = r.mensuel * 12; return r;
  },
  /* 7F : présentation d'un objectif en mode « échéance » selon le temps restant. Fonction PURE (aucun accès aux données, aucun arrondi).
     entrée : { objectif: résultat de objectif(), jours: jours entre aujourd'hui et l'échéance, rythmeReel: €/mois, aujourdhui?: "AAAA-MM-JJ" (pour la date au rythme actuel) }
     sortie : { type: "unique" (≤ 31 j) | "mensuel" | "depassee" (jours ≤ 0, objectif non atteint),
                bascule: "masquee" | "desactivee" (< 12 mois) | "active" (≥ 365 j),
                jours, restant, mois, mensuel, annuel, semaine (≈ €/semaine si type unique et jours ≥ 7, sinon null),
                rythme: { actif: rythme > 0, montant, mois (arrondi sup. de restant ÷ rythme) , date (si aujourdhui fourni) } } */
  presentationObjectif: function (a) {
    var r = a.objectif, j = a.jours, reel = a.rythmeReel || 0, type, bascule;
    if (j <= 0 && !r.atteint) { type = "depassee"; bascule = "masquee"; }
    else if (j <= 31) { type = "unique"; bascule = "masquee"; }
    else if (j < 365) { type = "mensuel"; bascule = "desactivee"; }
    else { type = "mensuel"; bascule = "active"; }
    var rythme = { actif: reel > 0, montant: reel, mois: null, date: null };
    if (reel > 0) { rythme.mois = Math.ceil(r.restant / reel); if (a.aujourdhui) rythme.date = P.calc.ajouterMois(a.aujourdhui, rythme.mois); }
    return { type: type, bascule: bascule, jours: j, restant: r.restant, mois: r.mois, mensuel: r.mensuel, annuel: r.annuel,
      semaine: type === "unique" && j >= 7 ? r.restant / (j / 7) : null, rythme: rythme };
  },
  // Versements nets des 90 derniers jours / 3 (mouvements déjà signés). Compte ouvert depuis moins de 3 mois : / mois écoulés (min. 1)
  rythmeReel: function (mouvements, ids, aujourdhui, ouvertures) {
    var s = 0, div = 3;
    mouvements.forEach(function (m) { var j = P.calc.jours(m.date, aujourdhui); if (ids.indexOf(m.compteId) >= 0 && j >= 0 && j <= 90) s += m.montant; });
    var ops = ouvertures ? ids.map(function (id) { return ouvertures[id]; }).filter(Boolean).sort() : [];
    if (ops.length && ops.length === ids.length && P.calc.jours(ops[0], aujourdhui) < 90) { var a = ops[0].split("-").map(Number), b = aujourdhui.split("-").map(Number); div = Math.max(1, (b[0] - a[0]) * 12 + b[1] - a[1]); }
    return s / div;
  },
  statutRythme: function (reel, necessaire, atteint) { return atteint ? "atteint" : reel * 10 >= necessaire * 11 ? "en avance" : reel * 10 >= necessaire * 9 ? "dans le rythme" : "en retard"; },
  // valeurs {id: €}, cibles {id: %} → par compte : part actuelle, cible, écart en points et en € (négatif = sous-pondéré)
  ecartRepartition: function (valeurs, cibles) {
    var total = Object.keys(valeurs).reduce(function (a, k) { return a + valeurs[k]; }, 0), r = {};
    Object.keys(valeurs).forEach(function (k) { var part = total ? valeurs[k] / total * 100 : 0, c = cibles[k]; r[k] = { partActuelle: part, cible: c == null ? null : c, ecartPoints: c == null ? 0 : part - c, ecartEuros: c == null ? 0 : valeurs[k] - c / 100 * total }; });
    return r;
  },
  /* ---- Fonctions liées aux données (rappel, objectif épinglé) ---- */
  rappelDe: function (c) { return c.rappel || (c.famille === "autre" ? "jamais" : "auto"); },
  ouvertures: function (d) { var o = {}; d.comptes.forEach(function (c) { if (c.dateOuverture) o[c.id] = c.dateOuverture; }); return o; },
  derniereSaisie: function (d, id, jusquA) { var r = null; d.snapshots.forEach(function (s) { if ((s.saisis || []).indexOf(id) >= 0 && (!jusquA || s.date <= jusquA) && (!r || s.date > r)) r = s.date; }); return r; },
  derniereMaj: function (d) { var r = null; d.snapshots.forEach(function (s) { if ((s.saisis || []).length && (!r || s.date > r)) r = s.date; }); return r; },
  comptesEnRetard: function (d, aujourdhui) {
    if (!d.profil.rappelJours) return [];
    return P.calc.actifs(d).filter(function (c) { var ds = P.calc.derniereSaisie(d, c.id); return P.calc.rappelDe(c) === "auto" && (!ds || P.calc.jours(ds, aujourdhui) > d.profil.rappelJours); }).map(function (c) { return c.id; });
  },
  /* 7F : le périmètre d'un OBJECTIF est propre à l'objectif : { epargne, investissement, autre } (booléens).
     Il ne lit JAMAIS profil.perimetre (réglage d'affichage). Anciennes formes : "total" → les trois ; "financier" → autre faux ; absent → les trois.
     Un support « suivi à part » n'est jamais compté. */
  perimetreObjectif: function (o) {
    var p = o && o.perimetre;
    if (p && typeof p === "object") return { epargne: p.epargne !== false, investissement: p.investissement !== false, autre: p.autre !== false };
    return { epargne: true, investissement: true, autre: p !== "financier" };
  },
  // Famille(s) d'un périmètre d'objectif, dans l'ordre d'affichage
  famillesObjectif: function (per) { return ["epargne", "investissement", "autre"].filter(function (f) { return per[f] === true; }); },
  // Valeur (devise de référence) des supports du dernier relevé dans le périmètre d'objectif donné (objet, ou ancienne forme texte)
  valeurPerimetre: function (d, perimetre) {
    var s = P.calc.snaps(d).pop(); if (!s) return 0;
    var per = P.calc.perimetreObjectif({ perimetre: perimetre });
    return s.comptes.reduce(function (a, e) { var c = P.calc.compte(d, e.id); return c && P.calc.dansTotal(c, per) ? a + P.calc.eur(d, c, e.valeur) : a; }, 0);
  },
  // « Objectif — Patrimoine complet » (trois familles) sinon « Objectif — Épargne + Placements », etc.
  titreObjectif: function (per) {
    var f = P.calc.famillesObjectif(per);
    return P.t("objTitre", { x: f.length === 3 ? P.t("patComplet") : f.map(function (k) { return P.t("fam_" + k); }).join(" + ") });
  },
  // Objectif épinglé : { id, o, nom, valeur, ids } ou null
  refObjectif: function (d, ep) {
    if (!ep) return null;
    if (ep === "global") {
      var o = d.objectif; if (!o) return null; var per = P.calc.perimetreObjectif(o);
      return { id: "global", o: o, nom: P.calc.titreObjectif(per), valeur: P.calc.valeurPerimetre(d, per),
        ids: P.calc.actifs(d).filter(function (c) { return P.calc.dansTotal(c, per); }).map(function (c) { return c.id; }) };
    }
    var c = P.calc.compte(d, ep); if (!c || !c.objectif || c.dateCloture) return null;
    var dv = P.store.derniereValeur(d, ep);
    return { id: ep, o: c.objectif, nom: c.nom, valeur: dv ? P.calc.eur(d, c, dv.valeur) : 0, ids: [ep] };
  },
  /* ---- Étape 4 : revenus. Fonctions pures : l'année courante et le taux sont passés en paramètre, aucun arrondi. ---- */
  // Années affichées : de min(année courante − 2, plus ancienne saisie) à max(année courante, plus récente saisie), sans trou
  plageAnnees: function (revenus, anneeCourante) {
    var an = (revenus || []).map(function (r) { return r.annee; }), deb = Math.min.apply(null, an.concat(anneeCourante - 2)), fin = Math.max.apply(null, an.concat(anneeCourante)), r = [];
    for (var a = deb; a <= fin; a++) r.push(a);
    return r;
  },
  // Les options peuvent porter { profil } (forme actuelle) ou { taux } (ancienne forme : taux AUD → EUR)
  profilDe: function (o) { return o.profil || { deviseRef: "EUR", taux: { AUD: o.taux } }; },
  // mode « converti » : tout en devise de référence (taux manquant → 0) ; sinon seulement les lignes de cette devise, montant d'origine
  revenuDansMode: function (r, mode, profil) {
    if (mode === "converti") return P.calc.versRef(r.montant, r.devise, profil) || 0;
    return r.devise === mode ? r.montant : null;      // null = ligne ignorée dans ce mode
  },
  // Ajoute une ligne à un cumul { total, parSource, origine: {source: {EUR, AUD}}, parDevise: {EUR, AUD} }
  _cumul: function (c, r, v) {
    c.total += v; c.parSource[r.source] = (c.parSource[r.source] || 0) + v;
    var o = c.origine[r.source] = c.origine[r.source] || {}; o[r.devise] = (o[r.devise] || 0) + r.montant; c.parDevise[r.devise] = (c.parDevise[r.devise] || 0) + r.montant;
  },
  _vide: function () { return { total: 0, parSource: {}, origine: {}, parDevise: {} }; },
  // → { 2025: { total, parSource, origine, parDevise, enCours }, … } pour chaque année demandée
  revenusParAnnee: function (revenus, o) {
    var res = {};
    (o.annees || []).forEach(function (a) { res[a] = P.calc._vide(); res[a].enCours = a === o.anneeCourante; });
    (revenus || []).forEach(function (r) { var c = res[r.annee], v = P.calc.revenuDansMode(r, o.mode, P.calc.profilDe(o)); if (c && v != null) P.calc._cumul(c, r, v); });
    return res;
  },
  // → { mois: [12 entrées { mois, total, parSource, origine, parDevise }], nonVentile: total des lignes de l'année sans mois }
  revenusParMois: function (revenus, annee, o) {
    var mois = [], nonVentile = 0, i;
    for (i = 1; i <= 12; i++) { var m = P.calc._vide(); m.mois = i; mois.push(m); }
    (revenus || []).forEach(function (r) {
      if (r.annee !== annee) return;
      var v = P.calc.revenuDansMode(r, o.mode, P.calc.profilDe(o)); if (v == null) return;
      if (r.mois >= 1 && r.mois <= 12) P.calc._cumul(mois[r.mois - 1], r, v); else nonVentile += v;
    });
    return { mois: mois, nonVentile: nonVentile };
  },
  // (actuel − précédent) / précédent ; null si le précédent est absent ou nul
  variation: function (actuel, precedent) { return precedent == null || precedent === 0 ? null : (actuel - precedent) / precedent; },
  // Renvoie null si la ligne est valide, sinon le code de l'erreur (le texte est dans i18n : rvE_<code>)
  validerRevenu: function (r, anneeCourante, moisCourant) {
    if (!(typeof r.montant === "number" && isFinite(r.montant) && r.montant > 0)) return "montant";
    if (!P.config.devise(r.devise)) return "devise";
    if (!(Number.isInteger(r.annee) && r.annee >= 2000)) return "annee";
    if (r.annee > anneeCourante) return "anneeFuture";
    if (r.mois != null) {
      if (!(Number.isInteger(r.mois) && r.mois >= 1 && r.mois <= 12)) return "mois";
      if (r.annee === anneeCourante && moisCourant != null && r.mois > moisCourant) return "moisFutur";
    }
    return null;
  },
  // Sources classées par total converti décroissant (sert à donner une couleur stable à chaque source)
  ordreSources: function (revenus, profil) {
    var t = {}; (revenus || []).forEach(function (r) { t[r.source] = (t[r.source] || 0) + (P.calc.versRef(r.montant, r.devise, profil) || 0); });
    return Object.keys(t).sort(function (a, b) { return t[b] - t[a] || (a < b ? -1 : 1); });
  }

};
P.calc.versEUR = P.calc.versRef;   // alias : aucun ancien appel n'est cassé
