# Contrôles navigateur

`parcours.py` pilote Chromium (Playwright pour Python, aucune dépendance npm) contre un serveur de test
**dont il remplace les données** :

- `parcours` : une page vide se remplit au clavier dans l'administration (validation, planification,
  rangement, suppression annulée, conflit entre deux onglets, session expirée), puis se visite
  (lien planifié absent, aucune requête externe ni cookie, lecteur au clic, compteurs, `/admin` en 404) ;
- `rendu <largeur>` : après le parcours, chaque écran en clair et en sombre, fenêtres centrées, sans
  débordement ni défaut WCAG 2.2 AA relevé par axe-core, avec une capture par écran.

Toute erreur de console fait échouer les deux, refus de la CSP compris.

## Lancer dans des pods k3s

Rien ne s'installe sur le poste. Dans un namespace jetable sur LightBlade : un pod `node:26-alpine`, un pod
`mcr.microsoft.com/playwright/python:v1.49.0-noble` et un Service `app` vers le premier (8080 et 8081).

1. Pod `node` : `npm ci && npm run build`, puis le serveur sur un dossier de données vide :

   ```sh
   NODE_ENV=production DONNEES=/work/donnees ADRESSE_PUBLIQUE=https://liens.synapsecore.fr node server/serveur.ts
   ```

2. Pod Playwright : `pip install --user --break-system-packages playwright==1.49.0`, y copier
   `qa/parcours.py` et `axe.min.js` (`npm pack axe-core@4`), puis :

   ```sh
   HOTE=app.<namespace>.svc SORTIE=/tmp/qa python3 parcours.py parcours
   HOTE=app.<namespace>.svc SORTIE=/tmp/qa python3 parcours.py rendu 320
   ```

3. Supprimer le namespace.
