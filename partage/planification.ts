import type { Lien, Page, PagePublique, Planification } from './modele.ts';

const paris = new Intl.DateTimeFormat('fr-CA', {
  timeZone: 'Europe/Paris',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Date (AAAA-MM-JJ), heure (HH:MM) et jour de la semaine (0 = dimanche) à Paris. */
export function heureDeParis(instant: Date) {
  const parts = Object.fromEntries(paris.formatToParts(instant).map(({ type, value }) => [type, value]));
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  return {
    date,
    heure: `${parts.hour}:${parts.minute}`,
    jour: new Date(`${date}T00:00:00Z`).getUTCDay(),
  };
}

function dansLaPlage(plan: Planification, instant: Date) {
  const { date, heure, jour } = heureDeParis(instant);
  return (
    (plan.debut === null || date >= plan.debut) &&
    (plan.fin === null || date <= plan.fin) &&
    (plan.jours.length === 0 || plan.jours.includes(jour)) &&
    (plan.heureDebut === null || heure >= plan.heureDebut) &&
    (plan.heureFin === null || heure < plan.heureFin)
  );
}

export const estVisible = (lien: Lien, instant: Date) =>
  lien.actif && (lien.planification === null || dansLaPlage(lien.planification, instant));

/** Ce qu'un visiteur voit à cet instant. */
export const pagePublique = (page: Page, instant: Date): PagePublique => ({
  ...page,
  liens: page.liens
    .filter(lien => estVisible(lien, instant))
    .map(({ id, titre, adresse, icone }) => ({ id, titre, adresse, icone })),
});
