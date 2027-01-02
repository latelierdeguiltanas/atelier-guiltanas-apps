# Prêtre pur N1 — 13/16 critères acquis (81,3 %)

Le suivi calculé faisant foi est `centre-synchronisation/forge-n1/pure-finalization.json`. Les pourcentages comptent seize critères documentés par profil, jamais une probabilité d’absence de bug. Le suivi global atteint 194/224 critères (86,6 %), avec dix profils sur quatorze terminés. Le Prêtre reste le seul profil actif ; Rôdeur, Sorcier et Voleur suivent ensuite.

## Calculs et acquisitions

Le Livre de base fourni, pp116,122–127,153 et177, sert d’oracle. 4800 situations de Prêtre généraliste : vingt paires ordonnées de voies, cinq modalités d’âge/ressource, trois séries de caractéristiques, les deux choix de Vêtements sacrés et huit configurations de protection. 2640 créations légales et2160 refus attendus. PV, DEF, INIT, PC, PM, DR et attaques sont calculés indépendamment, avec distinction entre sorts connus et effets activés. Les quinze rangs1–3 sont acquis et les sauvegardes/reprises préservent les valeurs.

150 configurations de spécialistes couvrent les trente religions intégrées, chacune remplaçant le rang approprié dans les cinq voies. La capacité de Linnarré, rang4, reste différée : elle ne doit pas être accordée au N1. 300 falsifications d’arme sacrée ou de capacité divine sont refusées. Les calculs permanents et le nombre de sorts remplacés sont contrôlés indépendamment. Trente frontières supplémentaires vérifient Archer émérite avec trois protections et sa variante lanceur. La restriction d’armure du profil d’origine reste applicable (p177) ; son bonus d’initiative ne doit donc pas être ajouté sous une chemise de mailles.

## Équipement et sauvegardes existantes

1360 contrôles :41 armes dans les modes généraliste et trente spécialistes,48 protections réparties entre Tenue bénie et Divinité guerrière,41 maîtrises supplémentaires refusées. Les armes sacrées confèrent uniquement les exceptions prévues par la religion choisie.

Correction de la table commune des maîtrises du Prêtre : gourdin, marteau et fléau à une main, conformément aux armes contondantes autorisées p122. La source sert aux créations futures. Une réparation fondée sur la provenance canonique corrige les anciennes fiches détenant la maîtrise du Prêtre, sans condition de nom, identifiant, niveau ou campagne. Les autres profils sont exclus de cette réparation.

Quatre parcours mobiles réels couvrent fiches anciennes/nouvelles et accès direct/installation individuelle. Ils contrôlent les trois armes, ressources déjà dépensées, notes, inventaire et réouverture. Le témoin ancien porte des métadonnées de niveau3 ; il certifie uniquement cette réparation, aucun passage de niveau ni effet de sort de niveau supérieur. Les tests de mise à jour des anciennes installations du Moine et du Magicien sont aussi rejoués dans la version72.

## Historiques et parcours au clic

Le Prêtre généraliste dispose des matrices des17 historiques aux huit peuples :1152 situations dont1120 créations et32 refus officiels,45 origines,126 choix,75 dons autorisés et360 contextes, avec professions et sauvegarde/reprise. Sept parcours mobiles vérifient les choix avant/après reprise et la projection de la voie de la foi vers la fiche.

Les dix paires de voies et32 configurations des huit peuples/quatre âges sont contrôlées dans Chromium mobile. Les achats de rangs, valeurs, capacités acquises, sauvegarde/reprise et fiche native sont comparés. Les interactions de toutes les options raciales ne sont pas un produit cartésien certifié. Pour les lots peuples/âges, les reprises de tests en échec conservent le hash du rapport précédent et les erreurs antérieures ; seuls les scénarios effectivement rejoués peuvent devenir PASS.

## Hors connexion et garde-fous

La réparation est précachée à l’URL exacte demandée par la fiche. Deux rechargements réellement hors connexion couvrent accès direct et installation individuelle. La suite générale est rejouée : 169 exclusions réussies, dont huit nouvelles exclusions PDF ; après l’ajustement isolé de cette URL de cache, six exclusions ciblées vérifient les empreintes des installations, le témoin hors connexion et le registre de progression. Les deux exécutions conservent leurs propres dates et preuves.

## PDF officiel et annexes

96 fichiers privés réels contrôlés : 42 configurations du Prêtre dans les deux exporteurs (84 PDF), plus 12 PDF avec les choix d’Érudit et de Courtisan. Les cinq voies aux rangs1–3, les deux variantes de Vêtements sacrés, le rang3 de la deuxième colonne et les trente religions intégrées sont représentés. Cinq variantes supplémentaires couvrent Arwendée arc/lanceur en armure légère, Gorom AGI/CON sans armure et Sélenne AGI. Linnarré reste différée au rang4.

Les résumés décrivent l’effet complet, conservent les choix et signalent les capacités inactives selon l’équipement. L’annexe conserve le texte source et ajoute le choix explicite. Le coût affiché distingue le coût de base du surcoût d’armure : Révélation divine d’Oumaros sous chemise de mailles affiche6PM (2+4). Ces informations imprimées ne certifient pas encore l’exécution des sorts dans la fiche.

Les 14976 champs/widgets sont contrôlés indépendamment avec pypdf ; les pages contiennent du texte et les apparences des cases sont cohérentes. Dix pages ont été rendues et relues, dont deux annexes avec choix d’historique. Quatre téléchargements ont été effectués au clic dans Chromium : import du modèle officiel puis réexport, en393 et1280px. Le modèle fourni, les PDF créés et leurs images restent privés ; seules les métadonnées et empreintes sont déposées.

Le périmètre PDF permet de reconstruire exactement les deux exporteurs précédents. Les anciennes preuves mécaniques sont conservées seulement hors du bloc PDF isolé. Le rapport brut de mise à jour Moine et sa preuve dérivée sont publiés ensemble, avec provenance de l’artefact CI ; six exclusions supplémentaires empêchent une preuve manquante, divergente ou défaillante de devenir complète.

## Encore ouvert

Les trois critères d’effets R1/R2/R3 nécessitent leurs preuves propres. Les30 capacités divines empruntées, coûts, limites, cibles, durées et interactions de combat ne sont pas certifiés par des contrôles d’acquisition et de calcul permanent. Arshran et Möndovaël restent exclus du catalogue actuel et ne sont pas ajoutés par cette étape. Les hybrides, niveaux supérieurs, prestiges et extensions restent suivis séparément.

## Reproduction

`forge-pure-pretre-n1.yml` relance les oracles, historiques, créations mobiles et reprises de fiches. Aucun nom de personnage réel ne conditionne le runtime. Les anciennes preuves d’autres profils sont conservées seulement après reconstruction exacte du produit précédent ; elles ne sont pas réétiquetées comme de nouvelles exécutions.
