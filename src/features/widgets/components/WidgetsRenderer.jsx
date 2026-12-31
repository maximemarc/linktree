import { motion } from 'framer-motion';
import { SpotifyWidget } from './SpotifyWidget';
import { YouTubeWidget } from './YouTubeWidget';
import { CountdownWidget } from './CountdownWidget';
import { NewsletterWidget } from './NewsletterWidget';
import { TwitchWidget } from './TwitchWidget';
import { SoundCloudWidget } from './SoundCloudWidget';
import { TikTokWidget } from './TikTokWidget';
import { CalendarWidget } from '../../calendar/components/CalendarWidget';
import { WeatherWidget } from '../../weather/components/WeatherWidget';
import { MapWidget } from '../../map/components/MapWidget';

/**
 * Mapping des widgets disponibles
 */
const WIDGET_COMPONENTS = {
  spotify: SpotifyWidget,
  youtube: YouTubeWidget,
  twitch: TwitchWidget,
  soundcloud: SoundCloudWidget,
  tiktok: TikTokWidget,
  calendar: CalendarWidget,
  weather: WeatherWidget,
  countdown: CountdownWidget,
  newsletter: NewsletterWidget,
  map: MapWidget
};

/**
 * Rendu des widgets sur la page publique
 * Chaque widget a sa propre taille (full ou half) stockée dans widgetConfigs[id].size
 */
export const WidgetsRenderer = ({ widgets = [], widgetConfigs = {} }) => {
  if (!widgets || widgets.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="mt-8 flex flex-wrap gap-4"
    >
      {widgets.map((widgetId, index) => {
        const WidgetComponent = WIDGET_COMPONENTS[widgetId];
        if (!WidgetComponent) return null;

        const size = widgetConfigs[widgetId]?.size || 'full';
        const isHalf = size === 'half';

        return (
          <motion.div
            key={widgetId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
            className={isHalf ? 'w-full sm:w-[calc(50%-0.5rem)]' : 'w-full'}
          >
            <WidgetComponent config={widgetConfigs[widgetId]} />
          </motion.div>
        );
      })}
    </motion.div>
  );
};
