import { useState, useEffect } from 'react';
import { api } from '@/services/api';

interface Reservation {
  id: string;
  customer?: { name?: string | null; phone_e164?: string | null };
  table_id?: string | null;
  party_size: number;
  reserved_for: string;
  status: string;
}

export default function AdminReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReservations();
  }, []);

  const loadReservations = async () => {
    try {
      const resData = await api.getReservations();
      setReservations(resData.reservations || []);
    } catch (err) {
      console.error('Failed to load reservations:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Reservations</h1>
        <div className="animate-pulse flex items-center gap-4 text-stone-400">
          <div className="h-8 w-32 rounded bg-stone-200" />
          <div className="h-8 w-24 rounded bg-stone-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Reservations</h1>
      <div className="bg-white border border-stone-200 rounded-xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-stone-900">Reservations Board</h2>
          <button className="px-4 py-2 rounded-lg bg-stone-900 text-white text-sm font-medium hover:bg-dala-600">
            + New Reservation
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200">
                <th className="pb-3 text-sm font-medium text-stone-500">Guest</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Date & Time</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Party</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Table</th>
                <th className="pb-3 text-sm font-medium text-stone-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r: Reservation) => (
                <tr key={r.id} className="border-b border-stone-100">
                  <td className="py-3 text-stone-900 font-medium">{r.customer?.name || 'Guest'}</td>
                  <td className="py-3 text-stone-600">{new Date(r.reserved_for).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                  <td className="py-3 text-stone-600">{r.party_size} guests</td>
                  <td className="py-3 text-stone-600">Table {r.table_id?.slice(-4) || '—'}</td>
                  <td className="py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      r.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                      r.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                      r.status === 'SEATED' ? 'bg-blue-100 text-blue-700' :
                      r.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                      'bg-stone-100 text-stone-700'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
              {reservations.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-stone-500">No reservations found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
