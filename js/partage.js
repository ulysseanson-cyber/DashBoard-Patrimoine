/* partage.js — partage de la sauvegarde par la feuille de partage du téléphone (étape 7F).
   Règles :
   - le fichier JSON est CONSTRUIT à l'ouverture du menu ⋯ (preparer), pas au clic ;
   - au clic, navigator.share() est appelé tout de suite : aucun await, aucun calcul avant (sinon le navigateur refuse : « activation utilisateur ») ;
   - type du fichier : application/json si navigator.canShare l'accepte, sinon text/plain (le nom .json est conservé), sinon téléchargement direct ;
   - annulation de la feuille (AbortError) : rien n'est affiché ; toute autre erreur : téléchargement automatique + message explicite avec « détails techniques ».
   Tout est entouré de try/catch : une fonction manquante du navigateur ne doit jamais casser l'appli. */
P.partage = (function () {
  var t = P.t, esc = P.format.esc;
  var TYPES = ["application/json", "text/plain"];
  var DUREE_MAX = 5 * 60 * 1000;     // un fichier préparé plus ancien que 5 minutes est reconstruit
  var pret = null;                    // { fichier | null, type | null, texte, nom, iso, le }

  // Le navigateur sait-il partager des fichiers ? (jamais dans le navigateur intégré d'une autre appli)
  function peutPartager() {
    try {
      if (P.navigateur && P.navigateur.courant().integre) return false;
      return typeof navigator.share === "function" && typeof navigator.canShare === "function";
    } catch (e) { return false; }
  }
  function accepte(f) { try { return !!navigator.canShare({ files: [f] }); } catch (e) { return false; } }

  // Construit le texte et le File (premier type accepté par canShare). fichier = null si aucun type n'est accepté.
  function construire(E) {
    var maintenant = new Date(), iso = maintenant.toISOString(), texte = P.sauvegarde.texteExport(E.d, iso), nom = P.sauvegarde.nomFichier(maintenant), fichier = null, type = null;
    for (var i = 0; i < TYPES.length && !fichier; i++) {
      try { var f = new File([texte], nom, { type: TYPES[i] }); if (accepte(f)) { fichier = f; type = TYPES[i]; } } catch (e) {}
    }
    return { fichier: fichier, type: type, texte: texte, nom: nom, iso: iso, le: Date.now() };
  }
  // À appeler à l'ouverture du menu ⋯
  function preparer(E) {
    pret = null;
    if (!peutPartager()) return null;
    try { pret = construire(E); } catch (e) { pret = null; }
    return pret;
  }
  function etatPret() { return pret; }

  // Téléchargement de repli ; erreur = erreur d'origine (ou null) ; message affiché avec détail dépliable
  function repli(E, p, erreur, raison) {
    try { P.sauvegarde.telecharger(p.texte, p.nom, "application/json"); P.sauvegarde.marquer(E, p.iso); } catch (e) {}
    try { var tz = document.getElementById("toast"); if (tz) tz.hidden = true; } catch (e) {}   // le message ci-dessous dit déjà tout ; le bandeau « Sauvegarde exportée » le recouvrirait
    var detail = erreur ? (erreur.name || "Error") + (erreur.message ? " : " + erreur.message : "") : raison || "";
    P.modales.ouvrir({ titre: t("partagerSauv"), texte: esc(t("partageIndispo")),
      corps: '<details class="details-tech"><summary>' + esc(t("detailsTech")) + '</summary><pre class="discret" style="white-space:pre-wrap;word-break:break-word">' + esc(detail) + "</pre></details>" });
  }

  // Gestionnaire du clic « Partager la sauvegarde » : SYNCHRONE jusqu'à l'appel à share().
  function partager(E) {
    var p = pret && Date.now() - pret.le < DUREE_MAX ? pret : null;
    if (!p) { try { p = construire(E); } catch (e) { p = null; } }   // secours seulement : le fichier est normalement déjà prêt
    pret = null;
    if (!p) return;
    if (!p.fichier || typeof navigator.share !== "function") return repli(E, p, null, "canShare(files) : false");
    var promesse;
    try { promesse = navigator.share({ files: [p.fichier], title: t("partagerTitre") }); }
    catch (e) { return repli(E, p, e); }                       // erreur levée tout de suite (TypeError, NotAllowedError…)
    if (!promesse || typeof promesse.then !== "function") { P.sauvegarde.marquer(E, p.iso); return; }
    promesse.then(function () { P.sauvegarde.marquer(E, p.iso); }, function (e) {
      if (e && e.name === "AbortError") return;                // la personne a refermé la feuille de partage : aucun message
      repli(E, p, e);
    });
  }

  return { peutPartager: peutPartager, preparer: preparer, partager: partager, etatPret: etatPret, construire: construire, TYPES: TYPES };
})();
