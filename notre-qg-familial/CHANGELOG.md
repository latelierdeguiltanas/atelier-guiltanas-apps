# Changelog

## 0.9.0 — installation, vacances pratiques et migration agenda
- Bouton Installer et guide de secours, même lien familial mémorisé par appareil.
- Annuaire de voyage : centres de dialyse vacancière et taxis, pays, contacts vérifiés, téléphone, itinéraire, sources et démarches. Pas de suivi médical.
- Import iCalendar local par agenda, sélection préalable, descriptions facultatives, répétitions simples et doublons ; série complexe signalée. TimeTree : annonce officielle, support et import prêt pour un fichier compatible, aucune connexion directe non autorisée.

## 0.8.0 — scanner les listes de courses
- Capture caméra arrière ou image importée, reconnaissance OCR française sur appareil, progression et rotation.
- Correction du texte avant ajout groupé, quantités conservées, doublons ouverts ignorés, articles à cocher et synchronisation habituelle.
- Actifs OCR locaux préparés automatiquement à la publication ; les photos ne sont pas conservées.
- Tests de parsing et recette navigateur avec une image fictive générée.

## 0.7.0 — partage familial chiffré et ajout express
- Projet Supabase séparé ; relais chiffré avec jeton distinct, RLS sans accès client direct et écriture conditionnelle par révision.
- Lien familial partagé, coffre local préservé, synchronisation automatique au premier plan, mode hors ligne, fusion et arbitrage des conflits.
- Quatre raccourcis d’ajout du quotidien.
- Tests unitaires et scénarios à deux contextes navigateur ; pas de test sur téléphones personnels.

## 0.6.0 — budgets des événements et vacances
- Dépenses facultatives par événement et dépenses supplémentaires par réservation, catégories, montants prévus/payés, inconnues, reste et dépassement.
- Regroupement des voyages contigus et budget global, étapes, détail par catégorie, événements liés sans doublon.
- Aperçu sur l’accueil et le calendrier. Les budgets ne figurent pas dans la vue enfants.
- Six contrôles unitaires et trois parcours navigateur supplémentaires.

## 0.5.1 — filtres et lisibilité mobile
- Tous et les quatre profils dans une seule rangée mobile ; initiales cohérentes avec les rôles affichés.
- Test de persistance des personnes concernées dans le coffre privé après fermeture.

## 0.5.0 — événements multi-personnes
- Choix d’un ou plusieurs membres avec cases colorées, sélection de toute la famille.
- Badges nominatifs dans les listes et initiales colorées dans le mois, filtres individuels toutes catégories.
- Participants conservés en modification, récurrences et coffre; chevauchements par personne, anciens événements compatibles sans migration destructive.
- Six tests unitaires et trois parcours navigateur supplémentaires.

## 0.4.2 — accès direct au foyer
- Invitation privée autoportante, sans import manuel ni phrase à saisir.
- Initialisation chiffrée, fragment effacé, appareil mémorisé par clé non exportable ; verrouillage réversible avec le lien personnel.
- Réouverture sans perte, rejet d’une invitation incompatible. Trois tests unitaires et quatre nouveaux parcours navigateur.

## 0.4.1 — accès au foyer et thème Android
- Accueil initial : choisir explicitement son espace familial ou les exemples fictifs.
- Lien `?setup=1` ouvre directement l’import ou le déverrouillage local.
- Déclaration des deux schémas de couleur avec palette claire explicite ; simulation Chromium du mode sombre automatique. La validation Android réelle reste nécessaire.
- Cache PWA versionné et 3 nouveaux parcours navigateur.

## 0.4.0 — expérience familiale visuelle
- Palette saturée par usage, cartes très arrondies, illustrations pictographiques, libellés lisibles et navigation simplifiée.
- Profils avec relation familiale et âge déclaré facultatif.
- Vue « Voir avec les enfants » en lecture seule : aujourd’hui, demain et prochain séjour ; sans budget et sans rendez-vous adultes, selon les calendriers.
- Import de mise à jour des profils correspondants sans remplacer les autres données privées.
- 32/32 unitaires et 20/20 parcours Chromium réussis en CI.

## 0.3.1 — correctif visuel
- Corrige le compte à rebours du prochain séjour, avec assertion de non-régression.

## 0.3.0 — expérience mobile & coffre privé
- Interface lumineuse lavande, pêche et blancs, contraste et densité mobile retravaillés.
- Démo préremplie avec profils anonymes fictifs, planning et deux séjours.
- Import d’un fichier familial privé hors dépôt, coffre local chiffré avec phrase secrète, enregistrement et sauvegarde chiffrés.
- Toujours sans synchronisation, sans compte serveur, ni données personnelles dans GitHub.
- 29/29 tests unitaires et 17/17 parcours navigateur réussis en CI ; déploiement Pages réussi.

## 0.2.0 — expérience familiale
- Accueil quotidien, semaine rapide, accès direct par profil familial, actions rapides et navigation simplifiée.
- Refonte mobile et bureau, cartes et filtres d’agenda plus lisibles, formulaires tactiles.
- Profils familiaux modifiables liés à leur agenda ; migration sans perte des sauvegardes V0.1.
- Statut Prévu et budgets inconnus distincts des montants à zéro.
- Copie autonome personnelle possible, séparée du code public, sans synchronisation ni stockage automatique.
- 26/26 scénarios unitaires et 14/14 scénarios Chromium réussis dans GitHub Actions ; déploiement Pages réussi. Tests sur Android réel à faire.

## 0.1.0 — 2027-01-01 (prototype public, instance réelle non déployée)
- Agenda configurable, vues jour/semaine/mois/année, récurrences/occurrences.
- Réservations et état de paiement, projection dans l'agenda, échéances et détection de chevauchements.
- Listes, notes, sauvegardes locales de test.
- Manifeste PWA et mise en cache du shell.
- 21 scénarios unitaires et 10 scénarios Chromium passés via GitHub Actions. Tests Android réels à faire.
- Vision, backlog, matrice de recette et architecture de confidentialité.
