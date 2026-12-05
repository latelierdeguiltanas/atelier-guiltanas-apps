# Profils purs : parcours N1 à N7, Arquebusier et Barbare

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
concerne le Barde ; la suite Guerrier N1–N10 reste conservée séparément.

Les dés sont lancés physiquement. Les actions disponibles, les décisions des
victimes et les effets sur d’autres acteurs sont appliqués à la table. Le
panneau affiche les résultats et ne modifie pas une fiche adverse distante.
Les essais mobiles sont des essais Chrome à largeur mobile. Les sauvegardes
privées présentes uniquement sur le téléphone des joueurs ne sont pas lues.
Le serveur historique des campagnes n’est pas modifié par cette livraison.


## Barbare pur : recette des 25 capacités

La recette de référence utilise le Livre de base fourni, p.79–82 (et les
oppositions d’attaque p.212). Cinq carrières humaines légales N1→N7 atteignent
chacune un rang 5 différent. Les valeurs attendues de FOR, CON, PV rétroactifs,
DEF, INIT et critiques sont calculées indépendamment du moteur de création.
Les 23 groupes de contrôles couvrent les 25 capacités et leurs conditions ;
les combinaisons synthétiques de plusieurs rangs 5 restent distinguées de ces
carrières légales. Une chaîne supplémentaire vérifie qu’une rage engagée au N3
reste enregistrée jusqu’au N7 avec sa dépense, les blessures et le carnet.

La fiche du profil pur propose désormais les attaques brutales, charges,
enchaînements, Déchaînement d’acier et Attaque tourbillon. Les cibles traversées
ou dans les 5 m sont renseignées à la table. Le tourbillon est limité à une fois
par combat et ne déclenche pas Enchaînement. Les dés bonus ne sont pas doublés
par un critique ; Briseur d’os ajoute l’étourdissement d’un round.

Rage et furie partagent la réserve quotidienne (1 + nombre de voies de barbare
au rang 4). La furie consomme deux usages, ajoute deux dés de DM et retire
4 DEF. Les états, essais de sortie et usages persistent après sauvegarde.
Défier la mort, Même pas mal, Peau d’acier, la résistance à la magie une fois
par round et Vitalité débordante sont suivis par leurs actions dédiées. L’entrée
en rage facultative après Même pas mal dépense une utilisation quotidienne.
L’ajustement manuel des PV reste une correction directe : le bouton « Recevoir
des dégâts » applique la RD 3 et les protections choisies.

Les tatouages utilisent la caractéristique enregistrée, leur bonus magique
ne s’ajoute pas à un bonus d’objet magique, et Étourdi devient Ralenti. Les
actions limitées sont refusées lorsqu’on est ralenti. Les plafonds d’armure des
actions passent de 3 à 4 avec Tour de force et à 5 avec Briseur d’os.

- Code testé : `a5b0fc9a015afbf907f30c840405c9341060d132`.
- [Barbare, moteur, DOM et cinq fiches mobiles](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/47151765125),
  rapports récupérés des artefacts : `barbare-n7.json` et `barbare-browser.json`.
- Les cinq parcours mobiles vérifient les actions de rang 5, les PV et les
  usages après actualisation ; le parcours Rage vérifie aussi le mode hors connexion.
- Contrôle manuel dans la fiche : DEF 13→9, +2d6 et réserve 3→1 avec la furie ;
  actualisation sans perte, refus d’un second essai au même tour, puis sortie
  au test de VOL 20 et retour à DEF 13.
- Vérifications de création rejouées : 32 combinaisons peuple/âge/rangs,
  sept choix de tatouage, quatre plafonds AGI/CON et ancien choix absent.
  Rapports `QA/N1/barbare-peuples-moteur.json` et `barbare-tattoo.json`.
- La suite mobile N1 Barbare existante passe aussi :
  [Actions 47150864168](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/47150864168).
- Régressions Arquebusier :
  [Actions 47151498667](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/47151498667).

Le suivi affiche donc 18/18 parcours N1→N7 et 2/18 recettes détaillées N7,
soit 11,1 % de cette campagne de vérification des pouvoirs. Le prochain profil
est le Barde. Ces pourcentages ne mesurent pas la certification universelle N1.

## Barde pur : vérifications du 5 décembre

- Version testée : `992bfddb123c5b978f4872452cd53092e544bd60`.
- [Moteur et DOM](barde-n7.json) : 25 capacités, 23 groupes de contrôles, cinq carrières légales et 30 montées cumulées.
- [Fiche au clic](barde-browser.json) : Escrime, Musicien, Saltimbanque, Séduction et Vagabond réussissent en Chromium à 393 px. Les états, ressources et usages sont conservés à la réouverture ; Vagabond est aussi testé hors connexion.
- [Copilote, accueil et détail](../../centre-synchronisation/data/pure-profiles-ui.json) : affichage du nouveau total et actualisation vérifiés aux largeurs 393 et 1280 px avec données de test. [Écran N1 et détail](../../centre-synchronisation/forge-n1/qa-reconciliation-browser.json) : six vérifications réussies. Les deux contrôles du registre N1 restent distincts.
- Bilan de la recette N7 : **18/18** parcours de progression et **3/18** profils détaillés. Le prochain profil est le **Chevalier**. Cette recette ne valide pas les sauvegardes privées ni la certification exhaustive N1.
