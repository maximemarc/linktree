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
import { useScheduledLinks } from '../core/hooks/useScheduledLinks';
import { useAdvancedAnalytics } from '../core/hooks/useAdvancedAnalytics';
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

  const { trackSession, trackLinkClick } = useAdvancedAnalytics();

  const [isLoading, setIsLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const viewsTracked = useRef(false);
  
  // Hook pour filtrer les liens programmés
  const { filterVisibleLinks } = useScheduledLinks();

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
  
  // Filtrer les liens selon leur planning (scheduling)
  // Les propriétaires voient tous les liens, les visiteurs uniquement ceux visibles
  const rawLinks = isOwner ? localLinks : (userLinks?.length > 0 ? userLinks : localLinks);
  const displayLinks = isOwner ? rawLinks : filterVisibleLinks(rawLinks);
  const displayWidgets = isOwner ? localProfile.widgets : (userProfile?.widgets || []);
  const displayWidgetConfigs = isOwner ? (localProfile.widgetConfigs || {}) : (userProfile?.widgetConfigs || {});

  // SEO data
  const seoTitle = displayProfile?.seo?.title || displayProfile?.displayName || 'Mon MediaLink';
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
  // Ne pas tracker si on est dans l'iframe de preview
  useEffect(() => {
    const isPreview = new URLSearchParams(window.location.search).has('preview');
    if (!isLoading && linkSlug && !viewsTracked.current && !isPreview) {
      viewsTracked.current = true;

      // Utiliser setTimeout pour éviter les problèmes de synchronisation
      setTimeout(() => {
        // Analytics avancées (device, browser, OS, referrer, location…)
        trackSession({ page: `/${linkSlug}` });

        if (userExists()) {
          incrementUserViews();
        } else {
          incrementLocalViews();
        }
      }, 0);
    }
  }, [isLoading, linkSlug]); // Dépendances minimales

  // Gestion du clic sur un lien
  // La navigation est gérée nativement par le <a> dans LinkCard
  // (pas de window.open ni e.preventDefault, pour que les Universal Links
  // iOS et App Links Android fonctionnent dans les navigateurs in-app).
  const handleLinkClick = (link) => {
    // Analytics avancées (synchrone, s'exécute avant la navigation)
    trackLinkClick(link.id, link.title, link.url);

    if (linkSlug && userExists()) {
      // Logique pour les données utilisateur (à implémenter)
    } else {
      incrementLocalClicks(link.id);
    }
  };

  // Page en cours de chargement
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)]" role="status" aria-label="Chargement">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin w-8 h-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
          <span className="sr-only">Chargement en cours...</span>
        </div>
      </div>
    );
  }

  // 404 : le slug ne correspond à aucun utilisateur et le visiteur n'est pas le propriétaire
  if (!isOwner && !userExists()) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--color-background)]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <Card glass className="p-8">
            <div className="w-20 h-20 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-[var(--color-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold mb-2">404</h1>
            <h2 className="text-xl font-semibold mb-3">Page introuvable</h2>
            <p className="text-[var(--color-text-muted)] mb-8">
              Le lien <span className="font-mono text-[var(--color-primary)]">/{linkSlug}</span> n'existe pas ou a été supprimé.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button variant="primary" onClick={() => navigate('/')}>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
                </svg>
                Accueil
              </Button>
              <Button variant="ghost" onClick={() => navigate('/register')}>
                Créer ma page
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Button>
            </div>
          </Card>

          <footer className="mt-8 text-xs text-[var(--color-text-muted)]">
            <p>&copy; {new Date().getFullYear()} MediaLink. Tous droits réservés.</p>
          </footer>
        </motion.div>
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

        {/* JSON-LD ProfilePage */}
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          name: seoTitle,
          description: seoDescription,
          url: `${window.location.origin}/${linkSlug}`,
          mainEntity: {
            '@type': 'Person',
            name: displayProfile?.displayName || linkSlug,
            description: displayProfile?.bio || ''
          }
        })}</script>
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
                aria-label="Aller au tableau de bord administrateur"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 010-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Admin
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
          <WidgetsRenderer
            widgets={displayWidgets}
            widgetConfigs={displayWidgetConfigs}
          />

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
    </div>
  );
};
