import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../shared/ui/Button/Button';
import { Card } from '../shared/ui/Card/Card';
import { AnimatedBackground } from '../features/appearance/components/AnimatedBackground';
import { ProfileHeader } from '../features/profile/components/ProfileHeader';
import { LinksList } from '../features/links/components/LinksList';

/**
 * Page demo - Exemple de profil pour les visiteurs
 */
export const DemoPage = () => {
  const navigate = useNavigate();
  const [toast, setToast] = useState(null);

  // Données de demo
  const demoProfile = {
    displayName: 'Alex Créateur',
    username: 'alexcreator',
    bio: 'Créateur de contenu | Photographe | Voyageur\nToujours à la recherche de nouvelles aventures !',
    avatar: null,
    banner: null,
    theme: {
      preset: 'neon',
      backgroundType: 'particles',
      primaryColor: '#8A70FF',
      secondaryColor: '#FF6B9D'
    },
    layout: {
      type: 'list',
      showStats: true,
      animations: true
    }
  };

  const demoLinks = [
    {
      id: '1',
      title: 'Mon Portfolio',
      url: 'https://example.com/portfolio',
      type: 'website',
      icon: null,
      active: true,
      pinned: true,
      clicks: 1250,
      color: '#8A70FF'
    },
    {
      id: '2',
      title: 'Ma Chaîne YouTube',
      url: 'https://youtube.com',
      type: 'youtube',
      icon: null,
      active: true,
      clicks: 3400,
      color: '#FF3F2A'
    },
    {
      id: '3',
      title: 'Me suivre sur X',
      url: 'https://x.com',
      type: 'twitter',
      icon: null,
      active: true,
      clicks: 890,
      color: '#1DA1F2'
    },
    {
      id: '4',
      title: 'Instagram',
      url: 'https://instagram.com',
      type: 'instagram',
      icon: null,
      active: true,
      clicks: 2100,
      color: '#E1306C'
    },
    {
      id: '5',
      title: 'Newsletter',
      url: 'https://example.com/newsletter',
      type: 'email',
      icon: null,
      active: true,
      clicks: 450,
      color: '#ACFFF2'
    }
  ];

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2500);
  };

  const handleLinkClick = (link) => {
    // En mode demo, montrer un toast au lieu d'ouvrir le lien
    showToast(`Ce lien ouvrirait : ${link.url}`);
  };

  return (
    <div className="min-h-screen relative">
      <Helmet>
        <title>Démo - MediaLink</title>
        <meta name="description" content="Découvrez MediaLink en action avec cette page de démonstration interactive." />
      </Helmet>

      {/* Arrière-plan animé */}
      <AnimatedBackground
        type="particles"
        theme={demoProfile.theme}
      />

      {/* Navigation */}
      <nav className="fixed top-4 left-4 right-4 z-50 glass-card rounded-2xl" aria-label="Navigation demo">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2.5"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] flex items-center justify-center">
              <svg className="w-4.5 h-4.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-2.06a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.34 8.374" />
              </svg>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] bg-clip-text text-transparent">
              MediaLink
            </span>
          </motion.div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              Retour
            </Button>
            <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
              Creer mon compte
            </Button>
          </div>
        </div>
      </nav>

      {/* Contenu principal */}
      <div className="content-container min-h-screen flex items-center justify-center p-6 pt-24">
        <motion.div
          className="w-full max-w-2xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Badge Demo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-40"
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-primary)]/20 border border-[var(--color-primary)]/30 text-sm font-medium">
              <svg className="w-4 h-4 text-[var(--color-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Mode Démo
            </span>
          </motion.div>

          {/* En-tete du profil */}
          <ProfileHeader profile={demoProfile} />

          {/* Liste des liens */}
          <LinksList
            links={demoLinks}
            layout="list"
            onLinkClick={handleLinkClick}
            showStats={false}
          />

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8"
          >
            <Card glass className="text-center p-6 bg-gradient-to-r from-[var(--color-primary)]/10 to-[var(--color-secondary)]/10">
              <p className="mb-4 text-[var(--color-text-muted)]">
                Vous aussi, créez votre page de liens en quelques minutes !
              </p>
              <div className="flex justify-center gap-3">
                <Button variant="primary" onClick={() => navigate('/register')}>
                  Commencer gratuitement
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </Button>
              </div>
            </Card>
          </motion.div>

          {/* Footer */}
          <motion.footer
            className="text-center mt-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
              Fait avec soin via{' '}
              <a
                href="/"
                className="hover:underline"
                style={{ color: 'var(--color-primary)' }}
              >
                MediaLink
              </a>
            </p>
          </motion.footer>
        </motion.div>
      </div>

      {/* Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-6 left-1/2 z-50 px-5 py-3 rounded-xl glass-card shadow-2xl text-sm font-medium max-w-sm text-center"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
