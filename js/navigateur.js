/* navigateur.js — détection du navigateur intégré d'une autre appli (étape 7F).
   Dans le navigateur d'Instagram, Facebook, TikTok… l'installation de l'appli et la mémoire de tes données peuvent ne pas fonctionner
   (la mémoire est séparée de celle de Safari / Chrome). On prévient donc, on masque Installer et Partager, et on demande une confirmation
   avant la première saisie. Aucune requête réseau. */
P.navigateur = (function () {
  var t = P.t, F = P.format, esc = F.esc;
  // Ordre important : Instagram et Messenger contiennent aussi des marques Facebook (FBAN, FBAV) ; Messenger est testé avant Facebook.
  // WeChat s'appelle « MicroMessenger » : on ne cherche donc « Messenger » que comme mot entier.
  var MOTIFS = [
    ["Instagram", /Instagram/i],
    ["Messenger", /FBAN\/Messenger|FB_IAB\/MESSENGER|\bMessenger\b/i],
    ["Facebook", /FBAN|FBAV|FB_IAB|FBIOS|FB4A/],
    ["TikTok", /musical_ly|TikTok|BytedanceWebview/i],
    ["Snapchat", /Snapchat/i],
    ["LinkedIn", /LinkedIn/i],
    ["Line", /(^|[\s;(\/])Line\/\d/],
    ["WeChat", /MicroMessenger|WeChat/i]
  ];
  // userAgent → { integre: booléen, nom: « Instagram »… ou null }. Fonction pure.
  function detecterNavigateurIntegre(userAgent) {
    var ua = String(userAgent || "");
    for (var i = 0; i < MOTIFS.length; i++) if (MOTIFS[i][1].test(ua)) return { integre: true, nom: MOTIFS[i][0] };
    return { integre: false, nom: null };
  }
  var memo = null;
  function courant() { if (!memo) { try { memo = detecterNavigateurIntegre(navigator.userAgent); } catch (e) { memo = { integre: false, nom: null }; } } return memo; }

  /* ---- Copier le lien ---- */
  function copierLien() {
    var url = ""; try { url = location.href; } catch (e) {}
    function manuel() { P.ui.toast(t("lienACopier", { x: url }), false); }
    function repli() {
      try {
        var z = document.createElement("textarea"); z.value = url; z.setAttribute("readonly", ""); z.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
        document.body.appendChild(z); z.select(); z.setSelectionRange(0, url.length); var ok = document.execCommand && document.execCommand("copy"); z.remove();
        if (ok) P.ui.toast(t("lienCopie"), false); else manuel();
      } catch (e) { manuel(); }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { P.ui.toast(t("lienCopie"), false); }, repli);
      else repli();
    } catch (e) { repli(); }
  }

  /* ---- Bandeau non fermable (aussi dans l'écran de bienvenue, qui recouvre la page) ---- */
  function contenuBandeau() {
    return "<span>" + esc(t("navBandeau")) + "</span> <button class=\"btn mini\" data-act=\"copierLien\">" + esc(t("copierLien")) + "</button>" +
      '<div class="discret" style="margin-top:6px">' + esc(t("navRappel")) + "</div>";
  }
  function bandeauHtml() { return courant().integre ? '<div class="bandeau bv-nav" style="display:block;margin-bottom:14px">' + contenuBandeau() + "</div>" : ""; }
  function rendre() {
    var b = document.getElementById("banNavIntegre"); if (!b) return;
    var n = courant();
    b.hidden = !n.integre;
    b.innerHTML = n.integre ? contenuBandeau() : "";
  }

  /* ---- Confirmation avant la première saisie de données dans ce contexte ---- */
  var ACTIONS_SAISIE = ["ajout", "saisir", "saisirFab", "saisieRapide", "coursEdit", "mouv", "rvAdd", "rvEdit", "lignes", "import", "bv-premier", "bv-exemple", "bv-importer"];
  function cleConfirm() { return (P.config.cle || "patrimoine") + ".navIntegreOk"; }
  var confirme = false;
  function dejaConfirme() { if (confirme) return true; try { return localStorage.getItem(cleConfirm()) === "1"; } catch (e) { return false; } }
  function marquerConfirme() { confirme = true; try { localStorage.setItem(cleConfirm(), "1"); } catch (e) {} }
  // true = l'action est suspendue le temps de la confirmation ; « Continuer ici » rejoue le clic. false = on laisse passer.
  function garde(action, bouton) {
    if (!courant().integre || ACTIONS_SAISIE.indexOf(action) < 0 || dejaConfirme()) return false;
    P.modales.ouvrir({ titre: t("navConfTitre"), texte: esc(t("navConfTexte")), boutons: [["copier", t("copierLien")], ["continuer", t("navContinuer")]],
      onChoix: function (v) {
        if (v === "copier") return copierLien();
        marquerConfirme(); P.modales.fermer();
        try { if (bouton && bouton.isConnected) bouton.click(); } catch (e) {}
      } });
    return true;
  }

  return { detecterNavigateurIntegre: detecterNavigateurIntegre, courant: courant, rendre: rendre, bandeauHtml: bandeauHtml, copierLien: copierLien, garde: garde, ACTIONS_SAISIE: ACTIONS_SAISIE, MOTIFS: MOTIFS };
})();
