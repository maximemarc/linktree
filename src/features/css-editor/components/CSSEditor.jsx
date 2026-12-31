import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Button } from '../../../shared/ui/Button/Button';
import { useLocalStorage } from '../../../core/hooks/useLocalStorage';
import { useGamification, XP_REWARDS } from '../../../core/hooks/useGamification';
import { XpNotification } from '../../gamification/components/XpNotification';

/**
 * Presets CSS prédéfinis
 */
const CSS_PRESETS = [
  {
    id: 'neon-glow',
    name: 'Néon Glow',
    icon: '✨',
    description: 'Effet néon lumineux sur les liens',
    css: `/* Effet Néon Glow */
.link-btn {
  box-shadow: 
    0 0 5px var(--color-primary),
    0 0 10px var(--color-primary),
    0 0 20px var(--color-primary),
    0 0 40px var(--color-primary);
  animation: neonPulse 2s ease-in-out infinite;
}

@keyframes neonPulse {
  0%, 100% { 
    box-shadow: 
      0 0 5px var(--color-primary),
      0 0 10px var(--color-primary),
      0 0 20px var(--color-primary);
  }
  50% { 
    box-shadow: 
      0 0 10px var(--color-primary),
      0 0 20px var(--color-primary),
      0 0 40px var(--color-primary),
      0 0 80px var(--color-primary);
  }
}

.link-btn:hover {
  box-shadow: 
    0 0 10px var(--color-secondary),
    0 0 20px var(--color-secondary),
    0 0 40px var(--color-secondary),
    0 0 80px var(--color-secondary);
}`
  },
  {
    id: 'glass-morphism',
    name: 'Glass Ultime',
    icon: '🪟',
    description: 'Effet de verre amélioré',
    css: `/* Glass Morphism Ultime */
.glass-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 
    0 8px 32px 0 rgba(0, 0, 0, 0.37),
    inset 0 0 0 1px rgba(255, 255, 255, 0.1);
}

.link-btn {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.link-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-3px);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
}`
  },
  {
    id: 'rounded-pills',
    name: 'Pills Arrondis',
    icon: '💊',
    description: 'Boutons totalement arrondis',
    css: `/* Pills Arrondis */
.link-btn {
  border-radius: 50px !important;
  padding-left: 2rem !important;
  padding-right: 2rem !important;
}

.glass-card {
  border-radius: 24px !important;
}

/* Avatar arrondi */
img[alt*="profile"],
img[alt*="avatar"] {
  border-radius: 50% !important;
  border: 3px solid var(--color-primary);
  box-shadow: 0 0 20px var(--color-primary);
}`
  },
  {
    id: 'gradient-grid',
    name: 'Grille Dégradé',
    icon: '⊞',
    description: 'Fond avec grille animée',
    css: `/* Grille Dégradée Animée */
body {
  background-image: 
    linear-gradient(rgba(138, 112, 255, 0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(138, 112, 255, 0.1) 1px, transparent 1px);
  background-size: 50px 50px;
  animation: gridMove 20s linear infinite;
}

@keyframes gridMove {
  0% { background-position: 0 0; }
  100% { background-position: 50px 50px; }
}

/* Lignes qui brillent */
.link-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.2),
    transparent
  );
  transition: left 0.5s;
}

.link-btn:hover::before {
  left: 100%;
}`
  },
  {
    id: '3d-tilt',
    name: '3D Tilt',
    icon: '🎲',
    description: 'Effet 3D au survol',
    css: `/* Effet 3D Tilt */
.link-btn {
  transform-style: preserve-3d;
  transition: transform 0.3s ease;
}

.link-btn:hover {
  transform: 
    perspective(1000px)
    rotateX(5deg)
    rotateY(-5deg)
    translateZ(20px);
  box-shadow: 
    -10px 10px 30px rgba(0, 0, 0, 0.3),
    0 0 0 1px rgba(255, 255, 255, 0.1);
}

/* Ombre portée dynamique */
.glass-card {
  transform-style: preserve-3d;
  transition: all 0.3s ease;
}

.glass-card:hover {
  transform: translateY(-5px);
  box-shadow: 
    0 20px 60px rgba(0, 0, 0, 0.4),
    0 0 0 1px rgba(255, 255, 255, 0.1);
}`
  },
  {
    id: 'rainbow-border',
    name: 'Bordure Arc-en-ciel',
    icon: '🌈',
    description: 'Bordures aux couleurs arc-en-ciel',
    css: `/* Bordure Arc-en-ciel Animée */
.link-btn {
  position: relative;
  background: transparent !important;
  border: none !important;
  overflow: visible;
}

.link-btn::before {
  content: '';
  position: absolute;
  inset: -2px;
  border-radius: inherit;
  background: linear-gradient(
    45deg,
    #ff0000,
    #ff7300,
    #fffb00,
    #48ff00,
    #00ffd5,
    #002bff,
    #7a00ff,
    #ff00c8,
    #ff0000
  );
  background-size: 400%;
  z-index: -1;
  animation: rainbow 6s linear infinite;
  border-radius: 16px;
}

.link-btn::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--color-background);
  border-radius: 14px;
  z-index: -1;
}

@keyframes rainbow {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}`
  },
  {
    id: 'minimal-clean',
    name: 'Minimal & Clean',
    icon: '⚪',
    description: 'Design épuré et minimaliste',
    css: `/* Minimal & Clean */
* {
  transition: all 0.3s ease;
}

.link-btn {
  background: transparent !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  border-radius: 4px !important;
  box-shadow: none !important;
}

.link-btn:hover {
  background: rgba(255, 255, 255, 0.05) !important;
  border-color: rgba(255, 255, 255, 0.4) !important;
  transform: translateX(5px);
}

.glass-card {
  background: transparent;
  backdrop-filter: none;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: none;
}

/* Typographie élégante */
h1, h2, h3 {
  letter-spacing: 0.05em;
  font-weight: 300;
}`
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk 2077',
    icon: '🌆',
    description: 'Style cyberpunk futuriste',
    css: `/* Cyberpunk 2077 Style */
body {
  font-family: 'Courier New', monospace;
}

.link-btn {
  clip-path: polygon(
    10px 0, 100% 0, 
    100% calc(100% - 10px), 
    calc(100% - 10px) 100%, 
    0 100%, 
    0 10px
  );
  text-transform: uppercase;
  letter-spacing: 2px;
  font-weight: bold;
  position: relative;
  overflow: hidden;
}

.link-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(0, 255, 255, 0.3),
    transparent
  );
  animation: cyberpunkScan 3s linear infinite;
}

@keyframes cyberpunkScan {
  0% { left: -100%; }
  100% { left: 100%; }
}

/* Effet glitch sur hover */
.link-btn:hover {
  animation: glitch 0.3s ease;
}

@keyframes glitch {
  0%, 100% { transform: translate(0); }
  20% { transform: translate(-2px, 2px); }
  40% { transform: translate(-2px, -2px); }
  60% { transform: translate(2px, 2px); }
  80% { transform: translate(2px, -2px); }
}`
  }
];

/**
 * Éditeur CSS personnalisé
 */
export const CSSEditor = ({ isPreview = false }) => {
  const [customCSS, setCustomCSS] = useLocalStorage('linktree_custom_css_v1', '');
  const [isEnabled, setIsEnabled] = useLocalStorage('linktree_custom_css_enabled_v1', true);
  const [activeTab, setActiveTab] = useState('editor'); // 'editor' | 'presets'
  const [validationError, setValidationError] = useState('');
  const [xpNotification, setXpNotification] = useState(null);
  
  const { awardXP, awardXPOnce, unlockBadge, unlockedBadges } = useGamification();

  /**
   * Applique le CSS personnalisé au document
   */
  useEffect(() => {
    const styleId = 'user-custom-css-style';
    let styleEl = document.getElementById(styleId);
    
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    if (isEnabled && customCSS) {
      styleEl.textContent = customCSS;
    } else {
      styleEl.textContent = '';
    }

    return () => {
      // Nettoyage optionnel
    };
  }, [customCSS, isEnabled]);

  /**
   * Valide le CSS basique
   */
  const validateCSS = useCallback((css) => {
    // Vérifications basiques
    if (!css.trim()) return true;
    
    // Vérifier les accolades ouvertes/fermées
    const openBraces = (css.match(/{/g) || []).length;
    const closeBraces = (css.match(/}/g) || []).length;
    
    if (openBraces !== closeBraces) {
      return 'Nombre d\'accolades ouvrantes/fermantes incorrect';
    }
    
    // Vérifier les parenthèses dans les fonctions
    const openParens = (css.match(/\(/g) || []).length;
    const closeParens = (css.match(/\)/g) || []).length;
    
    if (openParens !== closeParens) {
      return 'Nombre de parenthèses incorrect';
    }
    
    return '';
  }, []);

  /**
   * Met à jour le CSS avec validation
   */
  const handleCSSChange = (newCSS) => {
    setCustomCSS(newCSS);
    const error = validateCSS(newCSS);
    setValidationError(error);
  };

  /**
   * Applique un preset
   */
  const applyPreset = (preset) => {
    handleCSSChange(preset.css);
    
    // Donner de l'XP one-time pour la première utilisation de CSS
    const result = awardXPOnce('FIRST_CSS', 'CSS personnalisé utilisé! 💻');
    if (result.success) {
      setXpNotification({
        amount: result.amount,
        reason: result.reason
      });
    }
    
    // Débloquer le badge "Développeur" si c'est la première fois
    if (!unlockedBadges.includes('custom_css')) {
      setTimeout(() => {
        const badgeResult = unlockBadge('custom_css');
        if (badgeResult.unlocked) {
          setXpNotification({
            amount: badgeResult.xpReward,
            reason: 'Badge débloqué : Développeur 💻'
          });
        }
      }, result.success ? 1500 : 0);
    }
    
    setActiveTab('editor');
  };

  /**
   * Efface tout le CSS
   */
  const clearCSS = () => {
    if (confirm('Effacer tout le CSS personnalisé ?')) {
      handleCSSChange('');
    }
  };

  /**
   * Exporte le CSS
   */
  const exportCSS = () => {
    const blob = new Blob([customCSS], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'my-linktree-custom.css';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isPreview) {
    return (
      <div className="space-y-4">
        {/* Toggle activer/désactiver */}
        <Card glass>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold">CSS Personnalisé</h4>
              <p className="text-sm text-[var(--color-text-muted)]">
                {customCSS ? `${customCSS.length} caractères` : 'Aucun CSS'}
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isEnabled}
                onChange={(e) => setIsEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-primary)]"></div>
            </label>
          </div>
        </Card>

        {/* Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('editor')}
            className={`flex-1 py-2 px-4 rounded-xl transition-all ${
              activeTab === 'editor'
                ? 'bg-[var(--color-primary)] text-white'
                : 'bg-white/10 text-[var(--color-text)]'
            }`}
          >
            ✏️ Éditeur
          </button>
          <button
            onClick={() => setActiveTab('presets')}
            className={`flex-1 py-2 px-4 rounded-xl transition-all ${
              activeTab === 'presets'
                ? 'bg-[var(--color-primary)] text-white'
                : 'bg-white/10 text-[var(--color-text)]'
            }`}
          >
            🎨 Presets
          </button>
        </div>

        {/* Contenu */}
        <AnimatePresence mode="wait">
          {activeTab === 'editor' ? (
            <motion.div
              key="editor"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <Card glass>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Votre CSS</label>
                    <div className="flex gap-2">
                      <button
                        onClick={exportCSS}
                        className="text-xs px-2 py-1 rounded bg-white/10 hover:bg-white/20 transition-colors"
                        disabled={!customCSS}
                      >
                        📥 Export
                      </button>
                      <button
                        onClick={clearCSS}
                        className="text-xs px-2 py-1 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                        disabled={!customCSS}
                      >
                        🗑️ Effacer
                      </button>
                    </div>
                  </div>

                  <textarea
                    value={customCSS}
                    onChange={(e) => handleCSSChange(e.target.value)}
                    placeholder="/* Écrivez votre CSS personnalisé ici */

.link-btn {
  border-radius: 50px !important;
}

.glass-card {
  box-shadow: 0 10px 40px rgba(0,0,0,0.5);
}"
                    className="w-full h-64 p-4 rounded-xl bg-black/50 border border-white/10 font-mono text-sm resize-none focus:outline-none focus:border-[var(--color-primary)]"
                    spellCheck={false}
                  />

                  {validationError && (
                    <p className="text-red-400 text-sm flex items-center gap-2">
                      ⚠️ {validationError}
                    </p>
                  )}

                  {!validationError && customCSS && (
                    <p className="text-green-400 text-sm flex items-center gap-2">
                      ✓ CSS valide
                    </p>
                  )}
                </div>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="presets"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CSS_PRESETS.map((preset) => (
                  <Card
                    key={preset.id}
                    glass
                    className="cursor-pointer hover:bg-white/10 transition-all"
                    onClick={() => applyPreset(preset)}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">{preset.icon}</span>
                      <div className="flex-1">
                        <h5 className="font-semibold">{preset.name}</h5>
                        <p className="text-sm text-[var(--color-text-muted)]">
                          {preset.description}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Aperçu */}
        <Card glass className="bg-gradient-to-br from-[var(--color-primary)]/10 to-[var(--color-secondary)]/10">
          <p className="text-sm">
            💡 <strong>Conseil :</strong> Votre CSS est appliqué en temps réel. 
            Utilisez les variables <code>--color-primary</code>, <code>--color-secondary</code>, etc. 
            pour respecter votre thème.
          </p>
        </Card>

        {/* Notification XP */}
        <XpNotification
          show={!!xpNotification}
          amount={xpNotification?.amount}
          reason={xpNotification?.reason}
          onComplete={() => setXpNotification(null)}
        />
      </div>
    );
  }

  // Mode public - rien à afficher car le CSS est injecté automatiquement
  return null;
};
