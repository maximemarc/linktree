import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Compteurs, Page } from '../partage/modele.ts';
import { creerServeurAdmin } from './admin.ts';
import { creerServeurPublic } from './publique.ts';
import { creerStockage, type Stockage } from './stockage.ts';

const photo = `data:image/jpeg;base64,${btoa('\xff\xd8\xff\xe0 photo')}`;
const page: Page = {
  nom: 'Maxime </script><script>alert(1)</script>',
  bio: 'Une « bio » avec $& et "guillemets"',
  avatar: photo,
  accent: 'bleu',
  liens: [
    {
      id: 'visible',
      titre: 'Site',
      adresse: 'https://exemple.fr/',
      icone: 'site',
      actif: true,
      planification: null,
    },
    {
      id: 'masque',
      titre: 'Secret',
      adresse: 'https://secret.fr/',
      icone: 'site',
      actif: false,
      planification: null,
    },
  ],
  widgets: [],
};
const session = { 'X-Auth-Request-User': 'abc', 'X-Auth-Request-Groups': 'famille,admins' };

let dossier: string;
let donnees: string;
let stockage: Stockage;
let serveurs: Server[];
let publique: string;
let admin: string;

const demarrer = async (serveur: Server) => {
  serveurs.push(serveur);
  await new Promise<void>(pret => void serveur.listen(0, '127.0.0.1', pret));
  return `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`;
};

beforeEach(async () => {
  dossier = mkdtempSync(join(tmpdir(), 'liens-'));
  donnees = join(dossier, 'donnees');
  mkdirSync(donnees);
  for (const nom of ['publique', 'admin']) {
    mkdirSync(join(dossier, nom, 'assets'), { recursive: true });
    writeFileSync(join(dossier, nom, 'assets', `${nom}-1a2b.js`), `/* ${nom} */`);
  }
  writeFileSync(
    join(dossier, 'publique', 'index.html'),
    '<head><!--tete--></head><body><!--donnees--></body>',
  );
  writeFileSync(join(dossier, 'admin', 'index.html'), '<title>Administration</title>');
  stockage = creerStockage(donnees);
  serveurs = [];
  const commun = { stockage, adressePublique: 'https://liens.exemple.fr' };
  publique = await demarrer(creerServeurPublic({ ...commun, racine: join(dossier, 'publique') }));
  admin = await demarrer(creerServeurAdmin({ ...commun, racine: join(dossier, 'admin'), groupe: 'admins' }));
});
afterEach(async () => {
  await Promise.all(serveurs.map(serveur => new Promise(fini => serveur.close(fini).closeAllConnections())));
  rmSync(dossier, { recursive: true });
});

const enregistrer = (version: number, contenu: unknown = page, entetes: Record<string, string> = session) =>
  fetch(`${admin}/api/page`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...entetes },
    body: JSON.stringify({ version, page: contenu }),
  });
const compteurs = async () =>
  (await (await fetch(`${admin}/api/compteurs`, { headers: session })).json()) as Compteurs;

describe('port public', () => {
  it('/sante répond ok', async () => {
    const reponse = await fetch(`${publique}/sante`);
    expect([reponse.status, await reponse.text()]).toEqual([200, 'ok\n']);
  });

  it.each(['/admin', '/admin/', '/api/page', '/api/compteurs', '/assets/admin-1a2b.js'])(
    '%s n’existe pas, même avec des en-têtes de session forgés',
    async chemin => {
      const reponse = await fetch(publique + chemin, { headers: session });
      expect(reponse.status).toBe(404);
      expect(await reponse.text()).not.toMatch(/Administration|\/\* admin/);
    },
  );
  it('refuse toute écriture', async () => {
    const options = {
      method: 'PUT',
      headers: { ...session, 'Content-Type': 'application/json' },
      body: '{}',
    };
    expect((await fetch(`${publique}/api/page`, options)).status).toBe(405);
    expect((await fetch(`${publique}/`, { ...options, method: 'POST' })).status).toBe(405);
  });
  it('ne sort pas de son dossier', async () => {
    await enregistrer(0);
    for (const chemin of [
      '/..%2fdonnees/page.json',
      '/assets/../../donnees/page.json',
      '/page.json',
      '/index.html',
    ])
      expect((await fetch(publique + chemin)).status).toBe(404);
  });

  it('insère titre, aperçu et données sans laisser passer de balise', async () => {
    await enregistrer(0);
    const html = await (await fetch(publique)).text();
    expect(html).toContain('<title>Maxime &#60;/script&#62;');
    expect(html).toContain('avec $&#38; et &#34;guillemets&#34;');
    expect(html).toContain('property="og:image" content="https://liens.exemple.fr/avatar?v=');
    expect(html.match(/<script/g)).toHaveLength(1);
    expect(html).not.toContain('secret.fr');
    const donneesPage = JSON.parse(/id="donnees">(.*?)<\/script>/.exec(html)?.[1] ?? '') as Page;
    expect(donneesPage).toMatchObject({ nom: page.nom, liens: [{ id: 'visible' }] });
    const image = await fetch(publique + donneesPage.avatar);
    expect(image.headers.get('content-type')).toBe('image/jpeg');
  });
  it('n’autorise que les deux lecteurs dans la CSP', async () => {
    const politique = (await fetch(publique)).headers.get('content-security-policy') ?? '';
    expect(politique).toContain('frame-src https://www.youtube-nocookie.com https://open.spotify.com;');
    expect(politique).toContain("frame-ancestors 'none'");
    expect(politique).not.toContain('unsafe');
  });

  it('compte les vues et les clics, sans rien garder du visiteur', async () => {
    await enregistrer(0);
    const entetes = { 'User-Agent': 'Mouchard/1.0', 'X-Forwarded-For': '203.0.113.7' };
    const poster = (chemin: string, plus = {}) =>
      fetch(publique + chemin, { method: 'POST', headers: { ...entetes, ...plus } }).then(r => r.status);
    expect(await poster('/api/vue')).toBe(204);
    expect(await poster('/api/clic/visible')).toBe(204);
    expect(await poster('/api/clic/visible')).toBe(204);
    expect(await poster('/api/clic/masque')).toBe(404);
    expect(await poster('/api/clic/__proto__')).toBe(404);
    expect(await poster('/api/vue', { 'Sec-Fetch-Site': 'cross-site' })).toBe(403);
    expect((await fetch(`${publique}/api/vue`)).status).toBe(405);
    expect((await compteurs()).total).toEqual({ vues: 1, clics: { visible: 2 } });
    expect(readFileSync(join(donnees, 'compteurs.json'), 'utf8')).not.toMatch(/203\.0\.113|Mouchard/);
  });
});

describe('port d’administration', () => {
  it('exige une session et le groupe', async () => {
    expect((await fetch(`${admin}/api/page`)).status).toBe(401);
    expect((await fetch(`${admin}/admin`)).status).toBe(401);
    const famille = { ...session, 'X-Auth-Request-Groups': 'famille,admins-bis' };
    expect((await fetch(`${admin}/api/page`, { headers: famille })).status).toBe(403);
    expect((await enregistrer(0, page, {})).status).toBe(401);
    expect((await fetch(`${admin}/sante`)).status).toBe(200);
  });
  it('/ mène à /admin', async () => {
    const reponse = await fetch(admin, { headers: session, redirect: 'manual' });
    expect([reponse.status, reponse.headers.get('location')]).toEqual([302, '/admin']);
    expect(await (await fetch(`${admin}/admin`, { headers: session })).text()).toContain('Administration');
    expect((await fetch(`${admin}/admin/assets/admin-1a2b.js`, { headers: session })).status).toBe(200);
  });

  it('enregistre, puis refuse une version dépassée sans rien écraser', async () => {
    expect(await (await enregistrer(0)).json()).toMatchObject({ version: 1 });
    const conflit = await enregistrer(0, { ...page, nom: 'Autre' });
    expect(conflit.status).toBe(409);
    expect(await conflit.json()).toMatchObject({ version: 1, page: { nom: page.nom } });
    expect(readdirSync(donnees)).toEqual(['page.json']); // aucun fichier temporaire oublié
  });
  it('deux enregistrements simultanés : un seul passe', async () => {
    const statuts = (await Promise.all([enregistrer(0), enregistrer(0)])).map(r => r.status);
    expect(statuts.sort()).toEqual([200, 409]);
  });
  it('refuse les entrées invalides, trop grosses ou venues d’ailleurs', async () => {
    const invalide = await enregistrer(0, {
      ...page,
      liens: [{ titre: 'x', adresse: 'javascript:alert(1)' }],
    });
    expect(invalide.status).toBe(422);
    expect(await invalide.json()).toHaveProperty(['erreurs', 'liens.0.adresse']);
    expect((await enregistrer(0, { ...page, bio: 'a'.repeat(600_000) })).status).toBe(413);
    expect((await enregistrer(0, page, { ...session, 'Content-Type': 'text/plain' })).status).toBe(403);
    expect((await enregistrer(0, page, { ...session, 'Sec-Fetch-Site': 'cross-site' })).status).toBe(403);
    expect((await stockage.lirePage()).version).toBe(0);
  });

  it('un fichier illisible n’est jamais écrasé', async () => {
    writeFileSync(join(donnees, 'page.json'), '{ abîmé');
    const journal = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect((await enregistrer(0)).status).toBe(500);
    expect(journal).toHaveBeenCalled();
    journal.mockRestore();
    expect(readFileSync(join(donnees, 'page.json'), 'utf8')).toBe('{ abîmé');
  });
});

describe('compteurs', () => {
  it('s’ajoutent à ce qu’un autre pod a écrit entre-temps', async () => {
    const autre = creerStockage(donnees);
    const instant = new Date('2026-12-31T12:00:00Z');
    stockage.compter(null, instant);
    autre.compter(null, instant);
    autre.compter('a', instant);
    await Promise.all([stockage.viderCompteurs()]);
    await autre.viderCompteurs();
    expect((await stockage.lireCompteurs()).jours).toEqual({ '2026-12-31': { vues: 2, clics: { a: 1 } } });
  });
  it('gardent le lot si le disque refuse, puis l’écrivent', async () => {
    const instant = new Date();
    writeFileSync(join(donnees, 'compteurs.json'), 'abîmé');
    stockage.compter(null, instant);
    await expect(stockage.viderCompteurs()).rejects.toThrow();
    rmSync(join(donnees, 'compteurs.json'));
    await stockage.viderCompteurs();
    expect((await stockage.lireCompteurs()).total.vues).toBe(1);
  });
});
