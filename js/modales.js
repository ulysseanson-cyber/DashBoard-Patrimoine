/* modales.js — fenêtres de saisie : ajout de support, mouvement, actions sur un compte. Tous les textes passent par P.t(). */
P.modales = (function () {
  var el = null, esc = P.format.esc, t = P.t;
  function fermer() { if (el) { el.remove(); el = null; } document.documentElement.classList.remove("modale-ouverte"); }
  function champHTML(c) {
    var v = c.valeur == null ? "" : c.valeur, id = "ch-" + c.id, ctl;
    if (c.type === "case") return '<div class="champ" data-wrap="' + c.id + '"><label class="case"><input type="checkbox" id="' + id + '" data-champ="' + c.id + '"' + (c.valeur ? " checked" : "") + "> " + esc(c.label) + '</label><div class="err" data-err="' + c.id + '"></div></div>';
    if (c.type === "select") ctl = '<select id="' + id + '" data-champ="' + c.id + '">' + c.options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>";
    else ctl = '<input id="' + id + '" data-champ="' + c.id + '" type="' + (c.type === "date" ? "date" : "text") + '" value="' + esc(v) + '"' + (c.type === "nombre" ? ' inputmode="decimal" autocomplete="off"' : "") + (c.liste ? ' list="dl-' + c.id + '" autocomplete="off"' : "") + ">" +
      (c.liste ? '<datalist id="dl-' + c.id + '">' + c.liste.map(function (x) { return '<option value="' + esc(x) + '">'; }).join("") + "</datalist>" : "");   // liste = suggestions de saisie
    return '<div class="champ" data-wrap="' + c.id + '"><label for="' + id + '">' + esc(c.label) + "</label>" + ctl + '<div class="err" data-err="' + c.id + '" role="alert"></div></div>';
  }
  // Lit et contrôle les champs ; renvoie les valeurs, ou null si une erreur est affichée sous un champ
  function lire(o) {
    var vals = {}, ok = true;
    (o.champs || []).forEach(function (c) {
      if (el.querySelector('[data-wrap="' + c.id + '"]').hidden) return;
      if (c.type === "case") { vals[c.id] = el.querySelector('[data-champ="' + c.id + '"]').checked; return; }
      var brut = el.querySelector('[data-champ="' + c.id + '"]').value.trim(), err = "", val = brut;
      if (c.type === "nombre") {
        if (brut === "") { val = null; if (c.requis) err = t("saisisMontant"); }
        else if ((val = P.format.nombre(brut)) === null) err = t("nombreInvalide");
      } else if (c.requis && brut === "") err = t("champObligatoire");
      if (!err && c.verifier) err = c.verifier(val, vals) || "";
      el.querySelector('[data-err="' + c.id + '"]').textContent = err;
      if (err) ok = false; vals[c.id] = val;
    });
    return ok ? vals : null;
  }
  // o = { titre, texte?, boutons?, onChoix?, champs?, ok?, onOk?, apres? }
  function ouvrir(o) {
    fermer();
    var cible = el = document.createElement("div"); el.className = "modale-fond";
    el.innerHTML = '<div class="modale' + (o.large ? " large" : "") + '" role="dialog" aria-modal="true" aria-label="' + esc(o.titre) + '"><div class="modale-tete"><b>' + esc(o.titre) + '</b><button class="btn mini fermer" data-m="fermer" aria-label="' + esc(t("fermer")) + '">✕</button></div><div class="modale-corps">' +
      (o.texte ? '<p class="discret" style="margin:0">' + o.texte + "</p>" : "") +
      (o.boutons || []).map(function (b) { return '<button class="btn choix" data-m="choix" data-v="' + esc(b[0]) + '">' + esc(b[1]) + "</button>"; }).join("") +
      (o.champs || []).map(champHTML).join("") + (o.corps || "") + '<div class="err err-global" role="alert"></div></div>' +
      (o.onOk ? '<div class="modale-pied">' + (o.pied || "") + '<button class="btn primaire" data-m="ok">' + esc(o.ok || t("valider")) + "</button>" + (o.sec ? '<button class="btn sec" data-m="sec">' + esc(o.sec.label) + "</button>" : "") + "</div>" : "") + "</div>";
    document.body.appendChild(el); document.documentElement.classList.add("modale-ouverte");   // masque le bouton flottant, bloque le défilement de la page derrière
    function valider() {
      var okb = el.querySelector('[data-m="ok"]'); if (okb && okb.disabled) return;
      var v = lire(o); if (!v) return; if (o.verifier && !(v = o.verifier(el, v))) return;
      var r = o.onOk(v);
      if (typeof r === "string") cible.querySelector(".err-global").textContent = r; else if (el === cible) fermer();
    }
    el.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-m]");
      if (ev.target === el || (b && b.dataset.m === "fermer")) return fermer();
      if (!b) return;
      if (b.dataset.m === "choix") o.onChoix(b.dataset.v); else if (b.dataset.m === "ok") valider(); else if (b.dataset.m === "sec") o.sec.fn();
    });
    el.addEventListener("keydown", function (ev) {   // Échap ferme, Entrée valide, Tab reste dans la fenêtre
      if (ev.key === "Escape") { ev.preventDefault(); fermer(); }
      else if (ev.key === "Enter" && o.onOk && ev.target.tagName !== "BUTTON") { ev.preventDefault(); valider(); }
      else if (ev.key === "Tab") {
        var f = [].slice.call(el.querySelectorAll("input,select,button")).filter(function (x) { return !x.closest("[hidden]"); }), i = f.indexOf(document.activeElement);
        if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); }
      }
    });
    var p = el.querySelector("input,select") || el.querySelector(".choix"); if (p) p.focus();
    if (o.apres) o.apres(el);
  }
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && el) { ev.preventDefault(); fermer(); } });
  function slug(t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "compte"; }
  function nomUnique(d, idSauf) { return function (v) { return d.comptes.some(function (c) { return c.id !== idSauf && c.nom.toLowerCase() === v.toLowerCase(); }) ? t("nomExiste") : ""; }; }
  function dernierReleve(d) { var s = P.calc.snaps(d); return s.length ? s[s.length - 1].date : null; }
  function estMat(f, t) { return f === "autre" && (t === "Matériel" || t === "Véhicule"); }

  function ajoutSupport(E) {
    var fam = [["epargne", t("famEpargne")], ["investissement", t("famInvestissement")], ["autre", t("famAutreLong")]];
    ouvrir({ titre: t("ajoutFamille"), boutons: fam, onChoix: function (f) {
      ouvrir({ titre: t("ajoutType"), boutons: P.config.catalogue[f].map(function (ty) { return [ty, P.typeLabel(ty)]; }), onChoix: function (ty) { formulaireSupport(E, f, ty); } });
    } });
  }
  // Liste des devises proposées dans les formulaires (venue de config.js)
  function optionsDevises() { return P.config.DEVISES.map(function (x) { return [x.code, x.code + " — " + x.symbole]; }); }
  function formulaireSupport(E, f, ty) {
    var d = E.d, dern = dernierReleve(d), mat = estMat(f, ty), autre = ty === "Autre";   // type « Autre » : nom libre, à saisir
    var champs = [
      { id: "nom", label: t("nom"), valeur: autre ? "" : P.typeLabel(ty), requis: 1, verifier: nomUnique(d) },
      { id: "devise", label: t("devise"), type: "select", options: optionsDevises(), valeur: P.calc.deviseRef(d.profil) },
      { id: "ouverture", label: t("dateOuvertureOpt"), type: "date" },
      { id: "date", label: t("dateValo"), type: "date", valeur: P.format.aujourdhui(), requis: 1, verifier: function (v) { return dern && v < dern ? t("dateAvantReleve", { d: P.format.date(dern) }) : ""; } },
      { id: "valeur", label: t("valeurActuelle"), type: "nombre", requis: 1 }];
    if (f === "investissement") champs.push({ id: "verse", label: t("totalVerseInit"), type: "nombre" });
    if (mat) champs.push({ id: "prix", label: t("prixAchatOpt"), type: "nombre" }, { id: "achat", label: t("dateAchatOpt"), type: "date" });
    ouvrir({ titre: t("ajouterDeux", { x: P.typeLabel(ty) }), champs: champs, ok: t("ajouterOk"), onOk: function (v) {
      P.store.commit(function (d) {
        var id = slug(v.nom), n = 1; while (d.comptes.some(function (c) { return c.id === id; })) id = slug(v.nom) + "-" + (++n);
        var c = { id: id, famille: f, type: ty, nom: v.nom, devise: v.devise, dateOuverture: v.ouverture || null, nuance: P.store.nuanceLibre(d, f) }, m = {};
        if (mat) { c.prixAchat = v.prix; c.dateAchat = v.achat || null; }
        d.comptes.push(c); m[id] = v.valeur; P.store.ecrireSnapshot(d, v.date, m);
        if (f === "investissement" && v.verse > 0) d.mouvements.push({ date: v.ouverture || v.date, compteId: id, type: "versement", montant: v.verse, note: t("soldeOuverture") });
      });
    } });
  }
  function mouvement(E, idPre) {
    var d = E.d, actifs = P.calc.actifs(d);
    if (!actifs.length) return ouvrir({ titre: t("mouvement"), texte: esc(t("ajouteSupportD")) });
    ouvrir({ titre: t("mouvement"), ok: t("enregistrerBtn"), champs: [
      { id: "compte", label: t("compte"), type: "select", options: actifs.map(function (c) { return [c.id, c.nom]; }), valeur: idPre || actifs[0].id },
      { id: "date", label: t("date"), type: "date", valeur: P.format.aujourdhui(), requis: 1 },
      { id: "type", label: t("type"), type: "select", options: [["versement", t("mvVersement")], ["retrait", t("mvRetrait")], ["interessement", t("mvInteressement")]] },
      { id: "montant", label: t("montant"), type: "nombre", requis: 1, verifier: function (v) { return v <= 0 ? t("montantPositif") : ""; } },
      { id: "valo", label: t("valoJourOpt"), type: "nombre" }],
    onOk: function (v) { P.store.commit(function (d) { return P.store.mouvement(d, v.compte, v.date, v.type, v.montant, v.valo); }); },
    apres: function (m) {   // champ valorisation réservé aux investissements ; avertissement (sans blocage) si retrait > valeur
      var sel = m.querySelector('[data-champ="compte"]'), typ = m.querySelector('[data-champ="type"]'), mt = m.querySelector('[data-champ="montant"]'), warn = document.createElement("div");
      warn.className = "warn"; m.querySelector('[data-wrap="montant"]').appendChild(warn);
      function maj() {
        var c = P.calc.compte(d, sel.value), dv = P.store.derniereValeur(d, sel.value), x = P.format.nombre(mt.value);
        m.querySelector('[data-wrap="valo"]').hidden = !(c && c.famille === "investissement");
        warn.textContent = typ.value === "retrait" && x != null && dv && x > dv.valeur ? t("retraitDepasse", { v: P.format.gros(dv.valeur, c.devise) }) : "";
      }
      [sel, typ, mt].forEach(function (x) { x.addEventListener("input", maj); x.addEventListener("change", maj); }); maj();
    } });
  }
  function menuCompte(E, id) {
    var c = P.calc.compte(E.d, id); if (!c) return;
    ouvrir({ titre: c.nom, boutons: [["mouv", t("mouvement")]].concat(c.famille === "investissement" ? [["lignes", t("gererLignes")]] : [], c.famille !== "autre" ? [["obj", t("objectif")]] : [], [["modif", t("modifierCompte")], ["clot", t("cloturer")], ["suppr", t("supprimerCompte")]]), onChoix: function (a) {
      if (a === "obj") P.objectifs.ouvrir(E, id); else if (a === "lignes") P.lignes.gerer(E, id); else if (a === "mouv") mouvement(E, id); else if (a === "modif") modifier(E, c); else if (a === "clot") clore(E, c); else supprimer(E, c);
    } });
  }
  function modifier(E, c) {
    var d = E.d, types = P.config.catalogue[c.famille].slice(); if (types.indexOf(c.type) < 0) types.unshift(c.type);
    var champs = [{ id: "nom", label: t("nom"), valeur: c.nom, requis: 1, verifier: nomUnique(d, c.id) },
      { id: "type", label: t("type"), type: "select", options: types.map(function (ty) { return [ty, P.typeLabel(ty)]; }), valeur: c.type },
      { id: "ouverture", label: t("dateOuverture"), type: "date", valeur: c.dateOuverture }];
    if (c.famille === "autre") champs.push({ id: "prix", label: t("prixAchatOpt"), type: "nombre", valeur: c.prixAchat }, { id: "achat", label: t("dateAchat"), type: "date", valeur: c.dateAchat });
    champs.push({ id: "norappel", label: t("pasDeRappel"), type: "case", valeur: c.rappel === "jamais" });
    ouvrir({ titre: t("modifierDeux", { x: c.nom }), champs: champs, ok: t("enregistrerBtn"), onOk: function (v) {
      P.store.commit(function (d) { var x = P.calc.compte(d, c.id); x.nom = v.nom; x.type = v.type; x.dateOuverture = v.ouverture || null; x.rappel = v.norappel ? "jamais" : "auto"; if (c.famille === "autre") { x.prixAchat = v.prix; x.dateAchat = v.achat || null; } });
    } });
  }
  // Clôture : le compte sort des relevés datés à partir de la date de clôture ; l'historique antérieur et les mouvements restent
  function clore(E, c) {
    ouvrir({ titre: t("cloturerDeux", { x: c.nom }), ok: t("cloturer"), texte: esc(t("cloturerTexte")),
      champs: [{ id: "date", label: t("dateCloture"), type: "date", valeur: P.format.aujourdhui(), requis: 1 }],
      onOk: function (v) {
        P.store.commit(function (d) {
          P.calc.compte(d, c.id).dateCloture = v.date; P.store.ecrireSnapshot(d, v.date, {});
          d.snapshots.forEach(function (s) { if (s.date >= v.date) s.comptes = s.comptes.filter(function (e) { return e.id !== c.id; }); });
          return t("msgCloture", { d: P.format.date(v.date) });
        });
      } });
  }
  function supprimer(E, c) {
    ouvrir({ titre: t("supprimerDeux", { x: c.nom }), ok: t("supprimerDef"), texte: esc(t("supprimerTexte")) + " <b>" + esc(c.nom) + "</b>",
      champs: [{ id: "conf", label: t("nomDuCompte"), requis: 1, verifier: function (v) { return v === c.nom ? "" : t("nomNeCorrespondPas"); } }],
      onOk: function () {
        P.store.commit(function (d) {
          d.comptes = d.comptes.filter(function (x) { return x.id !== c.id; }); d.mouvements = d.mouvements.filter(function (m) { return m.compteId !== c.id; }); d.lignes = d.lignes.filter(function (l) { return l.compteId !== c.id; });
          d.snapshots.forEach(function (s) { s.comptes = s.comptes.filter(function (e) { return e.id !== c.id; }); }); delete d.repartitionCible[c.id];
          if (d.profil.objectifEpingle === c.id) d.profil.objectifEpingle = null;
        });
      } });
  }
  return { ouvrir: ouvrir, fermer: fermer, optionsDevises: optionsDevises, ajoutSupport: ajoutSupport, mouvement: mouvement, menuCompte: menuCompte };
})();
