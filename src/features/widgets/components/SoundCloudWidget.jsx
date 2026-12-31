import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Input } from '../../../shared/ui/Input/Input';
import { Button } from '../../../shared/ui/Button/Button';

/**
 * Widget SoundCloud - Intégration de piste ou playlist
 */
export const SoundCloudWidget = ({ isPreview = false, config, onConfigChange }) => {
  const [soundcloudUrl, setSoundcloudUrl] = useState(config?.soundcloudUrl || '');
  const [embedUrl, setEmbedUrl] = useState(config?.embedUrl || '');
  const [error, setError] = useState('');

  useEffect(() => {
    if (config?.embedUrl && !embedUrl) {
      setEmbedUrl(config.embedUrl);
      setSoundcloudUrl(config.soundcloudUrl || '');
    }
  }, [config]);

  /**
   * Converts a SoundCloud URL to an embed URL
   * SoundCloud uses their oEmbed API, but for simplicity we use the widget URL directly
   */
  const convertToEmbed = (url) => {
    const trimmed = url.trim();

    // Validate it's a SoundCloud URL
    if (!trimmed.match(/soundcloud\.com\/.+/)) {
      return null;
    }

    // Build the widget embed URL
    return `https://w.soundcloud.com/player/?url=${encodeURIComponent(trimmed)}&color=%238A70FF&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true`;
  };

  const handleSubmit = () => {
    const embed = convertToEmbed(soundcloudUrl);
    if (embed) {
      setEmbedUrl(embed);
      setError('');
      onConfigChange?.({ soundcloudUrl, embedUrl: embed });
    } else {
      setError('URL SoundCloud invalide');
    }
  };

  const handleRemove = () => {
    setEmbedUrl('');
    setSoundcloudUrl('');
    onConfigChange?.({ soundcloudUrl: '', embedUrl: '' });
  };

  if (isPreview) {
    return (
      <Card glass className="overflow-hidden">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">🔊</span>
          <div>
            <h4 className="font-semibold">SoundCloud</h4>
            <p className="text-xs text-[var(--color-text-muted)]">
              {embedUrl ? 'En lecture' : 'Configurer'}
            </p>
          </div>
        </div>

        {!embedUrl ? (
          <div className="space-y-3">
            <Input
              placeholder="URL SoundCloud (piste, playlist, profil...)"
              value={soundcloudUrl}
              onChange={(e) => setSoundcloudUrl(e.target.value)}
              helper="Ex: https://soundcloud.com/artist/track"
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
              height="166"
              frameBorder="0"
              allow="autoplay"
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

  // Public mode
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
        height="166"
        frameBorder="0"
        allow="autoplay"
        loading="lazy"
        className="rounded-xl"
      />
    </motion.div>
  ) : null;
};
