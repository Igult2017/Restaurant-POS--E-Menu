import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Mail, Lock, User as UserIcon } from 'lucide-react';

interface RegisterProps {
  register: (data: any) => Promise<any>;
}

export default function Register({ register }: RegisterProps) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'CASHIER',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-6 py-12 bg-stone-50">
      <div className="max-w-md w-full bg-white border border-stone-200 rounded-2xl p-8 shadow-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full bg-dala-600 flex items-center justify-center mx-auto mb-4">
            <UserIcon size={24} className="text-white" />
          </div>
          <h2 className="font-display text-2xl font-bold text-stone-900">Create Account</h2>
          <p className="text-stone-600 text-sm mt-2">Join Dala Stop Over</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Full Name</label>
            <div className="relative">
              <UserIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="John Doe"
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-stone-300 bg-stone-50 focus:ring-2 focus:ring-dala-500 outline-none"
            >
              <option value="CASHIER">Cashier</option>
              <option value="MANAGER">Manager</option>
              <option value="KITCHEN">Kitchen Staff</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-lg bg-stone-900 text-white font-medium transition-all duration-300 hover:bg-dala-600 disabled:opacity-60"
          >
            {loading ? 'Creating...' : 'Create account'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-stone-600">
          Already have an account?{' '}
          <NavLink to="/login" className="text-dala-600 font-medium hover:underline">
            Sign in
          </NavLink>
        </p>
      </div>
    </div>
  );
}
