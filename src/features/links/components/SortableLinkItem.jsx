import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { APP_CONFIG } from '../../../core/config/app.config';
import { ScheduleBadge, ScheduleIndicator } from './ScheduleEditor';

/**
 * Item de lien sortable (drag & drop)
 * Affiche le lien avec ses actions et indicateurs (planning, statut, etc.)
 */
export const SortableLinkItem = ({ 
  link, 
  onEdit, 
  onDelete, 
  onTogglePin, 
  onToggleActive,
  onDuplicate,
  onSchedule
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: link.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 1
  };

  const linkType = APP_CONFIG.linkTypes[link.type];
  const linkColor = link.color || linkType?.color || '#6B7280';
  const hasSchedule = link.schedule && link.schedule.enabled;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`
        group relative flex items-center gap-3 p-3 rounded-xl
        transition-all duration-200
        ${link.isActive 
          ? 'bg-white/5 hover:bg-white/10' 
          : 'bg-white/5 opacity-50'
        }
        ${link.isPinned ? 'ring-1 ring-yellow-400/50' : ''}
        ${hasSchedule ? 'border-l-2 border-l-[var(--color-primary)]' : ''}
      `}
    >
      {/* Handle de drag */}
      <button
        {...attributes}
        {...listeners}
        className="p-2 rounded-lg cursor-grab active:cursor-grabbing hover:bg-white/10 transition-colors"
      >
        <svg className="w-5 h-5 text-[var(--color-text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
        </svg>
      </button>

      {/* Icône / Preview couleur */}
      <div 
        className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0 relative"
        style={{ backgroundColor: `${linkColor}20` }}
      >
        {link.icon}
        {/* Indicateur de planning */}
        {hasSchedule && (
          <div className="absolute -top-1 -right-1">
            <ScheduleIndicator schedule={link.schedule} />
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h4 className="font-medium truncate" style={{ color: 'var(--color-text)' }}>
            {link.title}
          </h4>
          {link.isPinned && (
            <span className="text-xs" title="Épinglé">📌</span>
          )}
          {!link.isActive && (
            <span className="text-xs text-[var(--color-text-muted)]">(désactivé)</span>
          )}
        </div>
        <p className="text-sm truncate text-[var(--color-text-muted)]">
          {link.url.replace(/^https?:\/\//, '')}
        </p>
        
        {/* Badge de planning */}
        {hasSchedule && (
          <div className="mt-2">
            <ScheduleBadge schedule={link.schedule} />
          </div>
        )}
        
        {/* Stats de clicks */}
        {link.clicks > 0 && (
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            {link.clicks} click{link.clicks > 1 ? 's' : ''}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {/* Planning */}
        <button
          onClick={onSchedule}
          className={`
            p-2 rounded-lg transition-colors
            ${hasSchedule 
              ? 'text-[var(--color-primary)] bg-[var(--color-primary)]/10' 
              : 'hover:bg-white/10 text-[var(--color-text-muted)]'
            }
          `}
          title={hasSchedule ? 'Modifier la planification' : 'Planifier'}
        >
          📅
        </button>

        {/* Toggle active */}
        <button
          onClick={onToggleActive}
          className={`
            p-2 rounded-lg transition-colors
            ${link.isActive 
              ? 'hover:bg-green-500/20 text-green-400' 
              : 'hover:bg-gray-500/20 text-gray-400'
            }
          `}
          title={link.isActive ? 'Désactiver' : 'Activer'}
        >
          {link.isActive ? '👁️' : '🚫'}
        </button>

        {/* Toggle pin */}
        <button
          onClick={onTogglePin}
          className={`
            p-2 rounded-lg transition-colors
            ${link.isPinned 
              ? 'text-yellow-400 hover:bg-yellow-400/20' 
              : 'hover:bg-white/10 text-[var(--color-text-muted)]'
            }
          `}
          title={link.isPinned ? 'Désépingler' : 'Épingler'}
        >
          📌
        </button>

        {/* Duplicate */}
        <button
          onClick={onDuplicate}
          className="p-2 rounded-lg hover:bg-white/10 text-[var(--color-text-muted)] transition-colors"
          title="Dupliquer"
        >
          📋
        </button>

        {/* Edit */}
        <button
          onClick={onEdit}
          className="p-2 rounded-lg hover:bg-white/10 text-[var(--color-text-muted)] transition-colors"
          title="Modifier"
        >
          ✏️
        </button>

        {/* Delete */}
        <button
          onClick={onDelete}
          className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors"
          title="Supprimer"
        >
          🗑️
        </button>
      </div>
    </motion.div>
  );
};
