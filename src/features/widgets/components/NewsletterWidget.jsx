import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Input } from '../../../shared/ui/Input/Input';
import { Button } from '../../../shared/ui/Button/Button';

/**
 * Widget Newsletter - Formulaire d'inscription
 */
export const NewsletterWidget = ({ isPreview = false, config: savedConfig, onConfigChange }) => {
  const defaultConfig = {
    title: 'Newsletter',
    description: 'Abonnez-vous pour recevoir les dernières nouvelles !',
    buttonText: "S'abonner",
    successMessage: 'Merci pour votre inscription !'
  };

  const [config, setConfig] = useState(savedConfig || defaultConfig);
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isConfiguring, setIsConfiguring] = useState(!savedConfig?.title);

  // Synchroniser avec config persistée
  useEffect(() => {
    if (savedConfig?.title) {
      setConfig(savedConfig);
    }
  }, [savedConfig]);

  const updateConfig = (updates) => {
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    onConfigChange?.(newConfig);
  };

  const handleFinishConfig = () => {
    setIsConfiguring(false);
    onConfigChange?.(config);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setIsSubmitted(true);
      setTimeout(() => {
        setEmail('');
        setIsSubmitted(false);
      }, 3000);
    }
  };

  if (isPreview) {
    return (
      <Card glass className="overflow-hidden">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">📧</span>
          <div className="flex-1">
            {isConfiguring ? (
              <Input
                value={config.title}
                onChange={(e) => updateConfig({ title: e.target.value })}
                className="text-sm"
              />
            ) : (
              <>
                <h4 className="font-semibold">{config.title}</h4>
                <p className="text-xs text-[var(--color-text-muted)]">Newsletter</p>
              </>
            )}
          </div>
          <button
            onClick={() => isConfiguring ? handleFinishConfig() : setIsConfiguring(true)}
            className="text-xs text-[var(--color-text-muted)] hover:text-white"
          >
            {isConfiguring ? '✓' : '⚙️'}
          </button>
        </div>

        {isConfiguring ? (
          <div className="space-y-3">
            <textarea
              value={config.description}
              onChange={(e) => updateConfig({ description: e.target.value })}
              placeholder="Description"
              className="w-full px-3 py-2 rounded-lg bg-white/5 text-sm resize-none"
              rows={2}
            />
            <Input
              value={config.buttonText}
              onChange={(e) => updateConfig({ buttonText: e.target.value })}
              placeholder="Texte du bouton"
              className="text-sm"
            />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <p className="text-sm text-[var(--color-text-muted)]">{config.description}</p>

            <AnimatePresence mode="wait">
              {isSubmitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="text-center py-3"
                >
                  <span className="text-green-400">{config.successMessage}</span>
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex gap-2"
                >
                  <Input
                    type="email"
                    placeholder="votre@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="flex-1"
                  />
                  <Button type="submit" variant="primary">
                    {config.buttonText}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        )}
      </Card>
    );
  }

  // Mode public — utiliser config persistée
  const displayConfig = savedConfig?.title ? savedConfig : config;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <Card glass>
        <h4 className="font-semibold mb-2">{displayConfig.title}</h4>
        <p className="text-sm text-[var(--color-text-muted)] mb-4">{displayConfig.description}</p>

        <AnimatePresence mode="wait">
          {isSubmitted ? (
            <motion.div
              key="success"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-3"
            >
              <span className="text-green-400">{displayConfig.successMessage}</span>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onSubmit={handleSubmit}
              className="flex gap-2"
            >
              <Input
                type="email"
                placeholder="votre@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1"
              />
              <Button type="submit" variant="primary">
                {displayConfig.buttonText}
              </Button>
            </motion.form>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
};
