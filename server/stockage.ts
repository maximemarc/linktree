// Les deux fichiers du volume : page.json (contenu, numéro de version) et compteurs.json.
// Écriture atomique : fichier temporaire sur le même volume, puis renommage. Un lecteur, ou la
// sauvegarde borg, voit toujours l'ancien fichier ou le nouveau, jamais un fichier à moitié écrit.
import { randomUUID } from 'node:crypto';
import { open, readFile, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { pageVide, type Compteurs, type Page } from '../partage/modele.ts';
import { heureDeParis } from '../partage/planification.ts';

/** Jours de détail gardés ; au-delà, seuls les totaux restent. */
export const joursGardes = 400;

export type Enregistrement = { version: number; page: Page };

async function lireJson<T>(fichier: string, defaut: T): Promise<T> {
  try {
    return JSON.parse(await readFile(fichier, 'utf8')) as T;
  } catch (erreur) {
    // Absent : premier démarrage. Illisible : l'erreur remonte, on n'écrase pas des données.
    if ((erreur as NodeJS.ErrnoException).code === 'ENOENT') return defaut;
    throw erreur;
  }
}

async function ecrireJson(fichier: string, valeur: unknown) {
  const temporaire = `${fichier}.${randomUUID()}.tmp`;
  try {
    const descripteur = await open(temporaire, 'wx', 0o640);
    try {
      await descripteur.writeFile(JSON.stringify(valeur));
      await descripteur.sync();
    } finally {
      await descripteur.close();
    }
    await rename(temporaire, fichier);
  } catch (erreur) {
    await rm(temporaire, { force: true });
    throw erreur;
  }
}

/** Exécute les tâches l'une après l'autre : lire puis écrire ne s'entrelace jamais. */
function enSerie() {
  let precedente: Promise<unknown> = Promise.resolve();
  return <T>(tache: () => Promise<T>): Promise<T> => {
    const suivante = precedente.then(tache, tache);
    precedente = suivante.catch(() => undefined);
    return suivante;
  };
}

export function creerStockage(dossier: string) {
  const fichierPage = join(dossier, 'page.json');
  const fichierCompteurs = join(dossier, 'compteurs.json');
  const pageEnSerie = enSerie();
  const compteursEnSerie = enSerie();

  const lirePage = () => lireJson<Enregistrement>(fichierPage, { version: 0, page: pageVide });

  /** Enregistre si `version` est bien celle du disque ; sinon rend l'état actuel sans rien écrire. */
  const ecrirePage = (version: number, page: Page) =>
    pageEnSerie(async () => {
      const actuel = await lirePage();
      if (actuel.version !== version) return { enregistre: false, ...actuel };
      const suivant = { version: version + 1, page };
      await ecrireJson(fichierPage, suivant);
      return { enregistre: true, ...suivant };
    });

  const lireCompteurs = () =>
    lireJson<Compteurs>(fichierCompteurs, { total: { vues: 0, clics: {} }, jours: {} });

  // Les visites s'accumulent en mémoire et ne touchent le disque que toutes les quelques secondes.
  // On ajoute à ce que contient le fichier au lieu de l'écraser : pendant un déploiement, l'ancien
  // et le nouveau pod comptent en même temps.
  let attente: { jour: string; lien: string | null }[] = [];
  const compter = (lien: string | null, instant: Date) =>
    attente.push({ jour: heureDeParis(instant).date, lien });

  const viderCompteurs = () =>
    compteursEnSerie(async () => {
      if (attente.length === 0) return;
      const lot = attente;
      attente = [];
      try {
        const compteurs = await lireCompteurs();
        for (const { jour, lien } of lot) {
          const duJour = (compteurs.jours[jour] ??= { vues: 0, clics: {} });
          for (const comptage of [compteurs.total, duJour])
            if (lien === null) comptage.vues += 1;
            else comptage.clics[lien] = (comptage.clics[lien] ?? 0) + 1;
        }
        const recents = Object.entries(compteurs.jours).sort(([a], [b]) => b.localeCompare(a));
        compteurs.jours = Object.fromEntries(recents.slice(0, joursGardes));
        await ecrireJson(fichierCompteurs, compteurs);
      } catch (erreur) {
        attente = [...lot, ...attente];
        throw erreur;
      }
    });

  return { lirePage, ecrirePage, lireCompteurs, compter, viderCompteurs };
}
export type Stockage = ReturnType<typeof creerStockage>;
