import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

/**
 * Statistiques par appareil (simulées pour l'instant)
 */
export const DeviceStats = () => {
  // En attendant d'avoir de vraies données, on simule
  const data = useMemo(() => [
    { name: 'Mobile', value: 65, color: '#8A70FF' },
    { name: 'Desktop', value: 30, color: '#FF8DC6' },
    { name: 'Tablet', value: 5, color: '#CEFF5D' }
  ], []);

  return (
    <div className="flex flex-col items-center">
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              color: 'var(--color-text)'
            }}
            formatter={(value) => [`${value}%`, 'Pourcentage']}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Légende */}
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-sm text-[var(--color-text)]">
              {item.name} ({item.value}%)
            </span>
          </div>
        ))}
      </div>

      <p className="text-xs text-[var(--color-text-muted)] mt-4 text-center">
        Estimation basée sur les dernières visites
      </p>
    </div>
  );
};
