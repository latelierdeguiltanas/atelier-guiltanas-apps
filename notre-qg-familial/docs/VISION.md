# Vision : remplacer progressivement les outils dispersés

Le but n'est pas de reproduire TimeTree. Il s'agit de conserver les usages appréciés (agenda partagé, couleurs, plusieurs agendas, visibilité immédiate) dans une interface originale, avec un suivi plus complet du foyer et des réservations.

## Principes de produit
- Agenda central, consultation mobile en trois gestes maximum pour les opérations simples.
- Une information, un seul enregistrement : une réservation est visible dans l'agenda ; les tâches et échéances y seront liées, pas dupliquées.
- Saisies rapides avec valeurs par défaut, vues filtrées par catégorie et personne, affichage de la disponibilité sans révéler un événement privé.
- Les confirmations et changements de date sont visibles aux deux adultes ; historique et correction faciles.
- Temps, démarches, budget, projets et vie quotidienne sont utiles, mais un module ne doit pas surcharger l'écran principal.
- Les deux adultes sont administrateurs du foyer par défaut (choix à valider). Aucun compte enfant requis en V1.
- Le code et la démonstration peuvent être publics ; l'instance et les données de chaque foyer doivent rester strictement privées.

## Parcours principaux

1. **Agenda partagé** : « Qui fait quoi aujourd'hui ? » Mois/semaine/jour/année, recherche, agenda personnel, commun, enfants, anniversaires, travail, soins, école, vacances, autres agendas configurables. Événement partagé/privé, statut, localisation, responsable, notes, récurrences, modifications ponctuelles, invitation, rappel, couleur.
2. **Voyages / réservations / sorties** : idée → à vérifier → option → réservé → terminé/annulé, dates et destinations, participants, prix, acomptes, solde et échéances, conditions d'annulation, contacts, justificatifs si stockage sûr, checklist de départ, trajet et liens utiles. Comparer les possibilités sans engager de dépense.
3. **Rendez-vous et soins** : informations purement logistiques (date, créneau, lieu, transport, accompagnement, préparation, rappel, confirmation). Série récurrente, séance déplacée, organisation autour des vacances, liste des contacts si consentement. Pas de diagnostic, de recommandations cliniques, de résultats d'analyse ou de dossier médical dans la première version. Pas d'affichage de détails médicaux sur écran verrouillé. Les séances sont planifiées uniquement conformément aux créneaux communiqués par l'équipe de soins.
4. **Enfants, école et activités** : réunions, sport, anniversaires, horaires, autorisations, affaires à préparer, qui emmène/cherche, vacances scolaires éventuellement importées depuis une source vérifiée. Aucune photo ni donnée scolaire sensible dans les premiers tests.
5. **Listes et tâches** : courses communes, maison, démarches, cadeaux, projets, attribution, échéance et récurrence, priorité, checklist d'un événement, historique et répartition de la charge.
6. **Budget des sorties et du foyer** : prévision, engagé, payé, à payer, remboursements et échéances. Pas de connexion bancaire en V1 ; aucun identifiant bancaire ni donnée sensible par défaut.
7. **Dossiers administratifs** : date limite, état, responsable, pièces attendues, numéro de dossier uniquement si sécurisé, rappel et historique.
8. **Notes et idées** : idées d'activités, lieux à visiter, favoris, sorties pour enfants, liste de souhaits, recettes, menus, liste de courses liée au menu (option).
9. **Maison et véhicules** : entretien périodique, contrôle technique, rendez-vous artisans, renouvellements, garanties, calendrier de maintenance.
10. **Documents et contacts** : documents de voyage, confirmations, contacts utiles, contrats, uniquement après tests d'autorisation de stockage et validation du périmètre.
11. **Vue Aujourd'hui et résumé hebdomadaire** : calendrier, tâches urgentes, réservations en attente, chevauchements, paiements et rendez-vous à confirmer sans détails sensibles dans les notifications.
12. **Transition depuis TimeTree** : ne pas supprimer l'existant ; vérifier les possibilités d'export autorisées, importer un format standard si fourni, sinon saisie assistée progressive ; fonctionnement parallèle et contrôle des doublons avant abandon de l'ancien agenda.

## Priorités
P0 : protection des données, vrai calendrier partagé, synchronisation fiable, récurrences, rappels, migration progressive.
P1 : réservations et voyages, logistique des rendez-vous, enfants, tâches, échéances et accueil.
P2 : documents, administration, menus, maintenance, budget avancé, recherche et intégrations.
