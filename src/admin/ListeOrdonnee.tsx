import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

type Element = { id: string; titre: string };

/**
 * Liste qu'on range avec des boutons Monter et Descendre : au clavier comme au doigt, sans glisser
 * (WCAG 2.5.7). Le focus suit l'élément déplacé, et sa nouvelle place est annoncée.
 */
export function ListeOrdonnee<T extends Element>({
  nom,
  elements,
  onChange,
  onModifier,
  onSupprimer,
  children,
}: {
  nom: string;
  elements: T[];
  onChange: (elements: T[]) => void;
  onModifier: (element: T) => void;
  onSupprimer: (element: T) => void;
  children: (element: T) => ReactNode;
}) {
  const [annonce, setAnnonce] = useState('');
  const liste = useRef<HTMLOListElement>(null);
  const aFocaliser = useRef<string | null>(null);
  // Déplacer un élément dans le DOM lui fait perdre le focus : on le lui rend.
  useEffect(() => {
    if (!aFocaliser.current) return;
    liste.current?.querySelector<HTMLElement>(`[data-commande="${aFocaliser.current}"]`)?.focus();
    aFocaliser.current = null;
  }, [elements]);

  const deplacer = (rang: number, pas: -1 | 1) => {
    const element = elements[rang];
    const voisin = elements[rang + pas];
    if (!element || !voisin) return;
    const suite = [...elements];
    suite[rang] = voisin;
    suite[rang + pas] = element;
    aFocaliser.current = `${element.id}:${pas}`;
    setAnnonce(`« ${element.titre} » en position ${rang + pas + 1} sur ${elements.length}`);
    onChange(suite);
  };

  return (
    <>
      <ol ref={liste} aria-label={nom} className="grid grid-cols-1">
        {elements.map((element, rang) => (
          <li
            key={element.id}
            className="flex flex-wrap items-start justify-end gap-8 border-t border-trait py-13 first:border-t-0"
          >
            <div className="min-w-0 flex-[1_1_16rem]">{children(element)}</div>
            <div className="flex gap-5">
              {([-1, 1] as const).map(pas => {
                const possible = elements[rang + pas] !== undefined;
                const Fleche = pas === -1 ? ArrowUp : ArrowDown;
                return (
                  <button
                    key={pas}
                    type="button"
                    data-commande={`${element.id}:${pas}`}
                    // aria-disabled et non disabled : arrivé au bout, le bouton garde le focus.
                    aria-disabled={!possible}
                    aria-label={`${pas === -1 ? 'Monter' : 'Descendre'} « ${element.titre} »`}
                    className="icon-button aria-disabled:opacity-40"
                    onClick={() => deplacer(rang, pas)}
                  >
                    <Fleche size={20} aria-hidden="true" />
                  </button>
                );
              })}
              <button
                type="button"
                className="icon-button"
                aria-label={`Modifier « ${element.titre} »`}
                onClick={() => onModifier(element)}
              >
                <Pencil size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button"
                aria-label={`Supprimer « ${element.titre} »`}
                onClick={() => onSupprimer(element)}
              >
                <Trash2 size={20} aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ol>
      <p className="sr-only" role="status">
        {annonce}
      </p>
    </>
  );
}
