# 🗺️ Roadmap - Linktree Clone

Ce document liste les améliorations identifiées pour le projet, classées par priorité et catégorie.

## 🔴 Critique (À faire immédiatement)

### Sécurité
- [ ] **Hasher les mots de passe** - Ne jamais stocker en clair dans localStorage
- [ ] **Supprimer dangerouslySetInnerHTML** dans LinkButton.jsx (XSS)
- [ ] **Sanitizer le CSS custom** avant injection
- [ ] **Valider les URLs SEO** avant affichage
- [ ] **Ajouter une CSP** (Content Security Policy) dans index.html
- [ ] **Remplacer Math.random()** par crypto.getRandomValues() pour les liens

### Performance
- [ ] **Remplacer findLast()** par une polyfill compatible (ES2023 non supporté partout)
- [ ] **Debouncer le CSSEditor** - Ne pas injecter à chaque frappe
- [ ] **LazyMotion pour Framer Motion** - Réduire le bundle de 40KB
- [ ] **Dynamic imports** pour recharts et qrcode.react
- [ ] **Compression d'image asynchrone** - Ne pas bloquer le thread principal

### Accessibilité
- [ ] **Focus trap dans Modal.jsx** - Tab ne doit pas sortir de la modale
- [ ] **aria-modal et role="dialog"** sur les modales
- [ ] **aria-pressed** sur les boutons de thème
- [ ] **Skip-to-content link** dans PublicPage
- [ ] **Keyboard shortcuts** pour le drag & drop

## 🟡 Haute Priorité

### Tests
- [ ] **Setup Vitest** + React Testing Library
- [ ] **Tests des hooks critiques** : useLocalStorage, useAuth, useProfile
- [ ] **Tests des composants UI** : Button, Input, Modal
- [ ] **Tests e2e** : Parcours login → création lien → preview

### TypeScript
- [ ] **Migrer en TypeScript** (tsconfig.json + renommer fichiers)
- [ ] **Typer tous les hooks** : useProfile, useLinks, useAuth
- [ ] **Typer APP_CONFIG** avec interfaces strictes
- [ ] **Typer les composants** : Props avec interfaces

### Error Handling
- [ ] **Try/catch sur toutes les lectures localStorage** (quota exceeded)
- [ ] **Validation email** dans AuthContext
- [ ] **Gestion erreurs FileReader** dans AvatarUploader
- [ ] **Toast/Notification system** global (remplacer les alert())

### UX
- [ ] **Auto-save** des formulaires (localStorage temporaire)
- [ ] **Undo/Redo** pour la suppression de liens
- [ ] **Loading states** cohérents (skeletons)
- [ ] **Indicateur offline** visible

## 🟢 Moyenne Priorité

### Features Manquantes
- [ ] **Link Scheduling** - Programmer l'activation/désactivation
- [ ] **Link Categories** - Grouper les liens par section
- [ ] **Password Protection** - Protéger la page par mot de passe
- [ ] **Analytics par lien** - Clicks individuels
- [ ] **i18n** - Support multi-langue (i18next)
- [ ] **Bulk Actions** - Sélectionner/supprimer plusieurs liens
- [ ] **Search/Filter** - Rechercher dans ses liens

### Performance Avancée
- [ ] **Virtual scrolling** pour les longues listes de liens
- [ ] **Image lazy loading** pour avatars
- [ ] **Code splitting par route** avec React.lazy()
- [ ] **Optimiser useLocalStorage** - Éviter JSON.stringify sur gros objets
- [ ] **Memoization** améliorée dans StatsDashboard

### Accessibilité Avancée
- [ ] ** prefers-reduced-motion** - Respecter pour toutes les animations
- [ ] **Contraste WCAG AA** - Vérifier tous les thèmes
- [ ] **Screen reader announcements** - aria-live pour les mises à jour
- [ ] **Focus visible** cohérent sur tous les éléments interactifs

## 🔵 Basse Priorité (Nice to Have)

### Features Additionnelles
- [ ] **Link Thumbnails** - Preview images pour chaque lien
- [ ] **QR Code customization** - Couleurs, logo
- [ ] **Guestbook widget** - Commentaires visiteurs
- [ ] **Custom Domain** - Support domaine personnalisé
- [ ] **API Access** - Pour intégrations externes
- [ ] **Team/Collaboration** - Multi-utilisateurs
- [ ] **Link Expiration** - Date de désactivation auto

### Developer Experience
- [ ] **Storybook** - Documentation composants
- [ ] **ESLint stricter** - Règles a11y et hooks
- [ ] **Prettier** - Formatage automatique
- [ ] **Husky + lint-staged** - Pre-commit hooks
- [ ] **GitHub Actions** - CI/CD pipeline

### Mobile
- [ ] **Bottom sheets** - Remplacer modales sur mobile
- [ ] **Touch targets** - Augmenter taille (44px min)
- [ ] **Pull-to-refresh** - Sur la page admin
- [ ] **Native share** - API Web Share

## 📊 Métriques à Atteindre

### Performance (Lighthouse)
- Performance : > 90
- Accessibilité : > 95
- Best Practices : > 95
- SEO : > 95

### Bundle Size
- Main bundle : < 500KB (actuellement ~1.1MB)
- First Load JS : < 200KB
- Time to Interactive : < 3s

### Couverture de Tests
- Unit tests : > 70%
- Integration tests : > 50%
- E2E tests : Parcours critiques

## 🎯 Sprints Proposés

### Sprint 1 : Sécurité & Stabilité (1 semaine)
1. Hasher les mots de passe
2. Supprimer dangerouslySetInnerHTML
3. Setup tests basiques
4. Error handling critique

### Sprint 2 : TypeScript Migration (1 semaine)
1. Setup TypeScript
2. Typer les hooks
3. Typer les contexts
4. Typer les composants UI

### Sprint 3 : Performance (1 semaine)
1. Dynamic imports
2. LazyMotion
3. Debouncing CSSEditor
4. Code splitting

### Sprint 4 : Accessibilité (1 semaine)
1. Focus traps
2. ARIA attributes
3. Keyboard navigation
4. prefers-reduced-motion

### Sprint 5 : Features (2 semaines)
1. Link scheduling
2. Categories
3. Analytics par lien
4. Auto-save

## 📝 Notes Techniques

### Dépendances à Ajouter
```bash
# Tests
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom

# TypeScript
npm install -D typescript @types/node @types/react @types/react-dom

# Sécurité
npm install bcryptjs jsdompurify

# i18n
npm install react-i18next i18next

# Performance
npm install -D rollup-plugin-visualizer
```

### Dépendances à Retirer/Examiner
```bash
# Si on migre en TypeScript
npm uninstall @types/react @types/react-dom  # (à réinstaller en dev)

# Si on optimise Framer Motion
# Remplacer imports par LazyMotion
```

### Refactoring Prioritaires

#### 1. Créer un hook useNotification global
```javascript
// Remplacer tous les setXpNotification locaux
const { notify } = useNotification();
notify({ type: 'success', message: 'Sauvegardé !' });
```

#### 2. Créer un composant FormField réutilisable
```javascript
// Unifier tous les inputs avec validation, error, label
<FormField
  label="Titre"
  value={title}
  onChange={setTitle}
  validation={VALIDATION.title}
/>
```

#### 3. Standardiser les toasts
```javascript
// Remplacer tous les alert() et setXpNotification
const { success, error, info } = useToast();
success('Profil mis à jour');
error('Échec de la sauvegarde');
```

## 🐛 Bugs Connus à Corriger

1. **XP Level up infini** - Vérifier les dépendances de useEffect dans AdminPage
2. **Theme preview qui change admin** - Vérifier ThemeContext isolation
3. **HeatmapCollector 404** - Vérifier l'export dans index.js
4. **Widgets non persistés** - Vérifier defaultProfile.widgets

## 🚀 Prochaines Versions

### v1.1.0 - Sécurité & Tests
- Password hashing
- Test suite
- Error handling

### v1.2.0 - TypeScript
- Full TypeScript migration
- Strict mode enabled

### v1.3.0 - Performance
- Bundle optimization
- Lazy loading
- PWA amélioré

### v2.0.0 - Backend
- API REST
- Base de données
- Authentification JWT
- Cloud storage pour images

---

Dernière mise à jour : Février 2025
Prochaine revue : Après Sprint 1
