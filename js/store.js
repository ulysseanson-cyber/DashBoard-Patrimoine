/* store.js — localStorage, import/export JSON et migrations de format. L'historique (snapshots) n'est jamais écrasé ici. */
P.store = {
  // Erreur « propre » : message déjà traduit (clé + variables) et code lisible par le programme
  erreur: function (code, cle, vars) { var e = new Error(P.t(cle, vars)); e.code = code; return e; },
  vide: function () {
    return { schemaVersion: P.config.schemaVersion,
      profil: { nom: "", langue: P.i18n.detecter(), theme: "dark", centimes: "petits", deviseRef: "EUR", taux: {}, tauxDate: {}, debutAffichage: "2025-01-01", rappelJours: 30, perimetre: { epargne: true, investissement: true, autre: false, immobilier: false }, objectifEpingle: null, anneeDebutRevenus: null, affichageEffort: "mensuel", derniereSauvegarde: null, modifsDepuisSauvegarde: 0, rappelSauvegardeJours: 30, exemple: false, donneesMaj: {}, synchro: null, revenusVue: { mode: "converti", periode: "annee", annee: P.format.anneeCourante() } },
      comptes: [], lignes: [], snapshots: [], mouvements: [], revenus: [], objectif: null, repartitionCible: {}, supprimes: [] };
  },
  /* Migrations : chaque entrée fait passer un état de la version « de » à la version « vers ». Pour la prochaine évolution,
     ajouter UNE entrée ici (et monter P.config.schemaVersion) ; migrer() les applique dans l'ordre. */
  MIGRATIONS: [
    { de: 2, vers: 3, fn: function (e) {
      var p = e.profil = e.profil || {};
      if (p.tauxAUDEUR == null) {   // très ancien format : taux porté par le dernier relevé
        var sf = (e.snapshots || []).filter(function (s) { return s.tauxChange; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).pop();
        if (sf) p.tauxAUDEUR = sf.tauxChange.valeur;
      }
      p.deviseRef = p.deviseRef || "EUR";
      p.taux = p.taux || {};
      if (typeof p.tauxAUDEUR === "number") p.taux.AUD = p.tauxAUDEUR;
      delete p.tauxAUDEUR;
      if (typeof p.tauxDate === "string") p.tauxDate = { AUD: p.tauxDate }; else if (!p.tauxDate) delete p.tauxDate;   // la date du taux devient « par devise »
    } },
    // 7A : identifiant d'appareil, ids stables, maj / par / maj_incertaine sur chaque enregistrement, supprimes[] (voir fusion.js)
    { de: 3, vers: 4, fn: function (e) { P.fusion.migrerV4(e); } },
    // 7D : périmètre par famille, supports « suivi à part » (horsTotal), valeurAchat (voir fusion.js)
    { de: 4, vers: 5, fn: function (e) { P.fusion.migrerV5(e); } },
    // 7F : périmètre propre à l'objectif global (voir fusion.js)
    { de: 5, vers: 6, fn: function (e) { P.fusion.migrerV6(e); } }
  ],
  // Amène un état à la version courante. Version supérieure : refusée. Un état déjà à jour n'est pas modifié (idempotent).
  migrer: function (etat) {
    var v = etat && etat.schemaVersion, max = P.config.schemaVersion;
    if (typeof v !== "number") throw P.store.erreur("format", "erreurImport");
    if (v > max) throw P.store.erreur("versionFuture", "erreurVersion", { v: v, max: max });
    P.store.MIGRATIONS.forEach(function (m) { if (etat.schemaVersion === m.de) { m.fn(etat); etat.schemaVersion = m.vers; } });
    return etat;
  },
  // Complète un objet de la version courante avec les valeurs par défaut manquantes
  completer: function (o) {
    var v = P.store.vide();
    Object.keys(v).forEach(function (k) { if (o[k] == null) o[k] = v[k]; });
    o.profil = Object.assign(v.profil, o.profil);
    var per = o.profil.perimetre && typeof o.profil.perimetre === "object" ? o.profil.perimetre : {};   // 7D : périmètre par famille (immobilier : toujours faux)
    o.profil.perimetre = { epargne: per.epargne !== false, investissement: per.investissement !== false, autre: per.autre != null ? !!per.autre : !!v.profil.perimetre.autre, immobilier: false };
    delete o.profil.avecMateriel;
    P.fusion.migrerV6(o);   // un objectif global resté à l'ancienne forme (texte) est normalisé
    o.snapshots.forEach(function (s) { delete s.horsTotal; });
    if (!Array.isArray(o.supprimes)) o.supprimes = [];
    if (!o.profil.donneesMaj || typeof o.profil.donneesMaj !== "object") o.profil.donneesMaj = {};
    if (["dark", "light", "auto"].indexOf(o.profil.theme) < 0) o.profil.theme = "dark";
    if (o.profil.langue !== "fr" && o.profil.langue !== "en") o.profil.langue = P.i18n.detecter();
    o.profil.revenusVue = Object.assign({ mode: "converti", periode: "annee", annee: P.format.anneeCourante() }, o.profil.revenusVue);
    // Revenus : chaque ligne reçoit un id ; l'ancien champ « date » et « type » sont ignorés ; mois/note restent facultatifs
    var maxId = 0; (o.revenus || []).forEach(function (r) { var n = /^r(\d+)$/.exec(r.id || ""); if (n) maxId = Math.max(maxId, +n[1]); });
    (o.revenus || []).forEach(function (r) { if (!r.id) r.id = "r" + (++maxId); delete r.date; delete r.type; });
    o.mouvements.forEach(function (m) { m.montant = m.type === "retrait" ? -Math.abs(m.montant) : Math.abs(m.montant); });   // retrait = négatif
    o.comptes.forEach(function (c) { if (c.nuance == null) c.nuance = P.store.nuanceLibre(o, c.famille); });
    o.comptes.forEach(function (c) { if (!c.rappel) c.rappel = c.famille === "autre" ? "jamais" : "auto"; });
    var tri = o.snapshots.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });   // anciens relevés sans « saisis » : comptes nouveaux ou dont la valeur change
    tri.forEach(function (s, i) { if (!Array.isArray(s.saisis)) { var pr = tri[i - 1]; s.saisis = s.comptes.filter(function (e) { var q = pr && pr.comptes.find(function (x) { return x.id === e.id; }); return !q || q.valeur !== e.valeur; }).map(function (e) { return e.id; }); } });
    return o;
  },
  charger: function () {
    try { var t = localStorage.getItem(P.config.cle); if (t) return P.store.initAppareil(P.store.lire(t)); }
    catch (e) { if (e.code === "versionFuture") P.store.verrou = e.message; }   // données d'une version plus récente : on ne les écrase jamais
    P.store.premier = !P.store.verrou && !window.SEED_PRIVE;   // ni données enregistrées, ni seed : écran de bienvenue
    return P.store.initAppareil(P.store.depart());
  },
  // Identité de CET appareil (7A) : créée au premier lancement, gardée en mémoire puis écrite dans chaque sauvegarde.
  // Un import ou une restauration ne peut donc jamais lui faire prendre l'identité d'un autre appareil.
  appareil: null,
  initAppareil: function (d) {
    var p = d.profil = d.profil || {};
    if (!P.store.appareil) P.store.appareil = { id: p.appareilId || P.fusion.nouvelAppareilId(), nom: p.appareilNom || P.fusion.nomAppareil() };
    p.appareilId = P.store.appareil.id; p.appareilNom = P.store.appareil.nom;
    return d;
  },
  renommerAppareil: function (nom) { P.store.appareil = P.store.appareil || { id: P.fusion.nouvelAppareilId() }; P.store.appareil.nom = nom; },
  sauver: function (d) { if (P.store.verrou) return; P.store.initAppareil(d); try { localStorage.setItem(P.config.cle, JSON.stringify(d)); } catch (e) {} },
  // Texte JSON → données de la version courante (accepte aussi l'ancien format data_patrimoine.js ; migre les versions plus anciennes).
  lire: function (texte) {
    var o = JSON.parse(texte);
    if (!o.schemaVersion && Array.isArray(o.snapshots)) o = P.store.depuisAncien(o);
    o = P.store.migrer(o);
    if (!Array.isArray(o.comptes) || !Array.isArray(o.snapshots)) throw P.store.erreur("format", "erreurImport");
    return P.store.completer(o);
  },
  exporter: function (d) { return JSON.stringify(d, null, 2); },
  // Migration de l'ancien format (categorie / sousElements / tauxChange) vers le schéma v2
  depuisAncien: function (o) {
    var fam = { Investissements: "investissement", Crypto: "investissement", "Épargne": "epargne", "Liquidités": "epargne", Autres: "autre" };
    var typ = { pea: "PEA", pee: "PEE", "assurance-vie": "assurance-vie", crypto: "crypto", voiture: "matériel" };
    var d = P.store.vide(), vus = {}, tri = o.snapshots.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    tri.forEach(function (s) {
      d.snapshots.push({ date: s.date, label: s.label, horsTotal: s.horsTotal || [], passifs: s.passifs || null,
        comptes: s.comptes.map(function (a) {
          if (!vus[a.id]) { vus[a.id] = 1; var f = fam[a.categorie] || "autre";
            d.comptes.push({ id: a.id, famille: f, type: typ[a.id] || (f === "epargne" ? "épargne" : "autre"), nom: a.nom, devise: a.devise || "EUR", dateOuverture: null }); }
          return { id: a.id, valeur: a.valeur };
        }) });
    });
    d.profil.perimetre.autre = true;   // l'ancien format comptait la famille « Autres » dans le patrimoine
    P.fusion.migrerV5(d);   // ancien « horsTotal » de relevé → supports suivis à part
    var der = tri[tri.length - 1] || { comptes: [] };   // les lignes détaillées existent seulement au dernier relevé
    der.comptes.forEach(function (a) { (a.sousElements || []).forEach(function (se) { d.lignes.push({ compteId: a.id, nom: se.nom, quantite: 1, valeur: se.valeur }); }); });
    var types = { versement: "versement", retrait: "retrait", "intéressement": "interessement", "versement+abondement": "versement" };
    d.mouvements = (o.mouvements || []).map(function (m) {
      var c = d.comptes.find(function (c) { return c.nom.indexOf(m.compte) === 0; });
      return { date: m.date, compteId: c ? c.id : m.compte, type: types[m.type] || "versement", montant: Math.abs(m.montant) };
    });
    d.revenus = (o.revenus || []).map(function (r) { return { annee: r.annee, source: r.source, montant: r.montant, devise: r.devise }; });
    var fx = (tri[tri.length - 1] || {}).tauxChange;
    if (fx) { d.profil.taux.AUD = fx.valeur; d.profil.tauxDate.AUD = fx.date; }
    if (o.meta && o.meta.dateDebutSuivi) d.profil.debutAffichage = o.meta.dateDebutSuivi;
    return d;
  }
};

/* ---- Étape 2A : toute modification passe par commit() ---- */
P.store.prec = null;   // copie JSON de l'état précédent (annulation 1 niveau)
// action(d) modifie les données ; elle peut renvoyer un message (toast) ou { etat: nouvelles données }
P.store.commit = function (action) {
  var E = P.app.E, avant = JSON.stringify(E.d), res, msg = P.t("enregistre");
  try { res = action(E.d); } catch (e) { E.d = JSON.parse(avant); throw e; }
  P.store.prec = avant;
  if (typeof res === "string") msg = res; else if (res && res.etat) E.d = res.etat;
  // 7A : maj / par sur tout ce qui est créé ou modifié, tombstone pour tout ce qui est supprimé (pas pour un remplacement complet ni une fusion, déjà datés)
  if (!(res && res.etat)) { P.store.initAppareil(E.d); P.fusion.estampiller(JSON.parse(avant), E.d, { par: E.d.profil.appareilId, now: new Date().toISOString() }); }
  if (!(res && res.raz)) E.d.profil.modifsDepuisSauvegarde = (E.d.profil.modifsDepuisSauvegarde || 0) + 1;   // rappel de sauvegarde (raz = import / remplacement complet)
  E.snap = null; P.store.sauver(E.d); P.ui.tout(E); P.ui.toast(msg, true);
  if (P.pwa) P.pwa.apresSaisie();   // stockage persistant : demandé après la première saisie (hors mode fichier)
};
P.store.annuler = function () {
  var E = P.app.E; if (!P.store.prec) return;
  E.d = JSON.parse(P.store.prec); P.store.prec = null; E.snap = null; P.store.sauver(E.d); P.ui.tout(E); P.ui.toast(P.t("annule"), false);
};
// Données de départ : seed privé s'il existe, sinon profil vierge
P.store.depart = function () {
  if (!window.SEED_PRIVE) return P.store.vide();
  try { return P.store.completer(P.store.migrer(JSON.parse(JSON.stringify(window.SEED_PRIVE)))); } catch (e) { return P.store.vide(); }
};
P.store.nuanceLibre = function (d, f) {
  var n = P.config.nuances, pris = d.comptes.filter(function (c) { return c.famille === f && c.nuance != null; }).map(function (c) { return c.nuance; });
  for (var i = 0; i < n; i++) if (pris.indexOf(i) < 0) return i;
  return pris.length % n;
};
P.store.derniereValeur = function (d, id) {
  var t = P.calc.snaps(d);
  for (var i = t.length - 1; i >= 0; i--) { var e = t[i].comptes.find(function (x) { return x.id === id; }); if (e) return { date: t[i].date, valeur: e.valeur }; }
  return null;
};
// Écrit un relevé à la date donnée : fusionne s'il existe, sinon copie le dernier relevé ≤ date (sans les comptes clôturés)
P.store.ecrireSnapshot = function (d, date, modifs) {
  var sn = d.snapshots.find(function (s) { return s.date === date; });
  if (!sn) {
    var avant = P.calc.snaps(d).filter(function (s) { return s.date <= date; }), base = avant[avant.length - 1];
    sn = { date: date, label: P.t("saisieDu", { d: P.format.date(date) }), comptes: [], passifs: null, saisis: [] };
    if (base) {
      sn.comptes = JSON.parse(JSON.stringify(base.comptes)).filter(function (e) { var c = P.calc.compte(d, e.id); return c && !(c.dateCloture && c.dateCloture <= date); });
      sn.passifs = base.passifs || null;
    }
    d.snapshots.push(sn);
  }
  if (!sn.saisis) sn.saisis = [];
  Object.keys(modifs).forEach(function (id) { if (sn.saisis.indexOf(id) < 0) sn.saisis.push(id); var e = sn.comptes.find(function (x) { return x.id === id; }); if (e) e.valeur = modifs[id]; else sn.comptes.push({ id: id, valeur: modifs[id] }); });
  d.snapshots.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  return sn;
};
// Mouvement signé + relevé du jour. Date antérieure au dernier relevé du compte : mouvement seul.
// Création d'un mouvement signé (retrait négatif) : point unique, utilisé aussi par la saisie unifiée (saisie.js)
// 7D : devise = devise du mouvement si elle diffère de celle du support (absente = celle du support) ; le montant est dans cette devise
P.store.ajouterMouvement = function (d, id, date, type, montant, note, devise) {
  var m = { date: date, compteId: id, type: type, montant: (type === "retrait" ? -1 : 1) * montant }, c = P.calc.compte(d, id);
  if (devise && (!c || devise !== c.devise)) m.devise = devise;
  if (note) m.note = note; d.mouvements.push(m); return m;
};
P.store.mouvement = function (d, id, date, type, montant, valo) {
  var c = P.calc.compte(d, id), signe = type === "retrait" ? -1 : 1, dv = P.store.derniereValeur(d, id), m = {};
  P.store.ajouterMouvement(d, id, date, type, montant);
  if (dv && date < dv.date) return P.t("msgMouvementSeul", { d: P.format.date(dv.date) });
  m[id] = c.famille === "investissement" && valo != null ? valo : (dv ? dv.valeur : 0) + signe * montant;
  P.store.ecrireSnapshot(d, date, m);
};
// Date des saisies du jour : aujourd'hui, sans jamais reculer avant le dernier relevé
P.store.dateMaj = function (d) { var s = P.calc.snaps(d), a = P.format.aujourdhui(); return s.length && s[s.length - 1].date > a ? s[s.length - 1].date : a; };
