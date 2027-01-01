import { AppIcon, Button, ChoiceTileGroup, TextAreaField, TextField } from '@maximemarc/design-system';
import { useId, useRef, useState, type ChangeEvent } from 'react';
import { accents, limites, type Accent, type Page } from '../../partage/modele.ts';
import type { Erreurs } from '../../partage/validation.ts';
import { preparerPhoto } from './photo.ts';

const choixAccents = Object.entries(accents).map(([value, { nom }]) => ({
  value: value as Accent,
  label: nom,
}));

export function SectionProfil({
  page,
  erreurs,
  onChange,
}: {
  page: Page;
  erreurs: Erreurs;
  onChange: (changement: Partial<Page>) => void;
}) {
  const [erreurPhoto, setErreurPhoto] = useState('');
  const fichier = useRef<HTMLInputElement>(null);
  const titreAccent = useId();
  const choisirPhoto = async (evenement: ChangeEvent<HTMLInputElement>) => {
    const choisi = evenement.target.files?.[0];
    evenement.target.value = ''; // rechoisir le même fichier doit relancer onChange
    if (!choisi) return;
    try {
      onChange({ avatar: await preparerPhoto(choisi) });
      setErreurPhoto('');
    } catch {
      setErreurPhoto('Cette photo n’a pas pu être lue. Choisissez un fichier JPEG, PNG ou WebP.');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-34">
      <div className="grid grid-cols-1 gap-21">
        <TextField
          label="Nom affiché"
          value={page.nom}
          maxLength={limites.nom}
          onChange={e => onChange({ nom: e.target.value })}
          error={erreurs.nom}
        />
        <TextAreaField
          label="Présentation"
          hint={`Facultatif. ${page.bio.length} caractères sur ${limites.bio}.`}
          rows={3}
          value={page.bio}
          maxLength={limites.bio}
          onChange={e => onChange({ bio: e.target.value })}
          error={erreurs.bio}
        />
      </div>

      <section aria-label="Photo" className="grid grid-cols-1 gap-13">
        <span className="font-medium">Photo</span>
        <div className="flex flex-wrap items-center gap-13">
          {page.avatar ? (
            <img src={page.avatar} alt="Photo actuelle" width={72} height={72} className="rounded-full" />
          ) : (
            <AppIcon label={page.nom} size="xl" round />
          )}
          <input
            ref={fichier}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={e => void choisirPhoto(e)}
          />
          <Button variant="secondary" onClick={() => fichier.current?.click()}>
            {page.avatar ? 'Changer la photo' : 'Choisir une photo'}
          </Button>
          {page.avatar && (
            <Button variant="ghost" onClick={() => onChange({ avatar: null })}>
              Retirer
            </Button>
          )}
        </div>
        <p role="status">{erreurPhoto || erreurs.avatar}</p>
      </section>

      <section aria-labelledby={titreAccent} className="grid grid-cols-1 gap-13">
        <span id={titreAccent} className="font-medium">
          Couleur d’accent
        </span>
        <ChoiceTileGroup
          labelledBy={titreAccent}
          options={choixAccents}
          value={page.accent}
          onChange={accent => onChange({ accent })}
        />
      </section>
    </div>
  );
}
