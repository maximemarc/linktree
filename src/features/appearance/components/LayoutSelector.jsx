import { APP_CONFIG } from '../../../core/config/app.config';

/**
 * Sélecteur de layout sans animations problématiques
 */
export const LayoutSelector = ({ currentLayout, onChange }) => {
  const layouts = Object.entries(APP_CONFIG.layouts);
  const activeType = currentLayout?.type;

  const getLayoutPreview = (type) => {
    switch (type) {
      case 'list':
        return (
          <div className="space-y-2 p-3">
            <div className="h-4 bg-white/30 rounded w-full" />
            <div className="h-4 bg-white/30 rounded w-full" />
            <div className="h-4 bg-white/30 rounded w-full" />
          </div>
        );
      case 'grid':
        return (
          <div className="grid grid-cols-2 gap-2 p-3">
            <div className="h-8 bg-white/30 rounded" />
            <div className="h-8 bg-white/30 rounded" />
            <div className="h-8 bg-white/30 rounded" />
            <div className="h-8 bg-white/30 rounded" />
          </div>
        );
      case 'minimal':
        return (
          <div className="space-y-1 p-3">
            <div className="h-3 bg-white/20 rounded w-3/4" />
            <div className="h-3 bg-white/20 rounded w-1/2" />
            <div className="h-3 bg-white/20 rounded w-2/3" />
          </div>
        );
      case 'cards':
        return (
          <div className="grid grid-cols-2 gap-2 p-3">
            <div className="h-12 bg-white/30 rounded-lg" />
            <div className="h-12 bg-white/30 rounded-lg" />
            <div className="h-12 bg-white/30 rounded-lg" />
          </div>
        );
      default:
        return null;
    }
  };

  const getLayoutIcon = (type) => {
    switch (type) {
      case 'list': return '📋';
      case 'grid': return '⊞';
      case 'minimal': return '—';
      case 'cards': return '▦';
      default: return '📐';
    }
  };

  const handleLayoutClick = (key) => {
    if (activeType === key) return;
    onChange({ type: key });
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {layouts.map(([key, layout]) => {
        const isActive = activeType === key;

        return (
          <button
            key={key}
            onClick={() => handleLayoutClick(key)}
            className={`
              relative p-4 rounded-2xl text-left transition-all duration-200
              hover:scale-[1.02] hover:-translate-y-0.5
              ${isActive 
                ? 'bg-green-500/5 border-2 border-green-500 shadow-lg shadow-green-500/10' 
                : 'glass-card border-2 border-transparent hover:bg-white/5 hover:border-white/10'
              }
            `}
          >
            {/* Badge actif */}
            {isActive && (
              <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-green-500 flex items-center justify-center shadow-lg z-10">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}

            {/* Aperçu */}
            <div className={`
              aspect-video rounded-xl mb-3 overflow-hidden
              ${isActive ? 'bg-gradient-to-br from-green-500/10 to-blue-500/10 ring-2 ring-green-500/30' : 'bg-black/30'}
            `}>
              {getLayoutPreview(key)}
            </div>

            {/* Info */}
            <div className="flex items-start gap-2">
              <span className="text-xl">{getLayoutIcon(key)}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm">{layout.name}</p>
                  {isActive && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 font-medium">
                      Actif
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  {layout.description}
                </p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
