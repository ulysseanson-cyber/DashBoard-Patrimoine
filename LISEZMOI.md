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

## Saisir et mettre à jour (« + Saisir »)
Une seule feuille **« Mettre à jour »** sert à tout : nouvelle valeur d'un support, versement / retrait, ou les deux d'un coup.
- **PC** : bouton **« + Saisir »** en haut → *Mettre à jour une valeur*, *Versement / retrait*, puis *Ajouter un support*. **Téléphone** : bouton rond **« + »** en bas à droite (mêmes choix). Tant qu'aucun support n'existe, seul « Ajouter un support » est proposé, en grand.
- **Directement depuis le détail** : clique sur le montant d'un support (crayon au survol ; toujours visible sur téléphone) ou ouvre son menu **⋯ → Mettre à jour la valeur**. Dans un portefeuille « par lignes », clique sur le **cours** d'une ligne pour le modifier sur place (Entrée valide, Échap annule) : la valeur du compte est recalculée.
- Dans la feuille, l'**aperçu** montre la valeur avant → après (en € et en %), le total versé, la plus-value et le patrimoine global. Les alertes (retrait supérieur à la valeur, variation > 30 %, opération identique le même jour) **n'empêchent pas** de valider ; une date future, un support clôturé ou un nombre invalide, si.
- **Valider** enregistre et ferme ; **Valider et suivant** garde la date et revient au choix du support. Entrée valide, Échap ferme, « 1 234,56 » est accepté. Après la saisie, **Annuler** (message en bas) défait l'opération en un geste.
- Un **versement** augmente la valeur *et* le total versé : la plus-value ne bouge pas. Une **nouvelle valeur seule** n'enregistre qu'un relevé (aucun mouvement).

## Types de supports, suivi à part et devise native
- **Trois familles** : *Épargne*, *Placements* et *Biens personnels* (voiture, vélo, informatique, équipement, bijou / montre…). Le catalogue des placements propose aussi *Superannuation (Australie)* et *Retraite / PER*.
- **Suivi à part** : dans « Ajouter un support » ou « Modifier le support », choisis **« Compté dans le patrimoine »** ou **« Suivi à part, non compté »** (avec un motif facultatif). Un support suivi à part n'entre dans aucun total, camembert, répartition ni objectif « total » ; il apparaît dans la carte **« Autre / suivi à part »** et dans le tableau avec une pastille **« hors total »**, en devise d'origine avec son équivalent converti. Tous les gestes habituels restent possibles (mettre à jour la valeur, modifier, clôturer, supprimer).
- **Biens personnels** : prix d'achat, date (ou seulement l'année) d'achat, valeur estimée, note. L'appli affiche l'**écart depuis l'achat** (en € et en %) et la durée de détention, jamais une « plus-value ». La case **« avec biens personnels »** décide si les biens comptent dans le patrimoine.
- **Devise native** : un support peut être tenu dans sa devise (ex. Crypto en USD). Dans « Modifier le support », changer la devise lance un assistant : valeurs passées converties au taux actuel, aperçu avant / après, confirmation, annulable d'un geste ; les mouvements gardent leur devise d'origine. Si le taux manque, l'assistant renvoie vers **Réglages → Devises**. Dans la feuille « Mettre à jour », tu tapes dans la devise du support (équivalent en € affiché) ou tu choisis **« Saisir en : EUR »**.
- Le total versé et la plus-value d'un support en devise étrangère sont des **estimations** : elles dépendent du taux fixe que tu renseignes. Un bandeau te prévient quand un taux utilisé a plus de 60 jours.
- Les données d'une version antérieure sont migrées automatiquement (les lignes « hors total » deviennent de vrais supports, rien n'est perdu).

## Objectif global, échéance, partage et navigateurs intégrés (v1.0.5)
- **Objectif global indépendant de la vue** : dans « Objectif global », coche ce que l'objectif compte (*Épargne*, *Placements*, *Biens personnels*). Titre de la carte : « Objectif — Patrimoine complet » (trois cases) ou « Objectif — Épargne + Placements », etc. La valeur et la barre ne bougent **jamais** quand tu coches ou décoches « avec biens personnels » : cette case ne change que le montant de « Patrimoine brut » (le sous-titre gris indique « avec » ou « hors biens personnels »). Les supports « suivi à part » ne sont jamais comptés.
- **Affichage selon l'échéance** : à 31 jours ou moins, l'appli écrit « Reste X € à réunir d'ici le JJ/MM/AAAA (dans N jours) » et, à partir de 7 jours, « ≈ Y € / semaine » (pas de bascule Mensuel | Annuel). Entre 1 et 12 mois : cadence mensuelle, bouton Annuel grisé. À 12 mois ou plus : bascule Mensuel | Annuel active. Une ligne « À ton rythme actuel (X €/mois) : atteint vers … » (ou « objectif non atteint » si le rythme est de 0) remplace l'ancienne date « Atteint vers ».
- **Partager la sauvegarde** (téléphone) : menu ⋯ → *Partager la sauvegarde*. Si le partage est refusé, le fichier est téléchargé à la place avec un message et des « détails techniques » dépliables ; refermer la feuille de partage n'affiche rien.
- **Navigateur d'une autre appli** (Instagram, Facebook, TikTok, Snapchat, LinkedIn, Line, WeChat, Messenger) : un bandeau prévient que l'installation et la mémoire des données peuvent ne pas fonctionner, avec « Copier le lien ». Ouvre le lien dans Safari (iPhone) ou Chrome (Android). Une confirmation est demandée avant la première saisie.
- Les données d'une version antérieure sont migrées automatiquement (format 6 : le périmètre de l'objectif global devient un choix de familles).

## Sauvegarder et restaurer
- Menu **⋯ → Exporter (sauvegarde JSON)** : télécharge un fichier `patrimoine_AAAA-MM-JJ_HHMM.json` (avec une somme de contrôle). Garde-le dans un endroit sûr (clé USB, cloud perso).
- Menu **⋯ → Importer** : choisis le fichier. L'application contrôle le fichier, te montre un **récapitulatif** (profil, nombre de supports, période, patrimoine…) comparé à tes données actuelles, puis te demande de confirmer. **L'import remplace tout** (pas de fusion).
- Juste avant un import, une copie de ton état actuel est gardée : **⋯ → Restaurer l'état précédent** (disponible même après un rechargement, tant que la copie existe).
- Un **rappel** discret apparaît en bas quand ta dernière sauvegarde est ancienne et que tu as modifié des données (délai réglable dans **Réglages**, 30 jours par défaut, ou désactivé).
- Menu **⋯ → Exporter en CSV** : 5 tableaux (supports actuels, historique, mouvements, lignes de portefeuille, revenus) pour Excel ou Google Sheets. Choisis « Excel FR » (séparateur `;`, virgule décimale) ou « International » (séparateur `,`, point décimal).

## Utiliser plusieurs appareils (fusion)

Tes données restent sur chaque appareil. Pour les rapprocher : **⋯ → Exporter** sur le premier appareil, puis **⋯ → Importer** sur l'autre et choisir **Fusionner avec mes données**. Avant d'appliquer, l'appli liste ce qui sera ajouté, modifié, supprimé, et les conflits éventuels (un élément modifié des deux côtés sans qu'on sache lequel est le plus récent : tu choisis « Garder la mienne » ou « Garder l'importée »).

- Rien n'est perdu en silence : tout passe par une copie de sécurité (⋯ → Restaurer) et le bouton **Annuler** remet l'état d'avant en un geste.
- **Remplacer mes données** reste disponible (comportement d'avant : le fichier remplace tout).
- La langue, le thème et l'affichage des centimes restent propres à chaque appareil ; ils ne sont jamais modifiés par une fusion.
- **⋯ → Appareil** permet de nommer l'appareil (« Android · Chrome » par défaut) ; ce nom apparaît dans les exports et dans « Dernière fusion : avec … ».
- Un export d'une ancienne version est accepté, mais ses dates de modification sont inconnues : les différences sont alors traitées comme des conflits.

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
