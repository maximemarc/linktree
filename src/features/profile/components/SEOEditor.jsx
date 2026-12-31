import { useState } from 'react';
import { motion } from 'framer-motion';
import { useProfile } from '../../../core/hooks/useProfile';
import { Card } from '../../../shared/ui/Card/Card';
import { Button } from '../../../shared/ui/Button/Button';
import { Input, Textarea } from '../../../shared/ui/Input/Input';
import { SUCCESS_MESSAGES } from '../../../core/utils/constants';

/**
 * Éditeur SEO pour le référencement
 */
export const SEOEditor = () => {
  const { profile, updateSEO } = useProfile();
  const [isSaved, setIsSaved] = useState(false);
  const [formData, setFormData] = useState({
    title: profile.seo?.title || '',
    description: profile.seo?.description || '',
    image: profile.seo?.image || '',
    favicon: profile.seo?.favicon || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSEO(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const previewTitle = formData.title || profile.displayName || 'Mon MediaLink';
  const previewDescription = formData.description || profile.bio || 'Retrouvez tous mes liens importants !';

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Métadonnées de base */}
        <Card glass>
          <h3 className="text-lg font-semibold mb-4">Métadonnées</h3>
          
          <div className="space-y-4">
            <Input
              label="Titre de la page"
              placeholder="Titre affiché dans l'onglet du navigateur"
              helper={`${previewTitle.length}/60 caractères recommandés`}
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              fullWidth
            />

            <Textarea
              label="Description"
              placeholder="Description affichée dans les résultats de recherche"
              helper={`${previewDescription.length}/160 caractères recommandés`}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              fullWidth
            />

            <Input
              label="Image de partage (URL)"
              placeholder="https://..."
              helper="Image affichée quand vous partagez le lien (1200x630px recommandé)"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              fullWidth
            />

            <Input
              label="Favicon (URL)"
              placeholder="https://..."
              helper="Icône affichée dans l'onglet du navigateur"
              value={formData.favicon}
              onChange={(e) => setFormData({ ...formData, favicon: e.target.value })}
              fullWidth
            />
          </div>
        </Card>

        {/* Aperçu */}
        <Card glass>
          <h3 className="text-lg font-semibold mb-4">Aperçu Google</h3>
          
          <div className="p-4 bg-white rounded-lg text-gray-800 max-w-2xl">
            <div className="flex items-start gap-3">
              {formData.image && (
                <img 
                  src={formData.image} 
                  alt="Preview" 
                  className="w-32 h-20 object-cover rounded"
                  onError={(e) => e.target.style.display = 'none'}
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 truncate">
                  linktree.com/@{profile.username}
                </p>
                <p className="text-blue-700 text-lg font-medium truncate hover:underline cursor-pointer">
                  {previewTitle}
                </p>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {previewDescription}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 p-4 bg-[#1a1a1a] rounded-lg max-w-2xl">
            <p className="text-xs text-gray-400 mb-1">Aperçu sur Discord/Twitter :</p>
            <div className="border border-gray-700 rounded-lg overflow-hidden">
              {formData.image && (
                <img 
                  src={formData.image} 
                  alt="Social preview" 
                  className="w-full h-48 object-cover"
                  onError={(e) => e.target.style.display = 'none'}
                />
              )}
              <div className="p-3">
                <p className="font-medium text-white">{previewTitle}</p>
                <p className="text-sm text-gray-400 mt-1">{previewDescription}</p>
                <p className="text-xs text-gray-500 mt-2">LINKTREE</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Boutons */}
        <div className="flex items-center gap-4">
          <Button type="submit" variant="primary" size="lg">
            {isSaved ? '✓ Sauvegardé !' : '💾 Sauvegarder'}
          </Button>

          {isSaved && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-green-400"
            >
              {SUCCESS_MESSAGES.SAVED}
            </motion.span>
          )}
        </div>
      </form>
    </div>
  );
};
