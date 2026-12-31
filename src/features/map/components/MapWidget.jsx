import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Button } from '../../../shared/ui/Button/Button';
import { useMapWidget, MAP_PROVIDERS } from '../../../core/hooks/useMapWidget';

/**
 * Widget Carte - Affiche une carte interactive avec marqueur
 */
export const MapWidget = ({ 
  config = {}, 
  isPreview = false,
  onConfigChange,
  className = '' 
}) => {
  const mapLogic = useMapWidget(config);
  const { 
    config: mapConfig, 
    coordinates,
    isLoading,
    error,
    getEmbedUrl,
    getDirectionsUrl,
    getShareUrl,
    validate,
    providers
  } = mapLogic;

  const [showDirections, setShowDirections] = useState(false);
  const [imageError, setImageError] = useState(false);

  // URL de la carte
  const embedUrl = getEmbedUrl();
  const directionsUrl = getDirectionsUrl();
  const shareUrl = getShareUrl();

  // Validation
  const validation = validate();

  // Gérer le clic sur l'itinéraire
  const handleDirections = useCallback(() => {
    if (directionsUrl) {
      window.open(directionsUrl, '_blank', 'noopener,noreferrer');
    }
  }, [directionsUrl]);

  // Gérer le partage
  const handleShare = useCallback(() => {
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    }
  }, [shareUrl]);

  // Mode édition/preview
  if (isPreview) {
    return (
      <MapWidgetPreview 
        mapLogic={mapLogic}
        onConfigChange={onConfigChange}
      />
    );
  }

  // Mode public
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`w-full ${className}`}
    >
      <Card glass className="overflow-hidden">
        {/* En-tête avec titre */}
        {(mapConfig.title || mapConfig.description) && (
          <div className="p-4 border-b border-white/10">
            {mapConfig.title && (
              <h3 className="text-lg font-semibold">{mapConfig.title}</h3>
            )}
            {mapConfig.description && (
              <p className="text-sm text-[var(--color-text-muted)] mt-1">
                {mapConfig.description}
              </p>
            )}
          </div>
        )}

        {/* Contenu de la carte */}
        <div 
          className="relative bg-gray-100"
          style={{ height: mapConfig.height }}
        >
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
              <div className="text-center">
                <div className="w-10 h-10 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-gray-600">Chargement de la carte...</p>
              </div>
            </div>
          ) : error ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
              <div className="text-center p-4">
                <p className="text-3xl mb-2">⚠️</p>
                <p className="text-sm text-red-600">{error}</p>
              </div>
            </div>
          ) : !validation.isValid ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
              <div className="text-center p-4">
                <p className="text-3xl mb-2">📍</p>
                <p className="text-sm text-gray-600">
                  {validation.errors[0]}
                </p>
              </div>
            </div>
          ) : mapConfig.provider === 'mapbox' && !mapConfig.apiKey ? (
            // Fallback Mapbox sans clé API
            <OpenStreetMapFallback 
              coordinates={coordinates}
              zoom={mapConfig.zoom}
              address={mapConfig.address}
            />
          ) : (
            <>
              {/* Iframe de la carte */}
              <iframe
                src={embedUrl}
                className="w-full h-full border-0"
                allow="fullscreen"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`Carte - ${mapConfig.address || 'Localisation'}`}
              />
              
              {/* Overlay avec actions */}
              {mapConfig.showDirections && directionsUrl && (
                <div className="absolute bottom-4 left-4 right-4">
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    onClick={handleDirections}
                    leftIcon={<span>🧭</span>}
                    className="shadow-lg"
                  >
                    Itinéraire
                  </Button>
                </div>
              )}
            </>
          )}

          {/* Badge du provider */}
          <div className="absolute top-4 left-4 px-3 py-1.5 bg-black/70 text-white text-xs rounded-full backdrop-blur-sm">
            <span className="mr-1">{providers[mapConfig.provider]?.icon}</span>
            {providers[mapConfig.provider]?.name}
          </div>
        </div>

        {/* Footer avec adresse */}
        {mapConfig.address && (
          <div className="px-4 py-3 bg-white/5 border-t border-white/10">
            <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
              <span>📍</span>
              <span className="truncate">{mapConfig.address}</span>
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
};

/**
 * Fallback OpenStreetMap quand Mapbox n'a pas de clé API
 */
const OpenStreetMapFallback = ({ coordinates, zoom, address }) => {
  if (!coordinates) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
        <p className="text-gray-500">Coordonnées non disponibles</p>
      </div>
    );
  }

  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${coordinates.lng-0.01}%2C${coordinates.lat-0.01}%2C${coordinates.lng+0.01}%2C${coordinates.lat+0.01}&layer=mapnik&marker=${coordinates.lat}%2C${coordinates.lng}`;
  
  return (
    <iframe
      src={osmUrl}
      className="w-full h-full border-0"
      allow="fullscreen"
      loading="lazy"
      title={`Carte - ${address || 'Localisation'}`}
    />
  );
};

/**
 * Preview/Édition du widget
 */
const MapWidgetPreview = ({ mapLogic, onConfigChange }) => {
  const { 
    config, 
    updateConfig, 
    setAddress, 
    isLoading, 
    error, 
    coordinates,
    geocodeAddress,
    providers 
  } = mapLogic;

  const [localAddress, setLocalAddress] = useState(config.address || '');

  // Gérer le changement d'adresse
  const handleAddressChange = (e) => {
    const value = e.target.value;
    setLocalAddress(value);
    if (value.length > 3) {
      setAddress(value);
    }
  };

  // Gérer le changement de provider
  const handleProviderChange = (provider) => {
    updateConfig({ provider });
  };

  return (
    <div className="space-y-4">
      {/* Sélection du provider */}
      <div>
        <label className="block text-sm font-medium mb-2">Provider de carte</label>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(providers).map(([key, provider]) => (
            <button
              key={key}
              onClick={() => handleProviderChange(key)}
              className={`
                p-3 rounded-xl border-2 transition-all text-left
                ${config.provider === key 
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10' 
                  : 'border-white/10 hover:border-white/30'
                }
              `}
            >
              <span className="text-2xl">{provider.icon}</span>
              <p className="text-sm font-medium mt-1">{provider.name}</p>
            </button>
          ))}
        </div>
        {config.provider === 'mapbox' && (
          <p className="text-xs text-yellow-400 mt-2">
            ⚠️ Mapbox nécessite une clé API. Sans clé, OpenStreetMap sera utilisé.
          </p>
        )}
      </div>

      {/* Adresse */}
      <div>
        <label className="block text-sm font-medium mb-2">Adresse ou lieu</label>
        <input
          type="text"
          value={localAddress}
          onChange={handleAddressChange}
          placeholder="123 Rue de Paris, 75001 Paris"
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 
                     text-[var(--color-text)] placeholder-[var(--color-text-muted)]
                     focus:border-[var(--color-primary)] focus:outline-none transition-colors"
        />
        {isLoading && (
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            🔍 Recherche de l'adresse...
          </p>
        )}
        {error && (
          <p className="text-xs text-red-400 mt-1">⚠️ {error}</p>
        )}
        {coordinates && (
          <p className="text-xs text-green-400 mt-1">
            ✅ Position trouvée : {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}
          </p>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Zoom ({config.zoom})</label>
          <input
            type="range"
            min="1"
            max="20"
            value={config.zoom}
            onChange={(e) => updateConfig({ zoom: parseInt(e.target.value) })}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-[var(--color-text-muted)] mt-1">
            <span>Monde</span>
            <span>Bâtiment</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Hauteur ({config.height}px)</label>
          <input
            type="range"
            min="200"
            max="600"
            step="50"
            value={config.height}
            onChange={(e) => updateConfig({ height: parseInt(e.target.value) })}
            className="w-full"
          />
        </div>
      </div>

      {/* Type de carte */}
      <div>
        <label className="block text-sm font-medium mb-2">Type de carte</label>
        <div className="flex gap-2">
          {['roadmap', 'satellite', 'terrain'].map((type) => (
            <button
              key={type}
              onClick={() => updateConfig({ mapType: type })}
              className={`
                flex-1 px-3 py-2 rounded-lg text-sm capitalize transition-all
                ${config.mapType === type 
                  ? 'bg-[var(--color-primary)] text-white' 
                  : 'bg-white/5 hover:bg-white/10'
                }
              `}
            >
              {type === 'roadmap' ? 'Plan' : type === 'satellite' ? 'Satellite' : 'Relief'}
            </button>
          ))}
        </div>
      </div>

      {/* Options d'affichage */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={config.showDirections}
            onChange={(e) => updateConfig({ showDirections: e.target.checked })}
            className="w-4 h-4 rounded border-white/20"
          />
          <span className="text-sm">Afficher le bouton "Itinéraire"</span>
        </label>
        
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={config.showMarker}
            onChange={(e) => updateConfig({ showMarker: e.target.checked })}
            className="w-4 h-4 rounded border-white/20"
          />
          <span className="text-sm">Afficher le marqueur</span>
        </label>
      </div>

      {/* Titre et description */}
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1">Titre (optionnel)</label>
          <input
            type="text"
            value={config.title || ''}
            onChange={(e) => updateConfig({ title: e.target.value })}
            placeholder="Notre adresse"
            className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Description (optionnel)</label>
          <textarea
            value={config.description || ''}
            onChange={(e) => updateConfig({ description: e.target.value })}
            placeholder="Venez nous rendre visite !"
            rows={2}
            className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm resize-none"
          />
        </div>
      </div>

      {/* Aperçu */}
      {coordinates && (
        <div className="mt-4">
          <p className="text-sm font-medium mb-2">Aperçu</p>
          <div 
            className="rounded-xl overflow-hidden border border-white/10"
            style={{ height: 200 }}
          >
            <MapWidget 
              config={config} 
              className="h-full"
            />
          </div>
        </div>
      )}
    </div>
  );
};
