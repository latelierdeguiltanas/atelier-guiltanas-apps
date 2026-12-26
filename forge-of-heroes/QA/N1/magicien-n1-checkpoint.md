# Magicien pur N1 — 12/16 critères acquis (75 %)

Le suivi calculé faisant foi est `centre-synchronisation/forge-n1/pure-finalization.json`. Calculs, acquisitions R1–3, équipement, historiques et42 créations mobiles sont acquis. Les trois critères d’effets et le PDF restent ouverts. Les huit recettes précédentes sont conservées ; les passages de niveau et les prestiges restent séparés.

## Calculs et équipement

- Oracle indépendant fondé sur le Livre de base fourni, pp102–106 et188, et les règles d’âge p153 : 2460 situations,660 créations,1800 refus d’armure attendus. Vingt paires ordonnées, deux choix du bonus de mage, cinq variantes d’âge/ressource, trois séries de caractéristiques, quatre frontières d’armure ; quinze acquisitions R1–3, soixante témoins supplémentaires de la voie du mage R3, sauvegarde/reprise et non-mutation de la saisie. PV, DEF, INIT, PC, PM, DR et attaque magique sont comparés aux formules indépendantes.
- Le familier n’est pas présent par défaut et l’Armure de mana n’est pas lancée par défaut : leurs bonus conditionnels ne doivent pas être intégrés aux totaux permanents. Leur activation et les autres sorts ont une recette d’effets distincte, encore ouverte.
- 106 situations d’équipement :41 armes officielles,24 combinaisons d’armure/bouclier,41 valeurs de maîtrise supplémentaire non autorisées. Le Magicien maîtrise la dague et le bâton ferré ; aucune armure ni bouclier. Les cas légaux sont sauvegardés/repris et projetés dans la fiche native.
- Un ancien champ `extraMasteryWeaponId` sur un profil qui ne dispose pas de ce choix provoquait un accès à `extraWeaponChoice.allowIds` inexistant. Le contrôle commun rejette désormais le choix sans lever d’exception, sans accorder de maîtrise indue et sans muter les données entrantes.70 témoins sur les 14 profils, contrôle négatif sur l’ancienne source qui reproduit réellement l’exception. Les65 frontières légitimes de l’Ensorceleur sont rejouées.

## Historiques et parcours

Les oracles des17 historiques et huit peuples, origines, professions, choix et conditions sont exécutés avec `FOH_HISTORY_PROFILE=Magicien`. Un halfelin utilise une dague autorisée et adaptée à sa taille ; le banc de tests ne lui attribue pas une épée courte non maîtrisée. Les parcours réels vérifient les langues/domaines/dons et le transfert de la voie du Magicien après un don de Courtisan.

La création mobile couvre les dix paires de voies et 32 configurations des huit peuples et quatre âges. Voie du mage et rang2 offert, achats d’âge, sauvegarde/reprise, présence de chaque capacité acquise et comparaison PV/DEF/INIT/PC/PM de la fiche native. Ces parcours ne constituent pas une recette mécanique des quinze sorts.

La correction commune de validation reconstruit exactement la source précédente lorsqu’elle est retirée. La navigation commune, la concentration et les43 créations complètes du Guerrier sont rejouées sur la nouvelle source ; aucune ancienne preuve n’est simplement réétiquetée comme un nouveau test.

## Encore ouverts

Les trois critères d’effets R1/R2/R3 et le PDF officiel du Magicien nécessitent leurs propres preuves : coûts, cibles, portées, durées, sauvegarde/reprise des états, immunités et effets conditionnels, anciennes/nouvelles fiches, résumés et choix imprimés, inspection du modèle officiel et téléchargements réels. Aucun100% du Magicien n’est déclaré sur la seule acquisition des capacités ou la création au clic.
