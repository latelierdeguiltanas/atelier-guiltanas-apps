# Vérifications — 28 décembre 2026

## Parcours vérifiés avant publication

- Interface exécutée sous Chromium, viewport mobile 390 × 844 et bureau 1280 × 800. Quatre onglets en carrousel horizontal ; absence de débordement horizontal global. Captures relues.
- Premier lancement sans compte ni mot de passe, saisie du CV par bloc, conservation après rechargement.
- Génération d’un fichier PDF réel (%PDF), puis réimport du même PDF et extraction de son texte avec PDF.js.
- Import d’un DOCX de test et propositions relues avant intégration.
- Offre du flux vers une candidature, conservation au rechargement.
- Formation résine, choix de l’usage, financement PSE référencé et conservation. Double financement supérieur au devis rejeté dans le test DOM.
- Ancien coffre PBKDF2/AES-GCM de test récupéré avec son mot de passe, coffre source toujours présent. Ancien statut et notes de formation conservés.
- Export de sauvegarde chiffrée, modification du parcours puis restauration et ouverture directe après rechargement.
- Test DOM complémentaire : 18 vues, partage de fichier via API simulée, idées, filtrage, pagination, montants et conservation de l’état.
- RSS CEA public effectivement récupéré : 20 offres. Analyse XML, filtrage d’URL sur le domaine officiel, identifiants uniques ; un flux vide n’efface pas la copie précédente.
- Syntaxe JavaScript des scripts, parité catalogue JSON / catalogue intégré et présence des licences locales contrôlées.

## Limites de validation

- Ce sont des tests automatisés dans un navigateur et un DOM simulé, pas une validation physique sur le téléphone Android de l’utilisateur.
- Le partage natif vers Gmail/une autre application doit dépendre des capacités du téléphone ; le téléchargement de secours et la consigne de pièce jointe restent disponibles. Aucun email envoyé par les tests.
- PDF scannés sans texte : pas d’OCR. L’extraction n’est pas une analyse IA et ne garantit pas la bonne classification de tous les anciens CV.
- Hors connexion : service worker limité à emploi/ ; cache et portée contrôlés dans le code. Une recette réelle d’installation PWA et de coupure réseau sur Android reste à faire.
- Collecte CEA limitée aux dernières offres RSS PACA et à l’accumulation ultérieure ; pas d’aspiration automatique ITER/F4E/Indeed. Portails directs fournis. Une offre doit être relue sur sa source.
- Le code ne valide pas les accords PSE/CPF : le suivi repose sur les montants et références déclarés. Aucun montant d’enveloppe inventé.
- Publication et exécution du workflow quotidien sont vérifiées séparément après commit. Une publication réussie ne valide pas la mise à jour d’une ancienne PWA installée.

Recette reproductible : emploi/tests/README.md et trois scripts de tests locaux (données fictives uniquement).
