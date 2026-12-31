import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Input } from '../../../shared/ui/Input/Input';
import { Button } from '../../../shared/ui/Button/Button';

/**
 * Widget Spotify - Intégration de playlist ou morceau
 */
export const SpotifyWidget = ({ isPreview = false }) => {
  const [spotifyUrl, setSpotifyUrl] = useState('');
  const [embedUrl, setEmbedUrl] = useState('');
  const [error, setError] = useState('');

  // Convertit une URL Spotify en URL d'embed
  const convertToEmbed = (url) => {
    // Formats supportés:
    // https://open.spotify.com/track/...
    // https://open.spotify.com/playlist/...
    // https://open.spotify.com/album/...
    // spotify:track:...
    
    const trackMatch = url.match(/track\/([a-zA-Z0-9]+)/);
    const playlistMatch = url.match(/playlist\/([a-zA-Z0-9]+)/);
    const albumMatch = url.match(/album\/([a-zA-Z0-9]+)/);
    const uriMatch = url.match(/spotify:(track|playlist|album):([a-zA-Z0-9]+)/);

    if (trackMatch) {
      return `https://open.spotify.com/embed/track/${trackMatch[1]}?utm_source=generator&theme=0`;
    } else if (playlistMatch) {
      return `https://open.spotify.com/embed/playlist/${playlistMatch[1]}?utm_source=generator&theme=0`;
    } else if (albumMatch) {
      return `https://open.spotify.com/embed/album/${albumMatch[1]}?utm_source=generator&theme=0`;
    } else if (uriMatch) {
      return `https://open.spotify.com/embed/${uriMatch[1]}/${uriMatch[2]}?utm_source=generator&theme=0`;
    }
    
    return null;
  };

  const handleSubmit = () => {
    const embed = convertToEmbed(spotifyUrl);
    if (embed) {
      setEmbedUrl(embed);
      setError('');
    } else {
      setError('URL Spotify invalide');
    }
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
              allowFullScreen
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="rounded-xl"
            />
            <button
              onClick={() => setEmbedUrl('')}
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full text-white text-xs hover:bg-red-600"
            >
              ×
            </button>
          </div>
        )}
      </Card>
    );
  }

  // Mode public (affichage simple)
  return embedUrl ? (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <iframe
        src={embedUrl}
        width="100%"
        height="152"
        frameBorder="0"
        allowFullScreen
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        className="rounded-xl"
      />
    </motion.div>
  ) : null;
};
