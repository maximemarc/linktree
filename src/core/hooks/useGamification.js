import { useCallback, useMemo, useRef } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { STORAGE_KEYS } from '../config/app.config';

/**
 * Configuration des niveaux et leur XP requis
 */
const XP_LEVELS = [
  { level: 1, xp: 0, title: 'Débutant', color: 'from-gray-400 to-gray-600' },
  { level: 2, xp: 100, title: 'Novice', color: 'from-green-400 to-green-600' },
  { level: 3, xp: 250, title: 'Apprenti', color: 'from-green-500 to-green-700' },
  { level: 4, xp: 500, title: 'Initié', color: 'from-blue-400 to-blue-600' },
  { level: 5, xp: 1000, title: 'Confirmé', color: 'from-blue-500 to-blue-700' },
  { level: 10, xp: 2500, title: 'Influent', color: 'from-purple-400 to-purple-600' },
  { level: 15, xp: 5000, title: 'Expert', color: 'from-purple-500 to-purple-700' },
  { level: 20, xp: 7500, title: 'Viral', color: 'from-pink-400 to-pink-600' },
  { level: 30, xp: 15000, title: 'Star', color: 'from-pink-500 to-pink-700' },
  { level: 50, xp: 30000, title: 'Légende', color: 'from-yellow-400 via-orange-500 to-yellow-600' },
];

/**
 * Récompenses d'XP pour différentes actions
 * ONE_TIME: Une seule fois par utilisateur
 * PER_ITEM: Une fois par item unique (ex: par thème, par lien)
 */
export const XP_REWARDS = {
  // Actions ONE_TIME - une seule fois jamais
  FIRST_LINK: { amount: 20, type: 'ONE_TIME', key: 'first_link_created' },
  COMPLETE_PROFILE: { amount: 50, type: 'ONE_TIME', key: 'profile_completed' },
  FIRST_THEME: { amount: 25, type: 'ONE_TIME', key: 'first_theme_changed' },
  FIRST_WIDGET: { amount: 30, type: 'ONE_TIME', key: 'first_widget_added' },
  FIRST_CSS: { amount: 50, type: 'ONE_TIME', key: 'first_css_used' },
  SHARE_PROFILE: { amount: 20, type: 'ONE_TIME', key: 'profile_shared' },

  // Actions PER_ITEM - une fois par item unique
  ADD_LINK: { amount: 10, type: 'PER_ITEM', prefix: 'link_created_' },
  ADD_WIDGET: { amount: 15, type: 'PER_ITEM', prefix: 'widget_added_' },
  CHANGE_THEME: { amount: 15, type: 'PER_ITEM', prefix: 'theme_tried_' },

  // Actions quotidiennes
  DAILY_LOGIN: { amount: 10, type: 'DAILY', key: 'daily_login' },

  // Bonus basés sur les stats (vérifiés automatiquement)
  REACH_100_VIEWS: { amount: 50, type: 'ONE_TIME', key: 'reach_100_views' },
  REACH_1000_VIEWS: { amount: 100, type: 'ONE_TIME', key: 'reach_1000_views' },
  REACH_10000_VIEWS: { amount: 500, type: 'ONE_TIME', key: 'reach_10000_views' },
  STREAK_3_DAYS: { amount: 30, type: 'ONE_TIME', key: 'streak_3_days' },
  STREAK_7_DAYS: { amount: 100, type: 'ONE_TIME', key: 'streak_7_days' },
  STREAK_30_DAYS: { amount: 500, type: 'ONE_TIME', key: 'streak_30_days' },
};

/**
 * Liste de tous les badges disponibles
 */
export const ALL_BADGES = [
  { id: 'first_link', name: 'Premiers Pas', icon: '🌱', desc: 'Créer votre premier lien', rarity: 'common', xpReward: 20 },
  { id: 'five_links', name: 'Collectionneur', icon: '📦', desc: 'Avoir 5 liens', rarity: 'common', xpReward: 30 },
  { id: 'ten_links', name: 'Architecte', icon: '🔗', desc: 'Avoir 10 liens', rarity: 'silver', xpReward: 50 },
  { id: 'theme_explorer', name: 'Artiste', icon: '🎨', desc: 'Essayer 3 thèmes différents', rarity: 'common', xpReward: 25 },
  { id: 'theme_master', name: 'Styliste', icon: '✨', desc: 'Essayer tous les thèmes', rarity: 'silver', xpReward: 75 },
  { id: 'hundred_views', name: 'Cible Atteinte', icon: '🎯', desc: 'Atteindre 100 vues', rarity: 'silver', xpReward: 50 },
  { id: 'thousand_views', name: 'Viral', icon: '🚀', desc: 'Atteindre 1 000 vues', rarity: 'gold', xpReward: 100 },
  { id: 'tenthousand_views', name: 'Célébrité', icon: '⭐', desc: 'Atteindre 10 000 vues', rarity: 'gold', xpReward: 500 },
  { id: 'hundredthousand_views', name: 'Icône', icon: '👑', desc: 'Atteindre 100 000 vues', rarity: 'legendary', xpReward: 1000 },
  { id: 'streak_3', name: 'Régulier', icon: '📅', desc: 'Se connecter 3 jours de suite', rarity: 'silver', xpReward: 30 },
  { id: 'streak_7', name: 'En Feu', icon: '🔥', desc: 'Se connecter 7 jours de suite', rarity: 'gold', xpReward: 100 },
  { id: 'streak_30', name: 'Légende de la Connexion', icon: '🌟', desc: 'Se connecter 30 jours de suite', rarity: 'legendary', xpReward: 500 },
  { id: 'add_widget', name: 'Créatif', icon: '🧩', desc: 'Ajouter votre premier widget', rarity: 'common', xpReward: 30 },
  { id: 'custom_css', name: 'Développeur', icon: '💻', desc: 'Utiliser le CSS personnalisé', rarity: 'silver', xpReward: 50 },
  { id: 'profile_complete', name: 'Perfectionniste', icon: '✅', desc: 'Compléter 100% de votre profil', rarity: 'silver', xpReward: 50 },
  { id: 'level_10', name: 'Influent', icon: '📢', desc: 'Atteindre le niveau 10', rarity: 'silver', xpReward: 100 },
  { id: 'level_20', name: 'Viral', icon: '🦠', desc: 'Atteindre le niveau 20', rarity: 'gold', xpReward: 200 },
  { id: 'level_50', name: 'Légende', icon: '🏆', desc: 'Atteindre le niveau 50', rarity: 'legendary', xpReward: 1000 },
];

/**
 * Hook de gamification complet
 * Gère XP, niveaux, badges et streaks
 */
export const useGamification = () => {
  const dailyCheckDone = useRef(false);

  const [profile, setProfile] = useLocalStorage(STORAGE_KEYS.GAMIFICATION, {
    xp: 0,
    level: 1,
    title: 'Débutant',
    unlockedBadges: [],
    streaks: {
      daily: 0,
      lastLogin: null,
      longestStreak: 0
    },
    themesTried: [],
    completedActions: {},
    stats: {
      totalLinksCreated: 0,
      totalThemesTried: 0,
      totalWidgetsAdded: 0,
      loginCount: 0,
    }
  });

  /**
   * Calcule le niveau actuel basé sur l'XP
   */
  const currentLevelData = useMemo(() => {
    return XP_LEVELS.findLast(l => profile.xp >= l.xp) || XP_LEVELS[0];
  }, [profile.xp]);

  /**
   * Calcule l'XP nécessaire pour le prochain niveau
   */
  const xpToNextLevel = useMemo(() => {
    const nextLevel = XP_LEVELS.find(l => l.level === currentLevelData.level + 1);
    return nextLevel ? nextLevel.xp - profile.xp : 0;
  }, [currentLevelData.level, profile.xp]);

  /**
   * Calcule la progression en pourcentage vers le prochain niveau
   */
  const progress = useMemo(() => {
    const currentLevelXP = currentLevelData.xp;
    const nextLevelXP = XP_LEVELS.find(l => l.level === currentLevelData.level + 1)?.xp || currentLevelXP + 1000;
    const xpInCurrentLevel = profile.xp - currentLevelXP;
    const xpNeededForNext = nextLevelXP - currentLevelXP;
    return Math.min(100, Math.round((xpInCurrentLevel / xpNeededForNext) * 100));
  }, [currentLevelData, profile.xp]);

  /**
   * Vérifie si une action a déjà été complétée
   */
  const hasCompletedAction = useCallback((actionKey) => {
    return profile.completedActions?.[actionKey] === true;
  }, [profile.completedActions]);

  /**
   * Ajoute de l'XP et met à jour le niveau (fonction de base interne)
   */
  const addXPInternal = useCallback((amount, actionKey = null) => {
    setProfile(prev => {
      // Si actionKey fourni, vérifier si déjà fait
      if (actionKey && prev.completedActions?.[actionKey]) {
        return prev; // Pas de changement
      }

      const newXP = prev.xp + amount;
      const newLevelData = XP_LEVELS.findLast(l => newXP >= l.xp) || XP_LEVELS[0];

      return {
        ...prev,
        xp: newXP,
        level: newLevelData.level,
        title: newLevelData.title,
        completedActions: actionKey
          ? { ...prev.completedActions, [actionKey]: true }
          : prev.completedActions,
      };
    });
  }, [setProfile]);

  /**
   * Attribue de l'XP pour une action (gère tous les types)
   * @param {string} rewardKey - Clé de XP_REWARDS
   * @param {string} itemId - ID unique pour les actions PER_ITEM (optionnel)
   * @returns {Object} - { success, amount, alreadyAwarded }
   */
  const awardXP = useCallback((rewardKey, itemId = null) => {
    const reward = XP_REWARDS[rewardKey];
    if (!reward) {
      console.warn(`[Gamification] Récompense inconnue: ${rewardKey}`);
      return { success: false, amount: 0, alreadyAwarded: false };
    }

    let actionKey;

    switch (reward.type) {
      case 'ONE_TIME':
        actionKey = reward.key;
        break;
      case 'PER_ITEM':
        if (!itemId) {
          console.warn(`[Gamification] itemId requis pour ${rewardKey}`);
          return { success: false, amount: 0, alreadyAwarded: false };
        }
        actionKey = `${reward.prefix}${itemId}`;
        break;
      case 'DAILY': {
        const today = new Date().toDateString();
        actionKey = `${reward.key}_${today}`;
        break;
      }
      default:
        actionKey = `${rewardKey}_${Date.now()}`;
    }

    // Vérifier si déjà fait
    if (hasCompletedAction(actionKey)) {
      return { success: false, amount: 0, alreadyAwarded: true };
    }

    // Attribuer l'XP
    addXPInternal(reward.amount, actionKey);

    return { success: true, amount: reward.amount, alreadyAwarded: false };
  }, [hasCompletedAction, addXPInternal]);

  /**
   * Alias pour la rétrocompatibilité
   */
  const awardXPOnce = awardXP;

  /**
   * Vérifie et met à jour la streak quotidienne
   */
  const checkDailyLogin = useCallback(() => {
    if (dailyCheckDone.current) {
      return { isNewDay: false, streak: profile.streaks?.daily || 0, alreadyChecked: true };
    }

    const today = new Date().toDateString();
    const lastLogin = profile.streaks?.lastLogin;

    if (lastLogin === today) {
      dailyCheckDone.current = true;
      return { isNewDay: false, streak: profile.streaks?.daily || 0 };
    }

    dailyCheckDone.current = true;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const currentStreak = profile.streaks?.daily || 0;
    const longestStreak = profile.streaks?.longestStreak || 0;
    const isConsecutive = lastLogin === yesterday.toDateString();
    const newStreak = isConsecutive ? currentStreak + 1 : 1;

    // Mettre à jour le profil
    setProfile(prev => ({
      ...prev,
      streaks: {
        daily: newStreak,
        lastLogin: today,
        longestStreak: Math.max(longestStreak, newStreak)
      },
      stats: {
        ...prev.stats,
        loginCount: (prev.stats?.loginCount || 0) + 1
      }
    }));

    // XP quotidienne
    const dailyResult = awardXP('DAILY_LOGIN', today);

    // Bonus de streak (one-time par palier)
    let streakBonus = null;
    if (newStreak >= 30) {
      streakBonus = awardXP('STREAK_30_DAYS');
    } else if (newStreak >= 7) {
      streakBonus = awardXP('STREAK_7_DAYS');
    } else if (newStreak >= 3) {
      streakBonus = awardXP('STREAK_3_DAYS');
    }

    return {
      isNewDay: true,
      streak: newStreak,
      xpAwarded: dailyResult.amount,
      streakBonus: streakBonus?.success ? streakBonus.amount : 0
    };
  }, [profile.streaks, setProfile, awardXP]);

  /**
   * Débloque un badge si pas déjà débloqué
   */
  const unlockBadge = useCallback((badgeId) => {
    if (profile.unlockedBadges.includes(badgeId)) {
      return { unlocked: false, alreadyHad: true };
    }

    const badge = ALL_BADGES.find(b => b.id === badgeId);
    if (!badge) return { unlocked: false, error: 'Badge not found' };

    setProfile(prev => ({
      ...prev,
      unlockedBadges: [...prev.unlockedBadges, badgeId],
    }));

    // XP du badge (automatiquement one-time car le badge ne peut être débloqué qu'une fois)
    addXPInternal(badge.xpReward, `badge_${badgeId}`);

    return { unlocked: true, badge, xpReward: badge.xpReward };
  }, [profile.unlockedBadges, addXPInternal, setProfile]);

  /**
   * Vérifie si les conditions des badges sont remplies
   */
  const checkBadgeConditions = useCallback((conditions) => {
    const unlocked = [];

    if (conditions.linkCount >= 1 && !profile.unlockedBadges.includes('first_link')) {
      unlocked.push(unlockBadge('first_link'));
    }
    if (conditions.linkCount >= 5 && !profile.unlockedBadges.includes('five_links')) {
      unlocked.push(unlockBadge('five_links'));
    }
    if (conditions.linkCount >= 10 && !profile.unlockedBadges.includes('ten_links')) {
      unlocked.push(unlockBadge('ten_links'));
    }
    if (conditions.views >= 100 && !profile.unlockedBadges.includes('hundred_views')) {
      unlocked.push(unlockBadge('hundred_views'));
    }
    if (conditions.views >= 1000 && !profile.unlockedBadges.includes('thousand_views')) {
      unlocked.push(unlockBadge('thousand_views'));
    }
    if (conditions.views >= 10000 && !profile.unlockedBadges.includes('tenthousand_views')) {
      unlocked.push(unlockBadge('tenthousand_views'));
    }
    if (currentLevelData.level >= 10 && !profile.unlockedBadges.includes('level_10')) {
      unlocked.push(unlockBadge('level_10'));
    }
    if (currentLevelData.level >= 20 && !profile.unlockedBadges.includes('level_20')) {
      unlocked.push(unlockBadge('level_20'));
    }
    if (currentLevelData.level >= 50 && !profile.unlockedBadges.includes('level_50')) {
      unlocked.push(unlockBadge('level_50'));
    }

    return unlocked.filter(u => u.unlocked);
  }, [profile.unlockedBadges, unlockBadge, currentLevelData.level]);

  /**
   * Ajoute un thème à la liste des thèmes essayés
   */
  const addThemeTried = useCallback((themeId) => {
    const currentThemes = profile.themesTried || [];

    if (currentThemes.includes(themeId)) {
      return { isNew: false, xpGained: 0, totalThemes: currentThemes.length };
    }

    const newThemes = [...currentThemes, themeId];
    const newTotal = newThemes.length;

    // Mettre à jour le state
    setProfile(prev => ({
      ...prev,
      themesTried: newThemes,
      stats: {
        ...prev.stats,
        totalThemesTried: newTotal
      }
    }));

    // XP pour ce thème spécifique (PER_ITEM)
    const xpResult = awardXP('CHANGE_THEME', themeId);

    // Vérifier les badges de thème
    if (newTotal >= 3 && !profile.unlockedBadges?.includes('theme_explorer')) {
      setTimeout(() => unlockBadge('theme_explorer'), 100);
    }
    if (newTotal >= 6 && !profile.unlockedBadges?.includes('theme_master')) {
      setTimeout(() => unlockBadge('theme_master'), 100);
    }

    return { isNew: true, xpGained: xpResult.amount, totalThemes: newTotal };
  }, [profile.themesTried, profile.unlockedBadges, setProfile, awardXP, unlockBadge]);

  /**
   * Ajoute un lien et attribue l'XP
   */
  const onLinkCreated = useCallback((linkId) => {
    setProfile(prev => ({
      ...prev,
      stats: {
        ...prev.stats,
        totalLinksCreated: (prev.stats?.totalLinksCreated || 0) + 1
      }
    }));

    // XP pour ce lien spécifique
    const xpResult = awardXP('ADD_LINK', linkId);

    // Premier lien bonus
    if (!hasCompletedAction('first_link_created')) {
      awardXP('FIRST_LINK');
    }

    return xpResult;
  }, [setProfile, awardXP, hasCompletedAction]);

  /**
   * Ajoute un widget et attribue l'XP
   */
  const onWidgetAdded = useCallback((widgetType) => {
    const widgetId = `${widgetType}_${Date.now()}`;

    setProfile(prev => ({
      ...prev,
      stats: {
        ...prev.stats,
        totalWidgetsAdded: (prev.stats?.totalWidgetsAdded || 0) + 1
      }
    }));

    // XP pour ce widget
    const xpResult = awardXP('ADD_WIDGET', widgetId);

    // Premier widget bonus
    if (!hasCompletedAction('first_widget_added')) {
      awardXP('FIRST_WIDGET');
      setTimeout(() => unlockBadge('add_widget'), 100);
    }

    return xpResult;
  }, [setProfile, awardXP, hasCompletedAction, unlockBadge]);

  /**
   * Vérifie et attribue l'XP pour les vues
   */
  const checkViewsMilestones = useCallback((views) => {
    const awarded = [];

    if (views >= 100) {
      const result = awardXP('REACH_100_VIEWS');
      if (result.success) awarded.push({ milestone: 100, xp: result.amount });
    }
    if (views >= 1000) {
      const result = awardXP('REACH_1000_VIEWS');
      if (result.success) awarded.push({ milestone: 1000, xp: result.amount });
    }
    if (views >= 10000) {
      const result = awardXP('REACH_10000_VIEWS');
      if (result.success) awarded.push({ milestone: 10000, xp: result.amount });
    }

    return awarded;
  }, [awardXP]);

  return {
    // Données
    xp: profile.xp,
    level: currentLevelData.level,
    title: currentLevelData.title,
    color: currentLevelData.color,
    xpToNextLevel,
    progress,
    unlockedBadges: profile.unlockedBadges,
    streaks: profile.streaks,
    stats: profile.stats,
    themesTried: profile.themesTried,
    completedActions: profile.completedActions,

    // Actions
    awardXP,
    awardXPOnce,
    hasCompletedAction,
    checkDailyLogin,
    unlockBadge,
    checkBadgeConditions,
    addThemeTried,
    onLinkCreated,
    onWidgetAdded,
    checkViewsMilestones,

    // Deprecated - pour rétrocompatibilité
    addXP: addXPInternal,
    incrementLinksCreated: onLinkCreated,
  };
};
