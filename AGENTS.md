# Guide pour Agents - Linktree Clone

Ce document contient des informations essentielles pour les agents de développement travaillant sur ce projet.

## 🏗️ Architecture Critique

### Système de Thèmes (Dual Mode)

**IMPORTANT** : L'application utilise un système de thèmes en "dual mode" :

1. **Admin Theme** (fixe) : Le dashboard admin utilise TOUJOURS le thème `midnight`
   - Ne jamais appliquer le thème personnalisé sur les pages admin
   - Défini dans `ThemeContext.jsx` via `ADMIN_THEME`

2. **Public Theme** (personnalisable) : La page publique (`/:linkSlug`) utilise le thème de l'utilisateur
   - Stocké dans `profile.theme`
   - Appliqué via `applyPublicTheme()`

3. **Preview Mode** : L'aperçu live utilise une iframe (`/linkSlug`) qui charge indépendamment
   - Ne change PAS le thème de la page admin parente
   - Toggle juste la visibilité de l'iframe

```javascript
// ✅ CORRECT
if (isAdminPath()) {
  applyAdminTheme(); // Toujours midnight
} else {
  applyPublicTheme(); // Thème utilisateur
}

// ❌ INCORRECT - Ne jamais faire ça
applyPublicTheme(); // Sur une page admin
```

### Système de Gamification

**Règles importantes** :

1. **XP ONE_TIME** : N'attribuer qu'une seule fois via `awardXPOnce()`
   - Vérifie automatiquement si déjà attribué
   - Ex: `FIRST_LINK`, `COMPLETE_PROFILE`

2. **XP RECURRING** : Peut être attribué plusieurs fois via `awardXP()`
   - Ex: `ADD_LINK`, `CHANGE_THEME`, `ADD_WIDGET`

3. **Anti-boucle** : Toujours utiliser `useRef` pour les vérifications uniques

```javascript
const hasChecked = useRef(false);

useEffect(() => {
  if (hasChecked.current) return;
  hasChecked.current = true;
  
  // Logique de vérification...
}, []);
```

### localStorage & Synchronisation

**useLocalStorage hook** :
- Gère la synchronisation entre onglets via l'événement `storage`
- Possède un mécanisme anti-boucle (`isUpdating` ref)
- Compare les valeurs avec `JSON.stringify` avant mise à jour

**Clés de stockage** (définies dans `STORAGE_KEYS`) :
- `linktree_profile` : Profil utilisateur
- `linktree_links` : Liens
- `linktree_users_data` : Données multi-utilisateurs
- `linktree_gamification` : XP, niveaux, badges
- `linktree_css_custom` : CSS personnalisé
- `analytics_heatmap_clicks` : Données heatmap

## ⚠️ Pièges Courants

### 1. Boucles infinies avec useLocalStorage

**Problème** : Mettre à jour le localStorage depuis un useEffect qui dépend de cette valeur.

**Solution** :
```javascript
// ✅ Utiliser useRef pour limiter à une exécution
const executed = useRef(false);

useEffect(() => {
  if (executed.current) return;
  executed.current = true;
  
  incrementViews();
}, []); // Dépendances minimales
```

### 2. Fonctions dans les dépendances de useEffect

**Problème** : Les fonctions retournées par les hooks changent à chaque rendu.

**Solution** :
```javascript
// ✅ WRAPPER dans useCallback
const myFunction = useCallback(() => {
  // ...
}, [dep1, dep2]);

useEffect(() => {
  myFunction();
}, [myFunction]); // Stable
```

### 3. setProfile retourne undefined

**Problème** : `setProfile` (de useLocalStorage) ne retourne pas la nouvelle valeur.

**Solution** :
```javascript
// ❌ INCORRECT
const result = setProfile(prev => {
  // modifications
  return { ...prev, modified: true };
});
// result === undefined

// ✅ CORRECT
const calculatedResult = { xpGained: 10 }; // Calculer avant

setProfile(prev => ({
  ...prev,
  // modifications
}));

return calculatedResult;
```

### 4. Imports de sous-dossiers

**Problème** : Vite peut avoir des problèmes avec les imports profonds.

**Solution** : Toujours exporter via les fichiers `index.js` :
```javascript
// ❌ Éviter
import { X } from '../features/a/b/c/D';

// ✅ Préférer
import { X } from '../features/a';
// Et exporter dans features/a/index.js
```

## 🔧 Patterns à Suivre

### Créer un nouveau composant de widget

```jsx
// src/features/widgets/components/MyWidget.jsx
import { useState } from 'react';
import { Card } from '../../../shared/ui/Card/Card';

export const MyWidget = ({ isPreview = false }) => {
  const [config, setConfig] = useState({});

  if (isPreview) {
    return (
      <Card glass>
        {/* Interface de configuration */}
      </Card>
    );
  }

  // Mode public
  return (
    <div>
      {/* Affichage public */}
    </div>
  );
};
```

### Créer un nouveau hook

```javascript
// src/core/hooks/useMyHook.js
import { useState, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

export const useMyHook = () => {
  const [data, setData] = useLocalStorage('key', defaultValue);

  const updateData = useCallback((updates) => {
    setData(prev => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString()
    }));
  }, [setData]);

  return { data, updateData };
};
```

### Gérer les notifications XP

```javascript
const [xpNotification, setXpNotification] = useState(null);

// Dans un gestionnaire
const result = awardXP('ACTION_NAME', 'Description');
if (result.success) {
  setXpNotification({
    amount: result.amount,
    reason: result.reason
  });
}

// Rendu
<XpNotification
  show={!!xpNotification}
  amount={xpNotification?.amount}
  reason={xpNotification?.reason}
  onComplete={() => setXpNotification(null)}
/>
```

## 🧪 Tests Manuelles

Avant de committer, vérifier :

1. **Navigation** : Toutes les routes fonctionnent (`/`, `/admin`, `/admin/edit/*`, `/:linkSlug`)

2. **Authentification** : Login, register, logout fonctionnent

3. **Thèmes** :
   - Changer de thème sur la page apparence
   - Vérifier que le thème admin reste midnight
   - Vérifier que la preview montre le bon thème
   - Vérifier que la page publique montre le bon thème

4. **Widgets** :
   - Ajouter chaque type de widget
   - Vérifier qu'ils s'affichent sur la page publique
   - Vérifier qu'ils sont sauvegardés après refresh

5. **Gamification** :
   - Vérifier que l'XP s'accumule
   - Vérifier les notifications XP
   - Vérifier que les ONE_TIME ne se répètent pas

6. **PWA** :
   - Vérifier que le service worker s'enregistre
   - Vérifier que l'app fonctionne offline

## 📁 Fichiers Critiques

Ne jamais modifier sans comprendre :

- `src/core/context/ThemeContext.jsx` - Système de thèmes
- `src/core/hooks/useLocalStorage.js` - Persistance
- `src/core/hooks/useGamification.js` - Gamification
- `src/core/hooks/useProfile.js` - Profil utilisateur
- `public/sw.js` - Service Worker

## 🐛 Debug

### Activer les logs détaillés

```javascript
// Dans la console du navigateur
localStorage.setItem('debug', 'true');
```

### Vérifier le state

```javascript
// Dans la console
JSON.parse(localStorage.getItem('linktree_profile'));
JSON.parse(localStorage.getItem('linktree_gamification'));
```

### Reset complet

```javascript
// Supprimer toutes les données
Object.keys(localStorage)
  .filter(k => k.startsWith('linktree') || k.startsWith('analytics'))
  .forEach(k => localStorage.removeItem(k));
```

## 📚 Documentation Externe

- [React 19](https://react.dev)
- [React Router 7](https://reactrouter.com)
- [Tailwind CSS 4](https://tailwindcss.com/docs/v4-beta)
- [DaisyUI 5](https://v5.daisyui.com)
- [Framer Motion](https://www.framer.com/motion/)

---

Dernière mise à jour : 2024-02-01
