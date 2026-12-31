import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import {
  HeatmapMini,
  HeatmapVisualizer,
  TrafficSources,
  DeviceStats,
  BrowserStats,
  TimeSeriesChart,
  TimeRangeSelector,
  KeyMetrics,
  ReferrerList,
  HourlyHeatmap
} from '../features/analytics/components';
import { useAdvancedAnalytics } from '../core/hooks/useAdvancedAnalytics';
import { Button } from '../shared/ui/Button/Button';
import { Card } from '../shared/ui/Card/Card';

/**
 * Page d'analytics avancées complète
 * Affiche toutes les statistiques détaillées des visiteurs
 */
export const AnalyticsPage = () => {
  const navigate = useNavigate();
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [timeRange, setTimeRange] = useState(7);
  const [isExporting, setIsExporting] = useState(false);
  
  const {
    trafficSources,
    deviceStats,
    browserStats,
    osStats,
    locationStats,
    languageStats,
    screenStats,
    hourlyDistribution,
    topLinks,
    conversionRate,
    getTimeRangeStats,
    exportToCSV,
    exportAll,
    trackSession,
    resetAll
  } = useAdvancedAnalytics();
  
  // Tracker la visite de cette page
  useEffect(() => {
    trackSession({ page: '/admin/analytics' });
  }, [trackSession]);
  
  // Récupérer les stats pour la période sélectionnée
  const timeRangeStats = getTimeRangeStats(timeRange);
  
  // Calculer les totaux pour les KPIs
  const totals = timeRangeStats.reduce((acc, day) => ({
    sessions: acc.sessions + (day.sessions || 0),
    pageViews: acc.pageViews + (day.pageViews || 0),
    clicks: acc.clicks + (day.clicks || 0)
  }), { sessions: 0, pageViews: 0, clicks: 0 });
  
  // Export CSV
  const handleExportCSV = () => {
    setIsExporting(true);
    const csv = exportToCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `analytics_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setIsExporting(false), 1000);
  };
  
  // Export JSON complet
  const handleExportJSON = () => {
    setIsExporting(true);
    const data = exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `analytics_complete_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setIsExporting(false), 1000);
  };

  return (
    <div className="min-h-screen p-6" style={{ background: 'var(--color-background)' }}>
      <Helmet>
        <title>Statistiques - MediaLink</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text)' }}>
              📈 Analytics Avancées
            </h1>
            <p style={{ color: 'var(--color-text-muted)' }}>
              Analysez en détail les performances de votre page
            </p>
          </div>
          <div className="flex items-center gap-2">
            <TimeRangeSelector value={timeRange} onChange={setTimeRange} />
            <Button variant="ghost" onClick={() => navigate('/admin')}>
              ← Retour
            </Button>
          </div>
        </motion.div>
        
        {/* KPIs principaux */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <KeyMetrics data={timeRangeStats} />
        </motion.div>

        {/* Graphique temporel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-8"
        >
          <TimeSeriesChart 
            data={timeRangeStats} 
            title={`Évolution sur les ${timeRange} derniers jours`}
            height={300}
          />
        </motion.div>

        {/* Grille principale */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Sources de trafic */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <TrafficSources data={trafficSources} />
          </motion.div>
          
          {/* Appareils */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <DeviceStats data={deviceStats} />
          </motion.div>
          
          {/* Navigateurs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <BrowserStats data={browserStats} />
          </motion.div>
          
          {/* Distribution horaire */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <HourlyHeatmap data={hourlyDistribution} />
          </motion.div>
        </div>
        
        {/* Analyse approfondie : OS + Localisation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Systèmes d'exploitation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card glass>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25" />
                </svg>
                Plateformes (OS)
              </h3>
              {osStats.length === 0 ? (
                <p className="text-sm text-[var(--color-text-muted)] text-center py-6">Pas encore de données</p>
              ) : (
                <div className="space-y-3">
                  {osStats.map(({ name, count, percentage }, i) => (
                    <div key={name} className="flex items-center gap-3">
                      <span className="text-sm font-medium w-20 truncate">{name}</span>
                      <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)]"
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 0.5, delay: i * 0.05 }}
                        />
                      </div>
                      <span className="text-xs text-[var(--color-text-muted)] w-16 text-right">{percentage}% ({count})</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </motion.div>

          {/* Localisation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            <Card glass>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                </svg>
                Lieu de connexion
              </h3>
              {locationStats.length === 0 ? (
                <p className="text-sm text-[var(--color-text-muted)] text-center py-6">Pas encore de données</p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {locationStats.map(({ name, count, percentage }, i) => (
                    <motion.div
                      key={name}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                    >
                      <span className="text-sm flex-1 truncate">{name}</span>
                      <span className="text-xs font-semibold bg-[var(--color-primary)]/20 text-[var(--color-primary)] px-2 py-0.5 rounded-full">
                        {percentage}%
                      </span>
                      <span className="text-xs text-[var(--color-text-muted)] w-8 text-right">{count}</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </Card>
          </motion.div>
        </div>

        {/* Langue + Résolution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Langues */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card glass>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 21l5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 01-3.827-5.802" />
                </svg>
                Langues
              </h3>
              {languageStats.length === 0 ? (
                <p className="text-sm text-[var(--color-text-muted)] text-center py-6">Pas encore de données</p>
              ) : (
                <div className="space-y-3">
                  {languageStats.map(({ code, name, count, percentage }, i) => (
                    <div key={code} className="flex items-center gap-3">
                      <span className="text-sm font-medium w-24 truncate">{name}</span>
                      <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 0.5, delay: i * 0.05 }}
                        />
                      </div>
                      <span className="text-xs text-[var(--color-text-muted)] w-16 text-right">{percentage}% ({count})</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </motion.div>

          {/* Résolutions d'écran */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
          >
            <Card glass>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                </svg>
                Résolutions d'écran
              </h3>
              {screenStats.length === 0 ? (
                <p className="text-sm text-[var(--color-text-muted)] text-center py-6">Pas encore de données</p>
              ) : (
                <div className="space-y-2">
                  {screenStats.map(({ resolution, count, percentage }, i) => (
                    <motion.div
                      key={resolution}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                    >
                      <code className="text-xs bg-white/10 px-2 py-0.5 rounded font-mono">{resolution}</code>
                      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-400"
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 0.5, delay: i * 0.05 }}
                        />
                      </div>
                      <span className="text-xs text-[var(--color-text-muted)] w-16 text-right">{percentage}% ({count})</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </Card>
          </motion.div>
        </div>

        {/* Référents + Top liens */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Référents */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="lg:col-span-2"
          >
            <ReferrerList data={trafficSources} />
          </motion.div>

          {/* Top liens */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
          >
            <Card glass className="h-full">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                Top Liens
              </h3>
              {topLinks.length === 0 ? (
                <div className="text-center py-8 text-[var(--color-text-muted)]">
                  <p className="text-sm">Aucun clic enregistré</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {topLinks.slice(0, 5).map((link, index) => (
                    <motion.div
                      key={link.id}
                      className="flex items-center gap-3 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <span className={`
                        w-6 h-6 flex items-center justify-center text-xs font-bold rounded-full
                        ${index < 3 ? 'bg-[var(--color-primary)] text-white' : 'bg-white/10 text-[var(--color-text-muted)]'}
                      `}>
                        {index + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{link.title}</p>
                        <p className="text-xs text-[var(--color-text-muted)] truncate">{link.url}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{link.clicks}</p>
                        <p className="text-xs text-[var(--color-text-muted)]">clics</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Taux de conversion */}
              <div className="mt-4 pt-4 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--color-text-muted)]">Taux de conversion</span>
                  <span className="font-semibold">{conversionRate}%</span>
                </div>
                <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(conversionRate * 5, 100)}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Mini Heatmap Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mb-8"
        >
          <HeatmapMini onClick={() => setShowHeatmap(true)} />
        </motion.div>

        {/* Section Export */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75 }}
          className="mt-8"
        >
          <Card glass className="p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold mb-1">Exporter les données</h3>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Téléchargez vos analytics au format CSV ou JSON
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  onClick={handleExportCSV}
                  isLoading={isExporting}
                >
                  Export CSV
                </Button>
                <Button
                  variant="primary"
                  onClick={handleExportJSON}
                  isLoading={isExporting}
                >
                  Export JSON
                </Button>
              </div>
            </div>
          </Card>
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
