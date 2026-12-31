// Ce que les deux serveurs partagent : fichiers statiques, corps de requête, en-têtes.
import { readFileSync, readdirSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { extname, join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

export type Fichier = { type: string; brut: Buffer; gzip: Buffer | null };

/**
 * Charge tout un dossier construit en mémoire, indexé par chemin d'URL. Servir revient à chercher
 * une clé dans cette table : aucun chemin du disque n'est jamais formé à partir d'une requête.
 */
export function chargerFichiers(racine: string): Map<string, Fichier> {
  const entrees = readdirSync(racine, { recursive: true, withFileTypes: true });
  return new Map(
    entrees
      .filter(entree => entree.isFile())
      .map(entree => {
        const chemin = join(entree.parentPath, entree.name);
        const brut = readFileSync(chemin);
        const type = types[extname(chemin)] ?? 'application/octet-stream';
        const compressible = !type.startsWith('font/') && type !== 'application/octet-stream';
        return [`/${relative(racine, chemin)}`, { type, brut, gzip: compressible ? gzipSync(brut) : null }];
      }),
  );
}

export class ErreurHttp extends Error {
  readonly statut: number;
  constructor(statut: number, message: string) {
    super(message);
    this.statut = statut;
  }
}

export async function lireCorps(req: IncomingMessage, max: number): Promise<string> {
  const morceaux: Buffer[] = [];
  let taille = 0;
  for await (const morceau of req as AsyncIterable<Buffer>) {
    taille += morceau.length;
    if (taille > max) throw new ErreurHttp(413, 'Contenu trop volumineux.');
    morceaux.push(morceau);
  }
  return Buffer.concat(morceaux).toString('utf8');
}

export type Reponse = {
  statut?: number;
  type?: string;
  corps?: string | Buffer;
  entetes?: Record<string, string>;
};

export const json = (statut: number, valeur: unknown): Reponse => ({
  statut,
  type: 'application/json; charset=utf-8',
  corps: JSON.stringify(valeur),
  entetes: { 'Cache-Control': 'no-store' },
});

export const sante: Reponse = {
  type: 'text/plain; charset=utf-8',
  corps: 'ok\n',
  entetes: { 'Cache-Control': 'no-store' },
};

/** Fichier construit : nom à empreinte sous assets/, donc gardé un an ; le reste est revérifié. */
export function servirFichier(req: IncomingMessage, fichier: Fichier, chemin: string): Reponse {
  const accepte = /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
  const gzip = accepte ? fichier.gzip : null;
  return {
    type: fichier.type,
    corps: gzip ?? fichier.brut,
    entetes: {
      'Cache-Control': chemin.includes('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
      Vary: 'Accept-Encoding',
      ...(gzip ? { 'Content-Encoding': 'gzip' } : {}),
    },
  };
}

/**
 * Requête envoyée par une page de ce site. Sec-Fetch-Site est posé par le navigateur et ne peut pas
 * être modifié par un script ; absent (curl, vieux navigateur), la requête passe.
 */
export const memeOrigine = (req: IncomingMessage) =>
  ['same-origin', undefined].includes(req.headers['sec-fetch-site'] as string | undefined);

type Traiter = (req: IncomingMessage, chemin: string) => Reponse | Promise<Reponse>;

/** Serveur HTTP qui pose les en-têtes communs et transforme toute erreur en réponse. */
export function creerServeur(csp: string, traiter: Traiter) {
  const communs = {
    'Content-Security-Policy': csp,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  };
  const envoyer = (req: IncomingMessage, res: ServerResponse, reponse: Reponse) => {
    const { statut = 200, type, corps, entetes } = reponse;
    // Corps refusé ou pas lu en entier : la connexion ne peut pas resservir.
    if (!req.complete) res.setHeader('Connection', 'close');
    res.writeHead(statut, { ...communs, ...(type ? { 'Content-Type': type } : {}), ...entetes });
    res.end(req.method === 'HEAD' ? undefined : corps);
  };
  const serveur = createServer((req, res) => {
    const chemin = (req.url ?? '/').split('?', 1)[0] ?? '/';
    Promise.resolve()
      .then(() => traiter(req, chemin))
      .catch((erreur: unknown) => {
        if (erreur instanceof ErreurHttp) return json(erreur.statut, { erreur: erreur.message });
        console.error(`${req.method} ${chemin} :`, erreur);
        return json(500, { erreur: 'Le serveur a rencontré une erreur. Réessayez dans un instant.' });
      })
      .then(reponse => envoyer(req, res, reponse))
      .catch(() => res.destroy());
  });
  serveur.requestTimeout = 15_000;
  serveur.headersTimeout = 10_000;
  return serveur;
}
