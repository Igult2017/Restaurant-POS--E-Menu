import { useState, useEffect } from 'react';
import { api } from '@/services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#d97706', '#b45309', '#92400e', '#78350f', '#451a03'];

interface AnalyticsOverview {
  gross_sales?: number;
  net_sales?: number;
  discounts?: number;
  taxes?: number;
  order_count?: number;
  average_order_value?: number;
  channel_mix?: Record<string, number>;
}

export default function AdminAnalytics() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const data = await api.getAnalyticsOverview();
      setOverview(data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Sales Analytics</h1>
        <div className="animate-pulse flex items-center gap-4 text-stone-400">
          <div className="h-8 w-32 rounded bg-stone-200" />
          <div className="h-8 w-24 rounded bg-stone-200" />
        </div>
      </div>
    );
  }

  const channelData = Object.entries(overview?.channel_mix || {}).map(([name, value]) => ({
    name,
    value: Number(value),
  }));

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Sales Analytics</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <p className="text-sm text-stone-500">Gross Sales Today</p>
          <p className="text-2xl font-bold text-stone-900">KES {overview?.gross_sales?.toLocaleString() || '0'}</p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <p className="text-sm text-stone-500">Orders Today</p>
          <p className="text-2xl font-bold text-stone-900">{overview?.order_count || 0}</p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <p className="text-sm text-stone-500">Avg Order Value</p>
          <p className="text-2xl font-bold text-stone-900">KES {Math.round(overview?.average_order_value || 0).toLocaleString()}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-stone-900 mb-4">Channel Mix</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={channelData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {channelData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                  <Tooltip />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-stone-900 mb-4">Sales by Channel</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#d97706" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
