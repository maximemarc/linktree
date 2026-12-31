import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Input } from '../../../shared/ui/Input/Input';
import { Button } from '../../../shared/ui/Button/Button';

/**
 * Widget YouTube - Intégration de vidéo
 */
export const YouTubeWidget = ({ isPreview = false, config, onConfigChange }) => {
  const [youtubeUrl, setYoutubeUrl] = useState(config?.youtubeUrl || '');
  const [videoId, setVideoId] = useState(config?.videoId || '');
  const [error, setError] = useState('');

  // Synchroniser avec config persistée
  useEffect(() => {
    if (config?.videoId && !videoId) {
      setVideoId(config.videoId);
      setYoutubeUrl(config.youtubeUrl || '');
    }
  }, [config]);

  // Extrait l'ID vidéo d'une URL YouTube
  const extractVideoId = (url) => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }

    return null;
  };

  const handleSubmit = () => {
    const id = extractVideoId(youtubeUrl);
    if (id) {
      setVideoId(id);
      setError('');
      onConfigChange?.({ youtubeUrl, videoId: id });
    } else {
      setError('URL YouTube invalide');
    }
  };

  const handleRemove = () => {
    setVideoId('');
    setYoutubeUrl('');
    onConfigChange?.({ youtubeUrl: '', videoId: '' });
  };

  if (isPreview) {
    return (
      <Card glass className="overflow-hidden">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">📺</span>
          <div>
            <h4 className="font-semibold">YouTube</h4>
            <p className="text-xs text-[var(--color-text-muted)]">
              {videoId ? 'Vidéo intégrée' : 'Configurer'}
            </p>
          </div>
        </div>

        {!videoId ? (
          <div className="space-y-3">
            <Input
              placeholder="URL YouTube"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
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
                src={`https://www.youtube.com/embed/${videoId}`}
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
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

  // Mode public
  const displayId = videoId || config?.videoId;

  return displayId ? (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <div className="aspect-video rounded-xl overflow-hidden bg-black">
        <iframe
          src={`https://www.youtube.com/embed/${displayId}`}
          title="YouTube video player"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          className="w-full h-full"
        />
      </div>
    </motion.div>
  ) : null;
};
