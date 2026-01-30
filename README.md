# 🚀 WYD Linktree

Une page de liens sociaux moderne et animée pour WYD, construite avec React et DaisyUI.

## ✨ Fonctionnalités

- 🎨 Design moderne avec glassmorphism
- 🌈 Dégradés animés en arrière-plan
- ✨ Particules géométriques animées
- 🎭 Animations fluides et effets hover
- 📱 Design responsive (mobile, tablette, desktop)
- ⚡ Performance optimisée avec React
- 🎯 Architecture de composants modulaires

## 🛠️ Technologies utilisées

- **React 18** - Framework UI
- **DaisyUI 5** - Composants UI
- **Tailwind CSS** - Styles utilitaires
- **Vite** - Build tool ultra-rapide

## 📦 Installation

### Prérequis
- Node.js 16+ et npm/yarn installés

### Étapes d'installation

1. Extraire le projet
```bash
unzip wyd-linktree-project.zip
cd wyd-linktree-project
```

2. Installer les dépendances
```bash
npm install
# ou
yarn install
```

3. Lancer le serveur de développement
```bash
npm run dev
# ou
yarn dev
```

4. Ouvrir votre navigateur à `http://localhost:5173`

## 🏗️ Structure du projet

```
wyd-linktree-project/
├── public/
│   └── index.html          # Fichier HTML principal
├── src/
│   ├── components/         # Composants React
│   │   ├── AnimatedBackground.jsx
│   │   ├── DescriptionCard.jsx
│   │   ├── Footer.jsx
│   │   ├── LinkButton.jsx
│   │   ├── LinksList.jsx
│   │   ├── Logo.jsx
│   │   └── Particle.jsx
│   ├── data/
│   │   └── links.js        # Configuration des liens
│   ├── hooks/
│   │   └── useParticles.js # Hook personnalisé
│   ├── styles/
│   │   ├── animations.css  # Animations CSS
│   │   └── index.css       # Styles globaux
│   ├── App.jsx             # Composant principal
│   └── main.jsx            # Point d'entrée
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## 🎨 Personnalisation

### Modifier les liens sociaux

Éditez le fichier `src/data/links.js` :

```javascript
export const links = [
  {
    title: "Votre titre",
    url: "https://votre-url.com",
    icon: "🎯",
    className: "btn-custom"
  },
  // Ajoutez d'autres liens...
];
```

### Modifier les couleurs

Les couleurs sont définies dans `src/styles/index.css`. Utilisez la palette WYD :

- `#111111` - Noir
- `#8A70FF` - Violet (PRLP)
- `#FF8DC6` - Rose (PNK)
- `#ACFFF2` - Cyan (CYN)
- `#CEFF5D` - Jaune (YLLW)
- `#FF3F2A` - Orange (ORNG)

### Ajouter de nouveaux composants

1. Créez un nouveau fichier dans `src/components/`
2. Importez-le dans `App.jsx`
3. Utilisez-le dans votre application

## 🚀 Build pour production

```bash
npm run build
# ou
yarn build
```

Les fichiers optimisés seront dans le dossier `dist/`.

## 📝 Scripts disponibles

- `npm run dev` - Lance le serveur de développement
- `npm run build` - Build pour la production
- `npm run preview` - Prévisualiser le build de production

## 🎯 Composants

### `<AnimatedBackground />`
Affiche l'arrière-plan avec dégradés et particules animées.

### `<Logo />`
Logo WYD animé avec effet pulse.

### `<DescriptionCard />`
Carte glassmorphism avec la description de WYD.

### `<LinkButton />`
Bouton de lien individuel avec animations hover.

### `<LinksList />`
Liste de tous les liens sociaux.

### `<Footer />`
Footer avec copyright.

## 🎨 Palette de couleurs WYD

| Couleur | Hex       | Usage              |
|---------|-----------|-------------------|
| BLK     | #111111   | Fond principal    |
| PRLP    | #8A70FF   | Violet principal  |
| PNK     | #FF8DC6   | Rose accent       |
| CYN     | #ACFFF2   | Cyan accent       |
| YLLW    | #CEFF5D   | Jaune accent      |
| ORNG    | #FF3F2A   | Orange accent     |

## 📄 Licence

MIT © 2025 WYD

## 🤝 Support

Pour toute question ou problème, contactez l'équipe WYD.

---

Fait avec ❤️ par l'équipe WYD
