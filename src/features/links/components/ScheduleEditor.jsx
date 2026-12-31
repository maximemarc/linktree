import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../../../shared/ui/Button/Button';
import { Card } from '../../../shared/ui/Card/Card';
import { Input } from '../../../shared/ui/Input/Input';
import { Modal } from '../../../shared/ui/Modal/Modal';
import { DEFAULT_SCHEDULE, WEEKDAYS, useScheduledLinks } from '../../../core/hooks/useScheduledLinks';

/**
 * Éditeur de planning pour un lien
 * Permet de configurer dates, jours et heures de visibilité
 */
export const ScheduleEditor = ({ link, isOpen, onClose, onSave }) => {
  const { formatSchedule, validateSchedule, createSchedule } = useScheduledLinks();
  
  const [schedule, setSchedule] = useState(DEFAULT_SCHEDULE);
  const [errors, setErrors] = useState([]);
  const [formattedPreview, setFormattedPreview] = useState('');

  // Initialiser avec les données existantes du lien
  useEffect(() => {
    if (link?.schedule) {
      setSchedule(createSchedule(link.schedule));
    } else {
      setSchedule(createSchedule({ enabled: true }));
    }
  }, [link, isOpen, createSchedule]);

  // Mettre à jour l'aperçu formaté quand le schedule change
  useEffect(() => {
    setFormattedPreview(formatSchedule(schedule));
    const validation = validateSchedule(schedule);
    setErrors(validation.errors);
  }, [schedule, formatSchedule, validateSchedule]);

  // Toggle activation du planning
  const toggleEnabled = useCallback(() => {
    setSchedule(prev => ({ ...prev, enabled: !prev.enabled }));
  }, []);

  // Mettre à jour la date de début
  const handleStartDateChange = useCallback((date) => {
    setSchedule(prev => ({ ...prev, startDate: date || null }));
  }, []);

  // Mettre à jour la date de fin
  const handleEndDateChange = useCallback((date) => {
    setSchedule(prev => ({ ...prev, endDate: date || null }));
  }, []);

  // Toggle un jour de la semaine
  const toggleDay = useCallback((dayId) => {
    setSchedule(prev => {
      const currentDays = prev.daysOfWeek || [];
      const newDays = currentDays.includes(dayId)
        ? currentDays.filter(d => d !== dayId)
        : [...currentDays, dayId].sort();
      return { ...prev, daysOfWeek: newDays };
    });
  }, []);

  // Sélectionner tous les jours
  const selectAllDays = useCallback(() => {
    setSchedule(prev => ({ ...prev, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }));
  }, []);

  // Sélectionner les jours de semaine
  const selectWeekdays = useCallback(() => {
    setSchedule(prev => ({ ...prev, daysOfWeek: [1, 2, 3, 4, 5] }));
  }, []);

  // Sélectionner les week-ends
  const selectWeekends = useCallback(() => {
    setSchedule(prev => ({ ...prev, daysOfWeek: [0, 6] }));
  }, []);

  // Mettre à jour la plage horaire
  const handleTimeChange = useCallback((field, value) => {
    setSchedule(prev => ({
      ...prev,
      timeRange: { ...prev.timeRange, [field]: value }
    }));
  }, []);

  // Sauvegarder
  const handleSave = useCallback(() => {
    const validation = validateSchedule(schedule);
    if (validation.isValid) {
      onSave(schedule.enabled ? schedule : null);
      onClose();
    } else {
      setErrors(validation.errors);
    }
  }, [schedule, validateSchedule, onSave, onClose]);

  // Formater une date pour l'input date (YYYY-MM-DD)
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <Modal.Header onClose={onClose}>
        📅 Planifier le lien
      </Modal.Header>
      
      <Modal.Body>
        <div className="space-y-6">
          {/* Activation */}
          <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
            <div>
              <h4 className="font-semibold">Activer la planification</h4>
              <p className="text-sm text-[var(--color-text-muted)]">
                Définir quand ce lien sera visible
              </p>
            </div>
            <button
              onClick={toggleEnabled}
              className={`
                relative w-14 h-8 rounded-full transition-colors duration-200
                ${schedule.enabled ? 'bg-[var(--color-primary)]' : 'bg-gray-600'}
              `}
            >
              <span
                className={`
                  absolute top-1 w-6 h-6 bg-white rounded-full transition-transform duration-200
                  ${schedule.enabled ? 'translate-x-7' : 'translate-x-1'}
                `}
              />
            </button>
          </div>

          <AnimatePresence>
            {schedule.enabled && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-6"
              >
                {/* Période */}
                <Card glass className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    📆 Période de visibilité
                  </h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-[var(--color-text-muted)]">
                        Date de début (optionnel)
                      </label>
                      <input
                        type="date"
                        value={formatDateForInput(schedule.startDate)}
                        onChange={(e) => handleStartDateChange(e.target.value)}
                        className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 
                                   text-[var(--color-text)] focus:border-[var(--color-primary)] 
                                   focus:outline-none transition-colors"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2 text-[var(--color-text-muted)]">
                        Date de fin (optionnel)
                      </label>
                      <input
                        type="date"
                        value={formatDateForInput(schedule.endDate)}
                        onChange={(e) => handleEndDateChange(e.target.value)}
                        className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 
                                   text-[var(--color-text)] focus:border-[var(--color-primary)] 
                                   focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                </Card>

                {/* Jours de la semaine */}
                <Card glass className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold flex items-center gap-2">
                      📅 Jours de la semaine
                    </h4>
                    <div className="flex gap-2">
                      <button
                        onClick={selectWeekdays}
                        className="text-xs px-2 py-1 rounded bg-white/10 hover:bg-white/20 transition-colors"
                      >
                        Lun-Ven
                      </button>
                      <button
                        onClick={selectWeekends}
                        className="text-xs px-2 py-1 rounded bg-white/10 hover:bg-white/20 transition-colors"
                      >
                        Week-end
                      </button>
                      <button
                        onClick={selectAllDays}
                        className="text-xs px-2 py-1 rounded bg-white/10 hover:bg-white/20 transition-colors"
                      >
                        Tous
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {WEEKDAYS.map((day) => (
                      <button
                        key={day.id}
                        onClick={() => toggleDay(day.id)}
                        className={`
                          px-3 py-2 rounded-lg text-sm font-medium transition-all
                          ${schedule.daysOfWeek?.includes(day.id)
                            ? 'bg-[var(--color-primary)] text-white shadow-lg shadow-[var(--color-primary)]/25'
                            : 'bg-white/5 text-[var(--color-text-muted)] hover:bg-white/10'
                          }
                        `}
                      >
                        {day.label}
                      </button>
                    ))}
                  </div>
                  
                  {schedule.daysOfWeek?.length === 0 && (
                    <p className="text-sm text-red-400">
                      ⚠️ Sélectionnez au moins un jour
                    </p>
                  )}
                </Card>

                {/* Plage horaire */}
                <Card glass className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    🕐 Plage horaire
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-[var(--color-text-muted)]">
                        De
                      </label>
                      <input
                        type="time"
                        value={schedule.timeRange?.start || '09:00'}
                        onChange={(e) => handleTimeChange('start', e.target.value)}
                        className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 
                                   text-[var(--color-text)] focus:border-[var(--color-primary)] 
                                   focus:outline-none transition-colors"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2 text-[var(--color-text-muted)]">
                        À
                      </label>
                      <input
                        type="time"
                        value={schedule.timeRange?.end || '18:00'}
                        onChange={(e) => handleTimeChange('end', e.target.value)}
                        className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 
                                   text-[var(--color-text)] focus:border-[var(--color-primary)] 
                                   focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                </Card>

                {/* Aperçu */}
                {formattedPreview && (
                  <Card glass className="bg-[var(--color-primary)]/10 border-[var(--color-primary)]/30">
                    <h4 className="font-semibold text-sm mb-2">📝 Aperçu</h4>
                    <p className="text-[var(--color-text)]">{formattedPreview}</p>
                  </Card>
                )}

                {/* Erreurs */}
                {errors.length > 0 && (
                  <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    {errors.map((error, index) => (
                      <p key={index} className="text-sm text-red-400 flex items-center gap-2">
                        ⚠️ {error}
                      </p>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Info */}
          {!schedule.enabled && (
            <p className="text-sm text-[var(--color-text-muted)] text-center">
              Ce lien sera toujours visible si la planification est désactivée
            </p>
          )}
        </div>
      </Modal.Body>
      
      <Modal.Footer>
        <Button variant="ghost" onClick={onClose}>
          Annuler
        </Button>
        <Button 
          variant="primary" 
          onClick={handleSave}
          disabled={errors.length > 0}
        >
          Sauvegarder
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

/**
 * Badge indicatif de planning sur un lien
 */
export const ScheduleBadge = ({ schedule }) => {
  const { formatSchedule, isLinkCurrentlyActive, getLinkScheduleStatus } = useScheduledLinks();
  
  if (!schedule || !schedule.enabled) return null;
  
  const status = getLinkScheduleStatus({ schedule });
  const formatted = formatSchedule(schedule);
  
  const colorClasses = {
    green: 'bg-green-500/20 text-green-400 border-green-500/30',
    yellow: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    blue: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    red: 'bg-red-500/20 text-red-400 border-red-500/30',
    gray: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
  };

  return (
    <div 
      className={`
        inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium
        border ${colorClasses[status.color]}
      `}
      title={formatted}
    >
      <span>📅</span>
      <span className="truncate max-w-[150px]">{status.label}</span>
    </div>
  );
};

/**
 * Indicateur visuel simple pour la liste des liens
 */
export const ScheduleIndicator = ({ schedule }) => {
  const { isLinkCurrentlyActive } = useScheduledLinks();

  if (!schedule || !schedule.enabled) return null;

  const isActive = isLinkCurrentlyActive({ schedule });
  
  return (
    <span 
      className={`
        w-2 h-2 rounded-full
        ${isActive ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}
      `}
      title={isActive ? 'En cours de diffusion' : 'Programmé'}
    />
  );
};
