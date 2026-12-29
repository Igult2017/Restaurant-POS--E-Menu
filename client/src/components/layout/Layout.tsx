import React from 'react';
import { NavLink } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  isAuthenticated: boolean;
  logout: () => void;
}

export default function Layout({ children, isAuthenticated, logout }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 py-6 md:px-10 md:py-8">
          <NavLink
            to="/"
            className="flex items-center gap-2"
            end
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-dala-600"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
            <span className="font-display text-xl font-bold tracking-tight text-stone-900">
              Dala Stop Over
            </span>
          </NavLink>

          <nav className="hidden md:flex items-center gap-8 text-sm font-body">
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'text-dala-600' : ''}`} end>
              Home
            </NavLink>
            <NavLink to="/menu" className={({ isActive }) => `nav-link ${isActive ? 'text-dala-600' : ''}`}>
              Menu
            </NavLink>
            <NavLink to="/reservations" className={({ isActive }) => `nav-link ${isActive ? 'text-dala-600' : ''}`}>
              Reservations
            </NavLink>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <a
              href="/reservations"
              className="px-5 py-2.5 rounded-full border border-dala-500 text-dala-600 text-sm font-medium transition-all duration-300 hover:bg-dala-600 hover:text-white"
            >
              Reserve
            </a>
            {isAuthenticated ? (
              <button
                onClick={logout}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-stone-300 text-stone-900 text-sm font-medium transition-all duration-300 hover:bg-stone-100"
              >
                <LogOut size={16} /> Sign out
              </button>
            ) : (
              <a
                href="/login"
                className="px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium transition-all duration-300 hover:bg-dala-600"
              >
                Sign in
              </a>
            )}
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Open menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      <main className="pt-20 flex-grow">
        {children}
      </main>

      <footer className="border-t border-stone-200 bg-stone-50 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-stone-500">
          <div className="font-display text-base font-bold text-stone-900 tracking-tight">
            Dala Stop Over
          </div>
          <div className="flex gap-6">
            <a href="#" className="text-stone-500 hover:text-stone-900 transition-colors">
              Instagram
            </a>
            <a href="#" className="text-stone-500 hover:text-stone-900 transition-colors">
              Twitter
            </a>
            <a href="#" className="text-stone-500 hover:text-stone-900 transition-colors">
              TikTok
            </a>
          </div>
          <p className="text-stone-400">
            Nairobi, Kenya &bull; All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
