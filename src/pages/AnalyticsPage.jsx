import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { StatsDashboard } from '../features/analytics/components/StatsDashboard';
import { HeatmapMini, HeatmapVisualizer } from '../features/analytics/components';
import { Button } from '../shared/ui/Button/Button';

/**
 * Page d'analytics complète
 */
export const AnalyticsPage = () => {
  const navigate = useNavigate();
  const [showHeatmap, setShowHeatmap] = useState(false);

  return (
    <div className="min-h-screen p-6" style={{ background: 'var(--color-background)' }}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
              📈 Statistiques
            </h1>
            <p style={{ color: 'var(--color-text-muted)' }}>
              Analysez les performances de votre page
            </p>
          </div>
          <Button variant="ghost" onClick={() => navigate('/admin')}>
            ← Retour
          </Button>
        </motion.div>

        {/* Mini Heatmap Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-6"
        >
          <HeatmapMini onClick={() => setShowHeatmap(true)} />
        </motion.div>

        {/* Dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <StatsDashboard />
        </motion.div>
      </div>

      {/* Visualiseur Heatmap plein écran */}
      <HeatmapVisualizer 
        isVisible={showHeatmap} 
        onClose={() => setShowHeatmap(false)} 
      />
    </div>
  );
};
