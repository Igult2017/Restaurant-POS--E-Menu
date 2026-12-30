import { useState, useEffect } from 'react';
import { api } from '@/services/api';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';

const timeSlots = [
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30',
];

const zones = ['Terrace', 'Main Dining', 'Bar', 'Garden'];

interface TableAvailability {
  table_id: string;
  label: string;
  capacity: number;
  zone: string;
  reservations: any[];
}

export default function Reservations() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('');
  const [partySize, setPartySize] = useState(2);
  const [zone, setZone] = useState('');
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [tables, setTables] = useState<TableAvailability[]>([]);
  const { user } = useAuthStore();

  const minDate = new Date().toISOString().split('T')[0];
  const maxDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  useEffect(() => {
    if (!date) return;
    loadAvailability(date);
  }, [date]);

  const loadAvailability = async (d: string) => {
    try {
      const result = await api.getDayAvailability(d);
      setTables(result || []);
    } catch (err) {
      console.error('Failed to load availability:', err);
    }
  };

  const reservedFor = (() => {
    if (!date || !time) return null;
    return new Date(`${date}T${time}:00`);
  })();

  const durationMins = 120;
  const endTime = reservedFor ? new Date(reservedFor.getTime() + durationMins * 60000) : null;

  const isTableAvailable = (table: TableAvailability) => {
    if (!reservedFor || !endTime) return true;
    return !table.reservations.some((r: any) => {
      const rStart = new Date(r.reserved_for);
      const rEnd = new Date(rStart.getTime() + (r.duration_mins || 120) * 60000);
      const status = r.status;
      if (!['PENDING', 'CONFIRMED', 'SEATED'].includes(status)) return false;
      return rStart < endTime && rEnd > reservedFor;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time || !selectedTable || !formData.phone || !formData.name) {
      toast.error('Please select a table and fill in all required fields');
      return;
    }
    if (!reservedFor) {
      toast.error('Invalid date or time');
      return;
    }
    setLoading(true);
    try {
      const customerId = user?.id || '';

      await api.createReservation({
        customer_id: customerId,
        table_id: selectedTable,
        party_size: partySize,
        reserved_for: reservedFor,
        duration_mins: durationMins,
        notes: `Zone: ${zone || 'Any'}. ${formData.notes}`,
      });
      toast.success('Reservation request submitted');
      setSelectedTable('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit reservation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 md:px-10 py-8">
      <div className="mb-10">
        <h1 className="font-display text-3xl font-bold text-stone-900 tracking-tight">Reserve a Table</h1>
        <p className="mt-2 text-stone-600 text-sm">
          Book your spot at Dala Stop Over. We’re open Tue–Sun, 12:00 – 22:00.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-stone-200 rounded-2xl p-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-stone-700 mb-2">Date & Time</label>
            <div className="flex gap-3">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={minDate}
                max={maxDate}
                className="flex-1 px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
              />
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
              >
                <option value="">Select time</option>
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Party Size</label>
            <div className="flex gap-2">
              {[2, 4, 6, 8].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setPartySize(size)}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center font-medium transition-colors ${
                    partySize === size
                      ? 'bg-dala-600 text-white'
                      : 'bg-stone-50 text-stone-600 border border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Zone Preference</label>
            <select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
            >
              <option value="">Any zone</option>
              {zones.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-8">
          <label className="block text-sm font-medium text-stone-700 mb-2">Select a Table</label>
          {!time ? (
            <p className="text-stone-500 text-sm">Select a date and time to see available tables.</p>
          ) : tables.length === 0 ? (
            <p className="text-stone-500 text-sm">No tables found for this date.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {tables
                .filter((t) => !zone || t.zone === zone)
                .filter((t) => t.capacity >= partySize)
                .map((table) => {
                  const avail = isTableAvailable(table);
                  const selected = selectedTable === table.table_id;
                  return (
                    <button
                      key={table.table_id}
                      type="button"
                      onClick={() => setSelectedTable(avail ? table.table_id : '')}
                      disabled={!avail}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-colors ${
                        avail
                          ? selected
                            ? 'bg-dala-50 border-dala-600'
                            : 'border-stone-200 hover:border-dala-300 hover:bg-stone-50'
                          : 'border-stone-200 bg-stone-50/50 text-stone-400'
                      }`}
                    >
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-stone-900">{table.label}</span>
                        {!avail && <span className="text-xs bg-stone-200 text-stone-500 px-2 py-0.5 rounded">Taken</span>}
                      </div>
                      <span className="text-sm text-stone-600">Capacity {table.capacity}</span>
                      <span className="text-xs text-stone-400">{table.zone}</span>
                    </button>
                  );
                })}
            </div>
          )}
        </div>

        <div className="mt-8">
          <label className="block text-sm font-medium text-stone-700 mb-2">Your Details</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Full Name</label>
              <input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
                className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Phone Number</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 text-sm">+254</span>
                <input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="700 000 000"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <label className="block text-sm font-medium text-stone-700 mb-2">Special Notes</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={3}
            placeholder="Dietary requirements, occasion, etc."
            className="w-full px-4 py-2.5 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !selectedTable || !reservedFor}
          className="mt-8 w-full py-4 rounded-lg bg-stone-900 text-white font-medium text-lg transition-all duration-300 hover:bg-dala-600 disabled:opacity-60"
        >
          {loading ? 'Submitting...' : 'Request Reservation'}
        </button>
      </form>
    </div>
  );
}
