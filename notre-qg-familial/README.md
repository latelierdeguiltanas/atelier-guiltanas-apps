# Notre QG familial

Application personnelle de coordination du foyer. **Code de démonstration public, dans un dossier autonome.** Les données réelles resteront privées dans une instance distincte. Nom de travail : Notre QG familial.

## État de la version 0.2.0

Prototype local de démonstration public, sans compte, sans serveur, sans synchronisation. Une copie autonome personnelle peut être créée hors GitHub : sans réseau, sans stockage automatique, avec export manuel non chiffré. Ne jamais déposer cette copie dans le dépôt. Ne pas utiliser pour des données réelles : le stockage local et les sauvegardes JSON sont en clair. Les exemples sont entièrement fictifs, et aucun membre réel du foyer n'est renseigné.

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

Ouvrir http://localhost:8080. Ne pas exposer ce serveur de développement à Internet. Cliquer sur « Charger les exemples » pour explorer des données fictives. Les données restent dans le navigateur. La PWA n'a pas encore été testée sur Android réel.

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
