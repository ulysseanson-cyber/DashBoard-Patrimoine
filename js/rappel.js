/* rappel.js — délai du rappel de mise à jour (visuel : puce d'en-tête et colonne MAJ, aucune notification). */
P.rappel = {
  ouvrir: function (E) {
    var t = P.t, F = P.format;
    P.modales.ouvrir({ titre: t("rappelTitre"), ok: t("enregistrerBtn"), texte: F.esc(t("rappelTexte")),
      champs: [{ id: "jours", label: t("delaiRappel"), type: "select", options: P.rappel.options(), valeur: String(E.d.profil.rappelJours) }],
      onOk: function (v) { P.store.commit(function (d) { d.profil.rappelJours = +v.jours; return +v.jours ? t("msgRappel", { n: v.jours }) : t("msgRappelOff"); }); } });
  },
  // Délais proposés (réutilisé par la modale Réglages)
  options: function () { var t = P.t; return [["15", t("nJours", { n: 15 })], ["30", t("nJours", { n: 30 })], ["45", t("nJours", { n: 45 })], ["60", t("nJours", { n: 60 })], ["0", t("desactive")]]; }
};
