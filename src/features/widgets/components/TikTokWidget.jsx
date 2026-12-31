import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Input } from '../../../shared/ui/Input/Input';
import { Button } from '../../../shared/ui/Button/Button';

/**
 * Widget TikTok - Intégration d'une vidéo TikTok
 */
export const TikTokWidget = ({ isPreview = false, config, onConfigChange }) => {
  const [tiktokUrl, setTiktokUrl] = useState(config?.tiktokUrl || '');
  const [videoId, setVideoId] = useState(config?.videoId || '');
  const [error, setError] = useState('');

  useEffect(() => {
    if (config?.videoId && !videoId) {
      setVideoId(config.videoId);
      setTiktokUrl(config.tiktokUrl || '');
    }
  }, [config]);

  /**
   * Extract video ID from TikTok URL
   * Supports: https://www.tiktok.com/@user/video/1234567890
   *           https://vm.tiktok.com/xxxxx/
   */
  const extractVideoId = (url) => {
    const trimmed = url.trim();

    // Standard format: tiktok.com/@user/video/ID
    const match = trimmed.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
    if (match) return match[1];

    // Direct video ID (just numbers)
    if (/^\d{15,25}$/.test(trimmed)) return trimmed;

    return null;
  };

  const handleSubmit = () => {
    const id = extractVideoId(tiktokUrl);
    if (id) {
      setVideoId(id);
      setError('');
      onConfigChange?.({ tiktokUrl, videoId: id });
    } else {
      setError('URL TikTok invalide. Utilisez le format: tiktok.com/@user/video/ID');
    }
  };

  const handleRemove = () => {
    setVideoId('');
    setTiktokUrl('');
    onConfigChange?.({ tiktokUrl: '', videoId: '' });
  };

  const embedSrc = (id) =>
    `https://www.tiktok.com/embed/v2/${id}`;

  if (isPreview) {
    return (
      <Card glass className="overflow-hidden">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">🎵</span>
          <div>
            <h4 className="font-semibold">TikTok</h4>
            <p className="text-xs text-[var(--color-text-muted)]">
              {videoId ? 'Vidéo intégrée' : 'Configurer'}
            </p>
          </div>
        </div>

        {!videoId ? (
          <div className="space-y-3">
            <Input
              placeholder="URL TikTok (ex: tiktok.com/@user/video/123...)"
              value={tiktokUrl}
              onChange={(e) => setTiktokUrl(e.target.value)}
              fullWidth
            />
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <Button size="sm" fullWidth onClick={handleSubmit}>
              Intégrer
            </Button>
          </div>
        ) : (
          <div className="relative">
            <div className="rounded-xl overflow-hidden bg-black" style={{ height: 400 }}>
              <iframe
                src={embedSrc(videoId)}
                title="TikTok video"
                frameBorder="0"
                allow="accelerometer; autoplay; encrypted-media; gyroscope; fullscreen"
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
  const displayId = videoId || config?.videoId;

  return displayId ? (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <div className="rounded-xl overflow-hidden bg-black" style={{ height: 500 }}>
        <iframe
          src={embedSrc(displayId)}
          title="TikTok video"
          frameBorder="0"
          allow="accelerometer; autoplay; encrypted-media; gyroscope; fullscreen"
          className="w-full h-full"
        />
      </div>
    </motion.div>
  ) : null;
};
