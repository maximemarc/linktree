# Changelog

Tous les changements notables de ce projet seront documentés dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/),
et ce projet adhère à [Semantic Versioning](https://semver.org/lang/fr/).

## [1.0.0] - 2024-02-01

### Ajouté
- 🎨 **Système de thèmes complet**
  - Thèmes prédéfinis (Midnight, Ocean, Forest, Sunset)
  - Thème personnalisé avec éditeur de couleurs
  - Live preview via iframe
  - Arrière-plans animés (particules, dégradés, images, vidéos)

- 🧩 **Système de widgets**
  - Widget Spotify (playlists et morceaux)
  - Widget YouTube (vidéos)
  - Widget Calendrier (Calendly, Google Calendar)
  - Widget Météo avec géolocalisation
  - Widget Compte à rebours
  - Widget Newsletter

- 🎮 **Gamification**
  - Système d'XP avec 20 niveaux
  - Badges à débloquer
  - Connexions quotidiennes avec séries
  - Notifications XP animées

- 📊 **Analytics**
  - Vues du profil en temps réel
  - Statistiques de clicks
  - Heatmap des zones de click
  - Répartition par appareil

- 🔍 **SEO**
  - Meta tags dynamiques
  - Open Graph et Twitter Cards
  - Favicon personnalisé

- 📱 **PWA**
  - Service Worker avec stratégie Cache First
  - Mode offline
  - Installation sur l'écran d'accueil

- 🔐 **Authentification**
  - Système de liens personnalisés (slug)
  - LocalStorage pour la persistance
  - Routes protégées

### Corrigé
- Boucles infinies dans useLocalStorage
- Double-clic sur les boutons (animations framer-motion retirées)
- Erreur 404 sur les imports de composants
- Système de thèmes qui affectait l'admin

### Technique
- React 19 avec Vite 7
- Tailwind CSS 4 + DaisyUI 5
- Framer Motion pour les animations
- Architecture modulaire avec features

---

## [0.9.0] - 2024-01-28

### Ajouté
- Structure de base du projet
- Configuration Vite + React
- Système de routing
- Composants UI de base (Button, Card, Input)

---

## [0.1.0] - 2024-01-15

### Ajouté
- Initialisation du projet
- Configuration Tailwind CSS
- Mise en place de l'architecture
