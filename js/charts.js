/* charts.js — les 3 graphiques Chart.js, dans le style de l'ancien dashboard (grille discrète, courbe pleine
   + courbes pointillées, anneau fin, barres arrondies). Les couleurs sont relues dans les variables CSS à chaque
   dessin : un changement de thème suffit (ui.js redessine tout). */
P.charts = {
  inst: {},
  css: function (v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); },
  // Nuance d'un compte = son rang dans sa famille, entre les deux couleurs de la rampe
  couleur: function (d, c) {
    var r = P.config.rampes[c.famille] || P.config.rampes.autre, n = P.config.nuances, t = ((c.nuance || 0) % n) / (n - 1);
    return P.format.mix(P.charts.css(r[0]), P.charts.css(r[1]), t);
  },
  dessiner: function (id, cfg) {
    var C = P.charts;
    Chart.defaults.color = C.css("--txt2"); Chart.defaults.font.family = "Inter, system-ui, sans-serif";
    if (C.inst[id]) C.inst[id].destroy();
    cfg.options = Object.assign({ responsive: true, maintainAspectRatio: false }, cfg.options);
    if (P.mobile && P.mobile.mouvementReduit()) cfg.options.animation = false;   // « réduire les animations » du système : aucune animation
    var tp = cfg.options.plugins = cfg.options.plugins || {}; tp.tooltip = Object.assign({ padding: 10, titleFont: { size: 13 }, bodyFont: { size: 12 }, footerFont: { size: 12 }, boxPadding: 4 }, tp.tooltip);
    C.inst[id] = new Chart(document.getElementById(id), cfg);
  },
  // Axes communs : pas de bordure, grille très discrète, textes 11 px
  axes: function (extra) {
    var C = P.charts, tk = { color: C.css("--txt2"), font: { size: 11 } }, g = { color: P.format.alpha(C.css("--txt2"), 0.12) };
    function fus(base, ex) { var o = Object.assign({}, base, ex); o.ticks = Object.assign({}, base.ticks, ex && ex.ticks); return o; }
    return { x: fus({ grid: g, border: { display: false }, ticks: tk }, extra && extra.x),
             y: fus({ grid: g, border: { display: false }, beginAtZero: true, ticks: Object.assign({}, tk, { callback: function (v) { return P.format.gros(v); } }) }, extra && extra.y) };
  },
  legende: function () { return { labels: { color: P.charts.css("--txt2"), font: { size: 11 }, usePointStyle: true, boxWidth: 7, boxHeight: 7 } }; },
  // Couleur stable d'une source : son rang (total converti décroissant) donne une nuance de la famille « flux » (tokens.css)
  fluxCouleur: function (rang) { return P.charts.css("--flux-" + (rang % 6 + 1)); },
  // Petit plugin maison : écrit le total (sans centimes) au-dessus de chaque barre, et la variation ▲/▼ en gris au-dessus du total
  pluginTotaux: {
    id: "totaux",
    afterDatasetsDraw: function (ch, args, opt) {
      if (!opt || !opt.totaux) return;
      var ctx = ch.ctx, ex = ch.scales.x, ey = ch.scales.y;
      ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "bottom";
      opt.totaux.forEach(function (t, i) {
        var px = ex.getPixelForValue(i), py = ey.getPixelForValue(t > 0 ? t : 0) - 5;
        ctx.font = "600 12px Inter, system-ui, sans-serif"; ctx.fillStyle = t > 0 ? opt.couleur : opt.gris;
        ctx.fillText(t > 0 ? opt.format(t) : "—", px, py);
        var v = opt.variations && opt.variations[i];
        if (v != null) { ctx.font = "11px Inter, system-ui, sans-serif"; ctx.fillStyle = opt.gris; ctx.fillText((v >= 0 ? "▲ +" : "▼ −") + Math.round(Math.abs(v) * 100).toLocaleString(P.format.loc()) + " %", px, py - 16); }
      });
      ctx.restore();
    }
  },
  // Histogramme vertical des revenus : vue année (une barre par année) ou vue mois (12 barres de l'année « an »), empilé par source.
  // vue = profil.revenusVue ({mode, periode}). Renvoie ce qui est affiché (libellés, totaux, sources, couleurs) pour la légende et les tests.
  revenus: function (d, vue, an) {
    var C = P.charts, F = P.format, K = P.calc, profil = d.profil, mode = vue.mode, ac = F.anneeCourante(), mois = vue.periode === "mois";
    var devise = mode === "converti" ? K.deviseRef(profil) : mode, ordre = K.ordreSources(d.revenus, profil), cv = document.getElementById("gRevenus");
    var etroit = (cv.parentNode.clientWidth || 600) < 400, labels, titres, cumuls, variations = [], annees = null, nonVentile = 0;
    if (!mois) {
      annees = K.plageAnnees(d.revenus, ac);
      var par = K.revenusParAnnee(d.revenus, { mode: mode, profil: profil, annees: annees, anneeCourante: ac });
      cumuls = annees.map(function (a) { return par[a]; });
      labels = annees.map(function (a) { return a === ac ? a + "*" : String(a); }); titres = labels;
      cumuls.forEach(function (c, i) { variations.push(!c.enCours && i > 0 && c.total > 0 ? K.variation(c.total, cumuls[i - 1].total) : null); });   // pas de variation pour l'année en cours
    } else {
      var pm = K.revenusParMois(d.revenus, an, { mode: mode, profil: profil }); cumuls = pm.mois; nonVentile = pm.nonVentile;
      labels = cumuls.map(function (m) { var n = F.nomMois(m.mois, true); return etroit ? n.charAt(0).toUpperCase() : n; });   // 390 px : 1 lettre
      titres = cumuls.map(function (m) { return F.moisAnnee(m.mois, an); });
    }
    var totaux = cumuls.map(function (c) { return c.total; }), present = ordre.filter(function (s) { return cumuls.some(function (c) { return c.parSource[s] > 0; }); });
    var datasets = present.map(function (s) {
      return { label: s, backgroundColor: C.fluxCouleur(ordre.indexOf(s)), borderRadius: 6, borderSkipped: false, maxBarThickness: 56, data: cumuls.map(function (c) { return c.parSource[s] || 0; }) };
    });
    if (!datasets.length) datasets = [{ label: "", backgroundColor: "transparent", data: cumuls.map(function () { return 0; }) }];   // graphique vide : les axes restent dessinés
    var ax = C.axes(); ax.x.stacked = true; ax.y.stacked = true; ax.x.grid = { display: false };
    ax.y.grace = "14%"; if (!Math.max.apply(null, totaux)) ax.y.suggestedMax = 1000;
    ax.y.ticks.callback = function (v) { return F.gros(v, devise); };
    C.dessiner("gRevenus", { type: "bar", plugins: [C.pluginTotaux],
      data: { labels: labels, datasets: datasets },
      options: { layout: { padding: { top: mois ? 6 : 32 } }, scales: ax, interaction: { mode: "index", intersect: false },
        plugins: { legend: { display: false },
          totaux: mois ? false : { totaux: totaux, variations: variations, couleur: C.css("--txt"), gris: C.css("--txt2"), format: function (v) { return F.gros(v, devise); } },
          tooltip: { filter: function (it) { return it.raw > 0; }, callbacks: {
            title: function (it) { return titres[it[0].dataIndex]; },
            // « 16 405 AUD ≈ 9 896 € » : montant d'origine et devise, plus la conversion en mode « converti »
            label: function (c) {
              var o = cumuls[c.dataIndex].origine[c.dataset.label] || {}, p = [], etranger = false;
              Object.keys(o).sort().forEach(function (dv) { if (o[dv] > 0) { p.push(F.gros(o[dv], dv)); if (dv !== devise) etranger = true; } });
              return c.dataset.label + " : " + p.join(" + ") + (mode === "converti" && etranger ? " ≈ " + F.gros(c.raw, devise) : "");
            },
            footer: function (it) { return P.t("rvTotal") + " : " + F.gros(totaux[it[0].dataIndex], devise); } } } } } });
    return { labels: labels, totaux: totaux, variations: variations, annees: annees, devise: devise, nonVentile: nonVentile,
      sources: present.map(function (s) { return { nom: s, couleur: C.fluxCouleur(ordre.indexOf(s)) }; }) };
  },
  // Courbe : patrimoine (trait plein + aire), investissement et épargne (pointillés). Le relevé affiché est entouré.
  courbe: function (d, debut, per, selDate) {
    var C = P.charts, pts = P.calc.snaps(d).filter(function (s) { return s.date >= debut; }).map(function (s) { return { date: s.date, x: Date.parse(s.date), T: P.calc.totaux(d, s, per) }; });
    per = P.calc.perimetre(d.profil, per);   // 7D : une famille hors périmètre n'a pas de courbe
    function serie(k, label, col, plus) {
      return Object.assign({ label: label, borderColor: col, backgroundColor: col, tension: 0.28, borderWidth: 2, pointRadius: 3, pointHoverRadius: 6, data: pts.map(function (p) { return { x: p.x, y: p.T[k] }; }) }, plus);
    }
    var pat = C.css("--pat");
    C.dessiner("gCourbe", { type: "line",
      data: { datasets: [
        serie("patrimoine", P.t("pat"), pat, { borderWidth: 2.5, fill: true, backgroundColor: P.format.alpha(pat, 0.12),
          pointRadius: pts.map(function (p) { return p.date === selDate ? 6 : 4; }), pointBackgroundColor: pts.map(function (p) { return p.date === selDate ? C.css("--txt") : pat; }) }),
        serie("investissement", P.t("inv"), C.css("--in-ligne"), { borderDash: [5, 5], hidden: !per.investissement }),
        serie("epargne", P.t("ep"), C.css("--ep-a"), { borderDash: [2, 4], hidden: !per.epargne }) ] },
      options: { interaction: P.mobile && P.mobile.tactile() ? { mode: "nearest", axis: "x", intersect: false } : { mode: "index", intersect: false },   // toucher près de la courbe suffit, sans survol
        scales: C.axes({ x: { type: "linear", min: pts.length ? pts[0].x : undefined, max: pts.length ? pts[pts.length - 1].x : undefined, ticks: { maxTicksLimit: 6, callback: function (v) { return new Date(v).toLocaleDateString(P.format.loc(), { month: "short", year: "2-digit" }); } } } }),
        plugins: { legend: C.legende(), tooltip: { callbacks: { title: function (i) { return P.format.date(i[0].parsed.x); }, label: function (c) { return c.dataset.label + " : " + P.format.gros(c.raw.y); } } } } } });
  },
  // Anneau épais (le total est écrit au centre par ui.js) : une part par support, nuance de sa famille
  camembert: function (d, s, per) {
    var C = P.charts, L = [], V = [], K = []; per = P.calc.perimetre(d.profil, per);   // 7D : seuls les supports comptés (famille du périmètre, hors « suivi à part »)
    s.comptes.forEach(function (e) { var c = P.calc.compte(d, e.id); if (!P.calc.dansTotal(c, per)) return;
      L.push(c.nom); V.push(P.calc.eur(d, c, e.valeur)); K.push(C.couleur(d, c)); });
    C.dessiner("gCamembert", { type: "doughnut", data: { labels: L, datasets: [{ data: V, backgroundColor: K, borderWidth: 0, hoverOffset: 7 }] },
      options: { cutout: P.mobile && P.mobile.tactile() ? "68%" : "76%", interaction: { mode: "nearest", intersect: !(P.mobile && P.mobile.tactile()) }, plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return c.label + " : " + P.format.gros(c.raw); } } } } } });
    return { L: L, K: K, total: V.reduce(function (a, b) { return a + b; }, 0) };
  }
};
