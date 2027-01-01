# Liens

Page de liens d'une seule personne, sur `https://liens.synapsecore.fr`. Construite avec Vite, React 19,
TypeScript, Tailwind 4 et [`@maximemarc/design-system`](https://github.com/maximemarc/design-system).

- **Page publique** : photo, présentation, liens, lecteurs YouTube et Spotify chargés au clic, clair et sombre.
- **Administration** (`https://liens-admin.synapsecore.fr`) : liens (ordre, masquage, planification à
  l'heure de Paris), profil, couleur d'accent, lecteurs, visites et clics, aperçu en direct, code QR.

## Fonctionnement

Un processus Node sans dépendance, deux ports :

| Port | Contenu                                              | Accès                          |
| ---- | ---------------------------------------------------- | ------------------------------ |
| 8080 | la page, sa photo, `/sante`, deux compteurs anonymes | public, lecture seule          |
| 8081 | `/admin` et `/api/*`                                 | SSO Pocket ID, groupe `admins` |

Le port public ne contient ni route ni fichier d'administration, et ne lit jamais `X-Auth-Request-User` :
un visiteur peut forger cet en-tête. Sur le port d'administration, Traefik le remplace par celui
d'oauth2-proxy ; ce port ne doit donc être joignable que par Traefik (NetworkPolicy du cluster).

Données, dans le dossier `DONNEES` : `page.json` (contenu et numéro de version) et `compteurs.json`
(totaux et 400 jours de détail, sans adresse IP ni identifiant). Écriture atomique : une copie du dossier
est toujours cohérente.

| Dossier                                   | Rôle                                                                           |
| ----------------------------------------- | ------------------------------------------------------------------------------ |
| `partage/`                                | modèle, validation, planification : même code pour le serveur et le navigateur |
| `server/`                                 | les deux serveurs et le stockage                                               |
| `src/publique`, `src/admin`, `src/commun` | les deux interfaces                                                            |
| `qa/`                                     | contrôles dans Chromium                                                        |

## Développer

`npm ci` demande un jeton `read:packages` dans `NODE_AUTH_TOKEN` (voir `.npmrc`).

```bash
npm run build && npm run serveur
```

```bash
npm run dev
```

La première commande sert la page publique sur 8080 et l'administration sur 8081, sans SSO ; la seconde
recharge l'administration à chaud, en s'appuyant sur la première. Avant de commiter : `npm run lint`,
`npm run typecheck`, `npm test`, `npm run format:check`.

| Variable                    | Défaut                  | Rôle                          |
| --------------------------- | ----------------------- | ----------------------------- |
| `DONNEES`                   | `donnees`               | dossier des données           |
| `ADRESSE_PUBLIQUE`          | `http://localhost:8080` | aperçus de partage et code QR |
| `GROUPE_ADMIN`              | `admins`                | groupe Pocket ID exigé        |
| `PORT_PUBLIC`, `PORT_ADMIN` | `8080`, `8081`          | ports                         |

## Publier

Étiquette `vX.Y.Z`, identique à la version de `package.json`, sur le commit fusionné dans `main` : le
workflow « Image » publie `ghcr.io/maximemarc/linktree:X.Y.Z`. Le déploiement se règle dans le dépôt
`infra-cluster` (`deploiements/linktree/values.yaml`).
