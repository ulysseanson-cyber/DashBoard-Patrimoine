/* fusion-ui.js — 7A : fenêtre d'import (Fusionner / Remplacer), récapitulatif, écran des conflits, nom de l'appareil.
   Le calcul est dans fusion.js (fonctions pures) ; ici on affiche, on demande, puis on applique en UN seul commit annulable
   après une copie de sécurité (la même que pour « Remplacer », restaurable depuis le menu). Aucun accès réseau. */
P.fusionUi = (function () {
  var t = P.t, F = P.format, esc = F.esc;
  var S = { resume: function (d) { return P.sauvegarde.resume(d); }, dateHeure: function (i) { return P.sauvegarde.dateHeure(i); }, corpsRemplacement: function (E, a) { return P.sauvegarde.corpsRemplacement(E, a); },
    remplacer: function (E, e) { return P.sauvegarde.remplacer(E, e); }, get CLE_AVANT() { return P.sauvegarde.CLE_AVANT; } };
  var M = { ouvrir: function (o) { P.modales.ouvrir(o); }, fermer: function () { P.modales.fermer(); } };

  function maintenant() { return new Date().toISOString(); }
  function nomDistant(a) { return a.appareilNom || t("fuInconnu"); }
  function nb(r) { return r.ajouts.length + r.modifications.length + r.suppressions.length + r.conflits.length; }
  function patrimoine(d) { try { var r = S.resume(d); return r.patrimoine == null ? "—" : F.gros(r.patrimoine, r.ref); } catch (e) { return "—"; } }
  function dateMaj(iso, incertaine) { return iso && !incertaine ? S.dateHeure(iso) : t("fuMajInconnue"); }

  // Mode proposé par défaut : « Remplacer » si rien à perdre ici (données vides ou d'exemple) ou si c'est le fichier de cet appareil lui-même ; sinon « Fusionner »
  function modeDefaut(E, a) {
    var d = E.d, vide = d.comptes.length === 0 && d.snapshots.length === 0;
    if (vide || d.profil.exemple) return "remplacer";
    if (a.appareilId && a.appareilId === d.profil.appareilId) return "remplacer";
    return "fusion";
  }

  /* ---------- Récapitulatif de la fusion ---------- */
  function ligneItem(x, kind) {
    var txt = esc(x.libelle);
    if (kind === "modif") txt += " : " + esc(t("fuIciLaBas", { l: x.local, d: x.distant })) + " → " + esc(t("fuRetenu", { g: x.gagnant === "local" ? t("fuIci") : t("fuLaBas") }));
    else if (x.comptes && x.comptes.length) txt += " — " + esc(x.comptes.join(", "));
    else if (x.resume) txt += " — " + esc(x.resume);
    return "<li>" + txt + "</li>";
  }
  function section(titre, liste, kind) {
    return liste.length ? "<h4>" + esc(titre) + " (" + liste.length + ")</h4><ul>" + liste.map(function (x) { return ligneItem(x, kind); }).join("") + "</ul>" : "";
  }
  function corpsFusion(E, a, r) {
    var h = "";
    if (a.v3) h += '<div class="bandeau">' + esc(t("fuAvertV3")) + "</div>";
    if (a.avertissements.length) h += '<div class="bandeau">' + a.avertissements.map(esc).join("<br>") + "</div>";
    if (r.erreurs.length) return h + '<ul class="liste-err">' + r.erreurs.slice(0, 15).map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>";
    r.avertissements.forEach(function (w) { h += '<div class="bandeau">' + esc(w.texte) + "</div>"; });
    h += '<p class="fu-origine">' + esc(a.exporteLe ? t(a.appareilNom ? "fuExportePar" : "fuExporteLe", { nom: a.appareilNom, d: F.date(a.exporteLe.slice(0, 10)) }) : t("fuInconnu")) + "</p>";
    if (!nb(r)) return h + '<p class="discret">' + esc(t("fuRien")) + "</p>";
    var cases = [["fuAjouts", r.ajouts.length, ""], ["fuModifs", r.modifications.length, ""], ["fuSuppr", r.suppressions.length, ""], ["fuConflits", r.conflits.length, r.conflits.length ? " fu-alerte" : ""]];
    h += '<div class="fu-compteurs">' + cases.map(function (c) { return '<div class="fu-cpt' + c[2] + '"><b>' + c[1] + "</b><span>" + esc(t(c[0])) + "</span></div>"; }).join("") + "</div>";
    h += '<p class="fu-pat">' + esc(t("fuPatrimoine", { a: patrimoine(E.d), b: patrimoine(r.resultat) })) + "</p>";
    h += '<details class="fu-detail"><summary>' + esc(t("fuDetail")) + "</summary>" + section(t("fuAjouts"), r.ajouts) + section(t("fuModifs"), r.modifications, "modif") + section(t("fuSuppr"), r.suppressions) +
      section(t("fuConflits"), r.conflits.map(function (c) { return { libelle: c.libelle, resume: t("fuIciLaBas", { l: c.local, d: c.distant }) }; })) + "</details>";
    return h;
  }

  /* ---------- Fenêtre d'import : choix du mode + récapitulatif ---------- */
  function ouvrir(E, a) {
    var mode = modeDefaut(E, a), r = null, iso = maintenant();
    function calc() { if (!r) r = P.fusion.fusionner(E.d, a.etat, { maintenant: iso }); return r; }
    var radios = [["fusion", "fuModeFusion", "fuModeFusionAide"], ["remplacer", "fuModeRemplacer", "fuModeRemplacerAide"]].map(function (m) {
      return '<label class="fu-mode"><input type="radio" name="fuMode" value="' + m[0] + '"' + (mode === m[0] ? " checked" : "") + '><span><b>' + esc(t(m[1])) + '</b><small>' + esc(t(m[2])) + "</small></span></label>";
    }).join("");
    M.ouvrir({ titre: t("fuImpTitre"), large: true, corps: '<div class="fu-modes" role="radiogroup" aria-label="' + esc(t("fuModeLabel")) + '">' + radios + '</div><div id="fuCorps"></div>',
      ok: t("fuFusionner"), sec: { label: t("annulerImport"), fn: M.fermer },
      apres: function (el) {
        var corps = el.querySelector("#fuCorps"), ok = el.querySelector('[data-m="ok"]');
        function dessiner() {
          if (mode === "remplacer") { corps.innerHTML = S.corpsRemplacement(E, a); ok.textContent = t("impRemplacer"); ok.disabled = false; return; }
          var res = calc(); corps.innerHTML = corpsFusion(E, a, res);
          ok.textContent = res.conflits.length ? t("fuResoudre", { n: res.conflits.length }) : t("fuFusionner");
          ok.disabled = !!res.erreurs.length || nb(res) === 0;
        }
        el.addEventListener("change", function (ev) { if (ev.target.name === "fuMode") { mode = ev.target.value; dessiner(); } });
        dessiner();
      },
      onOk: function () {   // « Remplacer » : comme avant l'étape 7A ; « Fusionner » : directement, ou via l'écran des conflits
        if (mode === "remplacer") return S.remplacer(E, a.etat);
        var res = calc(); if (res.erreurs.length || !nb(res)) return t("fuErreurRes");
        if (res.conflits.length) { ecranConflits(E, a, res, iso); return; }
        return appliquer(E, a, {}, iso);
      } });
  }

  /* ---------- Écran des conflits : une ligne par conflit ---------- */
  function ecranConflits(E, a, r, iso) {
    var lignes = r.conflits.map(function (c, i) {
      var opt = function (v, lab, txt, maj) {
        return '<label class="fu-opt"><input type="radio" name="fuc' + i + '" value="' + v + '"' + (c.presel === v ? " checked" : "") + "><span><b>" + esc(lab) + "</b> · " + esc(txt) + "<small>" + esc(maj) + "</small></span></label>";
      };
      return '<div class="fu-conf" data-i="' + i + '"><div class="fu-lib">' + esc(c.libelle) + " : " + esc(t("fuIciLaBas", { l: c.local, d: c.distant })) + "</div>" +
        opt("local", t("fuGarderMienne"), c.local, dateMaj(c.localMaj, c.localIncertaine)) + opt("distant", t("fuGarderImportee"), c.distant, dateMaj(c.distantMaj, c.distantIncertaine)) + "</div>";
    }).join("");
    M.ouvrir({ titre: t("fuConfTitre"), texte: esc(t("fuConfTexte")), large: true, corps: '<div class="fu-liste">' + lignes + "</div>",
      pied: '<span class="fu-tout"><button class="btn mini" data-fu="local">' + esc(t("fuToutLocal")) + '</button><button class="btn mini" data-fu="distant">' + esc(t("fuToutImporte")) + "</button></span>",
      ok: t("fuFusionner"), sec: { label: t("fuRetour"), fn: function () { ouvrir(E, a); } },
      apres: function (el) {
        el.addEventListener("click", function (ev) {
          var b = ev.target.closest("[data-fu]"); if (!b) return;
          [].forEach.call(el.querySelectorAll('.fu-opt input[value="' + b.dataset.fu + '"]'), function (x) { x.checked = true; });
        });
      },
      onOk: function () {
        var el = document.querySelector(".modale-fond"), choix = {};
        r.conflits.forEach(function (c, i) { var x = el.querySelector('input[name="fuc' + i + '"]:checked'); choix[c.id] = x ? x.value : "local"; });
        return appliquer(E, a, choix, iso);
      } });
  }

  /* ---------- Application : copie de sécurité, puis UN commit annulable ---------- */
  function appliquer(E, a, choix, iso) {
    var r = P.fusion.fusionner(E.d, a.etat, { maintenant: iso, choix: choix });
    if (r.erreurs.length || !r.resultat) return t("fuErreurRes");
    var avant = JSON.stringify(E.d);
    try { localStorage.setItem(S.CLE_AVANT, avant); } catch (e) { return t("impCopieImpossible"); }
    var etat = r.resultat, nom = nomDistant(a), cpt = { a: r.ajouts.length, m: r.modifications.length, s: r.suppressions.length };
    if (E.d.profil.exemple && !a.etat.profil.exemple) delete etat.profil.exemple;
    etat.profil.synchro = { avec: nom, le: iso };
    P.store.commit(function () { return { etat: etat }; });
    if (P.bienvenue) P.bienvenue.fermer(E);
    P.ui.tout(E); P.ui.toast(t("fuFusionOk", cpt), true);   // « Annuler » : retour à l'état d'avant, en un geste ; la copie de sécurité reste dans le menu
  }

  /* ---------- Nom de l'appareil et dernière fusion (menu ⋯) ---------- */
  function renommer(E) {
    M.ouvrir({ titre: t("fuAppareilTitre"), texte: esc(t("fuAppareilAide")), ok: t("enregistrerBtn"), champs: [{ id: "nom", label: t("fuAppareilNom"), valeur: E.d.profil.appareilNom || (P.store.appareil && P.store.appareil.nom) || "", requis: 1 }],
      onOk: function (v) {
        var nom = String(v.nom || "").trim().slice(0, 40); if (!nom) return t("champObligatoire");
        P.store.renommerAppareil(nom);
        P.store.commit(function (d) { d.profil.appareilNom = nom; return t("enregistre"); });
      } });
  }
  function rendre(E) {
    var p = E.d.profil, b = document.getElementById("btnAppareil"), i = document.getElementById("menuFusion");
    if (b) b.textContent = t("fuMenuAppareil", { x: p.appareilNom || (P.store.appareil && P.store.appareil.nom) || t("fuInconnu") });
    if (i) { i.hidden = !p.synchro; i.textContent = p.synchro ? t("fuDerniere", { nom: p.synchro.avec || t("fuInconnu"), d: S.dateHeure(p.synchro.le) }) : ""; }
  }
  return { ouvrir: ouvrir, renommer: renommer, rendre: rendre, modeDefaut: modeDefaut, appliquer: appliquer, ecranConflits: ecranConflits };
})();
