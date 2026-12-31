# 🌳 Linktree Clone

Une application web moderne de type "Linktree" permettant aux utilisateurs de créer leur propre page de liens personnalisée avec des fonctionnalités avancées comme la gamification, les widgets intégrés et l'analytics.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/React-19-61DAFB.svg)
![Vite](https://img.shields.io/badge/Vite-7-646CFF.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## ✨ Fonctionnalités

### 🎨 Personnalisation
- **Thèmes prédéfinis** : Midnight, Ocean, Forest, Sunset
- **Thème personnalisé** : Éditeur de couleurs avec live preview
- **Arrière-plans animés** : Particules, dégradés animés, images, vidéos
- **Layouts** : Liste, grille, masonry
- **CSS personnalisé** : Pour les utilisateurs avancés

### 🧩 Widgets
- **Spotify** : Intégration de playlists et morceaux
- **YouTube** : Intégration de vidéos
- **Calendrier** : Prise de rendez-vous (Calendly, Google Calendar)
- **Météo** : Prévisions avec géolocalisation
- **Compte à rebours** : Pour événements spéciaux
- **Newsletter** : Formulaire d'inscription email

### 🎮 Gamification
- **Système d'XP** : Gagnez des points en utilisant l'application
- **Niveaux** : 20 niveaux avec titres personnalisés
- **Badges** : Débloquez des succès (Premier lien, Collectionneur, etc.)
- **Séries** : Connexions quotidiennes avec bonus

### 📊 Analytics
- **Vues du profil** : Compteur en temps réel
- **Clicks sur liens** : Statistiques détaillées
- **Heatmap** : Visualisation des zones de click
- **Appareils** : Répartition par type d'appareil

### 🔍 SEO
- **Meta tags dynamiques** : Titre, description, image de partage
- **Open Graph** : Optimisé pour les réseaux sociaux
- **Favicon personnalisé**

### 📱 PWA
- **Mode offline** : Fonctionne sans connexion
- **Installation** : Ajout à l'écran d'accueil
- **Service Worker** : Mise en cache intelligente

## 🚀 Stack Technique

- **Frontend** : React 19 + Vite 7
- **Routing** : React Router DOM 7
- **Styling** : Tailwind CSS 4 + DaisyUI 5
- **Animations** : Framer Motion
- **State Management** : Context API + localStorage
- **SEO** : React Helmet Async
- **Build** : Vite

## 📁 Structure du Projet

```
src/
├── core/
│   ├── config/           # Configuration app
│   ├── context/          # Contexts React (Auth, Theme)
│   ├── hooks/            # Hooks personnalisés
│   └── utils/            # Utilitaires
├── features/
│   ├── analytics/        # Analytics & heatmap
│   ├── appearance/       # Thèmes & personnalisation
│   ├── calendar/         # Widget calendrier
│   ├── css-editor/       # Éditeur CSS custom
│   ├── gamification/     # XP, niveaux, badges
│   ├── links/            # Gestion des liens
│   ├── profile/          # Profil utilisateur & SEO
│   ├── weather/          # Widget météo
│   └── widgets/          # Système de widgets
├── pages/                # Pages principales
├── routes/               # Configuration routes
├── shared/               # Composants réutilisables
│   └── ui/               # UI components (Button, Card, etc.)
└── styles/               # Styles globaux & animations
```

## 🛠️ Installation

### Prérequis
- Node.js 18+
- npm ou yarn

### Étapes

1. **Cloner le repository**
```bash
git clone <repository-url>
cd linktree
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Lancer le serveur de développement**
```bash
npm run dev
```

4. **Build de production**
```bash
npm run build
```

5. **Preview du build**
```bash
npm run preview
```

## ⚙️ Configuration

### Configuration des thèmes
Les thèmes sont définis dans `src/core/config/app.config.js` :

```javascript
themes: {
  midnight: {
    name: 'Midnight',
    colors: {
      primary: '#8A70FF',
      secondary: '#FF8DC6',
      accent: '#CEFF5D',
      background: '#111111',
      // ...
    }
  }
}
```

### Configuration PWA
Modifier `public/manifest.json` pour personnaliser :
- Nom de l'application
- Couleurs
- Icônes

### Variables d'environnement
Créer un fichier `.env` à la racine :
```env
VITE_APP_NAME=Linktree
VITE_APP_URL=http://localhost:3000
```

## 📖 Utilisation

### Créer un compte
1. Accéder à `/register`
2. Créer un lien personnalisé (slug)
3. Se connecter

### Personnaliser son profil
1. Aller dans **Profil** (`/admin/edit/profile`)
2. Modifier la photo, le nom, la bio
3. Sauvegarder

### Ajouter des liens
1. Aller dans **Liens** (`/admin/edit/links`)
2. Cliquer sur "Ajouter un lien"
3. Remplir titre, URL, icône
4. Activer/désactiver les liens

### Changer de thème
1. Aller dans **Apparence** (`/admin/edit/appearance`)
2. Choisir un thème prédéfini ou créer un thème personnalisé
3. Sélectionner un arrière-plan
4. Activer l'aperçu live pour voir le résultat

### Ajouter des widgets
1. Aller dans **Widgets** (`/admin/edit/widgets`)
2. Cliquer sur "Ajouter" sur le widget souhaité
3. Configurer le widget (ex: URL Spotify)
4. Les widgets apparaissent sur la page publique

### Optimiser le SEO
1. Aller dans **SEO** (`/admin/edit/seo`)
2. Remplir le titre et la description
3. Ajouter une image de partage (1200x630px recommandé)
4. Ajouter un favicon

## 🎨 Système de Thèmes

### Architecture
Le système de thèmes utilise un **dual mode** :
- **Admin** : Thème fixe (midnight) pour l'interface d'administration
- **Public** : Thème personnalisable affiché aux visiteurs

### CSS Variables
Les couleurs sont appliquées via des variables CSS :
```css
:root {
  --color-primary: #8A70FF;
  --color-secondary: #FF8DC6;
  --color-accent: #CEFF5D;
  --color-background: #111111;
  --color-surface: rgba(255,255,255,0.05);
  --color-text: #FFFFFF;
  --color-text-muted: #9CA3AF;
}
```

### Preview Mode
Le mode preview affiche la page publique dans une iframe sans affecter le thème admin.

## 🎮 Système de Gamification

### Gagner de l'XP
| Action | XP |
|--------|-----|
| Connexion quotidienne | 10 |
| Premier lien créé | 20 |
| Premier thème changé | 25 |
| Premier widget ajouté | 30 |
| Ajouter un lien | 10 |
| Changer de thème | 25 |
| Ajouter un widget | 30 |
| 100 vues atteintes | 50 |
| 1000 vues atteintes | 100 |

### Niveaux
20 niveaux avec des titres évolutifs :
- Niveau 1-5 : Débutant → Explorateur
- Niveau 6-10 : Créateur → Architecte
- Niveau 11-15 : Influencer → Légende
- Niveau 16-20 : Maître → Dieu

## 📦 Déploiement

### Build de production
```bash
npm run build
```

Le build est généré dans le dossier `dist/`.

### Déploiement sur Vercel
```bash
npm i -g vercel
vercel
```

### Déploiement sur Netlify
```bash
npm i -g netlify-cli
netlify deploy
```

## 🔧 Développement

### Ajouter un nouveau widget

1. Créer le composant dans `src/features/widgets/components/`
2. Exporter depuis `src/features/widgets/components/index.js`
3. Ajouter dans la liste des widgets disponibles dans `WidgetsEditor.jsx`

Exemple de structure :
```jsx
export const MyWidget = ({ isPreview = false }) => {
  if (isPreview) {
    return <Card glass>{/* Configuration */}</Card>;
  }
  return <div>{/* Affichage public */}</div>;
};
```

### Ajouter un nouveau thème

1. Ajouter la configuration dans `src/core/config/app.config.js` :
```javascript
mytheme: {
  name: 'Mon Thème',
  description: 'Description du thème',
  colors: {
    primary: '#...',
    secondary: '#...',
    // ...
  }
}
```

### Hooks personnalisés

#### useProfile
Gère le profil utilisateur (theme, layout, SEO, widgets).

```javascript
const { profile, updateTheme, updateSEO, updateWidgets } = useProfile();
```

#### useGamification
Gère le système de gamification.

```javascript
const { xp, level, awardXP, unlockBadge } = useGamification();
```

#### useLocalStorage
Persistance des données avec synchronisation entre onglets.

```javascript
const [value, setValue] = removeValue] = useLocalStorage('key', defaultValue);
```

## 🐛 Dépannage

### Erreur "Maximum update depth exceeded"
Cela arrive quand un useEffect a des dépendances qui changent à chaque rendu. Vérifier que :
- Les fonctions sont wrappées dans `useCallback`
- Les objets/array sont wrappés dans `useMemo`
- Le localStorage n'est pas mis à jour dans une boucle

### Erreur 404 sur les imports
Vérifier que les exports sont bien définis dans les fichiers `index.js` de chaque dossier.

### Service Worker ne fonctionne pas
Vérifier que `sw.js` est bien dans le dossier `public/` et que le navigateur supporte les Service Workers.

## 🤝 Contribution

1. Fork le projet
2. Créer une branche (`git checkout -b feature/ma-feature`)
3. Commit les changements (`git commit -am 'Ajout de ma feature'`)
4. Push la branche (`git push origin feature/ma-feature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 🙏 Remerciements

- [React](https://react.dev)
- [Vite](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [DaisyUI](https://daisyui.com)
- [Framer Motion](https://www.framer.com/motion/)

---

Développé avec ❤️ par l'équipe Linktree Clone
