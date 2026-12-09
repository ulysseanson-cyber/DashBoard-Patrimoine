/* fusion.js — fusion de données entre appareils (étape 7A ; format courant : voir P.config.schemaVersion).
   Fonctions PURES : aucune dépendance au DOM, aucun accès au stockage, aucune requête réseau. Les seules lectures « de contexte »
   sont P.t / P.format (libellés lisibles) et P.config (nombre de nuances) quand ils existent.

   Vocabulaire :
   - enregistrement : compte, ligne de portefeuille, mouvement, revenu, valeur d'un relevé (date + compte), réglage de profil.
     Chacun porte maj (date ISO UTC de dernière modification), par (appareilId) et, si la vraie date est inconnue, maj_incertaine.
   - tombstone (supprimes[]) : trace d'une suppression {type, id | cle, maj, par}, gardée 2 ans, pour que la suppression se propage.
   - fusionner(local, distant, opts) → { resultat, ajouts, modifications, suppressions, conflits, ignores, avertissements, erreurs }.
     Rien n'est appliqué par la fonction : elle renvoie le résultat ET la liste détaillée de ce qui change. */
P.fusion = (function () {
  var META = { maj: 1, par: 1, maj_incertaine: 1 };
  var DEUX_ANS = 2 * 365 * 864e5, SEUIL_MS = 1000;
  var CHAMPS = {   // champs comparés pour expliquer une différence (libellés lisibles)
    mouvement: ["montant", "devise", "date", "type", "note"], revenu: ["montant", "devise", "source", "annee", "mois", "note"],
    ligne: ["nom", "ticker", "quantite", "pru", "cours", "valeur", "dateCours", "especes"],
    compte: ["nom", "type", "famille", "devise", "dateOuverture", "dateCloture", "valeurAchat", "dateAchat", "horsTotal", "motifHorsTotal", "note", "rappel", "modeLignes", "objectif"],
    entree: ["valeur", "saisi"], releve: ["passifs"], profil: ["valeur"]
  };
  var MONTANTS = { montant: 1, valeur: 1, cours: 1, pru: 1, valeurAchat: 1 }, DATES = { date: 1, dateCours: 1, dateOuverture: 1, dateCloture: 1, dateAchat: 1 };

  /* ---------- Outils ---------- */
  function copie(x) { return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); }
  function canon(x) {   // JSON à clés triées : deux contenus identiques donnent le même texte
    if (x === null || x === undefined) return "null";
    if (typeof x !== "object") return JSON.stringify(x);
    if (Array.isArray(x)) return "[" + x.map(canon).join(",") + "]";
    return "{" + Object.keys(x).sort().filter(function (k) { return x[k] !== undefined; }).map(function (k) { return JSON.stringify(k) + ":" + canon(x[k]); }).join(",") + "}";
  }
  function sansMeta(o, plus) { var c = {}; Object.keys(o).forEach(function (k) { if (!META[k] && !(plus && plus[k])) c[k] = o[k]; }); return c; }
  function ms(r) { var t = r && r.maj ? Date.parse(r.maj) : NaN; return isNaN(t) ? 0 : t; }
  function incertaine(r) { return !r || !!r.maj_incertaine || !r.maj || isNaN(Date.parse(r.maj)); }
  // Contenu significatif d'un enregistrement (hors maj / par / maj_incertaine, et hors détails purement locaux)
  function contenu(type, r) {
    if (type === "compte") {   // la nuance de couleur est choisie par chaque appareil ; 7D : « absent » et « faux / vide / null » sont équivalents (horsTotal, motif, valeur et date d'achat, note)
      var c = sansMeta(r, { nuance: 1 }); if (!c.horsTotal) delete c.horsTotal;
      ["motifHorsTotal", "valeurAchat", "dateAchat", "note"].forEach(function (k) { if (c[k] === null || c[k] === "" || c[k] === undefined) delete c[k]; });
      return canon(c);
    }
    if (type === "entree") return canon({ valeur: r.valeur, saisi: !!r.saisi });
    if (type === "releve") return canon({ passifs: r.passifs || null });   // le libellé du relevé dépend de la langue : ignoré
    if (type === "profil") return canon(r.valeur);
    return canon(sansMeta(r));
  }
  function hash(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36).padStart(7, "0"); }
  function aleatoire(n) {
    var o = new Uint8Array(n);
    try { (window.crypto || self.crypto).getRandomValues(o); } catch (e) { for (var i = 0; i < n; i++) o[i] = Math.floor(Math.random() * 256); }
    return [].map.call(o, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  function nouvelAppareilId() { return aleatoire(16); }                    // 16 octets en hexadécimal (32 caractères)
  function nouvelId(prefixe) { return prefixe + "-" + aleatoire(6); }      // enregistrements créés après la migration : aléatoires, uniques entre appareils
  // Nom par défaut d'un appareil, déduit du user agent : « Android · Chrome », « PC · Edge »…
  function nomAppareil(ua) {
    ua = String(ua || (typeof navigator !== "undefined" ? navigator.userAgent : "") || "");
    var os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Windows|CrOS|Linux|X11/.test(ua) ? "PC" : /Macintosh|Mac OS/.test(ua) ? "Mac" : "";
    var nav = /Edg(e|A|iOS)?\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /Firefox\/|FxiOS/.test(ua) ? "Firefox" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Chrome\/|CriOS/.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
    return os && nav ? os + " · " + nav : os || nav || "Appareil";
  }
  function indexTombes(l) { var m = {}; (l || []).forEach(function (t) { var k = t.type + "|" + (t.cle != null ? t.cle : t.id), c = m[k]; if (!c || ms(t) > ms(c)) m[k] = t; }); return m; }
  function cleEntree(date, id) { return date + "|" + id; }

  /* ---------- Identifiants stables ---------- */
  // Ids déterministes (même contenu → même id) pour les données migrées : deux appareils qui migrent le même export v3 obtiennent les mêmes ids.
  function assurerIds(e) {
    function passe(liste, pref, cle) {
      var vus = {}; (liste || []).forEach(function (r) {
        if (r.id) return;
        var base = pref + "-" + hash(cle(r)), n = vus[base] = (vus[base] || 0) + 1; r.id = n === 1 ? base : base + "." + n;
      });
    }
    passe(e.lignes, "l", function (r) { return [r.compteId, r.nom, r.ticker || "", r.quantite, r.pru == null ? "" : r.pru, r.especes ? 1 : 0].join("|"); });
    passe(e.mouvements, "m", function (r) { return [r.date, r.compteId, r.type, r.montant, r.note || ""].join("|"); });
    passe(e.revenus, "r", function (r) { return [r.annee, r.mois || "", r.source, r.montant, r.devise].join("|"); });
    return e;
  }
  function remplirPar(e, appareilId) {   // données migrées localement : « par » = cet appareil
    function f(r) { if (r && r.par == null && appareilId) r.par = appareilId; }
    e.comptes.forEach(f); e.lignes.forEach(f); e.mouvements.forEach(f); e.revenus.forEach(f);
    e.snapshots.forEach(function (s) { f(s); s.comptes.forEach(f); });
    Object.keys((e.profil && e.profil.donneesMaj) || {}).forEach(function (k) { f(e.profil.donneesMaj[k]); });
    return e;
  }

  // Migration v3 → v4 (appelée par store.js, MIGRATIONS) : identifiant d'appareil, ids stables, maj / par, maj_incertaine, supprimes[]
  function migrerV4(e, now) {
    now = now || new Date().toISOString();
    ["comptes", "lignes", "mouvements", "revenus", "snapshots"].forEach(function (k) { if (!Array.isArray(e[k])) e[k] = []; });
    var p = e.profil = e.profil || {};
    p.appareilId = p.appareilId || nouvelAppareilId(); p.appareilNom = p.appareilNom || nomAppareil();
    assurerIds(e);
    function m(r) { r.maj = now; r.par = p.appareilId; r.maj_incertaine = true; }   // la vraie date de modification est inconnue
    e.comptes.concat(e.lignes, e.mouvements, e.revenus).forEach(m);
    e.snapshots.forEach(function (s) { m(s); (s.comptes || []).forEach(m); });
    p.donneesMaj = {}; var so = sousObjets(e); Object.keys(so).forEach(function (k) { p.donneesMaj[k] = { maj: now, par: p.appareilId, maj_incertaine: true }; });
    if (!Array.isArray(e.supprimes)) e.supprimes = [];
    return e;
  }

  /* Migration v4 → v5 (7D, appelée par store.js, MIGRATIONS) :
     - profil.perimetre = { epargne, investissement, autre (= l'ancienne case « avec matériel »), immobilier: false } ; profil.avecMateriel disparaît ;
     - compte.prixAchat devient compte.valeurAchat ;
     - chaque actif de snapshots[].horsTotal[] devient un SUPPORT (id repris, famille investissement, horsTotal vrai, motif = ses « details ») + une valeur de relevé à la date de ce snapshot ;
     - snapshots[].horsTotal est supprimé. Idempotente : ne s'applique qu'à un état v4. */
  function migrerV5(e, now) {
    now = now || new Date().toISOString();
    ["comptes", "snapshots"].forEach(function (k) { if (!Array.isArray(e[k])) e[k] = []; });
    var p = e.profil = e.profil || {}, per = p.perimetre && typeof p.perimetre === "object" ? p.perimetre : {};
    p.perimetre = { epargne: per.epargne !== false, investissement: per.investissement !== false, autre: per.autre != null ? !!per.autre : p.avecMateriel !== false, immobilier: false };
    delete p.avecMateriel;
    var par = p.appareilId || null;
    e.comptes.forEach(function (c) { if (c.prixAchat !== undefined) { if (c.valeurAchat === undefined) c.valeurAchat = c.prixAchat; delete c.prixAchat; } });
    var tri = e.snapshots.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }), vus = {};
    tri.forEach(function (s) {
      (s.horsTotal || []).forEach(function (x) {
        if (!x || x.valeur == null) return;
        var cle = x.id || ("hors-" + hash(String(x.nom || "")) ), k = vus[cle];
        if (!k) {
          var id = cle; while (e.comptes.some(function (c) { return c.id === id; })) id += "-hors-total";
          k = vus[cle] = { id: id, derniere: undefined, compte: { id: id, nom: x.nom || id, famille: "investissement", type: "Autre", devise: x.devise || "EUR", dateOuverture: null, horsTotal: true, motifHorsTotal: x.details || "", maj: now, par: par, maj_incertaine: true } };
          e.comptes.push(k.compte);
        }
        var c = k.compte; if (x.nom) c.nom = x.nom; if (x.devise) c.devise = x.devise; if (x.details) c.motifHorsTotal = x.details;   // la saisie la plus récente (ordre chronologique) l'emporte
        c.type = /super/i.test(cle + " " + (c.nom || "")) ? "Superannuation (Australie)" : "Autre";
        if (!s.comptes.some(function (z) { return z.id === k.id; })) {
          s.comptes.push({ id: k.id, valeur: x.valeur, maj: now, par: par, maj_incertaine: true });
          if (Array.isArray(s.saisis) && (k.derniere === undefined || k.derniere !== x.valeur)) s.saisis.push(k.id);
        }
        k.derniere = x.valeur;
      });
    });
    e.snapshots.forEach(function (s) { delete s.horsTotal; });
    return e;
  }

  /* Migration v5 → v6 (7F) : le périmètre de l'objectif global devient { epargne, investissement, autre } et ne dépend plus de profil.perimetre.
     "total" → les trois à vrai ; "financier" → autre à faux ; absent → les trois à vrai. Déjà un objet : seulement normalisé. Idempotente. */
  function migrerV6(e) {
    var o = e.objectif; if (!o || typeof o !== "object") return e;
    var p = o.perimetre;
    if (p && typeof p === "object") o.perimetre = { epargne: p.epargne !== false, investissement: p.investissement !== false, autre: p.autre !== false };
    else o.perimetre = { epargne: true, investissement: true, autre: p !== "financier" };
    return e;
  }

  /* ---------- Réglages de profil « partagés » (profil.donnees) : un sous-objet = un enregistrement ---------- */
  function sousObjets(e) {
    var p = e.profil || {}, o = {};
    o.nom = p.nom; o.deviseRef = p.deviseRef; o.debutAffichage = p.debutAffichage;
    o.rappel = { rappelJours: p.rappelJours, rappelSauvegardeJours: p.rappelSauvegardeJours };
    o.objectif = e.objectif == null ? null : e.objectif; o.repartitionCible = e.repartitionCible || {};
    Object.keys(p.taux || {}).forEach(function (c) { o["taux:" + c] = { taux: p.taux[c], date: (p.tauxDate || {})[c] }; });
    Object.keys(o).forEach(function (k) { if (o[k] === undefined) delete o[k]; });
    return o;
  }
  // Appliquer un sous-objet à un état
  function poserSousObjet(e, k, v) {
    var p = e.profil;
    if (k === "nom" || k === "deviseRef" || k === "debutAffichage") p[k] = v;
    else if (k === "rappel") { if (v.rappelJours !== undefined) p.rappelJours = v.rappelJours; if (v.rappelSauvegardeJours !== undefined) p.rappelSauvegardeJours = v.rappelSauvegardeJours; }
    else if (k === "objectif") e.objectif = v;
    else if (k === "repartitionCible") e.repartitionCible = v;
    else if (k.indexOf("taux:") === 0) {
      var c = k.slice(5); p.taux = p.taux || {}; p.taux[c] = v.taux;
      if (v.date !== undefined) { if (typeof p.tauxDate !== "object" || !p.tauxDate) p.tauxDate = {}; p.tauxDate[c] = v.date; }
    }
  }
  function sousMaps(e) {
    var v = sousObjets(e), dm = (e.profil && e.profil.donneesMaj) || {}, m = {};
    Object.keys(v).forEach(function (k) { var d = dm[k] || {}; m[k] = { valeur: v[k], maj: d.maj, par: d.par, maj_incertaine: d.maj_incertaine }; });
    return m;
  }

  /* ---------- Estampillage : appelé par commit() pour tout ce qui vient d'être créé, modifié ou supprimé ---------- */
  function aplatirEntrees(e) {
    var m = {}; (e.snapshots || []).forEach(function (s) { (s.comptes || []).forEach(function (x) { m[cleEntree(s.date, x.id)] = { date: s.date, id: x.id, valeur: x.valeur, saisi: (s.saisis || []).indexOf(x.id) >= 0 }; }); });
    return m;
  }
  function estampiller(avant, apres, ctx) {
    ctx = ctx || {}; var now = ctx.now || new Date().toISOString(), par = ctx.par || null;
    function poser(r) { r.maj = now; r.par = par; delete r.maj_incertaine; }
    function indexer(l) { var m = {}; (l || []).forEach(function (r) { if (r.id) m[r.id] = r; }); return m; }
    function reprendre(r, a) { if (r.maj === undefined && a.maj !== undefined) { r.maj = a.maj; r.par = a.par; if (a.maj_incertaine) r.maj_incertaine = true; } }
    apres.supprimes = Array.isArray(apres.supprimes) ? apres.supprimes : [];
    var tombes = indexTombes(apres.supprimes), nouvelles = [];
    function tombe(type, cle) { if (!tombes[type + "|" + cle]) nouvelles.push(Object.assign({ type: type, maj: now, par: par }, type === "entree" ? { cle: cle } : { id: cle })); }
    var comptesAv = indexer(avant.comptes), comptesAp = indexer(apres.comptes), retires = {};
    Object.keys(comptesAv).forEach(function (id) { if (!comptesAp[id]) { retires[id] = true; tombe("compte", id); } });
    [["comptes", "compte"], ["lignes", "ligne"], ["mouvements", "mouvement"], ["revenus", "revenu"]].forEach(function (c) {
      var liste = c[0], type = c[1], av = indexer(avant[liste]), pref = { ligne: "l", mouvement: "m", revenu: "r" }[type];
      (apres[liste] || []).forEach(function (r) {
        if (!r.id) r.id = nouvelId(pref);
        var a = av[r.id];
        if (!a) poser(r); else if (contenu(type, a) !== contenu(type, r)) poser(r); else reprendre(r, a);
      });
      if (type !== "compte") { var ap = indexer(apres[liste]); Object.keys(av).forEach(function (id) { if (!ap[id] && !retires[av[id].compteId]) tombe(type, id); }); }
    });
    // Relevés : en-tête (date) et valeurs (date, compte)
    var avS = {}; (avant.snapshots || []).forEach(function (s) { avS[s.date] = s; });
    var avE = aplatirEntrees(avant), apE = aplatirEntrees(apres), avEm = {};
    (avant.snapshots || []).forEach(function (s) { (s.comptes || []).forEach(function (x) { avEm[cleEntree(s.date, x.id)] = x; }); });
    (apres.snapshots || []).forEach(function (s) {
      var a = avS[s.date];
      if (!a) poser(s); else if (contenu("releve", a) !== contenu("releve", s)) poser(s); else reprendre(s, a);
      (s.comptes || []).forEach(function (x) {
        var k = cleEntree(s.date, x.id), ae = avE[k];
        if (!ae) poser(x); else if (contenu("entree", ae) !== contenu("entree", apE[k])) poser(x); else reprendre(x, avEm[k]);
      });
    });
    Object.keys(avE).forEach(function (k) { if (!apE[k] && !retires[avE[k].id]) tombe("entree", k); });
    // Réglages partagés du profil
    var p = apres.profil = apres.profil || {}, dm = p.donneesMaj = p.donneesMaj || {}, so1 = sousObjets(avant), so2 = sousObjets(apres);
    Object.keys(so2).forEach(function (k) { if (!(k in so1) || canon(so1[k]) !== canon(so2[k])) dm[k] = { maj: now, par: par }; });
    Object.keys(so1).forEach(function (k) { if (!(k in so2)) delete dm[k]; });
    // Tombstones : on ajoute les nouvelles, on retire celles d'un enregistrement recréé depuis (plus récent), on purge au-delà de 2 ans
    var viv = {};
    [["compte", apres.comptes], ["ligne", apres.lignes], ["mouvement", apres.mouvements], ["revenu", apres.revenus]].forEach(function (c) { c[1].forEach(function (r) { viv[c[0] + "|" + r.id] = r; }); });
    (apres.snapshots || []).forEach(function (s) { (s.comptes || []).forEach(function (x) { viv["entree|" + cleEntree(s.date, x.id)] = x; }); });
    apres.supprimes = apres.supprimes.concat(nouvelles).filter(function (t) {
      var r = viv[t.type + "|" + (t.cle != null ? t.cle : t.id)];
      return !(r && ms(r) > ms(t)) && Date.parse(now) - ms(t) < DEUX_ANS;
    });
    return apres;
  }

  /* ---------- Moteur ---------- */
  // Choisit entre deux versions d'un enregistrement présents des deux côtés
  function decider(l, r) {
    var certain = !incertaine(l) && !incertaine(r) && Math.abs(ms(l) - ms(r)) > SEUIL_MS;
    if (certain) return { gagnant: ms(r) > ms(l) ? "distant" : "local" };
    var plusRecent = ms(r) > ms(l) ? r : l, cote = ms(r) > ms(l) ? "distant" : "local";
    return { gagnant: null, presel: !incertaine(plusRecent) ? cote : "local" };   // présélection : la plus récente quand c'est certain, sinon la mienne
  }
  // Même contenu : on garde le jeu de métadonnées le plus récent (résultat identique quel que soit le sens de la fusion)
  function meilleur(l, r) {
    if (ms(r) > ms(l) || (ms(r) === ms(l) && String(r.par || "") > String(l.par || ""))) return r;
    return l;
  }
  var ESTAMPE = null;   // { now, par } : posé par fusionner() pour dater un conflit résolu à la main (la décision se propage ensuite sans nouveau conflit)
  function unir(type, Lm, Rm, ordre, tL, tR, eq, choix, ev, special) {
    var res = {}, cles = [];
    ordre.forEach(function (k) {
      var l = Lm[k], r = Rm[k];
      if (l && r) {
        if (eq(l, r)) { res[k] = meilleur(l, r); cles.push(k); return; }
        if (special) { var s = special(l, r, k); if (s) { res[k] = s.rec; cles.push(k); if (s.ev) ev.push(s.ev); return; } }
        var d = decider(l, r);
        if (d.gagnant) { res[k] = d.gagnant === "distant" ? r : l; cles.push(k); ev.push({ kind: "modif", type: type, key: k, l: l, r: r, gagnant: d.gagnant }); return; }
        var c = choix[type + ":" + k], rec = c === "distant" ? r : l;
        if (c && ESTAMPE) { rec = copie(rec); rec.maj = ESTAMPE.now; rec.par = ESTAMPE.par; delete rec.maj_incertaine; }
        res[k] = rec; cles.push(k);
        ev.push({ kind: "conflit", type: type, key: k, l: l, r: r, presel: d.presel, choix: c || null });
      } else if (l) {
        var tb = tR[type + "|" + k];
        if (tb && ms(tb) > ms(l)) ev.push({ kind: "suppr", type: type, key: k, l: l, tomb: tb }); else { res[k] = l; cles.push(k); }
      } else {
        var tb2 = tL[type + "|" + k];
        if (tb2 && ms(tb2) > ms(r)) ev.push({ kind: "ignore", type: type, key: k, r: r, tomb: tb2 }); else { res[k] = r; cles.push(k); ev.push({ kind: "ajout", type: type, key: k, r: r }); }
      }
    });
    return { res: res, cles: cles };
  }
  function ordreUnion(Lm, Rm, ordreL, ordreR) { var o = ordreL.slice(); ordreR.forEach(function (k) { if (!(k in Lm)) o.push(k); }); return o; }
  function normaliser(e) {
    ["comptes", "lignes", "mouvements", "revenus", "snapshots", "supprimes"].forEach(function (k) { if (!Array.isArray(e[k])) e[k] = []; });
    e.profil = e.profil || {}; e.profil.donneesMaj = e.profil.donneesMaj || {};
    e.snapshots.forEach(function (s) { if (!Array.isArray(s.comptes)) s.comptes = []; });
    assurerIds(e); return e;
  }

  /* ---------- Libellés lisibles ---------- */
  function T(k, v) { return typeof P.t === "function" ? P.t(k, v) : k; }
  function loc() { return P.format && P.format.loc ? P.format.loc() : "fr-FR"; }
  function monnaie(v, dev) { try { return new Intl.NumberFormat(loc(), { style: "currency", currency: dev || "EUR", currencyDisplay: "narrowSymbol" }).format(v); } catch (e) { return String(v); } }
  function jm(iso) {
    if (!iso) return "—"; var d = new Date(iso + (iso.length === 10 ? "T00:00:00Z" : "")), an = new Date().getFullYear();
    var o = { day: "2-digit", month: "2-digit", timeZone: "UTC" }; if (d.getUTCFullYear() !== an) o.year = "2-digit";
    return d.toLocaleDateString(loc(), o);
  }
  function valeurTexte(champ, v, dev) {
    if (v === undefined || v === null || v === "") return "—";
    if (MONTANTS[champ] && typeof v === "number") return monnaie(v, dev);
    if (DATES[champ] && typeof v === "string") return jm(v);
    if (champ === "saisi") return T(v ? "fuSaisi" : "fuRecopie");
    if (typeof v === "boolean") return v ? "✓" : "✗";
    if (typeof v === "object") return JSON.stringify(v);
    return String(v);
  }
  function labelChamp(c) { var k = "fuC_" + c; var s = T(k); return s === k ? c : s; }
  // Texte des champs qui diffèrent, pour un côté : « 100 € » ou « montant : 100 € · date : 15/10 »
  function diffTexte(type, a, b, cote, dev) {
    var champs = CHAMPS[type] || Object.keys(sansMeta(a)), plus = champs.filter(function (c) { return canon(a[c]) !== canon(b[c]); });
    if (!plus.length) plus = champs.slice(0, 1);
    var x = cote === "a" ? a : b;
    return plus.length === 1 ? valeurTexte(plus[0], x[plus[0]], dev) : plus.map(function (c) { return labelChamp(c) + " : " + valeurTexte(c, x[c], dev); }).join(" · ");
  }
  function libelleDe(type, rec, ctx) {
    var nom = function (id) { return ctx.noms[id] || id; };
    switch (type) {
      case "compte": return T("fuL_compte", { x: rec.nom });
      case "ligne": return T("fuL_ligne", { x: rec.nom, c: nom(rec.compteId) });
      case "mouvement": return T("fuL_mouvement", { c: nom(rec.compteId), d: jm(rec.date) });
      case "revenu": return T("fuL_revenu", { s: rec.source, p: rec.mois ? String(rec.mois).padStart(2, "0") + "/" + rec.annee : String(rec.annee) });
      case "entree": return T("fuL_entree", { c: nom(rec.id), d: jm(rec.date) });
      case "releve": return T("fuL_releve", { d: jm(rec.date) });
      case "profil": return T("fuL_profil", { x: labelProfil(rec.cle) });
    }
    return type;
  }
  function labelProfil(k) { var base = k.indexOf("taux:") === 0 ? "taux" : k, t = T("fuP_" + base); t = t === "fuP_" + base ? base : t; return base === "taux" ? t + " " + k.slice(5) : t; }
  function deviseDe(type, rec, ctx) { return type === "revenu" ? rec.devise : (rec.compteId || rec.id) && ctx.devises[rec.compteId || rec.id] ? ctx.devises[rec.compteId || rec.id] : ctx.devRef; }

  /* ---------- fusionner ---------- */
  function fusionner(local, distant, opts) {
    opts = opts || {}; var choix = opts.choix || {}, now = opts.maintenant || new Date().toISOString();
    ESTAMPE = null;
    var A = normaliser(copie(local)), B = normaliser(copie(distant)), ev = [];
    var sortie = { resultat: null, ajouts: [], modifications: [], suppressions: [], conflits: [], ignores: [], avertissements: [], erreurs: [] };
    var ctx = { noms: {}, devises: {}, devRef: (A.profil && A.profil.deviseRef) || "EUR" };
    B.comptes.concat(A.comptes).forEach(function (c) { ctx.noms[c.id] = c.nom; ctx.devises[c.id] = c.devise || ctx.devRef; });
    var tA = indexTombes(A.supprimes), tB = indexTombes(B.supprimes);
    ESTAMPE = Object.keys(choix).length ? { now: now, par: (A.profil && A.profil.appareilId) || null } : null;
    var mapId = function (l) { var m = {}, o = []; l.forEach(function (r) { m[r.id] = r; o.push(r.id); }); return { m: m, o: o }; };

    // 1. Supports
    var cA = mapId(A.comptes), cB = mapId(B.comptes), evC = [];
    var uC = unir("compte", cA.m, cB.m, ordreUnion(cA.m, cB.m, cA.o, cB.o), tA, tB, function (l, r) { return contenu("compte", l) === contenu("compte", r); }, choix, evC);
    ev = ev.concat(evC);
    var retires = {}; evC.forEach(function (x) { if (x.kind === "suppr" || x.kind === "ignore") retires[x.key] = x.kind; });
    var comptes = uC.cles.map(function (k) { return uC.res[k]; });
    var nbNuances = (P.config && P.config.nuances) || 6;
    evC.forEach(function (x) {   // support ajouté : première nuance libre de sa famille (la nuance est propre à chaque appareil)
      if (x.kind !== "ajout") return; var c = uC.res[x.key], pris = comptes.filter(function (z) { return z !== c && z.famille === c.famille && z.nuance != null; }).map(function (z) { return z.nuance; });
      for (var i = 0; i < nbNuances && pris.indexOf(i) >= 0; i++); c.nuance = i < nbNuances ? i : pris.length % nbNuances;
    });
    var lies = {}; Object.keys(retires).forEach(function (id) { lies[id] = { lignes: {}, mouvements: {}, entrees: {} }; });
    function hors(liste, nomListe) { return liste.filter(function (r) { if (retires[r.compteId]) { lies[r.compteId][nomListe][r.id] = 1; return false; } return true; }); }
    A.lignes = hors(A.lignes, "lignes"); B.lignes = hors(B.lignes, "lignes"); A.mouvements = hors(A.mouvements, "mouvements"); B.mouvements = hors(B.mouvements, "mouvements");

    // 2. Lignes, mouvements, revenus
    var res = {};
    [["lignes", "ligne"], ["mouvements", "mouvement"], ["revenus", "revenu"]].forEach(function (c) {
      var a = mapId(A[c[0]]), b = mapId(B[c[0]]), e2 = [];
      var u = unir(c[1], a.m, b.m, ordreUnion(a.m, b.m, a.o, b.o), tA, tB, function (l, r) { return contenu(c[1], l) === contenu(c[1], r); }, choix, e2);
      ev = ev.concat(e2); res[c[0]] = u.cles.map(function (k) { return u.res[k]; });
    });

    // 3. Relevés : union des dates ; par (date, compte) une valeur saisie l'emporte sur une valeur recopiée
    function entreesDe(e) {
      var m = {}, o = []; e.snapshots.forEach(function (s) { s.comptes.forEach(function (x) {
        var k = cleEntree(s.date, x.id); if (retires[x.id]) { lies[x.id].entrees[k] = 1; return; }
        m[k] = { date: s.date, id: x.id, valeur: x.valeur, saisi: (s.saisis || []).indexOf(x.id) >= 0, maj: x.maj, par: x.par, maj_incertaine: x.maj_incertaine }; o.push(k); }); });
      return { m: m, o: o };
    }
    var eA = entreesDe(A), eB = entreesDe(B), evE = [];
    function specialEntree(l, r, k) {
      if (l.saisi !== r.saisi) {
        var g = l.saisi ? "local" : "distant", rec = l.saisi ? l : r;
        return { rec: rec, ev: l.valeur === r.valeur ? null : { kind: "modif", type: "entree", key: k, l: l, r: r, gagnant: g, motif: "saisie" } };
      }
      if (!l.saisi) { var g2 = ms(r) > ms(l) ? "distant" : "local"; return { rec: g2 === "distant" ? r : l, ev: g2 === "distant" ? { kind: "modif", type: "entree", key: k, l: l, r: r, gagnant: g2, motif: "recopie" } : null }; }
      return null;   // deux valeurs saisies différentes : règle générale (plus récent certain, sinon conflit)
    }
    var uE = unir("entree", eA.m, eB.m, ordreUnion(eA.m, eB.m, eA.o, eB.o), tA, tB, function (l, r) { return contenu("entree", l) === contenu("entree", r); }, choix, evE, specialEntree);
    var hA = {}, hB = {}, datesA = [], datesB = [];
    A.snapshots.forEach(function (s) { hA[s.date] = s; datesA.push(s.date); }); B.snapshots.forEach(function (s) { hB[s.date] = s; datesB.push(s.date); });
    var evH = [], uH = unir("releve", hA, hB, ordreUnion(hA, hB, datesA, datesB), {}, {}, function (l, r) { return contenu("releve", l) === contenu("releve", r); }, choix, evH);
    // En-tête présent d'un seul côté = ajout de relevé (la liste détaillée est faite par date plus bas)
    evH = evH.filter(function (x) { return x.kind !== "ajout"; });
    var parDate = {}; uE.cles.forEach(function (k) { var x = uE.res[k]; (parDate[x.date] = parDate[x.date] || []).push(x); });
    var enlevesParDate = {}; evE.forEach(function (x) { if (x.kind === "suppr") enlevesParDate[(x.l || x.r).date] = 1; });
    var snapshots = uH.cles.map(function (d) {
      var h = uH.res[d], es = parDate[d] || [], s = { date: d, label: h.label || (hB[d] && hB[d].label) || (hA[d] && hA[d].label) || "", comptes: es.map(function (x) { var o = { id: x.id, valeur: x.valeur }; if (x.maj !== undefined) { o.maj = x.maj; o.par = x.par; if (x.maj_incertaine) o.maj_incertaine = true; } return o; }),
        passifs: h.passifs == null ? null : h.passifs, saisis: es.filter(function (x) { return x.saisi; }).map(function (x) { return x.id; }) };
      if (h.maj !== undefined) { s.maj = h.maj; s.par = h.par; if (h.maj_incertaine) s.maj_incertaine = true; }
      return s;
    }).filter(function (s) { return s.comptes.length || !enlevesParDate[s.date]; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });

    // 4. Réglages partagés du profil (le reste du profil : langue, thème, centimes… est propre à l'appareil et n'est JAMAIS touché)
    var sA = sousMaps(A), sB = sousMaps(B), evP = [];
    function vide(v) { return v == null || v === "" || (typeof v === "object" && Object.keys(v).length === 0); }
    var uP = unir("profil", sA, sB, ordreUnion(sA, sB, Object.keys(sA), Object.keys(sB)), {}, {}, function (l, r) { return canon(l.valeur) === canon(r.valeur); }, choix, evP, function (l, r, k) {
      if (vide(l.valeur) && incertaine(l) && !vide(r.valeur)) return { rec: r, ev: { kind: "modif", type: "profil", key: k, l: l, r: r, gagnant: "distant", motif: "vide" } };
      if (vide(r.valeur) && incertaine(r) && !vide(l.valeur)) return { rec: l };
      return null;
    });
    var profil = copie(A.profil), final = { profil: profil, objectif: copie(A.objectif === undefined ? null : A.objectif), repartitionCible: copie(A.repartitionCible || {}) };
    profil.donneesMaj = profil.donneesMaj || {};
    uP.cles.forEach(function (k) { var x = uP.res[k]; poserSousObjet(final, k, copie(x.valeur)); profil.donneesMaj[k] = { maj: x.maj, par: x.par }; if (x.maj_incertaine) profil.donneesMaj[k].maj_incertaine = true; });

    // 5. Tombstones : union (la plus récente par enregistrement), sans celles d'un enregistrement plus récent, sans celles de plus de 2 ans
    var toutes = {}; A.supprimes.concat(B.supprimes).forEach(function (t) { var k = t.type + "|" + (t.cle != null ? t.cle : t.id); if (!toutes[k] || ms(t) > ms(toutes[k])) toutes[k] = t; });
    var vivants = {};
    comptes.forEach(function (c) { vivants["compte|" + c.id] = c; }); res.lignes.forEach(function (c) { vivants["ligne|" + c.id] = c; }); res.mouvements.forEach(function (c) { vivants["mouvement|" + c.id] = c; }); res.revenus.forEach(function (c) { vivants["revenu|" + c.id] = c; });
    uE.cles.forEach(function (k) { vivants["entree|" + k] = uE.res[k]; });
    var supprimes = Object.keys(toutes).sort().map(function (k) { return toutes[k]; }).filter(function (t) {
      var k = t.type + "|" + (t.cle != null ? t.cle : t.id), v = vivants[k]; return !(v && ms(v) > ms(t)) && Date.parse(now) - ms(t) < DEUX_ANS;
    }).map(copie);

    var resultat = { schemaVersion: Math.max(A.schemaVersion || 0, 6), profil: final.profil, comptes: comptes, lignes: res.lignes, snapshots: snapshots, mouvements: res.mouvements, revenus: res.revenus, objectif: final.objectif, repartitionCible: final.repartitionCible, supprimes: supprimes };
    Object.keys(A).forEach(function (k) { if (!(k in resultat)) resultat[k] = A[k]; });   // champs inconnus de cette version : conservés tels quels

    // 6. Éléments listés (rien n'est silencieux) et libellés lisibles
    function item(kind, x) {
      var rec = x.r || x.l, type = x.type, dev = deviseDe(type, rec, ctx), clefRec = type === "profil" ? Object.assign({ cle: x.key }, rec) : rec;
      var it = { id: type + ":" + x.key, type: type, cle: x.key, libelle: libelleDe(type, clefRec, ctx), compteId: rec.compteId || (type === "entree" ? rec.id : undefined), date: rec.date };
      if (kind === "modif" || kind === "conflit") {
        var l = type === "profil" ? { valeur: x.l.valeur } : x.l, r = type === "profil" ? { valeur: x.r.valeur } : x.r;
        it.local = diffTexte(type === "profil" ? "profil" : type, l, r, "a", dev); it.distant = diffTexte(type === "profil" ? "profil" : type, l, r, "b", dev);
        if (type === "profil" && x.key.indexOf("taux:") !== 0 && typeof x.l.valeur !== "object") { it.local = String(x.l.valeur); it.distant = String(x.r.valeur); }
        it.localMaj = x.l.maj || null; it.distantMaj = x.r.maj || null; it.localIncertaine = !!x.l.maj_incertaine || !x.l.maj; it.distantIncertaine = !!x.r.maj_incertaine || !x.r.maj;
      }
      if (kind === "modif") { it.gagnant = x.gagnant; if (x.motif) it.motif = x.motif; }
      if (kind === "conflit") { it.presel = x.presel; it.choix = x.choix; }
      if (kind === "ajout" || kind === "suppr" || kind === "ignore") it.resume = valeurResume(type, rec, dev);
      return it;
    }
    function valeurResume(type, rec, dev) {
      if (type === "mouvement") return monnaie(rec.montant, dev); if (type === "revenu") return monnaie(rec.montant, rec.devise); if (type === "entree") return monnaie(rec.valeur, dev);
      if (type === "ligne") return rec.especes ? monnaie(rec.valeur, dev) : String(rec.quantite) + " × " + (rec.cours != null ? monnaie(rec.cours, dev) : ""); return "";
    }
    var tous = ev.concat(evE, evH, evP), groupes = { ajout: {}, suppr: {}, ignore: {} };
    tous.forEach(function (x) {
      if (x.type === "entree" && (x.kind === "ajout" || x.kind === "suppr" || x.kind === "ignore")) {   // valeurs de relevé : regroupées par date
        var rec = x.r || x.l, g = groupes[x.kind][rec.date] = groupes[x.kind][rec.date] || { kind: x.kind, type: "releve", key: rec.date, ids: [] }; g.ids.push(rec.id); return;
      }
      if (x.kind === "ajout") sortie.ajouts.push(item("ajout", x));
      else if (x.kind === "modif") sortie.modifications.push(item("modif", x));
      else if (x.kind === "conflit") sortie.conflits.push(item("conflit", x));
      else if (x.kind === "suppr") { var it = item("suppr", x); if (x.type === "compte") { var li = lies[x.key]; it.lies = { lignes: Object.keys(li.lignes).length, mouvements: Object.keys(li.mouvements).length, entrees: Object.keys(li.entrees).length }; } sortie.suppressions.push(it); }
      else if (x.kind === "ignore") { var ig = item("ignore", x); sortie.ignores.push(ig); }
    });
    ["ajout", "suppr", "ignore"].forEach(function (kd) {
      Object.keys(groupes[kd]).sort().forEach(function (d) {
        var g = groupes[kd][d], it = { id: "releve:" + d, type: "releve", cle: d, date: d, libelle: libelleDe("releve", { date: d }, ctx), comptes: g.ids.map(function (id) { return ctx.noms[id] || id; }), nb: g.ids.length };
        (kd === "ajout" ? sortie.ajouts : kd === "suppr" ? sortie.suppressions : sortie.ignores).push(it);
      });
    });
    Object.keys(retires).forEach(function (id) {   // un support supprimé entraîne ses lignes, mouvements et valeurs de relevé : on le dit
      var li = lies[id], n = { l: Object.keys(li.lignes).length, m: Object.keys(li.mouvements).length, e: Object.keys(li.entrees).length };
      sortie.avertissements.push({ cle: retires[id] === "suppr" ? "fuAvertCompteLocal" : "fuAvertCompteDistant", vars: { x: ctx.noms[id] || id, l: n.l, m: n.m, e: n.e }, texte: T(retires[id] === "suppr" ? "fuAvertCompteLocal" : "fuAvertCompteDistant", { x: ctx.noms[id] || id, l: n.l, m: n.m, e: n.e }) });
    });
    if (sortie.ignores.some(function (i) { return i.type === "releve"; }) && !Object.keys(retires).length) sortie.avertissements.push({ cle: "fuAvertIgnores", vars: {}, texte: T("fuAvertIgnores") });

    // 7. Le résultat doit être valide, sinon rien n'est appliqué
    var erreurs = P.valid && P.valid.etat ? P.valid.etat(resultat) : [];
    if (erreurs.length) { sortie.erreurs = erreurs; sortie.resultat = null; } else sortie.resultat = resultat;
    return sortie;
  }

  return { fusionner: fusionner, estampiller: estampiller, assurerIds: assurerIds, migrerV4: migrerV4, migrerV5: migrerV5, migrerV6: migrerV6, remplirPar: remplirPar, nouvelAppareilId: nouvelAppareilId, nouvelId: nouvelId, nomAppareil: nomAppareil,
    contenu: contenu, canon: canon, sousObjets: sousObjets, hash: hash, DEUX_ANS: DEUX_ANS };
})();
