// Contrôle complet d'une page. L'administration s'en sert avant d'envoyer ; le serveur le refait et
// n'enregistre que l'objet reconstruit ici, champ par champ : rien d'inconnu n'est gardé.
import { iconeProposee, lireAdresse, motifsReference } from './adresses.ts';
import {
  accents,
  icones,
  limites,
  type Accent,
  type Icone,
  type Lien,
  type Page,
  type Planification,
  type Widget,
} from './modele.ts';

/** Chemin du champ (« liens.2.adresse ») et phrase à afficher à côté. */
export type Erreurs = Record<string, string>;
export type Resultat<T> = { valeur: T; erreurs: Erreurs };

const objet = (valeur: unknown): Record<string, unknown> =>
  typeof valeur === 'object' && valeur !== null ? (valeur as Record<string, unknown>) : {};
const texte = (valeur: unknown) => (typeof valeur === 'string' ? valeur.normalize('NFC').trim() : '');
const motifId = /^[A-Za-z0-9-]{1,40}$/;

export function validerPlanification(brut: unknown): Resultat<Planification | null> {
  if (brut === null || brut === undefined) return { valeur: null, erreurs: {} };
  const o = objet(brut);
  const erreurs: Erreurs = {};
  const lire = (champ: string, motif: RegExp, message: string) => {
    const lu = texte(o[champ]);
    if (!lu) return null;
    if (!motif.test(lu)) erreurs[champ] = message;
    return lu;
  };
  const date = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  const heure = /^([01]\d|2[0-3]):[0-5]\d$/;
  const debut = lire('debut', date, 'Choisissez une date valide.');
  const fin = lire('fin', date, 'Choisissez une date valide.');
  const heureDebut = lire('heureDebut', heure, 'Choisissez une heure valide.');
  const heureFin = lire('heureFin', heure, 'Choisissez une heure valide.');
  const jours = Array.isArray(o.jours)
    ? [...new Set(o.jours)].filter(j => Number.isInteger(j) && j >= 0 && j <= 6).sort((a, b) => a - b)
    : [];
  if (debut && fin && fin < debut) erreurs.fin = 'La fin doit suivre le début.';
  if (heureDebut && heureFin && heureFin <= heureDebut)
    erreurs.heureFin = 'L’heure de fin doit suivre l’heure de début, le même jour.';
  const vide = !debut && !fin && !heureDebut && !heureFin && (jours.length === 0 || jours.length === 7);
  return { valeur: vide ? null : { debut, fin, jours, heureDebut, heureFin }, erreurs };
}

const longueur = (valeur: string, max: number, vide: string) =>
  !valeur ? vide : valeur.length > max ? `${max} caractères au plus.` : undefined;

export function validerLien(brut: unknown): Resultat<Lien> {
  const o = objet(brut);
  const erreurs: Erreurs = {};
  const titre = texte(o.titre);
  const erreurTitre = longueur(titre, limites.titre, 'Donnez un titre à ce lien.');
  if (erreurTitre) erreurs.titre = erreurTitre;
  const adresse = lireAdresse(texte(o.adresse));
  if (!adresse)
    erreurs.adresse =
      'Saisissez une adresse en https://, une adresse e-mail, ou un numéro précédé de « tel: ».';
  const planification = validerPlanification(o.planification);
  for (const [champ, message] of Object.entries(planification.erreurs))
    erreurs[`planification.${champ}`] = message;
  return {
    valeur: {
      id: motifId.test(texte(o.id)) ? texte(o.id) : crypto.randomUUID(),
      titre,
      adresse: adresse ?? texte(o.adresse),
      icone: icones.includes(o.icone as Icone) ? (o.icone as Icone) : iconeProposee(adresse ?? ''),
      actif: o.actif !== false,
      planification: planification.valeur,
    },
    erreurs,
  };
}

export function validerWidget(brut: unknown): Resultat<Widget> {
  const o = objet(brut);
  const erreurs: Erreurs = {};
  const titre = texte(o.titre);
  const erreurTitre = longueur(titre, limites.titre, 'Donnez un titre à ce contenu.');
  if (erreurTitre) erreurs.titre = erreurTitre;
  const type = o.type === 'spotify' ? 'spotify' : 'youtube';
  const reference = texte(o.reference);
  if (!motifsReference[type].test(reference))
    erreurs.reference = 'Collez l’adresse d’une vidéo YouTube ou d’un contenu Spotify.';
  const id = motifId.test(texte(o.id)) ? texte(o.id) : crypto.randomUUID();
  return { valeur: { id, type, titre, reference }, erreurs };
}

const signatures: Record<string, (octets: Uint8Array) => boolean> = {
  'image/jpeg': o => o[0] === 0xff && o[1] === 0xd8 && o[2] === 0xff,
  'image/png': o => [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((octet, i) => o[i] === octet),
  'image/webp': o =>
    String.fromCharCode(...o.slice(0, 4)) === 'RIFF' && String.fromCharCode(...o.slice(8, 12)) === 'WEBP',
};

/** Type et octets d'une photo en data:, ou null : type annoncé et signature doivent concorder. */
export function lireAvatar(donnees: string): { type: string; octets: Uint8Array<ArrayBuffer> } | null {
  const [, type, base64] =
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(donnees) ?? [];
  if (!type || !base64 || base64.length > limites.avatar * 1.4) return null;
  try {
    const octets = Uint8Array.from(atob(base64), caractere => caractere.charCodeAt(0));
    return octets.length <= limites.avatar && signatures[type]?.(octets) ? { type, octets } : null;
  } catch {
    return null;
  }
}

function validerListe<T extends { id: string }>(
  brut: unknown,
  max: number,
  champ: string,
  valider: (element: unknown) => Resultat<T>,
  erreurs: Erreurs,
): T[] {
  const elements: unknown[] = Array.isArray(brut) ? brut : [];
  if (elements.length > max) erreurs[champ] = `${max} éléments au plus.`;
  const vus = new Set<string>();
  return elements.slice(0, max).map((element, rang) => {
    const { valeur, erreurs: details } = valider(element);
    for (const [nom, message] of Object.entries(details)) erreurs[`${champ}.${rang}.${nom}`] = message;
    // Un identifiant en double fausserait les compteurs de clics.
    if (vus.has(valeur.id)) valeur.id = crypto.randomUUID();
    vus.add(valeur.id);
    return valeur;
  });
}

export function validerPage(brut: unknown): Resultat<Page> {
  const o = objet(brut);
  const erreurs: Erreurs = {};
  const nom = texte(o.nom);
  const erreurNom = longueur(nom, limites.nom, 'Indiquez le nom à afficher en haut de la page.');
  if (erreurNom) erreurs.nom = erreurNom;
  const bio = texte(o.bio);
  if (bio.length > limites.bio) erreurs.bio = `${limites.bio} caractères au plus.`;
  const avatar = typeof o.avatar === 'string' && o.avatar ? o.avatar : null;
  if (avatar && !lireAvatar(avatar)) erreurs.avatar = 'Choisissez une photo JPEG, PNG ou WebP.';
  const accent = Object.hasOwn(accents, texte(o.accent)) ? (texte(o.accent) as Accent) : 'sauge';
  const liens = validerListe(o.liens, limites.liens, 'liens', validerLien, erreurs);
  const widgets = validerListe(o.widgets, limites.widgets, 'widgets', validerWidget, erreurs);
  return { valeur: { nom, bio, avatar, accent, liens, widgets }, erreurs };
}

export const sansErreur = (erreurs: Erreurs) => Object.keys(erreurs).length === 0;
