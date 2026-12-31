import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Button } from '../shared/ui/Button/Button';
import { Card } from '../shared/ui/Card/Card';
import { useAuth } from '../core/context/AuthContext';
import { APP_CONFIG } from '../core/config/app.config';

/* ─── Mockup: Dashboard ─── */
const DashboardMockup = () => (
  <div className="rounded-xl overflow-hidden bg-[#0f0f0f] border border-white/10 shadow-2xl">
    {/* Browser chrome */}
    <div className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border-b border-white/10">
      <div className="flex gap-1.5">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
        <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
      </div>
      <div className="flex-1 mx-4">
        <div className="h-5 rounded-md bg-white/10 flex items-center px-3 text-[10px] text-white/30 font-mono">
          medialink.app/admin
        </div>
      </div>
    </div>
    {/* Dashboard content */}
    <div className="p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="h-4 w-24 bg-white/15 rounded mb-1" />
          <div className="h-3 w-36 bg-white/8 rounded" />
        </div>
        <div className="h-7 w-20 rounded-lg bg-white/10" />
      </div>
      {/* Stats row */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { val: '24', label: 'Liens', color: '#8A70FF' },
          { val: '1.2k', label: 'Clics', color: '#ACFFF2' },
          { val: '856', label: 'Vues', color: '#CEFF5D' },
          { val: '12%', label: 'CTR', color: '#FF8DC6' },
        ].map((s) => (
          <div key={s.label} className="rounded-lg bg-white/5 p-2.5 border border-white/5">
            <div className="text-xs font-bold" style={{ color: s.color }}>{s.val}</div>
            <div className="text-[9px] text-white/40 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>
      {/* Action grid */}
      <div className="grid grid-cols-3 gap-2">
        {['Profil', 'Liens', 'Apparence', 'Widgets', 'SEO', 'Stats'].map((a, i) => (
          <div key={a} className="rounded-lg bg-white/5 p-2 border border-white/5 text-center">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 mx-auto mb-1" />
            <div className="text-[9px] text-white/50">{a}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/* ─── Mockup: Public page ─── */
const PublicPageMockup = () => (
  <div className="rounded-xl overflow-hidden bg-[#0f0f0f] border border-white/10 shadow-2xl">
    {/* Browser chrome */}
    <div className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border-b border-white/10">
      <div className="flex gap-1.5">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
        <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
      </div>
      <div className="flex-1 mx-4">
        <div className="h-5 rounded-md bg-white/10 flex items-center px-3 text-[10px] text-white/30 font-mono">
          medialink.app/marie
        </div>
      </div>
    </div>
    {/* Public page content */}
    <div className="p-5 flex flex-col items-center">
      {/* Avatar */}
      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-pink-500 to-violet-500 mb-3 ring-2 ring-white/10" />
      <div className="h-4 w-24 bg-white/15 rounded-full mb-1" />
      <div className="h-3 w-40 bg-white/8 rounded-full mb-4" />
      {/* Links */}
      <div className="w-full space-y-2">
        {[
          { title: 'Mon Portfolio', color: '#8A70FF' },
          { title: 'YouTube', color: '#FF3F2A' },
          { title: 'Instagram', color: '#E1306C' },
          { title: 'TikTok', color: '#00F2EA' },
        ].map((l) => (
          <div
            key={l.title}
            className="rounded-xl py-2.5 px-4 text-center text-[11px] font-semibold text-white"
            style={{ backgroundColor: l.color }}
          >
            {l.title}
          </div>
        ))}
      </div>
    </div>
  </div>
);

/**
 * Landing Page - Page d'accueil MediaLink
 */
export const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, currentUser } = useAuth();
  const [activeTheme, setActiveTheme] = useState(null);

  const applyPreviewTheme = (themeKey) => {
    const theme = APP_CONFIG.themes[themeKey];
    if (!theme) return;
    setActiveTheme(themeKey);
    const root = document.documentElement;
    root.style.setProperty('--color-primary', theme.colors.primary);
    root.style.setProperty('--color-secondary', theme.colors.secondary);
    root.style.setProperty('--color-accent', theme.colors.accent);
    root.style.setProperty('--color-background', theme.colors.background);
    root.style.setProperty('--color-surface', theme.colors.surface);
    root.style.setProperty('--color-text', theme.colors.text);
    root.style.setProperty('--color-text-muted', theme.colors.textMuted);
    document.body.style.background = theme.colors.background;
  };

  const features = [
    {
      icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-2.06a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.34 8.374" />
        </svg>
      ),
      title: 'Tous vos liens',
      description: 'Regroupez tous vos liens importants en un seul endroit partageable.',
      gradient: 'from-violet-500/20 to-fuchsia-500/20'
    },
    {
      icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" />
        </svg>
      ),
      title: 'Personnalisable',
      description: 'Choisissez parmi de nombreux thèmes et personnalisez chaque détail.',
      gradient: 'from-cyan-500/20 to-blue-500/20'
    },
    {
      icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
        </svg>
      ),
      title: 'Analytics avancés',
      description: 'Suivez vues, clics, plateformes, localisations et plus en temps réel.',
      gradient: 'from-emerald-500/20 to-teal-500/20'
    },
    {
      icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M18.75 4.236c.982.143 1.954.317 2.916.52A6.003 6.003 0 0016.27 9.728M18.75 4.236V4.5c0 2.108-.966 3.99-2.48 5.228m0 0a6.04 6.04 0 01-2.48.501h-3.58a6.04 6.04 0 01-2.48-.5" />
        </svg>
      ),
      title: 'Gamification',
      description: 'Gagnez des XP, débloquez des badges et montez de niveau.',
      gradient: 'from-amber-500/20 to-orange-500/20'
    },
    {
      icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-2.25-1.313M21 7.5v2.25m0-2.25l-2.25 1.313M3 7.5l2.25-1.313M3 7.5l2.25 1.313M3 7.5v2.25m9 3l2.25-1.313M12 12.75l-2.25-1.313M12 12.75V15m0 6.75l2.25-1.313M12 21.75V19.5m0 2.25l-2.25-1.313m0-16.875L12 2.25l2.25 1.313M21 14.25v2.25l-2.25 1.313m-13.5 0L3 16.5v-2.25" />
        </svg>
      ),
      title: 'Widgets',
      description: 'Ajoutez Spotify, YouTube, calendrier, météo et plus encore.',
      gradient: 'from-pink-500/20 to-rose-500/20'
    },
    {
      icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
        </svg>
      ),
      title: 'Mobile first',
      description: 'Votre page s\'adapte parfaitement à tous les écrans et appareils.',
      gradient: 'from-indigo-500/20 to-violet-500/20'
    }
  ];

  const steps = [
    {
      icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
        </svg>
      ),
      title: 'Inscrivez-vous',
      desc: 'Créez votre compte en quelques secondes, c\'est gratuit.'
    },
    {
      icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" />
        </svg>
      ),
      title: 'Personnalisez',
      desc: 'Ajoutez vos liens, choisissez un thème et customisez tout.'
    },
    {
      icon: (
        <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
        </svg>
      ),
      title: 'Partagez',
      desc: 'Diffusez votre lien unique partout : bio, stories, QR code.'
    }
  ];

  const testimonials = [
    {
      name: 'Marie L.',
      role: 'Créatrice de contenu',
      text: 'J\'ai remplacé mes 5 liens en bio par un seul. Mes followers trouvent tout en un clic.',
      avatar: 'M'
    },
    {
      name: 'Thomas D.',
      role: 'Freelance designer',
      text: 'Le système de gamification me motive à optimiser ma page. Les stats sont top.',
      avatar: 'T'
    },
    {
      name: 'Sarah K.',
      role: 'Photographe',
      text: 'Les thèmes sont magnifiques et la personnalisation est incroyable. Je recommande.',
      avatar: 'S'
    }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* SEO */}
      <Helmet>
        <title>MediaLink - Tous vos liens, un seul endroit</title>
        <meta name="description" content="Créez votre page de liens personnalisée en quelques minutes. Partagez-la partout, suivez vos stats et engagez votre audience." />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="MediaLink - Tous vos liens, un seul endroit" />
        <meta property="og:description" content="Créez votre page de liens personnalisée en quelques minutes. Partagez-la partout, suivez vos stats et engagez votre audience." />
        <meta property="og:url" content={window.location.origin} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="MediaLink - Tous vos liens, un seul endroit" />
        <meta name="twitter:description" content="Créez votre page de liens personnalisée en quelques minutes. Partagez-la partout, suivez vos stats et engagez votre audience." />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'MediaLink',
          description: 'Plateforme de création de pages de liens personnalisées.',
          url: window.location.origin,
          applicationCategory: 'SocialNetworkingApplication',
          operatingSystem: 'All',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }
        })}</script>
      </Helmet>

      {/* Background: gradient orbs + decorative shapes */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        {/* Gradient orbs */}
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-[var(--color-primary)] opacity-15 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[var(--color-secondary)] opacity-15 blur-[120px]" />
        <div className="absolute top-[40%] left-[50%] w-[400px] h-[400px] rounded-full bg-[var(--color-accent)] opacity-8 blur-[100px]" />

        {/* Decorative geometric shapes */}
        {/* Circle ring - top right */}
        <div className="absolute top-[8%] right-[12%] w-32 h-32 sm:w-48 sm:h-48 rounded-full border-2 border-[var(--color-primary)] opacity-10" />
        <div className="absolute top-[10%] right-[14%] w-24 h-24 sm:w-36 sm:h-36 rounded-full border border-[var(--color-primary)] opacity-6" />

        {/* Dotted circle - left middle */}
        <div className="absolute top-[35%] left-[5%] w-20 h-20 sm:w-28 sm:h-28 rounded-full border-2 border-dashed border-[var(--color-secondary)] opacity-10" />

        {/* Small filled circles */}
        <div className="absolute top-[20%] left-[25%] w-3 h-3 rounded-full bg-[var(--color-primary)] opacity-20" />
        <div className="absolute top-[55%] right-[20%] w-2 h-2 rounded-full bg-[var(--color-secondary)] opacity-25" />
        <div className="absolute top-[75%] left-[15%] w-4 h-4 rounded-full bg-[var(--color-accent)] opacity-15" />
        <div className="absolute top-[45%] right-[8%] w-3 h-3 rounded-full bg-[var(--color-accent)] opacity-20" />

        {/* Triangle - SVG */}
        <svg className="absolute top-[60%] right-[25%] w-16 h-16 sm:w-24 sm:h-24 opacity-8" viewBox="0 0 100 100" fill="none">
          <polygon points="50,10 90,90 10,90" stroke="var(--color-primary)" strokeWidth="2" />
        </svg>

        {/* Rotated square (diamond) */}
        <div className="absolute top-[15%] left-[60%] w-10 h-10 sm:w-16 sm:h-16 border-2 border-[var(--color-secondary)] opacity-8 rotate-45" />

        {/* Plus/cross shapes */}
        <svg className="absolute top-[80%] right-[35%] w-8 h-8 sm:w-12 sm:h-12 opacity-10" viewBox="0 0 24 24" stroke="var(--color-primary)" strokeWidth="2">
          <line x1="12" y1="4" x2="12" y2="20" />
          <line x1="4" y1="12" x2="20" y2="12" />
        </svg>
        <svg className="absolute top-[30%] right-[5%] w-6 h-6 sm:w-10 sm:h-10 opacity-8" viewBox="0 0 24 24" stroke="var(--color-secondary)" strokeWidth="2">
          <line x1="12" y1="4" x2="12" y2="20" />
          <line x1="4" y1="12" x2="20" y2="12" />
        </svg>

        {/* Hexagon */}
        <svg className="absolute top-[50%] left-[30%] w-14 h-14 sm:w-20 sm:h-20 opacity-6" viewBox="0 0 100 100" fill="none">
          <polygon points="50,5 93,25 93,75 50,95 7,75 7,25" stroke="var(--color-accent)" strokeWidth="2" />
        </svg>

        {/* Horizontal lines decoration */}
        <div className="absolute top-[70%] left-[8%] flex flex-col gap-1.5 opacity-8">
          <div className="w-12 h-px bg-[var(--color-primary)]" />
          <div className="w-8 h-px bg-[var(--color-primary)]" />
          <div className="w-16 h-px bg-[var(--color-primary)]" />
        </div>
      </div>

      {/* Skip link */}
      <a href="#main-content" className="skip-link">Aller au contenu principal</a>

      {/* Floating Navbar */}
      <nav aria-label="Navigation principale" className="fixed top-4 left-4 right-4 z-50 glass-card rounded-2xl">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-3 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2.5"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-2.06a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.34 8.374" />
              </svg>
            </div>
            <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] bg-clip-text text-transparent">
              MediaLink
            </span>
          </motion.div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Switcher - desktop only */}
            <div className="hidden sm:flex items-center gap-1.5 mr-2" aria-label="Aperçu des thèmes">
              {Object.entries(APP_CONFIG.themes).map(([key, theme]) => (
                <button
                  key={key}
                  onClick={() => applyPreviewTheme(key)}
                  title={theme.name}
                  className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-125 cursor-pointer ${
                    activeTheme === key ? 'border-white scale-125' : 'border-transparent'
                  }`}
                  style={{ background: theme.colors.primary }}
                  aria-label={`Thème ${theme.name}`}
                />
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 sm:gap-3"
            >
              {isAuthenticated ? (
                <>
                  <Button variant="ghost" size="sm" onClick={() => navigate(`/${currentUser?.linkSlug}`)}>
                    Mon profil
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => navigate('/admin')}>
                    Dashboard
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                    Connexion
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
                    Commencer
                  </Button>
                </>
              )}
            </motion.div>
          </div>
        </div>
      </nav>

      <main id="main-content" className="content-container">
        {/* ─── Hero Section ─── */}
        <section className="pt-28 sm:pt-36 pb-20 sm:pb-28 px-6 relative">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
              {/* Left: Text */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 mb-6">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] animate-pulse" />
                  <span className="text-sm font-medium text-[var(--color-primary)]">Gratuit et open source</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-[1.1] tracking-tight">
                  Tous vos liens,{' '}
                  <span className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] bg-clip-text text-transparent">
                    un seul endroit
                  </span>
                </h1>
                <p className="text-lg text-[var(--color-text-muted)] max-w-xl mb-8 leading-relaxed">
                  Créez votre page de liens personnalisée en quelques minutes.
                  Partagez-la partout, suivez vos stats et engagez votre audience.
                </p>

                <div className="flex flex-col sm:flex-row items-start gap-4 mb-10">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => navigate('/register')}
                  >
                    Créer ma page
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </Button>
                  <Button
                    variant="glass"
                    size="lg"
                    onClick={() => navigate('/demo')}
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" />
                    </svg>
                    Voir la démo
                  </Button>
                </div>

                {/* Social proof */}
                <div className="flex items-center gap-6 flex-wrap" aria-hidden="true">
                  <div className="flex -space-x-2">
                    {['#8A70FF', '#FF8DC6', '#ACFFF2', '#CEFF5D'].map((c, i) => (
                      <div
                        key={i}
                        className="w-8 h-8 rounded-full border-2 border-[var(--color-background)]"
                        style={{ background: c }}
                      />
                    ))}
                  </div>
                  <div className="text-sm">
                    <span className="font-bold text-[var(--color-text)]">1 200+</span>
                    <span className="text-[var(--color-text-muted)]"> pages créées</span>
                  </div>
                  <div className="hidden sm:flex items-center gap-1.5 text-sm text-[var(--color-text-muted)]">
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <svg key={i} className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                      ))}
                    </div>
                    <span className="font-semibold text-[var(--color-text)]">4.9</span>
                  </div>
                </div>
              </motion.div>

              {/* Right: App Mockups */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.7 }}
                className="relative hidden lg:block"
              >
                {/* Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] rounded-full blur-[120px] opacity-15" />

                {/* Dashboard mockup (back, tilted) */}
                <motion.div
                  className="absolute -top-4 -left-4 w-[320px] z-10"
                  initial={{ opacity: 0, rotate: -3, y: 20 }}
                  animate={{ opacity: 1, rotate: -3, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                >
                  <DashboardMockup />
                </motion.div>

                {/* Public page mockup (front, tilted opposite) */}
                <motion.div
                  className="relative left-28 top-12 w-[260px] z-20"
                  initial={{ opacity: 0, rotate: 2, y: 20 }}
                  animate={{ opacity: 1, rotate: 2, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.6 }}
                >
                  <PublicPageMockup />
                </motion.div>
              </motion.div>
            </div>

            {/* Mobile: single mockup visible */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="lg:hidden mt-12 flex justify-center gap-4"
            >
              <div className="w-[200px] flex-shrink-0">
                <PublicPageMockup />
              </div>
              <div className="w-[220px] flex-shrink-0 hidden sm:block">
                <DashboardMockup />
              </div>
            </motion.div>
          </div>
        </section>

        {/* ─── Stats bar ─── */}
        <section className="py-12 px-6 border-y border-white/5">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '1 200+', label: 'Utilisateurs' },
              { value: '15k+', label: 'Liens créés' },
              { value: '250k+', label: 'Clics générés' },
              { value: '99.9%', label: 'Uptime' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-sm text-[var(--color-text-muted)] mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ─── Showcase Section (Dashboard + Public Page) ─── */}
        <section className="py-20 sm:py-28 px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="text-sm font-semibold text-[var(--color-primary)] tracking-wide uppercase mb-3 block">
                Aperçu
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">
                Un dashboard puissant, une page élégante
              </h2>
              <p className="text-[var(--color-text-muted)] text-lg max-w-2xl mx-auto">
                Gérez tout depuis un tableau de bord intuitif. Vos visiteurs voient une page soignée.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
              {/* Dashboard */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <div className="mb-4">
                  <h3 className="text-lg font-semibold mb-1">Dashboard admin</h3>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Statistiques, gestion des liens, personnalisation, tout est centralisé.
                  </p>
                </div>
                <DashboardMockup />
              </motion.div>

              {/* Public page */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <div className="mb-4">
                  <h3 className="text-lg font-semibold mb-1">Page publique</h3>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Votre page de liens personnalisée, prête à être partagée.
                  </p>
                </div>
                <PublicPageMockup />
              </motion.div>
            </div>
          </div>
        </section>

        {/* ─── Features Section ─── */}
        <section className="py-20 sm:py-28 px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="text-sm font-semibold text-[var(--color-primary)] tracking-wide uppercase mb-3 block">
                Fonctionnalités
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">
                Tout ce dont vous avez besoin
              </h2>
              <p className="text-[var(--color-text-muted)] text-lg max-w-2xl mx-auto">
                Des outils puissants pour construire et optimiser votre présence en ligne.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                >
                  <Card glass hover className="h-full group">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 text-[var(--color-primary)] group-hover:scale-110 transition-transform duration-200`}>
                      {feature.icon}
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                    <p className="text-[var(--color-text-muted)] text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── How it works ─── */}
        <section className="py-20 sm:py-28 px-6 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.02] to-transparent" />
          <div className="max-w-4xl mx-auto relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="text-sm font-semibold text-[var(--color-primary)] tracking-wide uppercase mb-3 block">
                Comment ça marche
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">
                Prêt en 3 étapes
              </h2>
              <p className="text-[var(--color-text-muted)] text-lg">
                Simple, rapide et gratuit.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              {/* Connecting line (desktop) */}
              <div className="hidden md:block absolute top-12 left-[20%] right-[20%] h-px bg-gradient-to-r from-[var(--color-primary)]/30 via-[var(--color-secondary)]/30 to-[var(--color-primary)]/30" aria-hidden="true" />

              {steps.map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                  className="text-center relative"
                >
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[var(--color-primary)]/20 to-[var(--color-secondary)]/20 border border-white/10 flex flex-col items-center justify-center mx-auto mb-5 relative">
                    <span className="text-[var(--color-primary)]">{item.icon}</span>
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[var(--color-primary)] text-xs font-bold text-white flex items-center justify-center">
                      {index + 1}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-[var(--color-text-muted)] text-sm leading-relaxed max-w-xs mx-auto">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Testimonials ─── */}
        <section className="py-20 sm:py-28 px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="text-sm font-semibold text-[var(--color-primary)] tracking-wide uppercase mb-3 block">
                Témoignages
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">
                Ils nous font confiance
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t, index) => (
                <motion.div
                  key={t.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card glass className="h-full flex flex-col">
                    <div className="flex gap-1 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <svg key={i} className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                      ))}
                    </div>
                    <p className="text-[var(--color-text-muted)] text-sm leading-relaxed mb-5 flex-1">
                      &laquo; {t.text} &raquo;
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] flex items-center justify-center text-sm font-bold text-white">
                        {t.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{t.name}</p>
                        <p className="text-xs text-[var(--color-text-muted)]">{t.role}</p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── CTA Section ─── */}
        <section className="py-20 sm:py-28 px-6">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <div className="relative rounded-3xl overflow-hidden">
                {/* Gradient background with dark overlay for text contrast */}
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)]" />
                <div className="absolute inset-0 bg-black/40" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.1),transparent_50%)]" />

                <div className="relative text-center p-10 sm:p-16">
                  <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-white tracking-tight">
                    Prêt à commencer ?
                  </h2>
                  <p className="text-white/90 mb-8 max-w-lg mx-auto text-lg">
                    Créez votre page gratuitement en moins de 2 minutes et partagez-la avec le monde.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Button
                      variant="white"
                      size="lg"
                      onClick={() => navigate('/register')}
                    >
                      Créer ma page gratuite
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                      </svg>
                    </Button>
                    <Button
                      variant="glass"
                      size="lg"
                      onClick={() => navigate('/demo')}
                      className="text-white border-white/20 hover:bg-white/10"
                    >
                      Voir la démo
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* ─── Footer ─── */}
      <footer className="py-12 px-6 border-t border-white/5 content-container">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 mb-10">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] flex items-center justify-center">
                  <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-2.06a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.34 8.374" />
                  </svg>
                </div>
                <span className="font-bold text-lg">MediaLink</span>
              </div>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                La plateforme de liens personnalisée pour les créateurs.
              </p>
            </div>

            {/* Produit */}
            <div>
              <h4 className="font-semibold text-sm mb-3">Produit</h4>
              <ul className="space-y-2 text-sm text-[var(--color-text-muted)]">
                <li><button onClick={() => navigate('/demo')} className="hover:text-[var(--color-text)] transition-colors cursor-pointer">Démo</button></li>
                <li><button onClick={() => navigate('/register')} className="hover:text-[var(--color-text)] transition-colors cursor-pointer">S'inscrire</button></li>
                <li><button onClick={() => navigate('/login')} className="hover:text-[var(--color-text)] transition-colors cursor-pointer">Connexion</button></li>
              </ul>
            </div>

            {/* Fonctionnalités */}
            <div>
              <h4 className="font-semibold text-sm mb-3">Fonctionnalités</h4>
              <ul className="space-y-2 text-sm text-[var(--color-text-muted)]">
                <li>Thèmes personnalisés</li>
                <li>Analytics avancés</li>
                <li>Widgets intégrés</li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--color-text-muted)]">
            <p>&copy; {new Date().getFullYear()} MediaLink. Tous droits réservés.</p>
            <p>Fait avec soin pour les créateurs.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
