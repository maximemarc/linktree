import type { Planification } from '../../partage/modele.ts';

/** De lundi à dimanche, avec les numéros de Date.getDay(). */
export const jours = [
  { value: '1', label: 'lun.' },
  { value: '2', label: 'mar.' },
  { value: '3', label: 'mer.' },
  { value: '4', label: 'jeu.' },
  { value: '5', label: 'ven.' },
  { value: '6', label: 'sam.' },
  { value: '0', label: 'dim.' },
];

const enFrancais = (date: string) => date.split('-').reverse().join('/');

/** « du 10/06/2026 au 12/06/2026, lun. mar., de 09:00 à 18:00 » */
export function resumer({ debut, fin, jours: choisis, heureDebut, heureFin }: Planification): string {
  const plage = (de: string | null, a: string | null, seul: [string, string], deux: [string, string]) =>
    de && a ? `${deux[0]} ${de} ${deux[1]} ${a}` : de ? `${seul[0]} ${de}` : a ? `${seul[1]} ${a}` : '';
  return [
    plage(debut && enFrancais(debut), fin && enFrancais(fin), ['à partir du', 'jusqu’au'], ['du', 'au']),
    jours
      .filter(({ value }) => choisis.includes(Number(value)))
      .map(({ label }) => label)
      .join(' '),
    plage(heureDebut, heureFin, ['à partir de', 'jusqu’à'], ['de', 'à']),
  ]
    .filter(Boolean)
    .join(', ');
}
