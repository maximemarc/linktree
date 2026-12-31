// Port public : la page, sa photo et deux compteurs. Aucune route d'administration ici, et l'en-tête
// X-Auth-Request-User n'y est jamais lu : un visiteur peut l'écrire lui-même sur cette route.
import { createHash } from 'node:crypto';
import type { PagePublique } from '../partage/modele.ts';
import { pagePublique } from '../partage/planification.ts';
import { lireAvatar } from '../partage/validation.ts';
import { chargerFichiers, creerServeur, memeOrigine, sante, servirFichier, type Reponse } from './http.ts';
import type { Stockage } from './stockage.ts';

const csp = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  'frame-src https://www.youtube-nocookie.com https://open.spotify.com',
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

const enTexte = (texte: string) =>
  texte.replace(/[&<>"']/g, caractere => `&#${caractere.charCodeAt(0)};`).replace(/\s+/g, ' ');
/** JSON posé dans une balise <script> : « < » échappé, donc aucune balise ne peut s'y fermer. */
const enScript = (valeur: unknown) => JSON.stringify(valeur).replaceAll('<', '\\u003c');

export function creerServeurPublic(options: {
  stockage: Stockage;
  racine: string;
  adressePublique: string;
  maintenant?: () => Date;
}) {
  const { stockage, racine, adressePublique, maintenant = () => new Date() } = options;
  const fichiers = chargerFichiers(racine);
  const gabarit = fichiers.get('/index.html')?.brut.toString('utf8') ?? '';
  if (!gabarit.includes('<!--tete-->') || !gabarit.includes('<!--donnees-->'))
    throw new Error(`${racine}/index.html : repères <!--tete--> et <!--donnees--> introuvables`);
  fichiers.delete('/index.html');

  const rendre = (page: PagePublique | null, statut: number): Reponse => {
    const titre = page ? page.nom || 'Page en préparation' : 'Page introuvable';
    const description = page?.bio || (page?.nom ? `Les liens de ${page.nom}` : '');
    const meta = (attribut: string, nom: string, contenu: string) =>
      contenu ? `<meta ${attribut}="${nom}" content="${enTexte(contenu)}">` : '';
    const tete = [
      `<title>${enTexte(titre)}</title>`,
      meta('name', 'description', description),
      meta('property', 'og:type', 'profile'),
      meta('property', 'og:title', titre),
      meta('property', 'og:description', description),
      meta('property', 'og:url', `${adressePublique}/`),
      page?.avatar ? meta('property', 'og:image', `${adressePublique}${page.avatar}`) : '',
      meta('name', 'twitter:card', 'summary'),
      page?.nom ? '' : meta('name', 'robots', 'noindex'),
    ].join('');
    return {
      statut,
      type: 'text/html; charset=utf-8',
      // Fonctions de remplacement : un « $& » dans une bio resterait du texte.
      corps: gabarit
        .replace('<!--tete-->', () => tete)
        .replace(
          '<!--donnees-->',
          () => `<script type="application/json" id="donnees">${enScript(page)}</script>`,
        ),
      entetes: { 'Cache-Control': 'no-store' },
    };
  };

  const avatarActuel = async () => {
    const { page } = await stockage.lirePage();
    const image = page.avatar ? lireAvatar(page.avatar) : null;
    const empreinte = page.avatar ? createHash('sha256').update(page.avatar).digest('hex').slice(0, 16) : '';
    return { page, image, empreinte };
  };

  return creerServeur(csp, async (req, chemin): Promise<Reponse> => {
    if (chemin === '/sante') return sante;

    if (chemin === '/api/vue' || chemin.startsWith('/api/clic/')) {
      if (req.method !== 'POST') return { statut: 405, entetes: { Allow: 'POST' } };
      if (!memeOrigine(req)) return { statut: 403 };
      const lien = chemin === '/api/vue' ? null : chemin.slice('/api/clic/'.length);
      if (lien !== null) {
        const { page } = await stockage.lirePage();
        const visibles = pagePublique(page, maintenant()).liens;
        // Seulement un lien affiché : un inconnu ne peut pas remplir le fichier de clés inventées.
        if (!visibles.some(({ id }) => id === lien)) return { statut: 404 };
      }
      stockage.compter(lien, maintenant());
      return { statut: 204 };
    }

    if (req.method !== 'GET' && req.method !== 'HEAD')
      return { statut: 405, entetes: { Allow: 'GET, HEAD' } };

    if (chemin === '/avatar') {
      const { image } = await avatarActuel();
      if (!image) return { statut: 404 };
      return {
        type: image.type,
        corps: Buffer.from(image.octets),
        // L'adresse porte l'empreinte de la photo (?v=…) : une nouvelle photo change d'adresse.
        entetes: { 'Cache-Control': 'public, max-age=86400' },
      };
    }
    if (chemin === '/') {
      const { page, image, empreinte } = await avatarActuel();
      const vue = pagePublique(page, maintenant());
      return rendre({ ...vue, avatar: image ? `/avatar?v=${empreinte}` : null }, 200);
    }
    const fichier = fichiers.get(chemin);
    return fichier ? servirFichier(req, fichier, chemin) : rendre(null, 404);
  });
}
