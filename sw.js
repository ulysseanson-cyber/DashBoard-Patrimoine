/* sw.js — service worker : fait fonctionner l'appli hors-ligne.
   - Install : précache la liste FICHIERS (jamais prive/, tests/, outils/). Cette liste est régénérée par
     `python3 outils/verifier_pwa.py --corriger` et par outils/preparer_partage.py : ne la modifie pas à la main.
   - Activate : supprime les anciens caches « patrimoine-v… ».
   - Fetch : GET de même origine → cache d'abord, sinon réseau ; navigation → index.html en dernier recours.
     Jamais de mise en cache d'une réponse d'une autre origine. Ce fichier ne touche jamais au localStorage.
   - Mise à jour : la nouvelle version attend (« waiting ») ; elle ne s'active qu'après le message SKIP_WAITING envoyé par l'appli. */
importScripts("js/version.js");

const NOM_CACHE = "patrimoine-v" + APP_VERSION;
/*FICHIERS:DEBUT*/
const FICHIERS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/base.css",
  "css/components.css",
  "css/mobile.css",
  "css/tokens.css",
  "data/exemple.js",
  "icons/apple-touch-icon.png",
  "icons/favicon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "js/app.js",
  "js/bienvenue.js",
  "js/calc.js",
  "js/charts.js",
  "js/cible.js",
  "js/config.js",
  "js/csv.js",
  "js/devise.js",
  "js/format.js",
  "js/fusion-ui.js",
  "js/fusion.js",
  "js/i18n.js",
  "js/lignes.js",
  "js/maj.js",
  "js/mobile.js",
  "js/modales-revenus.js",
  "js/modales.js",
  "js/navigateur.js",
  "js/objectifs.js",
  "js/partage.js",
  "js/pwa.js",
  "js/rappel.js",
  "js/reglages.js",
  "js/revenus.js",
  "js/saisie-ui.js",
  "js/saisie.js",
  "js/sauvegarde.js",
  "js/store.js",
  "js/ui.js",
  "js/validation.js",
  "js/version.js",
  "lib/chart.umd.min.js"
];
/*FICHIERS:FIN*/

self.addEventListener("install", function (ev) {
  ev.waitUntil((async function () {
    const cache = await caches.open(NOM_CACHE);
    for (const f of FICHIERS) {
      const rep = await fetch(new Request(f, { cache: "reload" }));   // jamais depuis le cache HTTP du navigateur
      if (!rep.ok || rep.type !== "basic") throw new Error("précache impossible : " + f);
      await cache.put(new Request(f), rep);
    }
  })());
});

self.addEventListener("activate", function (ev) {
  ev.waitUntil((async function () {
    for (const nom of await caches.keys()) {
      if (nom.indexOf("patrimoine-v") === 0 && nom !== NOM_CACHE) await caches.delete(nom);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("message", function (ev) {
  const d = ev.data;
  if (d === "SKIP_WAITING" || (d && d.type === "SKIP_WAITING")) self.skipWaiting();
});

self.addEventListener("fetch", function (ev) {
  const req = ev.request;
  if (req.method !== "GET") return;
  if (new URL(req.url).origin !== self.location.origin) return;   // autre origine : on ne touche à rien, rien n'est mis en cache
  ev.respondWith((async function () {
    const cache = await caches.open(NOM_CACHE);
    const trouve = await cache.match(req, { ignoreSearch: true });
    if (trouve) return trouve;
    try {
      return await fetch(req);
    } catch (e) {
      if (req.mode === "navigate") {
        const accueil = await cache.match("index.html");
        if (accueil) return accueil;
      }
      return Response.error();
    }
  })());
});
