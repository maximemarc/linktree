import {
  ActionBar,
  Button,
  EmptyState,
  Modal,
  TextField,
  type NotifyWithAction,
} from '@maximemarc/design-system';
import { CirclePlay, Plus } from 'lucide-react';
import { useRef, useState, type SyntheticEvent } from 'react';
import { adresseWidget, lireWidget } from '../../partage/adresses.ts';
import { limites, type Widget } from '../../partage/modele.ts';
import { sansErreur, validerWidget, type Erreurs } from '../../partage/validation.ts';
import { ListeOrdonnee } from './ListeOrdonnee.tsx';

function Formulaire({
  widget,
  onValider,
  onAnnuler,
}: {
  widget: Widget | null;
  onValider: (widget: Widget) => void;
  onAnnuler: () => void;
}) {
  const [titre, setTitre] = useState(widget?.titre ?? '');
  const [adresse, setAdresse] = useState(widget ? adresseWidget(widget) : '');
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const formulaire = useRef<HTMLFormElement>(null);
  const envoyer = (evenement: SyntheticEvent) => {
    evenement.preventDefault();
    const resultat = validerWidget({ id: widget?.id, titre, ...lireWidget(adresse) });
    setErreurs(resultat.erreurs);
    if (sansErreur(resultat.erreurs)) onValider(resultat.valeur);
    else
      requestAnimationFrame(() =>
        formulaire.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
  };
  return (
    <form ref={formulaire} noValidate onSubmit={envoyer} className="grid gap-21 pt-21">
      <TextField
        label="Titre"
        value={titre}
        maxLength={limites.titre}
        onChange={e => setTitre(e.target.value)}
        error={erreurs.titre}
      />
      <TextField
        label="Adresse de la vidéo ou du contenu"
        hint="YouTube, ou titre, album, liste, artiste et podcast Spotify."
        inputMode="url"
        autoCapitalize="none"
        spellCheck={false}
        value={adresse}
        onChange={e => setAdresse(e.target.value)}
        error={erreurs.reference}
      />
      <ActionBar
        primary={<Button type="submit">{widget ? 'Modifier ce lecteur' : 'Ajouter ce lecteur'}</Button>}
        secondary={
          <Button variant="ghost" onClick={onAnnuler}>
            Annuler
          </Button>
        }
      />
    </form>
  );
}

export function SectionLecteurs({
  widgets,
  onChange,
  notifier,
}: {
  widgets: Widget[];
  /** Reçoit la liste du moment, pas celle du dernier affichage : voir « Annuler ». */
  onChange: (changer: (widgets: Widget[]) => Widget[]) => void;
  notifier: NotifyWithAction;
}) {
  const [ouvert, setOuvert] = useState<Widget | null | undefined>(undefined);
  const fermer = () => setOuvert(undefined);
  const valider = (widget: Widget) => {
    onChange(actuels =>
      ouvert ? actuels.map(w => (w.id === widget.id ? widget : w)) : [...actuels, widget],
    );
    fermer();
  };
  const supprimer = (widget: Widget) => {
    const rang = widgets.indexOf(widget);
    onChange(actuels => actuels.filter(({ id }) => id !== widget.id));
    // Remis à sa place dans la liste du moment : ce qui a été modifié entre-temps reste.
    notifier(`« ${widget.titre} » supprimé`, 'info', {
      label: 'Annuler',
      onAction: () => onChange(actuels => actuels.toSpliced(rang, 0, widget)),
    });
  };
  const plein = widgets.length >= limites.widgets;

  return (
    <>
      {widgets.length === 0 ? (
        <EmptyState
          icon={<CirclePlay size={24} />}
          headingLevel={2}
          title="Aucun lecteur"
          description="Une vidéo YouTube ou un contenu Spotify, sous vos liens. Rien n’est chargé avant que le visiteur le demande."
          action={<Button onClick={() => setOuvert(null)}>Ajouter un lecteur</Button>}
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
            Ajouter un lecteur
          </Button>
          {plein && <p className="text-discret">Vous avez atteint {limites.widgets} lecteurs.</p>}
          <ListeOrdonnee
            nom="Vos lecteurs"
            elements={widgets}
            onChange={suite => onChange(() => suite)}
            onModifier={setOuvert}
            onSupprimer={supprimer}
          >
            {widget => (
              <div className="grid gap-5">
                <span className="font-medium">{widget.titre}</span>
                <span className="text-discret">{widget.type === 'youtube' ? 'YouTube' : 'Spotify'}</span>
              </div>
            )}
          </ListeOrdonnee>
        </>
      )}
      <Modal
        open={ouvert !== undefined}
        onClose={fermer}
        title={ouvert ? 'Modifier le lecteur' : 'Nouveau lecteur'}
      >
        {ouvert !== undefined && <Formulaire widget={ouvert} onValider={valider} onAnnuler={fermer} />}
      </Modal>
    </>
  );
}
