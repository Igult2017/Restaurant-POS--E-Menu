import { Outlet, NavLink } from 'react-router-dom';
import React from 'react';
import { LogOut, Menu, X, Layout as LayoutIcon, DollarSign, Users, ClipboardList, BarChart3, Activity, Flame, Calendar } from 'lucide-react';

interface AdminLayoutProps {
  user: any;
  logout: () => void;
}

export default function AdminLayout({ user, logout }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutIcon },
    { name: 'Menu', path: '/admin/menu', icon: Flame },
    { name: 'Orders', path: '/admin/orders', icon: Activity },
    { name: 'Reservations', path: '/admin/reservations', icon: Calendar },
    { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
    { name: 'KDS', path: '/admin/kds', icon: ClipboardList },
    { name: 'Shifts', path: '/admin/shifts', icon: DollarSign },
    { name: 'Customers', path: '/admin/customers', icon: Users },
  ];

  return (
    <div className="flex h-screen bg-stone-50">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:relative md:translate-x-0 bg-stone-900`}
      >
        <div className="flex items-center justify-between p-6 border-b border-stone-800">
          <span className="font-display text-xl font-bold text-white">Dala Admin</span>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-stone-400 hover:text-white"
            aria-label="Close menu"
          >
            <X size={24} />
          </button>
        </div>
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                to={item.path}
                key={item.name}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-dala-600 text-white'
                      : 'text-stone-300 hover:text-white hover:bg-stone-800'
                  }`
                }
              >
                <Icon size={18} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>
        <div className="p-4 border-t border-stone-800 mt-auto">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-dala-600 flex items-center justify-center text-white text-xs">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <p className="text-sm text-white font-medium">{user?.name}</p>
              <p className="text-xs text-stone-400 capitalize">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full px-4 py-2.5 rounded-lg text-sm font-medium text-stone-300 bg-stone-800 hover:bg-stone-700 transition-colors"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 overflow-hidden">
        <header className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-white">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-2 text-stone-600"
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>
          <div className="flex items-center gap-4">
            <span className="text-stone-500 text-sm hidden md:block">
              {new Date().toLocaleDateString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
        </header>

        <div className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
