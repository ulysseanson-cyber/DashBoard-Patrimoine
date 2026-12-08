/* reglages.js — modale « Réglages » (menu ⋯) : profil, affichage, période, devises et taux, rappels.
   Une seule validation = un seul commit (annulable). Contient aussi l'assistant « changer la devise de référence ». */
P.reglages = (function () {
  var F = P.format, K = P.calc, t = P.t, esc = F.esc;
  function nbFr(x) { return x == null ? "" : String(x).replace(".", ","); }
  function sel(id, options, val, extra) {
    return '<select data-r="' + id + '"' + (extra || "") + ">" + options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>";
  }
  function champ(label, html) { return '<div class="champ"><label>' + esc(label) + "</label>" + html + "</div>"; }
  function section(id, titre, contenu) { return '<section class="rg-section" id="rg-' + id + '"><h3>' + esc(titre) + "</h3>" + contenu + "</section>"; }

  // Lignes « 1 AUD = [____] EUR  [date] [supprimer] » ; rows = [{code, val, date, err}]
  function htmlLignes(ref, rows) {
    if (!rows.length) return '<p class="discret">' + esc(t("rgAucuneDevise")) + "</p>";
    return rows.map(function (r, i) {
      return '<div class="rg-taux"><div class="rg-taux-ligne"><label>1 ' + esc(r.code) + ' =</label><input data-r="taux" data-i="' + i + '" inputmode="decimal" autocomplete="off" value="' + esc(r.val) + '" aria-label="' + esc(t("rgTauxDe", { x: r.code })) + '"> <span>' + esc(ref) + "</span>" +
        '<input type="date" data-r="tdate" data-i="' + i + '" value="' + esc(r.date || "") + '" aria-label="' + esc(t("rgDateTaux")) + '">' +
        '<button type="button" class="btn mini" data-rg="suppr" data-i="' + i + '" aria-label="' + esc(t("rgSupprDevise", { x: r.code })) + '">✕</button></div><div class="err" role="alert">' + esc(r.err || "") + "</div></div>";
    }).join("");
  }
  function lireLignes(el, rows) {   // recopie la saisie dans rows (avant tout nouveau dessin)
    el.querySelectorAll('[data-r="taux"]').forEach(function (i) { rows[+i.dataset.i].val = i.value.trim(); });
    el.querySelectorAll('[data-r="tdate"]').forEach(function (i) { rows[+i.dataset.i].date = i.value; });
  }

  function ouvrir(E, cible) {
    var d = E.d, p = d.profil, ref = K.deviseRef(p), utilisees = K.devisesUtilisees(d).filter(function (c) { return c !== ref; });
    var codes = utilisees.slice(); Object.keys(p.taux || {}).forEach(function (c) { if (c !== ref && codes.indexOf(c) < 0) codes.push(c); }); codes.sort();
    var rows = codes.map(function (c) { return { code: c, val: nbFr(p.taux[c]), date: (p.tauxDate || {})[c] || "" }; });
    var corps = '<div class="reglages">' +
      section("profil", t("rgProfil"), champ(t("nom"), '<input data-r="nom" value="' + esc(p.nom) + '" autocomplete="off">')) +
      section("affichage", t("rgAffichage"),
        champ(t("langue"), sel("langue", [["fr", "Français"], ["en", "English"]], p.langue)) +
        champ(t("theme"), sel("theme", [["dark", t("themeSombre")], ["light", t("themeClair")], ["auto", t("themeAuto")]], p.theme)) +
        champ(t("centimes"), sel("centimes", [["masques", t("cMasques")], ["petits", t("cPetits")], ["visibles", t("cVisibles")]], p.centimes))) +
      section("periode", t("rgPeriode"), champ(t("debutAffichage"), '<input type="date" data-r="debut" value="' + esc(p.debutAffichage) + '">')) +
      section("devises", t("rgDevises"),
        '<p class="discret">' + esc(t("rgRefIntro", { d: ref })) + ' <button type="button" class="btn mini" data-rg="changerRef">' + esc(t("rgChangerRef")) + "</button></p>" +
        '<div id="rgTaux"></div><div class="err err-taux" role="alert"></div>' +
        '<div class="rg-ajout">' + sel("nouvelleDevise", [], "") + ' <button type="button" class="btn mini" data-rg="ajout">' + esc(t("rgAjouterDevise")) + "</button></div>") +
      section("rappels", t("rgRappels"), champ(t("delaiRappel"), sel("rappel", P.rappel.options(), p.rappelJours)) +
        champ(t("rappelSauvLabel"), sel("rappelSauv", [0, 7, 14, 30, 60, 90].map(function (n) { return [n, n ? t("nJours", { n: n }) : t("desactive")]; }), p.rappelSauvegardeJours == null ? 30 : p.rappelSauvegardeJours))) +
      section("stockage", t("rgStockage"), P.pwa.sectionsStockage()) +
      section("danger", t("rgDanger"), '<p class="discret">' + esc(t("rgDangerTexte")) + '</p><button type="button" class="btn danger" data-rg="effacer">' + esc(t("rgEffacer")) + "</button>") +
      section("apropos", t("rgApropos"), P.pwa.sectionsApropos()) +
      "</div>";
    P.modales.ouvrir({ titre: t("reglages"), large: true, corps: corps, ok: t("enregistrerBtn"),
      verifier: function (el, v) {   // lecture et contrôle de tous les champs
        lireLignes(el, rows); var ok = true, g = function (id) { return el.querySelector('[data-r="' + id + '"]').value; };
        rows.forEach(function (r) { var x = F.nombre(r.val); r.err = x === null || !(x > 0) ? t("rvE_taux") : ""; r.num = x; if (r.err) ok = false; });
        if (!ok) { el.querySelector("#rgTaux").innerHTML = htmlLignes(ref, rows); el.querySelector(".err-global").textContent = t("rgCorrige"); return null; }
        return { nom: g("nom").trim(), langue: g("langue"), theme: g("theme"), centimes: g("centimes"), debut: g("debut") || p.debutAffichage, rappel: +g("rappel"), rappelSauv: +g("rappelSauv"), rows: rows.map(function (r) { return { code: r.code, num: r.num, date: r.date }; }) };
      },
      onOk: function (v) {
        P.store.commit(function (d) {
          var pr = d.profil; pr.nom = v.nom; pr.langue = v.langue; pr.theme = v.theme; pr.centimes = v.centimes; pr.debutAffichage = v.debut; pr.rappelJours = v.rappel; pr.rappelSauvegardeJours = v.rappelSauv;
          pr.taux = {}; pr.tauxDate = {}; v.rows.forEach(function (r) { pr.taux[r.code] = r.num; if (r.date) pr.tauxDate[r.code] = r.date; });
          P.i18n.langue = v.langue;   // le message de confirmation est déjà dans la nouvelle langue
          return P.t("msgReglages");
        });
      },
      apres: function (el) {
        function dessiner() {
          el.querySelector("#rgTaux").innerHTML = htmlLignes(ref, rows);
          var pris = rows.map(function (r) { return r.code; }).concat(ref), libres = P.config.DEVISES.filter(function (x) { return pris.indexOf(x.code) < 0; });
          el.querySelector('[data-r="nouvelleDevise"]').innerHTML = libres.map(function (x) { return '<option value="' + x.code + '">' + x.code + " — " + esc(x.symbole) + "</option>"; }).join("");
        }
        dessiner(); P.pwa.remplirReglages(el);
        el.addEventListener("click", function (ev) {
          var b = ev.target.closest("[data-rg]"); if (!b) return;
          var a = b.dataset.rg, er = el.querySelector(".err-taux"); er.textContent = "";
          if (a === "ajout") { lireLignes(el, rows); var c = el.querySelector('[data-r="nouvelleDevise"]').value; if (c) { rows.push({ code: c, val: "", date: "" }); rows.sort(function (x, y) { return x.code < y.code ? -1 : 1; }); dessiner(); } }
          else if (a === "suppr") {
            lireLignes(el, rows); var r = rows[+b.dataset.i];
            if (K.devisesUtilisees(P.app.E.d).indexOf(r.code) >= 0) { er.textContent = t("rgDeviseUtilisee", { x: r.code }); return; }   // refusée tant qu'un compte ou un revenu l'utilise
            rows.splice(+b.dataset.i, 1); dessiner();
          } else if (a === "changerRef") changerRef(P.app.E);
          else if (a === "effacer") P.bienvenue.effacerTout(P.app.E);
        });
        if (cible) { var s = el.querySelector("#rg-" + cible); if (s && s.scrollIntoView) s.scrollIntoView(); }
      } });
  }

  // Assistant : changer la devise de référence. TOUS les taux dans la nouvelle référence sont exigés (y compris l'ancienne référence).
  function changerRef(E) {
    var d = E.d, p = d.profil, ancienne = K.deviseRef(p), libres = P.config.DEVISES.filter(function (x) { return x.code !== ancienne; });
    var requis = function (nouvelle) {   // devises à renseigner : utilisées + déjà connues + ancienne référence
      var c = K.devisesUtilisees(d).concat(Object.keys(p.taux || {}), [ancienne]), r = []; c.forEach(function (x) { if (x !== nouvelle && r.indexOf(x) < 0) r.push(x); }); return r.sort();
    };
    var propose = function (nouvelle, code) {   // taux croisé calculé depuis les anciens taux (à vérifier par l'utilisateur)
      var rn = p.taux && p.taux[nouvelle]; if (!(rn > 0)) return "";
      var v = code === ancienne ? 1 / rn : (p.taux && p.taux[code] > 0 ? p.taux[code] / rn : null); return v == null ? "" : nbFr(parseFloat(v.toPrecision(8)));
    };
    var rows = [];
    function dessiner(el) {
      var n = el.querySelector('[data-r="nouvelleRef"]').value;
      el.querySelector("#rgAssist").innerHTML = rows.map(function (r, i) {
        return '<div class="rg-taux"><div class="rg-taux-ligne"><label>1 ' + esc(r.code) + ' =</label><input data-r="taux" data-i="' + i + '" inputmode="decimal" autocomplete="off" value="' + esc(r.val) + '" aria-label="' + esc(t("rgTauxDe", { x: r.code })) + '"> <span>' + esc(n) + '</span></div><div class="err" role="alert">' + esc(r.err || "") + "</div></div>";
      }).join("");
    }
    function charger(el) { var n = el.querySelector('[data-r="nouvelleRef"]').value; rows = requis(n).map(function (c) { return { code: c, val: propose(n, c) }; }); dessiner(el); }
    P.modales.ouvrir({ titre: t("rgChangerRef"), ok: t("rgChangerOk"), texte: esc(t("rgAssistTexte", { d: ancienne })),
      corps: '<div class="champ"><label>' + esc(t("rgNouvelleRef")) + "</label>" + sel("nouvelleRef", libres.map(function (x) { return [x.code, x.code + " — " + x.symbole]; }), libres[0].code) + '</div><div id="rgAssist"></div><p class="discret">' + esc(t("rgAssistObjectifs")) + "</p>",
      verifier: function (el, v) {
        el.querySelectorAll('[data-r="taux"]').forEach(function (i) { rows[+i.dataset.i].val = i.value.trim(); });
        var ok = true; rows.forEach(function (r) { var x = F.nombre(r.val); r.num = x; r.err = x === null || !(x > 0) ? t("rvE_taux") : ""; if (r.err) ok = false; });
        dessiner(el); if (!ok) { el.querySelector(".err-global").textContent = t("rgAssistTous"); return null; }
        return { nouvelle: el.querySelector('[data-r="nouvelleRef"]').value, rows: rows.map(function (r) { return { code: r.code, num: r.num }; }) };
      },
      onOk: function (v) {
        P.store.commit(function (d) {
          var pr = d.profil, dates = pr.tauxDate || {}; pr.deviseRef = v.nouvelle; pr.taux = {}; pr.tauxDate = {};
          v.rows.forEach(function (r) { pr.taux[r.code] = r.num; if (dates[r.code]) pr.tauxDate[r.code] = dates[r.code]; });
          return t("msgRefChangee", { d: v.nouvelle });
        });
      },
      apres: function (el) { charger(el); el.addEventListener("change", function (ev) { if (ev.target.matches('[data-r="nouvelleRef"]')) charger(el); }); } });
  }
  return { ouvrir: ouvrir, changerRef: changerRef };
})();
