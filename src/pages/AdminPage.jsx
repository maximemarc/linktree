import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card } from '../shared/ui/Card/Card';
import { Button } from '../shared/ui/Button/Button';
import { Input } from '../shared/ui/Input/Input';
import { useProfile } from '../core/hooks/useProfile';
import { useLinks } from '../core/hooks/useLinks';
import { useAnalytics } from '../core/hooks/useAnalytics';
import { usePWA } from '../core/hooks/usePWA';
import { useAuth } from '../core/context/AuthContext';
import { useGamification, XP_REWARDS } from '../core/hooks/useGamification';
import { abbreviateNumber } from '../core/utils/helpers';
import { LevelBadge } from '../features/gamification/components/LevelBadge';
import { BadgesShowcase } from '../features/gamification/components/BadgesShowcase';
import { XpNotification } from '../features/gamification/components/XpNotification';

/**
 * Page d'administration - Dashboard
 */
export const AdminPage = () => {
  const navigate = useNavigate();
  const { profile } = useProfile();
  const { stats: linkStats, sortedLinks } = useLinks();
  const { stats: analyticsStats } = useAnalytics();
  const { isInstallable, isInstalled, isOnline, installApp } = usePWA();
  const { currentUser, logout, getPublicUrl, updateCustomLink, isLinkAvailable } = useAuth();
  
  const {
    xp,
    level,
    title,
    color,
    xpToNextLevel,
    progress,
    unlockedBadges,
    streaks,
    checkDailyLogin,
    checkBadgeConditions,
    addXP,
  } = useGamification();

  const [xpNotification, setXpNotification] = useState(null);
  const hasCheckedLogin = useRef(false);
  const hasCheckedBadges = useRef(false);
  const [showLinkEdit, setShowLinkEdit] = useState(false);
  const [newLinkSlug, setNewLinkSlug] = useState('');
  const [linkError, setLinkError] = useState('');
  const [linkSuccess, setLinkSuccess] = useState('');

  // Vérifier la connexion quotidienne UNE SEULE FOIS au chargement
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (hasCheckedLogin.current) return;
    hasCheckedLogin.current = true;
    
    const loginResult = checkDailyLogin();
    if (loginResult.isNewDay) {
      setXpNotification({
        amount: XP_REWARDS.DAILY_LOGIN.amount + (loginResult.streakBonus || 0),
        reason: `Connexion quotidienne${loginResult.streak > 1 ? ` • Série de ${loginResult.streak} jours 🔥` : ''}`
      });
    }
  }, []); // Pas de dépendances - exécution unique au montage

  // Vérifier les conditions de badges UNE SEULE FOIS au chargement
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (hasCheckedBadges.current) return;
    hasCheckedBadges.current = true;

    const newBadges = checkBadgeConditions({
      linkCount: linkStats.total,
      views: profile.views || 0,
    });

    if (newBadges.length > 0) {
      // Afficher une notification pour le premier badge débloqué
      const badge = newBadges[0];
      if (badge.badge) {
        setTimeout(() => {
          setXpNotification({
            amount: badge.xpReward,
            reason: `Badge débloqué : ${badge.badge.name} ${badge.badge.icon}`
          });
        }, 1500);
      }
    }
  }, []); // Pas de dépendances - exécution unique au montage

  const stats = [
    { 
      label: 'Liens actifs', 
      value: linkStats.active, 
      total: linkStats.total,
      icon: '🔗',
      color: 'var(--color-primary)'
    },
    { 
      label: 'Clicks totaux', 
      value: abbreviateNumber(linkStats.totalClicks),
      icon: '👆',
      color: 'var(--color-secondary)'
    },
    { 
      label: 'Vues du profil', 
      value: abbreviateNumber(profile.views || 0),
      icon: '👁️',
      color: 'var(--color-accent)'
    },
    { 
      label: 'Taux de conversion', 
      value: `${analyticsStats.ctr}%`,
      icon: '📊',
      color: 'var(--color-primary)'
    }
  ];

  const actions = [
    {
      title: '📝 Profil',
      description: 'Modifiez votre photo, bio et informations',
      onClick: () => navigate('/admin/edit/profile'),
      color: 'var(--color-primary)'
    },
    {
      title: '🔗 Liens',
      description: 'Ajoutez, modifiez ou réorganisez vos liens',
      onClick: () => navigate('/admin/edit/links'),
      color: 'var(--color-secondary)'
    },
    {
      title: '🎨 Apparence',
      description: 'Personnalisez les couleurs et le style',
      onClick: () => navigate('/admin/edit/appearance'),
      color: 'var(--color-accent)'
    },
    {
      title: '🧩 Widgets',
      description: 'Ajoutez Spotify, YouTube, calendrier...',
      onClick: () => navigate('/admin/edit/widgets'),
      color: 'var(--color-primary)'
    },
    {
      title: '🔍 SEO',
      description: 'Optimisez votre référencement',
      onClick: () => navigate('/admin/edit/seo'),
      color: 'var(--color-secondary)'
    },
    {
      title: '📈 Statistiques',
      description: 'Analysez vos vues et clicks',
      onClick: () => navigate('/admin/analytics'),
      color: 'var(--color-accent)'
    },
    {
      title: '⚙️ Paramètres',
      description: 'Export, import et configuration',
      onClick: () => navigate('/admin/settings'),
      color: 'var(--color-text-muted)'
    },
    {
      title: '👁️ Aperçu',
      description: 'Voir ma page publique',
      onClick: () => window.open(getPublicUrl(), '_blank'),
      color: 'var(--color-text-muted)'
    }
  ];

  return (
    <div className="min-h-screen p-6" style={{ background: 'var(--color-background)' }}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex items-start justify-between flex-wrap gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
              Dashboard
            </h1>
            <p style={{ color: 'var(--color-text-muted)' }}>
              Gérez votre page de liens
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={logout}>
            🚪 Déconnexion
          </Button>
        </motion.div>

        {/* URL de la page publique */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Card glass className="bg-gradient-to-r from-[var(--color-primary)]/10 to-[var(--color-secondary)]/10">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="text-sm text-[var(--color-text-muted)] mb-1">
                  Votre lien public
                </p>
                <a 
                  href={getPublicUrl()} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="font-mono text-[var(--color-primary)] hover:underline"
                >
                  {window.location.origin}{getPublicUrl()}
                </a>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}${getPublicUrl()}`);
                    setXpNotification({ amount: 5, reason: 'Lien copié ! 📋' });
                  }}
                >
                  📋 Copier
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setShowLinkEdit(!showLinkEdit);
                    setNewLinkSlug(currentUser?.linkSlug || '');
                    setLinkError('');
                    setLinkSuccess('');
                  }}
                >
                  ✏️ Modifier
                </Button>
              </div>
            </div>

            {/* Formulaire de modification du lien */}
            {showLinkEdit && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4 pt-4 border-t border-white/10"
              >
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <Input
                      label="Nouveau lien"
                      value={newLinkSlug}
                      onChange={(e) => {
                        setNewLinkSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                        setLinkError('');
                        setLinkSuccess('');
                      }}
                      helper={`${window.location.origin}/`}
                      placeholder="mon-lien-personnalise"
                    />
                  </div>
                  <Button
                    variant="primary"
                    onClick={() => {
                      if (newLinkSlug === currentUser?.linkSlug) {
                        setShowLinkEdit(false);
                        return;
                      }
                      if (newLinkSlug.length < 3) {
                        setLinkError('Minimum 3 caractères');
                        return;
                      }
                      if (!isLinkAvailable(newLinkSlug)) {
                        setLinkError('Ce lien est déjà utilisé');
                        return;
                      }
                      const result = updateCustomLink(newLinkSlug);
                      if (result.success) {
                        setLinkSuccess('Lien mis à jour !');
                        setTimeout(() => setShowLinkEdit(false), 1500);
                      } else {
                        setLinkError(result.error);
                      }
                    }}
                  >
                    Sauvegarder
                  </Button>
                </div>
                {linkError && (
                  <p className="text-red-400 text-sm mt-2">{linkError}</p>
                )}
                {linkSuccess && (
                  <p className="text-green-400 text-sm mt-2">{linkSuccess}</p>
                )}
              </motion.div>
            )}
          </Card>
        </motion.div>

        {/* Gamification - Level Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-6"
        >
          <LevelBadge
            level={level}
            title={title}
            xp={xp}
            xpToNext={xpToNextLevel}
            progress={progress}
            streak={streaks.daily}
            color={color}
          />
        </motion.div>

        {/* Stats rapides */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          {stats.map((stat, index) => (
            <Card key={index} glass>
              <div className="text-2xl mb-2">{stat.icon}</div>
              <div className="text-2xl font-bold" style={{ color: stat.color }}>
                {stat.value}
              </div>
              <div className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                {stat.label}
                {stat.total !== undefined && ` (${stat.total} total)`}
              </div>
            </Card>
          ))}
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8"
        >
          {actions.map((action, index) => (
            <Card
              key={index}
              glass
              hover
              clickable
              onClick={action.onClick}
            >
              <h3 
                className="text-xl font-semibold mb-2"
                style={{ color: action.color }}
              >
                {action.title}
              </h3>
              <p style={{ color: 'var(--color-text-muted)' }}>
                {action.description}
              </p>
            </Card>
          ))}
        </motion.div>

        {/* Badges Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mb-8"
        >
          <BadgesShowcase unlockedBadges={unlockedBadges} />
        </motion.div>

        {/* Bouton installer PWA */}
        {isInstallable && !isInstalled && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Card glass className="bg-gradient-to-r from-[var(--color-primary)]/20 to-[var(--color-secondary)]/20">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <span className="text-3xl">📱</span>
                  <div>
                    <h3 className="font-semibold">Installer l'application</h3>
                    <p className="text-sm text-[var(--color-text-muted)]">
                      Accédez à votre Linktree rapidement depuis votre écran d'accueil
                    </p>
                  </div>
                </div>
                <Button variant="primary" onClick={installApp}>
                  📲 Installer
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Statut en ligne */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center gap-2 text-sm text-[var(--color-text-muted)]"
        >
          <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
          {isOnline ? 'En ligne' : 'Hors ligne'}
        </motion.div>

        {/* Bouton retour */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-4 text-center"
        >
          <Button variant="ghost" onClick={() => navigate('/')}>
            ← Retour à la page publique
          </Button>
        </motion.div>
      </div>

      {/* Notification XP */}
      <XpNotification
        show={!!xpNotification}
        amount={xpNotification?.amount}
        reason={xpNotification?.reason}
        onComplete={() => setXpNotification(null)}
      />
    </div>
  );
};
