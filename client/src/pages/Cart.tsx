import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ChevronRight } from 'lucide-react';
import { useCartStore, type CartItem } from '@/store/cartStore';
import { toast } from 'react-hot-toast';

export default function Cart() {
  const { items, removeItem, updateQuantity, subtotal, tax, total, itemCount, clearCart, setOrderDetails } = useCartStore();
  const navigate = useNavigate();
  const [orderType, setOrderType] = useState<'dine-in' | 'pickup' | 'delivery'>('dine-in');
  const [tableNumber, setTableNumber] = useState('');

  const handleCheckout = () => {
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    setOrderDetails(orderType, tableNumber);
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-6 md:px-10 py-20 text-center">
        <div className="mx-auto w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mb-4">
          <Trash2 size={32} className="text-stone-400" />
        </div>
        <h2 className="text-2xl font-bold text-stone-900 mb-2">Your cart is empty</h2>
        <p className="text-stone-600 mb-6">Looks like you haven't added anything to your cart yet.</p>
        <NavLink
          to="/menu"
          className="px-6 py-3 rounded-lg bg-stone-900 text-white font-medium transition-all duration-300 hover:bg-dala-600"
        >
          Start ordering
        </NavLink>
      </div>
    );
  }

  const sub = subtotal();
  const taxAmount = tax();
  const tot = total();

  return (
    <div className="max-w-4xl mx-auto px-6 md:px-10 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <h1 className="font-display text-3xl font-bold text-stone-900 tracking-tight">Your Cart</h1>
        <NavLink
          to="/menu"
          className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-stone-300 text-stone-900 text-sm font-medium transition-all duration-300 hover:bg-stone-100"
        >
          Continue shopping
        </NavLink>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="space-y-6">
            {items.map((item: CartItem) => (
              <div key={item.id} className="flex items-center gap-4 p-4 bg-white border border-stone-200 rounded-xl">
                <div className="relative aspect-square w-24 h-24 overflow-hidden rounded-lg flex-shrink-0">
                  <img
                    className="img-cover"
                    src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop'}
                    alt={item.name}
                    loading="lazy"
                  />
                </div>
                <div className="flex-grow">
                  <h3 className="font-display font-bold text-stone-900">{item.name}</h3>
                  <p className="text-stone-600 text-sm">KES {item.price.toLocaleString()}</p>
                  {item.modifiers && Object.keys(item.modifiers).length > 0 && (
                    <p className="text-xs text-stone-500 mt-1">
                      Modifiers: {Object.entries(item.modifiers).map(([k, v]) => `${k}: ${v}`).join(', ')}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-8 h-8 rounded-lg border border-stone-300 flex items-center justify-center text-stone-600 hover:bg-stone-100 transition-colors"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-8 h-8 rounded-lg border border-stone-300 flex items-center justify-center text-stone-600 hover:bg-stone-100 transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-stone-400 hover:text-stone-900 transition-colors"
                    aria-label="Remove item"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-stone-900 mb-6">Order Summary</h2>
          <div className="space-y-4 mb-8">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span>KES {sub.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Tax (16%)</span>
              <span>KES {taxAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-stone-900 font-bold border-t pt-4">
              <span>Total</span>
              <span>KES {tot.toLocaleString()}</span>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-stone-900">Order Type</label>
            <select
              value={orderType}
              onChange={(e) => setOrderType(e.target.value as any)}
              className="w-full px-4 py-2 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
            >
              <option value="dine-in">Dine-in</option>
              <option value="pickup">Pickup</option>
              <option value="delivery">Delivery</option>
            </select>
          </div>

          {orderType === 'dine-in' && (
            <div className="space-y-3 mt-6">
              <label className="block text-sm font-medium text-stone-900">Table Number</label>
              <input
                type="text"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="e.g. Table 5"
                className="w-full px-4 py-2 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
              />
            </div>
          )}
          <button
            onClick={handleCheckout}
            className="w-full py-4 rounded-lg bg-stone-900 text-white font-medium text-lg transition-all duration-300 hover:bg-dala-600 flex items-center justify-center gap-2"
          >
            <ChevronRight size={18} />
            Proceed to Checkout ({itemCount()} items)
          </button>
        </div>
      </div>
    </div>
  );
}
