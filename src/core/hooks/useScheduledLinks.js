import { useCallback, useMemo } from 'react';

/**
 * Jours de la semaine
 */
export const WEEKDAYS = [
  { id: 0, label: 'Dim', labelFull: 'Dimanche' },
  { id: 1, label: 'Lun', labelFull: 'Lundi' },
  { id: 2, label: 'Mar', labelFull: 'Mardi' },
  { id: 3, label: 'Mer', labelFull: 'Mercredi' },
  { id: 4, label: 'Jeu', labelFull: 'Jeudi' },
  { id: 5, label: 'Ven', labelFull: 'Vendredi' },
  { id: 6, label: 'Sam', labelFull: 'Samedi' }
];

/**
 * Structure par défaut d'un planning
 */
export const DEFAULT_SCHEDULE = {
  enabled: false,
  startDate: null,      // Date de début (ISO string)
  endDate: null,        // Date de fin (ISO string)
  daysOfWeek: [1, 2, 3, 4, 5], // Lundi à Vendredi par défaut
  timeRange: {
    start: '09:00',     // Format HH:mm
    end: '18:00'        // Format HH:mm
  },
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone // Timezone locale
};

/**
 * Hook pour gérer les liens programmés (scheduling)
 */
export const useScheduledLinks = () => {
  /**
   * Vérifie si un lien est actuellement visible selon son planning
   */
  const isLinkVisible = useCallback((link) => {
    // Si pas de planning ou désactivé, le lien est toujours visible
    if (!link.schedule || !link.schedule.enabled) {
      return true;
    }

    const schedule = link.schedule;
    const now = new Date();
    const currentTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    
    // Convertir l'heure actuelle dans la timezone du planning
    const options = { timeZone: schedule.timezone || currentTimezone };
    const nowInScheduleTz = new Date(now.toLocaleString('en-US', options));
    
    // 1. Vérifier la date de début
    if (schedule.startDate) {
      const startDate = new Date(schedule.startDate);
      if (now < startDate) {
        return false; // Pas encore commencé
      }
    }
    
    // 2. Vérifier la date de fin
    if (schedule.endDate) {
      const endDate = new Date(schedule.endDate);
      // Ajouter 23:59:59 à la date de fin pour inclure toute la journée
      endDate.setHours(23, 59, 59, 999);
      if (now > endDate) {
        return false; // Terminé
      }
    }
    
    // 3. Vérifier les jours de la semaine
    if (schedule.daysOfWeek && schedule.daysOfWeek.length > 0) {
      const currentDay = nowInScheduleTz.getDay();
      if (!schedule.daysOfWeek.includes(currentDay)) {
        return false; // Jour non autorisé
      }
    }
    
    // 4. Vérifier la plage horaire
    if (schedule.timeRange) {
      const { start, end } = schedule.timeRange;
      
      // Obtenir l'heure actuelle en format HH:mm
      const currentHours = nowInScheduleTz.getHours().toString().padStart(2, '0');
      const currentMinutes = nowInScheduleTz.getMinutes().toString().padStart(2, '0');
      const currentTime = `${currentHours}:${currentMinutes}`;
      
      // Comparer les heures
      if (currentTime < start || currentTime > end) {
        return false; // En dehors de la plage horaire
      }
    }
    
    return true;
  }, []);

  /**
   * Filtre une liste de liens pour ne garder que ceux visibles
   */
  const filterVisibleLinks = useCallback((links) => {
    return links.filter(link => isLinkVisible(link));
  }, [isLinkVisible]);

  /**
   * Formate un planning pour affichage
   */
  const formatSchedule = useCallback((schedule) => {
    if (!schedule || !schedule.enabled) {
      return null;
    }

    const parts = [];

    // Dates
    if (schedule.startDate && schedule.endDate) {
      const start = new Date(schedule.startDate).toLocaleDateString('fr-FR');
      const end = new Date(schedule.endDate).toLocaleDateString('fr-FR');
      parts.push(`Du ${start} au ${end}`);
    } else if (schedule.startDate) {
      const start = new Date(schedule.startDate).toLocaleDateString('fr-FR');
      parts.push(`À partir du ${start}`);
    } else if (schedule.endDate) {
      const end = new Date(schedule.endDate).toLocaleDateString('fr-FR');
      parts.push(`Jusqu'au ${end}`);
    }

    // Jours de la semaine
    if (schedule.daysOfWeek && schedule.daysOfWeek.length > 0) {
      if (schedule.daysOfWeek.length === 7) {
        parts.push('Tous les jours');
      } else if (schedule.daysOfWeek.length === 5 && 
                 schedule.daysOfWeek.every(d => [1, 2, 3, 4, 5].includes(d))) {
        parts.push('Lun-Ven');
      } else if (schedule.daysOfWeek.length === 2 && 
                 schedule.daysOfWeek.every(d => [0, 6].includes(d))) {
        parts.push('Week-ends');
      } else {
        const dayLabels = schedule.daysOfWeek
          .sort()
          .map(dayId => WEEKDAYS.find(d => d.id === dayId)?.label)
          .filter(Boolean);
        parts.push(dayLabels.join(', '));
      }
    }

    // Plage horaire
    if (schedule.timeRange) {
      parts.push(`${schedule.timeRange.start} - ${schedule.timeRange.end}`);
    }

    return parts.join(' • ');
  }, []);

  /**
   * Vérifie si un lien est actuellement actif (en cours de diffusion)
   */
  const isLinkCurrentlyActive = useCallback((link) => {
    if (!link.schedule || !link.schedule.enabled) {
      return false;
    }
    return isLinkVisible(link);
  }, [isLinkVisible]);

  /**
   * Calcule le statut détaillé d'un lien programmé
   */
  const getLinkScheduleStatus = useCallback((link) => {
    if (!link.schedule || !link.schedule.enabled) {
      return { type: 'always', label: 'Toujours visible', color: 'gray' };
    }

    const isVisible = isLinkVisible(link);
    const schedule = link.schedule;
    const now = new Date();

    // Vérifier si c'est dans le futur
    if (schedule.startDate) {
      const startDate = new Date(schedule.startDate);
      if (now < startDate) {
        const diffTime = startDate - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return {
          type: 'scheduled',
          label: `Commence dans ${diffDays} jour${diffDays > 1 ? 's' : ''}`,
          color: 'blue',
          startDate
        };
      }
    }

    // Vérifier si c'est terminé
    if (schedule.endDate) {
      const endDate = new Date(schedule.endDate);
      endDate.setHours(23, 59, 59, 999);
      if (now > endDate) {
        return {
          type: 'ended',
          label: 'Terminé',
          color: 'red'
        };
      }
    }

    // Vérifier la plage horaire
    if (isVisible) {
      return {
        type: 'active',
        label: 'En cours de diffusion',
        color: 'green'
      };
    } else {
      return {
        type: 'paused',
        label: 'En pause (hors plage horaire)',
        color: 'yellow'
      };
    }
  }, [isLinkVisible]);

  /**
   * Crée un objet schedule valide à partir de données partielles
   */
  const createSchedule = useCallback((partialSchedule = {}) => {
    return {
      ...DEFAULT_SCHEDULE,
      ...partialSchedule,
      timeRange: {
        ...DEFAULT_SCHEDULE.timeRange,
        ...partialSchedule.timeRange
      }
    };
  }, []);

  /**
   * Valide un planning
   */
  const validateSchedule = useCallback((schedule) => {
    const errors = [];

    if (!schedule.enabled) {
      return { isValid: true, errors };
    }

    // Vérifier que les dates sont cohérentes
    if (schedule.startDate && schedule.endDate) {
      const start = new Date(schedule.startDate);
      const end = new Date(schedule.endDate);
      if (start > end) {
        errors.push('La date de début doit être avant la date de fin');
      }
    }

    // Vérifier la plage horaire
    if (schedule.timeRange) {
      const { start, end } = schedule.timeRange;
      if (start && end && start >= end) {
        errors.push('L\'heure de début doit être avant l\'heure de fin');
      }
    }

    // Vérifier qu'au moins un jour est sélectionné
    if (!schedule.daysOfWeek || schedule.daysOfWeek.length === 0) {
      errors.push('Sélectionnez au moins un jour de la semaine');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }, []);

  return {
    isLinkVisible,
    filterVisibleLinks,
    formatSchedule,
    isLinkCurrentlyActive,
    getLinkScheduleStatus,
    createSchedule,
    validateSchedule,
    WEEKDAYS,
    DEFAULT_SCHEDULE
  };
};

/**
 * Hook pour obtenir l'heure actuelle dans une timezone spécifique
 * Utile pour les tests et le débogage
 */
export const useCurrentTimeInTimezone = (timezone) => {
  const getCurrentTime = useCallback(() => {
    const now = new Date();
    const options = { 
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    };
    return now.toLocaleTimeString('fr-FR', options);
  }, [timezone]);

  const getCurrentDay = useCallback(() => {
    const now = new Date();
    const options = { timeZone: timezone, weekday: 'short' };
    return now.toLocaleDateString('fr-FR', options);
  }, [timezone]);

  return { getCurrentTime, getCurrentDay };
};
