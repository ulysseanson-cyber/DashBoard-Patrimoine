/* objectifs.js — modale « Objectif » (global ou d'un compte d'épargne / d'investissement). */
P.objectifs = (function () {
  var F = P.format, t = P.t, esc = F.esc;
  function ouvrir(E, ref) {
    var d = E.d, glob = ref === "global", c = glob ? null : P.calc.compte(d, ref), o = glob ? d.objectif : (c && c.objectif), auj = F.aujourdhui();
    if (!glob && !c) return;
    var dv = glob ? null : P.store.derniereValeur(d, ref), valeurCompte = dv ? P.calc.eur(d, c, dv.valeur) : 0;
    var champs = [{ id: "cible", label: t("cibleDev", { d: P.calc.deviseRef(d.profil) }), type: "nombre", requis: 1, valeur: o ? o.cible : "", verifier: function (v) { return v <= 0 ? t("ciblePositive") : ""; } }];
    var per0 = P.calc.perimetreObjectif(o);   // 7F : périmètre propre à l'objectif, indépendant de la case « avec biens personnels »
    if (glob) champs.push({ id: "perEpargne", label: t("fam_epargne"), type: "case", valeur: per0.epargne }, { id: "perInvest", label: t("fam_investissement"), type: "case", valeur: per0.investissement }, { id: "perAutre", label: t("fam_autre"), type: "case", valeur: per0.autre });
    champs.push({ id: "mode", label: t("jeDefinis"), type: "select", options: [["echeance", t("uneEcheance")], ["mensuel", t("xParMois", { d: P.calc.deviseRef(d.profil) })]], valeur: o ? o.mode : "echeance" },
      { id: "echeance", label: t("echeance"), type: "date", requis: 1, valeur: o && o.echeance ? o.echeance : P.calc.ajouterMois(auj, 12) },
      { id: "mensuel", label: t("montantParMois", { d: P.calc.deviseRef(d.profil) }), type: "nombre", requis: 1, valeur: o && o.mensuel ? o.mensuel : "", verifier: function (v) { return v <= 0 ? t("montantPositif") : ""; } },
      { id: "epingle", label: t("epingler"), type: "case", valeur: d.profil.objectifEpingle === ref || !d.profil.objectifEpingle });
    P.modales.ouvrir({ titre: t("objectifDeux", { x: glob ? t("patrimoineMin") : c.nom }), champs: champs, ok: t("enregistrerBtn"), texte: glob ? esc(t("objPerimTexte")) : null, corps: '<div class="apercu" id="objApercu"></div>',
      sec: o ? { label: t("supprimerObjectif"), fn: function () {
        P.modales.fermer();
        P.store.commit(function (d) { if (glob) d.objectif = null; else delete P.calc.compte(d, ref).objectif; if (d.profil.objectifEpingle === ref) d.profil.objectifEpingle = null; return t("msgObjSupprime"); });
      } } : null,
      onOk: function (v) {
        if (glob && !(v.perEpargne || v.perInvest || v.perAutre)) return t("objPerimVide");
        P.store.commit(function (d) {
          var n = { cible: v.cible, mode: v.mode, creeLe: o && o.creeLe ? o.creeLe : F.aujourdhui() };
          if (v.mode === "echeance") n.echeance = v.echeance; else n.mensuel = v.mensuel;
          if (glob) { n.perimetre = { epargne: !!v.perEpargne, investissement: !!v.perInvest, autre: !!v.perAutre }; d.objectif = n; } else P.calc.compte(d, ref).objectif = n;
          if (v.epingle) d.profil.objectifEpingle = ref; else if (d.profil.objectifEpingle === ref) d.profil.objectifEpingle = null;
          return t("msgObjMaj");
        });
      },
      apres: function (m) {   // pastilles d'échéance + aperçu en direct
        var g = function (id) { return m.querySelector('[data-champ="' + id + '"]'); }, w = function (id) { return m.querySelector('[data-wrap="' + id + '"]'); }, ap = m.querySelector("#objApercu");
        var pas = document.createElement("div"); pas.className = "pastilles";
        pas.innerHTML = [6, 12, 24, 36].map(function (n) { return '<button type="button" class="btn mini" data-plus="' + n + '">+' + n + " " + esc(t("moisCourt")) + "</button>"; }).join(""); w("echeance").appendChild(pas);
        pas.addEventListener("click", function (ev) { var b = ev.target.closest("[data-plus]"); if (b) { g("echeance").value = P.calc.ajouterMois(F.aujourdhui(), +b.dataset.plus); maj(); } });
        function maj() {
          var mode = g("mode").value, cible = F.nombre(g("cible").value), valeur = glob ? P.calc.valeurPerimetre(d, { epargne: g("perEpargne").checked, investissement: g("perInvest").checked, autre: g("perAutre").checked }) : valeurCompte;
          w("echeance").hidden = mode !== "echeance"; w("mensuel").hidden = mode !== "mensuel"; ap.textContent = "";
          if (cible === null) return;
          if (cible <= valeur) { ap.textContent = t("apDejaAtteint", { v: F.gros(valeur) }); return; }
          try {
            if (mode === "echeance" && !g("echeance").value) return;
            var r = P.calc.objectif({ cible: cible, valeur: valeur, mode: mode, echeance: g("echeance").value, mensuel: F.nombre(g("mensuel").value), aujourdhui: F.aujourdhui() });
            ap.textContent = t("apResume", { r: F.gros(r.restant), m: F.gros(r.mensuel), a: F.gros(r.annuel), d: F.date(r.dateAtteinte) }) + (r.echeanceDepassee ? " " + t("apEcheanceDepassee") : "");
          } catch (e) { ap.textContent = t("apMensuelPositif"); }
        }
        m.addEventListener("input", maj); m.addEventListener("change", maj); maj();
      } });
  }
  return { ouvrir: ouvrir };
})();
