import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

/**
 * Overlay du modal
 */
const ModalOverlay = ({ onClose, children }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={onClose}
    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
    aria-hidden="true"
  >
    {children}
  </motion.div>
);

/**
 * Contenu du modal avec focus trap
 */
const ModalContent = ({ children, size = 'md' }) => {
  const contentRef = useRef(null);
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-full mx-4'
  };

  // Focus trap
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const focusable = el.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    first?.focus();

    const handleTab = (e) => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    el.addEventListener('keydown', handleTab);
    return () => el.removeEventListener('keydown', handleTab);
  }, []);

  return (
    <motion.div
      ref={contentRef}
      role="dialog"
      aria-modal="true"
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      transition={{ type: 'spring', duration: 0.3 }}
      onClick={(e) => e.stopPropagation()}
      className={`
        absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
        w-full ${sizes[size]}
        bg-[var(--color-background)]
        rounded-2xl
        shadow-2xl
        overflow-hidden
        z-50
      `}
    >
      {children}
    </motion.div>
  );
};

/**
 * Header du modal
 */
const ModalHeader = ({ children, onClose }) => (
  <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
    <h3 className="text-lg font-semibold text-[var(--color-text)]">
      {children}
    </h3>
    {onClose && (
      <button
        onClick={onClose}
        aria-label="Fermer"
        className="p-2 rounded-lg hover:bg-white/10 transition-colors text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    )}
  </div>
);

/**
 * Body du modal
 */
const ModalBody = ({ children, className = '' }) => (
  <div className={`px-6 py-4 ${className}`}>
    {children}
  </div>
);

/**
 * Footer du modal
 */
const ModalFooter = ({ children, className = '' }) => (
  <div className={`flex items-center justify-end gap-3 px-6 py-4 border-t border-white/10 ${className}`}>
    {children}
  </div>
);

/**
 * Composant Modal principal
 */
export const Modal = ({ 
  isOpen, 
  onClose, 
  children, 
  size = 'md',
  closeOnOverlayClick = true 
}) => {
  // Gestion de la touche Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Bloque le scroll du body quand le modal est ouvert
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <ModalOverlay onClose={closeOnOverlayClick ? onClose : undefined}>
          <ModalContent onClose={onClose} size={size}>
            {children}
          </ModalContent>
        </ModalOverlay>
      )}
    </AnimatePresence>,
    document.body
  );
};

Modal.Header = ModalHeader;
Modal.Body = ModalBody;
Modal.Footer = ModalFooter;

/**
 * Modal de confirmation simple
 */
export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirmer',
  message = 'Êtes-vous sûr ?',
  confirmText = 'Confirmer',
  cancelText = 'Annuler',
  isDanger = false
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <Modal.Header onClose={onClose}>{title}</Modal.Header>
      <Modal.Body>
        <p className="text-[var(--color-text-muted)]">{message}</p>
      </Modal.Body>
      <Modal.Footer>
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-xl hover:bg-white/10 transition-colors text-[var(--color-text)]"
        >
          {cancelText}
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`
            px-4 py-2 rounded-xl font-medium transition-colors
            ${isDanger 
              ? 'bg-red-500 text-white hover:bg-red-600' 
              : 'bg-[var(--color-primary)] text-white hover:opacity-90'
            }
          `}
        >
          {confirmText}
        </button>
      </Modal.Footer>
    </Modal>
  );
};
