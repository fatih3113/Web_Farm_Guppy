import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useCartStore } from '../stores/cartStore';
import { GuppyLogo } from './GuppyLogo';
import {
  ShoppingBag,
  User as UserIcon,
  LogOut,
  LayoutDashboard,
  Activity,
  Menu,
  X,
} from 'lucide-react';

interface NavbarProps {
  cartCount?: number;
}

export const CustomerNavbar: React.FC<NavbarProps> = ({ cartCount: propCartCount }) => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { cartCount: storeCartCount, fetchCartCount, resetCart } = useCartStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const effectiveCartCount = propCartCount ?? storeCartCount;

  useEffect(() => {
    if (isAuthenticated) {
      fetchCartCount();
    } else {
      resetCart();
    }
  }, [isAuthenticated, fetchCartCount, resetCart]);

  // Close mobile drawer automatically on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const isActive = (path: string) =>
    location.pathname === path
      ? 'text-coral font-bold border-b-2 border-coral pb-0.5'
      : 'text-abyss hover:text-coral transition-colors';

  const mobileLinkClass = (path: string) =>
    `block px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
      location.pathname === path
        ? 'bg-coral text-white'
        : 'text-abyss hover:bg-abyss-soft'
    }`;

  const handleLogout = () => {
    logout();
    resetCart();
    setMobileMenuOpen(false);
    navigate('/');
  };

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

        {/* Desktop Navigation Links */}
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
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            to="/cart"
            className="relative p-2.5 rounded-lg border border-abyss/15 bg-pearl hover:border-abyss text-abyss transition-colors"
            title="Keranjang Belanja"
          >
            <ShoppingBag className="w-5 h-5" />
            {effectiveCartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-coral text-white text-[11px] font-bold min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center">
                {effectiveCartCount}
              </span>
            )}
          </Link>

          {/* Desktop Auth Actions */}
          <div className="hidden md:flex items-center gap-2.5">
            {isAuthenticated ? (
              <>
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
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-abyss/15 text-xs font-semibold text-abyss hover:border-abyss"
                >
                  Pesanan
                </Link>
                <Link
                  to="/profile"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-abyss/15 text-xs font-semibold text-abyss hover:border-abyss"
                >
                  <UserIcon className="w-4 h-4 text-coral" />
                  {user?.fullName?.split(' ')[0]}
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 text-abyss-muted hover:text-coral transition-colors"
                  title="Keluar"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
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
              </>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2.5 rounded-lg border border-abyss/15 bg-pearl text-abyss hover:border-abyss transition-colors"
            aria-label={mobileMenuOpen ? 'Tutup Menu' : 'Buka Menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-abyss/15 bg-pearl-surface px-4 py-4 space-y-2">
          <Link to="/" className={mobileLinkClass('/')}>
            Beranda
          </Link>
          <Link to="/catalog" className={mobileLinkClass('/catalog')}>
            Katalog Ikan
          </Link>
          <Link to="/ai-health" className={mobileLinkClass('/ai-health')}>
            Cek Kesehatan AI
          </Link>
          <Link to="/ai-counter" className={mobileLinkClass('/ai-counter')}>
            Hitung Ikan AI
          </Link>
          <Link to="/guppy-care" className={mobileLinkClass('/guppy-care')}>
            Perawatan &amp; DOA
          </Link>

          <div className="pt-3 mt-3 border-t border-abyss/15 space-y-2">
            {isAuthenticated ? (
              <>
                {user?.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-abyss text-white text-sm font-bold"
                  >
                    <LayoutDashboard className="w-4 h-4 text-coral" />
                    Dashboard Admin
                  </Link>
                )}
                <Link
                  to="/orders"
                  className="flex items-center gap-2 px-4 py-3 rounded-xl border border-abyss/15 text-abyss text-sm font-semibold"
                >
                  Pesanan Saya
                </Link>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-4 py-3 rounded-xl border border-abyss/15 text-abyss text-sm font-semibold"
                >
                  <UserIcon className="w-4 h-4 text-coral" />
                  Profil &amp; Alamat ({user?.fullName?.split(' ')[0]})
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-3 rounded-xl bg-coral-soft text-coral text-sm font-bold"
                >
                  <LogOut className="w-4 h-4" />
                  Keluar
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Link
                  to="/login"
                  className="text-center py-3 rounded-xl border border-abyss/20 text-abyss text-sm font-bold"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="text-center py-3 rounded-xl bg-coral text-white text-sm font-bold"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
