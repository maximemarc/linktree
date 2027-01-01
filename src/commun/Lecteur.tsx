import { Button } from '@maximemarc/design-system';
import { Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { adresseLecteur } from '../../partage/adresses.ts';
import type { Widget } from '../../partage/modele.ts';

const services = { youtube: 'YouTube', spotify: 'Spotify' };

/**
 * Lecteur YouTube ou Spotify. Rien n'est demandé à ces services avant le clic : la page n'affiche
 * d'abord qu'un titre et un bouton.
 */
export function Lecteur({ widget }: { widget: Widget }) {
  const [ouvert, setOuvert] = useState(false);
  const cadre = useRef<HTMLIFrameElement>(null);
  const service = services[widget.type];
  // Le bouton disparaît avec le clic : le focus passe au lecteur au lieu de se perdre.
  useEffect(() => {
    if (ouvert) cadre.current?.focus();
  }, [ouvert]);

  return (
    <article className="grid gap-13 border-t border-trait pt-21">
      <h2 className="font-medium">{widget.titre}</h2>
      {ouvert ? (
        <iframe
          ref={cadre}
          src={adresseLecteur(widget)}
          title={`${widget.titre}, lecteur ${service}`}
          className={`w-full rounded-(--radius) ${widget.type === 'youtube' ? 'aspect-video' : 'h-[352px]'}`}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <>
          <Button variant="secondary" onClick={() => setOuvert(true)}>
            <Play size={20} aria-hidden="true" />
            Lire avec {service}
          </Button>
          <p className="text-discret">
            {service} recevra alors votre adresse IP et pourra déposer des cookies.
          </p>
        </>
      )}
    </article>
  );
}
