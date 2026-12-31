import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { VALIDATION } from '../../../core/config/app.config';
import { ERROR_MESSAGES } from '../../../core/utils/constants';
import { detectLinkType, isValidUrl } from '../../../core/utils/helpers';

// Schéma de validation
const linkSchema = z.object({
  title: z
    .string()
    .min(1, ERROR_MESSAGES.REQUIRED)
    .max(VALIDATION.link.titleMaxLength, `Le titre ne peut pas dépasser ${VALIDATION.link.titleMaxLength} caractères`),
  
  url: z
    .string()
    .min(1, ERROR_MESSAGES.REQUIRED)
    .refine(isValidUrl, ERROR_MESSAGES.INVALID_URL),
  
  type: z.string(),
  icon: z.string().optional(),
  color: z.string().optional(),
  isPinned: z.boolean().optional(),
  isActive: z.boolean().optional()
});

/**
 * Hook pour gérer le formulaire de lien
 */
export const useLinkForm = (link = null, onSubmit) => {
  const isEditing = !!link;

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
    reset,
    watch,
    setValue,
    getValues
  } = useForm({
    resolver: zodResolver(linkSchema),
    defaultValues: {
      title: link?.title || '',
      url: link?.url || '',
      type: link?.type || 'website',
      icon: link?.icon || '🔗',
      color: link?.color || '',
      isPinned: link?.isPinned || false,
      isActive: link?.isActive ?? true
    }
  });

  // Auto-détection du type quand l'URL change
  const handleUrlChange = (url) => {
    const detectedType = detectLinkType(url);
    if (detectedType !== 'custom' && detectedType !== getValues('type')) {
      setValue('type', detectedType, { shouldDirty: true });
    }
  };

  const submitHandler = handleSubmit(async (data) => {
    await onSubmit(data);
  });

  const resetForm = () => {
    if (link) {
      reset({
        title: link.title,
        url: link.url,
        type: link.type,
        icon: link.icon,
        color: link.color,
        isPinned: link.isPinned,
        isActive: link.isActive
      });
    } else {
      reset({
        title: '',
        url: '',
        type: 'website',
        icon: '🔗',
        color: '',
        isPinned: false,
        isActive: true
      });
    }
  };

  return {
    register,
    handleSubmit: submitHandler,
    errors,
    isDirty,
    isSubmitting,
    isEditing,
    reset: resetForm,
    watch,
    setValue,
    handleUrlChange
  };
};
