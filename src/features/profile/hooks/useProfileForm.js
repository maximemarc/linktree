import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { VALIDATION } from '../../../core/config/app.config';
import { ERROR_MESSAGES } from '../../../core/utils/constants';

// Schéma de validation
const profileSchema = z.object({
  displayName: z
    .string()
    .min(VALIDATION.displayName.minLength, ERROR_MESSAGES.REQUIRED)
    .max(VALIDATION.displayName.maxLength, `Le nom ne peut pas dépasser ${VALIDATION.displayName.maxLength} caractères`),
  
  username: z
    .string()
    .min(VALIDATION.username.minLength, ERROR_MESSAGES.USERNAME_LENGTH)
    .max(VALIDATION.username.maxLength, ERROR_MESSAGES.USERNAME_LENGTH)
    .regex(VALIDATION.username.pattern, ERROR_MESSAGES.INVALID_USERNAME),
  
  bio: z
    .string()
    .max(VALIDATION.bio.maxLength, `La bio ne peut pas dépasser ${VALIDATION.bio.maxLength} caractères`)
    .optional()
    .or(z.literal('')),
  
  avatar: z.string().optional().or(z.literal('')),
  banner: z.string().optional().or(z.literal('')),

  // Réseaux sociaux
  socialInstagram: z.string().optional().or(z.literal('')),
  socialTwitter: z.string().optional().or(z.literal('')),
  socialTiktok: z.string().optional().or(z.literal('')),
  socialYoutube: z.string().optional().or(z.literal('')),
  socialGithub: z.string().optional().or(z.literal('')),
  socialLinkedin: z.string().optional().or(z.literal(''))
});

/**
 * Hook pour gérer le formulaire de profil
 */
export const useProfileForm = (profile, onSubmit) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
    reset,
    watch,
    setValue
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: profile.displayName || '',
      username: profile.username || '',
      bio: profile.bio || '',
      avatar: profile.avatar || '',
      banner: profile.banner || '',
      socialInstagram: profile.socialInstagram || '',
      socialTwitter: profile.socialTwitter || '',
      socialTiktok: profile.socialTiktok || '',
      socialYoutube: profile.socialYoutube || '',
      socialGithub: profile.socialGithub || '',
      socialLinkedin: profile.socialLinkedin || ''
    }
  });

  // Met à jour le formulaire quand le profil change
  const resetForm = () => {
    reset({
      displayName: profile.displayName || '',
      username: profile.username || '',
      bio: profile.bio || '',
      avatar: profile.avatar || '',
      banner: profile.banner || '',
      socialInstagram: profile.socialInstagram || '',
      socialTwitter: profile.socialTwitter || '',
      socialTiktok: profile.socialTiktok || '',
      socialYoutube: profile.socialYoutube || '',
      socialGithub: profile.socialGithub || '',
      socialLinkedin: profile.socialLinkedin || ''
    });
  };

  const submitHandler = handleSubmit(async (data) => {
    await onSubmit(data);
  });

  return {
    register,
    handleSubmit: submitHandler,
    errors,
    isDirty,
    isSubmitting,
    reset: resetForm,
    watch,
    setValue
  };
};
