# Validation séquentielle des profils purs

Clôture du profil actif : **Arquebusier**. Contrôles N1 du **Barbare** également exécutés ; les certificats complets restent séparés des réussites des campagnes ciblées.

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
