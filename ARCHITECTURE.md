# 🏗️ Architecture du Projet

Ce document décrit l'architecture modulaire mise en place pour l'application Linktree.

---

## 📁 Structure des Dossiers

```
src/
├── core/                          # Fondations de l'application
│   ├── config/                    # Configuration globale
│   │   ├── app.config.js          # Configuration app (thèmes, liens, etc.)
│   │   └── index.js               # Exports
│   ├── context/                   # Contexts React
│   │   ├── ThemeContext.jsx       # Gestion du thème global
│   │   └── index.js               # Exports
│   ├── hooks/                     # Hooks personnalisés fondamentaux
│   │   ├── useLocalStorage.js     # Persistance localStorage
│   │   ├── useProfile.js          # Gestion du profil
│   │   ├── useLinks.js            # Gestion des liens
│   │   ├── useAnalytics.js        # Tracking et stats
│   │   └── index.js               # Exports
│   └── utils/                     # Utilitaires
│       ├── constants.js           # Constantes globales
│       ├── helpers.js             # Fonctions utilitaires
│       └── index.js               # Exports
│
├── features/                      # Modules fonctionnels (Feature-Based)
│   ├── profile/                   # Feature: Profil utilisateur
│   │   ├── components/
│   │   │   ├── ProfileHeader.jsx  # En-tête de profil
│   │   │   └── index.js           # Exports
│   │   └── hooks/
│   │       └── useProfileForm.js  # Hook formulaire profil
│   │
│   ├── links/                     # Feature: Gestion des liens
│   │   ├── components/
│   │   │   ├── LinkCard.jsx       # Carte de lien
│   │   │   ├── LinksList.jsx      # Liste des liens
│   │   │   └── index.js           # Exports
│   │   └── hooks/
│   │       └── useLinkForm.js     # Hook formulaire lien
│   │
│   ├── appearance/                # Feature: Apparence & thèmes
│   │   ├── components/
│   │   │   ├── AnimatedBackground.jsx  # Fond animé
│   │   │   └── index.js           # Exports
│   │   └── hooks/
│   │       └── useAppearance.js   # (à venir)
│   │
│   ├── widgets/                   # Feature: Widgets (à venir)
│   │   └── components/
│   │
│   └── analytics/                 # Feature: Analytics (à venir)
│       └── components/
│
├── shared/                        # Composants partagés (Design System)
│   ├── ui/                        # Composants UI de base
│   │   ├── Button/
│   │   │   └── Button.jsx
│   │   ├── Card/
│   │   │   └── Card.jsx
│   │   ├── Input/
│   │   │   └── Input.jsx
│   │   ├── Modal/
│   │   │   └── Modal.jsx
│   │   ├── Loading/
│   │   │   └── Loading.jsx
│   │   └── index.js               # Exports
│   │
│   ├── layout/                    # Layouts réutilisables
│   │   ├── MainLayout.jsx
│   │   └── index.js
│   │
│   └── icons/                     # Icônes (à venir)
│
├── pages/                         # Pages de l'application
│   ├── PublicPage.jsx             # Page publique (visiteur)
│   ├── AdminPage.jsx              # Dashboard admin
│   ├── EditorPage.jsx             # Éditeur (profil, liens, etc.)
│   ├── SettingsPage.jsx           # Paramètres
│   └── index.js                   # Exports
│
├── routes/                        # Configuration routing
│   └── AppRoutes.jsx              # Routes principales
│
├── hooks/                         # Hooks legacy (migration en cours)
│   └── useParticles.js
│
├── components/                    # Composants legacy (migration en cours)
│   ├── AnimatedBackground.jsx
│   ├── DescriptionCard.jsx
│   ├── Footer.jsx
│   ├── LinkButton.jsx
│   ├── LinksList.jsx
│   ├── Logo.jsx
│   └── Particle.jsx
│
├── data/                          # Données legacy
│   └── links.js
│
├── styles/                        # Styles globaux
│   ├── animations.css             # Animations CSS
│   └── index.css                  # Styles principaux
│
├── App.jsx                        # Composant principal
└── main.jsx                       # Point d'entrée
```

---

## 🎯 Principes Architecturaux

### 1. Feature-Based Organization
Les fonctionnalités sont regroupées par domaine métier dans `src/features/`. Chaque feature contient :
- Ses propres composants
- Ses propres hooks
- Ses propres services (API) si nécessaire

### 2. Core Layer
Le dossier `core/` contient les éléments fondamentaux utilisés par toute l'application :
- Configuration globale
- Contexts React
- Hooks réutilisables
- Utilitaires purs

### 3. Shared Layer
Le dossier `shared/` contient le Design System :
- Composants UI génériques (Button, Card, Input...)
- Layouts réutilisables
- Icônes et assets communs

### 4. Separation of Concerns
- **Pages** : Composants de haut niveau, gèrent le routing
- **Features** : Logique métier spécifique
- **Shared** : Composants génériques réutilisables
- **Core** : Infrastructure et utilitaires

---

## 🔄 Flux de Données

```
┌─────────────────────────────────────────────────────────────┐
│                        UI Layer                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Pages   │  │ Features │  │  Shared  │  │  Router  │   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘   │
└───────┼─────────────┼─────────────┼─────────────┼───────────┘
        │             │             │             │
        └─────────────┴─────────────┴─────────────┘
                          │
                    ┌─────┴─────┐
                    │   Hooks   │
                    │  (Core)   │
                    └─────┬─────┘
                          │
                    ┌─────┴─────┐
                    │ localStorage
                    │ (Persistence)
                    └───────────┘
```

---

## 📦 Dépendances Principales

### Routing
- `react-router-dom` - Navigation entre pages

### State Management
- React Context API - État global léger
- `useLocalStorage` hook - Persistance des données

### Formulaires
- `react-hook-form` - Gestion des formulaires
- `zod` + `@hookform/resolvers` - Validation

### Animations
- `framer-motion` - Animations React

### Drag & Drop
- `@dnd-kit/core` - Système de drag & drop
- `@dnd-kit/sortable` - Tri par glisser-déposer

### Graphiques
- `recharts` - Graphiques et visualisations

### Utilitaires
- `date-fns` - Manipulation des dates
- `qrcode.react` - Génération de QR codes
- `html-to-image` - Export d'images

---

## 🎨 Système de Thèmes

Les thèmes sont définis dans `src/core/config/app.config.js` :

```javascript
themes: {
  midnight: { /* Thème sombre par défaut */ },
  dawn:     { /* Dégradés pastel */ },
  forest:   { /* Tons verts */ },
  ocean:    { /* Tons bleus */ },
  minimal:  { /* Noir et blanc */ },
  cyberpunk: { /* Néon futuriste */ }
}
```

Les variables CSS sont appliquées dynamiquement via `ThemeContext`.

---

## 📝 Hooks Principaux

### useLocalStorage(key, initialValue)
Persistance des données dans le localStorage avec synchronisation entre onglets.

```javascript
const [value, setValue, removeValue] = useLocalStorage('maCle', defaultValue);
```

### useProfile()
Gestion complète du profil utilisateur.

```javascript
const { 
  profile, 
  updateProfile, 
  updateTheme, 
  updateLayout,
  incrementViews,
  resetProfile 
} = useProfile();
```

### useLinks()
Gestion CRUD des liens avec statistiques.

```javascript
const { 
  links, 
  sortedLinks, 
  stats,
  addLink, 
  updateLink, 
  deleteLink,
  reorderLinks,
  incrementClicks,
  togglePin,
  toggleActive 
} = useLinks();
```

### useAnalytics()
Tracking des vues et clics.

```javascript
const { 
  stats,
  trackView, 
  trackClick,
  getGlobalStats,
  exportAnalytics 
} = useAnalytics();
```

---

## 🧩 Composants UI (Design System)

### Button
```jsx
<Button variant="primary" size="lg" isLoading={false}>
  Cliquez-moi
</Button>
```

### Card
```jsx
<Card glass hover>
  <Card.Header>Titre</Card.Header>
  <Card.Body>Contenu</Card.Body>
  <Card.Footer>Actions</Card.Footer>
</Card>
```

### Input / Textarea / Select
```jsx
<Input 
  label="Nom" 
  error={errors.name}
  helper="Votre nom complet"
  {...register('name')}
/>
```

### Modal
```jsx
<Modal isOpen={isOpen} onClose={close} size="md">
  <Modal.Header onClose={close}>Titre</Modal.Header>
  <Modal.Body>Contenu</Modal.Body>
  <Modal.Footer>Actions</Modal.Footer>
</Modal>
```

---

## 🗺️ Routes

| Route | Description |
|-------|-------------|
| `/` | Page publique (visiteur) |
| `/admin` | Dashboard administrateur |
| `/admin/edit/:section` | Éditeur (profile, links, appearance...) |
| `/admin/settings` | Paramètres et export/import |

---

## ♿ Accessibilité

- Navigation au clavier complète
- Attributs ARIA sur les composants interactifs
- Support `prefers-reduced-motion`
- Focus visible sur tous les éléments interactifs
- Labels associés aux champs de formulaire

---

## 🚀 Prochaines Étapes

### Phase 2 : Profil & Éditeur
- [ ] Formulaire d'édition de profil complet
- [ ] Upload d'avatar et bannière
- [ ] Sélecteur de thème interactif

### Phase 3 : Gestion des Liens
- [ ] CRUD complet avec drag-and-drop
- [ ] Détection automatique des icônes
- [ ] Planification des liens

### Phase 4 : Widgets
- [ ] Widget Spotify
- [ ] Widget YouTube
- [ ] Widget Calendrier

### Phase 5 : Analytics
- [ ] Tableau de bord des statistiques
- [ ] Graphiques avec Recharts
- [ ] Export des données

---

## 📚 Documentation Complémentaire

- `PRD_AMELIORATIONS.md` - Cahier des charges complet
- `ROADMAP_MIGRATION.md` - Guide de migration détaillé

---

**Version** : 1.0  
**Date** : 2026-02-01
