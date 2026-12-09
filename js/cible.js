/* cible.js — modale « Répartition cible » : un pourcentage par support d'épargne / d'investissement, total = 100 %. */
P.cible = (function () {
  var F = P.format, t = P.t, esc = F.esc;
  function ouvrir(E) {
    var d = E.d, cs = P.calc.actifs(d).filter(function (c) { return c.famille !== "autre" && !c.horsTotal; }), cur = d.repartitionCible || {};
    if (!cs.length) return P.modales.ouvrir({ titre: t("repCible"), texte: esc(t("ajouteSupportsEpInv")) });
    var existe = cs.some(function (c) { return cur[c.id] != null; });
    P.modales.ouvrir({ titre: t("repCible"), ok: t("valider"), texte: esc(t("repCibleTexte")),
      champs: cs.map(function (c) { return { id: "c-" + c.id, label: c.nom, type: "nombre", valeur: cur[c.id] != null ? cur[c.id] : "", verifier: function (v) { return v != null && v > 100 ? t("max100") : ""; } }; }),
      corps: '<button type="button" class="btn" data-egal="1">' + esc(t("partsEgales")) + "</button>", pied: '<div class="maj-pied" id="cibleTotal"></div>',
      verifier: function (el, vals) {
        var m = {}, s = 0, n = 0; cs.forEach(function (c) { var x = vals["c-" + c.id]; if (x != null) { m[c.id] = x; s += x; n++; } });
        if (n > 0 && Math.abs(s - 100) > 0.005) { el.querySelector(".err-global").textContent = t("totalCent"); return null; }
        return m;
      },
      onOk: function (m) { P.store.commit(function (d) { d.repartitionCible = m; return t(Object.keys(m).length ? "msgCible" : "msgCibleSupprimee"); }); },
      apres: function (el) {
        var ok = el.querySelector('[data-m="ok"]'), pied = el.querySelector("#cibleTotal"), champ = function (c) { return el.querySelector('[data-champ="c-' + c.id + '"]'); };
        function maj() {
          var s = 0, n = 0; cs.forEach(function (c) { var x = F.nombre(champ(c).value); if (x !== null) { s += x; n++; } });
          var reste = 100 - s, bon = Math.abs(reste) < 0.005;
          pied.innerHTML = esc(t("totalColon")) + " <b>" + F.part(s) + "</b> · " + (bon ? '<span class="gain">100 % ✓</span>' : reste > 0 ? esc(t("resteARepartir")) + " <b>" + F.part(reste) + "</b>" : esc(t("depassementDe")) + " <b>" + F.part(-reste) + "</b>");
          ok.disabled = !((n > 0 && bon) || (n === 0 && existe));
        }
        el.querySelector("[data-egal]").addEventListener("click", function () {
          var n = cs.length, base = Math.floor(10000 / n) / 100, reste = Math.round((100 - base * (n - 1)) * 100) / 100;
          cs.forEach(function (c, i) { champ(c).value = String(i === n - 1 ? reste : base); }); maj();
        });
        el.addEventListener("input", maj); maj();
      } });
  }
  return { ouvrir: ouvrir };
})();
