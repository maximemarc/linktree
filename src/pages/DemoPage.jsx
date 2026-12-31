import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../shared/ui/Button/Button';
import { Card } from '../shared/ui/Card/Card';
import { AnimatedBackground } from '../features/appearance/components/AnimatedBackground';
import { ProfileHeader } from '../features/profile/components/ProfileHeader';
import { LinksList } from '../features/links/components/LinksList';

/**
 * Page démo - Exemple de profil pour les visiteurs
 */
export const DemoPage = () => {
  const navigate = useNavigate();

  // Données de démo
  const demoProfile = {
    displayName: 'Alex Créateur',
    username: 'alexcreator',
    bio: '🎨 Créateur de contenu | 📸 Photographe | 🌍 Voyageur\nToujours à la recherche de nouvelles aventures !',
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
      title: '📸 Mon Portfolio',
      url: 'https://example.com/portfolio',
      type: 'website',
      icon: '📸',
      active: true,
      pinned: true,
      clicks: 1250
    },
    {
      id: '2',
      title: '📺 Ma Chaîne YouTube',
      url: 'https://youtube.com',
      type: 'youtube',
      icon: '📺',
      active: true,
      clicks: 3400
    },
    {
      id: '3',
      title: '🐦 Me suivre sur Twitter',
      url: 'https://twitter.com',
      type: 'twitter',
      icon: '🐦',
      active: true,
      clicks: 890
    },
    {
      id: '4',
      title: '📷 Instagram',
      url: 'https://instagram.com',
      type: 'instagram',
      icon: '📷',
      active: true,
      clicks: 2100
    },
    {
      id: '5',
      title: '💌 Newsletter',
      url: 'https://example.com/newsletter',
      type: 'email',
      icon: '💌',
      active: true,
      clicks: 450
    }
  ];

  const handleLinkClick = (link) => {
    // Ne pas ouvrir les liens en mode démo
    // Juste montrer une notification
    alert(`En mode réel, ce lien ouvrirait : ${link.url}`);
  };

  return (
    <div className="min-h-screen relative">
      {/* Arrière-plan animé */}
      <AnimatedBackground 
        type="particles"
        theme={demoProfile.theme}
      />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[var(--color-background)]/80 backdrop-blur-lg border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] bg-clip-text text-transparent"
          >
            🔗 Linktree
          </motion.div>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/')}>
              ← Retour
            </Button>
            <Button variant="primary" onClick={() => navigate('/register')}>
              Créer mon compte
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
          {/* Badge Démo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-40"
          >
            <span className="px-4 py-2 rounded-full bg-[var(--color-primary)]/20 border border-[var(--color-primary)]/30 text-sm font-medium">
              👋 Mode Démo
            </span>
          </motion.div>

          {/* En-tête du profil */}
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
                  Commencer gratuitement 🚀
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
              Fait avec ❤️ via{' '}
              <a 
                href="/" 
                className="hover:underline"
                style={{ color: 'var(--color-primary)' }}
              >
                Linktree
              </a>
            </p>
          </motion.footer>
        </motion.div>
      </div>
    </div>
  );
};
