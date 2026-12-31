# 🗺️ Roadmap de Migration

Plan d'action concret pour transformer l'application Linktree actuelle vers l'architecture modulaire cible.

---

## 📋 Prérequis

```bash
# Installer les nouvelles dépendances
npm install react-router-dom @dnd-kit/core @dnd-kit/sortable framer-motion \
  recharts react-hook-form zod @hookform/resolvers date-fns qrcode.react \
  html-to-image react-helmet-async
```

---

## 🎯 Migration par Étapes

### Étape 1 : Restructuration des Dossiers

**Actions :**
```bash
# Créer la nouvelle structure
mkdir -p src/{core/{config,context,hooks,utils},features,shared/{ui,layout,icons},pages,routes}

# Créer les dossiers de features
mkdir -p src/features/{profile,links,appearance,widgets,analytics}/components
mkdir -p src/features/{profile,links,appearance,widgets,analytics}/hooks
```

**Structure résultante :**
```
src/
├── core/                    # NOUVEAU
├── features/                # NOUVEAU
├── shared/                  # NOUVEAU
├── pages/                   # NOUVEAU
├── routes/                  # NOUVEAU
├── components/              # À migrer vers features/
├── data/                    # À migrer vers core/config/
├── hooks/                   # À migrer vers core/hooks/
├── styles/                  # À conserver
├── App.jsx                  # À modifier
└── main.jsx                 # À modifier
```

---

### Étape 2 : Système de Configuration

**Créer `src/core/config/app.config.js` :**

```javascript
/**
 * Configuration globale de l'application
 * Remplace les données en dur de links.js
 */
export const APP_CONFIG = {
  // Informations par défaut du profil
  defaultProfile: {
    username: 'monprofil',
    displayName: 'Mon Profil',
    bio: 'Bienvenue sur ma page de liens !',
    avatar: null,
    banner: null,
  },
  
  // Thèmes disponibles
  themes: {
    midnight: {
      name: 'Midnight',
      colors: {
        primary: '#8A70FF',
        secondary: '#FF8DC6', 
        accent: '#CEFF5D',
        background: '#111111',
        surface: 'rgba(255,255,255,0.05)',
        text: '#FFFFFF',
        textMuted: '#9CA3AF'
      }
    },
    dawn: {
      name: 'Dawn',
      colors: {
        primary: '#FF6B9D',
        secondary: '#C44569',
        accent: '#F8B500',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        surface: 'rgba(255,255,255,0.1)',
        text: '#FFFFFF',
        textMuted: 'rgba(255,255,255,0.7)'
      }
    },
    forest: {
      name: 'Forest',
      colors: {
        primary: '#4ADE80',
        secondary: '#22C55E',
        accent: '#86EFAC',
        background: '#064E3B',
        surface: 'rgba(255,255,255,0.05)',
        text: '#ECFDF5',
        textMuted: '#6EE7B7'
      }
    },
    minimal: {
      name: 'Minimal',
      colors: {
        primary: '#000000',
        secondary: '#666666',
        accent: '#999999',
        background: '#FFFFFF',
        surface: '#F5F5F5',
        text: '#000000',
        textMuted: '#666666'
      }
    }
  },
  
  // Types de liens supportés
  linkTypes: {
    social: { icon: 'Users', label: 'Réseau social' },
    website: { icon: 'Globe', label: 'Site web' },
    email: { icon: 'Mail', label: 'Email' },
    phone: { icon: 'Phone', label: 'Téléphone' },
    music: { icon: 'Music', label: 'Musique' },
    video: { icon: 'Video', label: 'Vidéo' },
    shop: { icon: 'ShoppingBag', label: 'Boutique' },
    donation: { icon: 'Heart', label: 'Donation' },
    custom: { icon: 'Link', label: 'Personnalisé' }
  },
  
  // Layouts disponibles
  layouts: {
    list: { name: 'Liste', description: 'Liens empilés verticalement' },
    grid: { name: 'Grille', description: 'Liens en grille 2 colonnes' },
    minimal: { name: 'Minimal', description: 'Sans cadre, texte seul' },
    cards: { name: 'Cartes', description: 'Style carte avec ombres' }
  }
};

// Feature flags pour activer/désactiver des fonctionnalités
export const FEATURES = {
  ENABLE_ANALYTICS: true,
  ENABLE_WIDGETS: true,
  ENABLE_CUSTOM_THEMES: true,
  ENABLE_LINK_SCHEDULING: false,  // Pour plus tard
  ENABLE_PASSWORD_LINKS: false    // Pour plus tard
};
```

---

### Étape 3 : Hooks Fondamentaux

**Créer `src/core/hooks/useLocalStorage.js` :**

```javascript
import { useState, useEffect, useCallback } from 'react';

/**
 * Hook pour persister des données dans localStorage
 * avec synchronisation entre onglets
 */
export const useLocalStorage = (key, initialValue) => {
  // Récupérer la valeur initiale
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Fonction de mise à jour qui persiste dans localStorage
  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
      
      // Dispatcher un événement pour synchroniser les onglets
      window.dispatchEvent(new StorageEvent('storage', { key, newValue: JSON.stringify(valueToStore) }));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  // Écouter les changements d'autres onglets
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === key && event.newValue) {
        try {
          setStoredValue(JSON.parse(event.newValue));
        } catch (error) {
          console.error(`Error parsing localStorage change for key "${key}":`, error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [storedValue, setValue];
};
```

**Créer `src/core/hooks/useProfile.js` :**

```javascript
import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { APP_CONFIG } from '../config/app.config';

const PROFILE_KEY = 'linktree_profile_v1';

export const useProfile = () => {
  const [profile, setProfile] = useLocalStorage(PROFILE_KEY, APP_CONFIG.defaultProfile);

  const updateProfile = useCallback((updates) => {
    setProfile(prev => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString()
    }));
  }, [setProfile]);

  const updateTheme = useCallback((themeConfig) => {
    setProfile(prev => ({
      ...prev,
      theme: { ...prev.theme, ...themeConfig }
    }));
  }, [setProfile]);

  const updateLayout = useCallback((layoutConfig) => {
    setProfile(prev => ({
      ...prev,
      layout: { ...prev.layout, ...layoutConfig }
    }));
  }, [setProfile]);

  const resetProfile = useCallback(() => {
    setProfile(APP_CONFIG.defaultProfile);
  }, [setProfile]);

  return {
    profile,
    updateProfile,
    updateTheme,
    updateLayout,
    resetProfile
  };
};
```

**Créer `src/core/hooks/useLinks.js` :**

```javascript
import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

const LINKS_KEY = 'linktree_links_v1';

// Données par défaut (migration depuis links.js actuel)
const defaultLinks = [
  {
    id: '1',
    title: 'Nous découvrir',
    url: 'https://wydapp.fr',
    type: 'website',
    icon: '✨',
    color: '#8A70FF',
    isPinned: true,
    isActive: true,
    order: 0,
    clicks: 0
  },
  {
    id: '2', 
    title: 'Discord',
    url: 'https://discord.gg/wydapp',
    type: 'social',
    icon: '💬',
    color: '#5865F2',
    isPinned: false,
    isActive: true,
    order: 1,
    clicks: 0
  },
  {
    id: '3',
    title: 'Instagram',
    url: 'https://www.instagram.com/wyd.app.io/',
    type: 'social',
    icon: '📸',
    color: '#E4405F',
    isPinned: false,
    isActive: true,
    order: 2,
    clicks: 0
  },
  {
    id: '4',
    title: 'TikTok',
    url: 'https://www.tiktok.com/@wydapp.io',
    type: 'social',
    icon: '🎵',
    color: '#000000',
    isPinned: false,
    isActive: true,
    order: 3,
    clicks: 0
  }
];

export const useLinks = () => {
  const [links, setLinks] = useLocalStorage(LINKS_KEY, defaultLinks);

  const addLink = useCallback((linkData) => {
    const newLink = {
      id: Date.now().toString(),
      ...linkData,
      clicks: 0,
      createdAt: new Date().toISOString()
    };
    
    setLinks(prev => [...prev, newLink]);
    return newLink.id;
  }, [setLinks]);

  const updateLink = useCallback((id, updates) => {
    setLinks(prev => prev.map(link => 
      link.id === id 
        ? { ...link, ...updates, updatedAt: new Date().toISOString() }
        : link
    ));
  }, [setLinks]);

  const deleteLink = useCallback((id) => {
    setLinks(prev => prev.filter(link => link.id !== id));
  }, [setLinks]);

  const reorderLinks = useCallback((newOrder) => {
    setLinks(newOrder);
  }, [setLinks]);

  const incrementClicks = useCallback((id) => {
    setLinks(prev => prev.map(link =>
      link.id === id
        ? { ...link, clicks: link.clicks + 1, lastClickedAt: new Date().toISOString() }
        : link
    ));
  }, [setLinks]);

  const togglePin = useCallback((id) => {
    setLinks(prev => prev.map(link =>
      link.id === id ? { ...link, isPinned: !link.isPinned } : link
    ));
  }, [setLinks]);

  const toggleActive = useCallback((id) => {
    setLinks(prev => prev.map(link =>
      link.id === id ? { ...link, isActive: !link.isActive } : link
    ));
  }, [setLinks]);

  // Trier les liens : épinglés d'abord, puis par ordre
  const sortedLinks = links.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return a.order - b.order;
  });

  return {
    links: sortedLinks,
    addLink,
    updateLink,
    deleteLink,
    reorderLinks,
    incrementClicks,
    togglePin,
    toggleActive
  };
};
```

---

### Étape 4 : Composants UI Partagés

**Créer `src/shared/ui/Button/Button.jsx` :**

```jsx
import { forwardRef } from 'react';
import { motion } from 'framer-motion';

const variants = {
  primary: 'bg-primary text-white hover:bg-primary/90',
  secondary: 'bg-secondary text-secondary-content hover:bg-secondary/90',
  ghost: 'bg-transparent hover:bg-white/10',
  outline: 'border-2 border-current bg-transparent'
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
  xl: 'px-8 py-4 text-xl'
};

export const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  isLoading = false,
  leftIcon,
  rightIcon,
  ...props
}, ref) => {
  return (
    <motion.button
      ref={ref}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-xl font-medium transition-colors
        focus:outline-none focus:ring-2 focus:ring-primary/50
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading && (
        <span className="animate-spin">
          ⏳
        </span>
      )}
      {!isLoading && leftIcon}
      {children}
      {!isLoading && rightIcon}
    </motion.button>
  );
});

Button.displayName = 'Button';
```

**Créer `src/shared/ui/Card/Card.jsx` :**

```jsx
import { forwardRef } from 'react';

export const Card = forwardRef(({
  children,
  className = '',
  glass = false,
  hover = false,
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      className={`
        rounded-2xl p-6
        ${glass ? 'glass-card' : 'bg-surface'}
        ${hover ? 'transition-transform hover:-translate-y-1 hover:shadow-xl' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
});

Card.displayName = 'Card';

Card.Header = function CardHeader({ children, className = '' }) {
  return <div className={`mb-4 ${className}`}>{children}</div>;
};

Card.Body = function CardBody({ children, className = '' }) {
  return <div className={className}>{children}</div>;
};
```

---

### Étape 5 : Routing

**Créer `src/routes/AppRoutes.jsx` :**

```jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PublicPage } from '../pages/PublicPage';
import { AdminPage } from '../pages/AdminPage';
import { EditorPage } from '../pages/EditorPage';
import { SettingsPage } from '../pages/SettingsPage';

export const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Page publique - vue visiteur */}
        <Route path="/:username?" element={<PublicPage />} />
        
        {/* Dashboard admin */}
        <Route path="/admin" element={<AdminPage />} />
        
        {/* Éditeur */}
        <Route path="/admin/edit" element={<EditorPage />} />
        <Route path="/admin/edit/:section" element={<EditorPage />} />
        
        {/* Paramètres */}
        <Route path="/admin/settings" element={<SettingsPage />} />
        
        {/* Redirection par défaut */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
```

---

### Étape 6 : Pages Principales

**Créer `src/pages/PublicPage.jsx` :**

```jsx
import { useParams } from 'react-router-dom';
import { AnimatedBackground } from '../features/appearance/components/AnimatedBackground';
import { ProfileHeader } from '../features/profile/components/ProfileHeader';
import { LinksList } from '../features/links/components/LinksList';
import { useProfile } from '../core/hooks/useProfile';
import { useLinks } from '../core/hooks/useLinks';

/**
 * Page publique - Vue du visiteur
 * Affiche le profil et les liens
 */
export const PublicPage = () => {
  const { username } = useParams();
  const { profile } = useProfile();
  const { links, incrementClicks } = useLinks();
  
  // Filtrer uniquement les liens actifs
  const activeLinks = links.filter(link => link.isActive);

  const handleLinkClick = (link) => {
    incrementClicks(link.id);
    window.open(link.url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen" style={{ background: profile.theme?.background || '#111' }}>
      <AnimatedBackground 
        type={profile.theme?.backgroundType || 'particles'}
        theme={profile.theme}
      />
      
      <div className="content-container min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          <ProfileHeader profile={profile} />
          
          <LinksList 
            links={activeLinks}
            layout={profile.layout?.type || 'list'}
            onLinkClick={handleLinkClick}
          />
          
          <footer className="text-center mt-12">
            <p className="text-gray-500 text-sm">
              Fait avec ❤️ via Linktree
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
};
```

**Créer `src/pages/AdminPage.jsx` :**

```jsx
import { useNavigate } from 'react-router-dom';
import { Card } from '../shared/ui/Card/Card';
import { Button } from '../shared/ui/Button/Button';
import { useProfile } from '../core/hooks/useProfile';
import { useLinks } from '../core/hooks/useLinks';

export const AdminPage = () => {
  const navigate = useNavigate();
  const { profile } = useProfile();
  const { links } = useLinks();

  const totalClicks = links.reduce((sum, link) => sum + link.clicks, 0);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-400">Gérez votre page de liens</p>
        </header>

        {/* Stats rapides */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card glass>
            <div className="text-3xl font-bold">{links.length}</div>
            <div className="text-gray-400">Liens actifs</div>
          </Card>
          <Card glass>
            <div className="text-3xl font-bold">{totalClicks}</div>
            <div className="text-gray-400">Clicks totaux</div>
          </Card>
          <Card glass>
            <div className="text-3xl font-bold">{profile.views || 0}</div>
            <div className="text-gray-400">Vues du profil</div>
          </Card>
        </div>

        {/* Actions rapides */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card glass hover className="cursor-pointer" onClick={() => navigate('/admin/edit')}>
            <h3 className="text-xl font-semibold mb-2">📝 Éditer le profil</h3>
            <p className="text-gray-400">Modifiez votre bio, photo et apparence</p>
          </Card>
          
          <Card glass hover className="cursor-pointer" onClick={() => navigate('/admin/edit/links')}>
            <h3 className="text-xl font-semibold mb-2">🔗 Gérer les liens</h3>
            <p className="text-gray-400">Ajoutez, modifiez ou réorganisez vos liens</p>
          </Card>
          
          <Card glass hover className="cursor-pointer" onClick={() => navigate('/admin/settings')}>
            <h3 className="text-xl font-semibold mb-2">⚙️ Paramètres</h3>
            <p className="text-gray-400">Configuration avancée et export</p>
          </Card>
          
          <Card glass hover className="cursor-pointer" onClick={() => window.open('/', '_blank')}>
            <h3 className="text-xl font-semibold mb-2">👁️ Voir ma page</h3>
            <p className="text-gray-400">Aperçu public de votre page</p>
          </Card>
        </div>
      </div>
    </div>
  );
};
```

---

### Étape 7 : Composants de Features

**Créer `src/features/profile/components/ProfileHeader.jsx` :**

```jsx
import { motion } from 'framer-motion';

export const ProfileHeader = ({ profile }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center mb-8"
    >
      {/* Avatar */}
      <div className="mb-4">
        {profile.avatar ? (
          <img 
            src={profile.avatar} 
            alt={profile.displayName}
            className="w-24 h-24 rounded-full mx-auto object-cover border-4 border-white/20"
          />
        ) : (
          <div className="w-24 h-24 rounded-full mx-auto bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-3xl">
            {profile.displayName?.[0]?.toUpperCase() || '?'}
          </div>
        )}
      </div>
      
      {/* Nom */}
      <h1 className="text-2xl font-bold mb-2">{profile.displayName}</h1>
      
      {/* @username */}
      <p className="text-gray-400 mb-4">@{profile.username}</p>
      
      {/* Bio */}
      {profile.bio && (
        <p className="text-gray-300 max-w-md mx-auto">{profile.bio}</p>
      )}
    </motion.div>
  );
};
```

**Créer `src/features/links/components/LinksList.jsx` :**

```jsx
import { motion } from 'framer-motion';
import { LinkCard } from './LinkCard';

export const LinksList = ({ links, layout = 'list', onLinkClick }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const gridLayouts = {
    list: 'space-y-4',
    grid: 'grid grid-cols-2 gap-4',
    minimal: 'space-y-2',
    cards: 'grid grid-cols-1 md:grid-cols-2 gap-4'
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={gridLayouts[layout] || gridLayouts.list}
    >
      {links.map((link) => (
        <motion.div key={link.id} variants={itemVariants}>
          <LinkCard 
            link={link} 
            layout={layout}
            onClick={() => onLinkClick?.(link)}
          />
        </motion.div>
      ))}
    </motion.div>
  );
};
```

**Créer `src/features/links/components/LinkCard.jsx` :**

```jsx
import { motion } from 'framer-motion';

export const LinkCard = ({ link, layout, onClick }) => {
  const isMinimal = layout === 'minimal';
  const isCard = layout === 'cards';

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={`
        w-full text-left transition-all
        ${isMinimal 
          ? 'py-3 border-b border-white/10 hover:border-white/30' 
          : isCard
            ? 'p-6 glass-card rounded-2xl hover:shadow-xl'
            : 'h-16 px-6 rounded-2xl flex items-center gap-4'
        }
      `}
      style={!isMinimal && !isCard ? {
        background: link.color || 'rgba(255,255,255,0.05)',
        border: '2px solid rgba(255,255,255,0.1)'
      } : {}}
    >
      {/* Icône */}
      <span className="text-2xl">{link.icon}</span>
      
      {/* Titre */}
      <span className={`font-medium ${isMinimal ? 'text-lg' : 'text-white'}`}>
        {link.title}
      </span>
      
      {/* Badge épinglé */}
      {link.isPinned && (
        <span className="ml-auto text-xs bg-white/20 px-2 py-1 rounded-full">
          📌
        </span>
      )}
    </motion.button>
  );
};
```

---

### Étape 8 : Mise à Jour de App.jsx

**Modifier `src/App.jsx` :**

```jsx
import { AppRoutes } from './routes/AppRoutes';

function App() {
  return <AppRoutes />;
}

export default App;
```

---

## ✅ Checklist de Migration

### Phase 1 : Fondations
- [ ] Installer les dépendances
- [ ] Créer la nouvelle structure de dossiers
- [ ] Créer le fichier de configuration
- [ ] Créer les hooks useLocalStorage, useProfile, useLinks
- [ ] Créer les composants UI de base (Button, Card)

### Phase 2 : Routing & Pages
- [ ] Configurer React Router
- [ ] Créer les pages (PublicPage, AdminPage, EditorPage)
- [ ] Mettre à jour App.jsx

### Phase 3 : Composants Features
- [ ] Migrer AnimatedBackground vers features/appearance
- [ ] Créer ProfileHeader
- [ ] Créer LinksList avec animations
- [ ] Créer LinkCard

### Phase 4 : Éditeur
- [ ] Créer le formulaire d'édition de profil
- [ ] Créer le gestionnaire de liens (CRUD + drag-drop)
- [ ] Créer le sélecteur de thème

### Phase 5 : Analytics
- [ ] Système de tracking des clics
- [ ] Dashboard de statistiques
- [ ] Graphiques

### Phase 6 : Polish
- [ ] Tests d'accessibilité
- [ ] Optimisations performances
- [ ] Mode PWA

---

## 🚀 Prochaines Étapes

Une fois cette migration terminée, vous pourrez ajouter :

1. **Widgets** : Spotify, YouTube, Calendrier
2. **Partage** : QR Code, export image
3. **SEO** : Meta tags dynamiques
4. **Backend** : Sauvegarde cloud (si besoin)
5. **Auth** : Multi-utilisateur (si besoin)

---

*Ce document est un guide vivant - à adapter selon vos besoins spécifiques !*
