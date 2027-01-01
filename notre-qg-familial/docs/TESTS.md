# Matrice de recette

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
