import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../Button/Button';

/**
 * Composant de contrôle d'historique Undo/Redo
 * Affiche les boutons avec indicateurs d'état et raccourcis clavier
 */
export const HistoryControls = ({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  undoLabel = 'Annuler',
  redoLabel = 'Rétablir',
  showTooltips = true,
  compact = false,
  className = ''
}) => {
  // Icône Undo
  const UndoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7v6h6"/>
      <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>
    </svg>
  );
  
  // Icône Redo
  const RedoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 7v6h-6"/>
      <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13"/>
    </svg>
  );

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Bouton Undo */}
      <div className="relative group">
        <Button
          variant="ghost"
          size={compact ? 'sm' : 'md'}
          onClick={onUndo}
          disabled={!canUndo}
          leftIcon={<UndoIcon />}
          className={`
            transition-all duration-200
            ${!canUndo ? 'opacity-40 cursor-not-allowed' : 'hover:bg-white/10'}
          `}
          title={showTooltips ? `${undoLabel} (Ctrl+Z)` : undefined}
        >
          {!compact && undoLabel}
        </Button>
        
        {/* Tooltip */}
        {showTooltips && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black/80 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
            Ctrl+Z
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black/80" />
          </div>
        )}
      </div>
      
      {/* Séparateur */}
      <div className="w-px h-5 bg-white/20" />
      
      {/* Bouton Redo */}
      <div className="relative group">
        <Button
          variant="ghost"
          size={compact ? 'sm' : 'md'}
          onClick={onRedo}
          disabled={!canRedo}
          leftIcon={<RedoIcon />}
          className={`
            transition-all duration-200
            ${!canRedo ? 'opacity-40 cursor-not-allowed' : 'hover:bg-white/10'}
          `}
          title={showTooltips ? `${redoLabel} (Ctrl+Shift+Z)` : undefined}
        >
          {!compact && redoLabel}
        </Button>
        
        {/* Tooltip */}
        {showTooltips && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black/80 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
            Ctrl+Shift+Z
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black/80" />
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Variante compacte pour la barre d'outils
 */
export const HistoryToolbar = ({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  historySize,
  currentIndex,
  className = ''
}) => {
  return (
    <div className={`flex items-center gap-1 bg-white/5 rounded-lg p-1 ${className}`}>
      {/* Undo */}
      <button
        onClick={onUndo}
        disabled={!canUndo}
        aria-label="Annuler (Ctrl+Z)"
        className={`
          p-2.5 rounded-md transition-all duration-200 cursor-pointer
          ${canUndo
            ? 'hover:bg-white/10 text-[var(--color-text)]'
            : 'text-[var(--color-text-muted)] cursor-not-allowed'
          }
        `}
        title="Annuler (Ctrl+Z)"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 7v6h6"/>
          <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>
        </svg>
      </button>
      
      {/* Indicateur d'historique */}
      <div className="px-2 text-xs text-[var(--color-text-muted)] min-w-[60px] text-center">
        {currentIndex + 1}/{historySize}
      </div>
      
      {/* Redo */}
      <button
        onClick={onRedo}
        disabled={!canRedo}
        aria-label="Retablir (Ctrl+Shift+Z)"
        className={`
          p-2.5 rounded-md transition-all duration-200 cursor-pointer
          ${canRedo
            ? 'hover:bg-white/10 text-[var(--color-text)]'
            : 'text-[var(--color-text-muted)] cursor-not-allowed'
          }
        `}
        title="Rétablir (Ctrl+Shift+Z)"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 7v6h-6"/>
          <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13"/>
        </svg>
      </button>
    </div>
  );
};

/**
 * Indicateur visuel de l'état de l'historique
 */
export const HistoryStatus = ({ canUndo, canRedo, lastAction }) => {
  return (
    <AnimatePresence mode="wait">
      {lastAction && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]"
        >
          <span className={`
            w-2 h-2 rounded-full
            ${canUndo ? 'bg-green-500' : 'bg-gray-500'}
          `} />
          <span>
            {canUndo ? 'Modifications en attente' : 'Toutes les modifications sauvegardées'}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * Toast de notification pour Undo/Redo
 */
export const HistoryToast = ({ action, visible, onClose }) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
        >
          <div className="bg-[var(--color-surface)] border border-white/10 rounded-xl px-4 py-3 shadow-2xl flex items-center gap-3">
            <span className="text-lg">
              {action === 'undo' ? '↩️' : '↪️'}
            </span>
            <span className="text-sm font-medium">
              {action === 'undo' ? 'Action annulée' : 'Action rétablie'}
            </span>
            <button 
              onClick={onClose}
              className="ml-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
            >
              ×
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
