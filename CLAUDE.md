# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm run dev      # Start dev server (port 3000, auto-open browser)
npm run build    # Production build to /dist
npm run preview  # Preview production build locally
npm run lint     # Run ESLint
npm run lint:fix # Run ESLint with auto-fix
```

No test framework configured yet.

## Technology Stack

- **React 19** + **Vite 7** - ES modules, HMR
- **Tailwind CSS 4** + **DaisyUI 5** - Utility-first styling with components
- **React Router DOM 7** - Client-side routing
- **React Hook Form** + **Zod** - Form validation
- **Framer Motion** - Animations
- **@dnd-kit** - Drag and drop for link reordering
- **Recharts** - Analytics charts
- **localStorage** - Data persistence (no backend)

## Architecture Overview

### Core Pattern: Feature-Based Organization

```
src/
├── core/           # Foundations (config, context, hooks, utils)
├── features/       # Self-contained feature modules
│   ├── analytics/  # Stats, heatmaps, QR codes
│   ├── appearance/ # Theme customization
│   ├── gamification/ # XP, badges, levels
│   ├── links/      # Link CRUD with drag-drop
│   ├── profile/    # Profile & SEO management
│   └── widgets/    # Spotify, YouTube, etc.
├── pages/          # Route components
├── routes/         # Routing configuration
└── shared/         # Design system (ui/, layout/)
```

### Critical Architecture: Dual-Theme System

**Admin pages** always use fixed midnight theme. **Public pages** (`/:linkSlug`) use user-customized themes. Never mix these.

```javascript
// ThemeContext detects admin paths and applies appropriate theme
if (isAdminPath()) {
  applyAdminTheme(); // Always midnight
} else {
  applyPublicTheme(); // User's custom theme
}
```

### State Management

All data persisted to localStorage with `linktree_*` prefixes:
- `linktree_profile_v1` - User profile
- `linktree_links_v1` - Links collection
- `linktree_gamification_v1` - XP, badges, levels
- `linktree_auth_user_v1` / `linktree_auth_users_v1` - Authentication

### Key Hooks

- **useLocalStorage** - Cross-tab synced persistence (prevents infinite loops with `isUpdating` ref)
- **useProfile** - Profile CRUD, theme, layout, SEO, export/import
- **useGamification** - XP system (50+ actions), 50 levels, 18 badges
- **useLinks** - Link CRUD with type auto-detection
- **useAuth** - Local authentication (no backend)

### Routing Structure

```
/                      → Landing
/demo                  → Demo showcase
/login, /register      → Auth pages
/:linkSlug             → Public profile (user-themed)
/admin                 → Dashboard (midnight theme)
/admin/edit/:section   → Editor (profile|appearance|links|widgets|css-editor|seo)
/admin/settings        → Settings & import/export
/admin/analytics       → Analytics dashboard
```

## Key Conventions

### Component Pattern

```jsx
<Button variant="primary|secondary|accent|ghost|outline|glass|danger|white" size="sm|md|lg|xl" />
<Card glass hover><Card.Header /><Card.Body /><Card.Footer /></Card>
```

### Export Pattern

Use index.js re-exports - avoid deep imports:
```javascript
// ✅ Good
import { ProfileEditor } from '@/features/profile';
// ❌ Avoid
import { ProfileEditor } from '@/features/profile/components/ProfileEditor';
```

### Preventing Infinite Loops

For one-time effects with localStorage hooks:
```javascript
const hasChecked = useRef(false);
useEffect(() => {
  if (hasChecked.current) return;
  hasChecked.current = true;
  // Logic here
}, []);
```

For gamification one-time awards:
```javascript
awardXPOnce('FIRST_LINK', 'unique_action_key');
```

## Configuration

Central config in `src/core/config/app.config.js`:
- `APP_CONFIG` - Themes, link types, layouts, button styles, backgrounds
- `FEATURES` - Feature flags
- `STORAGE_KEYS` - localStorage key constants
- `VALIDATION` - Form validation rules

## Critical Files

These require careful understanding before modification:
- `src/core/context/ThemeContext.jsx` - Dual-theme system
- `src/core/hooks/useLocalStorage.js` - Cross-tab sync mechanism
- `src/core/hooks/useGamification.js` - XP/level/badge system
- `src/core/context/AuthContext.jsx` - User authentication
- `public/sw.js` - Service Worker for PWA

## Project Documentation

- `ARCHITECTURE.md` - Detailed folder structure
- `AGENTS.md` - Agent guidelines and pitfalls
- `FEATURES_STATUS.md` - Feature completion status
- `ROADMAP.md` - Feature roadmap
