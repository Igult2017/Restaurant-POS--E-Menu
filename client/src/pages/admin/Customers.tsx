import { useState, useEffect } from 'react';
import { api } from '@/services/api';

interface Customer {
  id: string;
  name?: string | null;
  phone_e164?: string | null;
  orders_count?: number;
  total_spend?: number;
  marketing_opt_in?: boolean;
}

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const data = await api.getReservations();
      const reservations = data.reservations || [];
      const uniqueCustomers = [...new Map(reservations.map((r: any) => r.customer?.id).filter(Boolean))].map(
        (id) => reservations.find((r: any) => r.customer?.id === id)?.customer
      ).filter(Boolean) as Customer[];
      setCustomers(uniqueCustomers);
    } catch (err) {
      console.error('Failed to load customers:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Customers</h1>
        <div className="animate-pulse flex items-center gap-4 text-stone-400">
          <div className="h-8 w-32 rounded bg-stone-200" />
          <div className="h-8 w-24 rounded bg-stone-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Customers</h1>
      <div className="bg-white border border-stone-200 rounded-xl p-6">
        <h2 className="text-lg font-bold text-stone-900 mb-4">Customer Directory</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200">
                <th className="pb-3 text-sm font-medium text-stone-500">Name</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Phone</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Orders</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Total Spend</th>
                <th className="pb-3 text-sm font-medium text-stone-500">WhatsApp Opt-in</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c: Customer) => (
                <tr key={c.id} className="border-b border-stone-100">
                  <td className="py-3 text-stone-900 font-medium">{c.name}</td>
                  <td className="py-3 text-stone-600">{c.phone_e164}</td>
                  <td className="py-3 text-stone-600">{c.orders_count || 0}</td>
                  <td className="py-3 text-stone-600">KES {Number(c.total_spend || 0).toLocaleString()}</td>
                  <td className="py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${c.marketing_opt_in ? 'bg-green-100 text-green-700' : 'bg-stone-100 text-stone-700'}`}>
                      {c.marketing_opt_in ? 'Yes' : 'No'}
                    </span>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-stone-500">No customers found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
