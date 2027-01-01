import { Badge, Button, EmptyState, Modal, Switch, type NotifyWithAction } from '@maximemarc/design-system';
import { Link, Plus } from 'lucide-react';
import { useState } from 'react';
import { limites, type Lien } from '../../partage/modele.ts';
import { estVisible } from '../../partage/planification.ts';
import { icones } from '../commun/icones.ts';
import { FormulaireLien } from './FormulaireLien.tsx';
import { ListeOrdonnee } from './ListeOrdonnee.tsx';
import { resumer } from './planning.ts';

export function SectionLiens({
  liens,
  onChange,
  notifier,
}: {
  liens: Lien[];
  /** Reçoit la liste du moment, pas celle du dernier affichage : voir « Annuler ». */
  onChange: (changer: (liens: Lien[]) => Lien[]) => void;
  notifier: NotifyWithAction;
}) {
  // undefined : fenêtre fermée ; null : nouveau lien.
  const [ouvert, setOuvert] = useState<Lien | null | undefined>(undefined);
  const fermer = () => setOuvert(undefined);
  const valider = (lien: Lien) => {
    onChange(actuels => (ouvert ? actuels.map(l => (l.id === lien.id ? lien : l)) : [...actuels, lien]));
    fermer();
  };
  const supprimer = (lien: Lien) => {
    const rang = liens.indexOf(lien);
    onChange(actuels => actuels.filter(({ id }) => id !== lien.id));
    // Remis à sa place dans la liste du moment : ce qui a été modifié entre-temps reste.
    notifier(`« ${lien.titre} » supprimé`, 'info', {
      label: 'Annuler',
      onAction: () => onChange(actuels => actuels.toSpliced(rang, 0, lien)),
    });
  };
  const plein = liens.length >= limites.liens;
  const maintenant = new Date();

  return (
    <>
      {liens.length === 0 ? (
        <EmptyState
          icon={<Link size={24} />}
          headingLevel={2}
          title="Aucun lien"
          description="Ajoutez votre site, un réseau ou une adresse e-mail : ils s’afficheront dans cet ordre."
          action={<Button onClick={() => setOuvert(null)}>Ajouter un lien</Button>}
        />
      ) : (
        <>
          <Button
            variant="secondary"
            className="sm:justify-self-start"
            disabled={plein}
            onClick={() => setOuvert(null)}
          >
            <Plus size={20} aria-hidden="true" />
            Ajouter un lien
          </Button>
          {plein && <p className="text-discret">Vous avez atteint {limites.liens} liens.</p>}
          <ListeOrdonnee
            nom="Vos liens"
            elements={liens}
            onChange={suite => onChange(() => suite)}
            onModifier={setOuvert}
            onSupprimer={supprimer}
          >
            {lien => {
              const { Icone } = icones[lien.icone];
              return (
                <div className="flex items-start gap-13">
                  <Icone size={24} aria-hidden="true" className="shrink-0" />
                  <div className="grid min-w-0 flex-1 gap-5">
                    <span className="font-medium">{lien.titre}</span>
                    <span className="break-all text-discret">
                      {lien.adresse.replace(/^(https:\/\/|mailto:|tel:)/, '').replace(/\/$/, '')}
                    </span>
                    {lien.actif && lien.planification && (
                      <span className="grid justify-items-start gap-5">
                        <Badge tone={estVisible(lien, maintenant) ? 'success' : 'neutral'} dot>
                          {estVisible(lien, maintenant) ? 'Visible maintenant' : 'Pas visible maintenant'}
                        </Badge>
                        <span className="text-discret">{resumer(lien.planification)}</span>
                      </span>
                    )}
                    {!lien.actif && (
                      <span>
                        <Badge>Masqué</Badge>
                      </span>
                    )}
                  </div>
                  <span className="flex min-h-[44px] items-center">
                    <Switch
                      checked={lien.actif}
                      label={`Afficher « ${lien.titre} »`}
                      onChange={actif =>
                        onChange(actuels => actuels.map(l => (l.id === lien.id ? { ...l, actif } : l)))
                      }
                    />
                  </span>
                </div>
              );
            }}
          </ListeOrdonnee>
        </>
      )}
      <Modal
        open={ouvert !== undefined}
        onClose={fermer}
        title={ouvert ? 'Modifier le lien' : 'Nouveau lien'}
      >
        {ouvert !== undefined && <FormulaireLien lien={ouvert} onValider={valider} onAnnuler={fermer} />}
      </Modal>
    </>
  );
}
