import { useState, useEffect } from 'react';
import { api } from '@/services/api';

interface Order {
  id: string;
  order_number: string;
  channel: string;
  net_kes: number | string;
  status: string;
  created_at: string;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const data = await api.getOrders();
      setOrders(data.orders || []);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Orders</h1>
        <div className="animate-pulse flex items-center gap-4 text-stone-400">
          <div className="h-8 w-32 rounded bg-stone-200" />
          <div className="h-8 w-24 rounded bg-stone-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Orders</h1>
      <div className="bg-white border border-stone-200 rounded-xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-stone-900">Order Feed</h2>
          <div className="flex gap-2">
            <select className="px-3 py-2 rounded-lg border border-stone-300 bg-stone-50 text-sm">
              <option>All Statuses</option>
              <option>Pending Payment</option>
              <option>Paid</option>
              <option>Preparing</option>
              <option>Ready</option>
              <option>Completed</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200">
                <th className="pb-3 text-sm font-medium text-stone-500">Order #</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Channel</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Amount</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Status</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Time</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order: Order) => (
                <tr key={order.id} className="border-b border-stone-100">
                  <td className="py-3 text-stone-900 font-medium">{order.order_number}</td>
                  <td className="py-3 text-stone-600">{order.channel}</td>
                  <td className="py-3 text-stone-600">KES {Number(order.net_kes).toLocaleString()}</td>
                  <td className="py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      order.status === 'PAID' ? 'bg-green-100 text-green-700' :
                      order.status === 'PREPARING' ? 'bg-blue-100 text-blue-700' :
                      order.status === 'READY' ? 'bg-amber-100 text-amber-700' :
                      order.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                      'bg-stone-100 text-stone-700'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 text-stone-600">{new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-stone-500">No orders found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
