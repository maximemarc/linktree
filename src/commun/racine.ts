import '@fontsource-variable/dm-sans/opsz.css';
import '@maximemarc/design-system/design-system.css';
import './style.css';
import {
  designSystemClassName,
  designSystemStyle,
  switchTheme,
  usePrefersDark,
} from '@maximemarc/design-system';
import { useLayoutEffect, useState } from 'react';
import { accents, type Accent } from '../../partage/modele.ts';

const cle = 'theme';
function choixGarde() {
  try {
    const garde = localStorage.getItem(cle);
    return garde === null ? null : garde === 'sombre';
  } catch {
    return null; // stockage refusé par le navigateur : l'apparence du système suffit
  }
}

/**
 * Racine du design system, posée sur <html> et non sur un conteneur : les fenêtres, rendues hors de
 * l'application, héritent ainsi des jetons. Échelle grand public : texte de 16 px, cibles de 44 px.
 * Apparence du système, sauf choix explicite.
 */
export function useRacine(accent: Accent) {
  const systeme = usePrefersDark();
  const [choix, setChoix] = useState(choixGarde);
  const sombre = choix ?? systeme;

  useLayoutEffect(() => {
    const racine = document.documentElement;
    const classes = designSystemClassName({ dark: sombre, scale: 'public' }).split(' ');
    const style = Object.entries(designSystemStyle({ accent: accents[accent].couleur, dark: sombre }));
    racine.classList.add(...classes);
    for (const [nom, valeur] of style) racine.style.setProperty(nom, String(valeur));
    return () => {
      racine.classList.remove(...classes);
      for (const [nom] of style) racine.style.removeProperty(nom);
    };
  }, [accent, sombre]);

  const basculer = () =>
    switchTheme(() => {
      setChoix(!sombre);
      try {
        localStorage.setItem(cle, sombre ? 'clair' : 'sombre');
      } catch {
        // Le choix vaut alors pour cette visite seulement.
      }
    });
  return { sombre, basculer };
}
