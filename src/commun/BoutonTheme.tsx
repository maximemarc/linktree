import { Moon, Sun } from 'lucide-react';

export function BoutonTheme({ sombre, basculer }: { sombre: boolean; basculer: () => void }) {
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={sombre ? 'Passer en clair' : 'Passer en sombre'}
      onClick={basculer}
    >
      {sombre ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
    </button>
  );
}
