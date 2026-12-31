import { Button, EmptyState, Skeleton } from '@maximemarc/design-system';
import { CloudOff } from 'lucide-react';
import { StrictMode, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useRacine } from '../commun/racine.ts';
import { Admin } from './Admin.tsx';
import { enPanne, lirePage, type Panne } from './api.ts';

function Attente({ panne, reessayer }: { panne: Panne | null; reessayer: () => void }) {
  useRacine('sauge');
  return (
    <main className="mx-auto grid max-w-[40rem] gap-21 p-34">
      {panne ? (
        <EmptyState
          icon={<CloudOff size={24} />}
          headingLevel={2}
          title={panne.titre}
          description={panne.conseil}
          action={
            <Button onClick={panne.session ? () => location.reload() : reessayer}>
              {panne.session ? 'Se reconnecter' : 'Réessayer'}
            </Button>
          }
        />
      ) : (
        <>
          <span className="sr-only" role="status">
            Chargement de votre page
          </span>
          <Skeleton height={48} />
          <Skeleton height={89} />
          <Skeleton height={89} />
        </>
      )}
    </main>
  );
}

function Demarrage() {
  const [recu, setRecu] = useState<Awaited<ReturnType<typeof lirePage>> | null>(null);
  const [panne, setPanne] = useState<Panne | null>(null);
  const charger = useCallback(() => {
    lirePage().then(setRecu, (cause: unknown) => setPanne(enPanne(cause)));
  }, []);
  useEffect(charger, [charger]);
  if (!recu) return <Attente panne={panne} reessayer={charger} />;
  return (
    <Admin initial={{ version: recu.version, page: recu.page }} adressePublique={recu.adressePublique} />
  );
}

const conteneur = document.getElementById('racine');
if (conteneur)
  createRoot(conteneur).render(
    <StrictMode>
      <Demarrage />
    </StrictMode>,
  );
