import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { AnimatedBackground } from '../features/appearance/components/AnimatedBackground';
import { ProfileHeader } from '../features/profile/components/ProfileHeader';
import { LinksList } from '../features/links/components/LinksList';
import { WidgetsRenderer } from '../features/widgets/components/WidgetsRenderer';
import { HeatmapCollector } from '../features/analytics/components';
import { useAuth } from '../core/context/AuthContext';
import { useProfile } from '../core/hooks/useProfile';
import { useLinks } from '../core/hooks/useLinks';
import { useUserData } from '../core/hooks/useUserData';
import { Button } from '../shared/ui/Button/Button';
import { Card } from '../shared/ui/Card/Card';

/**
 * Page publique - Vue du visiteur
 * Affiche le profil et les liens d'un utilisateur via son lien personnalisé
 */
export const PublicPage = () => {
  const { linkSlug } = useParams();
  const navigate = useNavigate();
  const { currentUser, isAuthenticated } = useAuth();
  const { profile: localProfile, incrementViews: incrementLocalViews } = useProfile();
  const { sortedLinks: localLinks, incrementClicks: incrementLocalClicks } = useLinks();
  const { 
    userProfile, 
    userLinks, 
    incrementUserViews,
    userExists 
  } = useUserData(linkSlug);

  const [isLoading, setIsLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const viewsTracked = useRef(false);

  // Déterminer si l'utilisateur est le propriétaire
  useEffect(() => {
    if (isAuthenticated && currentUser?.linkSlug && currentUser.linkSlug === linkSlug) {
      setIsOwner(true);
    } else {
      setIsOwner(false);
    }
  }, [isAuthenticated, currentUser, linkSlug]);

  // Déterminer quel profil et liens afficher
  // Si propriétaire: utiliser localProfile (temps réel)
  // Si visiteur: utiliser userProfile
  const displayProfile = isOwner ? localProfile : (userProfile || localProfile);
  const displayLinks = isOwner ? localLinks : (userLinks?.length > 0 ? userLinks : localLinks);
  const displayWidgets = isOwner ? localProfile.widgets : (userProfile?.widgets || []);

  // SEO data
  const seoTitle = displayProfile?.seo?.title || displayProfile?.displayName || 'Mon Linktree';
  const seoDescription = displayProfile?.seo?.description || displayProfile?.bio || 'Retrouvez tous mes liens importants !';
  const seoImage = displayProfile?.seo?.image || displayProfile?.avatar;
  const seoFavicon = displayProfile?.seo?.favicon;

  useEffect(() => {
    // Simuler un chargement
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  // Track la vue au chargement - UNE SEULE FOIS
  useEffect(() => {
    if (!isLoading && linkSlug && !viewsTracked.current) {
      viewsTracked.current = true;
      
      // Utiliser setTimeout pour éviter les problèmes de synchronisation
      setTimeout(() => {
        if (userExists()) {
          incrementUserViews();
        } else {
          // Fallback sur le stockage local
          incrementLocalViews();
        }
      }, 0);
    }
  }, [isLoading, linkSlug]); // Dépendances minimales

  // Gestion du clic sur un lien
  const handleLinkClick = (link) => {
    if (linkSlug && userExists()) {
      // Logique pour les données utilisateur (à implémenter)
    } else {
      incrementLocalClicks(link.id);
    }
    window.open(link.url, '_blank', 'noopener,noreferrer');
  };

  // Page en cours de chargement
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)]">
        <div className="animate-spin w-8 h-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  // Si aucun profil n'est trouvé (ni utilisateur ni local)
  if (!displayProfile || (!displayProfile.displayName && !displayProfile.username)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--color-background)]">
        <Card glass className="text-center p-8 max-w-md">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold mb-2">Page non trouvée</h1>
          <p className="text-[var(--color-text-muted)] mb-6">
            Ce lien n'existe pas ou a été supprimé.
          </p>
          <Button variant="primary" onClick={() => navigate('/')}>
            Retour à l'accueil
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        {seoImage && <meta property="og:image" content={seoImage} />}
        
        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:title" content={seoTitle} />
        <meta property="twitter:description" content={seoDescription} />
        {seoImage && <meta property="twitter:image" content={seoImage} />}
        
        {/* Favicon */}
        {seoFavicon && <link rel="icon" href={seoFavicon} />}
      </Helmet>

      {/* Collecteur de heatmap */}
      <HeatmapCollector enabled={true} />
      
      {/* Arrière-plan animé */}
      <AnimatedBackground 
        type={displayProfile.theme?.backgroundType || 'particles'}
        theme={displayProfile.theme}
      />

      {/* Contenu principal */}
      <div className="content-container min-h-screen flex items-center justify-center p-6">
        <motion.div 
          className="w-full max-w-2xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Bouton admin si propriétaire */}
          {isOwner && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="fixed top-4 right-4 z-50"
            >
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/admin')}
                className="shadow-lg"
              >
                ⚙️ Admin
              </Button>
            </motion.div>
          )}

          {/* En-tête du profil */}
          <ProfileHeader profile={displayProfile} />

          {/* Liste des liens */}
          <LinksList 
            links={displayLinks}
            layout={displayProfile.layout?.type || 'list'}
            onLinkClick={handleLinkClick}
            showStats={false}
          />

          {/* Widgets */}
          <WidgetsRenderer widgets={displayWidgets} />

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
