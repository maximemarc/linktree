import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Input } from '../../../shared/ui/Input/Input';
import { Button } from '../../../shared/ui/Button/Button';

/**
 * Widget Spotify - Intégration de playlist ou morceau
 */
export const SpotifyWidget = ({ isPreview = false, config, onConfigChange }) => {
  const [spotifyUrl, setSpotifyUrl] = useState(config?.spotifyUrl || '');
  const [embedUrl, setEmbedUrl] = useState(config?.embedUrl || '');
  const [error, setError] = useState('');

  // Synchroniser avec config persistée
  useEffect(() => {
    if (config?.embedUrl && !embedUrl) {
      setEmbedUrl(config.embedUrl);
      setSpotifyUrl(config.spotifyUrl || '');
    }
  }, [config]);

  // Convertit une URL Spotify en URL d'embed
  // Supporte: track, playlist, album, artist, episode, show
  // Formats: open.spotify.com, open.spotify.com/intl-xx/, spotify:type:id
  const convertToEmbed = (url) => {
    const trimmed = url.trim();

    // Format URI: spotify:track:6rqhFgbbKwnb9MLmUQDhG6
    const uriMatch = trimmed.match(/spotify:(track|playlist|album|artist|episode|show):([a-zA-Z0-9]+)/);
    if (uriMatch) {
      return `https://open.spotify.com/embed/${uriMatch[1]}/${uriMatch[2]}?utm_source=generator&theme=0`;
    }

    // Format URL: https://open.spotify.com/[intl-xx/]track/ID[?si=...]
    const urlMatch = trimmed.match(/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(track|playlist|album|artist|episode|show)\/([a-zA-Z0-9]+)/);
    if (urlMatch) {
      return `https://open.spotify.com/embed/${urlMatch[1]}/${urlMatch[2]}?utm_source=generator&theme=0`;
    }

    return null;
  };

  const handleSubmit = () => {
    const embed = convertToEmbed(spotifyUrl);
    if (embed) {
      setEmbedUrl(embed);
      setError('');
      onConfigChange?.({ spotifyUrl, embedUrl: embed });
    } else {
      setError('URL Spotify invalide');
    }
  };

  const handleRemove = () => {
    setEmbedUrl('');
    setSpotifyUrl('');
    onConfigChange?.({ spotifyUrl: '', embedUrl: '' });
  };

  if (isPreview) {
    return (
      <Card glass className="overflow-hidden">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">🎵</span>
          <div>
            <h4 className="font-semibold">Spotify</h4>
            <p className="text-xs text-[var(--color-text-muted)]">
              {embedUrl ? 'En cours de lecture' : 'Configurer'}
            </p>
          </div>
        </div>

        {!embedUrl ? (
          <div className="space-y-3">
            <Input
              placeholder="URL Spotify (track, playlist, album...)"
              value={spotifyUrl}
              onChange={(e) => setSpotifyUrl(e.target.value)}
              fullWidth
            />
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <Button size="sm" fullWidth onClick={handleSubmit}>
              Intégrer
            </Button>
          </div>
        ) : (
          <div className="relative">
            <iframe
              src={embedUrl}
              width="100%"
              height="152"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="rounded-xl"
            />
            <button
              onClick={handleRemove}
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full text-white text-xs hover:bg-red-600"
            >
              ×
            </button>
          </div>
        )}
      </Card>
    );
  }

  // Mode public — utiliser la config persistée
  const displayUrl = embedUrl || config?.embedUrl;

  return displayUrl ? (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <iframe
        src={displayUrl}
        width="100%"
        height="152"
        frameBorder="0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        className="rounded-xl"
      />
    </motion.div>
  ) : null;
};
