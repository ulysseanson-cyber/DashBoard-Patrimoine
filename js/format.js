/* format.js — nombres, montants, dates, couleurs. Aucune donnée ici, que de la mise en forme. */
P.format = {
  loc: function () { return P.i18n.langue === "en" ? "en-GB" : "fr-FR"; },
  // Échappement HTML : à utiliser pour tout texte saisi par l'utilisateur
  esc: function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]; }); },
  // Devise de référence de l'état affiché (mise à jour par ui.js) : les montants sans devise précisée sont dans cette devise
  devRef: "EUR",
  // Symbole court d'une devise (« € », « $ »…) pour les libellés de taux
  symboleDevise: function (code) { var d = P.config.devise(code); return d ? d.symbole : code; },
  // Symbole pour la devise de référence, code ISO (« AUD ») pour les autres : jamais d'ambiguïté
  affichageDevise: function (devise) { return devise === P.format.devRef ? "symbol" : "code"; },
  // Gros chiffres et graphiques : jamais de centimes
  gros: function (v, devise) {
    devise = devise || P.format.devRef;
    return new Intl.NumberFormat(P.format.loc(), { style: "currency", currency: devise, currencyDisplay: P.format.affichageDevise(devise), maximumFractionDigits: 0 }).format(v || 0);
  },
  // Tableau détaillé : centimes selon le réglage masques | petits | visibles (nombre de décimales propre à la devise)
  detail: function (v, devise, mode) {
    devise = devise || P.format.devRef; var dec = P.config.decimales(devise);
    var o = { style: "currency", currency: devise, currencyDisplay: P.format.affichageDevise(devise), minimumFractionDigits: mode === "masques" ? 0 : dec, maximumFractionDigits: mode === "masques" ? 0 : dec };
    var f = new Intl.NumberFormat(P.format.loc(), o);
    if (mode !== "petits") return f.format(v || 0);
    return f.formatToParts(v || 0).map(function (p) {
      return (p.type === "decimal" || p.type === "fraction") ? '<span class="cts">' + p.value + "</span>" : p.value;
    }).join("");
  },
  pct: function (v) { return (v > 0 ? "+" : "") + Number(v).toLocaleString(P.format.loc(), { maximumFractionDigits: 2 }) + " %"; },
  date: function (iso) { return new Date(iso).toLocaleDateString(P.format.loc()); },
  // Gain ou perte : flèche + couleur (jamais la couleur seule)
  delta: function (txt, v) { return v === 0 || v == null ? '<span class="discret">—</span>' : '<span class="' + (v > 0 ? "gain" : "perte") + '">' + (v > 0 ? "▲ " : "▼ ") + txt + "</span>"; },
  alpha: function (h, a) { return "rgba(" + [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }).join(",") + "," + a + ")"; },
  part: function (v) { return Number(v).toLocaleString(P.format.loc(), { maximumFractionDigits: 2 }) + " %"; },
  // « 1 234,56 », « 1234.56 » acceptés ; vide, texte et négatif refusés (renvoie null)
  nombre: function (t) { var s = String(t).replace(/[\s\u202f\u00a0]/g, "").replace(",", "."); return /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : null; },
  aujourdhui: function () { var d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); },
  anneeCourante: function () { return +P.format.aujourdhui().slice(0, 4); },
  moisCourant: function () { return +P.format.aujourdhui().slice(5, 7); },
  // « mars 2026 » (mois de 1 à 12)
  moisAnnee: function (m, a) { return new Date(Date.UTC(a, m - 1, 1)).toLocaleDateString(P.format.loc(), { month: "long", year: "numeric", timeZone: "UTC" }); },
  nomMois: function (m, court) { return new Date(Date.UTC(2000, m - 1, 1)).toLocaleDateString(P.format.loc(), { month: court ? "short" : "long", timeZone: "UTC" }); },
  dateCourte: function (iso) { return new Date(iso).toLocaleDateString(P.format.loc(), { day: "2-digit", month: "2-digit", year: "2-digit" }); },
  // Mélange deux couleurs #RRGGBB (t = 0 → a, t = 1 → b)
  mix: function (a, b, t) {
    var h = function (c) { return [1, 3, 5].map(function (i) { return parseInt(c.slice(i, i + 2), 16); }); }, x = h(a), y = h(b);
    return "#" + x.map(function (v, i) { return ("0" + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join("");
  }
};
