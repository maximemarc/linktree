import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Button } from '../../../shared/ui/Button/Button';

/**
 * Composant de graphique temporel avec animation
 */
export const TimeSeriesChart = ({ 
  data = [], 
  title = 'Évolution',
  showLegend = true,
  height = 250 
}) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [selectedMetric, setSelectedMetric] = useState('all'); // 'all', 'sessions', 'views', 'clicks'
  
  // Calculer les valeurs max pour le scaling
  const maxValue = useMemo(() => {
    if (data.length === 0) return 1;
    const values = data.flatMap(d => [
      d.sessions || 0, 
      d.pageViews || 0, 
      d.clicks || 0
    ]);
    return Math.max(...values, 1);
  }, [data]);
  
  // Largeur des barres/courbes
  const chartWidth = data.length > 0 ? 100 / data.length : 100;
  
  // Formater l'affichage de la date
  const formatDate = (dateStr, index, total) => {
    const date = new Date(dateStr);
    // Si beaucoup de données, n'afficher que certaines dates
    if (total > 14 && index % Math.ceil(total / 7) !== 0) {
      return '';
    }
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };
  
  // Générer les points pour la ligne
  const generateLinePoints = (metric) => {
    if (data.length === 0) return '';
    
    return data.map((item, index) => {
      const x = (index / (data.length - 1 || 1)) * 100;
      const y = 100 - ((item[metric] || 0) / maxValue) * 100;
      return `${x},${y}`;
    }).join(' ');
  };
  
  // Couleurs des métriques
  const metrics = {
    sessions: { color: '#8A70FF', label: 'Sessions', gradient: 'from-[#8A70FF] to-[#A78BFF]' },
    pageViews: { color: '#10B981', label: 'Vues', gradient: 'from-[#10B981] to-[#34D399]' },
    clicks: { color: '#F59E0B', label: 'Clics', gradient: 'from-[#F59E0B] to-[#FBBF24]' }
  };

  if (data.length === 0) {
    return (
      <Card glass className="h-full">
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        <div className="text-center py-12 text-[var(--color-text-muted)]">
          <p className="text-3xl mb-2">📈</p>
          <p className="text-sm">Aucune donnée disponible</p>
        </div>
      </Card>
    );
  }

  return (
    <Card glass className="h-full">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
          </svg>
          {title}
        </h3>
        
        {/* Filtres */}
        <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
          <button
            onClick={() => setSelectedMetric('all')}
            className={`
              px-3 py-1.5 rounded-md text-xs font-medium transition-all
              ${selectedMetric === 'all' 
                ? 'bg-[var(--color-primary)] text-white' 
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              }
            `}
          >
            Tout
          </button>
          {Object.entries(metrics).map(([key, config]) => (
            <button
              key={key}
              onClick={() => setSelectedMetric(key)}
              className={`
                px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5
                ${selectedMetric === key 
                  ? 'bg-white/10 text-white' 
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                }
              `}
            >
              <span 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: config.color }}
              />
              {config.label}
            </button>
          ))}
        </div>
      </div>
      
      {/* Graphique */}
      <div className="relative" style={{ height }}>
        {/* Grille Y */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
          {[0, 25, 50, 75, 100].map((percent) => (
            <div key={percent} className="flex items-center gap-2">
              <span className="text-xs text-[var(--color-text-muted)] w-8 text-right">
                {Math.round((maxValue * (100 - percent)) / 100)}
              </span>
              <div className="flex-1 h-px bg-white/5" />
            </div>
          ))}
        </div>
        
        {/* Zone du graphique */}
        <div className="absolute inset-0 ml-10">
          {/* Lignes de données */}
          <svg 
            className="absolute inset-0 w-full h-full overflow-visible"
            preserveAspectRatio="none"
            viewBox="0 0 100 100"
          >
            {/* Définitions des gradients */}
            <defs>
              {Object.entries(metrics).map(([key, config]) => (
                <linearGradient key={key} id={`gradient-${key}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={config.color} stopOpacity="0.3" />
                  <stop offset="100%" stopColor={config.color} stopOpacity="0" />
                </linearGradient>
              ))}
            </defs>
            
            {/* Aires sous les courbes */}
            {(selectedMetric === 'all' || selectedMetric === 'sessions') && (
              <motion.polygon
                fill={`url(#gradient-sessions)`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                points={`0,100 ${generateLinePoints('sessions')} 100,100`}
              />
            )}
            
            {/* Lignes */}
            {(selectedMetric === 'all' || selectedMetric === 'sessions') && (
              <motion.polyline
                fill="none"
                stroke={metrics.sessions.color}
                strokeWidth="0.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1 }}
                points={generateLinePoints('sessions')}
              />
            )}
            {(selectedMetric === 'all' || selectedMetric === 'pageViews') && (
              <motion.polyline
                fill="none"
                stroke={metrics.pageViews.color}
                strokeWidth="0.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, delay: 0.1 }}
                points={generateLinePoints('pageViews')}
              />
            )}
            {(selectedMetric === 'all' || selectedMetric === 'clicks') && (
              <motion.polyline
                fill="none"
                stroke={metrics.clicks.color}
                strokeWidth="0.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, delay: 0.2 }}
                points={generateLinePoints('clicks')}
              />
            )}
            
            {/* Points interactifs */}
            {data.map((item, index) => {
              const x = (index / (data.length - 1 || 1)) * 100;
              const isHovered = hoveredIndex === index;
              
              return (
                <g key={index}>
                  {(selectedMetric === 'all' || selectedMetric === 'sessions') && (
                    <circle
                      cx={x}
                      cy={100 - ((item.sessions || 0) / maxValue) * 100}
                      r={isHovered ? 1.5 : 0.8}
                      fill={metrics.sessions.color}
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setHoveredIndex(index)}
                    />
                  )}
                </g>
              );
            })}
          </svg>
          
          {/* Barres de fond interactives */}
          <div className="absolute inset-0 flex">
            {data.map((item, index) => (
              <div
                key={index}
                className="flex-1 relative cursor-crosshair"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {/* Tooltip */}
                {hoveredIndex === index && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-black/90 
                               border border-white/10 rounded-lg shadow-xl z-20 whitespace-nowrap"
                  >
                    <p className="text-xs text-[var(--color-text-muted)] mb-1">
                      {new Date(item.date).toLocaleDateString('fr-FR', { 
                        weekday: 'long', 
                        day: 'numeric', 
                        month: 'long' 
                      })}
                    </p>
                    <div className="space-y-1">
                      <p className="text-sm flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: metrics.sessions.color }} />
                        <span className="text-[var(--color-text-muted)]">Sessions:</span>
                        <span className="font-semibold">{item.sessions || 0}</span>
                      </p>
                      <p className="text-sm flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: metrics.pageViews.color }} />
                        <span className="text-[var(--color-text-muted)]">Vues:</span>
                        <span className="font-semibold">{item.pageViews || 0}</span>
                      </p>
                      <p className="text-sm flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: metrics.clicks.color }} />
                        <span className="text-[var(--color-text-muted)]">Clics:</span>
                        <span className="font-semibold">{item.clicks || 0}</span>
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Axe X */}
      <div className="flex ml-10 mt-2">
        {data.map((item, index) => (
          <div 
            key={index} 
            className="flex-1 text-center"
          >
            <span className="text-xs text-[var(--color-text-muted)]">
              {formatDate(item.date, index, data.length)}
            </span>
          </div>
        ))}
      </div>
      
      {/* Légende */}
      {showLegend && selectedMetric === 'all' && (
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 pt-4 border-t border-white/10">
          {Object.entries(metrics).map(([key, config]) => (
            <div key={key} className="flex items-center gap-2">
              <span 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: config.color }}
              />
              <span className="text-sm text-[var(--color-text-muted)]">{config.label}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

/**
 * Sélecteur de période
 */
export const TimeRangeSelector = ({ value, onChange }) => {
  const ranges = [
    { value: 7, label: '7 jours' },
    { value: 14, label: '14 jours' },
    { value: 30, label: '30 jours' },
    { value: 90, label: '3 mois' }
  ];
  
  return (
    <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
      {ranges.map(range => (
        <button
          key={range.value}
          onClick={() => onChange(range.value)}
          className={`
            px-3 py-1.5 rounded-md text-sm font-medium transition-all
            ${value === range.value 
              ? 'bg-[var(--color-primary)] text-white' 
              : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-white/5'
            }
          `}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
};

/**
 * Métriques clés (KPIs)
 */
export const KeyMetrics = ({ data = [] }) => {
  const totals = useMemo(() => {
    return data.reduce((acc, day) => ({
      sessions: acc.sessions + (day.sessions || 0),
      pageViews: acc.pageViews + (day.pageViews || 0),
      clicks: acc.clicks + (day.clicks || 0)
    }), { sessions: 0, pageViews: 0, clicks: 0 });
  }, [data]);
  
  const ctr = totals.pageViews > 0 
    ? ((totals.clicks / totals.pageViews) * 100).toFixed(1)
    : 0;

  const metrics = [
    { 
      label: 'Sessions', 
      value: totals.sessions, 
      icon: '👥',
      color: 'from-blue-500 to-blue-600',
      description: 'Visites uniques'
    },
    { 
      label: 'Vues', 
      value: totals.pageViews, 
      icon: '👁️',
      color: 'from-green-500 to-green-600',
      description: 'Pages vues'
    },
    { 
      label: 'Clics', 
      value: totals.clicks, 
      icon: '🖱️',
      color: 'from-yellow-500 to-yellow-600',
      description: 'Sur les liens'
    },
    { 
      label: 'CTR', 
      value: `${ctr}%`, 
      icon: '📊',
      color: 'from-purple-500 to-purple-600',
      description: 'Taux de conversion'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((metric, index) => (
        <motion.div
          key={metric.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card glass className="p-4 hover:bg-white/5 transition-colors cursor-pointer group">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-[var(--color-text-muted)]">{metric.label}</p>
                <p className="text-2xl font-bold mt-1 group-hover:scale-110 transition-transform origin-left">
                  {metric.value}
                </p>
                <p className="text-xs text-[var(--color-text-muted)] mt-1">{metric.description}</p>
              </div>
              <div className={`
                w-10 h-10 rounded-xl bg-gradient-to-br ${metric.color}
                flex items-center justify-center text-lg shadow-lg
              `}>
                {metric.icon}
              </div>
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};
