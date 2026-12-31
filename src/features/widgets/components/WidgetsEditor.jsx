import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useProfile } from '../../../core/hooks/useProfile';
import { useGamification, XP_REWARDS } from '../../../core/hooks/useGamification';
import { Card } from '../../../shared/ui/Card/Card';
import { Button } from '../../../shared/ui/Button/Button';
import { SpotifyWidget } from './SpotifyWidget';
import { YouTubeWidget } from './YouTubeWidget';
import { CountdownWidget } from './CountdownWidget';
import { NewsletterWidget } from './NewsletterWidget';
import { CalendarWidget } from '../../calendar/components/CalendarWidget';
import { WeatherWidget } from '../../weather/components/WeatherWidget';
import { XpNotification } from '../../gamification/components/XpNotification';

/**
 * Éditeur de widgets - Permet d'ajouter et configurer des widgets avec gamification
 */
export const WidgetsEditor = () => {
  const { profile, updateWidgets } = useProfile();
  const [activeWidgets, setActiveWidgets] = useState(profile.widgets || []);
  const [xpNotification, setXpNotification] = useState(null);
  const { awardXP, awardXPOnce, unlockBadge } = useGamification();

  // Synchroniser avec le profil quand il change
  useEffect(() => {
    if (profile.widgets) {
      setActiveWidgets(profile.widgets);
    }
  }, [profile.widgets]);

  const availableWidgets = [
    {
      id: 'spotify',
      name: 'Spotify',
      icon: '🎵',
      description: 'Intégrez une playlist ou morceau',
      component: SpotifyWidget
    },
    {
      id: 'youtube',
      name: 'YouTube',
      icon: '📺',
      description: 'Intégrez une vidéo',
      component: YouTubeWidget
    },
    {
      id: 'calendar',
      name: 'Calendrier',
      icon: '📅',
      description: 'Prenez des rendez-vous (Calendly, Google)',
      component: CalendarWidget
    },
    {
      id: 'weather',
      name: 'Météo',
      icon: '🌤️',
      description: 'Météo locale avec prévisions',
      component: WeatherWidget
    },
    {
      id: 'countdown',
      name: 'Compte à rebours',
      icon: '⏰',
      description: 'Créez un compte à rebours pour un événement',
      component: CountdownWidget
    },
    {
      id: 'newsletter',
      name: 'Newsletter',
      icon: '📧',
      description: 'Collectez des emails',
      component: NewsletterWidget
    }
  ];

  const comingSoonWidgets = [
    {
      id: 'map',
      name: 'Carte',
      icon: '🗺️',
      description: 'Votre localisation'
    },
    {
      id: 'payment',
      name: 'Paiement',
      icon: '💰',
      description: 'Recevez des dons'
    },
    {
      id: 'testimonials',
      name: 'Témoignages',
      icon: '💬',
      description: 'Avis de vos clients'
    },
    {
      id: 'social',
      name: 'Stats Sociaux',
      icon: '📊',
      description: 'Followers en temps réel'
    }
  ];

  const addWidget = (widgetId) => {
    if (!activeWidgets.includes(widgetId)) {
      const newWidgets = [...activeWidgets, widgetId];
      setActiveWidgets(newWidgets);
      
      // Sauvegarder dans le profil
      updateWidgets(newWidgets);
      
      // Donner de l'XP pour l'ajout d'un widget (toujours)
      const result = awardXP('ADD_WIDGET', 'Widget ajouté 🧩');
      if (result.success) {
        setXpNotification({
          amount: result.amount,
          reason: result.reason
        });
      }
      
      // Débloquer le badge "Créatif" et XP one-time si c'est le premier widget
      if (activeWidgets.length === 0) {
        const result = unlockBadge('add_widget');
        if (result.unlocked) {
          setTimeout(() => {
            setXpNotification({
              amount: result.xpReward,
              reason: 'Badge débloqué : Créatif 🧩'
            });
          }, 1500);
        }
        // XP bonus one-time pour le premier widget
        const firstResult = awardXPOnce('FIRST_WIDGET', 'Premier widget ajouté! 🧩');
        if (firstResult.success) {
          setTimeout(() => {
            setXpNotification({
              amount: firstResult.amount,
              reason: firstResult.reason
            });
          }, 3000);
        }
      }
    }
  };

  const removeWidget = (widgetId) => {
    const newWidgets = activeWidgets.filter(id => id !== widgetId);
    setActiveWidgets(newWidgets);
    updateWidgets(newWidgets);
  };

  return (
    <div className="space-y-6">
      {/* Widgets actifs */}
      {activeWidgets.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">✅ Widgets actifs</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeWidgets.map((widgetId) => {
              const widget = availableWidgets.find(w => w.id === widgetId);
              if (!widget) return null;
              
              const WidgetComponent = widget.component;
              
              return (
                <motion.div
                  key={widgetId}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  layout
                >
                  <WidgetComponent isPreview />
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Widgets disponibles */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">🎨 Widgets disponibles</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {availableWidgets.map((widget) => {
            const isActive = activeWidgets.includes(widget.id);
            
            return (
              <motion.div
                key={widget.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card 
                  glass 
                  className={`relative ${isActive ? 'ring-1 ring-[var(--color-primary)]' : ''}`}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-3xl">{widget.icon}</span>
                    <div className="flex-1">
                      <h4 className="font-semibold">{widget.name}</h4>
                      <p className="text-sm text-[var(--color-text-muted)]">
                        {widget.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    {isActive ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        fullWidth
                        onClick={() => removeWidget(widget.id)}
                      >
                        ❌ Retirer
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        fullWidth
                        onClick={() => addWidget(widget.id)}
                      >
                        ➕ Ajouter (+{XP_REWARDS.ADD_WIDGET.amount} XP)
                      </Button>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Widgets à venir */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">🔜 Bientôt disponible</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {comingSoonWidgets.map((widget) => (
            <Card key={widget.id} glass className="opacity-50">
              <div className="text-center">
                <span className="text-3xl">{widget.icon}</span>
                <h4 className="font-semibold mt-2">{widget.name}</h4>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {widget.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Info */}
      <Card glass className="bg-gradient-to-r from-[var(--color-primary)]/10 to-[var(--color-secondary)]/10">
        <div className="flex items-center gap-4">
          <span className="text-3xl">💡</span>
          <div>
            <h4 className="font-semibold">Conseil</h4>
            <p className="text-sm text-[var(--color-text-muted)]">
              Les widgets apparaîtront sur votre page publique sous vos liens.
              N'en ajoutez pas trop pour garder une page épurée !
            </p>
          </div>
        </div>
      </Card>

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
