import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import { GuppyLogo } from '../../components/GuppyLogo';
import api from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { Lock, Mail, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const queryParams = new URLSearchParams(location.search);
  const redirect = queryParams.get('redirect') || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await api.post('/auth/login', { email, password });
      const { user, accessToken } = res.data;
      setAuth(user, accessToken);

      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate(redirect);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Email atau password salah');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-pearl">
      <CustomerNavbar />

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-pearl-surface rounded-2xl border border-abyss/15 p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <GuppyLogo className="w-12 h-9" variant="dark" />
            </div>
            <h1 className="font-heading font-extrabold text-2xl text-abyss">
              Masuk ke Guppy<span className="text-coral">Hub</span>
            </h1>
            <p className="text-xs text-abyss-muted">
              Kelola pesanan ikan Guppy, keranjang, dan riwayat kesehatan.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-coral-soft border border-coral/30 text-coral text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-abyss mb-1.5">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-abyss-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-abyss/20 text-xs bg-pearl focus:outline-none focus:border-coral text-abyss"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-abyss mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-abyss-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-abyss/20 text-xs bg-pearl focus:outline-none focus:border-coral text-abyss"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-coral text-white hover:bg-coral-hover font-heading font-bold text-xs transition-colors disabled:opacity-50"
            >
              {loading ? 'Memverifikasi Akun...' : 'Masuk'}
            </button>
          </form>

          <div className="pt-4 border-t border-abyss/10 text-center text-xs text-abyss-muted">
            Belum punya akun?{' '}
            <Link to="/register" className="font-bold text-coral hover:underline">
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};
