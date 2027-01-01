# Feuille de route et suivi par usage

Date : 1er janvier 2027. Suivi des usages du projet QG familial, tickets identifiés QG-01 à QG-23. Aucun contenu personnel réel. La version publique est une démonstration seulement.

**États :** « validé — prototype local » = critères du ticket validés pour le prototype ; « implémenté localement » = code présent et tests de parcours réussis mais critères additionnels à vérifier. « partiel » = une partie du besoin existe. « à faire » = pas implémenté. « bloqué » = obstacle identifié. Un ticket validé exige les preuves détaillées dans TESTS.md.

## Ordre de livraison

1. V0.1 : prototype local et recette navigateur (QG-01 à 04, 09, 11, 15, 17, 22).
2. V0.2 : authentification, autorisation, synchronisation et rappels (QG-05 à 08), option d’hébergement privé et contrôles (QG-23).
3. V1 : migration progressive, voyages, rendez-vous et enfants, vue synthétique (QG-10, 12 à 14, 16).
4. Évolutions : documents et contacts, administration, budget, entretien et menus (QG-18 à 21), selon vos besoins réels.

## Tickets

| Ticket | Priorité | Domaine | Usage | État | Tests |
|---|---|---|---|---|---|
| QG-01 | P0 | Socle | Gouvernance du code et séparation du projet | Validé — code public | GIT-01; CI-01 |
| QG-02 | P0 | Agenda | Agenda et catégories configurables | Implémenté localement | CAL-01..04; UI-01,02,07 |
| QG-03 | P0 | Agenda | Récurrences et exceptions | Implémenté localement | REC-01..06; UI-03; TZ-01 à créer |
| QG-04 | P0 | Agenda | Chevauchements et recherche | Partiel | CAL-05; RES-04; recherche et affectation réelle à créer |
| QG-05 | P0 | Sécurité | Authentification et foyer privé | À faire | AUTH-01..06 à créer |
| QG-06 | P0 | Sécurité | Calendriers personnels et visibilité côté serveur | À faire | SEC-02..10 à créer |
| QG-07 | P0 | Synchronisation | Synchroniser deux téléphones | À faire | SYNC-01..09 à créer |
| QG-08 | P0 | Notifications | Rappels système et événements modifiés | À faire | NOTIF-01..08 à créer |
| QG-09 | P0 | Données | Sauvegarde, restauration et mode hors connexion | Partiel | DATA-01..04; UI-08,09; sauvegardes backend à créer |
| QG-10 | P0 | Migration | Import ICS avec aperçu ; accès officiel TimeTree à attendre | Partiel | ICAL-01..03; UI-42 |
| QG-11 | P1 | Réservations | Réservations, paiements et agenda lié | Validé — prototype local | RES-01..04; DATA-04; UI-04 |
| QG-12 | P1 | Voyages | Dossiers de séjour, annuaire pratique centre/taxi | Partiel | TRAVEL-01; UI-41 |
| QG-13 | P1 | Vacances | Contacts et transports uniquement ; aucun suivi médical | Partiel | TRAVEL-01; UI-41 |
| QG-14 | P1 | Enfants | École, activités et qui dépose/récupère | À faire | KIDS-01..06 à créer |
| QG-15 | P1 | Listes | Courses, tâches et échéances | Implémenté localement | TASK-01; DATA-04; UI-05 |
| QG-16 | P1 | Accueil | Aujourd'hui, semaine, ce qui reste à confirmer | Partiel | UI-01; DASH-01..06 à créer |
| QG-17 | P2 | Notes | Carnet d'idées et activités | Implémenté localement | UI-06; NOTE-02..03 à créer |
| QG-18 | P2 | Administration | Dossiers, démarches et délais | À faire | ADMIN-01..05 à créer |
| QG-19 | P2 | Documents | Pièces jointes et contacts privés | À faire | DOC-01..08 à créer |
| QG-20 | P2 | Budget | Budget familial et échéances hors réservations | À faire | BUD-01..06 à créer |
| QG-21 | P2 | Maison | Entretien maison et véhicules | À faire | HOME-01..05 à créer |
| QG-22 | P0 | Recette | Qualité mobile et accessibilité | Partiel | UI-01..10; AND-01..06 à créer |
| QG-23 | P0 | Mise en service | Déploiement instance privée et récupération | À faire | DEP-01..08 à créer |

## Critères d’acceptation détaillés

### QG-01 — Gouvernance du code et séparation du projet

Isoler le code de démonstration public dans un dossier dédié, organiser le suivi et protéger les données réelles.

**Acceptation** : Code et tickets sans informations personnelles; chemin dédié; historique versionné; aucune instance réelle exposée.

### QG-02 — Agenda et catégories configurables

Créer, renommer, colorer, filtrer plusieurs agendas, visualiser mois/semaine/jour/année.

**Acceptation** : Naviguer et afficher les événements multijours; filtrer une catégorie; rejeter dates invalides; désactiver ou supprimer catégorie sans orphelins.

### QG-03 — Récurrences et exceptions

Quotidien, hebdomadaire, mensuel, annuel; modifier/supprimer une occurrence ou la série.

**Acceptation** : Conserver les autres occurrences, respecter borne et exceptions déplacées; tester mois courts, février, heure d'été, changement de règle.

### QG-04 — Chevauchements et recherche

Détecter les conflits horaires et les événements qui recouvrent une réservation, ajouter recherche multi-agendas et disponibilités.

**Acceptation** : Horaire contigu non conflictuel; annulation exclue; signaler conflit sur une même personne même si deux catégories; filtre et recherche fonctionnels.

### QG-05 — Authentification et foyer privé

Un seul accès familial partagé et mémorisé sur chaque appareil, avec une option d’installation PWA. Les comptes individuels ne sont pas demandés à ce stade.

**Acceptation** : Deux appareils ouvrent leur foyer à partir du même lien privé ; aucun secret familial ni donnée personnelle en clair dans le dépôt. Révocation par appareil non disponible.

### QG-06 — Calendriers personnels et visibilité côté serveur

Distinction privé/partagé/occupé; accès par membre, RLS/grants si Supabase, stockage sûr.

**Acceptation** : Tests API et lecture directe inter-foyers, modification, suppression, subscriptions, refus par défaut.

### QG-07 — Synchroniser deux téléphones

Événements, tâches, réservations, notes synchronisés, changements concurrents, déconnexion/reconnexion.

**Acceptation** : Création A → B, modification B → A, conflit détecté, suppression propagée; pas de doublon après reconnexion; aucun écrasement silencieux.

### QG-08 — Rappels système et événements modifiés

Rappels paramétrables, récurrences, changement/annulation, respect des permissions.

**Acceptation** : Tester écran verrouillé, téléphone éteint/reconnecté, autorisation refusée, heure locale, confidentialité; suppresser les rappels annulés.

### QG-09 — Sauvegarde, restauration et mode hors connexion

JSON de test local déjà présent; cache shell; prévoir sauvegarde sécurisée et file de synchronisation.

**Acceptation** : Import invalide ne corrompt rien; restauration complète testée; PWA offline vérifiée; aucune donnée sensible en clair sans validation.

### QG-10 — Transition progressive depuis TimeTree

Import ICS standard, aperçu et sélection par agenda, dédoublonnage. TimeTree : export non disponible selon le support, ancienne API arrêtée ; intégration officielle MCP annoncée pour début 2027, accès réel à vérifier lorsqu’elle sera disponible.

**Acceptation** : Importer échantillon autorisé, récurrences et fuseau conservés; détecter doublons; annuler un import; coexistence puis décision utilisateur.

### QG-11 — Réservations, paiements et agenda lié

Statuts, dates, lieu, référence, montant total, payé, échéance, solde, détection événements concomitants.

**Acceptation** : Une seule source dans l'agenda, calcul au centime, statut annulé exclu, échéance projetée, validation dates/paiements.

### QG-12 — Dossiers de séjour et transition

Regrouper étapes, transport, participants, réservations, idées, catégories, conditions d'annulation, tâches, confirmations.

**Acceptation** : Construire un séjour multi-étapes fictif; afficher confirmations, budget global, trajet et checklist; lier les rendez-vous à coordonner sans les dupliquer.

### QG-13 — Services utiles pour les vacances

Aucun module de suivi médical : les seuls éléments spécifiques sont les contacts publics de centres de dialyse vacancière, taxis et transports et informations pratiques par pays.

**Acceptation** : destination issue du séjour et modifiable ; coordonnées directes vérifiées et sourcées ; pas de garantie de place, tarif ou remboursement ; aucun suivi de séance ni dossier médical.

### QG-14 — École, activités et qui dépose/récupère

Événements récurrents, responsables, lieux, matériel, vacances et anniversaires; accès adultes uniquement.

**Acceptation** : Activité récurrente, exception vacances, attribution du trajet, rappel affaire à préparer, vue du planning par enfant.

### QG-15 — Courses, tâches et échéances

Listes personnalisées, tâche cochable, attribution de catégorie, échéance dans agenda; prochaine étape vraie attribution utilisateur, commentaires et tâches récurrentes.

**Acceptation** : Créer/éditer/finir, filtrer, échéance disparaît une fois terminée; synchronisation à valider séparément.

### QG-16 — Aujourd'hui, semaine, ce qui reste à confirmer

Agenda du jour, réservations en attente, tâches à échéance; prévoir briefing semaine et priorités.

**Acceptation** : Vue synthétique, changement d'agenda, événements/échéances exacts; pas de détails privés dans une vue non autorisée.

### QG-17 — Carnet d'idées et activités

Notes classées, idées de sorties, favoris; transformation d'une idée en réservation ou événement ultérieurement.

**Acceptation** : Créer modifier supprimer, validation saisie et rendu sans HTML actif; lier projet et événement plus tard.

### QG-18 — Dossiers, démarches et délais

Responsable, statut, prochaine action, pièces attendues, échéance, historique minimal; liens vers agenda.

**Acceptation** : Dossier fictif, rappel date limite, action terminée, accès contrôlé; aucune pièce réelle dans GitHub.

### QG-19 — Pièces jointes et contacts privés

Stockage dédié privé, accès via autorisation, expiration des liens, suppression, taille et formats; contacts utiles.

**Acceptation** : Accès membre autorisé, rejet extérieur, expiration/révocation, suppression, copie de sauvegarde restaurée.

### QG-20 — Budget familial et échéances hors réservations

Budget prévisionnel, engagements, dépenses fictives, paiements, abonnements, exports; pas de connexion bancaire en V1.

**Acceptation** : Centimes exacts; ventilation et échéances; confidentialité compte et export; aucun identifiant bancaire.

### QG-21 — Entretien maison et véhicules

Tâches récurrentes, dates, garanties, rendez-vous, historique et coûts; option menus et courses liées.

**Acceptation** : Échéances récurrentes sans doublon, report d'entretien, liste de courses depuis menus si retenu.

### QG-22 — Qualité mobile et accessibilité

Les 10 parcours Chromium sont réussis. Poursuivre les tests Android réels, tailles, contraste, contrôles tactiles, installation et accessibilité.

**Acceptation** : 10 scénarios Chromium réussis; deux appareils testés, clavier et accessibilité de base; aucune erreur JS.

### QG-23 — Déploiement instance privée et récupération

Choisir hébergement séparé, authentification obligatoire, procédure sauvegarde et restauration, tests de sécurité et coût.

**Acceptation** : Accès anonyme refusé, deux membres autorisés, restauration testée, consentement et confidentialité, aucune exposition GitHub Pages.

