/* sauvegarde.js — export JSON enveloppé (somme de contrôle CRC32), import sécurisé, copie « avant import », rappel de sauvegarde.
   Aucune API réseau, aucune dépendance. Les fonctions d'analyse (crc32, enveloppe, analyser, resume) sont pures et testées dans tests/test_import.html. */
P.sauvegarde = (function () {
  var F = P.format, t = P.t, esc = F.esc;
  var CLE_AVANT = "patrimoine.avant-import", CLE_RAPPEL = "patrimoine.rappel-ferme";

  // ---------- Somme de contrôle : CRC32 « maison » sur le texte encodé en UTF-8 ----------
  var TABLE = null;
  function crc32(texte) {
    if (!TABLE) { TABLE = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; TABLE[n] = c >>> 0; } }
    var crc = 0xFFFFFFFF;
    function octet(b) { crc = TABLE[(crc ^ b) & 0xFF] ^ (crc >>> 8); }
    for (var i = 0; i < texte.length; i++) {
      var cp = texte.charCodeAt(i);
      if (cp >= 0xD800 && cp < 0xDC00 && i + 1 < texte.length) { var lo = texte.charCodeAt(i + 1); if (lo >= 0xDC00 && lo < 0xE000) { cp = 0x10000 + ((cp - 0xD800) << 10) + (lo - 0xDC00); i++; } }
      if (cp < 0x80) octet(cp);
      else if (cp < 0x800) { octet(0xC0 | (cp >> 6)); octet(0x80 | (cp & 63)); }
      else if (cp < 0x10000) { octet(0xE0 | (cp >> 12)); octet(0x80 | ((cp >> 6) & 63)); octet(0x80 | (cp & 63)); }
      else { octet(0xF0 | (cp >> 18)); octet(0x80 | ((cp >> 12) & 63)); octet(0x80 | ((cp >> 6) & 63)); octet(0x80 | (cp & 63)); }
    }
    return ((crc ^ 0xFFFFFFFF) >>> 0).toString(16).padStart(8, "0");
  }
  function controle(contenu) { return crc32(JSON.stringify(contenu)); }
  function enveloppe(etat, quand) {
    var p = etat.profil || {};   // 7A : l'en-tête dit quel appareil a exporté, et quand
    return { app: "patrimoine", schemaVersion: etat.schemaVersion, exporteLe: quand || new Date().toISOString(), appareilId: p.appareilId || null, appareilNom: p.appareilNom || null, contenu: etat, controle: controle(etat) };
  }

  // ---------- Analyse d'un fichier (sans rien modifier) : { erreurs, avertissements, etat, exporteLe } ----------
  function analyser(texte) {
    var res = { erreurs: [], avertissements: [], etat: null, exporteLe: null, appareilId: null, appareilNom: null, v3: false }, o, contenu;
    try { o = JSON.parse(texte); } catch (e) { res.erreurs.push(t("impJsonInvalide")); return res; }
    if (o === null || typeof o !== "object" || Array.isArray(o)) { res.erreurs.push(t("impPasPatrimoine")); return res; }
    if (o.app !== undefined && o.app !== "patrimoine") { res.erreurs.push(t("impAutreApp")); return res; }
    if (o.app === "patrimoine") {
      if (o.contenu === null || typeof o.contenu !== "object" || Array.isArray(o.contenu)) { res.erreurs.push(t("impEnveloppe")); return res; }
      contenu = o.contenu; res.exporteLe = typeof o.exporteLe === "string" ? o.exporteLe : null;
      if (typeof o.controle === "string" && o.controle.toLowerCase() !== controle(contenu)) res.avertissements.push(t("impControleKo"));
    } else {   // export sans enveloppe : toléré s'il contient comptes et relevés (ou ancien format : relevés seuls)
      contenu = o;
      var ancien = typeof o.schemaVersion !== "number" && Array.isArray(o.snapshots);
      if (!ancien && !(Array.isArray(o.comptes) && Array.isArray(o.snapshots))) { res.erreurs.push(t("impPasPatrimoine")); return res; }
    }
    var copie = JSON.parse(JSON.stringify(contenu));
    // 7A : appareil exportateur (lu AVANT la migration, qui en fabriquerait un au hasard) ; un export d'avant la v4 n'a ni appareil ni dates de modification
    res.v3 = typeof copie.schemaVersion !== "number" || copie.schemaVersion < 4;
    if (!res.v3) {
      var pr = copie.profil || {};
      res.appareilId = typeof o.appareilId === "string" && o.appareilId ? o.appareilId : (typeof pr.appareilId === "string" ? pr.appareilId : null);
      res.appareilNom = typeof o.appareilNom === "string" && o.appareilNom ? o.appareilNom : (typeof pr.appareilNom === "string" ? pr.appareilNom : null);
    }
    try {
      if (typeof copie.schemaVersion !== "number" && Array.isArray(copie.snapshots)) copie = P.store.depuisAncien(copie);
      copie = P.store.migrer(copie);   // version supérieure : refusée ; inférieure : migrée
    } catch (e) { res.erreurs.push(e && e.message ? e.message : t("erreurImport")); return res; }
    var err = P.valid.etat(copie);
    if (err.length) { res.erreurs = err; return res; }
    try { res.etat = P.store.completer(copie); } catch (e2) { res.erreurs.push(t("impPasPatrimoine")); }
    return res;
  }

  // ---------- Résumé chiffré d'un état (pour le récapitulatif avant remplacement) ----------
  function resume(d) {
    var s = P.calc.snaps(d), der = s[s.length - 1], ref = P.calc.deviseRef(d.profil);
    return { nom: d.profil && d.profil.nom || "", supports: d.comptes.length, releves: s.length, debut: s.length ? s[0].date : null, fin: der ? der.date : null,
      mouvements: d.mouvements.length, revenus: d.revenus.length, ref: ref,
      patrimoine: der ? P.calc.totaux(d, der, d.profil.avecMateriel).patrimoine : null };
  }

  // ---------- Stockage des copies de sécurité (1 niveau) ----------
  function lireCle(cle) { try { return localStorage.getItem(cle); } catch (e) { return null; } }
  function copieExiste() { return !!lireCle(CLE_AVANT); }

  // ---------- Export ----------
  function nomFichier(maintenant) {
    var p = function (n) { return String(n).padStart(2, "0"); }, m = maintenant || new Date();
    return "patrimoine_" + m.getFullYear() + "-" + p(m.getMonth() + 1) + "-" + p(m.getDate()) + "_" + p(m.getHours()) + p(m.getMinutes()) + ".json";
  }
  function telecharger(texte, nom, mime) {
    var lien = document.createElement("a"), url = URL.createObjectURL(new Blob([texte], { type: mime }));
    lien.href = url; lien.download = nom; document.body.appendChild(lien); lien.click(); lien.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  // Contenu du fichier de sauvegarde, tel qu'il sera après l'enregistrement de la date de sauvegarde (copie : rien n'est modifié)
  function texteExport(d, iso) {
    var c = JSON.parse(JSON.stringify(d)); c.profil.derniereSauvegarde = iso; c.profil.modifsDepuisSauvegarde = 0;
    return JSON.stringify(enveloppe(c, iso), null, 2);
  }
  // Hors commit : l'enregistrement de la date de sauvegarde n'est pas annulable
  function marquer(E, iso) {
    var p = E.d.profil; p.derniereSauvegarde = iso; p.modifsDepuisSauvegarde = 0;
    P.store.sauver(E.d);
    try { localStorage.removeItem(CLE_RAPPEL); } catch (e) {}
    P.ui.tout(E); P.ui.toast(t("sauvegardeOk"), false);
  }
  function exporter(E) {
    var maintenant = new Date(), iso = maintenant.toISOString();
    telecharger(texteExport(E.d, iso), nomFichier(maintenant), "application/json");
    marquer(E, iso);
  }

  // ---------- Import ----------
  function dateHeure(iso) { try { return new Date(iso).toLocaleString(F.loc(), { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return iso; } }
  function periode(r) { return r.releves ? r.releves + " (" + F.date(r.debut) + " → " + F.date(r.fin) + ")" : "0"; }
  function refus(erreurs) {
    var max = 15, li = erreurs.slice(0, max).map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("");
    if (erreurs.length > max) li += "<li>" + esc(t("impEtAutres", { n: erreurs.length - max })) + "</li>";
    P.modales.ouvrir({ titre: t("impRefuseTitre"), texte: esc(t("impRefuseTexte")), corps: '<ul class="liste-err">' + li + "</ul>" });
  }
  function ligne(lib, a, b) { return "<tr><th>" + esc(lib) + "</th><td>" + esc(a) + "</td><td>" + esc(b) + "</td></tr>"; }
  function recapitulatif(E, a) { if (P.fusionUi) P.fusionUi.ouvrir(E, a); else recapRemplacer(E, a); }
  function recapRemplacer(E, a) {
    P.modales.ouvrir({ titre: t("impRecapTitre"), large: true, corps: corpsRemplacement(E, a), ok: t("impRemplacer"), sec: { label: t("annulerImport"), fn: P.modales.fermer },
      onOk: function () { return remplacer(E, a.etat); } });
  }
  function corpsRemplacement(E, a) {
    var n = resume(a.etat), c = resume(E.d), vide = E.d.comptes.length === 0 && E.d.snapshots.length === 0;
    var pat = function (r) { return r.patrimoine == null ? "—" : F.gros(r.patrimoine, r.ref); };
    var corps = (a.avertissements.length ? '<div class="bandeau">' + a.avertissements.map(esc).join("<br>") + "</div>" : "") +
      '<table class="recap"><thead><tr><th></th><th>' + esc(t("impFichier")) + "</th><th>" + esc(t("impActuel")) + "</th></tr></thead><tbody>" +
      ligne(t("impProfil"), n.nom || "—", vide ? "—" : c.nom || "—") +
      ligne(t("impExporteLe"), a.exporteLe ? dateHeure(a.exporteLe) : "—", "") +
      ligne(t("impSupports"), n.supports, vide ? "—" : c.supports) +
      ligne(t("impReleves"), periode(n), vide ? "—" : periode(c)) +
      ligne(t("impMouvements"), n.mouvements, vide ? "—" : c.mouvements) +
      ligne(t("rvTitre"), n.revenus, vide ? "—" : c.revenus) +
      ligne(t("impPatrimoine"), pat(n), vide ? "—" : pat(c)) + "</tbody></table>" +
      '<p class="discret" style="margin:0">' + esc(t("impRemplaceTexte")) + "</p>";
    return corps;
  }
  // Remplacement complet (pas de fusion) : copie de l'état actuel, puis commit annulable
  function remplacer(E, etat) {
    var avant = JSON.stringify(E.d);
    try { localStorage.setItem(CLE_AVANT, avant); } catch (e) { return t("impCopieImpossible"); }
    etat.profil.modifsDepuisSauvegarde = 0;
    P.store.commit(function () { return { etat: etat, raz: true }; });
    if (P.bienvenue) P.bienvenue.fermer(E);
    P.ui.tout(E); P.ui.toast(t("importeOk"), true, { txt: t("restaurerPrec"), act: "restaurer" });
  }
  function importerTexte(E, texte) { var a = analyser(texte); if (a.erreurs.length) refus(a.erreurs); else recapitulatif(E, a); }
  function importerFichier(E, fichier) {
    var r = new FileReader();
    r.onload = function () { importerTexte(E, String(r.result)); };
    r.onerror = function () { refus([t("impLectureImpossible")]); };
    r.readAsText(fichier);
  }
  // Rétablit la copie « avant import » (valable même après rechargement)
  function restaurer(E) {
    var txt = lireCle(CLE_AVANT); if (!txt) return;
    var etat; try { etat = P.store.lire(txt); } catch (e) { refus([e && e.message ? e.message : t("impPasPatrimoine")]); return; }
    P.store.commit(function () { return { etat: etat, raz: true }; });
    try { localStorage.removeItem(CLE_AVANT); } catch (e2) {}
    P.ui.tout(E); P.ui.toast(t("restaureOk"), false);
  }

  // ---------- Rappel de sauvegarde (bandeau bas) et informations du menu ----------
  function aujourdhuiLocal() { return F.aujourdhui(); }
  function joursDepuis(iso) { return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000); }
  // Bandeau visible : délai dépassé (ou jamais sauvegardé) ET au moins une modification, sauf si fermé aujourd'hui
  function rappelDu(p, ferme) {
    var delai = p.rappelSauvegardeJours; if (!(delai > 0) || !(p.modifsDepuisSauvegarde >= 1) || ferme === aujourdhuiLocal()) return false;
    return !p.derniereSauvegarde || joursDepuis(p.derniereSauvegarde) >= delai;
  }
  function rendre(E) {
    var p = E.d.profil, $ = function (id) { return document.getElementById(id); }, ban = $("banSauv"), info = $("menuSauv"), btn = $("btnRestaurer");
    if (ban) {
      var vu = !E.accueil && rappelDu(p, lireCle(CLE_RAPPEL));
      ban.hidden = !vu;
      ban.innerHTML = vu ? "<span>" + esc(p.derniereSauvegarde ? t("sauvRappelJours", { n: joursDepuis(p.derniereSauvegarde) }) : t("sauvRappelJamais")) + '</span><span><button class="btn mini" data-act="export">' + esc(t("exporterCourt")) +
        '</button> <button class="btn mini" data-act="sauvFermer" aria-label="' + esc(t("fermer")) + '">✕</button></span>' : "";
    }
    if (info) info.textContent = t("sauvDerniere", { d: p.derniereSauvegarde ? dateHeure(p.derniereSauvegarde) : t("sauvJamais") }) + " · " + t("sauvModifs", { n: p.modifsDepuisSauvegarde || 0 });
    if (btn) btn.hidden = !copieExiste();
    if (P.fusionUi) P.fusionUi.rendre(E);   // 7A : nom de l'appareil et dernière fusion dans le menu
  }
  function fermerRappel(E) { try { localStorage.setItem(CLE_RAPPEL, aujourdhuiLocal()); } catch (e) {} rendre(E); }

  return { crc32: crc32, controle: controle, enveloppe: enveloppe, analyser: analyser, resume: resume, rappelDu: rappelDu, nomFichier: nomFichier, telecharger: telecharger,
    exporter: exporter, texteExport: texteExport, marquer: marquer, importerFichier: importerFichier, importerTexte: importerTexte, restaurer: restaurer, rendre: rendre, fermerRappel: fermerRappel, copieExiste: copieExiste,
    CLE_AVANT: CLE_AVANT, remplacer: remplacer, corpsRemplacement: corpsRemplacement, dateHeure: dateHeure, refus: refus };
})();
