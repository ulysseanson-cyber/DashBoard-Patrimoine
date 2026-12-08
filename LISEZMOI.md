# Patrimoine — suivi de patrimoine 100 % local

Une petite application pour suivre tes comptes (épargne, investissements, autres biens), tes revenus et tes objectifs.
**Tout reste dans ton navigateur** : aucun serveur, aucun compte, aucune connexion Internet nécessaire.

## Démarrer
1. Décompresse le dossier, puis **double-clique sur `index.html`** (il s'ouvre dans ton navigateur, aucune installation).
2. Au premier lancement, un écran de bienvenue te demande ton nom, la langue (français ou anglais), le thème (sombre, clair ou automatique) et la **devise de référence** (celle des totaux).
3. Choisis ensuite : **Ajouter mon premier support**, **Charger les données d'exemple** (fictives, pour découvrir) ou **Importer une sauvegarde**.

## Où sont tes données ?
Dans le **stockage local de ton navigateur** (`localStorage`), sur cet appareil uniquement. Rien n'est envoyé nulle part.

- **Changer de navigateur, utiliser une fenêtre privée, ou vider les données du site = repartir de zéro.** Ouvre toujours l'application dans le même navigateur, et fais des sauvegardes.
- **Sur iPhone / iPad**, Safari peut purger le stockage d'un site peu utilisé : **exporte régulièrement** une sauvegarde.
- Déplacer ou renommer le dossier peut aussi être vu comme un « autre site » par certains navigateurs : en cas de doute, exporte avant.

## Sauvegarder et restaurer
- Menu **⋯ → Exporter (sauvegarde JSON)** : télécharge un fichier `patrimoine_AAAA-MM-JJ_HHMM.json` (avec une somme de contrôle). Garde-le dans un endroit sûr (clé USB, cloud perso).
- Menu **⋯ → Importer** : choisis le fichier. L'application contrôle le fichier, te montre un **récapitulatif** (profil, nombre de supports, période, patrimoine…) comparé à tes données actuelles, puis te demande de confirmer. **L'import remplace tout** (pas de fusion).
- Juste avant un import, une copie de ton état actuel est gardée : **⋯ → Restaurer l'état précédent** (disponible même après un rechargement, tant que la copie existe).
- Un **rappel** discret apparaît en bas quand ta dernière sauvegarde est ancienne et que tu as modifié des données (délai réglable dans **Réglages**, 30 jours par défaut, ou désactivé).
- Menu **⋯ → Exporter en CSV** : 5 tableaux (supports actuels, historique, mouvements, lignes de portefeuille, revenus) pour Excel ou Google Sheets. Choisis « Excel FR » (séparateur `;`, virgule décimale) ou « International » (séparateur `,`, point décimal).

## Repartir de zéro
- **⋯ → Nouveau profil vierge** : propose d'abord d'exporter, demande de retaper le nom du profil, garde une copie de sécurité, puis revient à l'écran de bienvenue.
- **Réglages → Effacer toutes les données de ce navigateur** : supprime tout, y compris les copies de sécurité (confirmation par saisie).
- Tant que les données d'exemple sont chargées, un bandeau « Données d'exemple (fictives) » avec un bouton **Tout effacer** reste affiché.

## Version installable (téléphone et ordinateur)
Si l'application est publiée à une adresse web en `https://`, elle peut s'installer comme une vraie appli et **fonctionner hors-ligne** :
- **PC (Edge ou Chrome) / Android** : menu ⋯ → **Installer l'application**.
- **iPhone / iPad** : ouvre l'adresse dans Safari → **Partager** → **Sur l'écran d'accueil** (menu ⋯ → *Comment installer*).
- **Tes données restent sur ton appareil.** Une adresse web, un fichier ouvert depuis le disque et l'appli installée sont des mémoires **séparées** : exporte ta sauvegarde (⋯ → Exporter, ou *Partager la sauvegarde* sur téléphone) et importe-la **dans l'appli que tu utiliseras** (sur iPhone : dans l'appli installée, pas dans Safari).
- Réglages → **Stockage** indique si le navigateur garde tes données de façon persistante ; Réglages → **À propos** donne la version et l'état hors-ligne. Exporte régulièrement une sauvegarde.
- Quand une nouvelle version est publiée, un bandeau « Nouvelle version disponible — Recharger » apparaît : tes données ne sont pas touchées.
- Ouvert directement depuis le disque (double-clic sur `index.html`), l'appli fonctionne comme avant, sans installation.

## Sur téléphone (mise en page mobile)
- En dessous de 700 px de large, l'en-tête devient une barre fixe (nom · « MAJ » · menu ⋯). « Ajouter un support » est le bouton rond « + » en bas à droite ; « Mouvement » est dans le menu ⋯.
- La liste des supports devient des cartes : touche une carte pour voir son détail (versé, lignes du portefeuille), touche « ⋯ » pour ses actions.
- Les fenêtres montent du bas de l'écran ; « Valider » reste toujours visible. Les montants se saisissent avec une virgule ou un point.
- Les infobulles des graphiques s'affichent en touchant le graphique.

## Confidentialité
- Aucune donnée ne quitte ton appareil : pas de serveur, pas de statistiques, pas de police ou de script chargés depuis Internet (le dossier ne contient aucune adresse http(s) : on peut le vérifier avec un script, `outils/verifier_reseau.py`, présent dans la version complète du projet).
- Les fichiers que tu exportes ne sont pas chiffrés : protège-les comme n'importe quel document financier.
- Les taux de change sont **saisis par toi** (Réglages → Devises et taux) ; l'application n'en télécharge aucun.

## Limites
- Les prix des placements ne sont pas mis à jour automatiquement : tu saisis les valeurs (mise à jour mensuelle guidée).
- Pas de synchronisation entre appareils : on exporte d'un côté, on importe de l'autre.
- Pas de code PIN ; pas de synchronisation automatique (voir plus haut).
- Outil de suivi personnel : ce n'est ni un conseil financier, ni un document comptable.
