import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Input } from '../../../shared/ui/Input/Input';
import { Button } from '../../../shared/ui/Button/Button';
import { Select } from '../../../shared/ui/Input/Input';

/**
 * Widget Calendrier - Intégration Calendly, Google Calendar, ou Cal.com
 */
export const CalendarWidget = ({ isPreview = false, config: savedConfig, onConfigChange }) => {
  const [localConfig, setLocalConfig] = useState(savedConfig || {
    provider: 'calendly',
    url: '',
    buttonText: 'Réserver un créneau',
    theme: 'auto',
    duration: 30,
    hideDetails: false,
    primaryColor: '#8A70FF',
  });
  const [showEmbed, setShowEmbed] = useState(!!savedConfig?.url);
  const [isLoading, setIsLoading] = useState(false);

  const providers = [
    { value: 'calendly', label: '📅 Calendly', icon: '📅' },
    { value: 'google', label: '🗓️ Google Calendar', icon: '🗓️' },
    { value: 'calcom', label: '📆 Cal.com', icon: '📆' },
    { value: 'savvycal', label: '✨ SavvyCal', icon: '✨' },
  ];

  const durations = [
    { value: 15, label: '15 minutes' },
    { value: 30, label: '30 minutes' },
    { value: 45, label: '45 minutes' },
    { value: 60, label: '1 heure' },
    { value: 90, label: '1h30' },
    { value: 120, label: '2 heures' },
  ];

  const themes = [
    { value: 'auto', label: 'Automatique' },
    { value: 'light', label: 'Clair' },
    { value: 'dark', label: 'Sombre' },
  ];

  /**
   * Convertit une URL en URL d'embed selon le provider
   */
  const getEmbedUrl = (url, provider) => {
    if (!url) return '';

    switch (provider) {
      case 'calendly': {
        // Format: https://calendly.com/username/event-type
        const calendlyMatch = url.match(/calendly\.com\/([^/]+)(?:\/(.+))?/);
        if (calendlyMatch) {
          const username = calendlyMatch[1];
          const eventType = calendlyMatch[2] || '';
          const theme = localConfig.theme === 'dark' ? '1' : '0';
          return `https://calendly.com/${username}/${eventType}?embed_type=Inline&hide_event_type_details=${localConfig.hideDetails ? '1' : '0'}&hide_gdpr_banner=1&primary_color=${localConfig.primaryColor.replace('#', '')}&theme=${theme}`;
        }
        return url;
      }

      case 'google':
        // Google Calendar Appointment Schedules
        if (url.includes('calendar.google.com')) {
          return url.replace('/calendar/', '/calendar/embed/');
        }
        return url;

      case 'calcom': {
        // Format: https://cal.com/username/event-type
        const calcomMatch = url.match(/cal\.com\/([^/]+)(?:\/(.+))?/);
        if (calcomMatch) {
          const username = calcomMatch[1];
          const eventType = calcomMatch[2] || '';
          const theme = localConfig.theme === 'dark' ? 'dark' : 'light';
          return `https://cal.com/${username}/${eventType}?embed=inline&theme=${theme}`;
        }
        return url;
      }

      case 'savvycal':
        // SavvyCal intégration
        if (url.includes('savvycal.com')) {
          return url + '?embed=1';
        }
        return url;

      default:
        return url;
    }
  };

  /**
   * Génère un lien de rendez-vous court
   */
  const getBookingLink = () => {
    const { url, provider } = localConfig;
    if (!url) return '#';

    if (provider === 'google' && !url.includes('calendar.google.com')) {
      // Créer un lien Google Calendar de base
      return `https://calendar.google.com/calendar/appointments/schedules?cid=${encodeURIComponent(url)}`;
    }

    return url;
  };

  // Synchroniser avec config persistée
  useEffect(() => {
    if (savedConfig?.url && !localConfig.url) {
      setLocalConfig(savedConfig);
      setShowEmbed(true);
    }
  }, [savedConfig]);

  const handleConfigUpdate = (updates) => {
    const newConfig = { ...localConfig, ...updates };
    setLocalConfig(newConfig);
    onConfigChange?.(newConfig);
  };

  const handleTest = async () => {
    setIsLoading(true);
    // Simuler une vérification
    await new Promise(r => setTimeout(r, 500));
    setShowEmbed(true);
    setIsLoading(false);
    onConfigChange?.(localConfig);
  };

  if (isPreview) {
    return (
      <Card glass className="overflow-hidden">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">📅</span>
          <div className="flex-1">
            <h4 className="font-semibold">Calendrier</h4>
            <p className="text-xs text-[var(--color-text-muted)]">
              {showEmbed ? 'Intégré' : 'Configurer'}
            </p>
          </div>
        </div>

        {!showEmbed ? (
          <div className="space-y-3">
            <Select
              label="Provider"
              options={providers}
              value={localConfig.provider}
              onChange={(e) => handleConfigUpdate({ provider: e.target.value })}
              fullWidth
            />

            <Input
              label="URL de votre calendrier"
              placeholder={
                localConfig.provider === 'calendly' 
                  ? 'https://calendly.com/votre-nom/30min'
                  : localConfig.provider === 'google'
                  ? 'https://calendar.google.com/...'
                  : 'https://cal.com/votre-nom/30min'
              }
              value={localConfig.url}
              onChange={(e) => handleConfigUpdate({ url: e.target.value })}
              helper={`Exemple: ${providers.find(p => p.value === localConfig.provider)?.label}`}
              fullWidth
            />

            <Input
              label="Texte du bouton"
              value={localConfig.buttonText}
              onChange={(e) => handleConfigUpdate({ buttonText: e.target.value })}
              fullWidth
            />

            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Durée"
                options={durations}
                value={localConfig.duration}
                onChange={(e) => handleConfigUpdate({ duration: Number(e.target.value) })}
                fullWidth
              />

              <Select
                label="Thème"
                options={themes}
                value={localConfig.theme}
                onChange={(e) => handleConfigUpdate({ theme: e.target.value })}
                fullWidth
              />
            </div>

            <label className="flex items-center gap-2 p-2 rounded-lg bg-white/5 cursor-pointer">
              <input
                type="checkbox"
                checked={localConfig.hideDetails}
                onChange={(e) => handleConfigUpdate({ hideDetails: e.target.checked })}
                className="rounded border-white/20"
              />
              <span className="text-sm">Masquer les détails de l'événement</span>
            </label>

            <Button 
              size="sm" 
              fullWidth 
              onClick={handleTest}
              isLoading={isLoading}
              disabled={!localConfig.url}
            >
              {isLoading ? 'Chargement...' : 'Aperçu'}
            </Button>
          </div>
        ) : (
          <div className="relative">
            <div className="aspect-[4/5] bg-white rounded-xl overflow-hidden">
              <iframe
                src={getEmbedUrl(localConfig.url, localConfig.provider)}
                width="100%"
                height="100%"
                frameBorder="0"
                title="Calendrier de rendez-vous"
                className="rounded-xl"
              />
            </div>
            <div className="flex gap-2 mt-3">
              <Button 
                variant="ghost" 
                size="sm" 
                fullWidth
                onClick={() => setShowEmbed(false)}
              >
                ✏️ Modifier
              </Button>
            </div>
          </div>
        )}
      </Card>
    );
  }

  // Mode public
  const embedUrl = getEmbedUrl(localConfig.url, localConfig.provider);

  // Ne rien afficher si pas d'URL configurée
  if (!localConfig.url) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      {localConfig.provider === 'google' && !embedUrl.includes('embed') ? (
        // Pour Google Calendar sans iframe, afficher un bouton
        <a
          href={getBookingLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full py-4 px-6 rounded-xl text-center font-semibold transition-all hover:scale-[1.02]"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          <span className="mr-2">{localConfig.buttonText.split(' ')[0]}</span>
          {localConfig.buttonText.replace(/^[^\s]+\s*/, '')}
        </a>
      ) : (
        <div className="space-y-4">
          <iframe
            src={embedUrl}
            width="100%"
            height="700"
            frameBorder="0"
            title="Calendrier de rendez-vous"
            className="rounded-xl"
          />
        </div>
      )}
    </motion.div>
  );
};

/**
 * Mini calendrier pour affichage compact
 */
export const CalendarMiniWidget = ({ config }) => {
  const [isHovered, setIsHovered] = useState(false);

  const getIcon = () => {
    switch (config?.provider) {
      case 'calendly': return '📅';
      case 'google': return '🗓️';
      case 'calcom': return '📆';
      default: return '📅';
    }
  };

  return (
    <motion.a
      href={config?.url || '#'}
      target="_blank"
      rel="noopener noreferrer"
      className="block w-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div 
        className="flex items-center gap-4 p-4 rounded-xl transition-all"
        style={{ 
          backgroundColor: 'var(--color-primary)',
          boxShadow: isHovered ? '0 10px 30px rgba(138,112,255,0.3)' : 'none'
        }}
      >
        <span className="text-3xl">{getIcon()}</span>
        <div className="flex-1">
          <p className="font-semibold text-white">{config?.buttonText || 'Prendre rendez-vous'}</p>
          <p className="text-sm text-white/70">
            {config?.duration ? `${config.duration} min • ` : ''}
            Cliquez pour voir les disponibilités
          </p>
        </div>
        <motion.span 
          animate={{ x: isHovered ? 5 : 0 }}
          className="text-white text-xl"
        >
          →
        </motion.span>
      </div>
    </motion.a>
  );
};
