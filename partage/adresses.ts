// Adresses des liens et des widgets : une liste blanche de protocoles, et des identifiants extraits
// des adresses YouTube et Spotify plutôt que des adresses gardées telles quelles.
import { limites, type Icone, type Widget } from './modele.ts';

/**
 * Adresse complète d'un lien à partir de ce qui a été saisi (« exemple.fr », « moi@exemple.fr »),
 * ou null si elle est refusée. Seuls https:, mailto: et tel: passent : ni javascript:, ni data:, ni
 * http: en clair.
 */
export function lireAdresse(saisie: string): string | null {
  const brut = saisie.trim();
  if (!brut || brut.length > limites.adresse || /[\s<>"\\]/.test(brut.replaceAll(' ', ''))) return null;

  if (/^tel:/i.test(brut)) {
    const numero = brut.slice(4).replace(/[ .()-]/g, '');
    return /^\+?\d{3,15}$/.test(numero) ? `tel:${numero}` : null;
  }
  const courriel = brut.replace(/^mailto:/i, '');
  if (/^[^\s@/?#:]+@[^\s@/?#:]+\.[a-z]{2,}$/i.test(courriel)) return `mailto:${courriel}`;
  if (brut.includes(' ')) return null;

  // « exemple.fr:8443 » ressemble à un protocole : seul un nom sans point suivi de « : » en est un.
  const avecProtocole = /^[a-z][a-z0-9+-]*:/i.test(brut);
  const url = URL.parse(avecProtocole ? brut : `https://${brut}`);
  if (!url || url.protocol !== 'https:' || url.username || url.password) return null;
  return /\.[a-z0-9-]{2,}$/i.test(url.hostname) ? url.href : null;
}

const domaines: [Icone, string[]][] = [
  ['instagram', ['instagram.com']],
  ['x', ['x.com', 'twitter.com']],
  ['tiktok', ['tiktok.com']],
  ['youtube', ['youtube.com', 'youtu.be']],
  ['github', ['github.com']],
  ['linkedin', ['linkedin.com']],
  ['discord', ['discord.gg', 'discord.com']],
  ['musique', ['spotify.com', 'soundcloud.com', 'deezer.com', 'music.apple.com']],
  ['video', ['twitch.tv', 'vimeo.com']],
  ['soutien', ['ko-fi.com', 'patreon.com', 'buymeacoffee.com', 'paypal.com', 'paypal.me']],
];

/** Icône proposée pour une adresse déjà lue par lireAdresse. */
export function iconeProposee(adresse: string): Icone {
  if (adresse.startsWith('mailto:')) return 'courriel';
  if (adresse.startsWith('tel:')) return 'telephone';
  const hote = URL.parse(adresse)?.hostname ?? '';
  const trouve = domaines.find(([, noms]) => noms.some(nom => hote === nom || hote.endsWith(`.${nom}`)));
  return trouve ? trouve[0] : 'site';
}

export const motifsReference: Record<Widget['type'], RegExp> = {
  youtube: /^[\w-]{11}$/,
  spotify: /^(track|playlist|album|artist|episode|show)\/[A-Za-z0-9]{10,40}$/,
};

/** Reconnaît une adresse YouTube ou Spotify et n'en garde que l'identifiant. */
export function lireWidget(saisie: string): Pick<Widget, 'type' | 'reference'> | null {
  const url = URL.parse(saisie.trim());
  if (!url || url.protocol !== 'https:') return null;
  const hote = url.hostname.replace(/^(www|m)\./, '');
  let type: Widget['type'];
  let reference: string;
  if (hote === 'youtu.be' || hote === 'youtube.com' || hote === 'youtube-nocookie.com') {
    type = 'youtube';
    const chemin = url.pathname.split('/').filter(Boolean);
    reference =
      hote === 'youtu.be'
        ? (chemin[0] ?? '')
        : (url.searchParams.get('v') ??
          (['embed', 'shorts', 'live'].includes(chemin[0] ?? '') ? (chemin[1] ?? '') : ''));
  } else if (hote === 'open.spotify.com') {
    type = 'spotify';
    reference = url.pathname
      .replace(/^\/intl-[a-z-]+/, '')
      .replace(/^\/embed/, '')
      .replace(/^\/|\/$/g, '');
  } else return null;
  return motifsReference[type].test(reference) ? { type, reference } : null;
}

/** Adresse du lecteur : les deux seules origines autorisées par frame-src. */
export const adresseLecteur = ({ type, reference }: Pick<Widget, 'type' | 'reference'>) =>
  type === 'youtube'
    ? `https://www.youtube-nocookie.com/embed/${reference}?autoplay=1`
    : `https://open.spotify.com/embed/${reference}`;

/** Adresse d'origine, pour réafficher un widget dans son formulaire. */
export const adresseWidget = ({ type, reference }: Pick<Widget, 'type' | 'reference'>) =>
  type === 'youtube'
    ? `https://www.youtube.com/watch?v=${reference}`
    : `https://open.spotify.com/${reference}`;
