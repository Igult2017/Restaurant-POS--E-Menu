import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Mail, CreditCard, Banknote } from 'lucide-react';
import { api } from '@/services/api';
import { useCartStore } from '@/store/cartStore';
import { toast } from 'react-hot-toast';

export default function Checkout() {
  const { items, clearCart, orderType, tableNumber } = useCartStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'card' | 'cash'>('mpesa');
  const [formData, setFormData] = useState({
    phone: '',
    email: '',
    name: '',
  });
  const [loading, setLoading] = useState(false);

  const tot = items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 1.16;

  const handleNext = async () => {
    if (step === 1) {
      if (!formData.phone || !formData.email) {
        toast.error('Please fill in phone and email');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setLoading(true);
      try {
        const orderData = {
          channel: 'WEB',
          order_type: orderType.toUpperCase(),
          table_number: orderType === 'dine-in' && tableNumber ? tableNumber : undefined,
          items: items.map((item) => ({
            menu_item_id: item.id,
            quantity: item.quantity,
            modifiers_json: item.modifiers || {},
          })),
        };
        const order = await api.createOrder(orderData);

        if (paymentMethod === 'cash') {
          await api.recordCashPayment(order.id, tot);
          clearCart();
          toast.success('Order placed - cash payment');
          setStep(3);
          return;
        }

        const result = await api.initiatePayment(order.id, {
          email: formData.email,
          phone: formData.phone,
        });

        if (result.redirectUrl) {
          window.location.href = result.redirectUrl;
        } else {
          toast.success('Payment initiated');
          clearCart();
          setStep(3);
        }
      } catch (err: any) {
        toast.error(err.response?.data?.error || 'Payment failed');
      } finally {
        setLoading(false);
      }
    }
  };

  if (!items || items.length === 0) {
    toast.error('Your cart is empty');
    navigate('/cart');
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto px-6 md:px-10 py-8">
      <NavLink to="/cart" className="text-stone-500 hover:text-stone-900 text-sm mb-4 inline-block">
        ← Back to cart
      </NavLink>

      <div className="flex items-center justify-between mb-8">
        {[
          { id: 1, label: 'Details' },
          { id: 2, label: 'Payment' },
          { id: 3, label: 'Confirm' },
        ].map((s) => (
          <div key={s.id} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                step >= s.id ? 'bg-dala-600 text-white' : 'bg-stone-200 text-stone-500'
              }`}
            >
              {s.id}
            </div>
            {s.id < 3 && <div className="h-0.5 bg-stone-200 w-8" />}
            <span className={`text-sm font-medium ${step >= s.id ? 'text-dala-600' : 'text-stone-500'}`}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-stone-900 mb-2">Customer Details</h2>
            <p className="text-stone-600 text-sm">We’ll send your receipt and updates here.</p>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Full Name</label>
              <input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
                className="w-full px-4 py-2 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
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
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
                <input
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="john@example.com"
                  type="email"
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
                />
              </div>
            </div>
          </div>
          <button
            onClick={handleNext}
            className="w-full py-4 rounded-lg bg-stone-900 text-white font-medium text-lg transition-all duration-300 hover:bg-dala-600"
          >
            Continue to Payment
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-stone-900 mb-2">Payment</h2>
            <p className="text-stone-600 text-sm">Total: KES {tot.toLocaleString()}</p>
          </div>
          <div className="space-y-4">
            <label className="block text-sm font-medium text-stone-700 mb-3">Payment Method</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                onClick={() => setPaymentMethod('mpesa')}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-colors ${
                  paymentMethod === 'mpesa'
                    ? 'border-dala-600 bg-dala-50 text-dala-700'
                    : 'border-stone-300 text-stone-600 hover:border-stone-400'
                }`}
              >
                <CreditCard size={20} />
                <span className="font-medium">M-Pesa</span>
              </button>
              <button
                onClick={() => setPaymentMethod('card')}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-colors ${
                  paymentMethod === 'card'
                    ? 'border-dala-600 bg-dala-50 text-dala-700'
                    : 'border-stone-300 text-stone-600 hover:border-stone-400'
                }`}
              >
                <CreditCard size={20} />
                <span className="font-medium">Card</span>
              </button>
              <button
                onClick={() => setPaymentMethod('cash')}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-colors ${
                  paymentMethod === 'cash'
                    ? 'border-dala-600 bg-dala-50 text-dala-700'
                    : 'border-stone-300 text-stone-600 hover:border-stone-400'
                }`}
              >
                <Banknote size={20} />
                <span className="font-medium">Cash</span>
              </button>
            </div>
          </div>
          <div className="bg-stone-50 rounded-xl p-6 border border-stone-200">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-stone-900 font-medium">Total Amount</p>
                <p className="text-stone-500 text-sm">KES {tot.toLocaleString()}</p>
              </div>
              <p className="text-dala-600 font-bold text-lg">KES {tot.toLocaleString()}</p>
            </div>
            {paymentMethod !== 'cash' && (
              <p className="text-xs text-stone-500 mb-4">
                You’ll be redirected to Pesapal to complete your payment securely.
              </p>
            )}
            {paymentMethod === 'cash' && (
              <p className="text-xs text-stone-500 mb-4">
                Pay in cash at the counter when you collect your order.
              </p>
            )}
          </div>
          <button
            onClick={handleNext}
            disabled={loading}
            className="w-full py-4 rounded-lg bg-dala-600 text-white font-medium text-lg transition-all duration-300 hover:bg-dala-700 disabled:opacity-60"
          >
            {loading ? 'Processing...' : paymentMethod === 'cash' ? 'Place Order (Cash)' : 'Pay with Pesapal'}
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="text-center py-10">
          <div className="w-16 h-16 rounded-full bg-dala-100 flex items-center justify-center mx-auto mb-4">
            <Banknote size={32} className="text-dala-600" />
          </div>
          <h2 className="font-display text-3xl font-bold text-stone-900 mb-2">Order Placed</h2>
          <p className="text-stone-600 text-sm mb-8 max-w-md mx-auto">
            Thank you for your order. It will be prepared shortly.
          </p>
          <button
            onClick={() => {
              setStep(1);
            }}
            className="px-6 py-2.5 rounded-full border border-stone-300 text-stone-900 text-sm font-medium hover:bg-stone-100"
          >
            New Order
          </button>
        </div>
      )}
    </div>
  );
}
