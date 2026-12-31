import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useLinks } from '../../../core/hooks/useLinks';
import { useLinksHistory } from '../../../core/hooks/useHistory';
import { useGamification } from '../../../core/hooks/useGamification';
import { Button } from '../../../shared/ui/Button/Button';
import { Card } from '../../../shared/ui/Card/Card';
import { Modal, ConfirmModal } from '../../../shared/ui/Modal/Modal';
import { Input, Select } from '../../../shared/ui/Input/Input';
import { SortableLinkItem } from './SortableLinkItem';
import { ScheduleEditor } from './ScheduleEditor';
import { XpNotification } from '../../gamification/components/XpNotification';
import { APP_CONFIG } from '../../../core/config/app.config';
import { detectLinkType, getDefaultIcon, isValidUrl } from '../../../core/utils/helpers';

/**
 * Éditeur de liens avec support Undo/Redo et Scheduling
 * Chaque modification est traquée et les liens peuvent être programmés
 */
export const LinksEditor = ({ onHistoryChange }) => {
  const { 
    sortedLinks: initialLinks,
    addLink: addLinkToStorage,
    updateLink: updateLinkInStorage,
    deleteLink: deleteLinkFromStorage,
    stats 
  } = useLinks();

  const {
    onLinkCreated,
    unlockBadge,
    unlockedBadges,
  } = useGamification();

  // Hook d'historique pour les liens
  const {
    links: editedLinks,
    addLink,
    updateLink,
    deleteLink,
    reorderLinks,
    togglePin,
    toggleActive,
    canUndo,
    canRedo,
    undo,
    redo,
    historySize,
    currentIndex
  } = useLinksHistory(initialLinks, { maxHistory: 50 });

  // Synchroniser avec le storage
  const lastSyncedLinks = useRef(initialLinks);
  
  useEffect(() => {
    if (JSON.stringify(editedLinks) !== JSON.stringify(lastSyncedLinks.current)) {
      const syncWithStorage = async () => {
        for (const link of editedLinks) {
          const existingLink = lastSyncedLinks.current.find(l => l.id === link.id);
          if (!existingLink) {
            await addLinkToStorage(link);
          } else if (JSON.stringify(existingLink) !== JSON.stringify(link)) {
            await updateLinkInStorage(link.id, link);
          }
        }
        for (const link of lastSyncedLinks.current) {
          if (!editedLinks.find(l => l.id === link.id)) {
            await deleteLinkFromStorage(link.id);
          }
        }
        lastSyncedLinks.current = editedLinks;
      };
      
      syncWithStorage();
    }
  }, [editedLinks, addLinkToStorage, updateLinkInStorage, deleteLinkFromStorage]);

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
    const handleUndo = () => undo();
    const handleRedo = () => redo();

    window.addEventListener('editor:undo', handleUndo);
    window.addEventListener('editor:redo', handleRedo);

    return () => {
      window.removeEventListener('editor:undo', handleUndo);
      window.removeEventListener('editor:redo', handleRedo);
    };
  }, [undo, redo]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [schedulingLink, setSchedulingLink] = useState(null);
  const [deletingLink, setDeletingLink] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    url: '',
    type: 'website',
    icon: '🔗',
    color: ''
  });
  const [formError, setFormError] = useState('');
  const [xpNotification, setXpNotification] = useState(null);
  const checkedBadges = useRef(new Set());

  // Donner XP pour les badges de liens
  useEffect(() => {
    const totalLinks = editedLinks.length;
    
    const checkBadge = (badgeId, condition, xpReward, message) => {
      if (condition && !unlockedBadges.includes(badgeId) && !checkedBadges.current.has(badgeId)) {
        checkedBadges.current.add(badgeId);
        const result = unlockBadge(badgeId);
        if (result.unlocked) {
          setXpNotification({ amount: result.xpReward, reason: message });
        }
      }
    };
    
    checkBadge('first_link', totalLinks >= 1, 50, 'Badge débloqué : Premiers Pas 🌱');
    checkBadge('five_links', totalLinks >= 5, 100, 'Badge débloqué : Collectionneur 📦');
    checkBadge('ten_links', totalLinks >= 10, 200, 'Badge débloqué : Architecte 🔗');
  }, [editedLinks.length, unlockedBadges, unlockBadge]);

  // Configuration des sensors pour le drag & drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Gestion du drag & drop
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = editedLinks.findIndex(link => link.id === active.id);
      const newIndex = editedLinks.findIndex(link => link.id === over.id);
      reorderLinks(arrayMove(editedLinks, oldIndex, newIndex));
    }
  };

  // Ouvre le modal d'ajout
  const handleAdd = () => {
    setFormData({ title: '', url: '', type: 'website', icon: '🔗', color: '' });
    setFormError('');
    setIsAddModalOpen(true);
  };

  // Ouvre le modal d'édition
  const handleEdit = (link) => {
    setEditingLink(link);
    setFormData({
      title: link.title,
      url: link.url,
      type: link.type,
      icon: link.icon,
      color: link.color || ''
    });
    setFormError('');
  };

  // Sauvegarde le lien
  const handleSave = () => {
    if (!formData.title.trim()) {
      setFormError('Le titre est requis');
      return;
    }
    if (!formData.url.trim() || !isValidUrl(formData.url)) {
      setFormError('L\'URL n\'est pas valide');
      return;
    }

    if (editingLink) {
      updateLink(editingLink.id, formData);
      setEditingLink(null);
    } else {
      const newLinkId = addLink(formData);
      // XP est attribuée une seule fois par lien via onLinkCreated
      const result = onLinkCreated(newLinkId || formData.url);
      if (result.success) {
        setXpNotification({ amount: result.amount, reason: 'Nouveau lien créé 🔗' });
      }
      setIsAddModalOpen(false);
    }
  };

  // Supprime un lien
  const handleDelete = () => {
    if (deletingLink) {
      deleteLink(deletingLink.id);
      setDeletingLink(null);
    }
  };

  // Sauvegarde le planning d'un lien
  const handleScheduleSave = (schedule) => {
    if (schedulingLink) {
      updateLink(schedulingLink.id, { schedule });
      setSchedulingLink(null);
    }
  };

  // Détecte automatiquement le type quand l'URL change
  const handleUrlChange = (url) => {
    setFormData(prev => ({
      ...prev,
      url,
      type: detectLinkType(url),
      icon: getDefaultIcon(detectLinkType(url))
    }));
  };

  const linkTypeOptions = Object.entries(APP_CONFIG.linkTypes).map(([key, config]) => ({
    value: key,
    label: `${config.icon} ${config.label}`
  }));

  return (
    <div className="space-y-6">
      {/* Indicateur d'état */}
      <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
        <span>
          {historySize > 1 
            ? `${editedLinks.length} lien(s) • ${currentIndex + 1}/${historySize} états`
            : `${editedLinks.length} lien(s)`
          }
        </span>
        <span>{canUndo && '⌨️ Ctrl+Z pour annuler'}</span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card glass className="text-center">
          <div className="text-2xl font-bold">{editedLinks.length}</div>
          <div className="text-sm text-[var(--color-text-muted)]">Total</div>
        </Card>
        <Card glass className="text-center">
          <div className="text-2xl font-bold text-green-400">
            {editedLinks.filter(l => l.isActive !== false).length}
          </div>
          <div className="text-sm text-[var(--color-text-muted)]">Actifs</div>
        </Card>
        <Card glass className="text-center">
          <div className="text-2xl font-bold text-yellow-400">
            {editedLinks.filter(l => l.isPinned).length}
          </div>
          <div className="text-sm text-[var(--color-text-muted)]">Épinglés</div>
        </Card>
      </div>

      {/* Bouton d'ajout */}
      <Button variant="primary" size="lg" fullWidth onClick={handleAdd}>
        ➕ Ajouter un lien
      </Button>

      {/* Liste des liens */}
      <Card glass>
        <h3 className="text-lg font-semibold mb-4">Vos liens</h3>
        
        {editedLinks.length === 0 ? (
          <div className="text-center py-12 text-[var(--color-text-muted)]">
            <p className="text-4xl mb-4">🔗</p>
            <p>Aucun lien pour le moment</p>
            <p className="text-sm mt-2">Ajoutez votre premier lien ci-dessus !</p>
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={editedLinks.map(l => l.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                <AnimatePresence>
                  {editedLinks.map((link) => (
                    <SortableLinkItem
                      key={link.id}
                      link={link}
                      onEdit={() => handleEdit(link)}
                      onDelete={() => setDeletingLink(link)}
                      onTogglePin={() => togglePin(link.id)}
                      onToggleActive={() => toggleActive(link.id)}
                      onSchedule={() => setSchedulingLink(link)}
                      onDuplicate={() => {
                        const linkToDuplicate = editedLinks.find(l => l.id === link.id);
                        if (linkToDuplicate) {
                          addLink({ ...linkToDuplicate, title: `${linkToDuplicate.title} (copie)` });
                        }
                      }}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </SortableContext>
          </DndContext>
        )}
      </Card>

      {/* Modal d'ajout/édition */}
      <Modal 
        isOpen={isAddModalOpen || !!editingLink} 
        onClose={() => { setIsAddModalOpen(false); setEditingLink(null); }}
        size="md"
      >
        <Modal.Header onClose={() => { setIsAddModalOpen(false); setEditingLink(null); }}>
          {editingLink ? '✏️ Modifier le lien' : '➕ Ajouter un lien'}
        </Modal.Header>
        
        <Modal.Body>
          <div className="space-y-4">
            <Input
              label="Titre"
              placeholder="Nom du lien"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              fullWidth
            />
            <Input
              label="URL"
              placeholder="https://..."
              value={formData.url}
              onChange={(e) => handleUrlChange(e.target.value)}
              fullWidth
            />
            <Select
              label="Type de lien"
              options={linkTypeOptions}
              value={formData.type}
              onChange={(e) => {
                const type = e.target.value;
                setFormData({ ...formData, type, icon: getDefaultIcon(type) });
              }}
              fullWidth
            />
            <Input
              label="Icône (emoji)"
              placeholder="🔗"
              value={formData.icon}
              onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              helper="Utilisez un emoji comme icône"
              fullWidth
            />
            <Input
              label="Couleur personnalisée (optionnel)"
              type="color"
              value={formData.color || '#8A70FF'}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              fullWidth
            />
            {formError && <p className="text-red-400 text-sm">{formError}</p>}
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="ghost" onClick={() => { setIsAddModalOpen(false); setEditingLink(null); }}>
            Annuler
          </Button>
          <Button variant="primary" onClick={handleSave}>
            {editingLink ? 'Sauvegarder' : 'Ajouter'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal de planification */}
      <ScheduleEditor
        link={schedulingLink}
        isOpen={!!schedulingLink}
        onClose={() => setSchedulingLink(null)}
        onSave={handleScheduleSave}
      />

      {/* Notification XP */}
      <XpNotification
        show={!!xpNotification}
        amount={xpNotification?.amount}
        reason={xpNotification?.reason}
        onComplete={() => setXpNotification(null)}
      />

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={!!deletingLink}
        onClose={() => setDeletingLink(null)}
        onConfirm={handleDelete}
        title="Supprimer ce lien ?"
        message={`Le lien "${deletingLink?.title}" sera définitivement supprimé.`}
        confirmText="Supprimer"
        cancelText="Annuler"
        isDanger
      />
    </div>
  );
};
