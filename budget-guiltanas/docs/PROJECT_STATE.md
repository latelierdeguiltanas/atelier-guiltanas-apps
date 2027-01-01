# ÉTAT DU PROJET

Projet : `budget-guiltanas`

Emplacement GitHub : `latelierdeguiltanas/atelier-guiltanas-apps/budget-guiltanas/`

## Règle d'isolation
Aucune modification hors de `budget-guiltanas/` lors des travaux sur ce projet, sauf demande explicite de l'utilisateur.

## v0.8 — compatibilité avec les classeurs LCL et Crédit Agricole
Les structures des feuilles mensuelles et de l’onglet `EPARGNE` sont prises en charge. Les données privées restent dans les classeurs et l’application ; elles ne doivent pas figurer dans cette documentation.

## Import v0.8
Le lecteur Excel reconnaît automatiquement le classeur :
- LCL → compte courant LCL ;
- Crédit Agricole → compte courant Crédit Agricole.

Le fichier Crédit Agricole importe en une seule opération :
- tous les mois de compte courant disponibles ;
- les épargnes de l'onglet `EPARGNE` ;
- leurs soldes ;
- leurs titulaires ;
- leur banque ;
- leur historique de mouvements.

Un réimport :
- met à jour les épargnes par identifiant de source ;
- n'en crée pas de doublons ;
- préserve un nom personnalisé et un objectif d'épargne saisi dans l'application ;
- remplace les mois présents dans le fichier mais conserve les mois plus récents créés manuellement dans l'application.

## Comptes courants
LCL et Crédit Agricole restent totalement séparés :
- mois ;
- charges ;
- revenus ;
- budgets ;
- point de reprise ;
- rapprochement bancaire ;
- historique.

Les charges déjà marquées « ok » dans les Excel sont désormais aussi importées comme écritures réelles datées, ce qui fiabilise le rapprochement bancaire.

## Épargne
L'onglet Épargne reste indépendant des comptes courants.
Une épargne peut maintenant contenir :
- banque ;
- titulaire/personne ;
- nom ;
- usage ;
- solde actuel ;
- objectif facultatif ;
- solde d'ouverture ;
- historique importé.

## Synchronisation
La synchronisation Supabase reste préparée mais pas encore activée.
Ne pas réutiliser le projet Supabase `ile-aux-tempetes-hub`.

## Déploiement
GitHub Pages :
`/atelier-guiltanas-apps/budget-guiltanas/`

## Prochaines validations utilisateur
1. sélectionner/importer `Comptes CA 2026.xlsx` depuis Données ;
2. vérifier que l'application bascule automatiquement sur Crédit Agricole ;
3. parcourir les mois importés côté CA ;
4. ouvrir Épargne et vérifier les soldes importés ;
5. ouvrir une épargne et contrôler l'historique de mouvements ;
6. vérifier que les données LCL précédemment importées restent intactes.

## Installation
PWA autonome avec manifeste, icônes PNG et service worker dédié. L’installation ne change pas la clé de stockage des données.
