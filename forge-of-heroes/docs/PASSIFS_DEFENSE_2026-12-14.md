# Détail des passifs de défense et d’initiative

Le signalement concernait un Barbare avec AGI 0, CON +3, DEF 16, affichant « Base 11 · Armure +5 · Bouclier +0 », sans Peau de pierre ni Armure de vent. Ce total comprend déjà le +1 DEF de Réflexes éclair : 10 + 0 + 1 + 5 = 16. CON ne remplace pas AGI sans une capacité qui le prévoit.

Le défaut identifié est l’absence du nom du passif dans la décomposition. Les règles actuelles ajoutent bien +1 DEF et +3 INIT à l’acquisition de Réflexes éclair. Aucun bonus numérique supplémentaire n’est appliqué par cette modification.

La fiche commune décompose désormais les contributions permanentes enregistrées, notamment la part `legacyReplaced` déjà appliquée avant le carnet de règles. Elle indique « Base 10 · Réflexes éclair +1 · Armure +5 · Bouclier +0 ». L’initiative reçoit aussi son détail. Les vues simple, complète, inventaire et caractéristiques utilisent les mêmes totaux ; les sauvegardes et les carnets de progression restent inchangés.

## Vérifications reproductibles

- `fiches-personnages/tests/defense-passives.cjs` : nouvelle création Forge avec identité imprévue ; anciennes structures avec et sans carnet de règles reproduisant les nombres signalés ; armure portée et retirée ; acquisition N3 → N4 → N5, relecture après chaque montée ; seuil de rang 5 (+2 DEF) ; absence de double application et de modification des données.
- `fiches-personnages/tests/party-n3-n5-browser.cjs` : contrôles des valeurs DEF et INIT réellement affichées, et des noms des passifs après montée et rechargement. Barbare sur fiche directe et installation individuelle, en clair et sombre sur mobile. Les autres configurations de l’équipe conservent leurs contrôles de progression.
- Tests de mise à jour et de cache : version `20261214-passive-details-2`, cache `guiltanas-player-v55-passive-details`. Les données de jeu ne sont pas effacées.

La sauvegarde privée du personnage signalé n’était pas accessible. Le diagnostic de son total s’appuie sur les valeurs et les capacités confirmées par le joueur ; les vérifications automatisées utilisent des références synthétiques, sans publication de la sauvegarde privée. Ce contrôle ciblé ne certifie pas tous les passifs de tous les profils.
