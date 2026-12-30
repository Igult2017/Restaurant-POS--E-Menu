import { useState, useEffect } from 'react';
import { api } from '@/services/api';

const StatCard = ({ title, value, change, trend }: { title: string; value: string; change: string; trend: 'up' | 'down' }) => (
  <div className="bg-white border border-stone-200 rounded-xl p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-stone-500">{title}</p>
        <h3 className="text-2xl font-bold text-stone-900">{value}</h3>
      </div>
      <div className={`text-sm font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
        {change}
      </div>
    </div>
  </div>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.getAnalyticsOverview().then((data) => setStats(data));
  }, []);

  if (!stats) {
    return (
      <div className="p-8">
        <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Dashboard</h1>
        <div className="animate-pulse flex items-center gap-4 text-stone-400">
          <div className="h-8 w-32 rounded bg-stone-200" />
          <div className="h-8 w-24 rounded bg-stone-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-stone-900 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Gross Sales" value={`KES ${stats.gross_sales?.toLocaleString() || '0'}`} change="+12%" trend="up" />
        <StatCard title="Net Sales" value={`KES ${stats.net_sales?.toLocaleString() || '0'}`} change="+8%" trend="up" />
        <StatCard title="Orders" value={stats.order_count?.toString() || '0'} change="+5%" trend="up" />
        <StatCard title="Avg Order Value" value={`KES ${Math.round(stats.average_order_value || 0).toLocaleString()}`} change="+3%" trend="up" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <h3 className="text-sm font-bold text-stone-900 mb-4">Channel Mix</h3>
          <div className="space-y-3">
            {Object.entries(stats.channel_mix || {}).map(([channel, value]) => (
              <div key={channel} className="flex justify-between text-sm">
                <span className="text-stone-600">{channel}</span>
                <span className="font-medium">KES {Number(value).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
