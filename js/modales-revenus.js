/* modales-revenus.js — saisie d'un revenu (ajout / modification), taux de change et panneau « Détail des revenus ».
   Toute modification passe par P.store.commit() : un seul commit par action, annulable. */
P.revModales = (function () {
  var F = P.format, K = P.calc, t = P.t, esc = F.esc, anDetail = null;

  function suivantId(d) { var n = 0; d.revenus.forEach(function (r) { var m = /^r(\d+)$/.exec(r.id || ""); if (m) n = Math.max(n, +m[1]); }); return n + 1; }
  function cleMois(a, m) { return a + "-" + ("0" + m).slice(-2); }
  function nombreFr(x) { return x == null ? "" : String(x).replace(".", ","); }

  // Ajout (ligne absente) ou modification (ligne = revenu à modifier). retour = rouvrir le Détail après l'enregistrement. anPre = année proposée.
  function ajouter(E, ligne, retour, anPre) {
    var d = E.d, ac = F.anneeCourante(), mc = F.moisCourant(), edit = !!ligne, sources = K.ordreSources(d.revenus, d.profil);
    var dev = ligne ? ligne.devise : (d.revenus.length ? d.revenus[d.revenus.length - 1].devise : K.deviseRef(d.profil));   // devise du dernier revenu saisi, sinon la devise de référence
    var an0 = ligne ? ligne.annee : (anPre || ac), annees = [], i;
    for (i = ac; i >= 2000; i--) annees.push([String(i), String(i)]);
    var mois = []; for (i = 1; i <= 12; i++) mois.push([String(i), F.nomMois(i)]);
    var champs = [
      { id: "periode", label: t("rvPeriode"), type: "select", options: [["annee", t("rvAnneeEntiere")], ["mois", t("rvUnMois")]], valeur: ligne && ligne.mois ? "mois" : "annee" },
      { id: "annee", label: t("rvAnneeCh"), type: "select", options: annees, valeur: String(an0) },
      { id: "mois", label: t("rvMoisCh"), type: "select", options: mois, valeur: String(ligne && ligne.mois ? ligne.mois : (an0 === ac ? mc : 1)) },
      { id: "source", label: t("rvSource"), requis: 1, liste: sources, valeur: ligne ? ligne.source : "" },
      { id: "montant", label: t("rvMontant"), type: "nombre", requis: 1, valeur: ligne ? nombreFr(ligne.montant) : "", verifier: function (v) { return v <= 0 ? t("rvE_montant") : ""; } },
      { id: "devise", label: t("rvDevise"), type: "select", options: P.modales.optionsDevises(), valeur: dev },
      { id: "note", label: t("rvNoteCh"), valeur: ligne && ligne.note ? ligne.note : "" }];
    if (!edit) champs.push({ id: "repeter", label: t("rvRepeter"), type: "case" }, { id: "jusqua", label: t("rvJusqua"), type: "select", options: [[cleMois(ac, mc), ""]] });

    // Lignes que la saisie va créer : un seul mois, ou un par mois jusqu'au mois choisi
    function lignes(v) {
      var a = parseInt(v.annee, 10), m = v.periode === "mois" ? parseInt(v.mois, 10) : null, res = [];
      var base = { source: String(v.source || "").trim(), montant: v.montant, devise: v.devise }; if (v.note) base.note = String(v.note).trim();
      if (m == null) { res.push(Object.assign({ annee: a }, base)); return res; }
      var fin = !edit && v.repeter && v.jusqua ? v.jusqua : cleMois(a, m), y = a, mm = m;
      while (cleMois(y, mm) <= fin && res.length < 600) { res.push(Object.assign({ annee: y, mois: mm }, base)); if (++mm > 12) { mm = 1; y++; } }
      return res;
    }
    function lire(m) {   // valeurs brutes de la fenêtre (pour l'avertissement doublon, avant validation)
      var g = function (id) { var e = m.querySelector('[data-champ="' + id + '"]'); return e ? (e.type === "checkbox" ? e.checked : e.value.trim()) : null; };
      return { periode: g("periode"), annee: g("annee"), mois: g("mois"), source: g("source"), montant: F.nombre(g("montant") || ""), devise: g("devise"), note: g("note"), repeter: g("repeter"), jusqua: g("jusqua") };
    }
    P.modales.ouvrir({ titre: t(edit ? "rvModifTitre" : "rvAjoutTitre"), champs: champs, ok: t("rvValider"),
      onOk: function (v) {
        var L = lignes(v), i, err;
        for (i = 0; i < L.length; i++) { err = K.validerRevenu(L[i], ac, mc); if (err) return t("rvE_" + err); }
        var an = L[0].annee;
        P.store.commit(function (d) {
          if (edit) {
            var x = d.revenus.find(function (r) { return r.id === ligne.id; }), n = L[0];
            x.annee = n.annee; x.source = n.source; x.montant = n.montant; x.devise = n.devise;
            if (n.mois) x.mois = n.mois; else delete x.mois;
            if (n.note) x.note = n.note; else delete x.note;
            return t("rvMsgModifie");
          }
          var id = suivantId(d); L.forEach(function (r) { r.id = "r" + (id++); d.revenus.push(r); });
          d.profil.revenusVue.annee = an;   // la carte affiche l'année qui vient d'être saisie
          return L.length > 1 ? t("rvMsgAjoutes", { n: L.length }) : t("rvMsgAjoute");
        });
        if (retour) detail(P.app.E, an);
      },
      apres: function (m) {
        var q = function (id) { return m.querySelector('[data-champ="' + id + '"]'); }, w = function (id) { return m.querySelector('[data-wrap="' + id + '"]'); };
        var warn = document.createElement("div"); warn.className = "warn"; w("montant").appendChild(warn);
        function options() {   // « jusqu'à » : du mois choisi au mois courant (liste mois/année)
          if (edit) return;
          var a = parseInt(q("annee").value, 10), mm = q("periode").value === "mois" ? parseInt(q("mois").value, 10) : 1, h = "", y = a, k = mm, pris = q("jusqua").value;
          while (cleMois(y, k) <= cleMois(ac, mc)) { h += '<option value="' + cleMois(y, k) + '">' + esc(F.moisAnnee(k, y)) + "</option>"; if (++k > 12) { k = 1; y++; } }
          q("jusqua").innerHTML = h || '<option value="' + cleMois(a, mm) + '">' + esc(F.moisAnnee(mm, a)) + "</option>";
          if (pris && q("jusqua").querySelector('option[value="' + pris + '"]')) q("jusqua").value = pris;
        }
        function maj() {
          var unMois = q("periode").value === "mois";
          w("mois").hidden = !unMois;
          if (!edit) { w("repeter").hidden = !unMois; w("jusqua").hidden = !(unMois && q("repeter").checked); options(); }
          var b = lire(m), L = b.montant > 0 && b.source ? lignes(b) : [];   // doublon exact : même année, mois, source, montant, devise (non bloquant)
          var dbl = L.some(function (n) { return d.revenus.some(function (r) { return (!ligne || r.id !== ligne.id) && r.annee === n.annee && (r.mois || null) === (n.mois || null) && r.source === n.source && r.montant === n.montant && r.devise === n.devise; }); });
          warn.textContent = dbl ? t("rvDoublon") : "";
        }
        m.addEventListener("input", maj); m.addEventListener("change", maj); maj();
      } });
  }

  // ---- Panneau « Détail des revenus » ----
  function detail(E, an) {
    var ac = F.anneeCourante(), ann = K.plageAnnees(E.d.revenus, ac), v = E.d.profil.revenusVue;
    anDetail = an || v.annee; if (ann.indexOf(anDetail) < 0) anDetail = ac;
    P.modales.ouvrir({ titre: t("rvDetailTitre"), large: true, corps: '<div id="rvDetail"></div>', apres: function () { remplir(P.app.E); } });
  }
  function remplir(E) {
    var el = document.getElementById("rvDetail"); if (!el) return;
    var d = E.d, p = d.profil, ac = F.anneeCourante(), ann = K.plageAnnees(d.revenus, ac), m = p.centimes, ref = K.deviseRef(p);
    if (ann.indexOf(anDetail) < 0) anDetail = ann[ann.length - 1];
    var lignes = d.revenus.filter(function (r) { return r.annee === anDetail; }).sort(function (a, b) { return (a.mois || 0) - (b.mois || 0) || (a.source < b.source ? -1 : a.source > b.source ? 1 : 0); });
    // Un total par devise utilisée cette année (jamais additionnées entre elles) + une estimation convertie
    var parDev = {}, conv = 0; lignes.forEach(function (r) { parDev[r.devise] = (parDev[r.devise] || 0) + r.montant; conv += K.versRef(r.montant, r.devise, p) || 0; });
    var devs = Object.keys(parDev).sort(); if (!devs.length) devs = [ref];
    var etranger = devs.some(function (c) { return c !== ref; });
    var tauxTxt = K.devisesUtilisees({ comptes: [], revenus: lignes, snapshots: [] }).filter(function (c) { return c !== ref; }).map(function (c) { return "1 " + c + " = " + (K.versRef(1, c, p) === null ? "?" : Number(p.taux[c]).toLocaleString(F.loc(), { maximumFractionDigits: 4 }) + " " + F.symboleDevise(ref)); }).join(" · ");
    var h = '<div class="rv-tabs" role="tablist">' + ann.map(function (a) { return '<button class="btn' + (a === anDetail ? " actif" : "") + '" role="tab" aria-selected="' + (a === anDetail) + '" data-act="rvTab" data-v="' + a + '">' + a + (a === ac ? "*" : "") + "</button>"; }).join("") +
      '<button class="btn mini" data-act="rvAdd" data-retour="1" data-an="' + anDetail + '">' + esc(t("rvVideBtn")) + "</button></div>" +
      '<div class="fboxes">' + devs.map(function (c) { return '<div class="fbox"><span class="discret">' + esc(t("rvTotalDev", { d: c })) + "</span><b>" + F.detail(parDev[c] || 0, c, m) + "</b></div>"; }).join("") +
      (etranger ? '<div class="fbox"><span class="discret">' + esc(t("rvEstime")) + "</span><b>≈ " + F.detail(conv, ref, m) + '</b><span class="discret">(' + esc(t("rvConverti")) + (tauxTxt ? ", " + esc(tauxTxt) : "") + ")</span></div>" : "") + "</div>" +
      '<p class="discret"><button class="lien" data-act="rvTaux">' + esc(t("rvDevisesTaux")) + "</button></p>";
    h += lignes.length ? lignes.map(function (r) {
      return '<div class="rev-ligne"><div class="rl-main"><b>' + esc(r.source) + '</b><div class="discret">' + esc(r.mois ? F.moisAnnee(r.mois, r.annee) : t("rvAnneeLigne")) + "</div>" +
        (r.note ? '<div class="discret rl-note" title="' + esc(r.note) + '"><span aria-hidden="true">ⓘ</span> ' + esc(r.note) + "</div>" : "") + '</div><div class="rl-montant">' + F.detail(r.montant, r.devise, m) +
        '</div><div class="menu-zone"><button class="btn mini" data-act="rvMenu" aria-haspopup="true" aria-label="' + esc(t("actions")) + '">⋯</button><div class="menu" hidden><button data-act="rvEdit" data-id="' + esc(r.id) + '">' + esc(t("rvModif")) + '</button><button data-act="rvDel" data-id="' + esc(r.id) + '">' + esc(t("rvSuppr")) + "</button></div></div></div>";
    }).join("") : '<p class="discret">' + esc(t("rvAucune")) + "</p>";
    el.innerHTML = h;
  }
  function onglet(E, a) { anDetail = a; remplir(E); }
  function supprimer(E, id) { P.store.commit(function (d) { d.revenus = d.revenus.filter(function (r) { return r.id !== id; }); return t("rvMsgSupprime"); }); }
  return { ajouter: ajouter, detail: detail, remplir: remplir, onglet: onglet, supprimer: supprimer };
})();
