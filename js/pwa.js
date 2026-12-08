/* pwa.js — application installable : service worker (hors-ligne), bandeau « Nouvelle version », installation,
   stockage persistant, partage de la sauvegarde, infos « Stockage » et « À propos » des Réglages.
   En mode « fichier ouvert depuis le disque » (file://), rien de tout cela ne s'active : l'appli reste identique.
   Tout est entouré de try/catch : une fonction manquante du navigateur ne doit jamais casser l'appli. */
P.pwa = (function () {
  var t = P.t, F = P.format, esc = F.esc;
  var HOTES_LOCAUX = ["localhost", "127.0.0.1", "[::1]"];
  var etat = { reg: null, invite: null, enAttente: null, rechargeDemandee: false, persistDemande: false };

  function version() { return typeof APP_VERSION === "string" ? APP_VERSION : "?"; }
  function modeFichier() { return location.protocol === "file:"; }
  function installee() { try { return !!((window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true); } catch (e) { return false; } }
  function mode() { return installee() ? "installee" : modeFichier() ? "fichier" : "web"; }
  // Le service worker n'est enregistré qu'en https ou sur l'ordinateur lui-même (localhost)
  function swPossible() { try { return "serviceWorker" in navigator && (location.protocol === "https:" || HOTES_LOCAUX.indexOf(location.hostname) >= 0); } catch (e) { return false; } }
  function iosSafari() {
    try {
      var ua = navigator.userAgent || "", ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\//.test(ua);
    } catch (e) { return false; }
  }

  // ---------- Service worker et mise à jour ----------
  function enAttente(sw) { etat.enAttente = sw; rendreMaj(); }
  function enregistrer() {
    if (!swPossible()) return;
    try {
      navigator.serviceWorker.register("sw.js", { scope: "./", updateViaCache: "none" }).then(function (reg) {
        etat.reg = reg;
        if (reg.waiting && navigator.serviceWorker.controller) enAttente(reg.waiting);
        reg.addEventListener("updatefound", function () {
          var w = reg.installing; if (!w) return;
          w.addEventListener("statechange", function () { if (w.state === "installed" && navigator.serviceWorker.controller) enAttente(w); });
        });
      }).catch(function () {});
      navigator.serviceWorker.addEventListener("controllerchange", function () { if (etat.rechargeDemandee) location.reload(); });
      document.addEventListener("visibilitychange", function () { if (!document.hidden && etat.reg) { try { etat.reg.update().catch(function () {}); } catch (e) {} } });
    } catch (e) {}
  }
  // Jamais de rechargement automatique : seulement au clic sur « Recharger »
  function recharger() {
    var w = etat.enAttente || (etat.reg && etat.reg.waiting);
    if (!w) { location.reload(); return; }
    etat.rechargeDemandee = true;
    try { w.postMessage({ type: "SKIP_WAITING" }); } catch (e) { location.reload(); return; }
    setTimeout(function () { location.reload(); }, 4000);   // filet de sécurité si l'activation tarde
  }
  function rendreMaj() {
    var b = document.getElementById("banMaj"); if (!b) return;
    b.hidden = !etat.enAttente;
    b.innerHTML = etat.enAttente ? "<span>" + esc(t("majDispo")) + '</span> <button class="btn mini" data-act="majRecharger">' + esc(t("majRecharger")) + "</button>" : "";
  }

  // ---------- Stockage persistant (demandé après la première saisie) ----------
  function apresSaisie() {
    if (etat.persistDemande || modeFichier()) return; etat.persistDemande = true;
    try {
      if (navigator.storage && navigator.storage.persist) {
        var p = navigator.storage.persisted ? navigator.storage.persisted() : Promise.resolve(false);
        p.then(function (deja) { if (!deja) return navigator.storage.persist(); }).catch(function () {});
      }
    } catch (e) {}
  }
  // Renvoie une promesse : { version, mode, persistant (true | false | null = non pris en charge), usage, quota, horsLigne }
  function infos() {
    var r = { version: version(), mode: mode(), persistant: null, usage: null, quota: null, horsLigne: false }, att = [];
    try { if (navigator.storage && navigator.storage.persisted) att.push(navigator.storage.persisted().then(function (v) { r.persistant = !!v; })); } catch (e) {}
    try { if (navigator.storage && navigator.storage.estimate) att.push(navigator.storage.estimate().then(function (x) { r.usage = x.usage; r.quota = x.quota; })); } catch (e) {}
    try { if (swPossible()) att.push(navigator.serviceWorker.getRegistration().then(function (g) { r.horsLigne = !!(g && g.active); })); } catch (e) {}
    return Promise.all(att.map(function (x) { return x.catch(function () {}); })).then(function () { return r; });
  }
  function taille(n) {
    if (n == null) return "—";
    var u = ["uO", "uKo", "uMo", "uGo"], i = 0; while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
    return n.toLocaleString(F.loc(), { maximumFractionDigits: i ? 1 : 0 }) + " " + t(u[i]);
  }
  // Sections « Stockage » et « À propos » de la fenêtre Réglages (remplies ensuite par remplirReglages)
  function ligneInfo(lib, id) { return "<dt>" + esc(lib) + '</dt><dd id="' + id + '">…</dd>'; }
  function sectionsStockage() {
    return '<dl class="rg-infos">' + ligneInfo(t("stPersistant"), "rgStPers") + ligneInfo(t("stUsage"), "rgStUsage") + '</dl><p class="discret" id="rgStTexte"></p>';
  }
  function sectionsApropos() {
    return '<dl class="rg-infos">' + ligneInfo(t("apVersion"), "rgApVersion") + ligneInfo(t("apMode"), "rgApMode") + ligneInfo(t("stPersistant"), "rgApStock") + ligneInfo(t("apHorsLigne"), "rgApHors") + "</dl>";
  }
  function remplirReglages(el) {
    infos().then(function (i) {
      var g = function (id) { return el.querySelector("#" + id); }, set = function (id, v) { var x = g(id); if (x) x.textContent = v; };
      var pers = i.persistant === null ? t("stNonPris") : i.persistant ? t("stOui") : t("stNon");
      set("rgStPers", pers); set("rgStUsage", taille(i.usage) + (i.quota ? " / " + taille(i.quota) : ""));
      set("rgStTexte", i.persistant === null ? t("stTexteNonPris") : i.persistant ? t("stTexteOui") : t("stTexteNon"));
      set("rgApVersion", i.version); set("rgApMode", t("apMode_" + i.mode)); set("rgApStock", pers);
      set("rgApHors", i.horsLigne ? t("apPrete") : t(i.mode === "fichier" ? "apNonFichier" : "apNonPrete"));
    });
  }

  // ---------- Installation ----------
  window.addEventListener("beforeinstallprompt", function (ev) { ev.preventDefault(); etat.invite = ev; rendre(); });
  window.addEventListener("appinstalled", function () { etat.invite = null; rendre(); });
  function installer() {
    var ev = etat.invite; if (!ev) return;
    etat.invite = null; rendre();
    try { ev.prompt(); } catch (e) {}
  }
  function comment() {
    P.modales.ouvrir({ titre: t("iosTitre"), corps: '<ol class="ios-etapes"><li>' + esc(t("iosE1")) + "</li><li>" + esc(t("iosE2")) + "</li><li>" + esc(t("iosE3")) + "</li></ol>" +
      '<p class="bandeau" style="display:block">' + esc(t("iosMemoire")) + "</p>" });
  }

  // ---------- Partage de la sauvegarde (feuille de partage du téléphone) ----------
  function peutPartager() {
    try { if (!navigator.share || !navigator.canShare) return false; return !!navigator.canShare({ files: [new File(["{}"], "patrimoine.json", { type: "application/json" })] }); } catch (e) { return false; }
  }
  function partager(E) {
    var maintenant = new Date(), iso = maintenant.toISOString();
    try {
      var f = new File([P.sauvegarde.texteExport(E.d, iso)], P.sauvegarde.nomFichier(maintenant), { type: "application/json" });
      navigator.share({ files: [f], title: t("partagerTitre") }).then(function () { P.sauvegarde.marquer(E, iso); })
        .catch(function (e) { if (!e || e.name !== "AbortError") P.ui.toast(t("partageEchec"), false); });
    } catch (e) { P.ui.toast(t("partageEchec"), false); }
  }

  // ---------- Affichage : couleur de la barre du navigateur, entrées du menu, bandeau de mise à jour ----------
  function couleurTheme() {
    try {
      var c = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim(); if (!c) return;
      document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.setAttribute("content", c); });
    } catch (e) {}
  }
  function rendre() {
    couleurTheme();
    var inst = installee(), a = document.getElementById("btnInstaller"), b = document.getElementById("btnInstallerIos"), c = document.getElementById("btnPartager");
    if (a) a.hidden = inst || !etat.invite;                                   // seulement si le navigateur propose l'installation
    if (b) b.hidden = inst || !iosSafari() || !swPossible();                  // iPhone / iPad : explication « Sur l'écran d'accueil »
    if (c) c.hidden = !peutPartager();
    rendreMaj();
  }
  function init() { enregistrer(); rendre(); }

  return { init: init, rendre: rendre, version: version, mode: mode, installee: installee, swPossible: swPossible, iosSafari: iosSafari, infos: infos, apresSaisie: apresSaisie,
    installer: installer, comment: comment, partager: partager, peutPartager: peutPartager, recharger: recharger,
    sectionsStockage: sectionsStockage, sectionsApropos: sectionsApropos, remplirReglages: remplirReglages, taille: taille };
})();
