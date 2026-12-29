import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import api from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import {
  User as UserIcon,
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface SavedAddress {
  id: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  subDistrict: string;
  postalCode: string;
  fullAddress: string;
  isDefault: boolean;
}

export const ProfilePage: React.FC = () => {
  const { user, token, isAuthenticated, setAuth } = useAuthStore();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const [addrForm, setAddrForm] = useState({
    recipientName: user?.fullName || '',
    phone: user?.phoneNumber || '',
    province: 'DKI Jakarta',
    city: 'Jakarta Selatan',
    district: '',
    subDistrict: '',
    postalCode: '',
    fullAddress: '',
    isDefault: true,
  });

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/profile');
      return;
    }

    const loadData = async () => {
      try {
        const [profileRes, addrRes] = await Promise.all([
          api.get('/users/me'),
          api.get('/users/me/addresses'),
        ]);
        setFullName(profileRes.data.fullName || '');
        setPhoneNumber(profileRes.data.phoneNumber || '');
        setAddresses(addrRes.data || []);
      } catch (err) {
        console.error('Failed to load profile data', err);
      } finally {
        setLoadingAddresses(false);
      }
    };

    loadData();
  }, [isAuthenticated, navigate]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setFeedback(null);
    try {
      const res = await api.patch('/users/me', { fullName, phoneNumber });
      if (token) {
        setAuth(res.data, token);
      }
      setFeedback({ type: 'success', text: 'Profil akun berhasil diperbarui.' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.error || 'Gagal memperbarui profil.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddress(true);
    setFeedback(null);
    try {
      await api.post('/users/me/addresses', addrForm);
      const res = await api.get('/users/me/addresses');
      setAddresses(res.data || []);
      setShowAddressForm(false);
      setAddrForm({
        recipientName: fullName,
        phone: phoneNumber,
        province: 'DKI Jakarta',
        city: 'Jakarta Selatan',
        district: '',
        subDistrict: '',
        postalCode: '',
        fullAddress: '',
        isDefault: false,
      });
      setFeedback({ type: 'success', text: 'Alamat pengiriman baru berhasil disimpan.' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.error || 'Gagal menyimpan alamat.',
      });
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    setFeedback(null);
    try {
      await api.delete(`/users/me/addresses/${id}`);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      setFeedback({ type: 'success', text: 'Alamat berhasil dihapus.' });
    } catch {
      setFeedback({ type: 'error', text: 'Gagal menghapus alamat.' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-pearl text-abyss">
      <CustomerNavbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-8">
        <div className="pb-6 border-b border-abyss/15">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-coral">
            Akun Pelanggan
          </div>
          <h1 className="font-heading font-extrabold text-3xl text-abyss mt-1">
            Profil &amp; Buku Alamat
          </h1>
          <p className="text-xs text-abyss-muted mt-1">
            Kelola data kontak WhatsApp dan alamat pengiriman ikan agar proses checkout lebih cepat.
          </p>
        </div>

        {feedback && (
          <div
            className={`p-4 rounded-xl border text-xs font-bold flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-abyss text-white border-abyss'
                : 'bg-coral-soft text-coral border-coral/30'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-coral shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Profile Card */}
          <div className="lg:col-span-5 bg-pearl-surface rounded-2xl border border-abyss/15 p-6 space-y-5">
            <div className="flex items-center gap-2.5 pb-4 border-b border-abyss/15">
              <UserIcon className="w-5 h-5 text-coral" />
              <h2 className="font-heading font-bold text-base text-abyss">Informasi Akun</h2>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-abyss mb-1">Email</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-abyss/15 text-xs bg-abyss-soft text-abyss-muted"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-abyss mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-abyss/20 text-xs bg-pearl focus:outline-none focus:border-coral"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-abyss mb-1">Nomor WhatsApp</label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-abyss/20 text-xs bg-pearl focus:outline-none focus:border-coral"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full py-3 rounded-xl bg-abyss text-white hover:bg-coral font-heading font-bold text-xs transition-colors disabled:opacity-50"
              >
                {savingProfile ? 'Menyimpan...' : 'Simpan Profil'}
              </button>
            </form>
          </div>

          {/* Address Book Card */}
          <div className="lg:col-span-7 bg-pearl-surface rounded-2xl border border-abyss/15 p-6 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-abyss/15">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-5 h-5 text-coral" />
                <h2 className="font-heading font-bold text-base text-abyss">
                  Buku Alamat Pengiriman
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddressForm((prev) => !prev)}
                className="px-3.5 py-2 rounded-xl bg-coral text-white text-xs font-bold hover:bg-coral-hover transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                {showAddressForm ? 'Tutup Form' : 'Tambah Alamat'}
              </button>
            </div>

            {showAddressForm && (
              <form
                onSubmit={handleAddAddress}
                className="p-5 rounded-xl bg-pearl border border-abyss/15 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Nama Penerima"
                    value={addrForm.recipientName}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, recipientName: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl-surface"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Nomor WhatsApp"
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl-surface"
                  />
                  <select
                    value={addrForm.province}
                    onChange={(e) => {
                      const prov = e.target.value;
                      const defaultCity =
                        prov === 'DKI Jakarta'
                          ? 'Jakarta Selatan'
                          : prov === 'Jawa Barat'
                          ? 'Bandung'
                          : prov === 'Jawa Timur'
                          ? 'Surabaya'
                          : 'Yogyakarta';
                      setAddrForm({ ...addrForm, province: prov, city: defaultCity });
                    }}
                    className="px-3 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl-surface"
                  >
                    <option value="DKI Jakarta">DKI Jakarta</option>
                    <option value="Jawa Barat">Jawa Barat</option>
                    <option value="Jawa Timur">Jawa Timur</option>
                    <option value="DI Yogyakarta">DI Yogyakarta</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Kota / Kabupaten"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl-surface"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Kecamatan"
                    value={addrForm.district}
                    onChange={(e) => setAddrForm({ ...addrForm, district: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl-surface"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Kelurahan / Kode Pos"
                    value={addrForm.subDistrict}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, subDistrict: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl-surface"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Kode Pos"
                    value={addrForm.postalCode}
                    onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl-surface"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Alamat Lengkap (Jalan, No. Rumah, Patokan)"
                    value={addrForm.fullAddress}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, fullAddress: e.target.value })
                    }
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl-surface"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-abyss cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addrForm.isDefault}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, isDefault: e.target.checked })
                    }
                    className="accent-coral"
                  />
                  Jadikan alamat utama saat checkout
                </label>
                <button
                  type="submit"
                  disabled={savingAddress}
                  className="px-5 py-2.5 rounded-xl bg-abyss text-white text-xs font-bold hover:bg-coral transition-colors disabled:opacity-50"
                >
                  {savingAddress ? 'Menyimpan Alamat...' : 'Simpan Alamat'}
                </button>
              </form>
            )}

            {loadingAddresses ? (
              <div className="py-10 text-center text-xs text-abyss-muted animate-pulse">
                Memuat buku alamat...
              </div>
            ) : addresses.length === 0 ? (
              <div className="p-8 rounded-xl bg-pearl border border-abyss/15 text-center space-y-1">
                <div className="text-sm font-bold text-abyss">Belum ada alamat tersimpan</div>
                <p className="text-xs text-abyss-muted">
                  Tambahkan alamat agar tidak perlu mengetik ulang saat memesan ikan.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-4 rounded-xl bg-pearl border border-abyss/15 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-sm text-abyss">
                          {addr.recipientName}
                        </span>
                        <span className="text-xs text-abyss-muted">• {addr.phone}</span>
                        {addr.isDefault && (
                          <span className="px-2 py-0.5 rounded bg-abyss text-white text-[10px] font-bold">
                            Utama
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-abyss-muted leading-relaxed">
                        {addr.fullAddress}, {addr.subDistrict}, {addr.district}, {addr.city},{' '}
                        {addr.province} {addr.postalCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="p-2 text-abyss-muted hover:text-coral transition-colors shrink-0"
                      title="Hapus Alamat"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
