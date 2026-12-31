import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';

/**
 * Composant pour afficher la liste des sites référents
 */
export const ReferrerList = ({ data = [] }) => {
  const [expanded, setExpanded] = useState(false);
  
  // Limiter l'affichage si non expansé
  const displayData = expanded ? data : data.slice(0, 5);
  const hasMore = data.length > 5;
  
  // Grouper par catégorie
  const groupedByCategory = data.reduce((acc, item) => {
    let category = 'Autre';
    if (['Google', 'Bing', 'Yahoo', 'DuckDuckGo'].includes(item.name)) {
      category = 'Moteurs de recherche';
    } else if (['Facebook', 'Twitter/X', 'Instagram', 'LinkedIn', 'TikTok', 'YouTube', 'Pinterest'].includes(item.name)) {
      category = 'Réseaux sociaux';
    } else if (item.name === 'Accès Direct') {
      category = 'Direct';
    } else if (item.name === 'Email') {
      category = 'Email';
    }
    
    if (!acc[category]) acc[category] = [];
    acc[category].push(item);
    return acc;
  }, {});

  // Icônes par catégorie
  const categoryIcons = {
    'Moteurs de recherche': '🔍',
    'Réseaux sociaux': '👥',
    'Direct': '⚡',
    'Email': '📧',
    'Autre': '🌐'
  };

  const total = data.reduce((sum, item) => sum + item.count, 0) || 1;

  return (
    <Card glass className="h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          Sites référents
        </h3>
        <span className="text-sm text-[var(--color-text-muted)]">
          {data.length} source{data.length > 1 ? 's' : ''}
        </span>
      </div>
      
      {data.length === 0 ? (
        <div className="text-center py-8 text-[var(--color-text-muted)]">
          <p className="text-3xl mb-2">🔗</p>
          <p className="text-sm">Aucune donnée de référence</p>
        </div>
      ) : (
        <>
          {/* Vue par catégorie */}
          <div className="space-y-4 mb-4">
            {Object.entries(groupedByCategory).map(([category, items], catIndex) => {
              const categoryTotal = items.reduce((sum, item) => sum + item.count, 0);
              const percentage = ((categoryTotal / total) * 100).toFixed(1);
              
              return (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: catIndex * 0.05 }}
                  className="p-3 bg-white/5 rounded-xl"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{categoryIcons[category]}</span>
                      <span className="font-medium">{category}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold">{categoryTotal}</span>
                      <span className="text-xs text-[var(--color-text-muted)] ml-1">({percentage}%)</span>
                    </div>
                  </div>
                  
                  {/* Barre de progression */}
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden mb-2">
                    <motion.div
                      className="h-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.5, delay: catIndex * 0.1 }}
                    />
                  </div>
                  
                  {/* Liste des sources dans cette catégorie */}
                  <div className="space-y-1 mt-2">
                    {items.slice(0, 3).map((item, index) => (
                      <div key={item.name} className="flex items-center justify-between text-sm">
                        <span className="text-[var(--color-text-muted)]">{item.name}</span>
                        <span>{item.count}</span>
                      </div>
                    ))}
                    {items.length > 3 && (
                      <p className="text-xs text-[var(--color-text-muted)]">
                        +{items.length - 3} autre{items.length - 3 > 1 ? 's' : ''}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
          
          {/* Top référents individuels */}
          <div className="border-t border-white/10 pt-4">
            <h4 className="text-sm font-medium text-[var(--color-text-muted)] mb-3">Top référents</h4>
            <div className="space-y-2">
              {displayData.map((item, index) => (
                <motion.div
                  key={item.name}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <span className="w-6 h-6 flex items-center justify-center text-xs font-bold 
                                 bg-white/10 rounded-full text-[var(--color-text-muted)]">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{item.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{item.count}</span>
                    <span className="text-xs text-[var(--color-text-muted)] w-10 text-right">
                      {item.percentage}%
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
            
            {hasMore && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="w-full mt-3 py-2 text-sm text-[var(--color-primary)] hover:underline"
              >
                {expanded ? 'Voir moins' : `Voir les ${data.length - 5} autres`}
              </button>
            )}
          </div>
        </>
      )}
    </Card>
  );
};

/**
 * Heatmap horaire - Quand les visiteurs arrivent
 */
export const HourlyHeatmap = ({ data = [] }) => {
  // Organiser les données par plage horaire
  const timeRanges = [
    { label: 'Nuit', hours: [0, 1, 2, 3, 4, 5], icon: '🌙', color: 'from-indigo-900 to-indigo-800' },
    { label: 'Matin', hours: [6, 7, 8, 9, 10, 11], icon: '🌅', color: 'from-orange-500 to-yellow-500' },
    { label: 'Après-midi', hours: [12, 13, 14, 15, 16, 17], icon: '☀️', color: 'from-blue-500 to-cyan-500' },
    { label: 'Soir', hours: [18, 19, 20, 21, 22, 23], icon: '🌆', color: 'from-purple-500 to-pink-500' }
  ];
  
  const maxValue = Math.max(...data.map(d => d.count), 1);

  return (
    <Card glass className="h-full">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <circle cx="12" cy="12" r="10" strokeWidth={2} />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2" />
        </svg>
        Distribution horaire
      </h3>
      
      {data.length === 0 ? (
        <div className="text-center py-8 text-[var(--color-text-muted)]">
          <p className="text-3xl mb-2">🕐</p>
          <p className="text-sm">Aucune donnée disponible</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Vue par période */}
          <div className="grid grid-cols-2 gap-3">
            {timeRanges.map((range, index) => {
              const rangeData = data.filter(d => range.hours.includes(d.hourNum));
              const rangeTotal = rangeData.reduce((sum, d) => sum + d.count, 0);
              const rangeMax = Math.max(...rangeData.map(d => d.count), 1);
              const peakHour = rangeData.reduce((max, d) => d.count > max.count ? d : max, rangeData[0]);
              
              return (
                <motion.div
                  key={range.label}
                  className="p-3 bg-white/5 rounded-xl"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{range.icon}</span>
                    <span className="text-sm font-bold">{rangeTotal}</span>
                  </div>
                  <p className="font-medium text-sm">{range.label}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Pic à {peakHour?.hour}
                  </p>
                </motion.div>
              );
            })}
          </div>
          
          {/* Heatmap détaillée */}
          <div className="pt-4 border-t border-white/10">
            <div className="grid grid-cols-12 gap-1">
              {data.map((hour, index) => {
                const intensity = hour.count / maxValue;
                const opacity = Math.max(0.1, intensity);
                
                return (
                  <motion.div
                    key={hour.hour}
                    className="aspect-square rounded flex items-center justify-center text-xs font-medium
                             bg-[var(--color-primary)] cursor-pointer relative group"
                    style={{ opacity }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.01 }}
                    title={`${hour.hour}: ${hour.count} visite${hour.count > 1 ? 's' : ''}`}
                  >
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 
                                  bg-black/80 text-white text-xs rounded opacity-0 group-hover:opacity-100 
                                  transition-opacity whitespace-nowrap z-10 pointer-events-none">
                      {hour.hour}: {hour.count}
                    </div>
                    
                    {/* Afficher l'heure tous les 3 items */}
                    {index % 3 === 0 && (
                      <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] text-[var(--color-text-muted)]">
                        {hour.hour}
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>
            <div className="mt-6 flex items-center justify-between text-xs text-[var(--color-text-muted)]">
              <span>00h</span>
              <span>12h</span>
              <span>23h</span>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};
