import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { ShoppingBag, Fish, ShieldCheck, User as UserIcon, LogOut, LayoutDashboard } from 'lucide-react';

interface NavbarProps {
  cartCount?: number;
}

export const CustomerNavbar: React.FC<NavbarProps> = ({ cartCount = 0 }) => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-aquatic-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-aquatic-navy flex items-center justify-center text-white shadow-sm group-hover:bg-aquatic-ocean transition-colors">
            <Fish className="w-6 h-6 text-aquatic-accent" />
          </div>
          <div>
            <span className="font-heading font-extrabold text-xl tracking-tight text-aquatic-navy">
              Guppy<span className="text-aquatic-accent">Hub</span>
            </span>
            <span className="block text-[10px] tracking-widest text-aquatic-muted uppercase font-medium">
              Aquatic Farm & Care
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-aquatic-navy">
          <Link to="/" className="hover:text-aquatic-ocean transition-colors">
            Beranda
          </Link>
          <Link to="/catalog" className="hover:text-aquatic-ocean transition-colors">
            Katalog Ikan
          </Link>
          <Link to="/ai-health" className="flex items-center gap-1.5 text-aquatic-ocean hover:text-aquatic-navy transition-colors">
            <ShieldCheck className="w-4 h-4 text-aquatic-accent" />
            AI Health Check
          </Link>
          <Link to="/guppy-care" className="hover:text-aquatic-ocean transition-colors">
            Perawatan & Garansi
          </Link>
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-4">
          <Link
            to="/cart"
            className="relative p-2.5 rounded-lg border border-aquatic-border hover:border-aquatic-ocean text-aquatic-navy transition-all"
            title="Keranjang Belanja"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-aquatic-ocean text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                {cartCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              {user?.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-aquatic-navy text-white hover:bg-aquatic-ocean transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-aquatic-accent" />
                  Dashboard Admin
                </Link>
              )}
              <Link
                to="/orders"
                className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-aquatic-navy hover:text-aquatic-ocean"
              >
                <UserIcon className="w-4 h-4" />
                {user?.fullName?.split(' ')[0]}
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="p-2 text-aquatic-muted hover:text-red-600 transition-colors"
                title="Keluar"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-aquatic-border text-aquatic-navy hover:bg-aquatic-sand transition-all"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-aquatic-navy text-white hover:bg-aquatic-ocean transition-all shadow-sm"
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
