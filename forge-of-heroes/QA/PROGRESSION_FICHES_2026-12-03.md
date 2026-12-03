# Fiches personnelles : création et progression jusqu’au niveau 7

## Parcours vérifié

La fiche ouvre directement le passage de niveau du même personnage. Chaque niveau consomme deux points, demande ses choix obligatoires, enregistre sa validation et permet de continuer immédiatement ou de revenir à sa fiche. Les gains sont rejoués après rechargement et restauration ; une fiche modifiée ailleurs est refusée avant écrasement.

La progression réutilise la base de règles de création de `forge-of-heroes/index.html`. Ce fichier de création reste inchangé dans cette livraison. Les tests de parcours et les corrections servent donc aussi au suivi de Forge, sans créer un second moteur de création.

## Corrections

- Moine : les vitesses permanentes de Course du vent arrivent dans la fiche (15 m au rang 2, 20 m au rang 5). Les fiches déjà enregistrées lisent aussi ce déplacement dans leur projection. Les nouvelles transactions portent la version 2 du calcul ; les anciennes restent rejouables dans leur version initiale.
- Rôdeur : le loup devient alpha au rang 4, puis bénéficie de Tactiques de meute au rang 5. Au niveau 7 avec cette seule voie de rôdeur au rang 5 : 35 PV maximum, DEF 19, morsure 1d6+5, bonus conditionnel de 1d6 contre la même cible, transfert de soins 1 pour 2. Son nom et les PV déjà perdus sont conservés pendant la montée.
- Fiche complète : les panneaux dédiés des pouvoirs ne sont plus ajoutés une deuxième fois dans les cartes de capacité. Vérification particulière de la mutation protectrice et de son contrôle de durée.
- Coffre relié : les niveaux sont synchronisés pendant l’enchaînement, et le dernier état distant est récupéré avant de commencer. Le retour à la fiche reste direct. Un coffre personnel n’est pas créé automatiquement.
- Choix de progression : libellés lisibles pour les caractéristiques faibles et certains choix de peuple.

## Preuves et portée

| Vérification | Résultat et périmètre |
| --- | --- |
| Création N1 par les contrôles de Forge, fiche interactive, N2 à N7 et six rechargements | 18/18 profils purs, peuple humain, plus 4 références de groupe ; Chrome à largeur mobile. Exécution de la version corrigée : Actions 47073869805, job 144139905293 (réussie). Première exécution : Actions 47073020336, job 144136995121. |
| Croisements de création et six montées N1 à N7 | 774/774 : 468 couples des 18 profils et 26 peuples, plus 306 hybrides ordonnés. Exécution locale, rapport `chain-matrix.json`. |
| Accessibilité des rangs 1 à 5 | 95/95 voies de profil atteignent R5 au N7 sur leur parcours de référence. Rapport `universal-paths.json`. Ce test ne certifie pas tous leurs effets. |
| Carnets, restauration et jeu conservé | 18 profils N1 à N7, 17 historiques N1 à N7, trois hybrides et trois créations sans profil ; notes, objets et deux PV dépensés conservés. |
| Anciennes fiches | Six copies des références Bastide N3 à N8 ; deux références de peuple renommées N2 à N7 ; ancienne fiche N3 sans carnet reprise au N4. |
| Oracles indépendants | CON rétroactive, Vigueur, gains de PM et attaques plafonnées au N10 ; régression vitesse et loup N7 vérifiée dans le DOM de la fiche. |
| Synchronisation | Service simulé : sauvegarde depuis la progression, récupération sur stockage neuf et conservation du carnet, des notes, de l’inventaire et des blessures. Aucun coffre réel modifié. |
| Compatibilité | Carnet historique du guerrier et accès à ses prestiges conservés. Ancienne transaction sans version de calcul rejouée, puis nouvelle transaction versionnée. |

## Limites conservées

Ces preuves valident les parcours et les scénarios indiqués. Elles ne constituent pas une certification universelle de toutes les capacités, de leurs effets conditionnels et de toutes leurs combinaisons. Les prestiges ne sont pas généralisés au moteur personnel ; le parcours historique du guerrier reste distinct.

Les sauvegardes locales privées des joueurs ne sont pas accessibles depuis le dépôt. Les références testées ne remplacent pas une lecture de ces sauvegardes. Une fiche trop incomplète reste signalée et préservée.

Les tests des références Bastide portent sur leur récupération dans les fiches personnelles. Le serveur historique des campagnes n’est pas modifié ; son parcours de progression n’est pas certifié au-delà du N3 par cette livraison. Les essais mobiles utilisent Chrome à largeur mobile, pas un appareil Android physique.

## Reproduction

```sh
node forge-of-heroes/scripts/build-universal-progression.cjs
node fiches-personnages/tests/chain-matrix.cjs --hybrids
node fiches-personnages/tests/chain-levels.cjs
node fiches-personnages/tests/chain-histories.cjs
node fiches-personnages/tests/chain-migrations.cjs
NODE_PATH=/tmp/forge-regression/node_modules node fiches-personnages/tests/progression-regressions.cjs
NODE_PATH=/tmp/forge-regression/node_modules node fiches-personnages/tests/progression-cloud.cjs
```

La suite GitHub `chain-levels.yml` installe les dépendances nécessaires et conserve les rapports de parcours moteur et navigateur. Les tests de combat rechargent désormais leur état sauvegardé, conformément au contrat de la fiche, au lieu de réinjecter un état vide à chaque actualisation. Le contrôle de bonus du barde vise le panneau commun désormais utilisé par la fiche.
