import {
  ActionBar,
  ActionToastViewport,
  Button,
  Callout,
  Drawer,
  Sidebar,
  SidebarNav,
  TabBar,
  useActionToasts,
} from '@maximemarc/design-system';
import { ChartColumn, CirclePlay, ExternalLink, Eye, Link, QrCode, UserRound } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Page } from '../../partage/modele.ts';
import { pagePublique } from '../../partage/planification.ts';
import { sansErreur, validerPage, type Erreurs } from '../../partage/validation.ts';
import { BoutonTheme } from '../commun/BoutonTheme.tsx';
import { PageLiens } from '../commun/PageLiens.tsx';
import { useRacine } from '../commun/racine.ts';
import { enPanne, enregistrerPage, type Etat, type Panne } from './api.ts';
import { CodeQr } from './CodeQr.tsx';
import { SectionLecteurs } from './SectionLecteurs.tsx';
import { SectionLiens } from './SectionLiens.tsx';
import { SectionProfil } from './SectionProfil.tsx';
import { SectionVisites } from './SectionVisites.tsx';

const sections = [
  { id: 'liens', label: 'Liens', icon: Link },
  { id: 'profil', label: 'Profil', icon: UserRound },
  { id: 'lecteurs', label: 'Lecteurs', icon: CirclePlay },
  { id: 'visites', label: 'Visites', icon: ChartColumn },
];

/** Titre, contenu et barre d'enregistrement partagent la même colonne. */
const colonne = 'mx-auto w-full max-w-[42.5rem] px-21';

/** Section affichée, gardée dans l'adresse (#profil) : le bouton retour du navigateur fonctionne. */
function useSection(defaut: string) {
  const lire = () => sections.find(({ id }) => `#${id}` === location.hash)?.id ?? defaut;
  const [section, setSection] = useState(lire);
  useEffect(() => {
    const suivre = () => setSection(lire());
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  });
  return [section, (id: string) => (location.hash = id)] as const;
}

export function Admin({ initial, adressePublique }: { initial: Etat; adressePublique: string }) {
  const [enregistre, setEnregistre] = useState(initial);
  const [page, setPage] = useState(initial.page);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [envoi, setEnvoi] = useState(false);
  const [panne, setPanne] = useState<Panne | null>(null);
  const [apercu, setApercu] = useState(false);
  const [codeQr, setCodeQr] = useState(false);
  const [section, allerA] = useSection(initial.page.nom ? 'liens' : 'profil');
  const { notifications, notify, dismiss } = useActionToasts();
  const theme = useRacine(page.accent);
  const modifiee = useMemo(
    () => JSON.stringify(page) !== JSON.stringify(enregistre.page),
    [page, enregistre.page],
  );
  const modifier = (changement: Partial<Page>) => setPage(actuelle => ({ ...actuelle, ...changement }));

  useEffect(() => {
    if (!modifiee) return;
    const prevenir = (evenement: BeforeUnloadEvent) => evenement.preventDefault();
    window.addEventListener('beforeunload', prevenir);
    return () => window.removeEventListener('beforeunload', prevenir);
  }, [modifiee]);
  // Champ refusé à l'enregistrement : on l'amène sous les yeux, une fois sa section affichée.
  useEffect(() => {
    if (!sansErreur(erreurs)) document.querySelector<HTMLElement>('main [aria-invalid="true"]')?.focus();
  }, [erreurs, section]);

  const enregistrer = async (version = enregistre.version) => {
    const resultat = validerPage(page);
    setErreurs(resultat.erreurs);
    if (!sansErreur(resultat.erreurs)) {
      allerA('profil'); // liens et lecteurs sont déjà contrôlés par leur formulaire
      return;
    }
    setEnvoi(true);
    try {
      const recu = await enregistrerPage(version, resultat.valeur);
      setEnregistre(recu);
      setPage(recu.page);
      setPanne(null);
      notify('Votre page est à jour');
    } catch (cause) {
      setPanne(enPanne(cause));
    } finally {
      setEnvoi(false);
    }
  };
  const reprendre = (etat: Etat) => {
    const abandonnee = page;
    setEnregistre(etat);
    setPage(etat.page);
    setErreurs({});
    setPanne(null);
    notify('Modifications abandonnées', 'info', { label: 'Rétablir', onAction: () => setPage(abandonnee) });
  };

  const titre = sections.find(({ id }) => id === section)?.label;
  // « inert » : l'aperçu se regarde, il ne se parcourt pas ; ses liens feraient quitter la page.
  const vueApercu = (
    <div inert>
      <PageLiens page={pagePublique(page, new Date())} />
    </div>
  );

  return (
    <div className="mx-auto flex min-h-svh max-w-[90rem] lg:gap-34">
      <div className="hidden lg:flex">
        <Sidebar label="Sections" defaultWidth={233}>
          <SidebarNav label="Sections" items={sections} current={section} />
        </Sidebar>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className={`${colonne} flex items-center gap-5 py-13`}>
          <h1 className="min-w-0 flex-1 text-titre">{titre}</h1>
          <div className="flex">
            <span className="xl:hidden">
              <button
                type="button"
                className="icon-button"
                aria-label="Aperçu"
                onClick={() => setApercu(true)}
              >
                <Eye size={20} aria-hidden="true" />
              </button>
            </span>
            <button
              type="button"
              className="icon-button"
              aria-label="Code QR"
              onClick={() => setCodeQr(true)}
            >
              <QrCode size={20} aria-hidden="true" />
            </button>
            <a
              className="icon-button"
              href={adressePublique}
              target="_blank"
              rel="noopener"
              aria-label="Ouvrir la page publique (nouvel onglet)"
            >
              <ExternalLink size={20} aria-hidden="true" />
            </a>
            <BoutonTheme {...theme} />
          </div>
        </header>

        <main className={`${colonne} grid flex-1 grid-cols-1 content-start gap-21 pb-34`}>
          {section === 'liens' && (
            <SectionLiens
              liens={page.liens}
              onChange={changer => setPage(p => ({ ...p, liens: changer(p.liens) }))}
              notifier={notify}
            />
          )}
          {section === 'profil' && <SectionProfil page={page} erreurs={erreurs} onChange={modifier} />}
          {section === 'lecteurs' && (
            <SectionLecteurs
              widgets={page.widgets}
              onChange={changer => setPage(p => ({ ...p, widgets: changer(p.widgets) }))}
              notifier={notify}
            />
          )}
          {section === 'visites' && <SectionVisites liens={enregistre.page.liens} />}
        </main>

        <div className="sticky bottom-0 bg-fond">
          {(modifiee || panne) && (
            <div className="border-t border-trait">
              <div className={`${colonne} grid grid-cols-1 gap-13 py-13`}>
                {panne && (
                  <Callout tone="warning" title={panne.titre}>
                    <p>{panne.conseil}</p>
                    {panne.session && (
                      <a href="/admin" target="_blank" rel="noopener">
                        Se reconnecter (nouvel onglet)
                      </a>
                    )}
                  </Callout>
                )}
                {panne?.actuel ? (
                  <ActionBar
                    primary={
                      <Button pending={envoi} onClick={() => void enregistrer(panne.actuel?.version)}>
                        Garder ma version
                      </Button>
                    }
                    secondary={
                      <Button variant="ghost" onClick={() => panne.actuel && reprendre(panne.actuel)}>
                        Prendre l’autre
                      </Button>
                    }
                  />
                ) : (
                  <ActionBar
                    hint="Vos modifications ne sont pas encore en ligne."
                    primary={
                      <Button
                        pending={envoi}
                        pendingLabel="Enregistrement…"
                        onClick={() => void enregistrer()}
                      >
                        Enregistrer
                      </Button>
                    }
                    secondary={
                      <Button variant="ghost" onClick={() => reprendre(enregistre)}>
                        Abandonner
                      </Button>
                    }
                  />
                )}
              </div>
            </div>
          )}
          <div className="lg:hidden">
            <TabBar label="Sections" items={sections} current={section} onChange={allerA} />
          </div>
        </div>
      </div>

      <aside aria-label="Aperçu" className="hidden w-[24rem] shrink-0 border-l border-trait p-34 xl:block">
        {vueApercu}
      </aside>
      <Drawer open={apercu} onClose={() => setApercu(false)} title="Aperçu">
        {vueApercu}
      </Drawer>
      <CodeQr adresse={adressePublique} ouvert={codeQr} onClose={() => setCodeQr(false)} />
      <ActionToastViewport notifications={notifications} dismiss={dismiss} position="top-right" />
    </div>
  );
}
