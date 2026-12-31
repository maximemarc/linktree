import { useState, useCallback, useEffect } from 'react';

/**
 * Provider de cartes supportés
 */
export const MAP_PROVIDERS = {
  google: {
    name: 'Google Maps',
    icon: '🗺️',
    embedUrl: (params) => {
      const { query, zoom, mapType } = params;
      return `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1!2d0!3d0!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMDDCsDAwJzAwLjAiTiAwMMKwMDAnMDAuMCJF!5e${mapType === 'satellite' ? '1' : '0'}!3m2!1sfr!2sfr!4v1!5m1!1sfr&q=${encodeURIComponent(query)}&zoom=${zoom}`;
    },
    directionsUrl: (address) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`
  },
  openstreetmap: {
    name: 'OpenStreetMap',
    icon: '🌍',
    embedUrl: (params) => {
      const { lat, lng, zoom } = params;
      // Utiliser un service d'embed OSM comme Leaflet ou un iframe vers openstreetmap.org
      return `https://www.openstreetmap.org/export/embed.html?bbox=${lng-0.01}%2C${lat-0.01}%2C${lng+0.01}%2C${lat+0.01}&layer=mapnik&marker=${lat}%2C${lng}`;
    },
    directionsUrl: (address) => `https://www.openstreetmap.org/directions?to=${encodeURIComponent(address)}`
  },
  mapbox: {
    name: 'Mapbox',
    icon: '📍',
    // Note: Mapbox nécessite un token d'API
    embedUrl: (params) => {
      const { lat, lng, zoom, token, style = 'streets-v11' } = params;
      if (!token) return null;
      return `https://api.mapbox.com/styles/v1/mapbox/${style}/static/pin-s+ff0000(${lng},${lat})/${lng},${lat},${zoom}/600x400?access_token=${token}`;
    },
    directionsUrl: (address) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`
  }
};

/**
 * Configuration par défaut du widget carte
 */
export const DEFAULT_MAP_CONFIG = {
  provider: 'google',
  address: '',
  coordinates: null, // { lat: number, lng: number }
  zoom: 15,
  height: 300,
  mapType: 'roadmap', // 'roadmap', 'satellite', 'terrain'
  showMarker: true,
  showDirections: true,
  showInfoWindow: true,
  title: '',
  description: '',
  customMarker: null, // URL d'une image personnalisée
  apiKey: null // Pour Google Maps ou Mapbox
};

/**
 * Hook pour gérer le widget carte
 */
export const useMapWidget = (initialConfig = {}) => {
  const [config, setConfig] = useState({ ...DEFAULT_MAP_CONFIG, ...initialConfig });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [geocodedCoordinates, setGeocodedCoordinates] = useState(null);

  /**
   * Géocode une adresse pour obtenir les coordonnées
   * Utilise l'API Nominatim d'OpenStreetMap (gratuite, pas de clé requise)
   */
  const geocodeAddress = useCallback(async (address) => {
    if (!address || address.trim().length < 3) {
      setGeocodedCoordinates(null);
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Utiliser Nominatim (OpenStreetMap) pour le géocodage
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
        {
          headers: {
            'Accept-Language': 'fr-FR,fr;q=0.9'
          }
        }
      );

      if (!response.ok) {
        throw new Error('Erreur lors du géocodage');
      }

      const data = await response.json();

      if (data && data.length > 0) {
        const { lat, lon, display_name } = data[0];
        const coords = { 
          lat: parseFloat(lat), 
          lng: parseFloat(lon),
          displayName: display_name
        };
        setGeocodedCoordinates(coords);
        return coords;
      } else {
        setError('Adresse non trouvée');
        return null;
      }
    } catch (err) {
      setError(err.message || 'Erreur de géocodage');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Met à jour la configuration
   */
  const updateConfig = useCallback((updates) => {
    setConfig(prev => ({ ...prev, ...updates }));
  }, []);

  /**
   * Change le provider de carte
   */
  const setProvider = useCallback((provider) => {
    if (MAP_PROVIDERS[provider]) {
      setConfig(prev => ({ ...prev, provider }));
    }
  }, []);

  /**
   * Définit l'adresse et déclenche le géocodage
   */
  const setAddress = useCallback(async (address) => {
    updateConfig({ address });
    if (address && address.length > 3) {
      await geocodeAddress(address);
    }
  }, [updateConfig, geocodeAddress]);

  /**
   * Définit les coordonnées directement
   */
  const setCoordinates = useCallback((lat, lng) => {
    setConfig(prev => ({ 
      ...prev, 
      coordinates: { lat, lng },
      address: prev.address || `${lat}, ${lng}`
    }));
  }, []);

  /**
   * Obtient l'URL d'embed pour le provider actuel
   */
  const getEmbedUrl = useCallback(() => {
    const provider = MAP_PROVIDERS[config.provider];
    if (!provider) return null;

    const coords = config.coordinates || geocodedCoordinates;
    
    const params = {
      query: config.address,
      lat: coords?.lat || 48.8566, // Paris par défaut
      lng: coords?.lng || 2.3522,
      zoom: config.zoom,
      mapType: config.mapType,
      token: config.apiKey
    };

    return provider.embedUrl(params);
  }, [config, geocodedCoordinates]);

  /**
   * Obtient l'URL pour les directions
   */
  const getDirectionsUrl = useCallback(() => {
    const provider = MAP_PROVIDERS[config.provider];
    if (!provider) return null;

    const address = config.address || (config.coordinates ? 
      `${config.coordinates.lat},${config.coordinates.lng}` : '');
    
    return provider.directionsUrl(address);
  }, [config]);

  /**
   * Génère un lien partageable
   */
  const getShareUrl = useCallback(() => {
    const coords = config.coordinates || geocodedCoordinates;
    if (!coords) return null;

    switch (config.provider) {
      case 'google':
        return `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
      case 'openstreetmap':
        return `https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lng}#map=${config.zoom}/${coords.lat}/${coords.lng}`;
      default:
        return null;
    }
  }, [config, geocodedCoordinates]);

  /**
   * Valide la configuration
   */
  const validate = useCallback(() => {
    const errors = [];
    
    if (!config.address && !config.coordinates) {
      errors.push('Une adresse ou des coordonnées sont requises');
    }
    
    if (config.zoom < 1 || config.zoom > 20) {
      errors.push('Le zoom doit être entre 1 et 20');
    }
    
    if (config.height < 100 || config.height > 800) {
      errors.push('La hauteur doit être entre 100px et 800px');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }, [config]);

  // Géocoder automatiquement si l'adresse change
  useEffect(() => {
    if (config.address && !config.coordinates && !geocodedCoordinates) {
      const timeoutId = setTimeout(() => {
        geocodeAddress(config.address);
      }, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [config.address, config.coordinates, geocodedCoordinates, geocodeAddress]);

  return {
    config,
    isLoading,
    error,
    coordinates: config.coordinates || geocodedCoordinates,
    geocodedCoordinates,
    
    // Actions
    updateConfig,
    setProvider,
    setAddress,
    setCoordinates,
    geocodeAddress,
    
    // URLs
    getEmbedUrl,
    getDirectionsUrl,
    getShareUrl,
    
    // Validation
    validate,
    
    // Helpers
    providers: MAP_PROVIDERS
  };
};

/**
 * Hook pour détecter la position de l'utilisateur
 */
export const useGeolocation = () => {
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const getCurrentPosition = useCallback(() => {
    if (!navigator.geolocation) {
      setError('La géolocalisation n\'est pas supportée');
      return;
    }

    setIsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy
        });
        setIsLoading(false);
      },
      (err) => {
        setError(err.message || 'Erreur de géolocalisation');
        setIsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  }, []);

  return { position, error, isLoading, getCurrentPosition };
};
