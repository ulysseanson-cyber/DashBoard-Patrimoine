/* modales.js — fenêtres de saisie : ajout de support, mouvement, actions sur un compte. Tous les textes passent par P.t(). */
P.modales = (function () {
  var el = null, esc = P.format.esc, t = P.t;
  function fermer() { if (el) { el.remove(); el = null; } document.documentElement.classList.remove("modale-ouverte"); }
  function champHTML(c) {
    var v = c.valeur == null ? "" : c.valeur, id = "ch-" + c.id, ctl;
    if (c.type === "case") return '<div class="champ" data-wrap="' + c.id + '"><label class="case"><input type="checkbox" id="' + id + '" data-champ="' + c.id + '"' + (c.valeur ? " checked" : "") + "> " + esc(c.label) + '</label><div class="err" data-err="' + c.id + '"></div></div>';
    if (c.type === "select") ctl = '<select id="' + id + '" data-champ="' + c.id + '">' + c.options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>";
    else ctl = '<input id="' + id + '" data-champ="' + c.id + '" type="' + (c.type === "date" ? "date" : "text") + '" value="' + esc(v) + '"' + (c.type === "nombre" ? ' inputmode="decimal" autocomplete="off"' : "") + (c.placeholder ? ' placeholder="' + esc(c.placeholder) + '" autocomplete="off"' : "") + (c.liste ? ' list="dl-' + c.id + '" autocomplete="off"' : "") + ">" +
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
      if (c.type === "dateachat") { var da = P.calc.dateAchat(brut); if (!da.ok) err = t("dateAchatInvalide"); else val = da.iso || null; }   // 7D : l'année seule suffit
      else if (c.type === "nombre") {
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
    el.innerHTML = '<div class="modale' + (o.large ? " large" : "") + (o.classe ? " " + o.classe : "") + '" role="dialog" aria-modal="true" aria-label="' + esc(o.titre) + '"><div class="modale-tete"><b>' + esc(o.titre) + '</b><button class="btn mini fermer" data-m="fermer" aria-label="' + esc(t("fermer")) + '">✕</button></div><div class="modale-corps">' +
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
  /* 7D : « Compté dans le patrimoine » | « Suivi à part, non compté » (+ motif facultatif), commun à l'ajout et à la modification */
  function champsSuivi(c) {
    return [{ id: "suivi", label: t("suiviLabel"), type: "select", options: [["compte", t("suiviCompte")], ["apart", t("suiviApart")]], valeur: c && c.horsTotal ? "apart" : "compte" },
      { id: "motif", label: t("motifHors"), valeur: c ? c.motifHorsTotal : "", placeholder: "" }];
  }
  function brancherSuivi(el) {
    var sel = el.querySelector('[data-champ="suivi"]'), w = el.querySelector('[data-wrap="motif"]');
    function maj() { w.hidden = sel.value !== "apart"; }
    sel.addEventListener("change", maj); maj();
  }
  // Applique les champs communs du formulaire à un support (ajout ou modification) — un seul endroit pour les deux
  function poserChamps(x, v) {
    if (x.famille === "autre") {
      x.valeurAchat = v.prix == null ? null : v.prix; x.dateAchat = v.achat || null;
      if (v.note) x.note = v.note; else delete x.note;
    }
    if (v.suivi === "apart") { x.horsTotal = true; if (v.motif) x.motifHorsTotal = v.motif; else delete x.motifHorsTotal; }
    else { delete x.horsTotal; delete x.motifHorsTotal; }
  }
  function champsBien(c) {   // biens personnels : prix d'achat, date (ou année) d'achat, note
    return [{ id: "prix", label: t("prixAchatOpt"), type: "nombre", valeur: c ? c.valeurAchat : "" },
      { id: "achat", label: t("dateAchatAnnee"), type: "dateachat", valeur: c ? c.dateAchat : "", placeholder: "2019 · 05/2019 · 12/05/2019" }];
  }

  function ajoutSupport(E) {
    var libelle = { epargne: t("famEpargne"), investissement: t("famInvestissement"), autre: t("famAutreLong") };
    var fam = P.config.famillesActives().map(function (f) { return [f, libelle[f]]; });   // immobilier (réservé) n'est jamais proposé
    ouvrir({ titre: t("ajoutFamille"), boutons: fam, onChoix: function (f) {
      ouvrir({ titre: t("ajoutType"), boutons: P.config.catalogue[f].map(function (ty) { return [ty, P.typeLabel(ty)]; }), onChoix: function (ty) { formulaireSupport(E, f, ty); } });
    } });
  }
  // Liste des devises proposées dans les formulaires (venue de config.js)
  function optionsDevises() { return P.config.DEVISES.map(function (x) { return [x.code, x.code + " — " + x.symbole]; }); }
  function formulaireSupport(E, f, ty) {
    var d = E.d, dern = dernierReleve(d), bien = f === "autre", autre = ty === "Autre";   // type « Autre » : nom libre, à saisir
    var datoValo = { id: "date", label: t("dateValo"), type: "date", valeur: P.format.aujourdhui(), requis: 1, verifier: function (v) { return dern && v < dern ? t("dateAvantReleve", { d: P.format.date(dern) }) : ""; } };
    var champs = [
      { id: "nom", label: t("nom"), valeur: autre ? "" : P.typeLabel(ty), requis: 1, verifier: nomUnique(d) },
      { id: "devise", label: t("devise"), type: "select", options: optionsDevises(), valeur: ty === "Crypto" ? "USD" : P.calc.deviseRef(d.profil) }];   // Crypto : dollar proposé, modifiable
    if (bien) champs = champs.concat(champsBien(null), [datoValo, { id: "valeur", label: t("valeurEstimee"), type: "nombre", requis: 1 }, { id: "note", label: t("noteFacultative") }]);
    else {
      champs.push({ id: "ouverture", label: t("dateOuvertureOpt"), type: "date" }, datoValo, { id: "valeur", label: t("valeurActuelle"), type: "nombre", requis: 1 });
      if (f === "investissement") champs.push({ id: "verse", label: t("totalVerseInit"), type: "nombre" });
    }
    champs = champs.concat(champsSuivi(null));
    ouvrir({ titre: t("ajouterDeux", { x: P.typeLabel(ty) }), champs: champs, ok: t("ajouterOk"), texte: bien && !P.calc.perimetre(d.profil).autre ? esc(t("biensNonComptes")) : "",
      apres: brancherSuivi,
      onOk: function (v) {
        P.store.commit(function (d) {
          var id = slug(v.nom), n = 1; while (d.comptes.some(function (c) { return c.id === id; })) id = slug(v.nom) + "-" + (++n);
          var c = { id: id, famille: f, type: ty, nom: v.nom, devise: v.devise, dateOuverture: bien ? null : (v.ouverture || null), nuance: P.store.nuanceLibre(d, f) }, m = {};
          poserChamps(c, v);
          d.comptes.push(c); m[id] = v.valeur; P.store.ecrireSnapshot(d, v.date, m);
          if (f === "investissement" && v.verse > 0) d.mouvements.push({ date: v.ouverture || v.date, compteId: id, type: "versement", montant: v.verse, note: t("soldeOuverture") });
        });
      } });
  }
  // 7C : les anciennes fenêtres « Mouvement » et « Valeur » sont remplacées par la feuille « Mettre à jour » (saisie-ui.js)
  function mouvement(E, idPre) { P.saisieUi.ouvrir(E, { compteId: idPre, mode: "mouvement" }); }
  function menuCompte(E, id) {
    var c = P.calc.compte(E.d, id); if (!c) return;
    ouvrir({ titre: c.nom, boutons: [["maj", t("saisieMajValeur")], ["mouv", t("saisieMouvement")]].concat(c.famille === "investissement" ? [["lignes", t("gererLignes")]] : [], c.famille !== "autre" ? [["obj", t("objectif")]] : [], [["modif", t("modifierCompte")], ["clot", t("cloturer")], ["suppr", t("supprimerCompte")]]), onChoix: function (a) {
      if (a === "obj") P.objectifs.ouvrir(E, id); else if (a === "lignes") P.lignes.gerer(E, id); else if (a === "mouv") mouvement(E, id); else if (a === "maj") P.saisieUi.ouvrir(E, { compteId: id, mode: "valeur" }); else if (a === "modif") modifier(E, c); else if (a === "clot") clore(E, c); else supprimer(E, c);
    } });
  }
  function modifier(E, c) {
    var d = E.d, types = P.config.catalogue[c.famille].slice(); if (types.indexOf(c.type) < 0) types.unshift(c.type);
    var champs = [{ id: "nom", label: t("nom"), valeur: c.nom, requis: 1, verifier: nomUnique(d, c.id) },
      { id: "type", label: t("type"), type: "select", options: types.map(function (ty) { return [ty, P.typeLabel(ty)]; }), valeur: c.type },
      { id: "devise", label: t("devise"), type: "select", options: optionsDevises(), valeur: c.devise }];   // 7D : un changement de devise passe par un assistant
    if (c.famille !== "autre") champs.push({ id: "ouverture", label: t("dateOuverture"), type: "date", valeur: c.dateOuverture });
    else champs = champs.concat(champsBien(c), [{ id: "note", label: t("noteFacultative"), valeur: c.note }]);
    champs = champs.concat(champsSuivi(c), [{ id: "norappel", label: t("pasDeRappel"), type: "case", valeur: c.rappel === "jamais" }]);
    function edition(x, v) { x.nom = v.nom; x.type = v.type; if (c.famille !== "autre") x.dateOuverture = v.ouverture || null; x.rappel = v.norappel ? "jamais" : "auto"; poserChamps(x, v); }
    ouvrir({ titre: t("modifierDeux", { x: c.nom }), champs: champs, ok: t("enregistrerBtn"), apres: brancherSuivi, onOk: function (v) {
      if (v.devise !== c.devise) return changerDevise(E, c, v, edition);   // assistant : aperçu, confirmation, un seul commit annulable
      P.store.commit(function (d) { edition(P.calc.compte(d, c.id), v); return t("msgSupportModifie"); });
    } });
  }
  /* 7D : assistant « changer la devise d'un support ». Explique l'effet, montre l'avant / après, demande confirmation.
     Taux manquant : blocage, avec un lien vers Réglages → Devises. Les autres modifications du formulaire sont appliquées dans le MÊME commit (annulable d'un geste). */
  function changerDevise(E, c, v, edition) {
    var d = E.d, a = P.deviseSupport.apercu(d, c.id, v.devise);
    if (a.manquants.length) {
      return ouvrir({ titre: t("devTitre", { x: c.nom }), texte: esc(t("devTauxManquant", { x: a.manquants.join(", ") })), boutons: [["reglages", t("devReglages")]], onChoix: function () { fermer(); P.reglages.ouvrir(E, "devises"); } });
    }
    var f = function (x, dev) { return P.format.detail(x, dev, "visibles"); }, loc = P.format.loc();
    var taux = a.taux.map(function (x) { return "1 " + x.code + " = " + P.deviseSupport.nombre(x.taux, loc) + " " + P.format.symboleDevise(a.ref); }).join(" ; ");
    var corps = '<p><b>' + esc(a.avant == null ? "—" : t("devApercu", { a: f(a.avant, a.ancienne), b: f(a.apres, a.nouvelle) })) + "</b></p>" +
      '<p class="discret">' + esc(t("devDetail", { s: a.nbReleves, l: a.nbLignes, m: a.nbMouvements })) + "</p>";
    ouvrir({ titre: t("devTitre", { x: c.nom }), texte: esc(t("devTexte", { r: taux })), corps: corps, ok: t("devConfirmer"), onOk: function () {
      P.store.commit(function (d2) { var x = P.calc.compte(d2, c.id); edition(x, v); P.deviseSupport.appliquer(d2, c.id, v.devise); return t("msgDevise", { x: c.nom, a: a.ancienne, b: a.nouvelle }); });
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
