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
 * RECURRING: Peut être gagné plusieurs fois
 */
export const XP_REWARDS = {
  // Actions ONE_TIME - une seule fois
  FIRST_LINK: { amount: 20, type: 'ONE_TIME', key: 'first_link_created' },
  COMPLETE_PROFILE: { amount: 50, type: 'ONE_TIME', key: 'profile_completed' },
  FIRST_THEME: { amount: 25, type: 'ONE_TIME', key: 'first_theme_changed' },
  FIRST_WIDGET: { amount: 30, type: 'ONE_TIME', key: 'first_widget_added' },
  FIRST_CSS: { amount: 50, type: 'ONE_TIME', key: 'first_css_used' },
  SHARE_PROFILE: { amount: 20, type: 'ONE_TIME', key: 'profile_shared' },
  
  // Actions RÉCURRENTES - peuvent être gagnées plusieurs fois
  ADD_LINK: { amount: 10, type: 'RECURRING' },
  DELETE_LINK: { amount: 5, type: 'RECURRING' },
  UPDATE_PROFILE: { amount: 15, type: 'RECURRING' },
  CHANGE_THEME: { amount: 25, type: 'RECURRING' },
  ADD_WIDGET: { amount: 30, type: 'RECURRING' },
  DAILY_LOGIN: { amount: 10, type: 'RECURRING' },
  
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
  { id: 'theme_master', name: 'Styliste', icon: '✨', desc: 'Essayer 10 thèmes', rarity: 'silver', xpReward: 75 },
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
 * 
 * NOUVEAU: Système de tracking des actions pour éviter les doublons d'XP
 */
export const useGamification = () => {
  // Ref pour éviter les checks multiples de connexion quotidienne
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
    // NOUVEAU: Tracking des actions pour éviter les doublons
    completedActions: {},
    stats: {
      totalLinksCreated: 0,
      totalThemesTried: 0,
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
   * Ajoute de l'XP (fonction de base)
   * @private - Utiliser awardXP ou awardXPOnce à la place
   */
  const addXP = useCallback((amount, reason = '') => {
    setProfile(prev => {
      const newXP = prev.xp + amount;
      const newLevelData = XP_LEVELS.findLast(l => newXP >= l.xp) || XP_LEVELS[0];
      
      return {
        ...prev,
        xp: newXP,
        level: newLevelData.level,
        title: newLevelData.title,
      };
    });
  }, [setProfile]);

  /**
   * Vérifie si une action a déjà été complétée
   */
  const hasCompletedAction = useCallback((actionKey) => {
    return profile.completedActions?.[actionKey] === true;
  }, [profile.completedActions]);

  /**
   * Marque une action comme complétée
   */
  const markActionCompleted = useCallback((actionKey) => {
    setProfile(prev => ({
      ...prev,
      completedActions: {
        ...prev.completedActions,
        [actionKey]: true
      }
    }));
  }, [setProfile]);

  /**
   * Attribue de l'XP une seule fois par action
   * @param {string} rewardKey - Clé de XP_REWARDS
   * @param {string} reason - Raison affichée à l'utilisateur
   * @returns {Object} - { success: boolean, amount: number, reason: string, alreadyAwarded: boolean }
   */
  const awardXPOnce = useCallback((rewardKey, reason) => {
    const reward = XP_REWARDS[rewardKey];
    if (!reward) {
      console.warn(`[Gamification] Récompense inconnue: ${rewardKey}`);
      return { success: false, amount: 0, reason: '', alreadyAwarded: false };
    }

    // Si c'est une action récurrente, utiliser addXP directement
    if (reward.type === 'RECURRING') {
      addXP(reward.amount, reason || rewardKey);
      return { success: true, amount: reward.amount, reason: reason || rewardKey, alreadyAwarded: false };
    }

    // Pour les actions ONE_TIME, vérifier si déjà faite
    const actionKey = reward.key || rewardKey;
    if (hasCompletedAction(actionKey)) {
      return { success: false, amount: 0, reason: '', alreadyAwarded: true };
    }

    // Attribuer l'XP et marquer comme complétée
    addXP(reward.amount, reason || rewardKey);
    markActionCompleted(actionKey);

    return { success: true, amount: reward.amount, reason: reason || rewardKey, alreadyAwarded: false };
  }, [addXP, hasCompletedAction, markActionCompleted]);

  /**
   * Attribue de l'XP (pour actions récurrentes)
   * @param {string} rewardKey - Clé de XP_REWARDS
   * @param {string} reason - Raison affichée
   */
  const awardXP = useCallback((rewardKey, reason) => {
    const reward = XP_REWARDS[rewardKey];
    if (!reward) return { success: false, amount: 0 };

    addXP(reward.amount, reason || rewardKey);
    return { success: true, amount: reward.amount };
  }, [addXP]);

  /**
   * Vérifie et met à jour la streak quotidienne
   * N'exécute qu'une seule fois par jour grâce à la ref
   */
  const checkDailyLogin = useCallback(() => {
    // Éviter les exécutions multiples
    if (dailyCheckDone.current) {
      return { isNewDay: false, streak: profile.streaks?.daily || 0, alreadyChecked: true };
    }
    
    const today = new Date().toDateString();
    const lastLogin = profile.streaks?.lastLogin;
    
    // Déjà connecté aujourd'hui (dans les données)
    if (lastLogin === today) {
      dailyCheckDone.current = true;
      return { isNewDay: false, streak: profile.streaks?.daily || 0 };
    }
    
    // Marquer comme exécuté pour éviter les doublons
    dailyCheckDone.current = true;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    const currentStreak = profile.streaks?.daily || 0;
    const longestStreak = profile.streaks?.longestStreak || 0;
    const isConsecutive = lastLogin === yesterday.toDateString();
    const newStreak = isConsecutive ? currentStreak + 1 : 1;
    
    // Bonus de streak (one-time par palier)
    let streakBonus = 0;
    let streakBonusKey = null;
    
    if (newStreak >= 30 && !hasCompletedAction('streak_30_days')) {
      streakBonus = XP_REWARDS.STREAK_30_DAYS.amount;
      streakBonusKey = 'streak_30_days';
    } else if (newStreak >= 7 && !hasCompletedAction('streak_7_days')) {
      streakBonus = XP_REWARDS.STREAK_7_DAYS.amount;
      streakBonusKey = 'streak_7_days';
    } else if (newStreak >= 3 && !hasCompletedAction('streak_3_days')) {
      streakBonus = XP_REWARDS.STREAK_3_DAYS.amount;
      streakBonusKey = 'streak_3_days';
    }
    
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

    // Donner l'XP de connexion quotidienne (récurrente)
    addXP(XP_REWARDS.DAILY_LOGIN.amount, 'Connexion quotidienne');
    
    // Donner le bonus de streak si applicable (one-time)
    if (streakBonus > 0) {
      addXP(streakBonus, `Bonus série de ${newStreak} jours!`);
      markActionCompleted(streakBonusKey);
    }

    return { isNewDay: true, streak: newStreak, streakBonus };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.streaks?.lastLogin, profile.streaks?.daily, profile.streaks?.longestStreak, profile.completedActions, addXP, hasCompletedAction, markActionCompleted, setProfile]);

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

    // Donner l'XP du badge (one-time par nature)
    addXP(badge.xpReward, `Badge débloqué: ${badge.name}`);

    return { unlocked: true, badge, xpReward: badge.xpReward };
  }, [profile.unlockedBadges, addXP, setProfile]);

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
   * Retourne si c'est un nouveau thème et l'XP gagnée
   */
  const addThemeTried = useCallback((themeId) => {
    // Calculer le résultat avant de mettre à jour le state
    const currentThemes = profile.themesTried || [];
    
    if (currentThemes.includes(themeId)) {
      return { isNew: false, xpGained: 0, totalThemes: currentThemes.length };
    }
    
    const newThemes = [...currentThemes, themeId];
    const newTotal = newThemes.length;
    
    // Vérifier les badges de thème
    if (newTotal >= 3 && !profile.unlockedBadges?.includes('theme_explorer')) {
      setTimeout(() => unlockBadge('theme_explorer'), 0);
    }
    if (newTotal >= 10 && !profile.unlockedBadges?.includes('theme_master')) {
      setTimeout(() => unlockBadge('theme_master'), 0);
    }
    
    // XP pour le premier thème uniquement
    let xpGained = 0;
    if (newTotal === 1 && !profile.completedActions?.first_theme_changed) {
      xpGained = XP_REWARDS.FIRST_THEME.amount;
      addXP(xpGained, 'Premier thème découvert!');
      markActionCompleted('first_theme_changed');
    }
    
    // Mettre à jour le state
    setProfile(prev => ({
      ...prev,
      themesTried: newThemes,
      stats: {
        ...prev.stats,
        totalThemesTried: newTotal
      }
    }));
    
    return { isNew: true, xpGained, totalThemes: newTotal };
  }, [profile.themesTried, profile.unlockedBadges, profile.completedActions, setProfile, unlockBadge, addXP, markActionCompleted]);

  /**
   * Incrémente le compteur de liens créés
   * Attribue l'XP pour le premier lien si applicable
   */
  const incrementLinksCreated = useCallback(() => {
    setProfile(prev => {
      const newCount = (prev.stats?.totalLinksCreated || 0) + 1;
      
      // XP pour le premier lien
      if (newCount === 1 && !prev.completedActions?.first_link_created) {
        addXP(XP_REWARDS.FIRST_LINK.amount, 'Premier lien créé!');
        markActionCompleted('first_link_created');
      }
      
      return {
        ...prev,
        stats: {
          ...prev.stats,
          totalLinksCreated: newCount
        }
      };
    });
  }, [setProfile, addXP, markActionCompleted]);

  /**
   * Vérifie et attribue l'XP pour les vues (appelé périodiquement)
   */
  const checkViewsMilestones = useCallback((views) => {
    const awarded = [];
    
    if (views >= 100 && !hasCompletedAction('reach_100_views')) {
      addXP(XP_REWARDS.REACH_100_VIEWS.amount, '100 vues atteintes!');
      markActionCompleted('reach_100_views');
      awarded.push({ milestone: 100, xp: XP_REWARDS.REACH_100_VIEWS.amount });
    }
    if (views >= 1000 && !hasCompletedAction('reach_1000_views')) {
      addXP(XP_REWARDS.REACH_1000_VIEWS.amount, '1 000 vues atteintes!');
      markActionCompleted('reach_1000_views');
      awarded.push({ milestone: 1000, xp: XP_REWARDS.REACH_1000_VIEWS.amount });
    }
    if (views >= 10000 && !hasCompletedAction('reach_10000_views')) {
      addXP(XP_REWARDS.REACH_10000_VIEWS.amount, '10 000 vues atteintes!');
      markActionCompleted('reach_10000_views');
      awarded.push({ milestone: 10000, xp: XP_REWARDS.REACH_10000_VIEWS.amount });
    }
    
    return awarded;
  }, [addXP, hasCompletedAction, markActionCompleted]);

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
    addXP,
    awardXP,
    awardXPOnce,
    hasCompletedAction,
    checkDailyLogin,
    unlockBadge,
    checkBadgeConditions,
    addThemeTried,
    incrementLinksCreated,
    checkViewsMilestones,
  };
};
