/* app.js — état de l'application et réactions aux clics. Les données ne changent que via P.store.commit(). */
(function () {
  var E = { d: P.store.charger(), snap: null, accueil: !!P.store.premier };   // snap = relevé affiché (null = le plus récent) ; accueil = écran de bienvenue
  P.app = { E: E };
  var profil = function () { return E.d.profil; };
  function maj() { P.store.sauver(E.d); P.ui.tout(E); if (P.pwa) P.pwa.apresSaisie(); }          // réglages d'affichage (thème, langue…) : pas d'annulation
  var menu = function () { return document.getElementById("menu"); };

  document.addEventListener("click", function (ev) {
    if (!ev.target.closest(".menu-zone,.saisir-zone")) document.querySelectorAll(".menu").forEach(function (x) { x.hidden = true; });
    var b = ev.target.closest("[data-act]"); if (!b) return;
    var a = b.dataset.act;
    if (P.navigateur && P.navigateur.garde(a, b)) return;   // 7F : navigateur d'une autre appli → confirmation avant la première saisie
    if (a === "menu") { document.getElementById("menuSaisir").hidden = true; menu().hidden = !menu().hidden; if (!menu().hidden && P.partage) P.partage.preparer(E); }   // 7F : le fichier à partager est construit ICI, pas au clic
    else if (a === "theme") { profil().theme = { dark: "light", light: "auto", auto: "dark" }[profil().theme] || "dark"; maj(); }   // sombre → clair → auto
    else if (a === "langue") { profil().langue = profil().langue === "fr" ? "en" : "fr"; maj(); }
    // Revenus : réglages d'affichage (enregistrés, sans annulation) puis saisie / détail (annulables via commit)
    else if (a === "rvMode") { profil().revenusVue.mode = b.dataset.v; maj(); }
    else if (a === "rvPer") { profil().revenusVue.periode = b.dataset.v; maj(); }
    else if (a === "rvAn") { var rv = profil().revenusVue; rv.annee = (rv.annee || P.format.anneeCourante()) + (+b.dataset.v); maj(); }
    else if (a === "rvAdd") P.revModales.ajouter(E, null, !!b.dataset.retour, b.dataset.an ? +b.dataset.an : null);
    else if (a === "rvDetail") P.revModales.detail(E);
    else if (a === "rvTaux") P.reglages.ouvrir(E, "devises");
    else if (a === "reglages") { menu().hidden = true; P.reglages.ouvrir(E, b.dataset.v); }
    else if (a === "rvTab") P.revModales.onglet(E, +b.dataset.v);
    else if (a === "rvMenu") { var mn = b.parentNode.querySelector(".menu"), ouvert = !mn.hidden; document.querySelectorAll(".menu").forEach(function (x) { x.hidden = true; }); mn.hidden = ouvert; }
    else if (a === "rvEdit") { var lg = E.d.revenus.find(function (r) { return r.id === b.dataset.id; }); if (lg) P.revModales.ajouter(E, lg, true); }
    else if (a === "rvDel") P.revModales.supprimer(E, b.dataset.id);
    else if (a === "plie" && b.closest(".sup")) {   // carte de support (téléphone) : déplie / replie son détail
      var cs = b.closest(".sup"), dt = cs.querySelector(".sup-det"), ouv = dt.hidden; dt.hidden = !ouv; P.ui.deplies[b.dataset.id] = ouv;
      b.setAttribute("aria-expanded", ouv); b.setAttribute("aria-label", P.t(ouv ? "detailMasquer" : "detailAfficher", { x: b.dataset.nom }));
    }
    else if (a === "plie") document.querySelectorAll('tr[data-parent="' + b.dataset.id + '"]').forEach(function (r) { r.hidden = !r.hidden; P.ui.deplies[b.dataset.id] = !r.hidden; });
    else if (a === "ajout") P.modales.ajoutSupport(E);
    else if (a === "saisirMenu") { var ms = document.getElementById("menuSaisir"), ouv = !ms.hidden; document.querySelectorAll(".menu").forEach(function (x) { x.hidden = true; }); ms.hidden = ouv; }
    else if (a === "saisir") { var mz = document.getElementById("menuSaisir"); if (mz) mz.hidden = true; if (b.dataset.v === "ajout") P.modales.ajoutSupport(E); else P.saisieUi.ouvrir(E, { mode: b.dataset.v }); }
    else if (a === "saisirFab") P.saisieUi.menuSaisir(E);
    else if (a === "saisieRapide") P.saisieUi.ouvrir(E, { compteId: b.dataset.id, mode: "rapide" });
    else if (a === "coursEdit") P.saisieUi.coursEnPlace(E, b);
    else if (a === "mouv") { menu().hidden = true; P.modales.mouvement(E); }
    else if (a === "cmpt") P.modales.menuCompte(E, b.dataset.id);
    else if (a === "maj") P.maj.ouvrir(E);
    else if (a === "lignes") P.lignes.gerer(E, b.dataset.id);
    else if (a === "obj") { menu().hidden = true; P.objectifs.ouvrir(E, b.dataset.id); }
    else if (a === "cible") P.cible.ouvrir(E);
    else if (a === "rappel") { menu().hidden = true; P.rappel.ouvrir(E); }
    else if (a === "effort") { profil().affichageEffort = b.dataset.v; maj(); }
    else if (a === "annuler") P.store.annuler();
    else if (a === "appareil") { menu().hidden = true; P.fusionUi.renommer(E); }
    else if (a === "import") { menu().hidden = true; document.getElementById("fichier").click(); }
    else if (a === "export") { menu().hidden = true; P.sauvegarde.exporter(E); }
    else if (a === "exportCsv") { menu().hidden = true; P.csv.ouvrir(E); }
    else if (a === "restaurer") { menu().hidden = true; P.sauvegarde.restaurer(E); }
    else if (a === "partager") { menu().hidden = true; P.partage.partager(E); }   // 7F : share() est appelé sans attente (activation utilisateur)
    else if (a === "copierLien") P.navigateur.copierLien();
    else if (a === "installer") { menu().hidden = true; P.pwa.installer(); }
    else if (a === "installerIos") { menu().hidden = true; P.pwa.comment(); }
    else if (a === "majRecharger") P.pwa.recharger();
    else if (a === "sauvFermer") P.sauvegarde.fermerRappel(E);
    else if (a === "nouveau") { menu().hidden = true; P.bienvenue.nouveauProfil(E); }
    else if (a === "effacerExemple") P.bienvenue.effacerExemple(E);
    else if (a === "reset") {
      menu().hidden = true;
      if (confirm(P.t("confirmReset"))) P.store.commit(function () { return { etat: P.store.depart() }; });
    }
  });

  document.addEventListener("change", function (ev) {
    var el = ev.target, a = el.dataset.act; if (!a) return;
    if (a === "releve") { E.snap = el.value; P.ui.tout(E); return; }
    if (a === "nom") profil().nom = el.value;
    else if (a === "centimes") profil().centimes = el.value;
    else if (a === "debut") profil().debutAffichage = el.value || profil().debutAffichage;
    else if (a === "matos") profil().perimetre = Object.assign({}, P.calc.perimetre(profil()), { autre: el.checked });   // 7D : « avec biens personnels »
    maj();
  });

  // Import sécurisé : lecture du fichier, contrôles, récapitulatif, puis remplacement (voir sauvegarde.js)
  document.getElementById("fichier").addEventListener("change", function (ev) {
    var f = ev.target.files[0]; if (!f) return;
    P.sauvegarde.importerFichier(E, f); ev.target.value = "";
  });

  // Les étiquettes du graphique des revenus dépendent de la largeur : on redessine seulement quand on passe le seuil « mobile »
  // (6B) On redessine quand on change de palier de mise en page : téléphone < 700 px, deux colonnes < 1100 px, maquette complète
  var palier = P.mobile.palier(), minuteur;
  window.addEventListener("resize", function () {
    clearTimeout(minuteur);
    minuteur = setTimeout(function () { var e = P.mobile.palier(); if (e !== palier) { palier = e; P.ui.tout(E); } }, 250);
  });

  // Thème « auto » : le changement de réglage du système est suivi en direct
  if (window.matchMedia) { var mq = window.matchMedia("(prefers-color-scheme: light)"), suivre = function () { if (profil().theme === "auto") P.ui.tout(E); }; if (mq.addEventListener) mq.addEventListener("change", suivre); else if (mq.addListener) mq.addListener(suivre); }

  P.bienvenue.init(E);
  P.ui.tout(E);
  P.pwa.init();   // service worker (https / localhost seulement), entrées du menu
  if (P.store.verrou) alert(P.store.verrou);   // données enregistrées par une version plus récente : rien n'est écrasé
})();
