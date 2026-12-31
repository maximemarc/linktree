import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';

/**
 * Icônes pour les différentes sources
 */
const SourceIcons = {
  'Accès Direct': (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  'Google': (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  ),
  'Facebook': (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  ),
  'Twitter/X': (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  ),
  'Instagram': (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" strokeWidth={2} />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
      <line strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  ),
  'LinkedIn': (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  ),
  'TikTok': (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
    </svg>
  ),
  'YouTube': (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  ),
  'default': (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
    </svg>
  )
};

/**
 * Couleurs pour les différentes sources
 */
const SourceColors = {
  'Accès Direct': 'from-blue-500 to-blue-600',
  'Google': 'from-red-500 to-red-600',
  'Facebook': 'from-blue-600 to-blue-700',
  'Twitter/X': 'from-gray-800 to-black',
  'Instagram': 'from-pink-500 to-purple-600',
  'LinkedIn': 'from-blue-700 to-blue-800',
  'TikTok': 'from-black to-gray-900',
  'YouTube': 'from-red-600 to-red-700'
};

/**
 * Composant d'affichage des sources de trafic
 */
export const TrafficSources = ({ data = [] }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  
  const total = data.reduce((sum, item) => sum + item.count, 0) || 1;
  const maxCount = Math.max(...data.map(d => d.count), 1);
  
  // Regrouper les petites sources dans "Autres"
  const processedData = (() => {
    const significant = data.filter(d => d.count / total >= 0.02); // Plus de 2%
    const others = data.filter(d => d.count / total < 0.02);
    
    if (others.length > 1) {
      const othersCount = others.reduce((sum, d) => sum + d.count, 0);
      return [...significant, { name: 'Autres', count: othersCount, percentage: ((othersCount / total) * 100).toFixed(1) }];
    }
    return data;
  })();

  const getIcon = (name) => SourceIcons[name] || SourceIcons.default;
  const getColor = (name) => SourceColors[name] || 'from-gray-500 to-gray-600';

  return (
    <Card glass className="h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
          Sources de trafic
        </h3>
        <span className="text-sm text-[var(--color-text-muted)]">
          {data.length} source{data.length > 1 ? 's' : ''}
        </span>
      </div>
      
      {data.length === 0 ? (
        <div className="text-center py-8 text-[var(--color-text-muted)]">
          <p className="text-3xl mb-2">📊</p>
          <p className="text-sm">Aucune donnée disponible</p>
        </div>
      ) : (
        <div className="space-y-3">
          {processedData.map((source, index) => {
            const isHovered = hoveredIndex === index;
            const widthPercent = (source.count / maxCount) * 100;
            
            return (
              <motion.div
                key={source.name}
                className="relative"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                {/* Barre de fond */}
                <div className="absolute inset-0 bg-white/5 rounded-lg" />
                
                {/* Barre de progression */}
                <motion.div
                  className={`absolute inset-0 bg-gradient-to-r ${getColor(source.name)} rounded-lg opacity-20`}
                  initial={{ width: 0 }}
                  animate={{ width: `${widthPercent}%` }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                />
                
                {/* Contenu */}
                <div className="relative flex items-center gap-3 p-3">
                  {/* Icône */}
                  <div className={`p-2 rounded-lg bg-gradient-to-br ${getColor(source.name)} text-white`}>
                    {getIcon(source.name)}
                  </div>
                  
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium truncate">{source.name}</span>
                      <span className="text-sm font-semibold">{source.count}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full bg-gradient-to-r ${getColor(source.name)} rounded-full`}
                          initial={{ width: 0 }}
                          animate={{ width: `${source.percentage}%` }}
                          transition={{ duration: 0.5, delay: index * 0.1 }}
                        />
                      </div>
                      <span className="text-xs text-[var(--color-text-muted)] w-12 text-right">
                        {source.percentage}%
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* Tooltip au survol */}
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute -top-8 right-0 px-2 py-1 bg-black/80 text-white text-xs rounded z-10"
                  >
                    {source.count} visite{source.count > 1 ? 's' : ''}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
      
      {/* Légende */}
      {data.length > 0 && (
        <div className="mt-4 pt-4 border-t border-white/10 text-xs text-[var(--color-text-muted)] text-center">
          Total: {total} visite{total > 1 ? 's' : ''}
        </div>
      )}
    </Card>
  );
};

/**
 * Vue compacte pour dashboard
 */
export const TrafficSourcesMini = ({ data = [] }) => {
  const topSource = data[0];
  
  if (!topSource) {
    return (
      <Card glass className="p-4">
        <p className="text-sm text-[var(--color-text-muted)]">Aucune donnée</p>
      </Card>
    );
  }
  
  return (
    <Card glass className="p-4 cursor-pointer hover:bg-white/5 transition-colors">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)]">
          {SourceIcons[topSource.name] || SourceIcons.default}
        </div>
        <div>
          <p className="text-sm text-[var(--color-text-muted)]">Top source</p>
          <p className="font-semibold">{topSource.name}</p>
          <p className="text-xs text-[var(--color-text-muted)]">{topSource.percentage}% du trafic</p>
        </div>
      </div>
    </Card>
  );
};
