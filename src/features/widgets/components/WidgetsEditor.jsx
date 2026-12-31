import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove
} from '@dnd-kit/sortable';
import { useProfile } from '../../../core/hooks/useProfile';
import { useGamification, XP_REWARDS } from '../../../core/hooks/useGamification';
import { Card } from '../../../shared/ui/Card/Card';
import { Button } from '../../../shared/ui/Button/Button';
import { SortableWidgetItem } from './SortableWidgetItem';
import { SpotifyWidget } from './SpotifyWidget';
import { YouTubeWidget } from './YouTubeWidget';
import { TwitchWidget } from './TwitchWidget';
import { SoundCloudWidget } from './SoundCloudWidget';
import { TikTokWidget } from './TikTokWidget';
import { CountdownWidget } from './CountdownWidget';
import { NewsletterWidget } from './NewsletterWidget';
import { CalendarWidget } from '../../calendar/components/CalendarWidget';
import { WeatherWidget } from '../../weather/components/WeatherWidget';
import { MapWidget } from '../../map/components/MapWidget';
import { XpNotification } from '../../gamification/components/XpNotification';

/**
 * Éditeur de widgets - Permet d'ajouter, réordonner et configurer des widgets
 * Chaque widget a sa propre disposition (pleine largeur ou demi-largeur)
 */
export const WidgetsEditor = () => {
  const { profile, updateWidgets, updateWidgetConfig } = useProfile();
  const [activeWidgets, setActiveWidgets] = useState(profile.widgets || []);
  const [xpNotification, setXpNotification] = useState(null);
  const { onWidgetAdded } = useGamification();

  // Synchroniser avec le profil quand il change
  useEffect(() => {
    if (profile.widgets) {
      setActiveWidgets(profile.widgets);
    }
  }, [profile.widgets]);

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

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
      id: 'twitch',
      name: 'Twitch',
      icon: '🟣',
      description: 'Intégrez une chaîne, vidéo ou clip',
      component: TwitchWidget
    },
    {
      id: 'soundcloud',
      name: 'SoundCloud',
      icon: '🔊',
      description: 'Intégrez une piste ou playlist',
      component: SoundCloudWidget
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      icon: '🎵',
      description: 'Intégrez une vidéo TikTok',
      component: TikTokWidget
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
    },
    {
      id: 'map',
      name: 'Carte',
      icon: '🗺️',
      description: 'Affichez votre localisation',
      component: MapWidget
    }
  ];

  const comingSoonWidgets = [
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
      updateWidgets(newWidgets);

      const result = onWidgetAdded(widgetId);
      if (result.success) {
        setXpNotification({
          amount: result.amount,
          reason: 'Widget ajouté'
        });
      }
    }
  };

  const removeWidget = (widgetId) => {
    const newWidgets = activeWidgets.filter(id => id !== widgetId);
    setActiveWidgets(newWidgets);
    updateWidgets(newWidgets);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = activeWidgets.indexOf(active.id);
    const newIndex = activeWidgets.indexOf(over.id);
    const newOrder = arrayMove(activeWidgets, oldIndex, newIndex);
    setActiveWidgets(newOrder);
    updateWidgets(newOrder);
  };

  return (
    <div className="space-y-6">
      {/* Widgets actifs (draggable) */}
      {activeWidgets.length > 0 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold">Widgets actifs</h3>
            <p className="text-sm text-[var(--color-text-muted)]">
              Glissez-déposez pour réordonner. Choisissez la taille de chaque widget.
            </p>
          </div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={activeWidgets} strategy={verticalListSortingStrategy}>
              <div className="space-y-4">
                {activeWidgets.map((widgetId) => {
                  const widget = availableWidgets.find(w => w.id === widgetId);
                  if (!widget) return null;

                  return (
                    <SortableWidgetItem
                      key={widgetId}
                      widgetId={widgetId}
                      widget={widget}
                      config={profile.widgetConfigs?.[widgetId]}
                      onConfigChange={(config) => updateWidgetConfig(widgetId, config)}
                      onRemove={() => removeWidget(widgetId)}
                    />
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      )}

      {/* Widgets disponibles */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-lg font-semibold">Widgets disponibles</h3>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-4">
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
                  className={`relative h-full flex flex-col ${isActive ? 'ring-1 ring-[var(--color-primary)]' : ''}`}
                >
                  <div className="flex items-start gap-2 sm:gap-4">
                    <span className="text-xl sm:text-3xl">{widget.icon}</span>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm sm:text-base">{widget.name}</h4>
                      <p className="text-xs sm:text-sm text-[var(--color-text-muted)] line-clamp-2">
                        {widget.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto pt-3">
                    {isActive ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        fullWidth
                        onClick={() => removeWidget(widget.id)}
                      >
                        Retirer
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        fullWidth
                        onClick={() => addWidget(widget.id)}
                      >
                        <span className="hidden sm:inline">Ajouter (+{XP_REWARDS.ADD_WIDGET.amount} XP)</span>
                        <span className="sm:hidden">+ Ajouter</span>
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
      {comingSoonWidgets.length > 0 && (
        <div className="space-y-3 sm:space-y-4">
          <h3 className="text-lg font-semibold">Bientôt disponible</h3>
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {comingSoonWidgets.map((widget) => (
              <Card key={widget.id} glass className="opacity-50">
                <div className="text-center">
                  <span className="text-xl sm:text-3xl">{widget.icon}</span>
                  <h4 className="font-semibold text-xs sm:text-base mt-1 sm:mt-2">{widget.name}</h4>
                  <p className="text-[10px] sm:text-xs text-[var(--color-text-muted)] hidden sm:block">
                    {widget.description}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Info */}
      <Card glass className="bg-gradient-to-r from-[var(--color-primary)]/10 to-[var(--color-secondary)]/10">
        <div className="flex items-start gap-3 sm:gap-4">
          <svg className="w-6 h-6 sm:w-8 sm:h-8 text-[var(--color-primary)] flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
          </svg>
          <div>
            <h4 className="font-semibold text-sm sm:text-base">Conseil</h4>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
              Les widgets apparaîtront sur votre page publique sous vos liens.
              Utilisez les boutons de taille pour choisir pleine largeur ou demi-largeur.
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
