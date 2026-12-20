# Validation séquentielle des profils purs

Profil actif : **Arquebusier**. Prochain profil : Barbare, après clôture du profil actif.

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
