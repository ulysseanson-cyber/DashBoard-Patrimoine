/* ui.js — affichage : transforme l'état E en HTML. Ne modifie jamais les données. */
P.ui = {
  // Thème « auto » : suit le réglage du système (prefers-color-scheme)
  themeEffectif: function (theme) { return theme === "auto" ? (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : theme; },
  tout: function (E) {
    var d = E.d, p = d.profil, F = P.format, C = P.calc, t = P.t, auj = P.format.aujourdhui(), $ = function (id) { return document.getElementById(id); };
    P.format.devRef = C.deviseRef(p);   // les montants sans devise précisée sont dans la devise de référence
    document.documentElement.dataset.theme = P.ui.themeEffectif(p.theme);
    P.i18n.appliquer(p.langue);
    var snaps = C.snaps(d), s = snaps.find(function (x) { return x.date === E.snap; }) || snaps[snaps.length - 1];
    // --- En-tête ---
    if (document.activeElement !== $("nom")) $("nom").value = p.nom;
    $("centimes").value = p.centimes; $("debut").value = p.debutAffichage;
    $("btnTheme").textContent = (p.theme === "dark" ? "☾ " : p.theme === "light" ? "☀ " : "◐ ") + t("themeBtn"); $("btnLangue").textContent = t("langBtn");
    $("releve").innerHTML = snaps.slice().reverse().map(function (x) { return '<option value="' + F.esc(x.date) + '"' + (s && x.date === s.date ? " selected" : "") + ">" + F.date(x.date) + (x.label ? " · " + F.esc(x.label) : "") + "</option>"; }).join("");
    $("vide").hidden = !!s;
    // 7C : « Ajouter un support » en grand seulement s'il n'existe aucun support ; sinon menu « + Saisir » (le bouton flottant ouvre la même liste)
    var aucun = !d.comptes.length; $("btnAjout").hidden = !aucun; $("zoneSaisir").hidden = aucun; $("fabAjout").dataset.act = aucun ? "ajout" : "saisirFab";
    // Bandeau ambre : devises utilisées sans taux (les montants concernés comptent pour 0 dans les totaux)
    var sansTaux = C.devisesSansTaux(p, d);
    $("banTaux").hidden = !sansTaux.length;
    $("banTaux").innerHTML = sansTaux.length ? "<span>" + F.esc(t("tauxManquant", { x: sansTaux.join(", ") })) + '</span> <button class="btn mini" data-act="reglages" data-v="devises">' + F.esc(t("renseigner")) + "</button>" : "";
    var anciens = C.tauxAnciens(p, d, auj);   // 7D : taux d'une devise utilisée vieux de plus de 60 jours
    $("banTauxAncien").hidden = !anciens.length;
    $("banTauxAncien").innerHTML = anciens.length ? "<span>" + F.esc(t("tauxAncien", { x: anciens.join(", ") })) + '</span> <button class="btn mini" data-act="reglages" data-v="devises">' + F.esc(t("renseigner")) + "</button>" : "";
    var late = C.comptesEnRetard(d, auj), maj = C.derniereMaj(d);   // puce ambre dès qu'un compte « auto » dépasse le délai de rappel
    $("puceMaj").className = "puce" + (late.length ? " alerte" : "");
    var txtMaj = !maj ? "—" : t("majLe") + " " + F.date(maj) + " · " + (t("ilYa") + " " + C.jours(maj, auj) + " " + t("j")).trim() + (late.length ? " · " + late.length + " " + t("comptesRetard") : "");
    // Téléphone : la puce se réduit à « ↻ MAJ » (point ambre si un rappel est dû) ; le texte complet reste pour les lecteurs d'écran
    $("puceMaj").innerHTML = '<span class="puce-ico" aria-hidden="true">↻</span><span class="puce-txt">' + F.esc(txtMaj) + '</span><span class="puce-court" aria-hidden="true">' + F.esc(t("majCourt")) + "</span>" + (late.length ? '<i class="pt-ambre" aria-hidden="true"></i>' : "");
    $("puceMaj").setAttribute("aria-label", t("majTitre") + " — " + txtMaj);
    if (P.sauvegarde) P.sauvegarde.rendre(E);   // bandeau de rappel de sauvegarde + infos du menu
    if (P.bienvenue) P.bienvenue.rendre(E);     // écran de bienvenue / bandeau « données d'exemple »
    if (P.pwa) P.pwa.rendre();                  // couleur de la barre du navigateur, entrées installer / partager, bandeau de mise à jour
    P.revenus.rendre(E);   // carte Revenus (indépendante des relevés)
    if (!s) return;
    var per = C.perimetre(p), T = C.totaux(d, s), pv = C.plusValue(d, s), dernier = s === snaps[snaps.length - 1];
    // --- Carte patrimoine brut + objectif épinglé ---
    $("carteBrut").innerHTML = '<div class="discret">' + t("brut") + '</div><div class="gros">' + F.gros(T.patrimoine) + '</div><div class="discret sous-brut">' + F.esc(t(per.autre ? "sousBrutAvec" : "sousBrutHors")) + "</div>" + (sansTaux.length ? '<div class="amb" style="font-size:12px">⚠ ' + F.esc(t("totalIncomplet")) + "</div>" : "") +
      '<label class="discret case-ligne"><input type="checkbox" data-act="matos"' + (per.autre ? " checked" : "") + "> " + t("avecMat") + "</label>" +
      '<div style="margin-top:12px"' + P.ui.tipTaux(d, s) + '><span class="discret">' + t("plusValue") + " </span>" + (pv.pct == null ? "—" : F.delta(F.gros(Math.abs(pv.pv)) + " (" + F.pct(pv.pct) + ")", pv.pv)) + "</div>" + P.ui.objectif(E, auj);
    // --- Répartition en % : barres triées + repère ambre de la cible (la cible ignore la famille « autre ») ---
    var cib = d.repartitionCible || {}, act = C.actifs(d).filter(function (c) { return c.famille !== "autre" && !c.horsTotal; }), aCible = act.some(function (c) { return cib[c.id] != null; });
    var parts = [], vals = {};
    s.comptes.forEach(function (e) { var c = C.compte(d, e.id); if (!C.dansTotal(c, per) || (c.famille === "autre" && aCible)) return; parts.push({ c: c, v: C.eur(d, c, e.valeur) }); });
    parts.sort(function (x, y) { return y.v - x.v; });
    parts.forEach(function (x) { vals[x.c.id] = x.v; });
    var base = aCible ? parts.reduce(function (a, x) { return a + x.v; }, 0) : T.patrimoine, ec = aCible ? C.ecartRepartition(vals, cib) : {};
    $("sousRep").textContent = aCible ? t("partEp") : "";
    $("banCible").innerHTML = aCible && (act.some(function (c) { return cib[c.id] == null; }) || Math.abs(act.reduce(function (a, c) { return a + (cib[c.id] || 0); }, 0) - 100) > 0.005) ? '<div class="bandeau">' + t("cibleKo") + ' <button class="btn mini" data-act="cible">' + t("ajuster") + "</button></div>" : "";
    $("barresPct").innerHTML = parts.map(function (x) {
      var part = base ? x.v / base * 100 : 0, cible = aCible ? cib[x.c.id] : null, k = ec[x.c.id], tip = "";
      if (cible != null && k) tip = t("tipCible", { a: F.part(part), c: F.part(cible), e: (k.ecartPoints > 0 ? "+" : "") + k.ecartPoints.toLocaleString(F.loc(), { maximumFractionDigits: 1 }).replace("-", "−"), m: (k.ecartEuros > 0 ? "+" : "") + F.gros(k.ecartEuros).replace("-", "−") });
      return '<div class="rep" title="' + F.esc(tip) + '"><div class="rep-nom">' + F.esc(x.c.nom) + '</div><div class="barre"><i style="width:' + Math.min(100, part) + "%;background:" + P.charts.couleur(d, x.c) + '"></i>' + (cible != null ? '<b style="left:' + cible + '%"></b>' : "") + '</div><div class="rep-val">' + F.gros(x.v) + '<div class="discret">' + F.part(part) + "</div></div></div>";
    }).join("");
    P.ui.tableau(E, s, snaps, dernier);
    P.ui.autre(d, s);
    P.charts.courbe(d, p.debutAffichage, per, s.date);
    var cam = P.charts.camembert(d, s, per);
    $("totCam").textContent = F.gros(cam.total);
    $("legCamTitre").textContent = t("legendeTitre", { n: cam.L.length });
    // Légende repliable sur téléphone (fermée au départ, le choix de la personne est ensuite conservé) ; toujours ouverte au-delà
    var lb = $("legCamBloc"); if (!P.mobile.etroit()) lb.open = true; else if (P.ui.legVue !== "palier-0") { lb.open = false; }
    P.ui.legVue = P.mobile.etroit() ? "palier-0" : "autre";
    $("legCam").innerHTML = cam.L.map(function (l, i) { return '<span class="leg"><i class="dot" style="background:' + cam.K[i] + '"></i>' + F.esc(l) + "</span>"; }).join("");
  },
  // Objectif épinglé (profil.objectifEpingle = "global" | id de compte) : barre ambre, effort mensuel/annuel, rythme réel
  objectif: function (E, auj) {
    var d = E.d, p = d.profil, F = P.format, t = P.t, C = P.calc, ref = C.refObjectif(d, p.objectifEpingle), r;
    if (!ref) return '<div class="objectif"><button class="btn" data-act="obj" data-id="global">' + t("definirObj") + "</button></div>";
    var o = ref.o, id = F.esc(ref.id), tete = '<div class="objectif"><div class="obj-tete"><b>' + F.esc(ref.nom) + '</b><button class="btn mini" data-act="obj" data-id="' + id + '" aria-label="' + F.esc(t("modifierObjectif")) + '">✎</button></div>';
    try { r = C.objectif({ cible: o.cible, valeur: ref.valeur, mode: o.mode, echeance: o.echeance, mensuel: o.mensuel, aujourdhui: auj }); } catch (e) { return tete + '<div class="amb">' + F.esc(t(e.message)) + "</div></div>"; }
    var reel = C.rythmeReel(C.mouvementsRef(d), ref.ids, auj, C.ouvertures(d)), st = C.statutRythme(reel, r.mensuel, r.atteint), mens = p.affichageEffort !== "annuel";
    var cle = { "atteint": "atteint", "en avance": "avance", "dans le rythme": "rythme", "en retard": "retard" }[st], sym = { atteint: "✓", avance: "▲", rythme: "●", retard: "▼" }[cle], cls = { avance: "gain", retard: "amb" }[cle] || "";
    var h = tete + '<div class="discret">' + F.gros(ref.valeur) + " / " + F.gros(o.cible) + '</div><div class="barre" style="margin:8px 0"><i style="width:' + r.progression * 100 + '%"></i></div>';
    if (r.atteint) return h + '<div class="gain">' + t("objAtteint") + "</div></div>";
    // 7F : mode « échéance » → affichage selon le temps restant ; mode « mensuel » → affichage historique
    var ech = o.mode === "echeance", pr = ech ? C.presentationObjectif({ objectif: r, jours: C.jours(auj, o.echeance), rythmeReel: reel, aujourdhui: auj }) : null;
    if (pr && pr.bascule !== "active") mens = true;   // le choix mémorisé (profil.affichageEffort) ne s'applique que quand l'annuel est actif
    if (pr && pr.type === "unique") {
      var nj = pr.jours === 0 ? t("objAujourdhui") : pr.jours === 1 ? t("objDansJour") : t("objDansJours", { n: pr.jours });
      h += '<div class="discret">' + F.esc(t("objResteUnique", { r: F.gros(r.restant), d: F.date(o.echeance), j: nj })) + "</div>" +
        (pr.semaine != null ? '<div class="discret"><b>' + F.esc(t("objParSemaine", { y: F.gros(pr.semaine) })) + "</b></div>" : "");
    } else {
      var bas = !pr || pr.bascule === "masquee" ? "" : ' <span class="bascule" style="display:inline-flex;margin:0 0 0 6px"><button class="btn' + (mens ? " actif" : "") + '" data-act="effort" data-v="mensuel">' + t("mensuel") + '</button><button class="btn' + (mens ? "" : " actif") + '" data-act="effort" data-v="annuel"' + (pr.bascule === "desactivee" ? ' disabled title="' + F.esc(t("annuelIndispo")) + '"' : "") + ">" + t("annuel") + "</button></span>";
      h += '<div class="discret">' + t("restant") + " " + F.gros(r.restant) + " · <b>" + (mens ? F.gros(r.mensuel) + " " + t("parMois") : F.gros(r.annuel) + " " + t("parAn")) + "</b>" + (pr ? bas : ' <span class="bascule" style="display:inline-flex;margin:0 0 0 6px"><button class="btn' + (mens ? " actif" : "") + '" data-act="effort" data-v="mensuel">' + t("mensuel") + '</button><button class="btn' + (mens ? "" : " actif") + '" data-act="effort" data-v="annuel">' + t("annuel") + "</button></span>") + "</div>";
    }
    if (pr) {
      h += '<div class="discret">' + F.esc(t("objEcheanceLigne", { d: F.date(o.echeance) })) + "</div>" +
        '<div class="discret">' + F.esc(pr.rythme.actif ? t("objRythmeDate", { x: F.gros(reel), d: F.date(pr.rythme.date) }) : t("objRythmeNon", { x: F.gros(reel) })) + "</div>";
    } else h += '<div class="discret">' + t("estime") + " " + F.date(r.dateAtteinte) + "</div>";
    if (r.echeanceDepassee) h += '<div class="amb">' + t("echDepassee") + ' <button class="btn mini" data-act="obj" data-id="' + id + '">' + t("nouvelleDate") + "</button></div>";
    return h + '<div class="' + cls + '" style="margin-top:8px">' + t("tonRythme") + " : " + (pr ? "" : F.gros(reel) + " " + t("parMois") + " · ") + sym + " " + t(cle) + '</div><div class="discret" style="font-size:11px">' + t("horsPerf") + "</div></div>";
  },
  /* ---- 7D : supports suivis à part, biens personnels, regroupement par famille ---- */
  pastilleHors: function (c) { return c.horsTotal ? ' <span class="pastille-hors" title="' + P.format.esc(c.motifHorsTotal || P.t("suiviApart")) + '">' + P.format.esc(P.t("pastilleHors")) + "</span>" : ""; },
  // Info-bulle « estimation, dépend du taux fixe » : dès qu'un support d'investissement compté, ou un de ses mouvements, est dans une autre devise que la référence
  tipTaux: function (d, s) {
    var ref = P.calc.deviseRef(d.profil), per = P.calc.perimetre(d.profil);
    var etranger = s.comptes.some(function (e) { var c = P.calc.compte(d, e.id); return c && c.famille === "investissement" && P.calc.dansTotal(c, per) && (c.devise !== ref || d.mouvements.some(function (m) { return m.compteId === c.id && m.devise && m.devise !== ref; })); });
    return etranger ? ' title="' + P.format.esc(P.t("tipPlusValueTaux")) + '"' : "";
  },
  // Supports du relevé triés par famille active (épargne, placements, biens personnels) ; une famille réservée (immobilier) n'est jamais affichée
  ordonnes: function (d, s) {
    var fams = P.config.famillesActives(), r = [];
    fams.forEach(function (f) { s.comptes.forEach(function (e) { var c = P.calc.compte(d, e.id); if (c && c.famille === f) r.push(e); }); });
    return r;
  },
  // Écart depuis l'achat d'un bien personnel, dans la devise du support : { ec, pct } ou null
  ecartAchat: function (c, valeur) { return c.famille === "autre" && typeof c.valeurAchat === "number" ? { ec: valeur - c.valeurAchat, pct: c.valeurAchat ? (valeur - c.valeurAchat) / c.valeurAchat * 100 : null } : null; },
  // « détenu depuis 7 ans 3 mois » (année seule : « ≈ 7 ans »)
  detentionTexte: function (c, auj) {
    var dt = c.famille === "autre" ? P.calc.detention(c.dateAchat, auj) : null; if (!dt) return "";
    var a = Math.floor(dt.mois / 12), m = dt.mois % 12, x;
    if (dt.approx) x = P.t("dureeApprox", { x: P.t("dureeAn", { a: a }) });
    else x = dt.mois < 1 ? P.t("dureeMoins") : a === 0 ? P.t("dureeMois", { m: m }) : m === 0 ? P.t("dureeAn", { a: a }) : P.t("dureeAnMois", { a: a, m: m });
    return P.t("detention", { x: x });
  },
  // 7C : édition directe. Valeur d'un support = bouton (crayon) qui ouvre la feuille en mode rapide ; cours d'une ligne (mode lignes) = bouton, modification en place
  valeurEditable: function (E, c, html, dernier) {
    if (!dernier || c.dateCloture) return html;
    return '<button class="val-edit" data-act="saisieRapide" data-id="' + P.format.esc(c.id) + '" aria-label="' + P.format.esc(P.t("saisieEditer", { x: c.nom })) + '"><span class="val-edit-v">' + html + '</span><span class="crayon" aria-hidden="true">✎</span></button>';
  },
  coursEditable: function (c, k, html, esp, dernier) {
    if (!(dernier && c.modeLignes && !c.dateCloture)) return html;
    return '<button class="cours-edit" data-act="coursEdit" data-id="' + P.format.esc(c.id) + '" data-lg="' + P.format.esc(k) + '" data-esp="' + (esp ? 1 : 0) + '" aria-label="' + P.format.esc(P.t("saisieModifierCours", { x: k })) + '"><span>' + html + '</span><span class="crayon" aria-hidden="true">✎</span></button>';
  },
  // Tableau : une ligne par support (dépliable), valeur, versé, plus-value (investissement) ou évolution (épargne)
  tableau: function (E, s, snaps, dernier) {
    if (P.mobile.cartes()) { document.getElementById("tableau").innerHTML = ""; return P.ui.cartes(E, s, snaps, dernier); }
    document.getElementById("cartes").innerHTML = "";
    var d = E.d, F = P.format, t = P.t, m = d.profil.centimes, prev = snaps[snaps.indexOf(s) - 1], h = "", auj = F.aujourdhui(), retard = dernier ? P.calc.comptesEnRetard(d, auj) : [];
    h += "<thead><tr><th>" + t("support") + "</th><th>" + t("valeur") + "</th><th>" + t("verse") + "</th><th>" + t("pvEvol") + "</th><th>" + t("majCol") + "</th><th></th></tr></thead><tbody>";
    // Fine barre ambre d'objectif sous le nom (un clic ouvre l'objectif) et colonne MAJ avec point ambre si rappel
    function objMini(c, e) { if (!c.objectif) return ""; var val = P.calc.eur(d, c, e.valeur), cb = c.objectif.cible, pc = cb ? Math.min(100, val / cb * 100) : 0; return '<div class="objmini" data-act="obj" data-id="' + F.esc(c.id) + '" title="' + F.esc(t("objectif")) + '"><div class="barre"><i style="width:' + pc + '%"></i></div><span class="discret">' + F.part(pc) + " · " + t("restant").toLowerCase() + " " + F.gros(Math.max(0, cb - val)) + "</span></div>"; }
    function majCell(c) { var ds = P.calc.derniereSaisie(d, c.id, s.date); return (ds ? F.dateCourte(ds) : "—") + (retard.indexOf(c.id) >= 0 ? ' <i class="pt-ambre" title="' + t("comptesRetard") + '"></i>' : ""); }
    var derFam = null;
    P.ui.ordonnes(d, s).forEach(function (e) {
      var c = P.calc.compte(d, e.id); if (!c) return;
      if (c.famille !== derFam) { derFam = c.famille; h += '<tr class="grp"><th colspan="6">' + F.esc(t("fam_" + c.famille)) + "</th></tr>"; }   // regroupé par famille
      var v = P.calc.eur(d, c, e.valeur), L = dernier ? P.calc.lignes(d, c.id) : [], ver = "—", fin = "—", ea = P.ui.ecartAchat(c, e.valeur);
      if (c.famille === "investissement" && !(c.horsTotal && !P.calc.verseRef(d, c, s.date))) { var x = P.calc.verseRef(d, c, s.date); ver = F.detail(x, F.devRef, m); fin = F.delta(F.detail(Math.abs(v - x), F.devRef, m) + (x ? " (" + F.pct((v - x) / x * 100) + ")" : ""), v - x); }
      else if (c.famille === "epargne" && prev) { var q = prev.comptes.find(function (z) { return z.id === c.id; }); if (q) fin = F.delta(F.detail(Math.abs(v - P.calc.eur(d, c, q.valeur)), F.devRef, m), v - P.calc.eur(d, c, q.valeur)); }
      else if (ea) fin = F.delta(F.detail(Math.abs(ea.ec), c.devise, m) + (ea.pct == null ? "" : " (" + F.pct(ea.pct) + ")"), ea.ec) + '<div class="discret">' + F.esc(t("depuisAchat")) + "</div>";
      var tipPv = c.famille === "investissement" && (c.devise !== F.devRef || d.mouvements.some(function (z) { return z.compteId === c.id && z.devise && z.devise !== F.devRef; })) ? ' title="' + F.esc(t("tipPlusValueTaux")) + '"' : "";
      h += '<tr' + (c.horsTotal ? ' class="hors-total"' : "") + '><td>' + (L.length ? '<button class="btn" style="padding:0 7px;margin-right:6px" data-act="plie" data-id="' + F.esc(c.id) + '">⌄</button>' : "") + '<i class="pastille" style="background:' + P.charts.couleur(d, c) + '"></i>' + F.esc(c.nom) + ' <span class="discret">' + F.esc(P.typeLabel(c.type)) + "</span>" + P.ui.pastilleHors(c) + (P.ui.detentionTexte(c, auj) ? '<div class="discret">' + F.esc(P.ui.detentionTexte(c, auj)) + "</div>" : "") + objMini(c, e) + "</td><td>" +
        P.ui.valeurEditable(E, c, F.detail(e.valeur, c.devise, m), dernier) + (c.devise !== F.devRef ? '<div class="discret">' + (P.calc.versRef(1, c.devise, d.profil) === null ? "≈ ?" : "≈ " + F.gros(v)) + "</div>" : "") + "</td><td>" + ver + "</td><td" + tipPv + ">" + fin + "</td><td>" + majCell(c) + "</td><td>" + (c.dateCloture ? "" : (c.famille === "investissement" && dernier ? '<button class="btn mini" data-act="lignes" data-id="' + F.esc(c.id) + '">' + F.esc(t("gererLignes")) + '</button> ' : "") + '<button class="btn mini" data-act="cmpt" data-id="' + F.esc(c.id) + '" aria-label="' + F.esc(t("actions")) + '">⋯</button>') + "</td></tr>";
      var somme = L.reduce(function (x, l) { return x + l.val; }, 0);
      L.forEach(function (l, i) {
        var w = somme ? l.val / somme * 100 : 0, esp = P.calc.estEspeces(l), k = P.saisie.cleLigne(l, i), inclus = !!c.modeLignes;   // poids dans le compte : la somme fait 100 %
        h += '<tr class="sous" data-parent="' + F.esc(c.id) + '"' + (P.ui.deplies[c.id] ? "" : " hidden") + (inclus ? "" : ' title="' + F.esc(t("saisieHorsValeur")) + '"') + '><td>↳ ' + F.esc(l.nom) + (l.ticker ? " (" + F.esc(l.ticker) + ")" : "") +
          (esp ? "" : '<div class="discret">' + t("qte") + " " + l.quantite + (l.pru != null ? " · PRU " + F.detail(l.pru, c.devise, m) : "") + " · " + P.ui.coursEditable(c, k, F.detail(l.cours, c.devise, m), false, dernier) + "</div>") + "</td><td>" + (esp ? P.ui.coursEditable(c, k, F.detail(l.val, c.devise, m), true, dernier) : F.detail(l.val, c.devise, m)) +
          "</td><td>" + F.part(w) + '<div class="barre mini-barre"><i style="width:' + w + "%;background:" + P.charts.couleur(d, c) + '"></i></div></td><td>' +
          (l.pv == null ? "—" : F.delta(F.detail(Math.abs(l.pv), c.devise, m) + (l.pru ? " (" + F.pct(l.pv / (l.quantite * l.pru) * 100) + ")" : ""), l.pv)) + "</td><td></td><td></td></tr>";
      });
    });
    document.getElementById("tableau").innerHTML = h + "</tbody>";
  },
  // Téléphone (< 700 px) : le tableau devient une liste de cartes. Une touche sur la carte déplie son détail
  // (versé, conversion, lignes du portefeuille) ; « ⋯ » ouvre la feuille d'actions du support. Mêmes chiffres que le tableau.
  deplies: {},
  icone: function (famille) {
    var f = { epargne: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10.5h18"/>', investissement: '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/>', autre: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>' }[famille] || "";
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + f + "</svg>";
  },
  cartes: function (E, s, snaps, dernier) {
    var d = E.d, F = P.format, t = P.t, m = d.profil.centimes, prev = snaps[snaps.indexOf(s) - 1], auj = F.aujourdhui(), retard = dernier ? P.calc.comptesEnRetard(d, auj) : [], h = "";
    var derFam = null;
    P.ui.ordonnes(d, s).forEach(function (e) {
      var c = P.calc.compte(d, e.id); if (!c) return;
      if (c.famille !== derFam) { derFam = c.famille; h += '<h3 class="sup-grp">' + F.esc(t("fam_" + c.famille)) + "</h3>"; }
      var v = P.calc.eur(d, c, e.valeur), L = dernier ? P.calc.lignes(d, c.id) : [], ver = null, fin = "", ea = P.ui.ecartAchat(c, e.valeur), id = F.esc(c.id), couleur = P.charts.couleur(d, c), ds = P.calc.derniereSaisie(d, c.id, s.date);
      if (c.famille === "investissement" && !(c.horsTotal && !P.calc.verseRef(d, c, s.date))) { var x = P.calc.verseRef(d, c, s.date); ver = F.detail(x, F.devRef, m); fin = F.delta(F.detail(Math.abs(v - x), F.devRef, m) + (x ? " (" + F.pct((v - x) / x * 100) + ")" : ""), v - x); }
      else if (c.famille === "epargne" && prev) { var q = prev.comptes.find(function (z) { return z.id === c.id; }); if (q) fin = F.delta(F.detail(Math.abs(v - P.calc.eur(d, c, q.valeur)), F.devRef, m), v - P.calc.eur(d, c, q.valeur)); }
      if (ea) fin = F.delta(F.detail(Math.abs(ea.ec), c.devise, m) + (ea.pct == null ? "" : " (" + F.pct(ea.pct) + ")"), ea.ec);
      var etranger = c.devise !== F.devRef, conv = etranger ? (P.calc.versRef(1, c.devise, d.profil) === null ? "≈ ?" : "≈ " + F.gros(v)) : "";
      var det = "";
      if (ver != null) det += "<div><span>" + t("verse") + "</span><b>" + ver + "</b></div>";
      if (etranger) det += "<div><span>" + t("valeur") + " (" + F.esc(F.devRef) + ")</span><b>" + conv + "</b></div>";
      if (L.length) {
        var somme = L.reduce(function (a, l) { return a + l.val; }, 0);
        det += '<div class="sup-lignes-t">' + F.esc(t("ligneDe")) + "</div>" + L.map(function (l, i) {
          var w = somme ? l.val / somme * 100 : 0, esp = P.calc.estEspeces(l);
          var k = P.saisie.cleLigne(l, i), inclus = !!c.modeLignes;
          return '<div class="sup-lg"' + (inclus ? "" : ' title="' + F.esc(t("saisieHorsValeur")) + '"') + '><span class="sup-lg-nom">' + F.esc(l.nom) + (l.ticker ? " (" + F.esc(l.ticker) + ")" : "") + "</span><b>" + (esp ? P.ui.coursEditable(c, k, F.detail(l.val, c.devise, m), true, dernier) : F.detail(l.val, c.devise, m)) + "</b>" +
            '<span class="discret sup-lg-sous">' + (esp ? "" : t("qte") + " " + l.quantite + (l.pru != null ? " · PRU " + F.detail(l.pru, c.devise, m) : "") + " · " + P.ui.coursEditable(c, k, F.detail(l.cours, c.devise, m), false, dernier) + " · ") + F.part(w) +
            (l.pv == null ? "" : " · " + F.delta(F.detail(Math.abs(l.pv), c.devise, m) + (l.pru ? " (" + F.pct(l.pv / (l.quantite * l.pru) * 100) + ")" : ""), l.pv)) + "</span></div>";
        }).join("");
      }
      if (L.length && !c.dateCloture) det += '<button class="btn" data-act="lignes" data-id="' + id + '">' + F.esc(t("gererLignes")) + "</button>";
      var ouvert = !!det && !!P.ui.deplies[c.id], nom = F.esc(c.nom);
      var sous = F.esc(P.typeLabel(c.type)) + P.ui.pastilleHors(c) + (P.ui.detentionTexte(c, auj) ? " · " + F.esc(P.ui.detentionTexte(c, auj)) : "") + " · " + t("majCol") + " " + (ds ? F.dateCourte(ds) : "—") + (retard.indexOf(c.id) >= 0 ? ' <i class="pt-ambre" title="' + F.esc(t("comptesRetard")) + '"></i>' : "");
      var tete = '<span class="sup-ico" style="--c:' + couleur + '">' + P.ui.icone(c.famille) + '</span><span class="sup-nom"><b>' + nom + '</b><span class="discret">' + sous + '</span></span><span class="sup-val"><b>' + F.detail(e.valeur, c.devise, m) + "</b>" + (fin ? '<span class="sup-pv">' + fin + "</span>" : "") + "</span>";
      h += '<div class="sup' + (c.horsTotal ? " hors-total" : "") + '" data-id="' + id + '"><div class="sup-ligne">' +
        (det ? '<button class="sup-tete" data-act="plie" data-id="' + id + '" data-nom="' + nom + '" aria-expanded="' + ouvert + '" aria-label="' + F.esc(t(ouvert ? "detailMasquer" : "detailAfficher", { x: c.nom })) + '">' + tete + "</button>" : '<div class="sup-tete">' + tete + "</div>") +
        (c.dateCloture || !dernier ? "" : '<button class="btn sup-edit" data-act="saisieRapide" data-id="' + id + '" aria-label="' + F.esc(t("saisieEditer", { x: c.nom })) + '">✎</button>') +
        (c.dateCloture ? "" : '<button class="btn sup-menu" data-act="cmpt" data-id="' + id + '" aria-label="' + F.esc(t("actionsDe", { x: c.nom })) + '">⋯</button>') + "</div>" +
        (function () { if (!c.objectif) return ""; var cb = c.objectif.cible, pc = cb ? Math.min(100, v / cb * 100) : 0; return '<div class="objmini" data-act="obj" data-id="' + id + '" title="' + F.esc(t("objectif")) + '"><div class="barre"><i style="width:' + pc + '%"></i></div><span class="discret">' + F.part(pc) + " · " + t("restant").toLowerCase() + " " + F.gros(Math.max(0, cb - v)) + "</span></div>"; })() +
        (det ? '<div class="sup-det"' + (ouvert ? "" : " hidden") + ">" + det + "</div>" : "") + "</div>";
    });
    document.getElementById("cartes").innerHTML = h;
  },
  // Carte « Autre / suivi à part » : biens personnels (écart depuis l'achat, durée de détention) et supports suivis à part de toute famille.
  // Les supports suivis à part gardent leur devise d'origine, avec l'équivalent converti ; ils ne comptent dans aucun total.
  autre: function (d, s) {
    var F = P.format, t = P.t, per = P.calc.perimetre(d.profil), auj = F.aujourdhui(), h = "", n = 0;
    P.ui.ordonnes(d, s).forEach(function (e) {
      var c = P.calc.compte(d, e.id); if (!c || !(c.famille === "autre" || c.horsTotal)) return; n++;
      var v = P.calc.eur(d, c, e.valeur), ea = P.ui.ecartAchat(c, e.valeur), det = P.ui.detentionTexte(c, auj), etranger = c.devise !== F.devRef;
      var ligneAchat = ea ? t("depuisAchat") + " " + F.delta(F.gros(Math.abs(ea.ec), c.devise) + (ea.pct == null ? "" : " (" + F.pct(ea.pct) + ")"), ea.ec) + (det ? " · " + F.esc(det) : "") : (det ? F.esc(det) : "");
      var etiq = c.horsTotal ? P.ui.pastilleHors(c) : (c.famille === "autre" && !per.autre ? ' <span class="pastille-hors">' + F.esc(t("nonCompte")) + "</span>" : "");
      h += '<div class="autre-ligne"><span>' + F.esc(c.nom) + ' <span class="discret">' + F.esc(P.typeLabel(c.type)) + "</span>" + etiq +
        (ligneAchat ? '<div class="discret">' + ligneAchat + "</div>" : "") + (c.horsTotal && c.motifHorsTotal ? '<div class="discret">' + F.esc(c.motifHorsTotal) + "</div>" : "") + (c.note ? '<div class="discret">' + F.esc(c.note) + "</div>" : "") +
        "</span><b>" + F.gros(e.valeur, c.devise) + (etranger ? '<div class="discret">' + (P.calc.versRef(1, c.devise, d.profil) === null ? "≈ ?" : "≈ " + F.gros(v)) + "</div>" : "") + "</b></div>";
    });
    var el = document.getElementById("carteAutre"); el.hidden = !n; el.innerHTML = n ? "<h2>" + t("carteAutre") + "</h2>" + h : "";
  },
  // Bandeau « Enregistré · Annuler » pendant 8 secondes
  // bouton = { txt, act } pour remplacer « Annuler » (ex. « Restaurer l'état précédent »)
  toast: function (msg, annulable, bouton) {
    var el = document.getElementById("toast"), b = el.querySelector("button"); el.querySelector("span").textContent = msg + (annulable ? " · " : "");
    if (bouton) { b.removeAttribute("data-i18n"); b.textContent = bouton.txt; b.dataset.act = bouton.act; }
    else { b.setAttribute("data-i18n", "annulerBtn"); b.textContent = P.t("annulerBtn"); b.dataset.act = "annuler"; }
    b.hidden = !annulable; el.hidden = false;
    clearTimeout(P.ui.minuteur); P.ui.minuteur = setTimeout(function () { el.hidden = true; }, 8000);
  }
};
