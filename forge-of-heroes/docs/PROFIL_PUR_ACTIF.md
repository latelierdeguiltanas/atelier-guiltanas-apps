# Validation séquentielle des profils purs

Profil N1 terminé : **Arquebusier (Arbalétrier compris)**. Profil actif : **Barbare**. Les autres profils conservent leurs contrôles communs acquis et leurs critères spécifiques encore ouverts.

## Passe du 24 décembre 2026 — clôture N1 et Copilote

**Arquebusier pur : 16/16 critères N1 acquis, recette terminée à 100 %, variante Arbalétrier comprise. Profil actif suivant : Barbare.** La grille des seize critères déjà présente dans le suivi par profil est conservée ; aucun critère n’a été supprimé. Les décisions de table et les dés physiques restent ceux du jeu. Ce certificat de recette ne prétend pas à une probabilité de réussite universelle ni à un Android physique testé.

Le calcul par profil ne passe plus par la redirection vers le registre global, qui conserve sa portée beaucoup plus large (peuples, extensions, hybrides et obligations par règle). Les deux suivis sont conservés séparément. La progression N1→N7 reste accessible dans une section repliable ; elle ne remplace plus l’indicateur de finalisation N1 sur l’accueil.

Le Copilote affiche le nombre de profils N1 terminés sur quatorze, leurs noms, le profil en cours, un pourcentage par profil et le détail acquis/restant des seize critères. Les pourcentages sont calculés depuis les rapports à empreintes correspondantes. Un changement du moteur, de la fiche ou des composants de transfert invalide la photographie de runtime et interdit les anciens 100 %. Onze contrôles négatifs vérifient notamment qu’un PDF en échec, un rapport périmé, un cas mobile manquant ou une preuve absente ne ferment pas un profil.

Compléments exécutés sur le produit `774af3ad58dfca8892cc7a24458f0f3abeccd5237de024a40dfddc2d826798ec` :

- 80/80 créations mobiles avec sauvegarde/reprise, quinze dons par variante et les six catégories officielles de prédilection ; agrégation corrigée pour prendre en compte mains nues.
- 10 240 comparaisons numériques, 120 contrôles de dons/armures, 100 frontières d’équipement, 30 choix de don et 138 refus, 24 variantes lanceur et deux parcours lanceur au clic.
- Historiques : 248 choix, 444 refus de choix illégaux ; 80 professions, 720 contextes et 2 188 refus contextuels ; neuf origines, 90 reprises et 1 440 refus ; six parcours de choix et huit parcours de situations réels au clic.
- 24 exports supplémentaires sur le vrai modèle officiel : choix d’Érudit et dons de Courtisan ; 3 744 champs/widgets relus indépendamment et rendu inspecté sur des pages témoins.
- Import du vrai modèle dans Chromium au clic : deux variantes × bureau/mobile émulé, huit téléchargements réellement récupérés et contrôlés. L’ancien blocage de dialogue du navigateur distant est ainsi levé pour cette recette locale.
- Méthodes : 1 008 configurations profil/peuple/méthode représentatives, complétant le domaine fini de caractéristiques déjà réexécuté sur Arquebusier.
- 5 600 créations témoins des quatorze profils (400 chacune), avec sauvegarde/reprise et transfert. Ces contrôles communs ne ferment pas à eux seuls les pouvoirs, équipements et historiques spécifiques de chaque profil.
- Barbare : douze exports du modèle officiel (cinq voies, Peau de pierre AGI/CON et Tatouages), en complément des 4 250 créations et de l’oracle N1 de 1 200 cas de la passe précédente. Sa recette complète reste à terminer.

Sources de suivi : `centre-synchronisation/forge-n1/pure-finalization.json`, `FINAL_FREEZE_TESTS/n1_pure_finalization.cjs`, `FINAL_FREEZE_TESTS/n1_arq_completion_checks.cjs`. Les rapports privés PDF restent locaux ; seules leurs métadonnées et les scripts sont publiés.

### Barbare — correctif natif et progression à 12/16 critères (75 %)

Le contrôle d'une vraie fiche N1 fraîchement créée a révélé que Tatouages relisait uniquement `universalInput.abilityChoices`, absent avant le premier passage de niveau. Un choix CON ou PER pouvait donc devenir FOR. Le moteur lit maintenant les choix natifs de la capacité, l'instantané historique et les formats universels, avec priorité au dernier choix universel explicite ; un objet vide ne supprime pas le choix natif. Aucun personnage ni état de jeu n'est réécrit.

- Sept tatouages N1 légaux : résolution +3 dans la bonne caractéristique, sauvegarde/reprise, PV, notes et inventaire conservés. Douze cas incluant les anciens formats, les priorités et le refus d'une capacité non acquise.
- Quinze capacités R1–R3 dans des témoins natifs N1 légaux : dix-sept contrôles mécaniques et refus de conditions. Oracle indépendant de 1 200 cas réexécuté.
- Huit créations mobiles réelles : trois tatouages joués sur la fiche après réouverture (FOR, CON, PER) et cinq choix de rang2 liés à l'âge.
- Régressions Barbare et Arquebusier : 25 capacités et cinq carrières légales chacune, mécanique et DOM.
- Version des fiches `20261224-barbare-n1-choice-1`, cache v59. Migration réelle réussie d'anciennes fiches directe/imbriquée ; trois héros, ressources, notes, inventaire et préparation de niveau conservés. Dix-huit nouvelles créations d'identité inconnue restent accessibles via le pont Forge et le passage de niveau.

Le Copilote crédite les calculs indépendants et les effets R1/R2/R3 uniquement avec ces preuves courantes. Restent ouverts pour le Barbare : recette complète d'équipement, historiques en situation, clôture PDF/annexes et couverture mobile complète. Les douze exports réussis et les huit créations mobiles sont des preuves partielles, pas une clôture automatique. Les onze contrôles négatifs du suivi protègent aussi les nouveaux critères contre une preuve manquante, périmée ou en échec.

## Passe du 23 décembre 2026

Produit contrôlé : `index.html`, SHA-256 `774af3ad58dfca8892cc7a24458f0f3abeccd5237de024a40dfddc2d826798ec`.

### Corrections livrées

- Les historiques sélectionnés occupent maintenant leurs colonnes dans les deux exporteurs PDF. Les deux historiques, leurs rangs cochés et leurs annexes sont conservés ; la colonne Prestige reste disponible.
- La catégorie **mains nues** reste autorisée pour Armes de prédilection du Guerrier, y compris si cette capacité provient de Combattant aguerri. La suppression introduite pendant cette passe a été annulée : le livre imprimé doit être complété par la correction de Laurent Kegron Bernasconi, https://black-book-editions.fr/forums.php?topic_id=80411. Le test mobile ancien attendait cinq catégories ; il vérifie désormais la liste exacte des six catégories. La voie propre de l’Arbalétrier reste limitée aux arbalètes.
- Le texte de cette correction et la catégorie ont été réconciliés dans le catalogue du PDF partagé : 745 textes de capacités comparés au catalogue natif, sans différence de libellé, rang, voie ou description.

- Le test d’activation des fiches installées utilise désormais la version réellement déployée. Il vérifie la suppression des deux caches obsolètes, la conservation du cache courant et des caches privés, le même héros, son fragment d’URL et les préparations ouvertes. Contrats unitaires réussis. Le scénario réel a ensuite révélé un décalage entre gestionnaire, worker et fiche : versions synchronisées en `20261223-pure-validation-1`, cache `guiltanas-player-v58-pure-validation`, URL de récupération et fichiers concernés actualisés. Aucune sauvegarde de personnage n’est réécrite.

### Résultats acquis

| Domaine | Résultat et preuve |
| --- | --- |
| Mises à jour des fiches installées | Contrats et migration réelle d’anciennes installations directe/imbriquée réussis ; personnages, ressources, notes et préparations conservés. 18 créations futures avec identifiants inconnus (les 14 profils de base inclus), conservation des notes/PV et accès au passage de niveau vérifiés par le pont Forge. Ce contrôle ne certifie pas tous leurs pouvoirs. [Exécution](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/51378657713). |
| Régression N1 commune | 37/37 familles réussies après réconciliation du PDF partagé. [Exécution](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/51377098902). |
| Arquebusier, mobile | 80/80 créations des huit peuples × cinq modalités d’âge × deux variantes, choix, dons, sauvegarde et réouverture ; 20/20 paires et quatre parcours d’historique. [Exécution](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/51374385881). |
| Arquebusier, méthodes | Domaine de 279 936 achats analysé ; 284 créations par achat, 2 940 par séries, 9 381 semi-aléatoires, 407 reprises. Même exécution ; rapport local initial dans `QA/N1/lot2/characteristic-methods-arquebusier.json`, empreinte de moteur inchangée. |
| Arquebusier, âges et capacités | 200/200 cas des cinq voies et huit peuples ; 73/73 contrôles contextuels couvrant les quinze capacités accessibles au N1. |
| Arquebusier, historiques | 1 152 associations : 1 120 acceptées, 32 refus légitimes de l’Elfe sylvain, aucune erreur inattendue. Acquisition et reprise ; ne certifie pas tous les effets en situation. |
| PDF officiel réel | 28 exports Arquebusier/Arbalétrier, 34 exports des 17 historiques et 28 exports transversaux sur les 14 profils purs : 90 exports réussis. Relecture indépendante de 14 040 champs/widgets ; inspection visuelle ciblée. Voir `QA/N1/official-pdf-widget-audit.json`. |
| Barbare, matrice N1 élargie | 4 250 créations, sauvegardes/reprises et transferts vers la fiche, huit peuples de base, dix paires, cinq modalités d’âge, trois séries et variantes raciales. `QA/N1/pure-profile-fast-barbare.json`. |
| Barbare, oracle du livre | 1 200 cas : 948 valides et 252 refus attendus de chemise de mailles sans maîtrise. PV, DEF, INIT, PC, DR, quinze rangs accessibles et reprise ; branches Peau de pierre/Armure de vent, armures 0/2/3/4. `QA/N1/barbare-source-oracle.json`. |
| Barbare, interface | Dix paires au clic mobile, sauvegarde, réouverture, fiche interactive et deux capacités R1 actives : 10/10. 25 capacités et cinq carrières N1–N7 testées séparément dans le moteur et le DOM. [Exécution](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/51375770188). |
| Guerrier | Régression N1–N10 et fiche réussie après rétablissement de mains nues ; cette passe conserve le périmètre et les limites des rapports de prestige existants. [Exécution](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/51374385999). |

### Limites avant certification globale

Ces résultats ne valent pas certificat intégral des quatorze profils. Le contrôle PDF transversal vise le placement des historiques, pas tous les pouvoirs de chaque profil. Le téléchargement PDF par le navigateur distant est resté bloqué par une boîte de dialogue de l’outil ; les vrais PDF ont été produits, relus et rendus localement. Les modes de caractéristiques, choix spéciaux, contraintes d’équipement et effets historiques doivent être rapprochés profil par profil de leurs preuves complètes.

Le registre ancien du Copilote refuse actuellement certaines preuves périmées (`Stale evidence`) et sa barre ne doit pas être forcée à 100 %. Des anciennes chaînes ont aussi échoué à publier leurs résultats à cause de commits concurrents. Ces échecs restent distincts des nouvelles campagnes mobiles et mécaniques réussies. Les compagnons, hybrides et nouveaux peuples ne sont pas certifiés par cette passe.

Prochaine clôture : rapprocher les preuves N1 de l’Arquebusier de ce registre, notamment les historiques en situation, les dons dans les annexes et les interactions d’export ; poursuivre ensuite les choix spéciaux N1 du Barbare. Ne pas remplacer un blocage de preuve par un pourcentage arbitraire.

## Passe du 20 décembre 2026

Le parcours réel d'un Arquebusier nain vénérable a révélé une panne : « Résoudre cette capacité » ne répondait plus après acquisition de Robustesse par Combattant aguerri. La projection avait perdu l'origine du don ; la console traitait sa voie étrangère comme un deuxième profil.

La projection conserve désormais cette origine. Pour les fiches existantes, la console reconnaît l'origine déjà présente dans leur instantané Forge et vérifie que la capacité qui accorde le don est acquise. Aucun niveau, rang, choix, inventaire, ressource ou note n'est réécrit. Une voie étrangère réellement acquise reste exclue de la console du profil pur.

Preuves reproductibles :

- `QA/N1/pure-profile-sample-arquebusier.json` : 400 créations N1, huit peuples de base, dix paires de voies, cinq modalités d'âge, sauvegarde/reprise et transfert vers la fiche. Une série et un choix racial représentatifs ; pas toutes les répartitions.
- `QA/N1/arquebusier-derived-source.json` : 10 240 comparaisons arithmétiques indépendantes, Arquebusier et variante Arbalétrier, dons autorisés inclus.
- `QA/N1/arquebusier-equipment-source.json` : 100 frontières de maîtrise et d'équipement, témoin humain, deux variantes.
- `QA/N1/arquebusier-grant-context.json` : trente choix de don et 138 refus de situations illégales, deux variantes.
- `QA/N1/arquebusier-granted-console.json` : quinze dons de Combattant aguerri, cinq dons du gnome ; 44 contrôles de reconnaissance/refus et six parcours DOM, anciennes et nouvelles projections.
- `QA/arquebusier-n7.json` : 25 capacités, cinq carrières légales N1–N7, contrôles mécaniques, ressources et interface.

Commandes de réexécution :

```sh
node forge-of-heroes/scripts/build-universal-progression.cjs
node forge-of-heroes/FINAL_FREEZE_TESTS/n1_pure_fast_batch.cjs --profile=Arquebusier --representative --verify-transfer
node forge-of-heroes/FINAL_FREEZE_TESTS/n1_arq_derived_source_oracle.cjs
node forge-of-heroes/FINAL_FREEZE_TESTS/n1_arq_equipment_oracle.cjs
node forge-of-heroes/FINAL_FREEZE_TESTS/n1_arq_grant_context.cjs
NODE_PATH=/tmp/forge-regression/node_modules node fiches-personnages/tests/arquebusier.cjs
NODE_PATH=/tmp/forge-regression/node_modules node fiches-personnages/tests/arquebusier-granted-console.cjs
```

Le profil intégral n'est pas déclaré à 100 % : la certification complète des méthodes de caractéristiques, historiques, rendus du PDF officiel et interactions accessibles reste à rapprocher des preuves sur la version courante. Les hybrides, extensions du Compagnon et prestiges ne sont pas inclus dans cette passe.
