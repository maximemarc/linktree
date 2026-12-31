import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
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

/* ─── SVG Icon Components ─── */
const IconLink = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-2.06a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.34 8.374" />
  </svg>
);

const IconCursor = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zM12 2.25V4.5m5.834.166l-1.591 1.591M20.25 10.5H18M7.757 14.743l-1.59 1.59M6 10.5H3.75m4.007-4.243l-1.59-1.59" />
  </svg>
);

const IconEye = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const IconChart = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
  </svg>
);

const IconUser = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);

const IconPalette = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" />
  </svg>
);

const IconPuzzle = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 6.087c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.036-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959v0a.64.64 0 01-.657.643 48.491 48.491 0 01-4.163-.3c.186 1.613.598 3.16 1.21 4.607m6.36-6.95c0 .355-.186.676-.401.959a1.647 1.647 0 00-.349 1.003c0 1.035 1.007 1.875 2.25 1.875s2.25-.84 2.25-1.875c0-.369-.128-.713-.349-1.003-.215-.283-.401-.604-.401-.959v0c.017-.349.307-.634.657-.643a48.38 48.38 0 014.163.3c-.186-1.613-.598-3.16-1.21-4.607M12 12.75c-2.472 0-4.9.184-7.274.54a48.11 48.11 0 017.274-7.04 48.11 48.11 0 017.274 7.04A49.09 49.09 0 0012 12.75z" />
  </svg>
);

const IconSearch = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
  </svg>
);

const IconTrending = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
  </svg>
);

const IconCog = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 010-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const IconLogout = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
  </svg>
);

const IconClipboard = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
  </svg>
);

const IconPencil = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
  </svg>
);

const IconDevice = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
  </svg>
);

const IconDownload = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
  </svg>
);

const IconExternalLink = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
  </svg>
);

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
        reason: `Connexion quotidienne${loginResult.streak > 1 ? ` • Série de ${loginResult.streak} jours` : ''}`
      });
    }
  }, []);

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
  }, []);

  const stats = [
    {
      label: 'Liens actifs',
      value: linkStats.active,
      total: linkStats.total,
      icon: <IconLink className="w-6 h-6" />,
      color: 'var(--color-primary)',
      gradient: 'from-violet-500/20 to-fuchsia-500/20'
    },
    {
      label: 'Clics totaux',
      value: abbreviateNumber(linkStats.totalClicks),
      icon: <IconCursor className="w-6 h-6" />,
      color: 'var(--color-secondary)',
      gradient: 'from-cyan-500/20 to-blue-500/20'
    },
    {
      label: 'Vues du profil',
      value: abbreviateNumber(profile.views || 0),
      icon: <IconEye className="w-6 h-6" />,
      color: 'var(--color-accent)',
      gradient: 'from-emerald-500/20 to-teal-500/20'
    },
    {
      label: 'Taux de conversion',
      value: `${analyticsStats.ctr}%`,
      icon: <IconChart className="w-6 h-6" />,
      color: 'var(--color-primary)',
      gradient: 'from-amber-500/20 to-orange-500/20'
    }
  ];

  const actions = [
    {
      title: 'Profil',
      description: 'Modifiez votre photo, bio et informations',
      onClick: () => navigate('/admin/edit/profile'),
      icon: <IconUser className="w-6 h-6" />,
      color: 'var(--color-primary)'
    },
    {
      title: 'Liens',
      description: 'Ajoutez, modifiez ou réorganisez vos liens',
      onClick: () => navigate('/admin/edit/links'),
      icon: <IconLink className="w-6 h-6" />,
      color: 'var(--color-secondary)'
    },
    {
      title: 'Apparence',
      description: 'Personnalisez les couleurs et le style',
      onClick: () => navigate('/admin/edit/appearance'),
      icon: <IconPalette className="w-6 h-6" />,
      color: 'var(--color-accent)'
    },
    {
      title: 'Widgets',
      description: 'Ajoutez Spotify, YouTube, calendrier...',
      onClick: () => navigate('/admin/edit/widgets'),
      icon: <IconPuzzle className="w-6 h-6" />,
      color: 'var(--color-primary)'
    },
    {
      title: 'SEO',
      description: 'Optimisez votre référencement',
      onClick: () => navigate('/admin/edit/seo'),
      icon: <IconSearch className="w-6 h-6" />,
      color: 'var(--color-secondary)'
    },
    {
      title: 'Statistiques',
      description: 'Analysez vos vues et clics',
      onClick: () => navigate('/admin/analytics'),
      icon: <IconTrending className="w-6 h-6" />,
      color: 'var(--color-accent)'
    },
    {
      title: 'Paramètres',
      description: 'Export, import et configuration',
      onClick: () => navigate('/admin/settings'),
      icon: <IconCog className="w-6 h-6" />,
      color: 'var(--color-text-muted)'
    },
    {
      title: 'Aperçu',
      description: 'Voir ma page publique',
      onClick: () => window.open(getPublicUrl(), '_blank'),
      icon: <IconExternalLink className="w-6 h-6" />,
      color: 'var(--color-text-muted)'
    }
  ];

  return (
    <div className="min-h-screen p-4 sm:p-6" style={{ background: 'var(--color-background)' }}>
      <Helmet>
        <title>Dashboard - MediaLink</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 sm:mb-8 flex items-start justify-between flex-wrap gap-3 sm:gap-4"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2" style={{ color: 'var(--color-text)' }}>
              Dashboard
            </h1>
            <p className="text-sm sm:text-base" style={{ color: 'var(--color-text-muted)' }}>
              Gérez votre page de liens
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={logout}>
            <IconLogout className="w-4 h-4" />
            <span className="hidden sm:inline">Déconnexion</span>
          </Button>
        </motion.div>

        {/* URL de la page publique */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Card glass className="bg-gradient-to-r from-[var(--color-primary)]/10 to-[var(--color-secondary)]/10">
            <div className="flex items-center justify-between flex-wrap gap-3 sm:gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-[var(--color-text-muted)] mb-1">
                  Votre lien public
                </p>
                <a
                  href={getPublicUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm sm:text-base text-[var(--color-primary)] hover:underline truncate block"
                >
                  {window.location.origin}{getPublicUrl()}
                </a>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}${getPublicUrl()}`);
                    setXpNotification({ amount: 5, reason: 'Lien copié !' });
                  }}
                >
                  <IconClipboard className="w-4 h-4" />
                  <span className="hidden sm:inline">Copier</span>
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
                  <IconPencil className="w-4 h-4" />
                  <span className="hidden sm:inline">Modifier</span>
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
          className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8"
        >
          {stats.map((stat, index) => (
            <Card key={index} glass>
              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center mb-2 sm:mb-3`} style={{ color: stat.color }}>
                {stat.icon}
              </div>
              <div className="text-xl sm:text-2xl font-bold" style={{ color: stat.color }}>
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm" style={{ color: 'var(--color-text-muted)' }}>
                {stat.label}
                {stat.total !== undefined && (
                  <span className="hidden sm:inline"> ({stat.total} total)</span>
                )}
              </div>
            </Card>
          ))}
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8"
        >
          {actions.map((action, index) => (
            <Card
              key={index}
              glass
              hover
              clickable
              onClick={action.onClick}
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ color: action.color, backgroundColor: `color-mix(in srgb, ${action.color} 15%, transparent)` }}
                >
                  {action.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold mb-1" style={{ color: action.color }}>
                    {action.title}
                  </h3>
                  <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                    {action.description}
                  </p>
                </div>
              </div>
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
                  <div className="w-12 h-12 rounded-xl bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)]">
                    <IconDevice className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Installer l'application</h3>
                    <p className="text-sm text-[var(--color-text-muted)]">
                      Accédez à votre MediaLink depuis votre écran d'accueil
                    </p>
                  </div>
                </div>
                <Button variant="primary" onClick={installApp}>
                  <IconDownload className="w-4 h-4" />
                  Installer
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
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Retour à la page publique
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
