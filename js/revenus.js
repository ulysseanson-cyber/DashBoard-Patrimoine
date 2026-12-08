/* revenus.js — carte « Revenus » : barre d'outils, histogramme, légende, notes. N'écrit dans les données que le réglage d'affichage (profil.revenusVue). */
P.revenus = {
  // Redessine toute la carte à partir de E.d (appelé par P.ui.tout)
  rendre: function (E) {
    var d = E.d, p = d.profil, v = p.revenusVue, F = P.format, t = P.t, K = P.calc, $ = function (id) { return document.getElementById(id); }, ac = F.anneeCourante();
    var ref = K.deviseRef(p), utilisees = K.devisesUtilisees({ comptes: [], revenus: d.revenus, snapshots: [] });   // devises réellement présentes dans les revenus
    if (v.mode !== "converti" && utilisees.indexOf(v.mode) < 0) v = Object.assign({}, v, { mode: "converti" });   // devise sans revenu : retour au mode converti
    var annees = K.plageAnnees(d.revenus, ac), an = Math.min(Math.max(v.annee, annees[0]), annees[annees.length - 1]), mois = v.periode === "mois";
    function groupe(cle, valeurs, actuel, aria) {   // série de boutons (une seule valeur active)
      return '<div class="bascule" role="group" aria-label="' + F.esc(aria) + '">' + valeurs.map(function (x) { return '<button class="btn' + (x[0] === actuel ? " actif" : "") + '" data-act="' + cle + '" data-v="' + x[0] + '" aria-pressed="' + (x[0] === actuel) + '">' + F.esc(x[1]) + "</button>"; }).join("") + "</div>";
    }
    $("revOutils").innerHTML = groupe("rvMode", [["converti", t("rvModeConv", { d: ref })]].concat(utilisees.map(function (c) { return [c, c]; })), v.mode, t("rvModeAria")) +
      groupe("rvPer", [["annee", t("rvAnnee")], ["mois", t("rvMois")]], v.periode, t("rvPeriodeAria")) +
      '<div class="bascule"><button class="btn mini" data-act="rvAdd" aria-label="' + F.esc(t("rvAjouter")) + '" title="' + F.esc(t("rvAjouter")) + '">+</button><button class="btn mini" data-act="rvDetail">' + F.esc(t("rvDetail")) + "</button></div>";
    $("revVide").hidden = d.revenus.length > 0;
    $("revVide").innerHTML = '<span>' + F.esc(t("rvVide")) + '</span> <button class="btn mini" data-act="rvAdd">' + F.esc(t("rvVideBtn")) + "</button>";
    $("revNav").hidden = !mois;
    $("revNav").innerHTML = '<button class="btn mini" data-act="rvAn" data-v="-1" aria-label="' + F.esc(t("rvPrec")) + '"' + (an <= annees[0] ? " disabled" : "") + '>‹</button><b>' + an + '</b><button class="btn mini" data-act="rvAn" data-v="1" aria-label="' + F.esc(t("rvSuiv")) + '"' + (an >= annees[annees.length - 1] ? " disabled" : "") + ">›</button>";
    var m = P.charts.revenus(d, v, an);
    // Légende compacte, repliée à 390 px (le <details> garde l'état choisi par l'utilisateur)
    var leg = $("revLeg"), etroit = $("gRevenus").parentNode.clientWidth < 400;
    $("revLegListe").innerHTML = m.sources.map(function (s) { return '<span class="leg"><i class="dot" style="background:' + s.couleur + '"></i>' + F.esc(s.nom) + "</span>"; }).join("");
    $("revLegTitre").textContent = t("rvSources") + " (" + m.sources.length + ")";
    leg.hidden = !m.sources.length;
    if (leg.dataset.etroit !== String(etroit)) { leg.open = !etroit; leg.dataset.etroit = String(etroit); }
    $("revNoteMois").textContent = mois && m.nonVentile > 0 ? t("rvSansMois", { x: F.gros(m.nonVentile, m.devise) }) : "";
    // Taux fixes des devises étrangères présentes dans les revenus : « 1 AUD = 0,6032 € »
    var taux = utilisees.filter(function (c) { return c !== ref; }).map(function (c) { var x = p.taux && p.taux[c]; return "1 " + c + " = " + (K.versRef(1, c, p) === null ? "?" : Number(x).toLocaleString(F.loc(), { maximumFractionDigits: 4 }) + " " + F.symboleDevise(ref)); });
    $("revTaux").innerHTML = (taux.length ? F.esc(t(v.mode === "converti" ? "rvTauxConv" : "rvTauxSimple", { l: taux.join(" · ") })) : F.esc(t("rvAucunTaux"))) + ' (<button class="lien" data-act="rvTaux">' + F.esc(t("rvModifier")) + "</button>)";
    $("revNote").textContent = t("rvNote");
    if (P.revModales) P.revModales.remplir(E);   // le panneau Détail, s'il est ouvert, suit les modifications
    return m;
  }
};
