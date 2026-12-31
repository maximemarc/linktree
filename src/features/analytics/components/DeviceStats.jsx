import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';

/**
 * Icônes des appareils
 */
const DeviceIcons = {
  desktop: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <rect x="2" y="3" width="20" height="14" rx="2" strokeWidth={2} />
      <line x1="8" y1="21" x2="16" y2="21" strokeWidth={2} />
      <line x1="12" y1="17" x2="12" y2="21" strokeWidth={2} />
    </svg>
  ),
  mobile: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <rect x="5" y="2" width="14" height="20" rx="2" strokeWidth={2} />
      <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth={2} />
    </svg>
  ),
  tablet: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <rect x="4" y="2" width="16" height="20" rx="2" strokeWidth={2} />
      <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth={2} />
    </svg>
  )
};

/**
 * Labels des appareils
 */
const DeviceLabels = {
  desktop: 'Ordinateur',
  mobile: 'Mobile',
  tablet: 'Tablette'
};

/**
 * Couleurs des appareils
 */
const DeviceColors = {
  desktop: { bg: 'bg-blue-500', text: 'text-blue-400', gradient: 'from-blue-500 to-blue-600' },
  mobile: { bg: 'bg-green-500', text: 'text-green-400', gradient: 'from-green-500 to-green-600' },
  tablet: { bg: 'bg-purple-500', text: 'text-purple-400', gradient: 'from-purple-500 to-purple-600' }
};

/**
 * Composant donut chart pour la répartition
 */
const DonutChart = ({ data }) => {
  const total = data.reduce((sum, item) => sum + item.count, 0) || 1;
  const radius = 60;
  const strokeWidth = 15;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  
  let cumulativePercent = 0;
  
  return (
    <div className="relative w-40 h-40 mx-auto">
      <svg width="160" height="160" viewBox="0 0 160 160" className="transform -rotate-90">
        {/* Cercle de fond */}
        <circle
          cx="80"
          cy="80"
          r={normalizedRadius}
          fill="transparent"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={strokeWidth}
        />
        
        {/* Segments */}
        {data.map((item, index) => {
          const percent = item.count / total;
          const strokeDasharray = `${circumference * percent} ${circumference}`;
          const strokeDashoffset = -cumulativePercent * circumference;
          cumulativePercent += percent;
          
          return (
            <motion.circle
              key={item.type}
              cx="80"
              cy="80"
              r={normalizedRadius}
              fill="transparent"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              className={DeviceColors[item.type]?.bg || 'bg-gray-500'}
              style={{
                stroke: `url(#gradient-${item.type})`
              }}
              strokeDasharray={strokeDasharray}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
            />
          );
        })}
        
        {/* Gradients */}
        <defs>
          {data.map(item => (
            <linearGradient key={item.type} id={`gradient-${item.type}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={item.type === 'desktop' ? '#3B82F6' : item.type === 'mobile' ? '#10B981' : '#8B5CF6'} />
              <stop offset="100%" stopColor={item.type === 'desktop' ? '#2563EB' : item.type === 'mobile' ? '#059669' : '#7C3AED'} />
            </linearGradient>
          ))}
        </defs>
      </svg>
      
      {/* Texte au centre */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <span className="text-2xl font-bold">{total}</span>
          <span className="block text-xs text-[var(--color-text-muted)]">sessions</span>
        </div>
      </div>
    </div>
  );
};

/**
 * Composant principal des statistiques d'appareils
 */
export const DeviceStats = ({ data = [] }) => {
  const [selectedType, setSelectedType] = useState(null);
  
  // Trier par count décroissant
  const sortedData = [...data].sort((a, b) => b.count - a.count);
  const total = sortedData.reduce((sum, item) => sum + item.count, 0) || 1;

  return (
    <Card glass className="h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <rect x="4" y="4" width="16" height="16" rx="2" strokeWidth={2} />
            <rect x="9" y="9" width="6" height="6" strokeWidth={2} />
            <line x1="9" y1="1" x2="9" y2="4" strokeWidth={2} />
            <line x1="15" y1="1" x2="15" y2="4" strokeWidth={2} />
            <line x1="9" y1="20" x2="9" y2="23" strokeWidth={2} />
            <line x1="15" y1="20" x2="15" y2="23" strokeWidth={2} />
            <line x1="20" y1="9" x2="23" y2="9" strokeWidth={2} />
            <line x1="20" y1="14" x2="23" y2="14" strokeWidth={2} />
            <line x1="1" y1="9" x2="4" y2="9" strokeWidth={2} />
            <line x1="1" y1="14" x2="4" y2="14" strokeWidth={2} />
          </svg>
          Appareils
        </h3>
      </div>
      
      {sortedData.length === 0 ? (
        <div className="text-center py-8 text-[var(--color-text-muted)]">
          <p className="text-3xl mb-2">📱</p>
          <p className="text-sm">Aucune donnée disponible</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Donut Chart */}
          <DonutChart data={sortedData} />
          
          {/* Liste détaillée */}
          <div className="space-y-2">
            {sortedData.map((item, index) => {
              const isSelected = selectedType === item.type;
              const colors = DeviceColors[item.type];
              
              return (
                <motion.button
                  key={item.type}
                  onClick={() => setSelectedType(isSelected ? null : item.type)}
                  className={`
                    w-full flex items-center gap-3 p-3 rounded-xl transition-all
                    ${isSelected ? 'bg-white/10' : 'hover:bg-white/5'}
                  `}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  {/* Icône */}
                  <div className={`p-2 rounded-lg ${colors.bg} bg-opacity-20 ${colors.text}`}>
                    {DeviceIcons[item.type]}
                  </div>
                  
                  {/* Info */}
                  <div className="flex-1 text-left">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{DeviceLabels[item.type]}</span>
                      <span className="font-semibold">{item.count}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full bg-gradient-to-r ${colors.gradient} rounded-full`}
                          initial={{ width: 0 }}
                          animate={{ width: `${item.percentage}%` }}
                          transition={{ duration: 0.5, delay: index * 0.1 }}
                        />
                      </div>
                      <span className="text-xs text-[var(--color-text-muted)] w-10 text-right">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
};

/**
 * Composant pour les navigateurs
 */
export const BrowserStats = ({ data = [] }) => {
  const browsers = ['Chrome', 'Safari', 'Firefox', 'Edge', 'Opera'];
  const browserColors = {
    Chrome: 'from-green-500 to-green-600',
    Safari: 'from-blue-500 to-blue-600',
    Firefox: 'from-orange-500 to-orange-600',
    Edge: 'from-cyan-500 to-cyan-600',
    Opera: 'from-red-500 to-red-600'
  };
  
  // Trier et filtrer
  const sortedData = [...data]
    .filter(b => browsers.includes(b.name) || b.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  
  if (sortedData.length === 0) {
    return (
      <Card glass className="p-4">
        <p className="text-sm text-[var(--color-text-muted)]">Aucune donnée</p>
      </Card>
    );
  }
  
  return (
    <Card glass className="h-full">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <circle cx="12" cy="12" r="10" strokeWidth={2} />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2 12h20" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
        </svg>
        Navigateurs
      </h3>
      
      <div className="space-y-3">
        {sortedData.map((browser, index) => (
          <motion.div
            key={browser.name}
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <div className="w-24 font-medium text-sm">{browser.name}</div>
            <div className="flex-1 h-6 bg-white/5 rounded-full overflow-hidden relative">
              <motion.div
                className={`absolute inset-y-0 left-0 bg-gradient-to-r ${browserColors[browser.name] || 'from-gray-500 to-gray-600'} rounded-full`}
                initial={{ width: 0 }}
                animate={{ width: `${browser.percentage}%` }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              />
              <span className="absolute inset-0 flex items-center justify-end px-2 text-xs font-medium">
                {browser.count}
              </span>
            </div>
            <div className="w-12 text-right text-xs text-[var(--color-text-muted)]">
              {browser.percentage}%
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
};

/**
 * Vue compacte pour dashboard
 */
export const DeviceStatsMini = ({ data = [] }) => {
  const topDevice = data[0];
  
  if (!topDevice) {
    return (
      <Card glass className="p-4">
        <p className="text-sm text-[var(--color-text-muted)]">Aucune donnée</p>
      </Card>
    );
  }
  
  const colors = DeviceColors[topDevice.type];
  
  return (
    <Card glass className="p-4 cursor-pointer hover:bg-white/5 transition-colors">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${colors.bg} bg-opacity-20 ${colors.text}`}>
          {DeviceIcons[topDevice.type]}
        </div>
        <div>
          <p className="text-sm text-[var(--color-text-muted)]">Appareil principal</p>
          <p className="font-semibold">{DeviceLabels[topDevice.type]}</p>
          <p className="text-xs text-[var(--color-text-muted)]">{topDevice.percentage}% des visites</p>
        </div>
      </div>
    </Card>
  );
};
