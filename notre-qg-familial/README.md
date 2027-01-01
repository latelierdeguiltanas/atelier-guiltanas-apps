# Notre QG familial

Application personnelle de coordination du foyer. **Code de démonstration public, dans un dossier autonome.** Les données réelles resteront privées dans une instance distincte. Nom de travail : Notre QG familial.

## État de la version 0.3.0

Démonstration publique préremplie d'exemples entièrement fictifs, avec interface claire mobile. Le bouton « Ma vraie famille » permet d'initialiser un coffre local à partir d'un fichier JSON privé conservé hors dépôt, ou de restaurer un export chiffré. La phrase secrète reste sur l'appareil : PBKDF2-SHA-256 (600 000 itérations), sel aléatoire et AES-GCM-256 à IV aléatoire. Le coffre est verrouillé au rechargement. Les modifications sont enregistrées automatiquement sous forme chiffrée, les exports du coffre sont chiffrés. Pas de transmission de données, pas de compte, pas de synchronisation. Ne jamais déposer de fichier familial réel dans le dépôt. La démo et ses exports restent fictifs.

**Limites** : protection au repos seulement, pas une authentification serveur ni une protection contre un script malveillant sur la même origine, une extension, un appareil compromis ou un navigateur ouvert. Conserver une sauvegarde chiffrée et la phrase secrète, ne pas stocker de données médicales détaillées. La suppression des données navigateur efface le coffre.

- Accueil quotidien, semaine rapide, profils familiaux personnalisables et agendas individuels, accès direct aux tâches et aux séjours.
- Agenda jour/semaine/mois/année, calendriers personnalisables et filtrables, création/édition/suppression, rendez-vous multijours, statuts, récurrences et modification d'une occurrence.
- Réservations intégrées à l'agenda sans double saisie ; montants en centimes, état de confirmation, solde, échéance.
- Listes de tâches attribuables à des catégories locales et notes.
- Sauvegarde/restauration JSON local, contrôle de structure, icônes et manifeste PWA, service worker de mise en cache du code.
- **Pas encore livré** : authentification, invitations, synchronisation entre appareils, notifications système, vraie confidentialité par membre, documents, import ICS, tests Android réels, déploiement privé de l'instance réelle.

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

Node 20+ ; aucun paquet tiers nécessaire pour le code ni les tests unitaires. Pour le parcours Chromium, installer Playwright dans un environnement de test : `npm install --no-save --ignore-scripts playwright@1.62.1`, puis `npx playwright install chromium` et `npm run test:browser`. La CI dédiée distingue les tests unitaires des tests navigateur, sans déploiement volontaire.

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
