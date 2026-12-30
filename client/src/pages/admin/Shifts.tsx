import { useState, useEffect } from 'react';
import { api } from '@/services/api';
import { toast } from 'react-hot-toast';

export default function AdminShifts() {
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showOpenForm, setShowOpenForm] = useState(false);
  const [formData, setFormData] = useState({
    opening_cash_kes: '',
  });

  useEffect(() => {
    loadShifts();
  }, []);

  const loadShifts = async () => {
    try {
      const data = await api.getReservations();
      setShifts(data || []);
    } catch (err) {
      console.error('Failed to load shifts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenShift = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.openShift(parseFloat(formData.opening_cash_kes));
      setFormData({ opening_cash_kes: '' });
      loadShifts();
      toast.success('Shift opened successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to open shift');
    }
  };

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Shifts & Cash</h1>
      <div className="bg-white border border-stone-200 rounded-xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-stone-900">Cash Drawer</h2>
          <button
            onClick={() => setShowOpenForm(true)}
            className="px-4 py-2 rounded-lg bg-stone-900 text-white text-sm font-medium hover:bg-dala-600"
          >
            Open Shift
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-stone-50 rounded-xl">
            <p className="text-sm text-stone-500">Opening Cash</p>
            <p className="text-xl font-bold text-stone-900">KES 5,000</p>
          </div>
          <div className="p-4 bg-stone-50 rounded-xl">
            <p className="text-sm text-stone-500">Expected</p>
            <p className="text-xl font-bold text-stone-900">KES 12,500</p>
          </div>
          <div className="p-4 bg-stone-50 rounded-xl">
            <p className="text-sm text-stone-500">Variance</p>
            <p className="text-xl font-bold text-stone-900">KES 0</p>
          </div>
        </div>
        <div className="mt-8">
          <h3 className="text-sm font-bold text-stone-900 mb-4">Recent Shifts</h3>
          <div className="bg-stone-50 rounded-lg p-4">
            {shifts.length === 0 ? (
              <p className="text-stone-500 text-sm">No shift data available. Open a shift to begin tracking.</p>
            ) : (
              <div className="space-y-2">
                {shifts.map((s: any) => (
                  <div key={s.id} className="flex items-center justify-between py-2">
                    <span className="text-sm text-stone-600">{s.id}</span>
                    <span className="text-sm font-medium text-stone-900">{s.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}