import { APP_CONFIG } from '../../../core/config/app.config';
import { Card } from '../../../shared/ui/Card/Card';
import { Button } from '../../../shared/ui/Button/Button';

/**
 * Sélecteur de thème avec custom theme intégré dans la grille
 */
export const ThemeSelector = ({ currentTheme, onChange }) => {
  const themes = Object.entries(APP_CONFIG.themes);
  const activePreset = currentTheme?.preset;

  const handleThemeClick = (key) => {
    if (activePreset === key) return;
    onChange({ preset: key });
  };

  const handleCustomClick = () => {
    if (activePreset === 'custom') return;
    // Initialize custom with midnight colors as default
    const midnightColors = APP_CONFIG.themes.midnight.colors;
    onChange({ 
      preset: 'custom',
      customColors: currentTheme?.customColors || midnightColors
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Thèmes prédéfinis */}
        {themes.map(([key, theme]) => {
          const isActive = activePreset === key;
          const { colors } = theme;

          return (
            <button
              key={key}
              onClick={() => handleThemeClick(key)}
              className={`
                relative p-4 rounded-2xl text-left transition-all duration-200
                hover:scale-[1.02] hover:-translate-y-0.5
                ${isActive 
                  ? 'ring-2 ring-[var(--color-primary)] ring-offset-2 ring-offset-[var(--color-background)] shadow-lg' 
                  : 'hover:shadow-lg'
                }
              `}
              style={{ background: colors.background }}
            >
              {/* Badge actif */}
              {isActive && (
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-green-500 flex items-center justify-center shadow-lg z-10">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}

              {/* Aperçu du thème */}
              <div className="space-y-3">
                {/* Header simulé */}
                <div className="flex items-center gap-2">
                  <div 
                    className="w-10 h-10 rounded-full shadow-md"
                    style={{ background: colors.primary }}
                  />
                  <div className="flex-1 space-y-1">
                    <div 
                      className="h-3 w-20 rounded"
                      style={{ background: colors.text }}
                    />
                    <div 
                      className="h-2 w-12 rounded opacity-60"
                      style={{ background: colors.textMuted }}
                    />
                  </div>
                </div>

                {/* Boutons simulés */}
                <div className="space-y-2">
                  <div 
                    className="h-8 rounded-lg shadow-sm"
                    style={{ background: colors.primary }}
                  />
                  <div 
                    className="h-8 rounded-lg opacity-80 shadow-sm"
                    style={{ background: colors.secondary }}
                  />
                </div>
              </div>

              {/* Nom du thème */}
              <div className="mt-4 flex items-center justify-between">
                <span 
                  className="font-semibold"
                  style={{ color: colors.text }}
                >
                  {theme.name}
                </span>
                {isActive && (
                  <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400 font-medium">
                    Actif
                  </span>
                )}
              </div>

              {/* Description */}
              <p 
                className="text-xs mt-1 opacity-70"
                style={{ color: colors.textMuted }}
              >
                {theme.description}
              </p>
            </button>
          );
        })}

        {/* Thème personnalisé - dans la grille comme les autres */}
        <button
          onClick={handleCustomClick}
          className={`
            relative p-4 rounded-2xl text-left transition-all duration-200
            hover:scale-[1.02] hover:-translate-y-0.5
            ${activePreset === 'custom'
              ? 'ring-2 ring-[var(--color-primary)] ring-offset-2 ring-offset-[var(--color-background)] shadow-lg' 
              : 'hover:shadow-lg'
            }
          `}
          style={{ 
            background: activePreset === 'custom' 
              ? (currentTheme?.customColors?.background || '#0f0f1a')
              : 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)'
          }}
        >
          {/* Badge actif */}
          {activePreset === 'custom' && (
            <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-green-500 flex items-center justify-center shadow-lg z-10">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}

          {/* Aperçu du thème */}
          <div className="space-y-3">
            {/* Header simulé avec palette */}
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {activePreset === 'custom' && currentTheme?.customColors ? (
                  <>
                    <div className="w-6 h-6 rounded-full shadow-md border-2 border-white/20" style={{ background: currentTheme.customColors.primary }} />
                    <div className="w-6 h-6 rounded-full shadow-md border-2 border-white/20" style={{ background: currentTheme.customColors.secondary }} />
                    <div className="w-6 h-6 rounded-full shadow-md border-2 border-white/20" style={{ background: currentTheme.customColors.accent }} />
                  </>
                ) : (
                  <>
                    <div className="w-6 h-6 rounded-full shadow-md border-2 border-white/20 bg-gradient-to-br from-pink-500 to-purple-600" />
                    <div className="w-6 h-6 rounded-full shadow-md border-2 border-white/20 bg-gradient-to-br from-cyan-500 to-blue-600" />
                    <div className="w-6 h-6 rounded-full shadow-md border-2 border-white/20 bg-gradient-to-br from-yellow-400 to-orange-500" />
                  </>
                )}
              </div>
              <div className="flex-1 space-y-1">
                <div className="h-3 w-16 rounded bg-white/60" />
                <div className="h-2 w-10 rounded bg-white/40" />
              </div>
            </div>

            {/* Boutons simulés avec couleurs custom si actif */}
            <div className="space-y-2">
              <div 
                className="h-8 rounded-lg shadow-sm"
                style={{ 
                  background: activePreset === 'custom' 
                    ? (currentTheme?.customColors?.primary || '#6366f1')
                    : 'linear-gradient(90deg, #6366f1, #8b5cf6)'
                }}
              />
              <div 
                className="h-8 rounded-lg opacity-80 shadow-sm"
                style={{ 
                  background: activePreset === 'custom' 
                    ? (currentTheme?.customColors?.secondary || '#06b6d4')
                    : 'linear-gradient(90deg, #06b6d4, #3b82f6)'
                }}
              />
            </div>
          </div>

          {/* Nom du thème */}
          <div className="mt-4 flex items-center justify-between">
            <span className="font-semibold text-white">
              Personnalisé
            </span>
            {activePreset === 'custom' && (
              <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400 font-medium">
                Actif
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-xs mt-1 text-white/70">
            Créez votre propre combinaison de couleurs
          </p>
        </button>
      </div>
    </div>
  );
};
