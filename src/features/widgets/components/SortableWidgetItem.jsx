import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

/**
 * Widget item with drag-and-drop support and per-widget size toggle
 * Follows the same pattern as SortableLinkItem
 */
export const SortableWidgetItem = ({ widgetId, widget, config, onConfigChange, onRemove }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: widgetId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 1
  };

  const size = config?.size || 'full';
  const WidgetComponent = widget.component;

  const toggleSize = (newSize) => {
    onConfigChange({ ...config, size: newSize });
  };

  return (
    <div ref={setNodeRef} style={style} className="relative">
      {/* Drag handle bar */}
      <div className="flex items-center gap-1.5 sm:gap-2 mb-2">
        <button
          {...attributes}
          {...listeners}
          className="p-1.5 sm:p-2 rounded-lg cursor-grab active:cursor-grabbing hover:bg-white/10 transition-colors flex-shrink-0"
          aria-label={`Réordonner le widget ${widget.name}`}
        >
          <svg className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--color-text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
          </svg>
        </button>
        <span className="text-xs sm:text-sm font-medium text-[var(--color-text)] truncate">{widget.icon} {widget.name}</span>
        <div className="flex-1" />

        {/* Per-widget size toggle */}
        <div className="flex items-center gap-0.5 bg-white/5 rounded-lg p-0.5 flex-shrink-0">
          <button
            onClick={() => toggleSize('full')}
            title="Pleine largeur"
            className={`p-1 sm:p-1.5 rounded transition-colors cursor-pointer ${
              size === 'full' ? 'bg-[var(--color-primary)] text-white' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
            }`}
          >
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
          <button
            onClick={() => toggleSize('half')}
            title="Demi-largeur"
            className={`p-1 sm:p-1.5 rounded transition-colors cursor-pointer ${
              size === 'half' ? 'bg-[var(--color-primary)] text-white' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
            }`}
          >
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM13.5 6a2.25 2.25 0 012.25-2.25h2.25A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6z" />
            </svg>
          </button>
        </div>

        <button
          onClick={onRemove}
          className="p-1.5 sm:p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer flex-shrink-0"
          title="Retirer le widget"
          aria-label={`Retirer le widget ${widget.name}`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <WidgetComponent
        isPreview
        config={config}
        onConfigChange={onConfigChange}
      />
    </div>
  );
};
