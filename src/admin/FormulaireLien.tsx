import { ActionBar, Button, ChipToggleGroup, IconPicker, Switch, TextField } from '@maximemarc/design-system';
import { useRef, useState, type SyntheticEvent } from 'react';
import { iconeProposee, lireAdresse } from '../../partage/adresses.ts';
import { limites, type Icone, type Lien, type Planification } from '../../partage/modele.ts';
import { sansErreur, validerLien, type Erreurs } from '../../partage/validation.ts';
import { icones } from '../commun/icones.ts';
import { jours } from './planning.ts';

const choixIcones = Object.entries(icones).map(([value, { nom, Icone: Dessin }]) => ({
  value: value as Icone,
  label: nom,
  icon: Dessin,
}));
const sansPlage: Planification = { debut: null, fin: null, jours: [], heureDebut: null, heureFin: null };

export function FormulaireLien({
  lien,
  onValider,
  onAnnuler,
}: {
  lien: Lien | null;
  onValider: (lien: Lien) => void;
  onAnnuler: () => void;
}) {
  const [titre, setTitre] = useState(lien?.titre ?? '');
  const [adresse, setAdresse] = useState(lien?.adresse ?? '');
  // Tant qu'aucune icône n'est choisie à la main, elle suit l'adresse saisie.
  const [iconeChoisie, setIconeChoisie] = useState<Icone | null>(lien?.icone ?? null);
  const [planifie, setPlanifie] = useState(Boolean(lien?.planification));
  const [plan, setPlan] = useState(lien?.planification ?? sansPlage);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const formulaire = useRef<HTMLFormElement>(null);
  const icone = iconeChoisie ?? iconeProposee(lireAdresse(adresse) ?? '');

  const envoyer = (evenement: SyntheticEvent) => {
    evenement.preventDefault();
    const resultat = validerLien({
      ...lien,
      titre,
      adresse,
      icone,
      planification: planifie ? plan : null,
    });
    setErreurs(resultat.erreurs);
    if (sansErreur(resultat.erreurs)) onValider(resultat.valeur);
    else
      requestAnimationFrame(() =>
        formulaire.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
  };
  const champ = (nom: 'debut' | 'fin' | 'heureDebut' | 'heureFin', label: string, type: 'date' | 'time') => (
    <TextField
      label={label}
      type={type}
      value={plan[nom] ?? ''}
      onChange={e => setPlan({ ...plan, [nom]: e.target.value || null })}
      error={erreurs[`planification.${nom}`]}
    />
  );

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
        label="Adresse"
        hint="Un site, une adresse e-mail, ou un numéro précédé de « tel: »."
        inputMode="url"
        autoCapitalize="none"
        spellCheck={false}
        value={adresse}
        maxLength={limites.adresse}
        onChange={e => setAdresse(e.target.value)}
        error={erreurs.adresse}
      />
      <IconPicker options={choixIcones} value={icone} onChange={setIconeChoisie} />
      <div className="flex items-center justify-between gap-13">
        <span className="font-medium">Afficher à certains moments</span>
        <Switch checked={planifie} onChange={setPlanifie} label="Afficher à certains moments" />
      </div>
      {planifie && (
        <fieldset className="grid grid-cols-1 gap-13">
          <legend className="sr-only">Moments où le lien s’affiche</legend>
          <p className="text-discret">Heure de Paris. Laissez vide ce qui ne compte pas.</p>
          <div className="grid gap-13 sm:grid-cols-2">
            {champ('debut', 'Premier jour', 'date')}
            {champ('fin', 'Dernier jour', 'date')}
            {champ('heureDebut', 'À partir de', 'time')}
            {champ('heureFin', 'Jusqu’à', 'time')}
          </div>
          <ChipToggleGroup
            label="Jours de la semaine"
            options={jours}
            value={plan.jours.map(String)}
            onChange={choisis => setPlan({ ...plan, jours: choisis.map(Number) })}
          />
        </fieldset>
      )}
      <ActionBar
        primary={<Button type="submit">{lien ? 'Modifier ce lien' : 'Ajouter ce lien'}</Button>}
        secondary={
          <Button variant="ghost" onClick={onAnnuler}>
            Annuler
          </Button>
        }
      />
    </form>
  );
}
