import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Button } from '../../../shared/ui/Button/Button';

/**
 * Éditeur de couleurs pour thème personnalisé avec sauvegarde
 */
export const CustomThemeEditor = ({ currentTheme, onChange, onSave }) => {
  const customColors = currentTheme?.customColors || {};
  const [saved, setSaved] = useState(false);
  
  const [colors, setColors] = useState({
    primary: customColors.primary || '#8A70FF',
    secondary: customColors.secondary || '#FF8DC6',
    accent: customColors.accent || '#CEFF5D',
    background: customColors.background || '#111111',
    surface: customColors.surface || 'rgba(255,255,255,0.05)',
    text: customColors.text || '#FFFFFF',
    textMuted: customColors.textMuted || '#9CA3AF'
  });

  // Mettre à jour quand currentTheme change
  useEffect(() => {
    if (currentTheme?.customColors) {
      setColors(prev => ({
        ...prev,
        ...currentTheme.customColors
      }));
    }
  }, [currentTheme?.customColors]);

  const handleColorChange = (key, value) => {
    const newColors = { ...colors, [key]: value };
    setColors(newColors);
    // Appliquer immédiatement pour voir le résultat
    onChange({ 
      preset: 'custom',
      customColors: newColors 
    });
    setSaved(false);
  };

  const handleSave = () => {
    onChange({ 
      preset: 'custom',
      customColors: colors 
    });
    if (onSave) onSave();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    const defaultColors = {
      primary: '#8A70FF',
      secondary: '#FF8DC6',
      accent: '#CEFF5D',
      background: '#111111',
      surface: 'rgba(255,255,255,0.05)',
      text: '#FFFFFF',
      textMuted: '#9CA3AF'
    };
    setColors(defaultColors);
    onChange({
      preset: 'custom',
      customColors: defaultColors
    });
    setSaved(false);
  };

  const colorOptions = [
    { key: 'primary', label: 'Couleur principale', description: 'Boutons et accents' },
    { key: 'secondary', label: 'Couleur secondaire', description: 'Dégradés et survols' },
    { key: 'accent', label: 'Couleur d\'accent', description: 'Éléments mis en avant' },
    { key: 'background', label: 'Arrière-plan', description: 'Couleur de fond' },
    { key: 'text', label: 'Texte', description: 'Couleur du texte principal' },
    { key: 'textMuted', label: 'Texte secondaire', description: 'Descriptions et texte atténué' }
  ];

  const presets = [
    { name: 'Midnight', colors: { primary: '#8A70FF', secondary: '#FF8DC6', accent: '#CEFF5D', background: '#111111', surface: 'rgba(255,255,255,0.05)', text: '#FFFFFF', textMuted: '#9CA3AF' }},
    { name: 'Ocean', colors: { primary: '#60A5FA', secondary: '#3B82F6', accent: '#93C5FD', background: '#0C4A6E', surface: 'rgba(255,255,255,0.05)', text: '#EFF6FF', textMuted: '#BFDBFE' }},
    { name: 'Forest', colors: { primary: '#4ADE80', secondary: '#22C55E', accent: '#86EFAC', background: '#064E3B', surface: 'rgba(255,255,255,0.05)', text: '#ECFDF5', textMuted: '#6EE7B7' }},
    { name: 'Sunset', colors: { primary: '#F97316', secondary: '#EF4444', accent: '#FBBF24', background: '#431407', surface: 'rgba(255,255,255,0.05)', text: '#FFF7ED', textMuted: '#FDBA74' }}
  ];

  const applyPreset = (presetColors) => {
    setColors(presetColors);
    onChange({
      preset: 'custom',
      customColors: presetColors
    });
    setSaved(false);
  };

  return (
    <div className="space-y-6">
      {/* Message de confirmation */}
      {saved && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="p-3 rounded-xl bg-green-500/20 border border-green-500/30 text-green-400 text-sm text-center"
        >
          ✓ Thème personnalisé sauvegardé !
        </motion.div>
      )}

      {/* Préréglages rapides */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {presets.map((preset) => (
          <button
            key={preset.name}
            onClick={() => applyPreset(preset.colors)}
            className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-left border border-transparent hover:border-white/10"
          >
            <div className="flex gap-1 mb-2">
              <div className="w-4 h-4 rounded-full" style={{ background: preset.colors.primary }} />
              <div className="w-4 h-4 rounded-full" style={{ background: preset.colors.secondary }} />
              <div className="w-4 h-4 rounded-full" style={{ background: preset.colors.accent }} />
            </div>
            <p className="text-sm font-medium">{preset.name}</p>
          </button>
        ))}
      </div>

      {/* Éditeur de couleurs */}
      <Card glass className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-semibold">Couleurs personnalisées</h4>
          <button
            onClick={handleReset}
            className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
          >
            Réinitialiser
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {colorOptions.map((option) => (
            <div key={option.key} className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="color"
                  value={colors[option.key]}
                  onChange={(e) => handleColorChange(option.key, e.target.value)}
                  className="w-12 h-12 rounded-xl cursor-pointer border-2 border-white/10 bg-transparent"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium">{option.label}</label>
                <p className="text-xs text-[var(--color-text-muted)]">{option.description}</p>
                <code className="text-xs text-[var(--color-primary)]">{colors[option.key]}</code>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Aperçu */}
      <Card glass className="p-4" style={{ background: colors.background }}>
        <h4 className="font-semibold mb-4" style={{ color: colors.text }}>Aperçu</h4>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-full"
              style={{ background: colors.primary }}
            />
            <div>
              <div className="h-3 w-24 rounded mb-1" style={{ background: colors.text }} />
              <div className="h-2 w-16 rounded" style={{ background: colors.textMuted }} />
            </div>
          </div>
          <div 
            className="h-10 rounded-lg flex items-center justify-center text-sm font-medium"
            style={{ background: colors.primary, color: '#fff' }}
          >
            Bouton principal
          </div>
          <div 
            className="h-10 rounded-lg flex items-center justify-center text-sm font-medium"
            style={{ background: colors.secondary, color: '#000' }}
          >
            Bouton secondaire
          </div>
          <p className="text-sm" style={{ color: colors.textMuted }}>
            Texte descriptif en couleur atténuée
          </p>
        </div>
      </Card>

      {/* Bouton de sauvegarde */}
      <Button
        variant="primary"
        fullWidth
        onClick={handleSave}
        leftIcon={<span>💾</span>}
      >
        Sauvegarder ce thème
      </Button>
    </div>
  );
};
