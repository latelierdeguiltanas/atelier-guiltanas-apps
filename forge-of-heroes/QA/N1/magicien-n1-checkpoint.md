# Magicien pur N1 — 16/16 critères acquis (100 % du périmètre N1)

Le suivi calculé faisant foi est `centre-synchronisation/forge-n1/pure-finalization.json`. Calculs, acquisitions R1–3, équipement, historiques et42 créations mobiles sont acquis. Les trois critères d’effets et le PDF officiel sont acquis. Les huit recettes précédentes sont conservées ; les passages de niveau et les prestiges restent séparés.

## Calculs et équipement

- Oracle indépendant fondé sur le Livre de base fourni, pp102–106 et188, et les règles d’âge p153 : 2460 situations,660 créations,1800 refus d’armure attendus. Vingt paires ordonnées, deux choix du bonus de mage, cinq variantes d’âge/ressource, trois séries de caractéristiques, quatre frontières d’armure ; quinze acquisitions R1–3, soixante témoins supplémentaires de la voie du mage R3, sauvegarde/reprise et non-mutation de la saisie. PV, DEF, INIT, PC, PM, DR et attaque magique sont comparés aux formules indépendantes.
- Le familier n’est pas présent par défaut et l’Armure de mana n’est pas lancée par défaut : leurs bonus conditionnels ne doivent pas être intégrés aux totaux permanents. Leur activation et les autres sorts ont désormais une recette d’effets distincte.
- 106 situations d’équipement :41 armes officielles,24 combinaisons d’armure/bouclier,41 valeurs de maîtrise supplémentaire non autorisées. Le Magicien maîtrise la dague et le bâton ferré ; aucune armure ni bouclier. Les cas légaux sont sauvegardés/repris et projetés dans la fiche native.
- Un ancien champ `extraMasteryWeaponId` sur un profil qui ne dispose pas de ce choix provoquait un accès à `extraWeaponChoice.allowIds` inexistant. Le contrôle commun rejette désormais le choix sans lever d’exception, sans accorder de maîtrise indue et sans muter les données entrantes.70 témoins sur les 14 profils, contrôle négatif sur l’ancienne source qui reproduit réellement l’exception. Les65 frontières légitimes de l’Ensorceleur sont rejouées.

## Historiques et parcours

Les oracles des17 historiques et huit peuples, origines, professions, choix et conditions sont exécutés avec `FOH_HISTORY_PROFILE=Magicien`. Un halfelin utilise une dague autorisée et adaptée à sa taille ; le banc de tests ne lui attribue pas une épée courte non maîtrisée. Les parcours réels vérifient les langues/domaines/dons et le transfert de la voie du Magicien après un don de Courtisan.

La création mobile couvre les dix paires de voies et 32 configurations des huit peuples et quatre âges. Voie du mage et rang2 offert, achats d’âge, sauvegarde/reprise, présence de chaque capacité acquise et comparaison PV/DEF/INIT/PC/PM de la fiche native. Ces parcours ne constituent pas une recette mécanique des quinze sorts.

La correction commune de validation reconstruit exactement la source précédente lorsqu’elle est retirée. La navigation commune, la concentration et les43 créations complètes du Guerrier sont rejouées sur la nouvelle source ; aucune ancienne preuve n’est simplement réétiquetée comme un nouveau test.

## Effets R1–R3 acquis

- Moteur réservé aux capacités réellement possédées du Magicien pur N1 : les autres niveaux et profils conservent leurs mécanismes.29 contrôles des quinze sorts : coûts/actions/concentration, cibles et portées, relance unique de Projectile de mana, AGI d’Arc de feu, Saper les forces non cumulable, flèche persistante au d6, Asphyxie et immunités respiratoires, maîtrise/arme élémentaires, armure, chute, déphasage, lumière, familier et invisibilité.
- Les choix d’élément des sorts destructeurs sont enregistrés définitivement au premier usage ou par le choix explicite préalable. Maîtrise des éléments autorise la conversion temporaire sans écraser ce choix. Arme élémentaire réduit le coût d’un sort du même élément seulement si l’arme est encore tenue et dans l’équipement ; les réductions se cumulent à la concentration sans coût négatif.
- Les clés de jeu anciennes `manaArmor` et `familiarControl` sont conservées. Les bonus apparaissent et disparaissent dans les valeurs DEF/INIT de la fiche. Le familier à0PV entraîne son contrecoup et attend une récupération complète. Notes, apparence, inventaire et ressources dépensées sont conservés.
- Dix fiches mobiles, anciennes/nouvelles pour chacune des cinq voies : les trois rangs possédés sont utilisés dans les vrais contrôles, y compris les listes de cibles d’Arc de feu et Chute ralentie. Sauvegarde/reprise, durées et conditions relues. La RD s’applique avant la division, et une attaque qui touche conserve son minimum1DM (Livre de base p219).
- Mise à jour v70 `20261226-magicien-effects-1` : deux anciens modes d’installation et18 témoins de profils créés ensuite. La fiche du Magicien installée ouvre explicitement ses contrôles. Bibliothèque, ressources et préparation de niveau sont conservées.
- Les recettes mécaniques et fiches des profils déjà clos ont été rejouées quand leurs dépendances de fiche ont changé. Leurs anciens rapports ne sont pas rebaptisés comme de nouvelles exécutions. Les cinq fichiers communs antérieurs se reconstruisent exactement lorsqu’on retire les ajouts gardés et le changement de version.

## PDF officiel validé

Le modèle officiel fourni a produit 22 PDF privés : cinq voies R1–R3 dans les deux exporteurs et douze configurations Érudit/Courtisan. Les titres, cases d’acquisition, valeurs dérivées, textes intégraux en annexe et choix persistants sont vérifiés. L’audit indépendant contrôle 3 432 apparences de champs ; six vues rendues ont été inspectées. Quatre téléchargements ont été effectués réellement après import du modèle, en 393 et 1280 pixels.

Sept résumés explicites corrigent les omissions de durée, action, cible, immunité, non-cumul, réduction de coût et incompatibilité : Arc de feu, Lévitation et les cinq rangs 3. La suppression de ce seul bloc restitue exactement les deux sources précédentes ; les preuves antérieures des calculs et des parcours sont conservées sous ce contrôle précis, sans réétiquetage comme nouvelles exécutions. La navigation commune est rejouée sur les quatorze dimensions.

Le Magicien est clos dans les seize critères documentés de création N1. Cela ne certifie pas les niveaux suivants, les hybrides ni toutes les interactions raciales. Le prochain profil est le Moine. Suivi global : 179/224 critères (79,9 %), neuf profils clos sur quatorze.
