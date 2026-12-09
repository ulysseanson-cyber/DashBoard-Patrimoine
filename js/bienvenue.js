/* bienvenue.js — premier lancement (écran de bienvenue), données d'exemple, « Nouveau profil vierge » et « Effacer toutes les données ».
   Les copies de sécurité (patrimoine.avant-effacement) ne gardent qu'un niveau. */
P.bienvenue = (function () {
  var F = P.format, t = P.t, esc = F.esc;
  var CLE_EFF = "patrimoine.avant-effacement";

  function lireCle(c) { try { return localStorage.getItem(c); } catch (e) { return null; } }
  // Mot à saisir pour confirmer : le nom du profil, ou un mot par défaut si le nom est vide
  function motConfirmation(d) { return ((d.profil && d.profil.nom) || "").trim() || t("nomParDefaut"); }
  function cles() {
    var r = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf("patrimoine.") === 0) r.push(k); } } catch (e) {}
    return r;
  }
  // État vierge qui garde la langue et le thème choisis
  function viergeComme(d) { var v = P.store.vide(); v.profil.langue = d.profil.langue; v.profil.theme = d.profil.theme; return v; }
  function versAccueil(E, etat) {
    E.d = etat; E.snap = null; E.accueil = true; P.store.prec = null; P.store.verrou = null;
    P.i18n.langue = E.d.profil.langue; P.ui.tout(E);
  }

  // ---------- Nouveau profil vierge : export proposé, nom à retaper, copie de sécurité ----------
  function nouveauProfil(E) {
    var mot = motConfirmation(E.d);
    P.modales.ouvrir({ titre: t("npTitre"), texte: esc(t("npTexte")), boutons: [["exporter", t("npExporter")]], onChoix: function () { P.sauvegarde.exporter(E); },
      champs: [{ id: "mot", label: t("confirmSaisir", { x: mot }), requis: 1, verifier: function (v) { return v === mot ? "" : t("nomNeCorrespondPas"); } }],
      ok: t("npEffacer"),
      onOk: function () {
        try { localStorage.setItem(CLE_EFF, JSON.stringify(E.d)); } catch (e) { return t("impCopieImpossible"); }
        try { localStorage.removeItem(P.config.cle); } catch (e2) {}
        versAccueil(E, viergeComme(E.d));
      } });
  }
  // ---------- Réglages → Effacer toutes les données de ce navigateur (copies de sécurité comprises) ----------
  function effacerTout(E) {
    var mot = motConfirmation(E.d);
    P.modales.ouvrir({ titre: t("etTitre"), texte: esc(t("etTexte")),
      champs: [{ id: "mot", label: t("confirmSaisir", { x: mot }), requis: 1, verifier: function (v) { return v === mot ? "" : t("nomNeCorrespondPas"); } }],
      ok: t("etEffacer"),
      onOk: function () {
        cles().forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
        versAccueil(E, viergeComme(E.d));
      } });
  }
  // ---------- Bandeau « Données d'exemple » → Tout effacer (sans copie : ces données sont fictives) ----------
  function effacerExemple(E) {
    P.modales.ouvrir({ titre: t("exTitre"), texte: esc(t("exTexte")), ok: t("exEffacer"), onOk: function () {
      try { localStorage.removeItem(P.config.cle); } catch (e) {}
      versAccueil(E, viergeComme(E.d));
    } });
  }

  // ---------- Écran de bienvenue ----------
  function lireChamps(E) {
    var el = document.getElementById("bienvenue"); if (!el) return;
    var p = E.d.profil, g = function (id) { var x = el.querySelector('[data-b-champ="' + id + '"]'); return x ? x.value : null; };
    p.nom = (g("nom") || "").trim(); p.langue = g("langue") || p.langue; p.theme = g("theme") || p.theme; p.deviseRef = g("devise") || p.deviseRef; p.taux = {}; p.tauxDate = {};
  }
  function fermer(E) { E.accueil = false; var el = document.getElementById("bienvenue"); if (el) el.remove(); }
  function sel(id, options, val) { return '<select data-b-champ="' + id + '">' + options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === val ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>"; }
  var enCours = false;   // le retrait d'un champ ayant le focus peut déclencher un événement : pas de dessin imbriqué
  function dessiner(E) {
    if (enCours) return; enCours = true;
    try { dessinerCorps(E); } finally { enCours = false; }
  }
  function dessinerCorps(E) {
    var p = E.d.profil, el = document.getElementById("bienvenue"), neuf = !el, focus = null;
    if (el && el.contains(document.activeElement) && document.activeElement.dataset) focus = document.activeElement.dataset.bChamp || null;
    if (!el) { el = document.createElement("div"); el.id = "bienvenue"; el.className = "bienvenue"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); document.body.appendChild(el); }
    el.setAttribute("aria-label", t("bvTitre"));
    var champ = function (lib, html) { return '<div class="champ"><label>' + esc(lib) + "</label>" + html + "</div>"; };
    el.innerHTML = '<div class="bv-boite">' + (P.navigateur ? P.navigateur.bandeauHtml() : "") + '<h1>' + esc(t("bvTitre")) + '</h1><p class="discret">' + esc(t("bvTexte")) + "</p>" +
      champ(t("nom"), '<input data-b-champ="nom" value="' + esc(p.nom) + '" autocomplete="off" placeholder="' + esc(t("nomProfil")) + '">') +
      champ(t("langue"), sel("langue", [["fr", "Français"], ["en", "English"]], p.langue)) +
      champ(t("theme"), sel("theme", [["dark", t("themeSombre")], ["light", t("themeClair")], ["auto", t("themeAuto")]], p.theme)) +
      champ(t("bvDevise"), sel("devise", P.config.DEVISES.map(function (d) { return [d.code, d.code + " — " + d.symbole]; }), p.deviseRef)) +
      '<div class="bv-choix"><button class="btn primaire" data-bv="premier">' + esc(t("bvPremier")) + '</button><button class="btn" data-bv="exemple">' + esc(t("bvExemple")) +
      '</button><button class="btn" data-bv="importer">' + esc(t("bvImporter")) + "</button>" +
      (lireCle(CLE_EFF) ? '<button class="btn mini" data-bv="restaurer">' + esc(t("bvRestaurer")) + "</button>" : "") + '</div><div class="err" id="bvErr" role="alert"></div></div>';
    // focus : au premier affichage sur le nom ; ensuite on le rend au champ qui l'avait
    var cible = el.querySelector('[data-b-champ="' + (neuf ? "nom" : focus) + '"]'); if (cible && (neuf || focus)) cible.focus();
  }
  function rendre(E) {
    var el = document.getElementById("bienvenue"), force = E.bvForce; E.bvForce = false;
    if (E.accueil) {
      // on ne redessine pas pendant la saisie du nom (le champ garde le focus) ; sinon (langue, thème changés) on redessine
      if (force || !el || document.activeElement === null || !el.contains(document.activeElement) || document.activeElement.tagName === "SELECT") dessiner(E);
    } else if (el) el.remove();
    var ex = document.getElementById("banExemple");
    if (ex) {
      var vu = !E.accueil && !!E.d.profil.exemple; ex.hidden = !vu;
      ex.innerHTML = vu ? "<span>" + esc(t("exBandeau")) + '</span> <button class="btn mini" data-act="effacerExemple">' + esc(t("exToutEffacer")) + "</button>" : "";
    }
  }
  function choix(E, quoi) {
    lireChamps(E);
    if (quoi === "premier") {
      fermer(E); P.store.sauver(E.d); P.ui.tout(E); P.modales.ajoutSupport(E);
    } else if (quoi === "exemple") {
      if (!window.PATRIMOINE_EXEMPLE) { document.getElementById("bvErr").textContent = t("bvExempleAbsent"); return; }
      var ex = P.store.completer(P.store.migrer(JSON.parse(JSON.stringify(window.PATRIMOINE_EXEMPLE))));
      ex.profil.langue = E.d.profil.langue; ex.profil.theme = E.d.profil.theme; ex.profil.exemple = true;
      E.d = ex; E.snap = null; fermer(E); P.i18n.langue = ex.profil.langue; P.store.sauver(E.d); P.ui.tout(E); P.ui.toast(t("exCharge"), false);
    } else if (quoi === "importer") {
      document.getElementById("fichier").click();
    } else if (quoi === "restaurer") {
      var txt = lireCle(CLE_EFF); if (!txt) return;
      try { var etat = P.store.lire(txt); localStorage.removeItem(CLE_EFF); E.d = etat; E.snap = null; fermer(E); P.i18n.langue = etat.profil.langue; P.store.sauver(E.d); P.ui.tout(E); P.ui.toast(t("restaureOk"), false); }
      catch (e) { document.getElementById("bvErr").textContent = e && e.message ? e.message : t("erreurImport"); }
    }
  }
  function init(E) {
    document.addEventListener("click", function (ev) { var b = ev.target.closest("[data-bv]"); if (!b) return; if (P.navigateur && P.navigateur.garde("bv-" + b.dataset.bv, b)) return; choix(E, b.dataset.bv); });   // 7F : navigateur intégré → confirmation avant la première saisie
    document.addEventListener("change", function (ev) {   // langue / thème / devise : effet immédiat sur l'écran
      if (!ev.target.closest("#bienvenue") || !E.accueil) return;
      lireChamps(E); P.i18n.langue = E.d.profil.langue; E.bvForce = true; P.ui.tout(E);
    });
  }
  return { rendre: rendre, fermer: fermer, init: init, nouveauProfil: nouveauProfil, effacerTout: effacerTout, effacerExemple: effacerExemple, motConfirmation: motConfirmation };
})();
