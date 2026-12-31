import { useState } from 'react';
import { motion } from 'framer-motion';
import { useProfile } from '../../../core/hooks/useProfile';
import { useProfileForm } from '../hooks/useProfileForm';
import { Button } from '../../../shared/ui/Button/Button';
import { Input, Textarea } from '../../../shared/ui/Input/Input';
import { Card } from '../../../shared/ui/Card/Card';
import { AvatarUploader } from './AvatarUploader';
import { SUCCESS_MESSAGES } from '../../../core/utils/constants';
import { VALIDATION } from '../../../core/config/app.config';

/**
 * Éditeur de profil complet
 */
export const ProfileEditor = () => {
  const { profile, updateProfile } = useProfile();
  const [isSaved, setIsSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  const {
    register,
    handleSubmit,
    errors,
    isDirty,
    watch,
    setValue
  } = useProfileForm(profile, async (data) => {
    await updateProfile(data);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  });

  const bioLength = watch('bio')?.length || 0;

  const tabs = [
    { id: 'general', label: 'Général', icon: '👤' },
    { id: 'images', label: 'Images', icon: '🖼️' },
    { id: 'social', label: 'Réseaux', icon: '🌐' }
  ];

  return (
    <div className="space-y-6">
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
      <motion.form
        onSubmit={handleSubmit}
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
                  error={errors.displayName?.message}
                  fullWidth
                  {...register('displayName')}
                />

                <Input
                  label="Nom d'utilisateur"
                  placeholder="monprofil"
                  error={errors.username?.message}
                  helper="Utilisé dans l'URL : linktree.com/@username"
                  fullWidth
                  {...register('username')}
                />

                <div>
                  <Textarea
                    label="Bio"
                    placeholder="Décrivez-vous en quelques mots..."
                    error={errors.bio?.message}
                    helper={`${bioLength}/${VALIDATION.bio.maxLength} caractères`}
                    fullWidth
                    rows={4}
                    {...register('bio')}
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
                value={watch('avatar')}
                onChange={(value) => setValue('avatar', value, { shouldDirty: true })}
                type="avatar"
              />
            </Card>

            <Card glass>
              <h3 className="text-lg font-semibold mb-4">Bannière</h3>
              <AvatarUploader
                value={watch('banner')}
                onChange={(value) => setValue('banner', value, { shouldDirty: true })}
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
                  {...register('socialInstagram')}
                />

                <Input
                  label="Twitter / X"
                  placeholder="@votre_compte"
                  fullWidth
                  {...register('socialTwitter')}
                />

                <Input
                  label="TikTok"
                  placeholder="@votre_compte"
                  fullWidth
                  {...register('socialTiktok')}
                />

                <Input
                  label="YouTube"
                  placeholder="@votre_chaine"
                  fullWidth
                  {...register('socialYoutube')}
                />

                <Input
                  label="GitHub"
                  placeholder="@votre_pseudo"
                  fullWidth
                  {...register('socialGithub')}
                />

                <Input
                  label="LinkedIn"
                  placeholder="URL de votre profil"
                  fullWidth
                  {...register('socialLinkedin')}
                />
              </div>
            </Card>
          </motion.div>
        )}

        {/* Boutons d'action */}
        <div className="flex items-center gap-4">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={!isDirty}
            isLoading={false}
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
      </motion.form>
    </div>
  );
};
