import {
  BarList,
  BentoGrid,
  Button,
  Callout,
  ColumnChart,
  EmptyState,
  Skeleton,
  StatTile,
  Tile,
} from '@maximemarc/design-system';
import { ChartColumn, Eye, MousePointerClick } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { Compteurs, Lien } from '../../partage/modele.ts';
import { heureDeParis } from '../../partage/planification.ts';
import { enPanne, lireCompteurs, type Panne } from './api.ts';

const nombre = (valeur: number) => valeur.toLocaleString('fr-FR');

/** Les `combien` derniers jours, du plus ancien à aujourd'hui, à l'heure de Paris. */
function derniersJours(combien: number) {
  const aujourdhui = new Date(`${heureDeParis(new Date()).date}T00:00:00Z`).getTime();
  return Array.from({ length: combien }, (_, i) =>
    new Date(aujourdhui - (combien - 1 - i) * 86_400_000).toISOString().slice(0, 10),
  );
}

export function SectionVisites({ liens }: { liens: Lien[] }) {
  const [compteurs, setCompteurs] = useState<Compteurs | null>(null);
  const [panne, setPanne] = useState<Panne | null>(null);
  const charger = useCallback(() => {
    lireCompteurs().then(
      recus => {
        setCompteurs(recus);
        setPanne(null);
      },
      (cause: unknown) => setPanne(enPanne(cause)),
    );
  }, []);
  useEffect(charger, [charger]);

  if (panne)
    return (
      <Callout tone="warning" title={panne.titre}>
        <p>{panne.conseil}</p>
        <Button variant="secondary" onClick={charger}>
          Réessayer
        </Button>
      </Callout>
    );
  if (!compteurs)
    return (
      <div className="grid grid-cols-1 gap-21">
        <span className="sr-only" role="status">
          Chargement des visites
        </span>
        <Skeleton height={136} />
        <Skeleton height={220} />
      </div>
    );
  if (compteurs.total.vues === 0)
    return (
      <EmptyState
        icon={<ChartColumn size={24} />}
        headingLevel={2}
        title="Aucune visite pour l’instant"
        description="Les visites et les clics apparaîtront ici dès que votre adresse circulera."
      />
    );

  const mois = derniersJours(30).map(date => compteurs.jours[date] ?? { vues: 0, clics: {} });
  const vues = mois.reduce((somme, jour) => somme + jour.vues, 0);
  const clicsDe = (id: string) => mois.reduce((somme, jour) => somme + (jour.clics[id] ?? 0), 0);
  // Un lien supprimé garde ses clics dans le total, sans titre à afficher.
  const clics = mois.reduce((somme, jour) => somme + Object.values(jour.clics).reduce((a, b) => a + b, 0), 0);
  const classement = liens
    .map(({ id, titre }) => ({ id, titre, clics: clicsDe(id) }))
    .sort((a, b) => b.clics - a.clics);
  const plusClique = Math.max(1, classement[0]?.clics ?? 0);
  const semaine = derniersJours(7).map(date => ({
    label: date.slice(8),
    value: compteurs.jours[date]?.vues ?? 0,
  }));

  return (
    <div className="grid grid-cols-1 gap-34">
      <BentoGrid>
        <StatTile span={6} label="Visites" icon={Eye} value={nombre(vues)} caption="sur 30 jours" />
        <StatTile
          span={6}
          label="Clics"
          icon={MousePointerClick}
          value={nombre(clics)}
          caption="sur 30 jours"
        />
      </BentoGrid>
      <section className="grid grid-cols-1 gap-21">
        <h2 className="font-medium">Visites des 7 derniers jours</h2>
        <Tile>
          <ColumnChart title="Visites des 7 derniers jours" data={semaine} />
        </Tile>
      </section>
      {classement.length > 0 && (
        <section className="grid grid-cols-1 gap-21">
          <h2 className="font-medium">Clics par lien, sur 30 jours</h2>
          <BarList
            titre="Clics par lien, sur 30 jours"
            items={classement.map(({ id, titre, clics: total }) => ({
              cle: id,
              label: titre,
              valeur: nombre(total),
              part: total / plusClique,
            }))}
          />
        </section>
      )}
      <p className="text-discret">
        {nombre(compteurs.total.vues)} visites depuis l’ouverture. Vos propres visites comptent aussi.
      </p>
    </div>
  );
}
