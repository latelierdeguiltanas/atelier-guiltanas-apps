# Notre QG familial

Application personnelle de coordination du foyer. **Code de démonstration public, dans un dossier autonome.** Les données réelles resteront privées dans une instance distincte. Nom de travail : Notre QG familial.

## État de la version 0.9.0

**Installation PWA.** Depuis l’accueil ou Famille, bouton Installer : invitation du navigateur si disponible, instructions Android/Chrome, Safari iOS et PC sinon. Le QG installé ouvre le même espace familial mémorisé sur le même profil navigateur. Un seul lien privé partagé, à utiliser une fois par appareil ; l’effacement des données ou un verrouillage impose une réouverture. Aucun nouveau compte requis.

**Services pour les vacances uniquement.** Dans Sorties, annuaire par pays et destination préremplie depuis la réservation, téléphones directs, cartes, sites sources, procédures et liens de recherche locaux. Contacts publics vérifiés dans la région de Tarragone / Reus / Montblanc ; ailleurs, annuaires officiels et recherche ciblée sans résultats inventés. Le taxi ordinaire n’est pas assimilé à un transport conventionné. Aucun suivi de santé, séance, dossier, analyse ni document médical prévu.

**TimeTree et migration.** TimeTree indique que l’export n’est pas disponible et que son ancienne API est arrêtée ; une intégration MCP a été annoncée pour début 2027 (non disponible via notre QG à ce stade). La page Importer un agenda permet une demande d’export au support et l’import local d’un fichier iCalendar .ics obtenu par ailleurs, avec destination, aperçu, sélection, notes facultatives et dédoublonnage par agenda. Horaires convertis en Europe/Paris, journées entières et répétitions simples supportées ; les répétitions complexes ou exceptions sont signalées et exclues. Aucune connexion directe à TimeTree, aucune saisie automatique d’événements médicaux.

**Scanner une liste de courses.** Dans À faire, photographier une liste imprimée ou manuscrite lisible, ou importer une image. Tesseract.js (6.0.1, langue française) s’exécute dans le navigateur avec le moteur, le worker et les données de langue servis par le site ; aucune photo n’est envoyée par l’application vers Supabase ou un service OCR. Prévisualisation, rotation, progression et correction dans un champ à raison d’un article par ligne. Les doublons identiques encore à acheter sont ignorés (y compris casse et accents), les articles terminés peuvent être ajoutés de nouveau. La confirmation crée de vraies tâches non cochées en liste Courses, enregistrées et synchronisées comme les autres tâches. Le moteur OCR classique est moins fiable sur l’écriture cursive et la photo floue ; une relecture est indispensable. Aucun service payant ni compte supplémentaire.

Les actifs OCR sont préparés par `bash scripts/prepare-ocr.sh` (paquets npm épinglés, sans scripts de cycle de vie) à la publication et en recette navigateur ; premier usage en ligne recommandé. Seuls les actifs publics générés sont publiés, jamais une photo.

Synchronisation familiale optionnelle via un projet Supabase dédié : invitation privée fragment `#sync=v1.…`, données AES-GCM-256 chiffrées dans le navigateur, clé de chiffrement distincte du jeton d’accès, enregistrement local hors connexion et rapprochement à trois versions. Actualisation automatique lorsque l’application est ouverte, toutes les 10 secondes environ. Les changements incompatibles nécessitent un choix explicite. L’ancienne invitation locale et la démonstration restent disponibles. Ajouts express sur l’accueil : course, tâche, événement et idée.

Le lien de partage donne lecture et écriture à quiconque le possède. Pas de comptes individuels ni de révocation par appareil. Pas de notifications hors application. La sécurité dépend du code servi par GitHub Pages et du navigateur : les autres applications du même origin ne sont pas isolées. Pour des documents médicaux ou d’identité, une isolation d’origine et une authentification indépendante sont nécessaires.

Budgets facultatifs par événement et frais additionnels des réservations : catégories, montants prévus et payés en centimes, inconnues distinctes de zéro, reste à payer et dépassement. Les séjours de voyage contigus sont regroupés automatiquement (même date ou lendemain), les événements explicitement rattachés sont comptés une seule fois dans le séjour, par occurrence réelle pour les récurrences. Les réservations annulées et événements annulés sont exclus des totaux. Pas de montant réel inventé.

Les événements peuvent concerner plusieurs membres (identifiants de profil stables). La catégorie reste distincte. Sélection visuelle, raccourcis « Toute la famille », badges sur le mois, la semaine, le jour et les listes, filtres individuels, exceptions de récurrence et détection de chevauchements par personne. Les anciens agendas personnels gardent leur association implicite ; une ancienne catégorie ne reçoit pas de participants inventés.

Une invitation personnelle au format fragment `#qg=v1.…` permet d’ouvrir directement un foyer privé. Le contenu compressé est chiffré AES-GCM ; le fragment comprend aussi sa clé et constitue donc un accès à garder strictement privé. Aucun de ces éléments ne figure dans le dépôt. Le fragment est retiré immédiatement de l’URL. Un coffre existant est ouvert avec la clé correspondante, jamais réinitialisé. La clé WebCrypto non exportable mémorisée dans IndexedDB sur invitation permet l’ouverture automatique de l’adresse normale ; verrouiller retire cette possibilité. Une personne utilisant le navigateur déverrouillé ou un script disposant du même origin pourrait accéder aux données. Ce premier type d’invitation reste local ; le nouveau lien partagé ajoute la synchronisation.

Interface familiale colorée : cartes de personnes avec prénom, rôle et âge déclaré facultatif ; couleurs des calendriers, pictogrammes associés aux catégories, grands raccourcis et navigation explicite. La vue « Voir avec les enfants » présente aujourd'hui et demain, ainsi que le prochain séjour, sans modifier les données ni afficher le budget. Elle filtre les calendriers famille, enfants, anniversaires et voyages (ce n'est pas une protection d'accès ; ne pas diffuser d'informations sensibles dans ces calendriers).

La démonstration publique est préremplie d'exemples entièrement fictifs. « Ma vraie famille » initialise un coffre local avec un fichier JSON privé conservé hors dépôt ou une sauvegarde chiffrée. Les personnes déjà importées peuvent être actualisées dans Famille avec le fichier corrigé ; seuls les profils existants correspondants et leurs calendriers sont mis à jour. Les événements, réservations, tâches, notes et autres profils restent intacts.

**Sécurité et limites :** PBKDF2-SHA-256 (600 000 itérations), sel aléatoire et AES-GCM-256 à IV aléatoire. La phrase secrète reste sur l'appareil, le coffre est verrouillé au rechargement, modifications et exports du coffre chiffrés. Protection au repos du coffre local ; le partage chiffre également les instantanés avant transmission. Aucun audit indépendant. Ne jamais déposer de fichier familial réel dans le dépôt. La suppression des données navigateur efface le coffre. Conserver une sauvegarde chiffrée et la phrase secrète. Les âges affichés sont déclarés, pas calculés à partir de dates de naissance inconnues.

- Accueil quotidien, semaine rapide, profils familiaux personnalisables et agendas individuels, accès direct aux tâches et aux séjours.
- Agenda jour/semaine/mois/année, calendriers personnalisables et filtrables, création/édition/suppression, rendez-vous multijours, statuts, récurrences et modification d'une occurrence.
- Réservations intégrées à l'agenda sans double saisie ; montants en centimes, état de confirmation, solde, échéance.
- Listes de tâches attribuables à des catégories locales et notes.
- Sauvegarde/restauration JSON local, contrôle de structure, icônes et manifeste PWA, service worker de mise en cache du code.
- **Pas encore livré** : comptes individuels, notifications système, vraie confidentialité par membre, documents, import direct TimeTree, tests Android réels, déploiement privé de l'instance réelle.

## Essayer sur un ordinateur

À partir du dossier :

```sh
python3 -m http.server 8080
```

Ouvrir http://localhost:8080. Ne pas exposer ce serveur de développement à Internet. Un planning fictif est chargé automatiquement. Les données restent dans le navigateur. La PWA n'a pas encore été testée sur Android réel.

## Tests

```sh
npm test
```

**Recette V0.1 GitHub Actions : 21 tests unitaires et 10 parcours navigateur réussis** ([preuve](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/53127379360)).

Node 20+ ; les tests unitaires ne nécessitent pas de paquet tiers. Le moteur OCR est préparé avant la recette navigateur via bash scripts/prepare-ocr.sh. Pour le parcours Chromium, installer Playwright dans un environnement de test : `npm install --no-save --ignore-scripts playwright@1.62.1`, puis `npx playwright install chromium` et `npm run test:browser`. La CI dédiée distingue les tests unitaires des tests navigateur, sans déploiement volontaire.

## Pilotage

- [Vision et périmètre](docs/VISION.md)
- [Suivi GitHub et tickets (23)](docs/GITHUB_TRACKING.md)
- [Feuille de route et critères d'acceptation](docs/ROADMAP.md)
- [Tickets prêts pour GitHub Issues](docs/ISSUES.json)
- [Matrice de tests et preuves](docs/TESTS.md)
- [Architecture et confidentialité](docs/SECURITY.md)
- [Historique de décisions](docs/DECISIONS.md)
- [Changelog](CHANGELOG.md)

Le code de démonstration est public et peut être servi via GitHub Pages. **Ce site n'est pas l'instance familiale sécurisée.** Aucune information personnelle, donnée de santé réelle, capture d'agenda, secret, jeton, sauvegarde ou fichier de production ne doit être commité, y compris dans les issues, les logs et les artefacts de CI. L'instance réelle nécessitera un hébergement authentifié sur une origine distincte, et des contrôles d'accès vérifiés.
