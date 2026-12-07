import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { GuppyLogo } from './GuppyLogo';
import { ShoppingBag, User as UserIcon, LogOut, LayoutDashboard, Activity } from 'lucide-react';

interface NavbarProps {
  cartCount?: number;
}

export const CustomerNavbar: React.FC<NavbarProps> = ({ cartCount = 0 }) => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) =>
    location.pathname === path
      ? 'text-coral font-bold border-b-2 border-coral pb-0.5'
      : 'text-abyss hover:text-coral transition-colors';

  return (
    <header className="sticky top-0 z-50 bg-pearl-surface border-b border-abyss/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo with Custom Guppy Delta-Tail SVG */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-xl bg-pearl border border-abyss/15 flex items-center justify-center group-hover:border-coral transition-colors">
            <GuppyLogo className="w-8 h-6" variant="dark" />
          </div>
          <div>
            <span className="font-heading font-extrabold text-xl tracking-tight text-abyss">
              Guppy<span className="text-coral">Hub</span>
            </span>
            <span className="block text-[10px] tracking-[0.18em] text-abyss-muted uppercase font-semibold">
              Breeder &amp; Specimen
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold">
          <Link to="/" className={isActive('/')}>
            Beranda
          </Link>
          <Link to="/catalog" className={isActive('/catalog')}>
            Katalog Ikan
          </Link>
          <Link to="/ai-health" className={`flex items-center gap-1.5 ${isActive('/ai-health')}`}>
            <Activity className="w-4 h-4 text-coral" />
            Cek Kesehatan AI
          </Link>
          <Link to="/ai-counter" className={isActive('/ai-counter')}>
            Hitung Ikan AI
          </Link>
          <Link to="/guppy-care" className={isActive('/guppy-care')}>
            Perawatan &amp; DOA
          </Link>
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-3">
          <Link
            to="/cart"
            className="relative p-2.5 rounded-lg border border-abyss/15 bg-pearl hover:border-abyss text-abyss transition-colors"
            title="Keranjang Belanja"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-coral text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2.5">
              {user?.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-abyss text-white hover:bg-coral transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard Admin
                </Link>
              )}
              <Link
                to="/orders"
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg border border-abyss/15 text-xs font-semibold text-abyss hover:border-abyss"
              >
                <UserIcon className="w-4 h-4 text-coral" />
                {user?.fullName?.split(' ')[0]}
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="p-2 text-abyss-muted hover:text-coral transition-colors"
                title="Keluar"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-bold rounded-lg border border-abyss/20 text-abyss hover:bg-abyss-soft transition-colors"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-xs font-bold rounded-lg bg-coral text-white hover:bg-coral-hover transition-colors"
              >
                Daftar
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
