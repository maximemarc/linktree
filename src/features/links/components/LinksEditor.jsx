import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useLinks } from '../../../core/hooks/useLinks';
import { useGamification, XP_REWARDS, ALL_BADGES } from '../../../core/hooks/useGamification';
import { Button } from '../../../shared/ui/Button/Button';
import { Card } from '../../../shared/ui/Card/Card';
import { Modal, ConfirmModal } from '../../../shared/ui/Modal/Modal';
import { Input, Select } from '../../../shared/ui/Input/Input';
import { SortableLinkItem } from './SortableLinkItem';
import { XpNotification } from '../../gamification/components/XpNotification';
import { APP_CONFIG } from '../../../core/config/app.config';
import { detectLinkType, getDefaultIcon, isValidUrl } from '../../../core/utils/helpers';

/**
 * Éditeur de liens complet avec drag & drop
 */
export const LinksEditor = () => {
  const { 
    sortedLinks, 
    addLink, 
    updateLink, 
    deleteLink, 
    reorderLinks,
    togglePin,
    toggleActive,
    duplicateLink,
    stats 
  } = useLinks();

  const {
    addXP,
    awardXP,
    awardXPOnce,
    unlockBadge,
    unlockedBadges,
    incrementLinksCreated,
  } = useGamification();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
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

  // Donner XP pour les badges de liens (une seule fois par badge)
  useEffect(() => {
    // Badge: first_link (1 lien)
    if (stats.total >= 1 && !unlockedBadges.includes('first_link') && !checkedBadges.current.has('first_link')) {
      checkedBadges.current.add('first_link');
      const result = unlockBadge('first_link');
      if (result.unlocked) {
        setXpNotification({
          amount: result.xpReward,
          reason: 'Badge débloqué : Premiers Pas 🌱'
        });
      }
    }
    
    // Badge: five_links (5 liens)
    if (stats.total >= 5 && !unlockedBadges.includes('five_links') && !checkedBadges.current.has('five_links')) {
      checkedBadges.current.add('five_links');
      const result = unlockBadge('five_links');
      if (result.unlocked) {
        setXpNotification({
          amount: result.xpReward,
          reason: 'Badge débloqué : Collectionneur 📦'
        });
      }
    }
    
    // Badge: ten_links (10 liens)
    if (stats.total >= 10 && !unlockedBadges.includes('ten_links') && !checkedBadges.current.has('ten_links')) {
      checkedBadges.current.add('ten_links');
      const result = unlockBadge('ten_links');
      if (result.unlocked) {
        setXpNotification({
          amount: result.xpReward,
          reason: 'Badge débloqué : Architecte 🔗'
        });
      }
    }
  }, [stats.total, unlockedBadges, unlockBadge]);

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
      const oldIndex = sortedLinks.findIndex(link => link.id === active.id);
      const newIndex = sortedLinks.findIndex(link => link.id === over.id);
      reorderLinks(arrayMove(sortedLinks, oldIndex, newIndex));
    }
  };

  // Ouvre le modal d'ajout
  const handleAdd = () => {
    setFormData({
      title: '',
      url: '',
      type: 'website',
      icon: '🔗',
      color: ''
    });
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

  // Sauvegarde le lien (ajout ou édition)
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
      addLink(formData);
      // Donner de l'XP pour avoir créé un lien (chaque lien rapporte de l'XP)
      const result = awardXP('ADD_LINK', 'Nouveau lien créé 🔗');
      if (result.success) {
        setXpNotification({
          amount: result.amount,
          reason: result.reason
        });
      }
      // Vérifier si c'est le premier lien pour l'XP bonus
      const firstResult = awardXPOnce('FIRST_LINK', 'Premier lien créé! 🌱');
      if (firstResult.success) {
        setTimeout(() => {
          setXpNotification({
            amount: firstResult.amount,
            reason: firstResult.reason
          });
        }, 1500);
      }
      incrementLinksCreated();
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
      {/* Stats rapides */}
      <div className="grid grid-cols-3 gap-4">
        <Card glass className="text-center">
          <div className="text-2xl font-bold">{stats.total}</div>
          <div className="text-sm text-[var(--color-text-muted)]">Total</div>
        </Card>
        <Card glass className="text-center">
          <div className="text-2xl font-bold text-green-400">{stats.active}</div>
          <div className="text-sm text-[var(--color-text-muted)]">Actifs</div>
        </Card>
        <Card glass className="text-center">
          <div className="text-2xl font-bold text-yellow-400">{stats.pinned}</div>
          <div className="text-sm text-[var(--color-text-muted)]">Épinglés</div>
        </Card>
      </div>

      {/* Bouton d'ajout */}
      <Button variant="primary" size="lg" fullWidth onClick={handleAdd}>
        ➕ Ajouter un lien
      </Button>

      {/* Liste des liens avec drag & drop */}
      <Card glass>
        <h3 className="text-lg font-semibold mb-4">Vos liens</h3>
        
        {sortedLinks.length === 0 ? (
          <div className="text-center py-12 text-[var(--color-text-muted)]">
            <p className="text-4xl mb-4">🔗</p>
            <p>Aucun lien pour le moment</p>
            <p className="text-sm mt-2">Ajoutez votre premier lien ci-dessus !</p>
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={sortedLinks.map(l => l.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                <AnimatePresence>
                  {sortedLinks.map((link) => (
                    <SortableLinkItem
                      key={link.id}
                      link={link}
                      onEdit={() => handleEdit(link)}
                      onDelete={() => setDeletingLink(link)}
                      onTogglePin={() => togglePin(link.id)}
                      onToggleActive={() => toggleActive(link.id)}
                      onDuplicate={() => duplicateLink(link.id)}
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
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingLink(null);
        }}
        size="md"
      >
        <Modal.Header onClose={() => {
          setIsAddModalOpen(false);
          setEditingLink(null);
        }}>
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
                setFormData({ 
                  ...formData, 
                  type,
                  icon: getDefaultIcon(type)
                });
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

            {formError && (
              <p className="text-red-400 text-sm">{formError}</p>
            )}
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="ghost"
            onClick={() => {
              setIsAddModalOpen(false);
              setEditingLink(null);
            }}
          >
            Annuler
          </Button>
          <Button variant="primary" onClick={handleSave}>
            {editingLink ? 'Sauvegarder' : 'Ajouter'}
          </Button>
        </Modal.Footer>
      </Modal>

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
