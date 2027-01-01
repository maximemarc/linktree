// Port d'administration : /admin et son API. Le Middleware Traefik « sso-admins » exige une session
// Pocket ID du groupe « admins », puis remplace les en-têtes X-Auth-Request-* du navigateur par ceux
// d'oauth2-proxy ; seul Traefik joint ce port (NetworkPolicy). Ici on peut donc les croire. Le
// groupe est revérifié : un Middleware moins strict posé par erreur n'ouvrirait pas la page à tous.
import type { IncomingMessage } from 'node:http';
import { limites } from '../partage/modele.ts';
import { sansErreur, validerPage } from '../partage/validation.ts';
import {
  chargerFichiers,
  creerServeur,
  ErreurHttp,
  json,
  lireCorps,
  memeOrigine,
  sante,
  servirFichier,
  type Reponse,
} from './http.ts';
import type { Stockage } from './stockage.ts';

const csp = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

/** Photo en base64 (un tiers de plus que ses octets), et large place pour les textes. */
const corpsMax = Math.ceil(limites.avatar * 1.4) + 200_000;

export function creerServeurAdmin(options: {
  stockage: Stockage;
  racine: string;
  adressePublique: string;
  groupe: string;
  /** Développement seulement : identité à supposer quand aucun en-tête n'arrive. */
  utilisateurDev?: string | undefined;
}) {
  const { stockage, racine, adressePublique, groupe, utilisateurDev } = options;
  const fichiers = chargerFichiers(racine);
  const accueil = fichiers.get('/index.html');
  if (!accueil) throw new Error(`${racine}/index.html introuvable`);

  const verifierIdentite = (req: IncomingMessage) => {
    if (utilisateurDev) return;
    if (!req.headers['x-auth-request-user'])
      throw new ErreurHttp(401, 'Votre session a expiré. Rechargez la page pour vous reconnecter.');
    const groupes = String(req.headers['x-auth-request-groups'] ?? '').split(',');
    if (!groupes.some(nom => nom.trim() === groupe))
      throw new ErreurHttp(403, 'Votre compte n’a pas accès à cette administration.');
  };

  return creerServeur(csp, async (req, chemin): Promise<Reponse> => {
    if (chemin === '/sante') return sante;
    verifierIdentite(req);

    if (chemin === '/api/page' && req.method === 'PUT') {
      // Un formulaire d'un autre site ne peut envoyer ni ce type de contenu ni cet en-tête.
      if (!memeOrigine(req) || !req.headers['content-type']?.startsWith('application/json'))
        throw new ErreurHttp(403, 'Requête refusée.');
      let recu: { version?: unknown; page?: unknown } | null;
      try {
        recu = JSON.parse(await lireCorps(req, corpsMax)) as typeof recu;
      } catch (erreur) {
        if (erreur instanceof ErreurHttp) throw erreur;
        throw new ErreurHttp(400, 'Contenu illisible.');
      }
      if (!Number.isInteger(recu?.version)) throw new ErreurHttp(400, 'Version manquante.');
      const { valeur, erreurs } = validerPage(recu?.page);
      if (!sansErreur(erreurs)) return json(422, { erreur: 'Des champs sont à corriger.', erreurs });
      const { enregistre, version, page } = await stockage.ecrirePage(recu?.version as number, valeur);
      return enregistre
        ? json(200, { version, page })
        : json(409, { erreur: 'La page a été modifiée ailleurs entre-temps.', version, page });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD')
      return { statut: 405, entetes: { Allow: chemin === '/api/page' ? 'GET, HEAD, PUT' : 'GET, HEAD' } };
    if (chemin === '/api/page') return json(200, { ...(await stockage.lirePage()), adressePublique });
    if (chemin === '/api/compteurs') {
      await stockage.viderCompteurs();
      return json(200, await stockage.lireCompteurs());
    }
    if (chemin === '/') return { statut: 302, entetes: { Location: '/admin' } };
    if (chemin === '/admin' || chemin === '/admin/') return servirFichier(req, accueil, '/index.html');
    const fichier = chemin.startsWith('/admin/') ? fichiers.get(chemin.slice('/admin'.length)) : undefined;
    return fichier ? servirFichier(req, fichier, chemin) : json(404, { erreur: 'Page introuvable.' });
  });
}
