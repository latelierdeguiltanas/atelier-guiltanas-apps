# Passage des fiches personnelles du niveau 1 au niveau 2 — 2 décembre 2026

## Problème et correction

La fiche proposait un lien vers l’accueil de Forge sans transférer l’identité ni les données nécessaires au carnet. Les rangs du barbare et du chevalier étaient également verrouillés dans le carnet.

Le menu Accueil de la fiche propose maintenant « Passer au niveau suivant ». Le carnet part de la fiche N1 existante, sans recalculer la création, et conserve les rangs déjà acquis, y compris ceux de l’âge mûr. Après dépense des deux points et validation, la fiche du même personnage est actualisée. Son carnet complet accompagne désormais ses sauvegardes et la synchronisation du coffre.

Les PV et autres ressources conservent les dépenses déjà faites lors d’une augmentation de maximum ; inventaire, notes, apparence et révision du suivi de partie sont conservés. Une répétition du transfert au même niveau ne redonne pas de ressources.

Les nouveaux calculs de barbare et chevalier sont réservés aux carnets personnels identifiés par `playerSheetVersion`. La copie du moteur utilisée par le service de campagne reste identique au moteur client pour préserver le contrat de rejeu. Aucun déploiement de fonction ni changement de données de campagne effectué.

## Vérification

- 273 plans ordonnés N2 : barbare 33, chevalier 33, prêtre 33, arquebusier 33, sorcier 23, chevalier-prêtre 118.
- 4 créations de référence supplémentaires : demi-ogre barbare, halfelin arquebusier, haut-elfe sorcier et drakonide chevalier-prêtre mûr (rang 2 de peuple et de guerre sainte conservés, choix de souffle conservé).
- 10 parcours Chrome à largeur mobile : fiche → menu → carnet personnel → choix (y compris confirmation des armes à répétition) → validation → fiche N2 → rechargement.
- Restauration du carnet sur stockage neuf depuis la sauvegarde de fiche, conservation des notes/inventaire et de trois PV perdus.
- Tests existants du coffre et des neuf profils natifs réussis.
- Régression des six héros de campagne : 156 plans N3 réussis, miroir du moteur vérifié.

Preuve navigateur : https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/46901507708

## Périmètre et limites

Les fiches N1 récupérées par ce nouveau parcours sont prises en charge jusqu’au N2. Cela ne certifie pas les niveaux suivants ni toutes les capacités de peuple marquées indisponibles dans le catalogue. Une fiche déjà au-dessus du N1 doit posséder son carnet antérieur ; aucune progression fictive n’est reconstruite.

Les tests utilisent des créations de référence et des stockages de test, pas les sauvegardes privées des joueurs. Chrome à largeur mobile ne remplace pas un essai sur appareil Android physique.

Deux contrôles plus larges ont aussi été déclenchés : comparaison d’un ancien rapport N1 rejetée malgré 451/451 cas de persistance réussis ; suite SkinLab arrêtée sur un sélecteur de mutation correspondant à deux éléments. Ces échecs ne constituent pas une validation des fonctions concernées et ne sont pas inclus dans les résultats réussis ci-dessus.
