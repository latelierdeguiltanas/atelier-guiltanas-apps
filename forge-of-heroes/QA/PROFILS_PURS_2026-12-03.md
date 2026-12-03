# Profils purs : parcours N1 à N7 et recette Arquebusier

La création au clic, le transfert vers la fiche personnelle et les six montées
jusqu’au niveau 7 passent pour les 18 profils intégrés. Chaque parcours revient
sur la sauvegarde après actualisation. Quatre références de groupe passent
également par les six montées. Ces créations au clic utilisent le peuple humain.

La recette détaillée de l’Arquebusier ajoute cinq carrières légales, une pour
chacune des cinq voies privilégiées jusqu’au rang 5. Les 25 capacités sont
couvertes par 33 groupes de contrôles moteur, les contrôles du DOM et cinq
parcours de fiche à largeur mobile. Les interactions de plusieurs rangs 5 sont
vérifiées séparément sur des contrats synthétiques, qui ne sont pas présentés
comme des personnages N7 légaux. Le contrôle N1 existant a aussi été rejoué :
200 cas réussis, avec huit peuples, cinq voies prioritaires et cinq variantes
d’âge ou de ressource.

## Corrections publiées

- Les armes conservent leurs munitions quand leur identifiant change à la
  première montée. Les anciennes sauvegardes concernées restent lisibles. Un
  tir au N1, suivi de six montées, conserve une pétoire vide au N7.
- Le panneau Arquebusier gère les armes à répétition, le canon double, la
  couleuvrine, les armes achetées et les tirs conditionnels. Au maximum deux armes
  peuvent recevoir un chargeur à répétition ; une arme achetée ne copie pas
  automatiquement l’amélioration. Le canon double
  multiplie les dés de base sans multiplier les dés bonus. La couleuvrine
  exige deux tours de rechargement distincts.
- Démolition, Piège explosif et Boulet explosif partagent une réserve quotidienne.
  Poser un piège dépense une charge. Son déclenchement le retire sans dépenser
  une seconde charge. Les pièges posés et les charges dépensées persistent.
- Les dommages non létaux sont suivis séparément des PV. Leur récupération
  élimine un dommage temporaire par minute.
- Le réglage du tir, le point faible et l’action de Combat de masse suivent
  leur cible et leur durée. Couvert, seuil critique, As de la gâchette et
  Tireur d’élite participent à la résolution de l’attaque.
- Les boutons des capacités rejoignent le panneau d’actions. Les anciens
  boutons génériques de munitions sont masqués pour ce profil afin que sa
  réserve soit gérée au même endroit.
- Le panneau est réservé au profil pur. Les fiches hybrides conservent leurs
  contrôles existants. La sauvegarde des identifiants d’armes est partagée.

## Preuves

- Version du code vérifiée : `3067eabf3b65bf686d46ee92a221ea538e4d5315`.
- [Création et six montées](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/47132118548)
  et rapport `chain-browser.json` récupéré depuis l’artefact de cette exécution.
- [Arquebusier, moteur et fiche mobile](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/47132118649),
  rapports `arquebusier-n7.json` et `arquebusier-browser.json`.
- Recette manuelle complémentaire : création dans Forge, pétoire utilisée au
  N1, six montées au clic, pétoire encore vide au N7, rechargement et tir de
  couleuvrine, pose d’un piège, actualisation puis déclenchement. PV maximum
  39, couleuvrine 5d6+5 à 110 m pour cette construction, trois charges restantes
  sur quatre après le piège.
- Régressions locales : synchronisation simulée pendant la progression,
  anciennes fiches Bastide et peuples renommés, carnets et ressources conservés,
  vitesse du moine et compagnon animal du rôdeur.

La matrice moteur conserve aussi ses 774 parcours réussis (18 profils × 26
peuples, puis 306 hybrides ordonnés), sur la version `376484ec`. Le noyau de
progression et le moteur de création sont inchangés entre cette exécution et
la version livrée. Rapport : `chain-matrix.json`, exécution Actions 47125701515.

Les tests de réouverture du Forgesort reprennent désormais le jeu sauvegardé ;
les contrôles d’installation préparent les données nécessaires au mode hors
connexion et visent le nouveau contrôle de munitions. Exécutions réussies :
Actions 47132118404 et 47132118429.

## Limites

Cette livraison ne ferme pas la certification universelle N1. Elle ne prouve
pas tous les choix, tous les objets personnalisés ou toutes les interactions
de tous les pouvoirs des 18 profils. Le suivi des parcours et la recette
détaillée des capacités restent distincts. La prochaine recette détaillée N7
concerne le Barbare ; la suite Guerrier N1–N10 reste conservée séparément.

Les dés sont lancés physiquement. Les actions disponibles, les décisions des
victimes et les effets sur d’autres acteurs sont appliqués à la table. Le
panneau affiche les résultats et ne modifie pas une fiche adverse distante.
Les essais mobiles sont des essais Chrome à largeur mobile. Les sauvegardes
privées présentes uniquement sur le téléphone des joueurs ne sont pas lues.
Le serveur historique des campagnes n’est pas modifié par cette livraison.
