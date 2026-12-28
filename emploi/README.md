# Espace Emploi personnel

Accès : https://latelierdeguiltanas.github.io/atelier-guiltanas-apps/emploi/

## Parcours mobile

Quatre onglets distincts : Mon CV, Mon emploi salarié, Mes compétences Atelier, Mes financements. Sous-rubriques courtes, listes de quatre éléments avec pagination. Aucun compte à créer. Aucune formation de programmation imposée.

## Données et récupération

IndexedDB emploi-professionnel-vaults version 2 conserve les anciens coffres sans les modifier. Le nouvel espace utilise une clé AES-GCM locale, sauvegardée dans le magasin device. Il s’ouvre automatiquement : ce mode ne constitue pas un contrôle d’accès contre une personne utilisant le même navigateur. Aucun document privé n’est envoyé dans GitHub. Les anciennes données nécessitent leur ancien mot de passe une fois pour être récupérées ; l’ancien coffre reste intact.

Sauvegarde portable chiffrée avec un mot de passe choisi à l’export (12 caractères minimum). Restaurer une sauvegarde remplace seulement le nouvel espace après confirmation. Pas de synchronisation distante automatique. Effacer les données du navigateur sans sauvegarde fait perdre les données et la clé.

## CV

Import local de PDF avec couche texte, DOCX et TXT. Extraction déterministe et propositions à relire ; pas d’OCR, pas d’inférence de compétences ni de diplôme. Les PDF scannés sont conservés sans prétendre en extraire le contenu. Avant intégration, une version antérieure du CV est archivée. Bibliothèque de missions sélectionnables. Création d’un vrai PDF local ; partage de fichier via Web Share si pris en charge, sinon téléchargement puis pièce jointe manuelle. L’outil n’envoie pas d’email automatiquement et mailto ne peut pas joindre un fichier. Aide IA : prépare un brief texte à transmettre volontairement, sans coordonnées directes.

## Formations

Douze fiches : IA, vente, Fusion, Blender, FDM, résine et gestion de projet. Usages salarié / Atelier / communs ajustables. Sources, durée, tarif HT/TTC ou statut TVA, certificat exact et réserves visibles. Budget PSE inconnu tant que non renseigné. Aucun accord automatique : demande, accord écrit référencé, refus ou hors PSE distingués. CPF séparé, jamais présumé accepté après un refus PSE. Les tarifs publics ne sont pas additionnés avec des devis. Les montants approuvés ne comptent que pour les formations gardées ; contrôles de dépassement du devis.

## Offres

emploi/scripts/collect_offers.py lit le RSS officiel CEA PACA (20 dernières offres observées), conserve uniquement des métadonnées et accumule les liens sur 90 jours. Ce n’est pas tout le stock et une annonce conservée peut avoir expiré. Dernière présence dans le flux et date de collecte enregistrées. Les portails directs ITER, F4E, Assystem, Onet et Orano sont distingués ; aucune aspiration de ces portails n’est annoncée. France Travail et Indeed restent des recherches complémentaires. En panne réseau, la copie précédente et les offres personnelles sont conservées.

Le workflow séparé .github/workflows/emploi-offres.yml collecte quotidiennement et relance pages.yml via workflow_dispatch. Il ne modifie que emploi/offres.json. Le workflow Pages existant reste inchangé. Le bouton Actualiser charge la dernière collecte publiée, sans déclencher le serveur.

## Dépendances locales

PDF.js 3.11.174 (Apache-2.0), Mammoth 1.8.0 (BSD-2-Clause), jsPDF 2.5.2 (MIT) conservés sous vendor/. Ils ne contactent pas de service IA et traitent le fichier dans le navigateur. Les imports et PDF nécessitent une première visite en ligne pour le cache hors connexion.

## Périmètre

Modifications de l’outil sous emploi/, nouveau workflow de collecte isolé et raccourci dans centre-synchronisation/index.html. Aucune modification de Forge, du budget ou des autres applications. Les contrôles et limitations sont consignés dans emploi/VALIDATION.md.
