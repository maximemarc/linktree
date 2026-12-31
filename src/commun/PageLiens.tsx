import { AppIcon, EmptyState, Tile, TileLink } from '@maximemarc/design-system';
import { Link } from 'lucide-react';
import type { PagePublique } from '../../partage/modele.ts';
import { icones } from './icones.ts';
import { Lecteur } from './Lecteur.tsx';

/** La page telle que la voit un visiteur ; l'administration s'en sert aussi pour l'aperçu. */
export function PageLiens({ page, auClic }: { page: PagePublique; auClic?: (id: string) => void }) {
  if (!page.nom)
    return (
      <EmptyState
        icon={<Link size={24} />}
        headingLevel={2}
        title="Page en préparation"
        description="Revenez bientôt : les liens arrivent."
      />
    );
  return (
    <div className="grid grid-cols-1 gap-34">
      <header className="grid justify-items-center gap-13 text-center">
        {page.avatar ? (
          <img
            src={page.avatar}
            alt=""
            width={96}
            height={96}
            className="size-[96px] rounded-full object-cover"
          />
        ) : (
          <AppIcon label={page.nom} size="xl" round />
        )}
        <h1 className="max-w-full text-titre">{page.nom}</h1>
        {page.bio && <p className="max-w-full whitespace-pre-line">{page.bio}</p>}
      </header>

      {page.liens.length > 0 && (
        <nav aria-label="Liens">
          <ul className="grid grid-cols-1 gap-13">
            {page.liens.map(({ id, titre, adresse, icone }) => {
              const { Icone } = icones[icone];
              return (
                <li key={id}>
                  <Tile interactive>
                    <span className="flex items-center gap-13">
                      <Icone size={24} aria-hidden="true" className="shrink-0" />
                      {/* Même onglet : les applications installées s'ouvrent, y compris depuis le
                          navigateur intégré d'Instagram ou de TikTok. */}
                      <TileLink
                        href={adresse}
                        external={false}
                        onClick={() => auClic?.(id)}
                        className="min-w-0 font-medium"
                      >
                        {titre}
                      </TileLink>
                    </span>
                  </Tile>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {page.widgets.length > 0 && (
        <section aria-label="À voir et à écouter" className="grid grid-cols-1 gap-21">
          {page.widgets.map(widget => (
            <Lecteur key={`${widget.id}-${widget.reference}`} widget={widget} />
          ))}
        </section>
      )}
    </div>
  );
}
