import { friendlyError } from '@maximemarc/design-system';
import type { Compteurs, Page } from '../../partage/modele.ts';

export type Etat = { version: number; page: Page };

/** Panne racontée à la personne : ce qui se passe, puis quoi faire. */
export class Panne extends Error {
  readonly titre: string;
  readonly conseil: string;
  /** Session expirée : se reconnecter dans un autre onglet garde ici ce qui n'est pas enregistré. */
  readonly session: boolean;
  /** Version plus récente trouvée sur le serveur (enregistrement refusé). */
  readonly actuel: Etat | undefined;
  constructor(titre: string, conseil: string, details: { session?: boolean; actuel?: Etat } = {}) {
    super(titre);
    this.titre = titre;
    this.conseil = conseil;
    this.session = details.session ?? false;
    this.actuel = details.actuel;
  }
}

export function enPanne(cause: unknown): Panne {
  if (cause instanceof Panne) return cause;
  const { title, description } = friendlyError(cause);
  return new Panne(title, description);
}

async function appeler<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  // Session expirée : oauth2-proxy redirige vers Pocket ID, un autre domaine que fetch ne peut pas
  // suivre. « manual » rend cette redirection visible au lieu d'une erreur de réseau trompeuse.
  const reponse = await fetch(chemin, {
    ...options,
    redirect: 'manual',
    signal: AbortSignal.timeout(15_000),
  });
  if (reponse.type === 'opaqueredirect' || reponse.status === 401)
    throw new Panne('Votre session a expiré', 'Reconnectez-vous dans un nouvel onglet, puis réessayez ici.', {
      session: true,
    });
  if (reponse.status === 409)
    throw new Panne(
      'La page a été modifiée ailleurs entre-temps',
      'Choisissez la version à garder : la vôtre, ou celle déjà enregistrée.',
      { actuel: (await reponse.json()) as Etat },
    );
  if (!reponse.ok) throw enPanne(reponse);
  return (await reponse.json()) as T;
}

export const lirePage = () => appeler<Etat & { adressePublique: string }>('/api/page');
export const lireCompteurs = () => appeler<Compteurs>('/api/compteurs');
export const enregistrerPage = (version: number, page: Page) =>
  appeler<Etat>('/api/page', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ version, page }),
  });
