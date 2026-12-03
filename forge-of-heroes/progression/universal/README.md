# Progression des fiches personnelles

L’écran `fiches-personnages/progression/` permet de préparer, contrôler et sauvegarder chaque niveau, puis de revenir à la fiche ou de préparer immédiatement le suivant. Le point d’entrée habituel de la fiche et celui du héros Forge ouvrent ce même parcours.

Le moteur est construit depuis la source de création publiée sans modifier `forge-of-heroes/index.html`. Les projections avant/après conservent les valeurs acquises, appliquent les achats et calculent les gains de niveau. Les choix sont demandés au joueur, conservés dans le carnet, rejoués après rechargement et exportables avec le personnage. Les données de partie, notes et inventaire sont préservées. Une révision concurrente interdit l’écrasement.

## Vérifications

La suite `chain-levels.yml` vérifie six gains successifs jusqu’au niveau 7 : 468 couples profil/peuple, 306 hybrides ordonnés et 22 parcours réels au clic sur écran mobile, dont 18 créations N1 par les contrôles de Forge. Les scénarios complémentaires couvrent les historiques, des créations sans profil, les quatre archétypes du groupe et la récupération de fiches anciennes. Les anciens carnets gardent leur version de calcul ; les nouvelles validations prennent aussi en compte le déplacement permanent. Le loup alpha et ses gains sont affichés dans la fiche. Les références de campagne sont des copies locales importées dans les fiches personnelles ; ces tests ne modifient pas le serveur des campagnes.

La suite de calcul vérifie séparément les gains rétroactifs de CON, les attaques après le niveau 10, les ressources et la reproductibilité. Les parcours des 95 voies jusqu’au rang 5 vérifient leur accessibilité, pas l’ensemble des effets de toutes les combinaisons.

## Limites du périmètre validé

Ces preuves ne constituent pas une certification universelle de chaque pouvoir. Les voies de prestige et l’ensemble des effets de haut niveau restent à intégrer ou à vérifier. Le serveur historique de campagne n’est pas modifié par cette livraison. Les anciennes fiches sans informations suffisantes sont conservées et signalées plutôt que remplacées par une reconstruction arbitraire.

## Reproduction

```sh
node forge-of-heroes/scripts/build-universal-progression.cjs
node fiches-personnages/tests/universal-projection-oracles.cjs
node fiches-personnages/tests/chain-matrix.cjs --hybrids
node fiches-personnages/tests/chain-levels.cjs
node fiches-personnages/tests/chain-migrations.cjs
NODE_PATH=/tmp/forge-regression/node_modules node fiches-personnages/tests/progression-regressions.cjs
NODE_PATH=/tmp/forge-regression/node_modules node fiches-personnages/tests/progression-cloud.cjs
node fiches-personnages/tests/chain-histories.cjs
```

Les fichiers générés `creation-db.json` et `creation-engine.js` sont reconstruits lors du déploiement Pages. Ils ne sont pas suivis dans Git.
