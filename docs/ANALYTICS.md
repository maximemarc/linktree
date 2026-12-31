# 📊 Analytics Avancées

## Vue d'ensemble

Le système d'analytics avancées permet de tracker et analyser en détail les visiteurs de votre page Linktree.

## Fonctionnalités

### 📈 Évolution temporelle
- Graphique linéaire avec animation
- Filtres par métrique (Sessions, Vues, Clics)
- Sélecteur de période (7, 14, 30, 90 jours)
- Tooltips détaillés au survol

### 📊 KPIs principaux
- **Sessions** : Visites uniques
- **Vues** : Pages vues (total)
- **Clics** : Clics sur les liens
- **CTR** : Taux de conversion (Clics/Vues)

### 🌐 Sources de trafic
Détection automatique des sources :
- **Moteurs de recherche** : Google, Bing, Yahoo, DuckDuckGo
- **Réseaux sociaux** : Facebook, Twitter/X, Instagram, LinkedIn, TikTok, YouTube, Pinterest
- **Direct** : Accès sans référent
- **Email** : Liens depuis des emails
- **Referral** : Autres sites web

### 📱 Appareils et Navigateurs
- **Devices** : Desktop, Mobile, Tablette (avec donut chart)
- **OS** : Windows, macOS, Linux, Android, iOS
- **Navigateurs** : Chrome, Safari, Firefox, Edge, Opera

### 🕐 Distribution horaire
- Heatmap des visites par heure
- Regroupement par période (Nuit, Matin, Après-midi, Soir)
- Détection des heures de pic

### 🔝 Top liens
- Classement des liens les plus cliqués
- Taux de conversion global

### 🔥 Heatmap
- Carte de chaleur des clics sur la page
- Visualisation des zones chaudes

## Export de données

### Format CSV
Fichier avec les colonnes :
- Date
- Sessions
- Page Views
- Clics

### Format JSON
Export complet avec :
- Toutes les sessions
- Tous les événements
- Statistiques agrégées
- Métadonnées d'export

## Utilisation dans le code

```javascript
import { useAdvancedAnalytics } from './core/hooks/useAdvancedAnalytics';

function MyComponent() {
  const {
    trafficSources,      // Sources de trafic
    deviceStats,         // Stats des appareils
    browserStats,        // Stats des navigateurs
    hourlyDistribution,  // Distribution horaire
    topLinks,           // Liens les plus cliqués
    conversionRate,     // Taux de conversion
    getTimeRangeStats,  // Stats sur une période
    exportToCSV,        // Export CSV
    exportAll,          // Export JSON
    trackSession,       // Tracker une session
    trackPageView,      // Tracker une page vue
    trackLinkClick      // Tracker un clic
  } = useAdvancedAnalytics();
  
  // Utilisation...
}
```

## Vie privée

- Toutes les données sont stockées localement (localStorage)
- Aucune donnée n'est envoyée à des serveurs externes
- Conforme RGPD (pas de cookies tiers)
- Données anonymisées (pas d'IP stockée)

## Performance

- Limite de 2000 sessions stockées
- Limite de 3000 pages vues
- Limite de 2000 événements
- Rotation automatique des données anciennes
