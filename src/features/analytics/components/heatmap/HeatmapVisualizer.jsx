import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../../shared/ui/Card/Card';
import { Button } from '../../../../shared/ui/Button/Button';
import { useHeatmapData } from './HeatmapCollector';

/**
 * Visualiseur de heatmap avec overlay coloré
 */
export const HeatmapVisualizer = ({ isVisible, onClose }) => {
  const [selectedPeriod, setSelectedPeriod] = useState(7);
  const [heatmapData, setHeatmapData] = useState([]);
  const [stats, setStats] = useState(null);
  const [showNumbers, setShowNumbers] = useState(true);
  
  const { getHeatmapData, getStats, clearHeatmapData } = useHeatmapData(selectedPeriod);

  // Charger les données
  useEffect(() => {
    if (isVisible) {
      const data = getHeatmapData();
      setHeatmapData(data);
      setStats(getStats());
    }
  }, [isVisible, selectedPeriod, getHeatmapData, getStats]);

  // Rafraîchir toutes les 5 secondes si visible
  useEffect(() => {
    if (!isVisible) return;
    
    const interval = setInterval(() => {
      const data = getHeatmapData();
      setHeatmapData(data);
      setStats(getStats());
    }, 5000);

    return () => clearInterval(interval);
  }, [isVisible, getHeatmapData, getStats]);

  const maxCount = useMemo(() => {
    return Math.max(...heatmapData.map(p => p.count), 1);
  }, [heatmapData]);

  const getHeatColor = (intensity) => {
    // Dégradé de bleu → vert → jaune → orange → rouge
    if (intensity < 0.2) return `rgba(59, 130, 246, ${0.3 + intensity})`; // Bleu
    if (intensity < 0.4) return `rgba(34, 197, 94, ${0.4 + intensity})`;  // Vert
    if (intensity < 0.6) return `rgba(234, 179, 8, ${0.5 + intensity})`;  // Jaune
    if (intensity < 0.8) return `rgba(249, 115, 22, ${0.6 + intensity})`; // Orange
    return `rgba(239, 68, 68, ${0.7 + intensity})`;                       // Rouge
  };

  const periods = [
    { value: 1, label: '24h' },
    { value: 7, label: '7 jours' },
    { value: 30, label: '30 jours' },
  ];

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        {/* Header du heatmap */}
        <motion.div
          initial={{ y: -50 }}
          animate={{ y: 0 }}
          className="fixed top-0 left-0 right-0 z-50 p-4"
        >
          <Card glass className="max-w-4xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2">
                  🔥 Heatmap des Clicks
                  {stats && (
                    <span className="text-sm font-normal text-[var(--color-text-muted)]">
                      ({stats.totalClicks} clicks)
                    </span>
                  )}
                </h3>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Visualisez où vos visiteurs cliquent le plus
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* Sélecteur de période */}
                <div className="flex bg-white/10 rounded-lg p-1">
                  {periods.map(p => (
                    <button
                      key={p.value}
                      onClick={() => setSelectedPeriod(p.value)}
                      className={`
                        px-3 py-1.5 rounded-md text-sm transition-all
                        ${selectedPeriod === p.value 
                          ? 'bg-[var(--color-primary)] text-white' 
                          : 'text-[var(--color-text-muted)] hover:text-white'
                        }
                      `}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {/* Toggle nombres */}
                <button
                  onClick={() => setShowNumbers(!showNumbers)}
                  className={`
                    p-2 rounded-lg transition-colors
                    ${showNumbers ? 'bg-white/20' : 'bg-white/5'}
                  `}
                  title="Afficher les nombres"
                >
                  🔢
                </button>

                {/* Bouton effacer */}
                <button
                  onClick={() => {
                    if (confirm('Effacer toutes les données heatmap ?')) {
                      clearHeatmapData();
                      setHeatmapData([]);
                      setStats(null);
                    }
                  }}
                  className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                  title="Effacer les données"
                >
                  🗑️
                </button>

                {/* Bouton fermer */}
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Stats rapides */}
            {stats && (
              <div className="grid grid-cols-4 gap-4 mt-4 pt-4 border-t border-white/10">
                <div className="text-center">
                  <p className="text-2xl font-bold">{stats.totalClicks}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">Clicks</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">{stats.uniqueZones}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">Zones</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">{stats.hotZones}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">Zones chaudes</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">{stats.averagePerZone}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">Moyenne/zone</p>
                </div>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Overlay heatmap */}
        <div 
          className="fixed inset-0 z-30 pointer-events-none"
          style={{ paddingTop: '180px' }}
        >
          {heatmapData.map((point, index) => {
            const size = 40 + (point.intensity * 60); // 40px à 100px
            const color = getHeatColor(point.intensity);
            
            return (
              <motion.div
                key={`${point.x}-${point.y}-${index}`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.01 }}
                className="absolute rounded-full flex items-center justify-center"
                style={{
                  left: `${point.x}%`,
                  top: `${point.y}%`,
                  width: size,
                  height: size,
                  transform: 'translate(-50%, -50%)',
                  background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
                  boxShadow: `0 0 ${20 + point.intensity * 30}px ${color}`,
                }}
              >
                {showNumbers && point.count > 2 && (
                  <span className="text-xs font-bold text-white drop-shadow-lg">
                    {point.count}
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Légende */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="fixed bottom-4 left-4 z-50"
        >
          <Card glass className="p-3">
            <p className="text-sm font-medium mb-2">Intensité</p>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded bg-blue-500/50" />
                <span className="text-xs">Faible</span>
              </div>
              <div className="w-20 h-2 rounded-full bg-gradient-to-r from-blue-500 via-green-500 via-yellow-500 to-red-500" />
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded bg-red-500/70" />
                <span className="text-xs">Élevée</span>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Zone la plus chaude */}
        {stats?.hottestZone && (
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="fixed bottom-4 right-4 z-50"
          >
            <Card glass className="p-3 max-w-xs">
              <p className="text-sm font-medium mb-1">🔥 Zone la plus active</p>
              <p className="text-xs text-[var(--color-text-muted)]">
                {stats.hottestZone.count} clicks en {stats.hottestZone.position} à {stats.hottestZone.side}
              </p>
              <div className="mt-2 text-xs">
                <span className="inline-block px-2 py-0.5 rounded-full bg-red-500/20 text-red-400">
                  Popularité: {Math.round(stats.hottestZone.intensity * 100)}%
                </span>
              </div>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

/**
 * Mini visualisation pour le dashboard
 */
export const HeatmapMini = ({ onClick }) => {
  const { getStats } = useHeatmapData(7);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    setStats(getStats());
  }, [getStats]);

  return (
    <Card glass className="cursor-pointer hover:bg-white/10 transition-colors" onClick={onClick}>
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-semibold flex items-center gap-2">
            🔥 Heatmap
            {stats && stats.totalClicks > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-400">
                {stats.totalClicks} clicks
              </span>
            )}
          </h4>
          <p className="text-sm text-[var(--color-text-muted)]">
            Visualisez l'activité de vos visiteurs
          </p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-2xl">
          📊
        </div>
      </div>
      
      {stats && stats.hottestZone && (
        <div className="mt-3 pt-3 border-t border-white/10">
          <p className="text-xs text-[var(--color-text-muted)]">
            Zone active: <span className="text-white">{stats.hottestZone.position} {stats.hottestZone.side}</span>
          </p>
        </div>
      )}
    </Card>
  );
};
