import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Button } from '../shared/ui/Button/Button';
import { Card } from '../shared/ui/Card/Card';
import { useProfile } from '../core/hooks/useProfile';
import { useLinks } from '../core/hooks/useLinks';
import { useAnalytics } from '../core/hooks/useAnalytics';
import { downloadJSON, readJSONFile, fileToBase64, compressImage } from '../core/utils/helpers';
import { useState } from 'react';
import { ConfirmModal } from '../shared/ui/Modal/Modal';

/**
 * Page des paramètres
 */
export const SettingsPage = () => {
  const navigate = useNavigate();
  const { profile, exportProfile, importProfile, resetProfile } = useProfile();
  const { exportLinks, importLinks, resetLinks } = useLinks();
  const { exportAnalytics, resetAnalytics } = useAnalytics();
  
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [importError, setImportError] = useState(null);

  // Exporte toutes les données
  const handleExportAll = () => {
    const data = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      profile: exportProfile(),
      links: exportLinks(),
      analytics: exportAnalytics()
    };
    downloadJSON(data, `linktree-backup-${new Date().toISOString().split('T')[0]}.json`);
  };

  // Importe les données
  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const data = await readJSONFile(file);
      
      if (data.profile) await importProfile(data.profile);
      if (data.links) await importLinks(data.links);
      
      setImportError(null);
      alert('Données importées avec succès !');
    } catch (error) {
      setImportError(error.message);
    }
  };

  // Réinitialise tout
  const handleResetAll = () => {
    resetProfile();
    resetLinks();
    resetAnalytics();
    setShowResetConfirm(false);
    alert('Toutes les données ont été réinitialisées !');
  };

  // Exporte la page en image (placeholder)
  const handleExportImage = () => {
    alert('Fonctionnalité à implémenter avec html-to-image');
  };

  return (
    <div className="min-h-screen p-6" style={{ background: 'var(--color-background)' }}>
      <Helmet>
        <title>Paramètres - MediaLink</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
                ⚙️ Paramètres
              </h1>
              <p style={{ color: 'var(--color-text-muted)' }}>
                Gérez vos données et préférences
              </p>
            </div>
            <Button variant="ghost" onClick={() => navigate('/admin')}>
              ← Retour
            </Button>
          </div>
        </motion.div>

        {/* Export */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card glass className="mb-6">
            <h2 className="text-xl font-semibold mb-4">📥 Export</h2>
            <p className="mb-4" style={{ color: 'var(--color-text-muted)' }}>
              Sauvegardez vos données pour ne rien perdre.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={handleExportAll}>
                Exporter toutes les données (JSON)
              </Button>
              <Button variant="secondary" onClick={handleExportImage}>
                Exporter en image
              </Button>
            </div>
          </Card>
        </motion.div>

        {/* Import */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card glass className="mb-6">
            <h2 className="text-xl font-semibold mb-4">📤 Import</h2>
            <p className="mb-4" style={{ color: 'var(--color-text-muted)' }}>
              Restaurez vos données depuis une sauvegarde.
            </p>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                />
                <Button as="span">
                  Importer depuis JSON
                </Button>
              </label>
              {importError && (
                <span className="text-red-400 text-sm">{importError}</span>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Données */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card glass className="mb-6">
            <h2 className="text-xl font-semibold mb-4">🗑️ Données</h2>
            <p className="mb-4" style={{ color: 'var(--color-text-muted)' }}>
              Supprimez toutes vos données. Cette action est irréversible.
            </p>
            <Button 
              variant="danger" 
              onClick={() => setShowResetConfirm(true)}
            >
              Réinitialiser tout
            </Button>
          </Card>
        </motion.div>

        {/* Informations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card glass>
            <h2 className="text-xl font-semibold mb-4">ℹ️ Informations</h2>
            <div className="space-y-2 text-sm" style={{ color: 'var(--color-text-muted)' }}>
              <p>Version : 1.0.0</p>
              <p>Profil créé : {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString('fr-FR') : 'Jamais'}</p>
              <p>Dernière mise à jour : {profile.updatedAt ? new Date(profile.updatedAt).toLocaleDateString('fr-FR') : 'Jamais'}</p>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Modal de confirmation */}
      <ConfirmModal
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={handleResetAll}
        title="Réinitialiser toutes les données ?"
        message="Cette action supprimera définitivement votre profil, vos liens et vos statistiques. Cette action est irréversible."
        confirmText="Oui, tout supprimer"
        cancelText="Annuler"
        isDanger
      />
    </div>
  );
};
