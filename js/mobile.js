/* mobile.js — comportements propres au téléphone (étape 6B) : paliers de largeur, clavier à l'écran, champ actif visible,
   bouton flottant masqué pendant une saisie. Aucun effet sur les données. Tout est protégé : un navigateur sans matchMedia
   ou sans visualViewport garde simplement la mise en page de base. */
P.mobile = (function () {
  var racine = document.documentElement;
  function mq(q) { try { return window.matchMedia(q); } catch (e) { return { matches: false }; } }
  var etroit = mq("(max-width:699px)"), cartes = mq("(max-width:899px)"), grossier = mq("(pointer:coarse)"), reduit = mq("(prefers-reduced-motion: reduce)");
  var CHAMPS = /^(INPUT|SELECT|TEXTAREA)$/, SANS_CLAVIER = /^(checkbox|radio|button|submit|file|range|color)$/;

  function champTexte(el) { return !!el && CHAMPS.test(el.tagName) && !SANS_CLAVIER.test(el.type || ""); }
  function clavier(on) { racine.classList.toggle("clavier", !!on); }

  // Palier de mise en page : 0 = téléphone (< 700 px), 1 et 2 = deux colonnes (700–1099 px, le tableau des supports devient cartes sous 900 px), 3 = maquette complète (≥ 1100 px)
  function palier() { var w = window.innerWidth; return w < 700 ? 0 : w < 900 ? 1 : w < 1100 ? 2 : 3; }

  // Le champ actif reste visible quand le clavier s'ouvre (on attend que la fenêtre ait fini de se redimensionner)
  function garderVisible(el) {
    setTimeout(function () {
      try { if (document.activeElement === el) el.scrollIntoView({ block: "center", behavior: reduit.matches ? "auto" : "smooth" }); } catch (e) {}
    }, 300);
  }
  document.addEventListener("focusin", function (ev) {
    if (!champTexte(ev.target)) return;
    clavier(true);
    if (ev.target.closest(".modale-fond")) garderVisible(ev.target);
  });
  document.addEventListener("focusout", function () {
    setTimeout(function () { if (!champTexte(document.activeElement)) clavier(false); }, 120);
  });

  // Fenêtre visible réelle (iPhone : le clavier ne redimensionne pas la page, il la recouvre).
  // --vvh / --vvt servent aux feuilles du bas pour rester au-dessus du clavier.
  function suivreVue() {
    var vv = window.visualViewport; if (!vv) return;
    function maj() {
      var h = Math.round(vv.height), t = Math.round(vv.offsetTop), cache = window.innerHeight - h > 150;
      if (cache || racine.style.getPropertyValue("--vvh")) {
        racine.style.setProperty("--vvh", cache ? h + "px" : ""); racine.style.setProperty("--vvt", cache ? t + "px" : "");
        if (!cache) { racine.style.removeProperty("--vvh"); racine.style.removeProperty("--vvt"); }
      }
      if (cache) clavier(true); else if (!champTexte(document.activeElement)) clavier(false);
    }
    vv.addEventListener("resize", maj); vv.addEventListener("scroll", maj);
  }
  suivreVue();

  return {
    etroit: function () { return etroit.matches; },
    // Liste des supports en cartes : sous 900 px (le tableau à 6 colonnes ne tient pas sans défilement horizontal)
    cartes: function () { return cartes.matches; },
    // Écran tactile ou étroit : infobulles de graphique « nearest » (pas besoin de viser exactement un point)
    tactile: function () { return etroit.matches || grossier.matches; },
    mouvementReduit: function () { return reduit.matches; },
    palier: palier
  };
})();
