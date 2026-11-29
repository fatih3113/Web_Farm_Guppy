import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { CustomerNavbar } from '../../components/CustomerNavbar';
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
    <div className="min-h-screen flex flex-col bg-aquatic-bg">
      <CustomerNavbar />

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl border border-aquatic-border p-8 shadow-sm space-y-6">
          <div className="text-center space-y-1">
            <h1 className="font-heading font-extrabold text-2xl text-aquatic-navy">
              Masuk ke GuppyHub
            </h1>
            <p className="text-xs text-aquatic-muted">
              Kelola pesanan ikan Guppy, keranjang, dan riwayat kesehatan.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-aquatic-navy mb-1.5">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-aquatic-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-aquatic-border text-xs focus:outline-none focus:border-aquatic-ocean text-aquatic-navy"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-aquatic-navy mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-aquatic-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-aquatic-border text-xs focus:outline-none focus:border-aquatic-ocean text-aquatic-navy"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-aquatic-navy text-white hover:bg-aquatic-ocean font-heading font-bold text-xs transition-all shadow-md disabled:opacity-50"
            >
              {loading ? 'Memverifikasi Akun...' : 'Masuk'}
            </button>
          </form>

          <div className="pt-4 border-t border-aquatic-border text-center text-xs text-aquatic-muted">
            Belum punya akun?{' '}
            <Link to="/register" className="font-semibold text-aquatic-ocean hover:underline">
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};
