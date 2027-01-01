// Point d'entrée : un processus, deux ports.
//   PORT_PUBLIC (8080) : page publique, lecture seule et compteurs ;
//   PORT_ADMIN  (8081) : /admin et son API, derrière le SSO.
// Node exécute ce fichier tel quel (il retire les types) : ni construction, ni dépendance.
import { mkdir } from 'node:fs/promises';
import type { Server } from 'node:http';
import { join, resolve } from 'node:path';
import { creerServeurAdmin } from './admin.ts';
import { creerServeurPublic } from './publique.ts';
import { creerStockage } from './stockage.ts';

const env = process.env;
const donnees = resolve(env.DONNEES ?? 'donnees');
const racine = resolve(env.RACINE ?? 'dist');
const adressePublique = (env.ADRESSE_PUBLIQUE ?? 'http://localhost:8080').replace(/\/$/, '');
if (env.NODE_ENV === 'production' && env.LIENS_UTILISATEUR_DEV)
  throw new Error('LIENS_UTILISATEUR_DEV ouvre l’administration à tous : interdit en production.');

if (env.NODE_ENV !== 'production') await mkdir(donnees, { recursive: true });
const stockage = creerStockage(donnees);
await stockage.lirePage(); // volume absent ou fichier illisible : échouer au démarrage, pas à la visite

const publique = creerServeurPublic({ stockage, racine: join(racine, 'publique'), adressePublique });
const admin = creerServeurAdmin({
  stockage,
  racine: join(racine, 'admin'),
  adressePublique,
  groupe: env.GROUPE_ADMIN ?? 'admins',
  utilisateurDev: env.LIENS_UTILISATEUR_DEV,
});
const ecouter = (serveur: Server, port: number, nom: string) =>
  serveur.listen(port, () => console.log(`${nom} sur :${port}`));
ecouter(publique, Number(env.PORT_PUBLIC ?? 8080), 'Page publique');
ecouter(admin, Number(env.PORT_ADMIN ?? 8081), 'Administration');

const vider = () =>
  stockage.viderCompteurs().catch((erreur: unknown) => console.error('Compteurs non écrits :', erreur));
const minuteur = setInterval(() => void vider(), 10_000);

let arret = false;
async function arreter() {
  if (arret) return;
  arret = true;
  clearInterval(minuteur);
  await Promise.all(
    [publique, admin].map(
      serveur =>
        new Promise(fini => {
          serveur.close(fini);
          serveur.closeIdleConnections();
        }),
    ),
  );
  await vider();
  process.exit(0);
}
process.on('SIGTERM', () => void arreter());
process.on('SIGINT', () => void arreter());
