import { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { api } from '@/services/api';

interface KDSItem {
  id: string;
  name: string;
  quantity: number;
}

interface KDSTicket {
  id: string;
  order_number: string;
  table_number?: string | null;
  channel: string;
  status: string;
  created_at: string;
  items: KDSItem[];
}

export default function AdminKDS() {
  const [tickets, setTickets] = useState<KDSTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    loadTickets();

    // Connect to Socket.io KDS namespace
    const socketInstance = io(`${window.location.origin}/kds`, {
      transports: ['websocket', 'polling'],
    });

    socketInstance.on('connect', () => {
      console.log('KDS Socket connected');
      socketInstance.emit('join', 'kitchen');
    });

    socketInstance.on('order:created', (order: KDSTicket) => {
      setTickets((prev) => [...prev, order]);
    });

    socketInstance.on('order:status_changed', (data: { orderId: string; status: string }) => {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === data.orderId ? { ...t, status: data.status } : t
        )
      );
    });

    socketInstance.on('disconnect', () => {
      console.log('KDS Socket disconnected');
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const loadTickets = async () => {
    try {
      const data = await api.getKitchenTickets();
      setTickets(data || []);
    } catch (err) {
      console.error('Failed to load tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId: string, status: string) => {
    try {
      await api.updateKDSTicketStatus(orderId, status);
      await loadTickets();
    } catch (err) {
      console.error('Failed to update ticket:', err);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Kitchen Display System</h1>
        <div className="animate-pulse flex items-center gap-4 text-stone-400">
          <div className="h-8 w-32 rounded bg-stone-200" />
          <div className="h-8 w-24 rounded bg-stone-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Kitchen Display System</h1>
      <div className="flex items-center gap-4 mb-6">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          socket?.connected ? 'bg-green-100 text-green-700' : 'bg-stone-100 text-stone-700'
        }`}>
          {socket?.connected ? '● Live' : '○ Disconnected'}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-stone-900 rounded-xl p-6 text-white">
          <h2 className="text-lg font-bold mb-4">Preparing</h2>
          <div className="space-y-4">
            {tickets.filter((t: KDSTicket) => t.status === 'PREPARING').map((ticket: KDSTicket) => (
              <div key={ticket.id} className="p-4 bg-stone-800 rounded-lg border border-stone-700">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold">{ticket.order_number}</span>
                  <span className="text-dala-400 text-xs">Table {ticket.table_number || '—'}</span>
                </div>
                <div className="text-sm text-stone-300 mb-2">
                  {ticket.items.map((item: KDSItem) => `${item.quantity}x ${item.name}`).join(', ')}
                </div>
                <div className="text-xs text-stone-500">{new Date(ticket.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            ))}
            {tickets.filter((t: KDSTicket) => t.status === 'PREPARING').length === 0 && (
              <div className="text-stone-500 text-sm text-center py-4">No orders preparing</div>
            )}
          </div>
        </div>
        <div className="bg-stone-900 rounded-xl p-6 text-white">
          <h2 className="text-lg font-bold mb-4">Ready</h2>
          <div className="space-y-4">
            {tickets.filter((t: KDSTicket) => t.status === 'READY').map((ticket: KDSTicket) => (
              <div key={ticket.id} className="p-4 bg-stone-800 rounded-lg border border-stone-700">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold">{ticket.order_number}</span>
                  <span className="text-dala-400 text-xs">{ticket.channel}</span>
                </div>
                <div className="text-sm text-stone-300 mb-2">
                  {ticket.items.map((item: KDSItem) => `${item.quantity}x ${item.name}`).join(', ')}
                </div>
                <div className="text-xs text-stone-500">{new Date(ticket.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                <button
                  onClick={() => updateStatus(ticket.id, 'COMPLETED')}
                  className="mt-3 px-3 py-1 rounded bg-dala-600 text-white text-xs font-bold hover:bg-dala-700"
                >
                  Mark Complete
                </button>
              </div>
            ))}
            {tickets.filter((t: KDSTicket) => t.status === 'READY').length === 0 && (
              <div className="text-stone-500 text-sm text-center py-4">No orders ready</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
