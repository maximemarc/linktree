import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { fileToBase64, compressImage } from '../../../core/utils/helpers';

/**
 * Composant d'upload d'image (avatar ou bannière)
 */
export const AvatarUploader = ({ value, onChange, type = 'avatar' }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);

  const isAvatar = type === 'avatar';

  const handleFileSelect = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;

    setIsLoading(true);
    try {
      const base64 = await fileToBase64(file);
      const compressed = await compressImage(base64, isAvatar ? 400 : 1200, 0.8);
      onChange(compressed);
    } catch (error) {
      console.error('Error processing image:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    handleFileSelect(file);
  };

  const handleRemove = () => {
    onChange('');
  };

  return (
    <div className="space-y-4">
      {/* Zone de drop */}
      <motion.div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className={`
          relative cursor-pointer overflow-hidden
          border-2 border-dashed rounded-2xl
          transition-colors duration-200
          ${isDragging 
            ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10' 
            : 'border-white/20 hover:border-white/40'
          }
          ${isAvatar ? 'w-32 h-32 mx-auto' : 'w-full h-40'}
        `}
      >
        {value ? (
          <div className="relative w-full h-full group">
            <img
              src={value}
              alt={isAvatar ? 'Avatar' : 'Bannière'}
              className={`w-full h-full object-cover ${isAvatar ? 'rounded-2xl' : 'rounded-xl'}`}
            />
            {/* Overlay au survol */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="text-white text-sm">🖼️ Changer</span>
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-[var(--color-text-muted)]">
            {isLoading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-8 h-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full"
              />
            ) : (
              <>
                <span className="text-3xl mb-2">{isAvatar ? '👤' : '🖼️'}</span>
                <span className="text-sm text-center px-4">
                  Glissez une image ou cliquez
                </span>
                <span className="text-xs mt-1 opacity-60">
                  JPG, PNG, GIF (max 5MB)
                </span>
              </>
            )}
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleInputChange}
          className="hidden"
        />
      </motion.div>

      {/* Boutons d'action */}
      {value && (
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="px-4 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            🖼️ Changer
          </button>
          <button
            type="button"
            onClick={handleRemove}
            className="px-4 py-2 text-sm rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
          >
            🗑️ Supprimer
          </button>
        </div>
      )}

      {/* Aperçu rapide pour avatar */}
      {isAvatar && value && (
        <div className="text-center">
          <p className="text-xs text-[var(--color-text-muted)] mb-2">Aperçu :</p>
          <div className="inline-flex items-center gap-3 p-3 rounded-xl bg-white/5">
            <img
              src={value}
              alt="Preview"
              className="w-10 h-10 rounded-full object-cover"
            />
            <div className="text-left">
              <p className="text-sm font-medium">Votre profil</p>
              <p className="text-xs text-[var(--color-text-muted)]">@username</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
