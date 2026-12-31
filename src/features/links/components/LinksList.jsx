import { motion } from 'framer-motion';
import { LinkCard } from './LinkCard';

/**
 * Liste des liens avec animations
 */
export const LinksList = ({ links, layout = 'list', onLinkClick, showStats = false }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: 'spring', stiffness: 300, damping: 30 }
    }
  };

  // Configuration des layouts
  const layoutClasses = {
    list: 'space-y-4',
    grid: 'grid grid-cols-2 gap-4',
    minimal: 'space-y-0',
    cards: 'grid grid-cols-1 md:grid-cols-2 gap-4'
  };

  // Filtre les liens explicitement désactivés (isActive: false)
  // Les liens sans isActive défini sont considérés comme actifs
  const activeLinks = links.filter(link => link.isActive !== false);

  if (activeLinks.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-12"
        style={{ color: 'var(--color-text-muted)' }}
      >
        <p className="text-4xl mb-4">🔗</p>
        <p>Aucun lien pour le moment</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={layoutClasses[layout] || layoutClasses.list}
    >
      {activeLinks.map((link) => (
        <motion.div key={link.id} variants={itemVariants}>
          <LinkCard
            link={link}
            layout={layout}
            onClick={onLinkClick}
            showStats={showStats}
          />
        </motion.div>
      ))}
    </motion.div>
  );
};
