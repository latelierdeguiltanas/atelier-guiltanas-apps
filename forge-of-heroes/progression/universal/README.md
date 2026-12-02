# Moteur général de progression — travail non livré

Objectif demandé : toutes les fiches créées dans Forge, du niveau 2 aux niveaux suivants, sans liste technique de profils admis. Les prérequis, budgets et restrictions du jeu restent applicables.

## État réel

Ce répertoire contient une refonte en construction. Aucun écran de production ne l’utilise. La correction N1 → N2 déjà publiée reste distincte. `allCharactersCertified` et `productionEnabled` restent faux dans les preuves.

La méthode `projectLevel` réutilise les effets sémantiques, permanents et les calculs des voies du moteur de création. Le code est construit depuis le seul `index.html` publié, sans modifier ce fichier. Les projections avant/après permettent de conserver les valeurs de départ, d’ajouter les gains de niveau et d’appliquer les changements de rang sans recopier une liste de bonus par personnage.

Les PV de famille, le demi-PV des achats mixtes, le plafond d’attaque au niveau 10, les gains de CON rétroactifs et les PM des sorts sont pris en compte. Les choix persistants et les capacités accordées restent identifiés par leurs sources.

## Preuves exécutées

- Un parcours humain de chacun des 18 profils présents jusqu’au niveau 12.
- Un parcours de chacune des 95 voies de profil présentes, y compris les cinq voies optionnelles et la variante arbalétrier, jusqu’au rang 5.
- Oracles numériques indépendants : gain rétroactif de CON au niveau 8 et Vigueur au nouveau rang ; arrêt des gains d’attaque après le niveau 10 ; PV au niveau 11 ; PM d’un nouveau sort ; reproductibilité du calcul.

Ces parcours prouvent l’accessibilité des achats et le fonctionnement du calcul sur leurs données de test. Ils ne prouvent pas tous les effets numériques de chaque capacité ni toutes les combinaisons de personnages. Le choix de certaines capacités impose des options légales : ces options sont renseignées par les scénarios de test, elles ne sont pas choisies à la place du joueur en production.

## Travail restant avant livraison générale

1. Brancher le moteur sur le carnet et les fiches, présenter tous les choix requis dans l’interface et vérifier le retour à la fiche.
2. Migrer les sauvegardes existantes en préservant leur historique et les valeurs acquises ; traiter les fiches dépourvues de données complètes de création.
3. Vérifier les 27 voies de peuple, les historiques et leurs capacités accordées, les hybrides et les créations sans profil. Le prototype conserve encore des règles d’accès à généraliser : il ne satisfait donc pas encore l’absence de restrictions techniques demandée.
4. Intégrer et vérifier les voies de prestige, leurs prérequis et leurs effets. Les catalogues existants ne sont pas à eux seuls une intégration de progression.
5. Vérifier les gains permanents, les choix qui évoluent avec le rang, les interactions d’équipement et les compagnons sur les parcours concernés.
6. Rejouer les passages réels dans le navigateur, sauvegarde, rechargement, export et restauration sur un autre appareil.

Aucune certification globale ni publication automatique de ce prototype ne doit être déduite des résultats de test.

## Reproduction

Depuis la racine du dépôt :

```sh
node forge-of-heroes/scripts/build-universal-progression.cjs
node forge-of-heroes/scripts/build-universal-progression.cjs --check
node fiches-personnages/tests/universal-projection-oracles.cjs
node fiches-personnages/tests/universal-progression.cjs
node fiches-personnages/tests/universal-paths.cjs
```

Les deux fichiers générés de données et de moteur ne sont pas suivis dans Git : ils se reconstruisent à l’identique depuis l’index de la révision testée. Les rapports QA précisent leur périmètre et leur statut non publié.
