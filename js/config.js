/* config.js — catalogue des types de supports et réglages fixes */
window.P = window.P || {};
P.config = {
  cle: "patrimoine.v2",            // nom de la clé dans le localStorage
  // Chaque famille a une couleur de départ et de fin (variables CSS de tokens.css)
  rampes: { epargne: ["--ep-a", "--ep-b"], investissement: ["--in-a", "--in-b"], autre: ["--au-a", "--au-b"] },
  schemaVersion: 5,   // version du format des données (voir MIGRATIONS dans store.js)
  /* Familles (7D). Les identifiants ne changent jamais ; seul le libellé affiché de « autre » devient « Biens personnels » (clé i18n fam_<id>).
     « immobilier » est RÉSERVÉ : identifiant connu, famille désactivée (actif:false) — jamais proposée dans un menu, jamais affichée, rien n'est construit pour elle. */
  familles: { epargne: { actif: true }, investissement: { actif: true }, autre: { actif: true }, immobilier: { actif: false } },
  famillesActives: function () { return Object.keys(P.config.familles).filter(function (f) { return P.config.familles[f].actif; }); },
  periSeuilTauxJours: 60,   // au-delà, le taux d'une devise utilisée est signalé « ancien » (bandeau)
  // Devises proposées : code ISO, symbole, nombre de décimales usuel
  DEVISES: [
    { code: "EUR", symbole: "€", decimales: 2 }, { code: "USD", symbole: "$", decimales: 2 }, { code: "GBP", symbole: "£", decimales: 2 },
    { code: "CHF", symbole: "CHF", decimales: 2 }, { code: "AUD", symbole: "A$", decimales: 2 }, { code: "CAD", symbole: "C$", decimales: 2 },
    { code: "NZD", symbole: "NZ$", decimales: 2 }, { code: "JPY", symbole: "¥", decimales: 0 }, { code: "SEK", symbole: "kr", decimales: 2 },
    { code: "NOK", symbole: "kr", decimales: 2 }, { code: "DKK", symbole: "kr", decimales: 2 }, { code: "PLN", symbole: "zł", decimales: 2 }
  ],
  devise: function (code) { return P.config.DEVISES.find(function (d) { return d.code === code; }) || null; },
  decimales: function (code) { var d = P.config.devise(code); return d ? d.decimales : 2; },
  nuances: 6,   // nombre de nuances par famille : chaque support reçoit la première nuance libre de sa famille
  // Catalogue des types, par famille (formulaire « Ajouter un support »)
  catalogue: {
    epargne: ["Livret A", "LDDS", "LEP", "Livret Jeune", "PEL", "CEL", "Compte à terme", "Autre"],
    investissement: ["PEA", "PEA-PME", "CTO", "PEE", "PER", "Assurance-vie", "Crypto", "Superannuation (Australie)", "Retraite / PER", "Autre"],
    autre: ["Véhicule", "Vélo", "Informatique", "Équipement", "Bijou / montre", "Autre"]   // « Matériel » et « Immobilier » (anciens types) restent affichables sur les supports existants
  }
};
