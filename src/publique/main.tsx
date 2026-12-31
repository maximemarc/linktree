import { EmptyState } from '@maximemarc/design-system';
import { SearchX } from 'lucide-react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { PagePublique } from '../../partage/modele.ts';
import { BoutonTheme } from '../commun/BoutonTheme.tsx';
import { PageLiens } from '../commun/PageLiens.tsx';
import { useRacine } from '../commun/racine.ts';

/** Page écrite par le serveur dans le HTML ; null pour une adresse qui n'existe pas. */
const page = JSON.parse(document.getElementById('donnees')?.textContent ?? 'null') as PagePublique | null;

/** sendBeacon part même si la page se ferme aussitôt, et ne retarde pas l'ouverture du lien. */
const compter = (chemin: string) => navigator.sendBeacon(chemin);

function Publique() {
  const theme = useRacine(page?.accent ?? 'sauge');
  return (
    <div className="mx-auto grid min-h-svh w-full max-w-[34rem] grid-rows-[auto_1fr_auto] gap-13 px-21 pb-34">
      <div className="flex justify-end pt-13">
        <BoutonTheme {...theme} />
      </div>
      <main className="min-w-0">
        {page ? (
          <PageLiens page={page} auClic={id => compter(`/api/clic/${id}`)} />
        ) : (
          <EmptyState
            icon={<SearchX size={24} />}
            headingLevel={2}
            title="Page introuvable"
            description="L’adresse est peut-être incomplète."
            action={
              <a className="button button-secondary" href="/">
                Voir les liens
              </a>
            }
          />
        )}
      </main>
      <footer className="pt-34 text-center text-discret">
        Ce site ne dépose aucun cookie. Il compte les visites et les clics, sans savoir qui les fait.
      </footer>
    </div>
  );
}

if (page?.nom) compter('/api/vue');
const conteneur = document.getElementById('racine');
if (conteneur)
  createRoot(conteneur).render(
    <StrictMode>
      <Publique />
    </StrictMode>,
  );
