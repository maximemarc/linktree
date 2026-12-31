# 💻 Exemples d'Implémentation

Code concret pour les fonctionnalités clés de la roadmap avancée.

---

## 1. 🎮 Gamification - Système de XP

### Hook useGamification

```typescript
// src/core/hooks/useGamification.ts
import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';

const XP_LEVELS = [
  { level: 1, xp: 0, title: 'Débutant' },
  { level: 2, xp: 100, title: 'Novice' },
  { level: 3, xp: 250, title: 'Apprenti' },
  { level: 4, xp: 500, title: 'Initié' },
  { level: 5, xp: 1000, title: 'Confirmé' },
  { level: 10, xp: 2500, title: 'Influent' },
  { level: 20, xp: 7500, title: 'Viral' },
  { level: 30, xp: 15000, title: 'Star' },
  { level: 50, xp: 30000, title: 'Légende' },
];

const XP_REWARDS = {
  ADD_LINK: 10,
  REACH_100_VIEWS: 50,
  REACH_1000_VIEWS: 100,
  CHANGE_THEME: 25,
  ADD_WIDGET: 30,
  DAILY_LOGIN: 5,
  SHARE_PROFILE: 20,
  COMPLETE_PROFILE: 50,
};

export const useGamification = () => {
  const [profile, setProfile] = useLocalStorage('gamification', {
    xp: 0,
    level: 1,
    title: 'Débutant',
    achievements: [],
    streaks: { daily: 0, lastLogin: null },
  });

  const addXP = useCallback((amount: number, reason?: string) => {
    setProfile(prev => {
      const newXP = prev.xp + amount;
      const newLevel = XP_LEVELS.findLast(l => newXP >= l.xp) || XP_LEVELS[0];
      
      return {
        ...prev,
        xp: newXP,
        level: newLevel.level,
        title: newLevel.title,
      };
    });
  }, [setProfile]);

  const checkDailyLogin = useCallback(() => {
    const today = new Date().toDateString();
    const lastLogin = profile.streaks.lastLogin;
    
    if (lastLogin !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      const isConsecutive = lastLogin === yesterday.toDateString();
      const newStreak = isConsecutive ? profile.streaks.daily + 1 : 1;
      
      setProfile(prev => ({
        ...prev,
        streaks: { daily: newStreak, lastLogin: today },
      }));
      
      // Bonus XP pour les streaks
      const streakBonus = newStreak >= 7 ? 20 : newStreak >= 3 ? 10 : 0;
      addXP(XP_REWARDS.DAILY_LOGIN + streakBonus, 'daily_login');
    }
  }, [profile.streaks, addXP, setProfile]);

  const unlockAchievement = useCallback((achievementId: string) => {
    if (profile.achievements.includes(achievementId)) return;
    
    setProfile(prev => ({
      ...prev,
      achievements: [...prev.achievements, achievementId],
    }));
    
    addXP(100, `achievement_${achievementId}`);
  }, [profile.achievements, addXP, setProfile]);

  const xpToNextLevel = useMemo(() => {
    const nextLevel = XP_LEVELS.find(l => l.level === profile.level + 1);
    return nextLevel ? nextLevel.xp - profile.xp : 0;
  }, [profile.level, profile.xp]);

  const progress = useMemo(() => {
    const currentLevelXP = XP_LEVELS.find(l => l.level === profile.level)?.xp || 0;
    const nextLevelXP = XP_LEVELS.find(l => l.level === profile.level + 1)?.xp || currentLevelXP + 1000;
    return ((profile.xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;
  }, [profile.level, profile.xp]);

  return {
    ...profile,
    xpToNextLevel,
    progress,
    addXP,
    checkDailyLogin,
    unlockAchievement,
  };
};
```

### Composant LevelBadge

```tsx
// src/features/gamification/components/LevelBadge.tsx
import { motion } from 'framer-motion';

interface LevelBadgeProps {
  level: number;
  title: string;
  xp: number;
  xpToNext: number;
  progress: number;
  streak: number;
}

const LEVEL_COLORS = {
  1: 'from-gray-400 to-gray-600',
  5: 'from-green-400 to-green-600',
  10: 'from-blue-400 to-blue-600',
  20: 'from-purple-400 to-purple-600',
  30: 'from-pink-400 to-pink-600',
  50: 'from-yellow-400 to-yellow-600',
};

export const LevelBadge = ({ level, title, xp, xpToNext, progress, streak }: LevelBadgeProps) => {
  const colorKey = Object.keys(LEVEL_COLORS)
    .map(Number)
    .reverse()
    .find(k => level >= k) || 1;
  
  const gradient = LEVEL_COLORS[colorKey];

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="glass-card rounded-2xl p-4"
    >
      <div className="flex items-center gap-4">
        {/* Badge niveau */}
        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
          <span className="text-2xl font-bold text-white">{level}</span>
        </div>
        
        <div className="flex-1">
          <h3 className="font-bold text-lg">{title}</h3>
          <p className="text-sm text-[var(--color-text-muted)]">
            {xp} XP • {xpToNext} XP pour niveau suivant
          </p>
          
          {/* Barre de progression */}
          <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
              className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
            />
          </div>
        </div>
        
        {/* Streak */}
        {streak > 0 && (
          <div className="text-center">
            <span className="text-2xl">🔥</span>
            <p className="text-sm font-bold text-orange-400">{streak}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
```

---

## 2. 📊 Heatmap Analytics

### Composant HeatmapOverlay

```tsx
// src/features/analytics/components/HeatmapOverlay.tsx
import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';

interface ClickPoint {
  x: number;
  y: number;
  intensity: number;
}

export const HeatmapOverlay = ({ isVisible }: { isVisible: boolean }) => {
  const [clicks, setClicks] = useState<ClickPoint[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Charger les données de clicks depuis localStorage
    const savedClicks = JSON.parse(localStorage.getItem('heatmap_clicks') || '[]');
    setClicks(savedClicks);
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const handleClick = (e: MouseEvent) => {
      if (!containerRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      
      const newClick = { x, y, intensity: 1, timestamp: Date.now() };
      
      setClicks(prev => {
        const updated = [...prev, newClick];
        localStorage.setItem('heatmap_clicks', JSON.stringify(updated.slice(-500)));
        return updated;
      });
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [isVisible]);

  if (!isVisible) return null;

  // Regrouper les clicks proches
  const heatmapData = clicks.reduce((acc, click) => {
    const key = `${Math.round(click.x / 5) * 5}-${Math.round(click.y / 5) * 5}`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const maxIntensity = Math.max(...Object.values(heatmapData), 1);

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-50"
    >
      {Object.entries(heatmapData).map(([key, intensity]) => {
        const [x, y] = key.split('-').map(Number);
        const opacity = intensity / maxIntensity;
        
        return (
          <motion.div
            key={key}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: opacity * 0.6 }}
            className="absolute rounded-full"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: 60,
              height: 60,
              transform: 'translate(-50%, -50%)',
              background: `radial-gradient(circle, rgba(255,100,100,${opacity}) 0%, transparent 70%)`,
            }}
          />
        );
      })}
      
      {/* Légende */}
      <div className="absolute bottom-4 left-4 glass-card px-4 py-2 rounded-xl">
        <p className="text-sm font-medium">🔥 Heatmap des clicks</p>
        <p className="text-xs text-[var(--color-text-muted)]">
          {clicks.length} clicks enregistrés
        </p>
      </div>
    </div>
  );
};
```

---

## 3. 🗓️ Widget Calendrier

```tsx
// src/features/widgets/components/CalendarWidget.tsx
import { useState } from 'react';
import { Card } from '../../../shared/ui/Card/Card';
import { Input } from '../../../shared/ui/Input/Input';
import { Button } from '../../../shared/ui/Button/Button';

interface CalendarWidgetProps {
  isPreview?: boolean;
}

export const CalendarWidget = ({ isPreview = false }: CalendarWidgetProps) => {
  const [config, setConfig] = useState({
    provider: 'calendly',
    url: '',
    buttonText: '📅 Réserver un créneau',
  });
  const [showEmbed, setShowEmbed] = useState(false);

  const getEmbedUrl = (url: string) => {
    // Convertir URL Calendly en embed
    if (url.includes('calendly.com')) {
      const username = url.split('calendly.com/')[1]?.split('/')[0];
      const eventType = url.split('/').pop();
      return `https://calendly.com/${username}/${eventType}?embed_type=Inline&hide_event_type_details=1&hide_gdpr_banner=1`;
    }
    return url;
  };

  if (isPreview) {
    return (
      <Card glass className="overflow-hidden">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">📅</span>
          <div className="flex-1">
            <h4 className="font-semibold">Calendrier</h4>
            <p className="text-xs text-[var(--color-text-muted)]">
              {showEmbed ? 'Intégré' : 'Configurer'}
            </p>
          </div>
        </div>

        {!showEmbed ? (
          <div className="space-y-3">
            <Input
              placeholder="URL Calendly (https://calendly.com/...)"
              value={config.url}
              onChange={(e) => setConfig({ ...config, url: e.target.value })}
              fullWidth
            />
            <Input
              placeholder="Texte du bouton"
              value={config.buttonText}
              onChange={(e) => setConfig({ ...config, buttonText: e.target.value })}
              fullWidth
            />
            <Button 
              size="sm" 
              fullWidth 
              onClick={() => config.url && setShowEmbed(true)}
            >
              Intégrer
            </Button>
          </div>
        ) : (
          <div className="relative">
            <iframe
              src={getEmbedUrl(config.url)}
              width="100%"
              height="600"
              frameBorder="0"
              title="Calendrier"
              className="rounded-xl"
            />
            <button
              onClick={() => setShowEmbed(false)}
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full text-white text-xs hover:bg-red-600"
            >
              ×
            </button>
          </div>
        )}
      </Card>
    );
  }

  // Mode public
  return (
    <div className="w-full">
      {showEmbed ? (
        <iframe
          src={getEmbedUrl(config.url)}
          width="100%"
          height="600"
          frameBorder="0"
          title="Calendrier"
          className="rounded-xl"
        />
      ) : (
        <a
          href={config.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full py-4 px-6 rounded-xl text-center font-semibold"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          {config.buttonText}
        </a>
      )}
    </div>
  );
};
```

---

## 4. 🌤️ Widget Météo

```tsx
// src/features/widgets/components/WeatherWidget.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Input } from '../../../shared/ui/Input/Input';
import { Button } from '../../../shared/ui/Button/Button';

interface WeatherData {
  temp: number;
  description: string;
  icon: string;
  humidity: number;
  wind: number;
  city: string;
}

// Simuler API météo (remplacer par OpenWeatherMap en prod)
const mockWeatherData = async (city: string): Promise<WeatherData> => {
  await new Promise(r => setTimeout(r, 500));
  return {
    temp: Math.round(15 + Math.random() * 15),
    description: ['Ensoleillé', 'Partiellement nuageux', 'Nuageux', 'Pluvieux'][Math.floor(Math.random() * 4)],
    icon: ['☀️', '⛅', '☁️', '🌧️'][Math.floor(Math.random() * 4)],
    humidity: Math.round(40 + Math.random() * 40),
    wind: Math.round(5 + Math.random() * 20),
    city,
  };
};

export const WeatherWidget = ({ isPreview = false }: { isPreview?: boolean }) => {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchWeather = async () => {
    if (!city) return;
    setLoading(true);
    const data = await mockWeatherData(city);
    setWeather(data);
    setLoading(false);
  };

  // Auto-détection géolocalisation
  useEffect(() => {
    if (!isPreview && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        // En prod: reverse geocoding pour obtenir la ville
        setCity('Paris'); // Simulé
        fetchWeather();
      });
    }
  }, [isPreview]);

  if (isPreview && !weather) {
    return (
      <Card glass>
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">🌤️</span>
          <h4 className="font-semibold">Météo</h4>
        </div>
        <div className="space-y-3">
          <Input
            placeholder="Ville (ex: Paris)"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            fullWidth
          />
          <Button 
            size="sm" 
            fullWidth 
            onClick={fetchWeather}
            isLoading={loading}
          >
            Afficher la météo
          </Button>
        </div>
      </Card>
    );
  }

  if (!weather) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card glass className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="text-4xl">{weather.icon}</span>
          <span className="text-3xl font-bold">{weather.temp}°C</span>
        </div>
        <p className="text-lg font-medium">{weather.description}</p>
        <p className="text-sm text-[var(--color-text-muted)]">{weather.city}</p>
        
        <div className="flex justify-center gap-4 mt-4 text-sm text-[var(--color-text-muted)]">
          <span>💧 {weather.humidity}%</span>
          <span>💨 {weather.wind} km/h</span>
        </div>
      </Card>
    </motion.div>
  );
};
```

---

## 5. 🔥 Effet Confetti

```tsx
// src/shared/effects/ConfettiEffect.tsx
import { useCallback } from 'react';
import confetti from 'canvas-confetti';

export const useConfetti = () => {
  const fireConfetti = useCallback((options?: confetti.Options) => {
    const defaults = {
      spread: 360,
      ticks: 100,
      gravity: 0.8,
      decay: 0.94,
      startVelocity: 30,
      colors: ['#8A70FF', '#FF8DC6', '#CEFF5D', '#ACFFF2', '#FF3F2A'],
    };

    confetti({
      ...defaults,
      ...options,
      particleCount: 100,
      origin: { y: 0.7 },
    });

    // Deuxième salve
    setTimeout(() => {
      confetti({
        ...defaults,
        ...options,
        particleCount: 50,
        angle: 120,
        origin: { x: 1, y: 0.8 },
      });
    }, 100);

    setTimeout(() => {
      confetti({
        ...defaults,
        ...options,
        particleCount: 50,
        angle: 60,
        origin: { x: 0, y: 0.8 },
      });
    }, 200);
  }, []);

  return { fireConfetti };
};

// Utilisation dans un composant
export const LinkWithConfetti = ({ link, onClick }) => {
  const { fireConfetti } = useConfetti();

  const handleClick = () => {
    fireConfetti();
    onClick(link);
  };

  return (
    <button onClick={handleClick}>
      {link.title}
    </button>
  );
};
```

---

## 6. 🎨 Éditeur CSS en Direct

```tsx
// src/features/appearance/components/CustomCSSEditor.tsx
import { useState, useEffect } from 'react';
import { Card } from '../../../shared/ui/Card/Card';
import { Textarea } from '../../../shared/ui/Input/Input';
import { Button } from '../../../shared/ui/Button/Button';

const CSS_PRESETS = [
  {
    name: 'Effet Néon',
    css: `
      .link-btn {
        box-shadow: 0 0 10px var(--color-primary),
                    0 0 20px var(--color-primary),
                    0 0 30px var(--color-primary);
        animation: neonPulse 2s infinite;
      }
      @keyframes neonPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.8; }
      }
    `,
  },
  {
    name: 'Coins Arrondis',
    css: `
      .link-btn {
        border-radius: 50px !important;
      }
      .glass-card {
        border-radius: 24px !important;
      }
    `,
  },
  {
    name: 'Grille de fond',
    css: `
      body {
        background-image: 
          linear-gradient(rgba(138,112,255,0.1) 1px, transparent 1px),
          linear-gradient(90deg, rgba(138,112,255,0.1) 1px, transparent 1px);
        background-size: 50px 50px;
      }
    `,
  },
];

export const CustomCSSEditor = () => {
  const [css, setCss] = useState('');
  const [error, setError] = useState('');

  // Appliquer le CSS en temps réel
  useEffect(() => {
    const styleId = 'custom-user-css';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement;
    
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    try {
      styleEl.textContent = css;
      setError('');
    } catch (e) {
      setError('CSS invalide');
    }

    return () => {
      // Ne pas supprimer pour garder les styles
    };
  }, [css]);

  return (
    <Card glass>
      <h3 className="text-lg font-semibold mb-4">🎨 CSS Personnalisé</h3>
      
      {/* Presets */}
      <div className="flex flex-wrap gap-2 mb-4">
        {CSS_PRESETS.map((preset) => (
          <button
            key={preset.name}
            onClick={() => setCss(preset.css)}
            className="px-3 py-1.5 text-sm rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            {preset.name}
          </button>
        ))}
      </div>

      <Textarea
        value={css}
        onChange={(e) => setCss(e.target.value)}
        placeholder="/* Votre CSS personnalisé ici */
.link-btn {
  border-radius: 20px;
}"
        rows={10}
        fullWidth
        className="font-mono text-sm"
      />
      
      {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
      
      <div className="flex gap-2 mt-4">
        <Button variant="ghost" size="sm" onClick={() => setCss('')}>
          Réinitialiser
        </Button>
        <Button size="sm" onClick={() => alert('CSS sauvegardé !')}>
          Sauvegarder
        </Button>
      </div>
    </Card>
  );
};
```

---

## 7. 🎫 Système de Badges

```tsx
// src/features/gamification/components/BadgesShowcase.tsx
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';

const BADGES = [
  { id: 'first_link', name: 'Premiers Pas', icon: '🌱', desc: 'Créer son premier lien', rarity: 'common' },
  { id: 'ten_links', name: 'Collectionneur', icon: '🔗', desc: 'Avoir 10 liens', rarity: 'common' },
  { id: 'theme_explorer', name: 'Artiste', icon: '🎨', desc: 'Essayer 5 thèmes', rarity: 'common' },
  { id: 'hundred_views', name: 'Cible Atteinte', icon: '🎯', desc: '100 vues', rarity: 'silver' },
  { id: 'thousand_views', name: 'Viral', icon: '🚀', desc: '1000 vues', rarity: 'gold' },
  { id: 'week_streak', name: 'Régulier', icon: '📅', desc: '7 jours de suite', rarity: 'silver' },
  { id: 'month_streak', name: 'En Feu', icon: '🔥', desc: '30 jours de suite', rarity: 'gold' },
  { id: 'donation', name: 'Monétisateur', icon: '💰', desc: 'Recevoir un don', rarity: 'gold' },
  { id: 'worldwide', name: 'Global', icon: '🌍', desc: 'Visiteurs de 50 pays', rarity: 'epic' },
  { id: 'legend', name: 'Légende', icon: '👑', desc: 'Niveau 50', rarity: 'legendary' },
];

const RARITY_COLORS = {
  common: 'from-gray-400 to-gray-600',
  silver: 'from-gray-300 to-gray-500',
  gold: 'from-yellow-400 to-yellow-600',
  epic: 'from-purple-400 to-purple-600',
  legendary: 'from-pink-400 via-purple-500 to-indigo-600',
};

interface BadgesShowcaseProps {
  unlockedBadges: string[];
}

export const BadgesShowcase = ({ unlockedBadges }: BadgesShowcaseProps) => {
  return (
    <Card glass>
      <h3 className="text-lg font-semibold mb-4">🏅 Badges</h3>
      <p className="text-sm text-[var(--color-text-muted)] mb-4">
        {unlockedBadges.length} / {BADGES.length} débloqués
      </p>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {BADGES.map((badge, index) => {
          const isUnlocked = unlockedBadges.includes(badge.id);
          const gradient = RARITY_COLORS[badge.rarity];
          
          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className={`
                relative p-3 rounded-xl text-center cursor-pointer
                transition-all duration-300
                ${isUnlocked 
                  ? 'bg-white/10 hover:bg-white/20' 
                  : 'bg-white/5 opacity-50 grayscale'
                }
              `}
              title={badge.desc}
            >
              {/* Badge icon */}
              <div className={`
                w-12 h-12 mx-auto rounded-full flex items-center justify-center text-2xl mb-2
                ${isUnlocked ? `bg-gradient-to-br ${gradient}` : 'bg-gray-700'}
              `}>
                {badge.icon}
              </div>
              
              <p className="text-xs font-medium truncate">{badge.name}</p>
              
              {/* Rarity indicator */}
              <div className={`
                absolute top-1 right-1 w-2 h-2 rounded-full
                bg-gradient-to-r ${gradient}
              `} />
              
              {/* Unlock animation */}
              {isUnlocked && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 rounded-xl border-2 border-white/20"
                />
              )}
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
};
```

---

## 📝 Notes d'Implémentation

### Installation des dépendances

```bash
# Pour les effets confetti
npm install canvas-confetti

# Pour la météo (optionnel)
npm install openweather-api-node

# Pour les cartes (optionnel)
npm install leaflet react-leaflet

# Pour les graphiques (déjà installé)
# recharts
```

### Types TypeScript à ajouter

```bash
npm install --save-dev @types/canvas-confetti
```

### Optimisations recommandées

1. **Lazy loading** des widgets lourds (carte, calendrier)
2. **Memoization** des calculs de gamification
3. **Debouncing** des sauvegardes localStorage
4. **Code splitting** par feature

---

**Ces exemples sont prêts à être intégrés dans l'application !** 🚀
