# 📋 PRD - Améliorations Linktree WYD

## 🎯 Vision Globale

Transformer l'application Linktree actuelle (statique et spécifique à WYD) en une **plateforme de bio-link personnalisable, modulaire et utile au quotidien**, utilisable par n'importe qui pour créer sa propre page de liens enrichie.

---

## 📊 Analyse de l'Architecture Actuelle

### ✅ Points Forts
- Architecture React fonctionnelle avec Vite
- Animations CSS fluides (glassmorphism, particules)
- Design responsive
- Thèmes DaisyUI préconfigurés
- Composants bien séparés

### ❌ Problèmes Identifiés

| Problème | Impact | Priorité |
|----------|--------|----------|
| Données en dur (links.js) | Non réutilisable | 🔴 Haute |
| Pas de persistance | Perte des préférences | 🔴 Haute |
| Composants trop spécifiques WYD | Non générique | 🟡 Moyenne |
| Pas de routage | Une seule page possible | 🟡 Moyenne |
| Pas de mode édition | Nécessite code pour modifier | 🔴 Haute |
| Pas de statistiques | Manque d'insights | 🟢 Basse |
| Accessibilité limitée | Exclusion d'usagers | 🟡 Moyenne |

---

## 🏗️ Architecture Cible (Modulaire)

```
src/
├── core/                       # Cœur de l'application
│   ├── config/                 # Configuration globale
│   │   ├── themes.config.js    # Configuration des thèmes
│   │   └── features.config.js  # Feature flags
│   ├── context/                # Contexts React
│   │   ├── ThemeContext.jsx    # Gestion du thème
│   │   ├── UserContext.jsx     # Profil utilisateur
│   │   └── AnalyticsContext.jsx # Statistiques
│   ├── hooks/                  # Hooks réutilisables
│   │   ├── useLocalStorage.js  # Persistance
│   │   ├── useTheme.js         # Gestion thème
│   │   ├── useAnalytics.js     # Tracking
│   │   └── useProfile.js       # Gestion profil
│   └── utils/                  # Utilitaires
│       ├── constants.js        # Constantes
│       └── helpers.js          # Fonctions helper
│
├── features/                   # Modules fonctionnels (Feature-Based)
│   ├── profile/                # Gestion du profil
│   │   ├── components/
│   │   │   ├── ProfileHeader.jsx
│   │   │   ├── ProfileEditor.jsx
│   │   │   └── AvatarUploader.jsx
│   │   ├── hooks/useProfileForm.js
│   │   └── services/profileApi.js
│   │
│   ├── links/                  # Gestion des liens
│   │   ├── components/
│   │   │   ├── LinkCard.jsx
│   │   │   ├── LinkEditor.jsx
│   │   │   ├── LinkList.jsx
│   │   │   ├── LinkForm.jsx
│   │   │   └── LinkAnalytics.jsx
│   │   ├── hooks/useLinks.js
│   │   ├── hooks/useLinkStats.js
│   │   └── services/linksApi.js
│   │
│   ├── appearance/             # Personnalisation visuelle
│   │   ├── components/
│   │   │   ├── ThemeSelector.jsx
│   │   │   ├── BackgroundPicker.jsx
│   │   │   ├── LayoutSelector.jsx
│   │   │   └── StyleCustomizer.jsx
│   │   └── hooks/useAppearance.js
│   │
│   ├── widgets/                # Widgets additionnels
│   │   ├── components/
│   │   │   ├── SpotifyWidget.jsx
│   │   │   ├── YouTubeWidget.jsx
│   │   │   ├── CalendarWidget.jsx
│   │   │   ├── CountdownWidget.jsx
│   │   │   └── ContactForm.jsx
│   │   └── hooks/useWidgets.js
│   │
│   └── analytics/              # Statistiques
│       ├── components/
│       │   ├── StatsDashboard.jsx
│       │   ├── ClickChart.jsx
│       │   └── VisitorMap.jsx
│       └── hooks/useAnalytics.js
│
├── shared/                     # Composants partagés
│   ├── ui/                     # Design System
│   │   ├── Button/
│   │   ├── Card/
│   │   ├── Input/
│   │   ├── Modal/
│   │   ├── Tooltip/
│   │   └── Skeleton/
│   ├── layout/
│   │   ├── MainLayout.jsx
│   │   ├── Header.jsx
│   │   └── Sidebar.jsx
│   └── icons/
│       └── index.js
│
├── pages/                      # Pages de l'application
│   ├── PublicPage.jsx          # Page publique (vue visiteur)
│   ├── AdminPage.jsx           # Dashboard admin
│   ├── EditorPage.jsx          # Éditeur de profil
│   └── SettingsPage.jsx        # Paramètres
│
├── routes/                     # Configuration routing
│   └── AppRoutes.jsx
│
└── data/                       # Données (à remplacer par API)
    ├── defaultProfile.js
    └── sampleLinks.js
```

---

## 📱 Fonctionnalités Détaillées

### 1️⃣ Système de Profil (Feature: Profile)

#### Capacités
- **Création de profil** : Nom, bio, avatar, bannière
- **Thèmes multiples** : Dark, Light, Coffee, Acid + Création personnalisée
- **Layouts** : Classique, Grid, Minimal, Cartes
- **Animations** : Activer/désactiver, vitesse personnalisable

#### Interface Éditeur
```
┌─────────────────────────────────────────────────────────────┐
│  📝 Éditeur de Profil              [👁️ Aperçu] [💾 Save]    │
├──────────────┬──────────────────────────────────────────────┤
│              │                                               │
│  📊 Général  │   ┌─────────────────────────────────────┐    │
│  🔗 Liens    │   │        [Zone de bannière]           │    │
│  🎨 Apparence│   │                                     │    │
│  🧩 Widgets  │   │        [📷 Avatar]                  │    │
│  📈 Stats    │   │        Nom du Profil                │    │
│  ⚙️ Paramètres│   │        Bio courte...                │    │
│              │   └─────────────────────────────────────┘    │
│              │                                               │
│              │   [🔗 Lien 1]                                 │
│              │   [🔗 Lien 2]                                 │
│              │   [🔗 Lien 3]                                 │
│              │                                               │
└──────────────┴───────────────────────────────────────────────┘
```

#### Données du Profil (Schema)
```javascript
{
  id: string,
  username: string,           // @username
  displayName: string,
  bio: string,
  avatar: string,             // URL ou base64
  banner: string,             // URL ou base64
  
  // Configuration
  theme: {
    preset: 'dark' | 'light' | 'custom',
    customColors: {
      primary: string,
      secondary: string,
      background: string,
      text: string
    },
    backgroundType: 'gradient' | 'solid' | 'image' | 'particles',
    backgroundValue: string
  },
  
  layout: {
    type: 'list' | 'grid' | 'minimal' | 'cards',
    buttonStyle: 'rounded' | 'square' | 'pill',
    buttonSize: 'sm' | 'md' | 'lg',
    showStats: boolean,
    animations: boolean
  },
  
  // SEO
  seo: {
    title: string,
    description: string,
    image: string,
    favicon: string
  },
  
  // Métadonnées
  createdAt: Date,
  updatedAt: Date,
  viewCount: number,
  clickCount: number
}
```

---

### 2️⃣ Gestion des Liens (Feature: Links)

#### Types de Liens Supportés

| Type | Description | Icône Auto |
|------|-------------|------------|
| `social` | Réseaux sociaux (IG, Twitter, etc.) | ✅ |
| `website` | Site web personnel | ✅ |
| `email` | Adresse email (mailto) | ✅ |
| `phone` | Numéro de téléphone | ✅ |
| `music` | Spotify, Apple Music, SoundCloud | ✅ |
| `video` | YouTube, TikTok, Vimeo | ✅ |
| `shop` | Boutique en ligne | ✅ |
| `donation` | Ko-fi, PayPal, Buy Me a Coffee | ✅ |
| `custom` | Lien personnalisé | ✅ |

#### Fonctionnalités des Liens
- **Glisser-déposer** pour réordonner
- **Planification** : Date de début/fin de visibilité
- **Statistiques** : Clicks, sources, devices
- **Mise en avant** : Épingler en haut
- **Icônes automatiques** : Détection par URL
- **Aperçu** : Preview image (OpenGraph)

#### Données d'un Lien (Schema)
```javascript
{
  id: string,
  title: string,
  url: string,
  type: 'social' | 'website' | 'email' | 'phone' | 'music' | 'video' | 'shop' | 'donation' | 'custom',
  
  // Apparence
  icon: string,               // Emoji ou nom d'icône
  customIcon: string,         // URL uploadée
  color: string,              // Couleur du bouton
  style: 'default' | 'outline' | 'ghost',
  
  // Comportement
  isPinned: boolean,
  isActive: boolean,
  schedule: {
    startDate: Date | null,
    endDate: Date | null
  },
  password: string | null,    // Lien protégé
  
  // Analytics
  clicks: number,
  uniqueClicks: number,
  lastClickedAt: Date,
  
  // Métadonnées
  order: number,
  createdAt: Date,
  updatedAt: Date
}
```

---

### 3️⃣ Widgets Additionnels (Feature: Widgets)

Widgets interactifs à intégrer dans la page :

#### Widget Spotify
- Intégration "Now Playing" ou playlist favorite
- Mise à jour en temps réel (si OAuth)

#### Widget YouTube
- Dernière vidéo ou vidéo mise en avant
- Lecture inline

#### Widget Calendrier
- Intégration Calendly ou Google Calendar
- Prise de rendez-vous directe

#### Widget Compte à Rebours
- Événement à venir (lancement, live, etc.)
- Design personnalisable

#### Widget Newsletter
- Formulaire d'inscription email
- Connexion Mailchimp/Brevo

#### Widget Météo
- Affichage météo local (géolocalisation)

#### Widget Crypto/NFT
- Affichage du solde wallet (si connecté)
- Prix des cryptos favorites

---

### 4️⃣ Analytics (Feature: Analytics)

#### Métriques Collectées

**Vue d'ensemble**
- Nombre de vues (total/unique/aujourd'hui)
- Nombre de clics (total/unique)
- Taux de conversion (clics/vues)
- Temps moyen sur la page

**Répartition**
- Par lien (quels liens sont les plus cliqués)
- Par source (d'où viennent les visiteurs)
- Par device (mobile/desktop/tablet)
- Par pays/ville
- Par navigateur

**Graphiques**
- Courbe des vues sur 7/30/90 jours
- Heatmap des clics
- Camembert des devices/sources

#### Stockage
- LocalStorage pour mode offline
- Export CSV/JSON
- Option synchronisation cloud (Firestore)

---

### 5️⃣ Personnalisation Avancée (Feature: Appearance)

#### Thèmes Prédéfinis
1. **Midnight** (actuel) - Fond noir, accents néon
2. **Dawn** - Dégradés pastel
3. **Forest** - Thème nature/vert
4. **Ocean** - Thème bleu/océan
5. **Cyberpunk** - Néon, effets glitch
6. **Minimal** - Blanc/noir épuré
7. **Custom** - Création complète

#### Options de Personnalisation
```javascript
{
  // Couleurs
  colors: {
    primary: '#8A70FF',
    secondary: '#FF8DC6',
    background: '#111111',
    surface: 'rgba(255,255,255,0.05)',
    text: '#FFFFFF',
    textMuted: '#9CA3AF'
  },
  
  // Typographie
  font: {
    heading: 'Inter',
    body: 'Inter',
    size: 'normal' | 'large'
  },
  
  // Fond
  background: {
    type: 'gradient' | 'solid' | 'image' | 'video' | 'particles',
    value: string,
    overlay: {
      enabled: boolean,
      opacity: number,
      color: string
    }
  },
  
  // Boutons
  buttons: {
    style: 'fill' | 'outline' | 'ghost',
    radius: 'none' | 'sm' | 'md' | 'lg' | 'full',
    shadow: boolean,
    animation: 'none' | 'pulse' | 'glow' | 'slide'
  },
  
  // Layout
  layout: {
    maxWidth: 'sm' | 'md' | 'lg' | 'full',
    spacing: 'compact' | 'normal' | 'relaxed',
    alignment: 'left' | 'center' | 'right'
  }
}
```

---

## 🛠️ Plan d'Implémentation

### Phase 1 : Fondations (Semaine 1-2)

#### Tâches
- [ ] Refactor architecture en Feature-Based
- [ ] Créer le système de Context (Theme, User)
- [ ] Implémenter `useLocalStorage` pour persistance
- [ ] Créer les composants UI de base (Button, Input, Modal)
- [ ] Mettre en place le routing (React Router)

#### Livrables
```
src/
├── core/
│   ├── context/ThemeContext.jsx
│   ├── context/UserContext.jsx
│   ├── hooks/useLocalStorage.js
│   └── utils/constants.js
├── shared/ui/
│   ├── Button/
│   ├── Input/
│   └── Modal/
└── routes/AppRoutes.jsx
```

---

### Phase 2 : Profil & Éditeur (Semaine 3-4)

#### Tâches
- [ ] Créer le schéma de données Profile
- [ ] Développer ProfileEditor avec formulaires
- [ ] Implémenter l'upload d'avatar/bannière (base64)
- [ ] Créer le sélecteur de thème
- [ ] Développer la page publique (PublicPage)

#### Livrables
```
src/features/profile/
├── components/ProfileEditor.jsx
├── components/AvatarUploader.jsx
└── hooks/useProfile.js

src/features/appearance/
├── components/ThemeSelector.jsx
└── hooks/useAppearance.js

src/pages/PublicPage.jsx
```

---

### Phase 3 : Gestion des Liens (Semaine 5-6)

#### Tâches
- [ ] Créer LinkEditor avec CRUD complet
- [ ] Implémenter le drag-and-drop (@dnd-kit)
- [ ] Détection automatique des icônes par URL
- [ ] Système de prévisualisation des liens
- [ ] Planification (dates de visibilité)

#### Livrables
```
src/features/links/
├── components/LinkCard.jsx
├── components/LinkEditor.jsx
├── components/LinkList.jsx (drag-drop)
├── components/LinkForm.jsx
├── hooks/useLinks.js
└── utils/iconDetector.js
```

---

### Phase 4 : Widgets (Semaine 7)

#### Tâches
- [ ] Architecture de base des widgets
- [ ] Widget Spotify (embed)
- [ ] Widget YouTube (embed)
- [ ] Widget Compte à rebours
- [ ] Widget Newsletter (formulaire)

#### Livrables
```
src/features/widgets/
├── components/SpotifyWidget.jsx
├── components/YouTubeWidget.jsx
├── components/CountdownWidget.jsx
├── components/NewsletterWidget.jsx
├── components/WidgetContainer.jsx
└── hooks/useWidgets.js
```

---

### Phase 5 : Analytics (Semaine 8)

#### Tâches
- [ ] Système de tracking des vues
- [ ] Système de tracking des clics
- [ ] Tableau de bord des statistiques
- [ ] Graphiques (Recharts)
- [ ] Export des données

#### Livrables
```
src/features/analytics/
├── components/StatsDashboard.jsx
├── components/ClickChart.jsx
├── components/VisitorStats.jsx
├── hooks/useAnalytics.js
└── utils/tracking.js
```

---

### Phase 6 : Polish & Optimisations (Semaine 9)

#### Tâches
- [ ] Animations avancées (Framer Motion)
- [ ] Mode offline (PWA)
- [ ] SEO optimisé (meta dynamiques)
- [ ] Accessibilité (ARIA, keyboard nav)
- [ ] Performance (lazy loading, code splitting)

#### Livrables
- PWA manifest
- Composants optimisés
- Tests d'accessibilité

---

## 📦 Dépendances à Ajouter

```json
{
  "dependencies": {
    "react-router-dom": "^6.x",           // Routing
    "@dnd-kit/core": "^6.x",               // Drag and drop
    "@dnd-kit/sortable": "^8.x",
    "framer-motion": "^11.x",              // Animations avancées
    "recharts": "^2.x",                    // Graphiques
    "react-hook-form": "^7.x",             // Formulaires
    "zod": "^3.x",                         // Validation
    "@hookform/resolvers": "^3.x",
    "date-fns": "^3.x",                    // Manipulation dates
    "qrcode.react": "^3.x",                // Génération QR Code
    "html-to-image": "^1.x",               // Export image
    "react-helmet-async": "^2.x"           // SEO
  }
}
```

---

## 🎨 Design System

### Palette de Couleurs Extensible

```javascript
export const THEMES = {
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
  // ... autres thèmes
};
```

### Composants UI Base

```jsx
// Button variants
<Button variant="primary" size="lg">Texte</Button>
<Button variant="ghost" icon={<Icon />}>Avec icône</Button>

// Card
<Card glass hover>
  <Card.Header>...</Card.Header>
  <Card.Body>...</Card.Body>
</Card>

// Input
<Input 
  label="Titre" 
  error={errors.title}
  {...register('title')}
/>
```

---

## 📱 Flux Utilisateur

### Flux Visiteur
```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   Arrivée   │────▶│   Voir la    │────▶│  Cliquer    │
│   sur /@user│     │   page profil│     │  sur un lien│
└─────────────┘     └──────────────┘     └─────────────┘
                                              │
                                         ┌────┘
                                         ▼
                                    ┌─────────────┐
                                    │  Tracking   │
                                    │  analytics  │
                                    └─────────────┘
```

### Flux Propriétaire
```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   Arrivée   │────▶│   Dashboard  │────▶│   Éditer    │
│   sur /admin│     │   (aperçu)   │     │   profil    │
└─────────────┘     └──────────────┘     └─────────────┘
                                                │
           ┌────────────────────────────────────┼────────────────────┐
           ▼                                    ▼                    ▼
    ┌─────────────┐                     ┌─────────────┐       ┌─────────────┐
    │   Gérer     │                     │  Modifier   │       │   Voir      │
    │   liens     │                     │   thème     │       │   stats     │
    └─────────────┘                     └─────────────┘       └─────────────┘
```

---

## 🔒 Accessibilité (A11y)

### Checklist
- [ ] Navigation au clavier complète
- [ ] Attributs ARIA sur tous les composants interactifs
- [ ] Contraste suffisant (WCAG AA minimum)
- [ ] Focus visible sur tous les éléments interactifs
- [ ] Labels sur tous les champs de formulaire
- [ ] Textes alternatifs sur les images
- [ ] Réduction des animations (prefers-reduced-motion)

### Exemples
```jsx
// Bouton avec état de chargement
<Button 
  aria-label="Sauvegarder le profil"
  aria-busy={isSaving}
  disabled={isSaving}
>
  {isSaving ? <Spinner aria-hidden /> : 'Sauvegarder'}
</Button>

// Navigation
<nav aria-label="Navigation principale">
  <ul role="menubar">
    <li role="none"><a role="menuitem" href="/">Accueil</a></li>
  </ul>
</nav>
```

---

## 🚀 Déploiement & Distribution

### Options de Build

1. **Version Simple (Static)**
   - Build Vite standard
   - Données dans localStorage
   - Hébergement sur Netlify/Vercel

2. **Version PWA**
   - Service Worker
   - Mode offline
   - Installation sur mobile

3. **Version SaaS (Future)**
   - Backend API (Node.js/Firebase)
   - Authentification utilisateur
   - Base de données cloud

---

## 📊 Succès & Métriques

### KPIs
| Métrique | Objectif | Mesure |
|----------|----------|--------|
| Temps de chargement | < 2s | Lighthouse |
| Score Lighthouse | > 90 | Lighthouse |
| Accessibilité | 100% | axe-core |
| Modules réutilisables | > 15 | Nombre de composants |
| Features livrées | 100% | Checklist PRD |

---

## 📝 Notes de Développement

### Principes à Suivre
1. **Single Responsibility** : Un composant = une responsabilité
2. **Composition over Inheritance** : Préférer la composition
3. **DRY** : Factoriser le code répétitif
4. **KISS** : Garder les solutions simples
5. **A11y First** : L'accessibilité n'est pas optionnelle

### Patterns Utilisés
- **Compound Components** pour les composants complexes
- **Render Props** pour la flexibilité si nécessaire
- **Custom Hooks** pour la logique réutilisable
- **Context API** pour l'état global léger
- **Reducer Pattern** pour la logique complexe

---

**Document créé le** : 2026-02-01  
**Version** : 1.0  
**Auteur** : Kimi Code Assistant
