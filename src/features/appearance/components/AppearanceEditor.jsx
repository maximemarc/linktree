import { useState } from 'react';
import { motion } from 'framer-motion';
import { useProfile } from '../../../core/hooks/useProfile';
import { useUserData } from '../../../core/hooks/useUserData';
import { useAuth } from '../../../core/context/AuthContext';
import { useTheme } from '../../../core/context/ThemeContext';
import { useGamification, XP_REWARDS } from '../../../core/hooks/useGamification';
import { Card } from '../../../shared/ui/Card/Card';
import { Button } from '../../../shared/ui/Button/Button';
import { ThemeSelector } from './ThemeSelector';
import { LayoutSelector } from './LayoutSelector';
import { BackgroundPicker } from './BackgroundPicker';
import { CustomThemeEditor } from './CustomThemeEditor';
import { LivePreview } from './LivePreview';
import { CSSEditor } from '../../css-editor/components/CSSEditor';
import { XpNotification } from '../../gamification/components/XpNotification';
import { SUCCESS_MESSAGES } from '../../../core/utils/constants';

/**
 * Éditeur d'apparence complet avec gamification
 */
export const AppearanceEditor = () => {
  const { profile, updateTheme, updateLayout } = useProfile();
  const { currentUser, getPublicUrl } = useAuth();
  const { showPreview, enableThemePreview, disableThemePreview } = useTheme();
  const { addThemeTried, awardXP, awardXPOnce } = useGamification();
  const { updateUserProfile } = useUserData(currentUser?.linkSlug);
  
  const [activeSection, setActiveSection] = useState('theme');
  const [isSaved, setIsSaved] = useState(false);
  const [xpNotification, setXpNotification] = useState(null);

  const handleThemeChange = (themeConfig) => {
    const oldPreset = profile.theme?.preset;
    const newPreset = themeConfig.preset;
    
    // Construire le nouveau thème complet
    const updatedTheme = { ...profile.theme, ...themeConfig };
    
    // Mise à jour immédiate du thème local
    updateTheme(themeConfig);
    
    // Synchroniser avec les données utilisateur si on a un linkSlug
    if (currentUser?.linkSlug) {
      updateUserProfile(null, { theme: updatedTheme });
    }
    
    // Si on change de preset de thème, donner de l'XP
    if (newPreset && newPreset !== oldPreset) {
      const themeResult = addThemeTried(newPreset);
      
      // Donner de l'XP pour le changement de thème
      const result = awardXP('CHANGE_THEME', `Thème "${newPreset}" découvert 🎨`);
      if (result.success) {
        setXpNotification({
          amount: result.amount,
          reason: result.reason
        });
      }
      
      // XP bonus pour le premier thème
      if (themeResult.xpGained > 0) {
        setTimeout(() => {
          setXpNotification({
            amount: themeResult.xpGained,
            reason: 'Premier thème découvert! 🎨'
          });
        }, 1500);
      }
    }
    
    // Feedback visuel immédiat
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 1500);
  };

  // Gestionnaire spécifique pour le changement d'arrière-plan
  const handleBackgroundChange = (backgroundConfig) => {
    const updates = typeof backgroundConfig === 'string' 
      ? { backgroundType: backgroundConfig }
      : backgroundConfig;
    
    // Construire le nouveau thème complet
    const updatedTheme = { ...profile.theme, ...updates };
    
    // Mise à jour immédiate
    updateTheme(updates);
    
    // Synchroniser avec les données utilisateur si on a un linkSlug
    if (currentUser?.linkSlug) {
      updateUserProfile(null, { theme: updatedTheme });
    }
    
    // Feedback visuel immédiat
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 1500);
  };

  const handleLayoutChange = (layoutConfig) => {
    updateLayout(layoutConfig);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const sections = [
    { id: 'theme', label: 'Thème', icon: '🎨' },
    { id: 'layout', label: 'Disposition', icon: '📐' },
    { id: 'background', label: 'Arrière-plan', icon: '🖼️' },
    { id: 'css', label: 'CSS Custom', icon: '💻' }
  ];

  return (
    <div className="space-y-6">
      {/* Navigation des sections */}
      <div className="flex flex-wrap gap-2">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-xl
              transition-all duration-200
              ${activeSection === section.id 
                ? 'bg-[var(--color-primary)] text-white' 
                : 'bg-white/5 hover:bg-white/10 text-[var(--color-text)]'
              }
            `}
          >
            <span>{section.icon}</span>
            <span>{section.label}</span>
          </button>
        ))}
      </div>

      {/* Contenu */}
      <motion.div
        key={activeSection}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {activeSection === 'theme' && (
          <div className="space-y-6">
            <Card glass>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold">Choisir un thème</h3>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Sélectionnez l'apparence générale de votre page
                  </p>
                </div>
                {isSaved && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-green-400 text-sm"
                  >
                    ✓ {SUCCESS_MESSAGES.SAVED}
                  </motion.span>
                )}
              </div>
              <ThemeSelector
                currentTheme={profile.theme}
                onChange={handleThemeChange}
              />
            </Card>
            
            {/* Éditeur de thème personnalisé */}
            {profile.theme?.preset === 'custom' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <CustomThemeEditor
                  currentTheme={profile.theme}
                  onChange={handleThemeChange}
                  onSave={() => setIsSaved(true)}
                />
              </motion.div>
            )}
          </div>
        )}

        {activeSection === 'layout' && (
          <Card glass>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold">Disposition des liens</h3>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Choisissez comment vos liens sont affichés
                </p>
              </div>
              {isSaved && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-green-400 text-sm"
                >
                  ✓ {SUCCESS_MESSAGES.SAVED}
                </motion.span>
              )}
            </div>
            <LayoutSelector
              currentLayout={profile.layout}
              onChange={handleLayoutChange}
            />

            {/* Options supplémentaires */}
            <div className="mt-8 space-y-4">
              <h4 className="font-medium">Options d'affichage</h4>
              
              <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 cursor-pointer hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={profile.layout?.showStats || false}
                  onChange={(e) => handleLayoutChange({ showStats: e.target.checked })}
                  className="w-5 h-5 rounded border-white/20 bg-white/10 text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                />
                <div>
                  <p className="font-medium">Afficher les statistiques</p>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Montre le nombre de vues sur votre profil
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 cursor-pointer hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={profile.layout?.animations !== false}
                  onChange={(e) => handleLayoutChange({ animations: e.target.checked })}
                  className="w-5 h-5 rounded border-white/20 bg-white/10 text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                />
                <div>
                  <p className="font-medium">Activer les animations</p>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Animations fluides lors de la navigation
                  </p>
                </div>
              </label>
            </div>
          </Card>
        )}

        {activeSection === 'background' && (
          <Card glass>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold">Arrière-plan</h3>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Personnalisez le fond de votre page
                </p>
              </div>
              {isSaved && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-green-400 text-sm"
                >
                  ✓ {SUCCESS_MESSAGES.SAVED}
                </motion.span>
              )}
            </div>
            <BackgroundPicker
              currentType={profile.theme?.backgroundType || 'particles'}
              onChange={handleBackgroundChange}
            />
          </Card>
        )}

        {activeSection === 'css' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <h3 className="text-lg font-semibold mb-4">💻 CSS Personnalisé</h3>
            <CSSEditor isPreview />
          </motion.div>
        )}
      </motion.div>

      {/* Aperçu Live avec iframe */}
      <LivePreview
        url={getPublicUrl() ? `${window.location.origin}${getPublicUrl()}` : `${window.location.origin}/`}
        isEnabled={showPreview}
        onToggle={showPreview ? disableThemePreview : enableThemePreview}
      />

      {/* Notification XP */}
      <XpNotification
        show={!!xpNotification}
        amount={xpNotification?.amount}
        reason={xpNotification?.reason}
        onComplete={() => setXpNotification(null)}
      />
    </div>
  );
};
