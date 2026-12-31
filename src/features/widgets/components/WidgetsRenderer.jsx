import { motion } from 'framer-motion';
import { SpotifyWidget } from './SpotifyWidget';
import { YouTubeWidget } from './YouTubeWidget';
import { CountdownWidget } from './CountdownWidget';
import { NewsletterWidget } from './NewsletterWidget';
import { CalendarWidget } from '../../calendar/components/CalendarWidget';
import { WeatherWidget } from '../../weather/components/WeatherWidget';

/**
 * Mapping des widgets disponibles
 */
const WIDGET_COMPONENTS = {
  spotify: SpotifyWidget,
  youtube: YouTubeWidget,
  calendar: CalendarWidget,
  weather: WeatherWidget,
  countdown: CountdownWidget,
  newsletter: NewsletterWidget
};

/**
 * Rendu des widgets sur la page publique
 */
export const WidgetsRenderer = ({ widgets = [] }) => {
  if (!widgets || widgets.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="mt-8 space-y-4"
    >
      {widgets.map((widgetId, index) => {
        const WidgetComponent = WIDGET_COMPONENTS[widgetId];
        if (!WidgetComponent) return null;

        return (
          <motion.div
            key={widgetId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
          >
            <WidgetComponent />
          </motion.div>
        );
      })}
    </motion.div>
  );
};
