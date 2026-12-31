import { describe, expect, it } from 'vitest';
import { iconeProposee, lireAdresse, lireWidget } from './adresses.ts';
import { limites, pageVide, type Lien, type Planification } from './modele.ts';
import { estVisible, heureDeParis, pagePublique } from './planification.ts';
import { lireAvatar, sansErreur, validerPage, validerPlanification } from './validation.ts';

const jpeg = `data:image/jpeg;base64,${btoa('\xff\xd8\xff\xe0 photo')}`;
const lien = (surcharge: Partial<Lien> = {}): Lien => ({
  id: 'a',
  titre: 'Site',
  adresse: 'https://exemple.fr/',
  icone: 'site',
  actif: true,
  planification: null,
  ...surcharge,
});
const plan = (surcharge: Partial<Planification>): Planification => ({
  debut: null,
  fin: null,
  jours: [],
  heureDebut: null,
  heureFin: null,
  ...surcharge,
});

describe('lireAdresse', () => {
  it.each([
    ['exemple.fr', 'https://exemple.fr/'],
    [' https://exemple.fr/a?b=c#d ', 'https://exemple.fr/a?b=c#d'],
    ['exemple.fr:8443/x', 'https://exemple.fr:8443/x'],
    ['moi@exemple.fr', 'mailto:moi@exemple.fr'],
    ['mailto:moi@exemple.fr', 'mailto:moi@exemple.fr'],
    ['tel:+33 6 12 34 56 78', 'tel:+33612345678'],
  ])('%s → %s', (saisie, attendu) => expect(lireAdresse(saisie)).toBe(attendu));

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'java\nscript:alert(1)',
    'data:text/html,<script>1</script>',
    'http://exemple.fr',
    'ftp://exemple.fr',
    'file:///etc/passwd',
    'https://moi:secret@exemple.fr',
    'https://localhost',
    'mailto:moi@exemple.fr?bcc=autre@exemple.fr',
    'tel:abc',
    'pas une adresse',
    '',
    `https://exemple.fr/${'a'.repeat(limites.adresse)}`,
  ])('refuse %j', saisie => expect(lireAdresse(saisie)).toBeNull());

  it('propose une icône selon le domaine, sans se laisser tromper par un nom voisin', () => {
    expect(iconeProposee('https://www.github.com/x')).toBe('github');
    expect(iconeProposee('https://notx.com/')).toBe('site');
    expect(iconeProposee('mailto:a@b.fr')).toBe('courriel');
  });
});

describe('lireWidget', () => {
  const video = { type: 'youtube', reference: 'dQw4w9WgXcQ' };
  it.each([
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3s',
    'https://youtu.be/dQw4w9WgXcQ?si=abc',
    'https://m.youtube.com/shorts/dQw4w9WgXcQ',
  ])('YouTube : %s', saisie => expect(lireWidget(saisie)).toEqual(video));
  it('Spotify, avec ou sans langue', () => {
    const attendu = { type: 'spotify', reference: 'playlist/37i9dQZF1DXcBWIGoYBM5M' };
    expect(lireWidget('https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M?si=1')).toEqual(attendu);
    expect(lireWidget('https://open.spotify.com/intl-fr/playlist/37i9dQZF1DXcBWIGoYBM5M')).toEqual(attendu);
  });
  it.each([
    'https://exemple.fr/watch?v=dQw4w9WgXcQ',
    'https://youtube.com.exemple.fr/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/watch?v="><script>',
    'https://open.spotify.com/user/moi',
  ])('refuse %s', saisie => expect(lireWidget(saisie)).toBeNull());
});

describe('planification, à l’heure de Paris', () => {
  it('suit l’heure d’hiver et l’heure d’été', () => {
    expect(heureDeParis(new Date('2026-12-31T23:30:00Z'))).toEqual({
      date: '2027-01-01',
      heure: '00:30',
      jour: 5,
    });
    expect(heureDeParis(new Date('2026-07-01T22:30:00Z')).heure).toBe('00:30');
  });
  const visible = (planification: Planification, instant: string) =>
    estVisible(lien({ planification }), new Date(instant));
  it('bornes de dates comprises', () => {
    const p = plan({ debut: '2026-06-10', fin: '2026-06-12' });
    expect(visible(p, '2026-06-09T21:59:00Z')).toBe(false);
    expect(visible(p, '2026-06-09T22:00:00Z')).toBe(true);
    expect(visible(p, '2026-06-12T21:59:00Z')).toBe(true);
    expect(visible(p, '2026-06-12T22:00:00Z')).toBe(false);
  });
  it('jours et heures, heure de fin exclue', () => {
    const p = plan({ jours: [1], heureDebut: '09:00', heureFin: '18:00' });
    expect(visible(p, '2026-06-08T07:00:00Z')).toBe(true); // lundi, 9 h
    expect(visible(p, '2026-06-08T16:00:00Z')).toBe(false); // lundi, 18 h
    expect(visible(p, '2026-06-09T07:00:00Z')).toBe(false); // mardi
  });
  it('un visiteur ne reçoit ni les liens masqués ni leur planification', () => {
    const page = {
      ...pageVide,
      liens: [
        lien(),
        lien({ id: 'b', actif: false }),
        lien({ id: 'c', planification: plan({ debut: '2099-01-01' }) }),
      ],
    };
    expect(pagePublique(page, new Date()).liens).toEqual([
      { id: 'a', titre: 'Site', adresse: 'https://exemple.fr/', icone: 'site' },
    ]);
  });
  it('refuse une plage à l’envers, et rend null quand rien n’est choisi', () => {
    expect(validerPlanification({ debut: '2026-02-02', fin: '2026-02-01' }).erreurs).toHaveProperty('fin');
    expect(validerPlanification({ heureDebut: '18:00', heureFin: '09:00' }).erreurs).toHaveProperty(
      'heureFin',
    );
    expect(validerPlanification({ jours: [0, 1, 2, 3, 4, 5, 6] }).valeur).toBeNull();
  });
});

describe('validerPage', () => {
  it('reconstruit la page : rien d’inconnu n’est gardé', () => {
    const { valeur, erreurs } = validerPage({
      nom: ' Maxime ',
      bio: '',
      accent: 'inconnu',
      admin: true,
      liens: [{ ...lien(), adresse: 'exemple.fr', piege: 1 }, lien()],
      widgets: [{ id: 'w', type: 'youtube', titre: 'Clip', reference: 'dQw4w9WgXcQ' }],
    });
    expect(sansErreur(erreurs)).toBe(true);
    expect(Object.keys(valeur).sort()).toEqual(['accent', 'avatar', 'bio', 'liens', 'nom', 'widgets']);
    expect(valeur).toMatchObject({ nom: 'Maxime', accent: 'sauge' });
    expect(valeur.liens[0]).toEqual(lien());
    expect(valeur.liens[1]?.id).not.toBe('a'); // identifiant en double remplacé
  });
  it('situe chaque erreur', () => {
    const { erreurs } = validerPage({
      nom: '',
      liens: [lien(), lien({ id: 'b', titre: '', adresse: 'javascript:alert(1)' })],
      widgets: [{ type: 'spotify', titre: 'x', reference: '../../x' }],
    });
    expect(Object.keys(erreurs).sort()).toEqual([
      'liens.1.adresse',
      'liens.1.titre',
      'nom',
      'widgets.0.reference',
    ]);
  });
  it('plafonne le nombre de liens', () => {
    const liens = Array.from({ length: limites.liens + 1 }, (_, i) => lien({ id: `l${i}` }));
    expect(validerPage({ nom: 'x', liens }).erreurs).toHaveProperty('liens');
  });
});

describe('lireAvatar', () => {
  it('accepte une vraie signature', () => expect(lireAvatar(jpeg)?.type).toBe('image/jpeg'));
  it.each([
    ['type annoncé faux', jpeg.replace('jpeg', 'png')],
    ['SVG', `data:image/svg+xml;base64,${btoa('<svg/>')}`],
    ['adresse distante', 'https://exemple.fr/photo.jpg'],
    ['trop lourd', `data:image/jpeg;base64,${btoa('\xff\xd8\xff' + 'a'.repeat(limites.avatar))}`],
  ])('refuse : %s', (_, donnees) => expect(lireAvatar(donnees)).toBeNull());
});
