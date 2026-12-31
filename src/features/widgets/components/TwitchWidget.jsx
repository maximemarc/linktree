import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Input } from '../../../shared/ui/Input/Input';
import { Button } from '../../../shared/ui/Button/Button';

/**
 * Widget Twitch - Intégration de chaîne, vidéo ou clip
 */
export const TwitchWidget = ({ isPreview = false, config, onConfigChange }) => {
  const [twitchUrl, setTwitchUrl] = useState(config?.twitchUrl || '');
  const [embedInfo, setEmbedInfo] = useState(config?.embedInfo || null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (config?.embedInfo && !embedInfo) {
      setEmbedInfo(config.embedInfo);
      setTwitchUrl(config.twitchUrl || '');
    }
  }, [config]);

  /**
   * Parse a Twitch URL to extract embed type and id
   * Supports: channel, video, clip
   */
  const parseTwitchUrl = (url) => {
    const trimmed = url.trim();

    // Clip: https://clips.twitch.tv/ClipName or https://www.twitch.tv/channel/clip/ClipName
    const clipMatch = trimmed.match(/clips\.twitch\.tv\/([a-zA-Z0-9_-]+)/) ||
                      trimmed.match(/twitch\.tv\/[^/]+\/clip\/([a-zA-Z0-9_-]+)/);
    if (clipMatch) {
      return { type: 'clip', id: clipMatch[1] };
    }

    // Video: https://www.twitch.tv/videos/123456789
    const videoMatch = trimmed.match(/twitch\.tv\/videos\/(\d+)/);
    if (videoMatch) {
      return { type: 'video', id: videoMatch[1] };
    }

    // Channel: https://www.twitch.tv/channelname
    const channelMatch = trimmed.match(/twitch\.tv\/([a-zA-Z0-9_]+)\/?$/);
    if (channelMatch) {
      return { type: 'channel', id: channelMatch[1] };
    }

    // Plain channel name
    if (/^[a-zA-Z0-9_]+$/.test(trimmed)) {
      return { type: 'channel', id: trimmed };
    }

    return null;
  };

  const getEmbedSrc = (info) => {
    const parent = window.location.hostname;
    switch (info.type) {
      case 'channel':
        return `https://player.twitch.tv/?channel=${info.id}&parent=${parent}&muted=true`;
      case 'video':
        return `https://player.twitch.tv/?video=v${info.id}&parent=${parent}&muted=true`;
      case 'clip':
        return `https://clips.twitch.tv/embed?clip=${info.id}&parent=${parent}&muted=true`;
      default:
        return null;
    }
  };

  const handleSubmit = () => {
    const info = parseTwitchUrl(twitchUrl);
    if (info) {
      setEmbedInfo(info);
      setError('');
      onConfigChange?.({ twitchUrl, embedInfo: info });
    } else {
      setError('URL ou nom de chaîne Twitch invalide');
    }
  };

  const handleRemove = () => {
    setEmbedInfo(null);
    setTwitchUrl('');
    onConfigChange?.({ twitchUrl: '', embedInfo: null });
  };

  if (isPreview) {
    return (
      <Card glass className="overflow-hidden">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">🟣</span>
          <div>
            <h4 className="font-semibold">Twitch</h4>
            <p className="text-xs text-[var(--color-text-muted)]">
              {embedInfo ? `${embedInfo.type === 'channel' ? 'Chaîne' : embedInfo.type === 'video' ? 'Vidéo' : 'Clip'}: ${embedInfo.id}` : 'Configurer'}
            </p>
          </div>
        </div>

        {!embedInfo ? (
          <div className="space-y-3">
            <Input
              placeholder="URL Twitch ou nom de chaîne"
              value={twitchUrl}
              onChange={(e) => setTwitchUrl(e.target.value)}
              helper="Ex: https://twitch.tv/channel ou simplement le nom"
              fullWidth
            />
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <Button size="sm" fullWidth onClick={handleSubmit}>
              Intégrer
            </Button>
          </div>
        ) : (
          <div className="relative">
            <div className="aspect-video rounded-xl overflow-hidden bg-black">
              <iframe
                src={getEmbedSrc(embedInfo)}
                title="Twitch player"
                frameBorder="0"
                allow="fullscreen"
                className="w-full h-full"
              />
            </div>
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
  const displayInfo = embedInfo || config?.embedInfo;
  if (!displayInfo) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <div className="aspect-video rounded-xl overflow-hidden bg-black">
        <iframe
          src={getEmbedSrc(displayInfo)}
          title="Twitch player"
          frameBorder="0"
          allow="fullscreen"
          className="w-full h-full"
        />
      </div>
    </motion.div>
  );
};
