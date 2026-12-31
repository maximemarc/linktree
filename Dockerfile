# Liens : page publique (8080) et administration (8081), servies par server/serveur.ts. Node 26 exécute
# le TypeScript tel quel et le serveur n'a aucune dépendance : ni node_modules ni npm à l'exécution.
# Image publiée par .github/workflows/image.yml (étiquette vX.Y.Z) et déployée sur le cluster (dépôt
# infra-cluster, deploiements/linktree/). Le pod tourne en lecture seule : seul /donnees (volume
# persistant) est écrit.
FROM node:26-alpine AS construction
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
# @maximemarc/design-system vient de GitHub Packages, qui exige un jeton même en lecture. Il
# arrive en secret de construction, présent le temps de cette commande et absent des couches :
#   docker build --secret id=node_auth_token,env=NODE_AUTH_TOKEN .
RUN --mount=type=secret,id=node_auth_token,env=NODE_AUTH_TOKEN npm ci --no-audit --no-fund
COPY . .
RUN npm run typecheck && npm test && npm run build

FROM node:26-alpine
ENV NODE_ENV=production RACINE=/app/dist DONNEES=/donnees
WORKDIR /app
COPY --from=construction /app/dist ./dist
COPY package.json ./
COPY partage ./partage
COPY server ./server
USER 1000:1000
EXPOSE 8080 8081
CMD ["node", "server/serveur.ts"]
