import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { useProfile } from '../../../core/hooks/useProfile';
import { useProfileHistory } from '../../../core/hooks/useHistory';
import { Button } from '../../../shared/ui/Button/Button';
import { Input, Textarea } from '../../../shared/ui/Input/Input';
import { Card } from '../../../shared/ui/Card/Card';
import { AvatarUploader } from './AvatarUploader';
import { SUCCESS_MESSAGES } from '../../../core/utils/constants';
import { VALIDATION } from '../../../core/config/app.config';

/**
 * Éditeur de profil avec support Undo/Redo
 * Chaque modification est traquée dans l'historique
 */
export const ProfileEditor = ({ onHistoryChange }) => {
  const { profile, updateProfile } = useProfile();
  const [isSaved, setIsSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [lastSavedData, setLastSavedData] = useState(null);

  // Hook d'historique pour le profil
  const {
    state: editedProfile,
    setState: setEditedProfile,
    canUndo,
    canRedo,
    undo,
    redo,
    historySize,
    currentIndex
  } = useProfileHistory(profile, { maxHistory: 30 });

  // Ref to avoid onHistoryChange in useEffect deps (prevents parent→child render loop)
  const onHistoryChangeRef = useRef(onHistoryChange);
  onHistoryChangeRef.current = onHistoryChange;

  // Notifier le parent des changements d'historique
  useEffect(() => {
    onHistoryChangeRef.current?.({
      canUndo,
      canRedo,
      historySize,
      currentIndex
    });
  }, [canUndo, canRedo, historySize, currentIndex]);

  // Écouter les événements undo/redo globaux
  useEffect(() => {
    const handleUndo = () => {
      undo();
    };
    const handleRedo = () => {
      redo();
    };

    window.addEventListener('editor:undo', handleUndo);
    window.addEventListener('editor:redo', handleRedo);

    return () => {
      window.removeEventListener('editor:undo', handleUndo);
      window.removeEventListener('editor:redo', handleRedo);
    };
  }, [undo, redo]);

  // Sauvegarder les modifications
  const handleSave = useCallback(async () => {
    await updateProfile(editedProfile);
    setLastSavedData(editedProfile);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  }, [editedProfile, updateProfile]);

  // Vérifier s'il y a des changements non sauvegardés
  const hasUnsavedChanges = JSON.stringify(editedProfile) !== JSON.stringify(lastSavedData) && 
                           JSON.stringify(editedProfile) !== JSON.stringify(profile);

  // Mettre à jour un champ
  const updateField = useCallback((field, value) => {
    setEditedProfile(prev => ({
      ...prev,
      [field]: value
    }));
  }, [setEditedProfile]);

  const bioLength = editedProfile?.bio?.length || 0;

  const tabs = [
    { id: 'general', label: 'Général', icon: '👤' },
    { id: 'images', label: 'Images', icon: '🖼️' },
    { id: 'social', label: 'Réseaux', icon: '🌐' }
  ];

  return (
    <div className="space-y-6">
      {/* Indicateur d'état */}
      <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
        <span>
          {hasUnsavedChanges ? '📝 Modifications non sauvegardées' : '✓ À jour'}
        </span>
        <span>
          {historySize > 1 ? `${currentIndex + 1}/${historySize} états` : ''}
        </span>
      </div>

      {/* Onglets */}
      <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg
              transition-all duration-200
              ${activeTab === tab.id 
                ? 'bg-[var(--color-primary)] text-white' 
                : 'hover:bg-white/5 text-[var(--color-text-muted)]'
              }
            `}
          >
            <span>{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Contenu */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Onglet Général */}
        {activeTab === 'general' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <Card glass>
              <h3 className="text-lg font-semibold mb-4">Informations de base</h3>
              
              <div className="space-y-4">
                <Input
                  label="Nom d'affichage"
                  placeholder="Votre nom ou pseudo"
                  value={editedProfile?.displayName || ''}
                  onChange={(e) => updateField('displayName', e.target.value)}
                  fullWidth
                />

                <Input
                  label="Nom d'utilisateur"
                  placeholder="monprofil"
                  helper="Utilisé dans l'URL : linktree.com/@username"
                  value={editedProfile?.username || ''}
                  onChange={(e) => updateField('username', e.target.value)}
                  fullWidth
                />

                <div>
                  <Textarea
                    label="Bio"
                    placeholder="Décrivez-vous en quelques mots..."
                    helper={`${bioLength}/${VALIDATION.bio.maxLength} caractères`}
                    fullWidth
                    rows={4}
                    value={editedProfile?.bio || ''}
                    onChange={(e) => updateField('bio', e.target.value)}
                  />
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Onglet Images */}
        {activeTab === 'images' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <Card glass>
              <h3 className="text-lg font-semibold mb-4">Photo de profil</h3>
              <AvatarUploader
                value={editedProfile?.avatar}
                onChange={(value) => updateField('avatar', value)}
                type="avatar"
              />
            </Card>

            <Card glass>
              <h3 className="text-lg font-semibold mb-4">Bannière</h3>
              <AvatarUploader
                value={editedProfile?.banner}
                onChange={(value) => updateField('banner', value)}
                type="banner"
              />
            </Card>
          </motion.div>
        )}

        {/* Onglet Réseaux */}
        {activeTab === 'social' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <Card glass>
              <h3 className="text-lg font-semibold mb-4">Réseaux sociaux</h3>
              <p className="text-sm text-[var(--color-text-muted)] mb-4">
                Ces liens apparaîtront en icônes sous votre bio
              </p>
              
              <div className="space-y-4">
                <Input
                  label="Instagram"
                  placeholder="@votre_compte"
                  fullWidth
                  value={editedProfile?.socialInstagram || ''}
                  onChange={(e) => updateField('socialInstagram', e.target.value)}
                />

                <Input
                  label="Twitter / X"
                  placeholder="@votre_compte"
                  fullWidth
                  value={editedProfile?.socialTwitter || ''}
                  onChange={(e) => updateField('socialTwitter', e.target.value)}
                />

                <Input
                  label="TikTok"
                  placeholder="@votre_compte"
                  fullWidth
                  value={editedProfile?.socialTiktok || ''}
                  onChange={(e) => updateField('socialTiktok', e.target.value)}
                />

                <Input
                  label="YouTube"
                  placeholder="@votre_chaine"
                  fullWidth
                  value={editedProfile?.socialYoutube || ''}
                  onChange={(e) => updateField('socialYoutube', e.target.value)}
                />

                <Input
                  label="GitHub"
                  placeholder="@votre_pseudo"
                  fullWidth
                  value={editedProfile?.socialGithub || ''}
                  onChange={(e) => updateField('socialGithub', e.target.value)}
                />

                <Input
                  label="LinkedIn"
                  placeholder="URL de votre profil"
                  fullWidth
                  value={editedProfile?.socialLinkedin || ''}
                  onChange={(e) => updateField('socialLinkedin', e.target.value)}
                />
              </div>
            </Card>
          </motion.div>
        )}

        {/* Boutons d'action */}
        <div className="flex items-center gap-4">
          <Button
            variant="primary"
            size="lg"
            disabled={!hasUnsavedChanges}
            onClick={handleSave}
          >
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
      </motion.div>
    </div>
  );
};
