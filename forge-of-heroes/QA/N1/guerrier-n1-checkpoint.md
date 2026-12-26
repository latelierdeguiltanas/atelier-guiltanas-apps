# Guerrier pur N1 — reprise du 26 décembre 2026

**16/16 critères acquis (100 %). Recette Guerrier pur N1 close sur la version vérifiée.**

Les sept recettes N1 précédentes restent closes : Arquebusier/Arbalétrier, Barbare, Barde, Chevalier, Druide, Ensorceleur et Forgesort. Un pourcentage est une part des critères documentés, pas une probabilité d'absence de bug.

## Acquis dans ce lot

- Oracle indépendant : 1 248 situations, 636 créations et 612 refus attendus. Vingt paires ordonnées, cinq variantes d'âge/ressource, trois séries, quatre frontières d'armure, deux choix d'Armure lourde. PV, DEF, INIT, PC, PM, DR, prédilection, critique et spécialisation contrôlés ; quinze capacités R1 à R3 acquises et sauvegardées/reprises.
- Équipement : 348 situations. Six catégories de prédilection, 41 armes chacune ; trois permissions d'armure et 24 protections chacune ; trente incompatibilités d'arme à deux mains et bouclier explicitement en main. Les armes portées dans le sac restent distinctes des armes simultanément maniées.
- Le Guerrier ne reçoit plus par défaut la maîtrise des armes à poudre : exception du livre p187. Une permission distincte, par exemple un historique qui accorde cette maîtrise, conserve son propre effet.
- Spécialisation utilise la même catégorie canonique que l'attaque et le critique. Les noms « couteaux de lancer » et « lance-pierre » ne déclenchent plus à tort le bonus des lances ; la dague à distance bénéficie de celui des armes de jet. Le bonus des haches ne s'ajoute plus à la hachette classée dans les armes de jet sans cette prédilection.
- Reprise des anciens instantanés Forge par leur provenance de règle, sans noms ni identifiants de PJ particuliers : réparation idempotente des dégâts affectés ; indication du dé malus et du risque de poudre si une ancienne fiche possède encore une arme non maîtrisée. Une acquisition postérieure ou une donnée sans provenance n'est pas réécrite arbitrairement.
- Quatorze contrôles de reprise, puis cinq anciennes/nouvelles fiches réellement ouvertes dans Chromium mobile et un refus de nouvelle sélection de poudre. PV/PM/PC/DR, notes, usages, inventaire, munitions, identité et niveau conservés après sauvegarde et rechargement.
- Fiches v69, version `20261226-guerrier-effects-1` : composant de reprise préchargé. Mise à jour des anciennes fiches directe/installée et dix-huit témoins de profils nouvellement créés contrôlés, données conservées.
- Les cas partagés de concentration et les fiches Chevalier, Druide, Ensorceleur et Forgesort ont été rejoués après la modification de la fiche. Le périmètre exact reconstruit les sources des sept recettes closes ; leurs anciennes preuves ne sont pas renommées comme de nouvelles exécutions.

## Historiques acquis dans la suite du lot

- 17 historiques croisés aux huit peuples : 1 152 situations, 1 120 créations/reprises et 32 interdictions officielles de l’elfe sylvain ; aucun échec. Le halfelin utilise des armes adaptées et un petit bouclier pour conserver sa voie du bouclier.
- 45 origines, 36 capacités, 720 refus ; 126 choix de langues/domaines/dons dont 75 dons autorisés ; 40 cas de professions, 184 situations et 600 refus. Les 40 configurations contextuelles couvrent 360 situations et 1 097 contrôles négatifs.
- Sept créations au clic mobile : Érudit R1/R3/R5, Courtisan R3/R5, Expert R2 et Fortuné R5 ; choix/bonus relus après sauvegarde. La capacité du Guerrier reste utilisable après le don de Courtisan, y compris le sous-don Robustesse via Combattant aguerri. Ce dernier ajoute bien aussi +1 DEF (DEF 17 dans le témoin documenté).

## Clôture PDF et parcours complets

Les seize critères sont acquis. Les capacités R4/R5, passages N2–N10 et prestiges restent hors de cette recette N1. Ce 100 % désigne les seize contrôles documentés ; il ne signifie pas une garantie éternelle d’absence de bug.

Les cinq voies R1–3 passent 26 contrôles mécaniques et 12 parcours mobiles : cinq voies et plaques réelles, chacun en ancienne/nouvelle fiche. Conditions, parades AGI/FOR, moitié des DM contre énorme, manœuvres, attaques puissantes, quotas, Prouesse, Teigneux et Piqûre de rappel, sauvegarde/reprise et ressources conservées. Les prédilections et le choix de plaques sont relus dans les choix acquis. Résilient alimente désormais les bonus contre étourdi/affaibli dans la création et les projections ; les anciens instantanés purs N1 reçoivent les métadonnées manquantes sans réécriture des totaux gelés ni des données de jeu.

Les dix paires de voies et 32 parcours peuples/âges sont joués au clic de bout en bout, sauvegardés puis ouverts dans la fiche interactive, dont les valeurs sont comparées à la création. Un ancien brouillon halfelin dont la prédilection était inaccessible avec son équipement provisoire est repris et terminé, même identifiant et choix conservés. Le mécanisme commun affiche les choix des R1 sélectionnés indépendamment de la validité provisoire de l’équipement ; la validation finale reste stricte.

Les deux exporteurs produisent 24 PDF sur le modèle privé fourni : cinq voies R3 et les deux choix d’Armure lourde, puis langues/domaines/dons. Les 3 744 champs/widgets sont relus indépendamment et sept vues rendues inspectées. Quatre téléchargements réels bureau/mobile sont contrôlés. Les résumés R1–3 et les prédilections/choix d’armure sont explicites ; les textes sources restent complets en annexe. Le changement de présentation est limité au profil pur Guerrier et ne modifie pas les sept recettes précédentes.

Le prochain profil actif est le Magicien. Les passages N2–N10 et les prestiges restent des recettes distinctes : les tests anciens mains nues N1–10 ne ferment pas à eux seuls cette recette N1.

Le suivi faisant foi est `centre-synchronisation/forge-n1/pure-finalization.json`.

## Navigation mobile — correctif après le rejeu CI

Un rejeu GitHub a décelé le bouton fixe Mon héros sur Continuer dans le parcours humain vénérable avec plaques. Le contrôle géométrique reproduit le blocage sur l’ancienne source publique, sans injection CSS ni clic forcé. Le bouton est replacé dans le flux normal entre Retour et Continuer ; la prévisualisation ouverte passe au-dessus du menu pour que sa fermeture reste tactilement accessible. Quatorze configurations de viewport vérifient les cibles réelles sur trois positions de défilement, l’aller/retour et l’ouverture/fermeture. Tous les profils dépendent désormais de cette preuve commune pour leur critère de parcours au clic ; les 43 parcours du Guerrier sont rejoués sur la source corrigée.
