import { useState, useEffect } from 'react';
import { api } from '@/services/api';
import { toast } from 'react-hot-toast';

interface Offer {
  id: string;
  code: string;
  title: string;
  discount_type: string;
  value: number | string;
  is_active: boolean;
}

export default function Offers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: '',
    code: '',
    discount_type: 'PERCENT',
    value: '',
    min_order_kes: '',
    starts_at: '',
    ends_at: '',
    usage_limit: '',
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadOffers();
  }, []);

  const loadOffers = async () => {
    try {
      const data = await api.getOffers();
      setOffers(data);
    } catch (err) {
      toast.error('Failed to load offers');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.createOffer({
        title: form.title,
        code: form.code,
        discount_type: form.discount_type,
        value: parseFloat(form.value),
        min_order_kes: form.min_order_kes ? parseFloat(form.min_order_kes) : undefined,
        starts_at: new Date(form.starts_at),
        ends_at: new Date(form.ends_at),
        usage_limit: form.usage_limit ? parseInt(form.usage_limit, 10) : undefined,
      });
      toast.success('Offer created');
      setForm({
        title: '', code: '', discount_type: 'PERCENT', value: '',
        min_order_kes: '', starts_at: '', ends_at: '', usage_limit: '',
      });
      loadOffers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create offer');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return <div className="p-8 flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-dala-600" /></div>;
  }

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-stone-900 mb-8">Special Offers</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-stone-900 mb-6">Create Offer</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Happy Hour 20%"
                className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Code</label>
              <input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="HAPPY20"
                className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none uppercase"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Type</label>
                <select
                  value={form.discount_type}
                  onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                >
                  <option value="PERCENT">Percentage</option>
                  <option value="FIXED">Fixed Amount</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Value</label>
                <input
                  type="number"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  placeholder="20"
                  className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Min Order (KES)</label>
              <input
                type="number"
                value={form.min_order_kes}
                onChange={(e) => setForm({ ...form, min_order_kes: e.target.value })}
                placeholder="1000"
                className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Starts At</label>
                <input
                  type="datetime-local"
                  value={form.starts_at}
                  onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Ends At</label>
                <input
                  type="datetime-local"
                  value={form.ends_at}
                  onChange={(e) => setForm({ ...form, ends_at: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Usage Limit</label>
              <input
                type="number"
                value={form.usage_limit}
                onChange={(e) => setForm({ ...form, usage_limit: e.target.value })}
                placeholder="Unlimited"
                className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={creating}
              className="w-full py-3 rounded-lg bg-stone-900 text-white font-medium transition-all duration-300 hover:bg-dala-600 disabled:opacity-60"
            >
              {creating ? 'Creating...' : 'Create Offer'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white border border-stone-200 rounded-xl p-6">
            <h2 className="text-lg font-bold text-stone-900 mb-6">Active Offers</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className="pb-3 text-sm font-medium text-stone-500">Code</th>
                    <th className="pb-3 text-sm font-medium text-stone-500">Title</th>
                    <th className="pb-3 text-sm font-medium text-stone-500">Type</th>
                    <th className="pb-3 text-sm font-medium text-stone-500">Value</th>
                    <th className="pb-3 text-sm font-medium text-stone-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {offers.map((offer: Offer) => (
                    <tr key={offer.id} className="border-b border-stone-100">
                      <td className="py-3 text-stone-900 font-medium">{offer.code}</td>
                      <td className="py-3 text-stone-600">{offer.title}</td>
                      <td className="py-3 text-stone-600">{offer.discount_type}</td>
                      <td className="py-3 text-stone-600">KES {Number(offer.value).toLocaleString()}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${offer.is_active ? 'bg-green-100 text-green-700' : 'bg-stone-100 text-stone-700'}`}>
                          {offer.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {offers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-stone-500">No offers found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
