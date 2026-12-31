// Modèle de la page, partagé par le serveur, la page publique et l'administration.

/** Accents proposés : tous vérifiés en contraste par le design system (accentContrast). */
export const accents = {
  sauge: { nom: 'Sauge', couleur: '#477b60' },
  bleu: { nom: 'Bleu', couleur: '#2270b0' },
  canard: { nom: 'Canard', couleur: '#1f7a7a' },
  ocre: { nom: 'Ocre', couleur: '#a76510' },
  terracotta: { nom: 'Terracotta', couleur: '#b35435' },
  rose: { nom: 'Rose', couleur: '#c52c73' },
  ardoise: { nom: 'Ardoise', couleur: '#59616e' },
  encre: { nom: 'Encre', couleur: '#2f2f2f' },
} as const;
export type Accent = keyof typeof accents;

export const icones = [
  'site',
  'lien',
  'courriel',
  'telephone',
  'article',
  'document',
  'agenda',
  'lieu',
  'musique',
  'video',
  'boutique',
  'soutien',
  'instagram',
  'x',
  'tiktok',
  'youtube',
  'github',
  'linkedin',
  'discord',
] as const;
export type Icone = (typeof icones)[number];

/**
 * Quand un lien est visible. Tout est facultatif et se cumule ; dates et heures s'entendent à
 * l'heure de Paris, bornes de dates comprises, heure de fin exclue. Jours : 0 = dimanche ; liste
 * vide = tous les jours.
 */
export type Planification = {
  debut: string | null;
  fin: string | null;
  jours: number[];
  heureDebut: string | null;
  heureFin: string | null;
};

export type Lien = {
  id: string;
  titre: string;
  /** https:, mailto: ou tel: uniquement (voir adresses.ts). */
  adresse: string;
  icone: Icone;
  actif: boolean;
  planification: Planification | null;
};

export type Widget = {
  id: string;
  type: 'youtube' | 'spotify';
  titre: string;
  /** Identifiant seul, jamais une adresse : « dQw4w9WgXcQ », « playlist/37i9dQ… ». */
  reference: string;
};

export type Page = {
  nom: string;
  bio: string;
  /** Photo en data:image/jpeg|png|webp, réduite par le navigateur avant l'envoi. */
  avatar: string | null;
  accent: Accent;
  liens: Lien[];
  widgets: Widget[];
};

/** Ce que reçoit un visiteur : rien de masqué, de planifié ni de compté n'y figure. */
export type PagePublique = Omit<Page, 'liens'> & {
  liens: Pick<Lien, 'id' | 'titre' | 'adresse' | 'icone'>[];
};

export type Comptage = { vues: number; clics: Record<string, number> };
/** Totaux depuis l'origine, et détail par jour (AAAA-MM-JJ, heure de Paris). */
export type Compteurs = { total: Comptage; jours: Record<string, Comptage> };

export const limites = {
  nom: 50,
  bio: 280,
  titre: 100,
  adresse: 500,
  liens: 50,
  widgets: 6,
  /** Octets de la photo décodée : 400 × 400 en JPEG en fait une cinquantaine de milliers. */
  avatar: 200_000,
} as const;

export const pageVide: Page = { nom: '', bio: '', avatar: null, accent: 'sauge', liens: [], widgets: [] };
