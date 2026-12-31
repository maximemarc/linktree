import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Input } from '../../../shared/ui/Input/Input';
import { Button } from '../../../shared/ui/Button/Button';

/**
 * Widget Compte à rebours
 */
export const CountdownWidget = ({ isPreview = false, config, onConfigChange }) => {
  const [targetDate, setTargetDate] = useState(config?.targetDate || '');
  const [eventName, setEventName] = useState(config?.eventName || '');
  const [timeLeft, setTimeLeft] = useState(null);
  const [isActive, setIsActive] = useState(config?.isActive || false);

  // Synchroniser avec config persistée
  useEffect(() => {
    if (config?.isActive && !isActive) {
      setIsActive(true);
      setTargetDate(config.targetDate || '');
      setEventName(config.eventName || '');
    }
  }, [config]);

  useEffect(() => {
    if (!isActive || !targetDate) return;

    const calculateTimeLeft = () => {
      const difference = new Date(targetDate) - new Date();

      if (difference <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
        expired: false
      };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, isActive]);

  const handleStart = () => {
    if (targetDate && eventName) {
      setIsActive(true);
      onConfigChange?.({ targetDate, eventName, isActive: true });
    }
  };

  const handleStop = () => {
    setIsActive(false);
    onConfigChange?.({ targetDate, eventName, isActive: false });
  };

  const TimeUnit = ({ value, label }) => (
    <div className="text-center">
      <div className="bg-white/10 rounded-lg p-3 min-w-[60px]">
        <span className="text-2xl font-bold">{String(value).padStart(2, '0')}</span>
      </div>
      <span className="text-xs text-[var(--color-text-muted)] mt-1 block">{label}</span>
    </div>
  );

  if (isPreview) {
    return (
      <Card glass className="overflow-hidden">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">⏰</span>
          <div>
            <h4 className="font-semibold">Compte à rebours</h4>
            <p className="text-xs text-[var(--color-text-muted)]">
              {isActive ? eventName : 'Configurer'}
            </p>
          </div>
        </div>

        {!isActive ? (
          <div className="space-y-3">
            <Input
              placeholder="Nom de l'événement"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              fullWidth
            />
            <Input
              type="datetime-local"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              fullWidth
            />
            <Button size="sm" fullWidth onClick={handleStart}>
              Démarrer
            </Button>
          </div>
        ) : (
          <div className="relative">
            <h5 className="text-center font-semibold mb-4">{eventName}</h5>

            {timeLeft?.expired ? (
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="text-center py-4"
              >
                <span className="text-3xl">🎉</span>
                <p className="text-xl font-bold mt-2">C'est l'heure !</p>
              </motion.div>
            ) : (
              <div className="flex justify-center gap-2">
                <TimeUnit value={timeLeft?.days || 0} label="Jours" />
                <TimeUnit value={timeLeft?.hours || 0} label="Heures" />
                <TimeUnit value={timeLeft?.minutes || 0} label="Min" />
                <TimeUnit value={timeLeft?.seconds || 0} label="Sec" />
              </div>
            )}

            <button
              onClick={handleStop}
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full text-white text-xs hover:bg-red-600"
            >
              ×
            </button>
          </div>
        )}
      </Card>
    );
  }

  // Mode public — utiliser config persistée
  const displayActive = isActive || config?.isActive;
  const displayDate = targetDate || config?.targetDate;
  const displayName = eventName || config?.eventName;

  if (!displayActive || !displayDate) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <Card glass className="text-center">
        <h4 className="font-semibold mb-4">{displayName}</h4>

        {timeLeft?.expired ? (
          <div className="py-4">
            <span className="text-3xl">🎉</span>
            <p className="text-xl font-bold mt-2">C'est l'heure !</p>
          </div>
        ) : (
          <div className="flex justify-center gap-3">
            <TimeUnit value={timeLeft?.days || 0} label="Jours" />
            <TimeUnit value={timeLeft?.hours || 0} label="Heures" />
            <TimeUnit value={timeLeft?.minutes || 0} label="Min" />
            <TimeUnit value={timeLeft?.seconds || 0} label="Sec" />
          </div>
        )}
      </Card>
    </motion.div>
  );
};
