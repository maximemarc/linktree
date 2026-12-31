import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../shared/ui/Button/Button';
import { Card } from '../shared/ui/Card/Card';
import { useAuth } from '../core/context/AuthContext';

/**
 * Landing Page - Page d'accueil pour les visiteurs
 */
export const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, currentUser } = useAuth();

  const features = [
    {
      icon: '🔗',
      title: 'Tous vos liens',
      description: 'Regroupez tous vos liens importants en un seul endroit partageable.'
    },
    {
      icon: '🎨',
      title: 'Personnalisable',
      description: 'Choisissez parmi de nombreux thèmes et personnalisez votre page.'
    },
    {
      icon: '📊',
      title: 'Statistiques',
      description: 'Suivez les vues et les clics sur vos liens en temps réel.'
    },
    {
      icon: '🎮',
      title: 'Gamification',
      description: 'Gagnez des XP, débloquez des badges et montez de niveau.'
    },
    {
      icon: '🧩',
      title: 'Widgets',
      description: 'Ajoutez Spotify, YouTube, Calendrier et plus encore.'
    },
    {
      icon: '📱',
      title: 'Responsive',
      description: 'Votre page s\'adapte parfaitement à tous les appareils.'
    }
  ];

  const steps = [
    { step: '1', title: 'Inscrivez-vous', desc: 'Créez votre compte en quelques secondes' },
    { step: '2', title: 'Personnalisez', desc: 'Ajoutez vos liens et choisissez un thème' },
    { step: '3', title: 'Partagez', desc: 'Diffusez votre lien personnalisé partout' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--color-background)] to-[var(--color-surface)]">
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
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            {isAuthenticated ? (
              <>
                <Button variant="ghost" onClick={() => navigate(`/${currentUser?.linkSlug}`)}>
                  Mon profil
                </Button>
                <Button variant="primary" onClick={() => navigate('/admin')}>
                  Dashboard
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" onClick={() => navigate('/login')}>
                  Connexion
                </Button>
                <Button variant="primary" onClick={() => navigate('/register')}>
                  S'inscrire
                </Button>
              </>
            )}
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Tous vos liens<br />
              <span className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] bg-clip-text text-transparent">
                en un seul endroit
              </span>
            </h1>
            <p className="text-xl text-[var(--color-text-muted)] max-w-2xl mx-auto mb-10">
              Créez votre page de liens personnalisée en quelques minutes. 
              Partagez-la partout et suivez vos statistiques.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                variant="primary" 
                size="lg" 
                onClick={() => navigate('/register')}
                className="text-lg px-8"
              >
                Commencer gratuitement 🚀
              </Button>
              <Button 
                variant="ghost" 
                size="lg"
                onClick={() => navigate('/demo')}
              >
                Voir une démo 👀
              </Button>
            </div>
          </motion.div>

          {/* Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-16 relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] rounded-3xl blur-3xl opacity-20" />
            <Card glass className="relative max-w-md mx-auto p-8">
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] mb-4" />
                <div className="h-4 w-32 bg-white/10 rounded mb-2" />
                <div className="h-3 w-48 bg-white/5 rounded mb-6" />
                
                <div className="w-full space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-12 bg-white/5 rounded-xl" />
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-[var(--color-text-muted)]">
              Des fonctionnalités puissantes pour votre présence en ligne
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card glass hover className="h-full">
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-[var(--color-text-muted)] text-sm">
                    {feature.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 bg-white/5">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Comment ça marche ?
            </h2>
            <p className="text-[var(--color-text-muted)]">
              Trois étapes simples pour créer votre page
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-[var(--color-text-muted)] text-sm">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <Card glass className="text-center p-12 bg-gradient-to-br from-[var(--color-primary)]/20 to-[var(--color-secondary)]/20">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Prêt à commencer ?
              </h2>
              <p className="text-[var(--color-text-muted)] mb-8 max-w-lg mx-auto">
                Créez votre compte gratuitement et commencez à partager vos liens avec le monde.
              </p>
              <Button 
                variant="primary" 
                size="lg"
                onClick={() => navigate('/register')}
              >
                Créer ma page gratuite 🚀
              </Button>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto text-center text-[var(--color-text-muted)] text-sm">
          <p>© 2025 Linktree Clone. Fait avec ❤️</p>
        </div>
      </footer>
    </div>
  );
};
