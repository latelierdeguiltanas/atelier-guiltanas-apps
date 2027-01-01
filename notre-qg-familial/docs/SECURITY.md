# Sécurité et architecture

## Prototype
Application statique publique sans appels externes, service worker limité au code statique, localStorage non chiffré. Un hébergement GitHub Pages peut partager l'origine avec d'autres applications du même domaine ; aucune donnée réelle ne doit y être saisie. L'instance sécurisée devra utiliser une origine et un backend distincts. Interdit aux données réelles tant que l'authentification, les contrôles d'accès, les sauvegardes et les tests de sécurité ne sont pas validés. Le mode « personnalisé » concerne seulement des catégories d'agenda, pas des permissions d'utilisateur.

## Copie autonome personnelle (facultative)
Une copie HTML hors ligne peut être livrée directement au propriétaire dans son espace privé, séparément du code public. Elle n’active ni le service worker ni localStorage : modifications en mémoire uniquement, export/import manuel JSON en clair. Le fichier et ses exports sont à conserver dans un emplacement privé ; ne jamais déployer ou commiter cette copie. L’instance réelle sécurisée et synchronisée reste à déployer.

## Cible (proposition non provisionnée)
- PWA mobile-first avec deux comptes individuels et accès au même foyer. Connexion robuste et révocation de sessions.
- Base de données dédiée au projet (par exemple Supabase distinct, après validation des coûts et des conditions d'hébergement). Aucun couplage aux bases professionnelles. Aucun compte de production créé à ce stade.
- Modèle : households, memberships, calendars, calendar_members, events, exceptions, tasks, bookings, payments, reminders, notes, audit_log minimal. Identifiants UUID, timestamps, version de ligne et suppression logique. Un événement privé est autorisé à son propriétaire seulement ; option de partager une plage occupée sans titre ni détails.
- Autorisation côté serveur, politique de refus par défaut ; vérification d'appartenance au foyer et de la visibilité pour toutes les lectures/écritures, API, subscriptions, fichiers. Ne jamais se fier au contrôle d'interface seul. Pour Supabase : politiques RLS et grants testés, aucun secret de service dans le frontend.
- Invitation à usage unique et à durée limitée ; aucun lien public d'adhésion ; contrôle de révocation. Aucun partage avec les enfants ni tiers sans décision explicite.
- HTTPS, chiffrage au repos selon hébergeur, chiffrement et politique d'accès aux sauvegardes, minimisation des données, notification sans détail sensible, pas de collecte publicitaire ni analytics.
- Synchronisation multi-appareils : file locale de changements non sensibles, idempotence, gestion version/conflit, tombstones, résolutions explicites et historique. Éviter la persistance hors ligne de données sensibles ; définir avec le foyer ce qui peut rester sur l'appareil.
- Pièces jointes : uniquement après politiques d'accès et suppression, stockage privé, limites de taille, type, liens à durée courte, test d'accès inter-foyers. Avant toute vraie donnée de santé, évaluer le cadre de protection des données et l'hébergement adéquat. L'app n'est pas un dispositif de soin.

## Validation avant utilisation réelle
1. Authentification deux comptes, associé et non associé ; compte extérieur incapable de lire/écrire/écouter quoi que ce soit du foyer.
2. Calendrier privé, événement privé, documents et notifications : tests négatifs sur les routes API directes, pas seulement sur l'UI.
3. Accès supprimé après révocation et expiration d'une invitation ; jetons et clés absents du code/logs.
4. Changement simultané, suppression, mise à jour hors ligne, panne, reconnexion, restauration complète ; aucune perte silencieuse.
5. Notifications sans détails privés, heure locale et récurrence, annulation et refus de permission.
6. Hébergement privé **de l'instance réelle** (un dépôt privé n'est pas une application authentifiée). La démonstration publique sur Pages reste réservée aux exemples fictifs ; l'instance réelle nécessite une authentification vérifiée et une origine distincte.
7. Plan de sauvegarde et récupération testé ; règles de suppression, purges, durée de conservation et réponse aux incidents.
8. Tests réels sur les deux appareils avec données fictives ; validation par les deux adultes avant migration.
