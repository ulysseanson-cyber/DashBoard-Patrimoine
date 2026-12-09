/* saisie-ui.js — 7C : feuille « Mettre à jour » (valeur, versement / retrait, cours des lignes), menu « + Saisir »,
   édition directe depuis le détail. Tout le calcul est dans saisie.js (appliquerSaisieUnifiee / valider) : ici, on affiche et on lit les champs. */
P.saisieUi = (function () {
  var F = P.format, t = P.t, esc = F.esc, recents = [];   // recents : derniers supports utilisés (mémoire de la session)

  function actifsTries(d) {
    var rang = function (c) { var i = recents.indexOf(c.id); return i < 0 ? 999 : i; };
    return P.calc.actifs(d).slice().sort(function (a, b) {
      var ra = rang(a), rb = rang(b); if (ra !== rb) return ra - rb;
      var da = P.calc.derniereSaisie(d, a.id) || "", db = P.calc.derniereSaisie(d, b.id) || ""; if (da !== db) return da < db ? 1 : -1;
      return a.nom.localeCompare(b.nom);
    });
  }
  function actuelle(d, c) {
    var dv = P.store.derniereValeur(d, c.id), ds = P.calc.derniereSaisie(d, c.id);
    var eq = dv && c.devise !== P.calc.deviseRef(d.profil) && P.calc.versRef(1, c.devise, d.profil) !== null ? " (≈ " + F.gros(P.calc.eur(d, c, dv.valeur)) + ")" : "";   // 7D : équivalent en devise de référence
    return t("saisieActuelle", { v: dv ? F.gros(dv.valeur, c.devise) + eq : "—", d: ds ? F.date(ds) : t("saisieJamais") });
  }
  function sansAccent(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  /* ---------- Feuille ----------
     o = { compteId?, mode: "valeur" | "mouvement" | "rapide" | "choix", date? } */
  function ouvrir(E, o) {
    o = o || {}; var d = E.d, actifs = P.calc.actifs(d);
    if (!actifs.length) return P.modales.ouvrir({ titre: t("saisieTitre"), texte: esc(t("ajouteSupportD")) });
    var cid = o.compteId && actifs.some(function (c) { return c.id === o.compteId; }) ? o.compteId : null, mode = o.mode === "mouvement" ? "mouvement" : "valeur";   // point d'entrée : décide quelle section est dépliée
    P.modales.ouvrir({ titre: t("saisieTitre"), classe: "saisie", corps: corpsHTML(d, o.date || F.aujourdhui()),
      ok: t("valider"), sec: { label: t("saisieValiderSuivant"), fn: function () { var e = soumettre(E, true); if (typeof e === "string") document.querySelector(".err-global").textContent = e; } },
      onOk: function () { return soumettre(E, false); },
      apres: function (el) { el.dataset.entree = mode; brancher(E, el, cid, mode); } });
  }

  function corpsHTML(d, date) {
    var sens = [["versement", "mvVersement"], ["retrait", "mvRetrait"], ["interessement", "mvInteressement"]].map(function (s, i) {
      return '<label class="sa-sens-opt"><input type="radio" name="saSens" value="' + s[0] + '"' + (i === 0 ? " checked" : "") + "><span>" + esc(t(s[1])) + "</span></label>";
    }).join("");
    return '<div class="sa"><div id="saChoix"><div class="champ"><label for="saRech">' + esc(t("saisieSupport")) + '</label><input id="saRech" type="search" autocomplete="off" placeholder="' + esc(t("saisieRecherche")) + '"></div>' +
      '<div class="sa-liste" id="saListe" role="listbox"></div></div>' +
      '<div id="saForm" hidden><div class="sa-sel"><div><b id="saNom"></b><div class="discret" id="saActuelle"></div></div><button type="button" class="btn mini" id="saChanger">' + esc(t("saisieChanger")) + "</button></div>" +
      '<div class="sa-devise" id="saDevise" hidden><label for="saDev">' + esc(t("saisirEn")) + '</label><select id="saDev"></select></div>' +
      '<section class="sa-sec" id="saSecVal"><h4 id="saTitreVal">' + esc(t("saisieSecValeur")) + '</h4><div class="champ" id="saValDirecte"><input id="saVal" inputmode="decimal" autocomplete="off" aria-label="' + esc(t("saisieSecValeur")) + '"><div class="devise-equiv" id="saEquivVal" aria-live="polite"></div></div><div id="saLignes" hidden></div></section>' +
      '<button type="button" class="lien sa-plus" id="saPlusVal"></button>' +
      '<section class="sa-sec" id="saSecMv"><h4>' + esc(t("saisieSecMouv")) + '</h4><div class="sa-sens" role="radiogroup" aria-label="' + esc(t("saisieSens")) + '">' + sens + '</div><div class="champ"><label for="saMont">' + esc(t("montant")) + '</label><input id="saMont" inputmode="decimal" autocomplete="off"><div class="devise-equiv" id="saEquivMv" aria-live="polite"></div></div></section>' +
      '<button type="button" class="lien sa-plus" id="saPlusMv">' + esc(t("saisieAjouterMouv")) + "</button>" +
      '<div class="sa-bas"><div class="champ"><label for="saDate">' + esc(t("date")) + '</label><input id="saDate" type="date" value="' + esc(date) + '"></div><div class="champ"><label for="saNote">' + esc(t("saisieNote")) + '</label><input id="saNote" autocomplete="off" maxlength="80"></div></div>' +
      '<div class="devise-equiv" id="saTaux"></div><div id="saAvert" class="sa-avert" aria-live="polite"></div><div id="saApercu" class="sa-apercu" aria-live="polite"></div></div></div>';
  }

  // Lecture des champs → saisie pour saisie.js ; invalide = un texte qui n'est pas un nombre
  function lire(E, el, cid) {
    var d = E.d, c = P.calc.compte(d, cid), invalide = false, s = { compteId: cid, date: el.querySelector("#saDate").value };
    function nombre(inp) { var v = inp.value.trim(); if (v === "") return undefined; var x = F.nombre(v); if (x === null) { invalide = true; inp.classList.add("invalide"); } else inp.classList.remove("invalide"); return x; }
    if (c && c.modeLignes) {
      var cl = {}; [].forEach.call(el.querySelectorAll("[data-cours]"), function (i) { var x = nombre(i); if (x !== undefined && x !== null) cl[i.dataset.cours] = x; });
      if (Object.keys(cl).length) s.coursLignes = cl;
    } else { var v = nombre(el.querySelector("#saVal")); if (v !== undefined && v !== null) s.nouvelleValeur = v; }
    var m = nombre(el.querySelector("#saMont"));
    if (m !== undefined && m !== null) s.mouvement = { sens: el.querySelector('input[name="saSens"]:checked').value, montant: m };
    var dv = el.querySelector("#saDev"); if (c && dv && !el.querySelector("#saDevise").hidden && dv.value && dv.value !== c.devise) s.devise = dv.value;   // 7D : « Saisir en »
    var note = el.querySelector("#saNote").value.trim(); if (note) s.note = note;
    return { saisie: s, invalide: invalide };
  }

  function brancher(E, el, cid, mode) {
    var d = E.d, $ = function (s) { return el.querySelector(s); }, ok = $('[data-m="ok"]'), suiv = $('[data-m="sec"]');
    el.classList.add("sa-ouverte"); suiv.classList.remove("sec"); suiv.classList.add("btn");
    function lignes(c) {
      return P.calc.lignes(d, c.id).map(function (l, i) {
        var k = P.saisie.cleLigne(l, i), esp = P.calc.estEspeces(l);
        return '<div class="sa-ligne"><label for="saC' + i + '"><span>' + esc(l.nom) + "</span>" + (esp ? "" : ' <span class="discret">× ' + esc(l.quantite) + "</span>") + '</label><input id="saC' + i + '" data-cours="' + esc(k) + '" inputmode="decimal" autocomplete="off" placeholder="' +
          esc(esp ? t("phMontant", { v: Math.round(l.val * 100) / 100 }) : t("phCours", { v: Math.round(l.cours * 1e4) / 1e4 })) + '"></div>';
      }).join("") + '<div class="sa-total">' + esc(t("saisieSommeLignes")) + ' <b id="saTotal"></b></div><button type="button" class="lien sa-direct" data-passer="directe">' + esc(t("saisiePasserDirecte")) + "</button>";
    }
    function choisir(id, focusMode) {
      cid = id; el.dataset.cid = id; var c = P.calc.compte(d, id);
      $("#saChoix").hidden = true; $("#saForm").hidden = false;
      $("#saNom").textContent = c.nom; $("#saActuelle").textContent = actuelle(d, c);
      var etr = c.devise !== P.calc.deviseRef(d.profil) && !c.modeLignes;   // devise étrangère : on peut saisir en devise du support ou en devise de référence
      $("#saDevise").hidden = !etr; $("#saDev").innerHTML = etr ? [c.devise, P.calc.deviseRef(d.profil)].map(function (x) { return '<option value="' + esc(x) + '">' + esc(x) + "</option>"; }).join("") : "";
      var lg = !!c.modeLignes;
      $("#saValDirecte").hidden = lg; $("#saLignes").hidden = !lg; if (lg) $("#saLignes").innerHTML = lignes(c);
      $("#saTitreVal").textContent = t(lg ? "saisieSecCours" : "saisieSecValeur");
      $("#saPlusVal").textContent = t(lg ? "saisiePreciserCours" : "saisiePreciserValeur");
      var valeurDabord = focusMode !== "mouvement";
      $("#saSecVal").hidden = !valeurDabord; $("#saPlusVal").hidden = valeurDabord;
      $("#saSecMv").hidden = valeurDabord; $("#saPlusMv").hidden = !valeurDabord;
      var f = valeurDabord ? (lg ? $("[data-cours]") : $("#saVal")) : $("#saMont"); if (f) f.focus();
      maj();
    }
    function listeSupports() {
      var q = sansAccent($("#saRech").value.trim()), tous = actifsTries(d), l = tous.filter(function (c) { return !q || sansAccent(c.nom + " " + P.typeLabel(c.type)).indexOf(q) >= 0; });
      $("#saListe").innerHTML = l.length ? l.map(function (c) {
        var dv = P.store.derniereValeur(d, c.id);
        return '<button type="button" class="sa-sup" role="option" data-id="' + esc(c.id) + '"><span><b>' + esc(c.nom) + '</b><span class="discret"> ' + esc(P.typeLabel(c.type)) + "</span></span><span>" + (dv ? F.gros(dv.valeur, c.devise) : "—") + "</span></button>";
      }).join("") : '<p class="discret">' + esc(t("saisieAucun")) + "</p>";
    }
    // 7D : équivalent converti en direct (« ≈ 114 € ») et taux utilisé, avec lien vers Réglages → Devises
    function equivalents(sa) {
      var c = P.calc.compte(d, cid), ref = P.calc.deviseRef(d.profil), z = $("#saTaux"), ev = $("#saEquivVal"), em = $("#saEquivMv"); ev.textContent = ""; em.textContent = ""; z.innerHTML = "";
      if (!c || c.devise === ref || c.modeLignes) return;
      var devS = sa.devise || c.devise, autre = devS === c.devise ? ref : c.devise;
      function eq(x) { var v = P.calc.convertir(x, devS, autre, d.profil); return v === null ? "≈ ?" : t("saisieEquiv", { v: F.detail(v, autre, "visibles") }); }
      if (sa.nouvelleValeur != null) ev.textContent = eq(sa.nouvelleValeur);
      if (sa.mouvement) em.textContent = eq(sa.mouvement.montant);
      var tx = d.profil.taux && d.profil.taux[c.devise];
      z.innerHTML = tx > 0 ? esc(t("saisieTaux", { d: c.devise, t: Number(tx).toLocaleString(F.loc(), { maximumFractionDigits: 6 }), r: F.symboleDevise(ref) })) + ' · <button type="button" class="lien-taux" data-taux="1">' + esc(t("saisieModifTaux")) + "</button>" : "";
    }
    function lien(code) { return code === "taux" ? ' <button type="button" class="lien-taux" data-taux="1">' + esc(t("saisieLienTaux")) + "</button>" : code === "directe" ? ' <button type="button" class="lien" data-passer="directe">' + esc(t("saisiePasserDirecte")) + "</button>" : ""; }
    function maj() {
      if (!cid) { ok.disabled = true; suiv.disabled = true; return; }
      var L = lire(E, el, cid), av = $("#saAvert"), ap = $("#saApercu"), r, h = "";
      if (L.invalide) { av.innerHTML = '<div class="err" role="alert">' + esc(t("saisieE_nombre")) + "</div>"; ap.innerHTML = ""; ok.disabled = true; suiv.disabled = true; return; }
      r = P.saisie.appliquerSaisieUnifiee(L.saisie, d);
      r.erreurs.forEach(function (e) { if (e.code !== "rien") h += '<div class="err" role="alert">' + esc(e.texte) + lien(e.lien) + "</div>"; });
      r.avertissements.forEach(function (w) { h += '<div class="warn">' + esc(w.texte) + "</div>"; });
      av.innerHTML = h;
      var bloque = !!r.erreurs.length || !r.actions.length; ok.disabled = bloque; suiv.disabled = bloque;
      var tot = $("#saTotal"); if (tot && r.apercu) tot.textContent = F.gros(r.apercu.apres, r.apercu.devise);
      equivalents(L.saisie);
      if (!r.apercu || r.erreurs.length) { ap.innerHTML = ""; return; }
      var a = r.apercu, sg = function (v) { return (v > 0 ? "+" : "") + F.gros(v); }, ligne = function (lib, txt) { return "<div><span>" + esc(lib) + "</span><b>" + txt + "</b></div>"; };
      var etr = a.devise !== a.ref, eqv = etr ? " <span class=\"discret\">(≈ " + F.gros(a.avantRef) + " → " + F.gros(a.apresRef) + ")</span>" : "";
      var rows = ligne(t("saisieApValeur"), (etr ? F.detail(a.avant, a.devise, "visibles") + " → " + F.detail(a.apres, a.devise, "visibles") : F.gros(a.avant, a.devise) + " → " + F.gros(a.apres, a.devise)) + (a.pct == null ? "" : " (" + F.pct(a.pct) + ")") + eqv) +
        ligne(t("saisieApVerse"), F.gros(a.verseAvant) + " → " + F.gros(a.verseApres));
      if (a.plusValueAvant != null) rows += ligne(t("pvPlacements").replace(/\s*:\s*$/, ""), sg(a.plusValueAvant) + " → " + sg(a.plusValueApres));
      rows += ligne(t("patrimoineColon").replace(/\s*:\s*$/, ""), F.gros(a.patrimoineAvant) + " → " + F.gros(a.patrimoineApres));
      ap.innerHTML = a.inchange ? '<div class="discret">' + esc(t("saisieInchange")) + "</div>" : rows;
    }
    // Section repliée : un bouton la déplie (et la replie derrière lui) — le focus passe sur son champ
    $("#saPlusVal").addEventListener("click", function () { $("#saSecVal").hidden = false; $("#saPlusVal").hidden = true; var f = $("[data-cours]") && !$("#saLignes").hidden ? $("[data-cours]") : $("#saVal"); f.focus(); });
    $("#saPlusMv").addEventListener("click", function () { $("#saSecMv").hidden = false; $("#saPlusMv").hidden = true; $("#saMont").focus(); });
    $("#saChanger").addEventListener("click", function () { cid = null; delete el.dataset.cid; $("#saForm").hidden = true; $("#saChoix").hidden = false; $("#saRech").value = ""; listeSupports(); $("#saRech").focus(); maj(); });
    $("#saRech").addEventListener("input", listeSupports);
    $("#saRech").addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); ev.stopPropagation(); var b = $(".sa-sup"); if (b) choisir(b.dataset.id, mode); } });
    el.addEventListener("click", function (ev) {
      var b = ev.target.closest(".sa-sup"); if (b) { choisir(b.dataset.id, mode); return; }
      if (ev.target.closest("[data-taux]")) { P.modales.fermer(); P.reglages.ouvrir(E, "devises"); return; }
      var p = ev.target.closest("[data-passer]"); if (p && cid) { var id = cid, dt = $("#saDate").value; P.modales.fermer(); P.lignes.passerEnDirect(E, id); ouvrir(E, { compteId: id, mode: "valeur", date: dt }); }
    });
    el.addEventListener("input", maj); el.addEventListener("change", maj);
    listeSupports();
    if (cid) choisir(cid, mode); else { $("#saRech").focus(); maj(); }
  }

  // Validation : la feuille se ferme (ou revient au choix du support pour « Valider et suivant », date conservée)
  function soumettre(E, suivant) {
    var el = document.querySelector(".modale-fond"), cid = el && el.dataset.cid;
    if (!cid) return t("saisieE_compte_inconnu");
    var L = lire(E, el, cid); if (L.invalide) return t("saisieE_nombre");
    var r = P.saisie.valider(E, L.saisie);
    if (r.erreurs.length) return r.erreurs[0].texte;
    if (!r.actions.length) return t("saisieE_rien");
    recents = [cid].concat(recents.filter(function (x) { return x !== cid; }));
    if (suivant) ouvrir(E, { mode: el.dataset.entree, date: L.saisie.date });
  }

  /* ---------- Menu « + Saisir » (PC) et feuille du bouton flottant (téléphone) ---------- */
  function menuSaisir(E) {   // feuille du bouton « + » : mêmes entrées, grandes cibles ; « Ajouter un support » en bas
    P.modales.ouvrir({ titre: t("saisirBtn"), classe: "saisie-menu", boutons: [["valeur", t("saisieMajValeur")], ["mouvement", t("saisieMouvement")], ["ajout", t("saisieAjoutSupport")]],
      onChoix: function (v) { if (v === "ajout") P.modales.ajoutSupport(E); else ouvrir(E, { mode: v }); } });
  }
  /* ---------- Cours d'une ligne modifié en place (détail du patrimoine, mode lignes) : Entrée valide, Échap annule ---------- */
  function coursEnPlace(E, b) {
    var id = b.dataset.id, k = b.dataset.lg, esp = b.dataset.esp === "1", l = P.calc.lignes(E.d, id).filter(function (x, i) { return P.saisie.cleLigne(x, i) === k; })[0];
    if (!l) return;
    var inp = document.createElement("input"), fini = false, v = esp ? l.val : l.cours;
    inp.className = "cours-in"; inp.setAttribute("inputmode", "decimal"); inp.autocomplete = "off"; inp.setAttribute("aria-label", t("saisieModifierCours", { x: l.nom }));
    inp.value = String(Math.round(v * 1e4) / 1e4).replace(".", ",");
    b.parentNode.replaceChild(inp, b); inp.focus(); inp.select();
    function annuler() { if (fini) return; fini = true; P.ui.tout(E); }
    function valider() {
      var x = F.nombre(inp.value.trim()); if (x === null) { inp.classList.add("invalide"); return; }
      fini = true; var cl = {}; cl[k] = x;
      var r = P.saisie.valider(E, { compteId: id, date: P.store.dateMaj(E.d), coursLignes: cl });
      if (r.erreurs.length) { P.ui.tout(E); P.ui.toast(r.erreurs[0].texte, false); } else if (!r.actions.length) P.ui.tout(E);
    }
    inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); valider(); } else if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); annuler(); } });
    inp.addEventListener("blur", function () { setTimeout(annuler, 150); });
  }
  return { ouvrir: ouvrir, menuSaisir: menuSaisir, actifsTries: actifsTries, coursEnPlace: coursEnPlace };
})();
