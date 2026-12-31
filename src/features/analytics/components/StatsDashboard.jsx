import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../shared/ui/Card/Card';
import { Button } from '../../../shared/ui/Button/Button';
import { useAnalytics } from '../../../core/hooks/useAnalytics';
import { useLinks } from '../../../core/hooks/useLinks';
import { useProfile } from '../../../core/hooks/useProfile';
import { ClicksChart } from './ClicksChart';
import { ViewsChart } from './ViewsChart';
import { TopLinksTable } from './TopLinksTable';
import { DeviceStats } from './DeviceStats';
import { QRCodeModal } from './QRCodeModal';

/**
 * Tableau de bord des statistiques
 */
export const StatsDashboard = () => {
  const { stats, linkStats } = useAnalytics();
  const { stats: linkStatsData } = useLinks();
  const { profile } = useProfile();
  const [showQRCode, setShowQRCode] = useState(false);
  const [timeRange, setTimeRange] = useState('7d');

  const ranges = [
    { value: '7d', label: '7 jours' },
    { value: '30d', label: '30 jours' },
    { value: '90d', label: '3 mois' }
  ];

  const StatCard = ({ title, value, subtitle, icon, color }) => (
    <Card glass className="relative overflow-hidden">
      <div 
        className="absolute top-0 right-0 w-24 h-24 opacity-10 rounded-full -translate-y-1/2 translate-x-1/2"
        style={{ backgroundColor: color }}
      />
      <div className="relative">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-2xl">{icon}</span>
          <span className="text-sm text-[var(--color-text-muted)]">{title}</span>
        </div>
        <div className="text-3xl font-bold" style={{ color }}>
          {value}
        </div>
        {subtitle && (
          <p className="text-sm text-[var(--color-text-muted)] mt-1">{subtitle}</p>
        )}
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header avec sélecteur de période */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">📊 Statistiques</h2>
        
        <div className="flex items-center gap-3">
          <div className="flex bg-white/5 rounded-lg p-1">
            {ranges.map((range) => (
              <button
                key={range.value}
                onClick={() => setTimeRange(range.value)}
                className={`
                  px-4 py-2 rounded-md text-sm transition-all
                  ${timeRange === range.value 
                    ? 'bg-[var(--color-primary)] text-white' 
                    : 'text-[var(--color-text-muted)] hover:text-white'
                  }
                `}
              >
                {range.label}
              </button>
            ))}
          </div>
          
          <Button variant="ghost" size="sm" onClick={() => setShowQRCode(true)}>
            📱 QR Code
          </Button>
        </div>
      </div>

      {/* Stats globales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Vues totales"
          value={stats.totalViews.toLocaleString()}
          subtitle={`+${stats.viewsByDay?.reduce((a, b) => a + b.views, 0) || 0} cette période`}
          icon="👁️"
          color="var(--color-primary)"
        />
        <StatCard
          title="Clicks"
          value={linkStatsData.totalClicks.toLocaleString()}
          subtitle={`${stats.totalClicks || 0} uniques`}
          icon="👆"
          color="var(--color-secondary)"
        />
        <StatCard
          title="Taux de conversion"
          value={`${stats.ctr}%`}
          subtitle="Clicks / Vues"
          icon="📈"
          color="var(--color-accent)"
        />
        <StatCard
          title="Liens actifs"
          value={linkStatsData.active}
          subtitle={`sur ${linkStatsData.total} total`}
          icon="🔗"
          color="#8B5CF6"
        />
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card glass>
          <h3 className="text-lg font-semibold mb-4">👁️ Vues par jour</h3>
          <ViewsChart data={stats.viewsByDay || []} />
        </Card>

        <Card glass>
          <h3 className="text-lg font-semibold mb-4">👆 Clicks par jour</h3>
          <ClicksChart data={stats.viewsByDay || []} />
        </Card>
      </div>

      {/* Top liens et devices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card glass>
          <h3 className="text-lg font-semibold mb-4">🏆 Liens les plus cliqués</h3>
          <TopLinksTable links={linkStats.slice(0, 5)} />
        </Card>

        <Card glass>
          <h3 className="text-lg font-semibold mb-4">📱 Appareils</h3>
          <DeviceStats />
        </Card>
      </div>

      {/* QR Code Modal */}
      <QRCodeModal 
        isOpen={showQRCode} 
        onClose={() => setShowQRCode(false)}
        url={window.location.origin}
      />
    </div>
  );
};
