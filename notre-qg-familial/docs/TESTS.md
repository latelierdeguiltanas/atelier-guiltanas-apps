# Matrice de recette

## Version 0.4 — expérience familiale visuelle
- 32/32 tests unitaires locaux verts : FAM-04 rôles/âges, FAM-05 import non destructif, KID-01 filtrage de la vue familiale.
- UI-18 nouvelle vue familiale en lecture seule et rôles/âges ; UI-19 largeur 320/390 px ; UI-20 mise à jour des profils d’un coffre sans écraser ses événements. Recette CI en cours.
- Les captures de recette CI contiennent uniquement des exemples fictifs. Encore aucun test sur Android physique ou avec des enfants réels.

## Version 0.3 — démo peuplée, mobile et coffre
- 29/29 tests unitaires réussis localement, dont VAULT-01..03 (AES-GCM, écriture, mauvaise phrase, conflit, sauvegarde, restauration, intégrité).
- UI-01 démarrage avec exemples fictifs, UI-15 création profil, UI-16 import fictif local, verrouillage et persistance, UI-17 export chiffré et séparation de la démo : 17/17 parcours Chromium réussis dans GitHub Actions (commit `03f607d8b7a04697e390f9e49c4e303fca5e8071`, [preuve navigateur](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/53131188524/job/164527845733), [unitaires](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/53131188524/job/164527845387), [Pages](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/53131188427)). Test supplémentaire J−12 dans UI-01 après vérification de la page publiée.
- Tentative locale Chromium impossible : binaire absent ; recette GitHub Actions requise.
- Pas de validation matérielle Android, pas de synchronisation ou audit de sécurité complet.

## Version 0.2 — nouvelle interface et profils
- **26/26 tests unitaires réussis localement et dans GitHub Actions** : les 21 précédents et cinq scénarios supplémentaires.
- Parcours Chromium existants adaptés à l’accueil, complétés par UI-11 à UI-14 (14/14 scénarios réussis dans GitHub Actions).
- FAM-01 : migration V0.1 sans perte ; FAM-02 : validation profils et agendas liés ; FAM-03 : persistance du profil ; RES-05 : budget inconnu et statut prévu ; DASH-01 : prochains éléments sans doublons.
- UI-11 : profil modifié et persistant ; UI-12 : agenda individuel et filtre tous ; UI-13 : budget inconnu préservé ; UI-14 : accueil, raccourci jour et largeur mobile.
- Commit testé : `bb64edd5605fc1fa42b14d1e714a60e779b3e5f1`. [CI réussie](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/53129491370), [unitaires](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/53129491370/job/164522522811), [navigateur](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/53129491370/job/164522523044), [déploiement Pages réussi](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/53129491416).
- Tests 390 px sur Chromium simulé, pas sur appareil Android réel. Création d’un nouveau profil : contrôle navigateur spécifique restant à exécuter.
- Accès sécurisé entre téléphones, données médicales réelles et notifications : non validés, restent hors périmètre.

## Résultats 2027-01-01 — v0.1.0
- **21/21 tests unitaires exécutés et réussis** avec Node 24.24.0 : commandes `npm test`, `node --check src/app.js`, `node --check src/core.js`.
- **10/10 parcours navigateur exécutés et réussis** dans GitHub Actions, sous Chromium avec une largeur mobile simulée. La tentative locale précédente était bloquée par l'absence de Chromium ; la CI a permis de lever ce blocage. [Logs navigateur](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/53127379360/job/164515957729).
- Aucun test de synchronisation, de sécurité backend, de notification push ou sur smartphone réel, aucun backend ni déploiement.
- Preuve brute locale : [unit-test-results.txt](unit-test-results.txt). [Logs unitaires CI](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/53127379360/job/164515957840). Commit testé : `2cc36c8261e8cdce907392326df92bf8a0282ba8`. Déploiement démonstration Pages : [run réussi](https://github.com/latelierdeguiltanas/atelier-guiltanas-apps/actions/runs/53127379229).

## Scénarios unitaires

| Identifiant | Vérifie | Résultat |
|---|---|---|
| CAL-01 | Lundi, changement de mois, année bissextile | Réussi |
| CAL-02 | Jours inclus, filtres | Réussi |
| CAL-03 | Validation dates/heures et agenda | Réussi |
| CAL-04 | Mise à jour sans doublon | Réussi |
| CAL-05 | Chevauchement même agenda et horaire contigu | Réussi |
| REC-01 | Hebdomadaire, intervalle, borne inclusive | Réussi |
| REC-02 | Quotidien et 31 du mois | Réussi |
| REC-03 | Anniversaire du 29 février | Réussi |
| REC-04 | Déplacer une occurrence hors de sa période | Réussi |
| REC-05 | Supprimer une occurrence seule | Réussi |
| REC-06 | Rejeter date hors série | Réussi |
| RES-01 | Réservation projetée une fois dans agenda | Réussi |
| RES-02 | Budget exact, annulations exclues | Réussi |
| RES-03 | Validation montants et dates | Réussi |
| DATA-01 | Persistance et aller-retour JSON | Réussi |
| DATA-02 | Rejeter sauvegarde invalide sans écraser | Réussi |
| DATA-03 | Rejeter doublons, version, couleur hostile | Réussi |
| TASK-01 | Attribution, échéance, statut | Réussi |
| SEC-01 | Démarrage sans données personnelles | Réussi |
| RES-04 | Événements à coordonner avec réservation | Réussi |
| DATA-04 | Échéances projetées dans l’agenda | Réussi |

## Parcours navigateur exécutés sur CI

| Identifiant | Vérifie | Résultat |
|---|---|---|
| UI-01 | Vue mobile 390 px, démarrage vide | Réussi |
| UI-02 | Création puis rechargement | Réussi |
| UI-03 | Série modifiée, occurrence isolée | Réussi |
| UI-04 | Réservation et solde, agenda lié | Réussi |
| UI-05 | Tâche cochée/filtrée | Réussi |
| UI-06 | Note et échappement de HTML | Réussi |
| UI-07 | Nouvel agenda et filtre | Réussi |
| UI-08 | Export JSON | Réussi |
| UI-09 | Shell et données après rechargement hors ligne | Réussi |
| UI-10 | Aucun incident JS non géré | Réussi |

## Règles de suivi
Un ticket est « validé » uniquement après ses critères d'acceptation ET les tests requis, avec commit, date, commande et preuve. Implémenté ≠ validé. Les fonctions encore sans code sont « à faire » ; les tests prévus mais non joués restent « non exécutés ». Toute régression réouvre un ticket. Pas de pourcentage de productivité arbitraire : compteur de scénarios réussis/exécutés/prévus par usage et par phase.
