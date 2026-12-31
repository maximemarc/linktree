import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Input } from '../../../shared/ui/Input/Input';
import { Button } from '../../../shared/ui/Button/Button';

// Données météo simulées (à remplacer par API réelle en production)
const MOCK_WEATHER_DATA = {
  'Paris': {
    temp: 18,
    feelsLike: 16,
    condition: 'Partiellement nuageux',
    icon: '⛅',
    humidity: 65,
    wind: 12,
    pressure: 1013,
    uv: 4,
    visibility: 10,
    forecast: [
      { day: 'Aujourd\'hui', temp: 18, icon: '⛅', condition: 'Nuageux' },
      { day: 'Demain', temp: 20, icon: '☀️', condition: 'Ensoleillé' },
      { day: 'Mercredi', temp: 17, icon: '🌧️', condition: 'Pluvieux' },
      { day: 'Jeudi', temp: 19, icon: '⛅', condition: 'Nuageux' },
      { day: 'Vendredi', temp: 22, icon: '☀️', condition: 'Ensoleillé' },
    ]
  },
  'Lyon': {
    temp: 21,
    feelsLike: 22,
    condition: 'Ensoleillé',
    icon: '☀️',
    humidity: 45,
    wind: 8,
    pressure: 1015,
    uv: 6,
    visibility: 10,
    forecast: [
      { day: 'Aujourd\'hui', temp: 21, icon: '☀️', condition: 'Ensoleillé' },
      { day: 'Demain', temp: 23, icon: '☀️', condition: 'Ensoleillé' },
      { day: 'Mercredi', temp: 19, icon: '⛅', condition: 'Nuageux' },
      { day: 'Jeudi', temp: 18, icon: '🌧️', condition: 'Pluvieux' },
      { day: 'Vendredi', temp: 20, icon: '⛅', condition: 'Nuageux' },
    ]
  },
  'Marseille': {
    temp: 25,
    feelsLike: 27,
    condition: 'Ensoleillé',
    icon: '☀️',
    humidity: 55,
    wind: 15,
    pressure: 1012,
    uv: 8,
    visibility: 10,
    forecast: [
      { day: 'Aujourd\'hui', temp: 25, icon: '☀️', condition: 'Ensoleillé' },
      { day: 'Demain', temp: 26, icon: '☀️', condition: 'Ensoleillé' },
      { day: 'Mercredi', temp: 24, icon: '☀️', condition: 'Ensoleillé' },
      { day: 'Jeudi', temp: 22, icon: '⛅', condition: 'Nuageux' },
      { day: 'Vendredi', temp: 23, icon: '☀️', condition: 'Ensoleillé' },
    ]
  },
  'Bordeaux': {
    temp: 19,
    feelsLike: 18,
    condition: 'Pluvieux',
    icon: '🌧️',
    humidity: 80,
    wind: 18,
    pressure: 1008,
    uv: 2,
    visibility: 8,
    forecast: [
      { day: 'Aujourd\'hui', temp: 19, icon: '🌧️', condition: 'Pluvieux' },
      { day: 'Demain', temp: 17, icon: '🌧️', condition: 'Pluvieux' },
      { day: 'Mercredi', temp: 18, icon: '⛅', condition: 'Nuageux' },
      { day: 'Jeudi', temp: 20, icon: '☀️', condition: 'Ensoleillé' },
      { day: 'Vendredi', temp: 21, icon: '☀️', condition: 'Ensoleillé' },
    ]
  },
  'Lille': {
    temp: 15,
    feelsLike: 13,
    condition: 'Nuageux',
    icon: '☁️',
    humidity: 70,
    wind: 20,
    pressure: 1010,
    uv: 3,
    visibility: 9,
    forecast: [
      { day: 'Aujourd\'hui', temp: 15, icon: '☁️', condition: 'Nuageux' },
      { day: 'Demain', temp: 16, icon: '⛅', condition: 'Nuageux' },
      { day: 'Mercredi', temp: 14, icon: '🌧️', condition: 'Pluvieux' },
      { day: 'Jeudi', temp: 15, icon: '☁️', condition: 'Nuageux' },
      { day: 'Vendredi', temp: 17, icon: '⛅', condition: 'Nuageux' },
    ]
  }
};

// Générateur de données météo aléatoires pour les villes non listées
const generateWeatherData = (city) => {
  const conditions = [
    { condition: 'Ensoleillé', icon: '☀️', min: 20, max: 30 },
    { condition: 'Partiellement nuageux', icon: '⛅', min: 15, max: 25 },
    { condition: 'Nuageux', icon: '☁️', min: 12, max: 20 },
    { condition: 'Pluvieux', icon: '🌧️', min: 10, max: 18 },
    { condition: 'Orageux', icon: '⛈️', min: 15, max: 22 },
  ];
  
  const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
  const baseTemp = Math.floor(Math.random() * (randomCondition.max - randomCondition.min) + randomCondition.min);
  
  const forecast = [];
  const days = ['Aujourd\'hui', 'Demain', 'Mercredi', 'Jeudi', 'Vendredi'];
  
  for (let i = 0; i < 5; i++) {
    const dayCondition = conditions[Math.floor(Math.random() * conditions.length)];
    forecast.push({
      day: days[i],
      temp: baseTemp + Math.floor(Math.random() * 6 - 3),
      icon: dayCondition.icon,
      condition: dayCondition.condition
    });
  }
  
  return {
    temp: baseTemp,
    feelsLike: baseTemp + Math.floor(Math.random() * 4 - 2),
    condition: randomCondition.condition,
    icon: randomCondition.icon,
    humidity: Math.floor(Math.random() * 40 + 40),
    wind: Math.floor(Math.random() * 20 + 5),
    pressure: Math.floor(Math.random() * 30 + 1000),
    uv: Math.floor(Math.random() * 10),
    visibility: Math.floor(Math.random() * 5 + 5),
    forecast
  };
};

const getWeatherData = async (city) => {
  // Simuler un appel API
  await new Promise(resolve => setTimeout(resolve, 800));
  
  if (MOCK_WEATHER_DATA[city]) {
    return MOCK_WEATHER_DATA[city];
  }
  
  return generateWeatherData(city);
};

/**
 * Widget Météo complet avec géolocalisation et prévisions
 */
export const WeatherWidget = ({ isPreview = false, config: savedConfig, onConfigChange }) => {
  const [config, setConfig] = useState(savedConfig || {
    location: '',
    useGeolocation: true,
    units: 'metric',
    display: 'full', // 'full' | 'compact' | 'minimal'
    days: 5,
    showDetails: true,
    autoTheme: true,
  });
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Synchroniser avec config persistée
  useEffect(() => {
    if (savedConfig?.location && !config.location) {
      setConfig(savedConfig);
    }
  }, [savedConfig]);

  // Persister les changements de config
  const updateConfig = useCallback((updater) => {
    setConfig(prev => {
      const newConfig = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      onConfigChange?.(newConfig);
      return newConfig;
    });
  }, [onConfigChange]);

  const fetchWeather = useCallback(async (location) => {
    if (!location) return;
    
    setLoading(true);
    setError('');
    
    try {
      const data = await getWeatherData(location);
      setWeather(data);
    } catch (err) {
      setError('Impossible de récupérer la météo');
    } finally {
      setLoading(false);
    }
  }, []);

  // Géolocalisation
  useEffect(() => {
    if (config.useGeolocation && !config.location && !isPreview) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            // En production, faire du reverse geocoding ici
            // Pour l'instant, on utilise une ville par défaut
            updateConfig(prev => ({ ...prev, location: 'Paris' }));
            fetchWeather('Paris');
          },
          () => {
            updateConfig(prev => ({ ...prev, location: 'Paris' }));
            fetchWeather('Paris');
          }
        );
      } else {
        setConfig(prev => ({ ...prev, location: 'Paris' }));
        fetchWeather('Paris');
      }
    }
  }, [config.useGeolocation, config.location, isPreview, fetchWeather]);

  // Mettre à jour quand la location change
  useEffect(() => {
    if (config.location) {
      fetchWeather(config.location);
    }
  }, [config.location, fetchWeather]);

  const getBackgroundGradient = (condition) => {
    if (!config.autoTheme) return 'from-blue-500 to-blue-700';
    
    switch (condition) {
      case 'Ensoleillé': return 'from-yellow-400 to-orange-500';
      case 'Partiellement nuageux': return 'from-blue-400 to-blue-600';
      case 'Nuageux': return 'from-gray-400 to-gray-600';
      case 'Pluvieux': return 'from-blue-600 to-gray-700';
      case 'Orageux': return 'from-gray-700 to-purple-800';
      default: return 'from-blue-500 to-blue-700';
    }
  };

  if (isPreview) {
    return (
      <Card glass className="overflow-hidden">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">🌤️</span>
          <div className="flex-1">
            <h4 className="font-semibold">Météo</h4>
            <p className="text-xs text-[var(--color-text-muted)]">
              {weather ? weather.location || config.location : 'Configurer'}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex gap-2">
            <button
              onClick={() => updateConfig(prev => ({ ...prev, useGeolocation: true, location: '' }))}
              className={`flex-1 py-2 px-3 rounded-lg text-sm transition-colors ${
                config.useGeolocation ? 'bg-[var(--color-primary)] text-white' : 'bg-white/10'
              }`}
            >
              📍 Auto (géoloc)
            </button>
            <button
              onClick={() => updateConfig(prev => ({ ...prev, useGeolocation: false }))}
              className={`flex-1 py-2 px-3 rounded-lg text-sm transition-colors ${
                !config.useGeolocation ? 'bg-[var(--color-primary)] text-white' : 'bg-white/10'
              }`}
            >
              🏙️ Ville
            </button>
          </div>

          {!config.useGeolocation && (
            <Input
              placeholder="Nom de la ville (ex: Paris)"
              value={config.location}
              onChange={(e) => updateConfig(prev => ({ ...prev, location: e.target.value }))}
              helper="Essayez: Paris, Lyon, Marseille, Bordeaux, Lille"
              fullWidth
            />
          )}

          <div className="grid grid-cols-2 gap-2">
            <select
              value={config.display}
              onChange={(e) => updateConfig(prev => ({ ...prev, display: e.target.value }))}
              className="bg-white/10 rounded-lg px-3 py-2 text-sm"
            >
              <option value="full" className="bg-base-100 text-base-content">Complet</option>
              <option value="compact" className="bg-base-100 text-base-content">Compact</option>
              <option value="minimal" className="bg-base-100 text-base-content">Minimal</option>
            </select>
            <select
              value={config.days}
              onChange={(e) => updateConfig(prev => ({ ...prev, days: Number(e.target.value) }))}
              className="bg-white/10 rounded-lg px-3 py-2 text-sm"
            >
              <option value={3} className="bg-base-100 text-base-content">3 jours</option>
              <option value={5} className="bg-base-100 text-base-content">5 jours</option>
              <option value={7} className="bg-base-100 text-base-content">7 jours</option>
            </select>
          </div>

          <label className="flex items-center gap-2 p-2 rounded-lg bg-white/5 cursor-pointer">
            <input
              type="checkbox"
              checked={config.showDetails}
              onChange={(e) => updateConfig(prev => ({ ...prev, showDetails: e.target.checked }))}
              className="rounded"
            />
            <span className="text-sm">Afficher les détails (humidité, vent...)</span>
          </label>

          <label className="flex items-center gap-2 p-2 rounded-lg bg-white/5 cursor-pointer">
            <input
              type="checkbox"
              checked={config.autoTheme}
              onChange={(e) => updateConfig(prev => ({ ...prev, autoTheme: e.target.checked }))}
              className="rounded"
            />
            <span className="text-sm">Thème adapté à la météo</span>
          </label>

          {weather && (
            <div className="mt-4 p-3 rounded-xl bg-gradient-to-br from-white/10 to-white/5">
              <p className="text-xs text-[var(--color-text-muted)] mb-2">Aperçu :</p>
              <MiniWeatherDisplay weather={weather} display={config.display} />
            </div>
          )}
        </div>
      </Card>
    );
  }

  // Mode public
  if (!weather) {
    return (
      <div className="w-full p-4 rounded-xl bg-white/5 text-center">
        <p className="text-[var(--color-text-muted)]">Chargement de la météo...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <Card 
        glass 
        className={`overflow-hidden ${config.autoTheme ? `bg-gradient-to-br ${getBackgroundGradient(weather.condition)} bg-opacity-20` : ''}`}
      >
        {config.display === 'minimal' ? (
          <MinimalWeather weather={weather} location={config.location} />
        ) : config.display === 'compact' ? (
          <CompactWeather weather={weather} location={config.location} days={config.days} />
        ) : (
          <FullWeather weather={weather} location={config.location} days={config.days} showDetails={config.showDetails} />
        )}
      </Card>
    </motion.div>
  );
};

// Affichage minimal (température + icône uniquement)
const MinimalWeather = ({ weather, location }) => (
  <div className="flex items-center justify-between p-4">
    <div className="flex items-center gap-3">
      <span className="text-4xl">{weather.icon}</span>
      <div>
        <p className="text-2xl font-bold">{weather.temp}°C</p>
        <p className="text-sm text-white/70">{weather.condition}</p>
      </div>
    </div>
    <p className="text-sm text-white/70">{location}</p>
  </div>
);

// Affichage compact (actuel + 3 jours)
const CompactWeather = ({ weather, location, days }) => (
  <div className="p-4">
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-3">
        <span className="text-5xl">{weather.icon}</span>
        <div>
          <p className="text-3xl font-bold">{weather.temp}°C</p>
          <p className="text-sm text-white/70">{weather.condition}</p>
          <p className="text-xs text-white/50">{location}</p>
        </div>
      </div>
      <div className="text-right text-sm">
        <p>💧 {weather.humidity}%</p>
        <p>💨 {weather.wind} km/h</p>
      </div>
    </div>
    
    {/* Prévisions */}
    <div className="flex justify-between gap-2 pt-4 border-t border-white/10">
      {weather.forecast.slice(0, days).map((day, i) => (
        <div key={i} className="text-center flex-1">
          <p className="text-xs text-white/60 mb-1">{day.day.slice(0, 3)}</p>
          <p className="text-lg mb-1">{day.icon}</p>
          <p className="text-sm font-semibold">{day.temp}°</p>
        </div>
      ))}
    </div>
  </div>
);

// Affichage complet (toutes les infos)
const FullWeather = ({ weather, location, days, showDetails }) => (
  <div className="p-5">
    {/* Header */}
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-4">
        <motion.span 
          className="text-6xl"
          animate={{ 
            rotate: weather.condition === 'Ensoleillé' ? [0, 10, -10, 0] : 0,
            scale: weather.condition === 'Ensoleillé' ? [1, 1.1, 1] : 1
          }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          {weather.icon}
        </motion.span>
        <div>
          <p className="text-4xl font-bold">{weather.temp}°C</p>
          <p className="text-lg text-white/80">{weather.condition}</p>
          <p className="text-sm text-white/60">Ressenti {weather.feelsLike}°C</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-lg font-semibold">{location}</p>
        <p className="text-sm text-white/60">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </div>
    </div>

    {/* Détails */}
    {showDetails && (
      <div className="grid grid-cols-4 gap-3 mb-6 p-4 rounded-xl bg-white/10">
        <DetailItem icon="💧" label="Humidité" value={`${weather.humidity}%`} />
        <DetailItem icon="💨" label="Vent" value={`${weather.wind} km/h`} />
        <DetailItem icon="👁️" label="Visibilité" value={`${weather.visibility} km`} />
        <DetailItem icon="☀️" label="UV" value={weather.uv} />
      </div>
    )}

    {/* Prévisions */}
    <div>
      <p className="text-sm font-semibold mb-3 text-white/80">Prévisions</p>
      <div className="grid grid-cols-5 gap-2">
        {weather.forecast.slice(0, days).map((day, i) => (
          <motion.div 
            key={i} 
            className="text-center p-3 rounded-xl bg-white/10"
            whileHover={{ scale: 1.05 }}
          >
            <p className="text-xs text-white/60 mb-1">{day.day}</p>
            <p className="text-2xl mb-1">{day.icon}</p>
            <p className="text-sm font-semibold">{day.temp}°</p>
            <p className="text-[10px] text-white/50 truncate">{day.condition}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </div>
);

const DetailItem = ({ icon, label, value }) => (
  <div className="text-center">
    <p className="text-lg mb-1">{icon}</p>
    <p className="text-xs text-white/60">{label}</p>
    <p className="text-sm font-semibold">{value}</p>
  </div>
);

// Mini aperçu pour l'éditeur
const MiniWeatherDisplay = ({ weather, display }) => (
  <div className="flex items-center gap-3">
    <span className="text-3xl">{weather.icon}</span>
    <div>
      <p className="text-xl font-bold">{weather.temp}°C</p>
      <p className="text-xs text-white/70">{weather.condition}</p>
    </div>
  </div>
);
