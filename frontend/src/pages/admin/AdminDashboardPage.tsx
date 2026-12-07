import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { GuppyLogo } from '../../components/GuppyLogo';
import api from '../../services/api';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Share2,
  PenTool,
  LogOut,
  Calendar,
  Wallet,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'products' | 'customers' | 'social'>('overview');

  // Lists
  const [allOrders, setAllOrders] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [socialPosts, setSocialPosts] = useState<any[]>([]);
  const [socialAnalytics, setSocialAnalytics] = useState<any>(null);

  // AI Content Generator state
  const [generatingCaption, setGeneratingCaption] = useState(false);
  const [topic, setTopic] = useState('Albino Full Red (AFR)');
  const [tone, setTone] = useState<'promo_exclusive' | 'educational' | 'contest_breeder'>('promo_exclusive');
  const [generatedResult, setGeneratedResult] = useState<any>(null);

  // New post schedule state
  const [selectedPlatform, setSelectedPlatform] = useState<'INSTAGRAM' | 'FACEBOOK' | 'TIKTOK'>('INSTAGRAM');
  const [scheduleTime, setScheduleTime] = useState('');
  const [postCaption, setPostCaption] = useState('');
  const [postHashtags, setPostHashtags] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      navigate('/login');
      return;
    }

    const fetchAdminData = async () => {
      try {
        const [dashRes, ordersRes, productsRes, customersRes, postsRes, analyticsRes] = await Promise.all([
          api.get('/admin/dashboard'),
          api.get('/orders'),
          api.get('/products', { params: { limit: 50 } }),
          api.get('/admin/customers'),
          api.get('/social/posts'),
          api.get('/social/analytics'),
        ]);

        setSummary(dashRes.data);
        setAllOrders(ordersRes.data || []);
        setAllProducts(productsRes.data.items || []);
        setCustomers(customersRes.data || []);
        setSocialPosts(postsRes.data || []);
        setSocialAnalytics(analyticsRes.data || null);
      } catch (err) {
        console.error('Failed to load admin dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, [user]);

  const handleGenerateCaption = async () => {
    setGeneratingCaption(true);
    try {
      const res = await api.post('/social/posts/generate-caption', {
        strainOrTopic: topic,
        tone,
      });
      setGeneratedResult(res.data);
      setPostCaption(res.data.generatedCaption);
      setPostHashtags(res.data.suggestedHashtags);
    } catch (err) {
      alert('Gagal menghasilkan caption');
    } finally {
      setGeneratingCaption(false);
    }
  };

  const handleSaveSocialPost = async () => {
    if (!postCaption) {
      alert('Tulis caption terlebih dahulu');
      return;
    }

    try {
      await api.post('/social/posts', {
        platform: selectedPlatform,
        caption: postCaption,
        hashtags: postHashtags,
        scheduledTime: scheduleTime ? new Date(scheduleTime).toISOString() : undefined,
      });

      const updatedPosts = await api.get('/social/posts');
      setSocialPosts(updatedPosts.data || []);
      alert('Postingan / Jadwal berhasil disimpan!');
      setPostCaption('');
      setPostHashtags('');
      setScheduleTime('');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menyimpan postingan');
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      const ordersRes = await api.get('/orders');
      setAllOrders(ordersRes.data || []);
      alert('Status pesanan berhasil diperbarui.');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal mengubah status pesanan.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-abyss flex items-center justify-center text-white text-xs font-bold tracking-wider uppercase">
        Memuat Dashboard Operasional GuppyHub...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pearl flex text-abyss">
      {/* Sidebar Navigation — Abyssal Navy */}
      <aside className="w-64 bg-abyss text-white/80 flex flex-col justify-between p-4 border-r border-white/10 shrink-0">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2 py-2 border-b border-white/10 pb-4">
            <GuppyLogo className="w-9 h-7 shrink-0" variant="light" />
            <div>
              <div className="font-heading font-extrabold text-sm text-white">
                Guppy<span className="text-coral">Hub</span> Admin
              </div>
              <div className="text-[10px] text-white/55 uppercase tracking-wider">
                Farm &amp; Commerce Ops
              </div>
            </div>
          </div>

          <nav className="space-y-1 text-xs">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold transition-colors ${
                activeTab === 'overview'
                  ? 'bg-coral text-white'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              Ringkasan Bisnis
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold transition-colors ${
                activeTab === 'orders'
                  ? 'bg-coral text-white'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              Kelola Pesanan
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold transition-colors ${
                activeTab === 'products'
                  ? 'bg-coral text-white'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Package className="w-4 h-4 shrink-0" />
              Katalog &amp; Stok Ikan
            </button>

            <button
              onClick={() => setActiveTab('social')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold transition-colors ${
                activeTab === 'social'
                  ? 'bg-coral text-white'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Share2 className="w-4 h-4 shrink-0" />
              Social Media &amp; Konten
            </button>

            <button
              onClick={() => setActiveTab('customers')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold transition-colors ${
                activeTab === 'customers'
                  ? 'bg-coral text-white'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              Data Pelanggan
            </button>

            <Link
              to="/admin/finance"
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold text-white/75 hover:bg-white/10 hover:text-white transition-colors"
            >
              <Wallet className="w-4 h-4 shrink-0" />
              Keuangan
            </Link>
          </nav>
        </div>

        <div className="pt-4 border-t border-white/10 space-y-1.5">
          <Link
            to="/"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            Lihat Website Toko
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-coral hover:bg-white/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="pb-4 border-b border-abyss/15">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-coral">
                Operasional Farm
              </div>
              <h1 className="font-heading font-extrabold text-2xl text-abyss mt-1">
                Ringkasan Operasional Toko
              </h1>
              <p className="text-xs text-abyss-muted mt-1">
                Data penjualan, stok spesimen Guppy, dan pesanan real-time dari database.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-pearl-surface p-5 rounded-2xl border border-abyss/15 border-t-4 border-t-coral">
                <div className="text-[11px] font-bold text-abyss-muted uppercase tracking-wider">
                  Total Pendapatan Terverifikasi
                </div>
                <div className="font-heading font-extrabold text-xl text-abyss mt-2">
                  Rp {Number(summary?.revenue || 0).toLocaleString('id-ID')}
                </div>
              </div>

              <div className="bg-pearl-surface p-5 rounded-2xl border border-abyss/15 border-t-4 border-t-abyss">
                <div className="text-[11px] font-bold text-abyss-muted uppercase tracking-wider">
                  Total Transaksi Pesanan
                </div>
                <div className="font-heading font-extrabold text-xl text-abyss mt-2">
                  {summary?.orders?.total || 0} Pesanan
                </div>
              </div>

              <div className="bg-pearl-surface p-5 rounded-2xl border border-abyss/15 border-t-4 border-t-abyss">
                <div className="text-[11px] font-bold text-abyss-muted uppercase tracking-wider">
                  Stok Ikan Aktif Tersedia
                </div>
                <div className="font-heading font-extrabold text-xl text-abyss mt-2">
                  {summary?.products?.totalStock || 0} Ekor/Pair
                </div>
              </div>

              <div className="bg-pearl-surface p-5 rounded-2xl border border-abyss/15 border-t-4 border-t-abyss">
                <div className="text-[11px] font-bold text-abyss-muted uppercase tracking-wider">
                  Total Pelanggan Terdaftar
                </div>
                <div className="font-heading font-extrabold text-xl text-abyss mt-2">
                  {summary?.customers || 0} Orang
                </div>
              </div>
            </div>

            {/* Recent Orders Table */}
            <div className="bg-pearl-surface rounded-2xl border border-abyss/15 overflow-hidden">
              <div className="p-5 border-b border-abyss/15 flex justify-between items-center">
                <h3 className="font-heading font-bold text-sm text-abyss">
                  Aktivitas Pesanan Terbaru
                </h3>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-bold text-coral hover:underline"
                >
                  Lihat Semua Pesanan
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-abyss-muted">
                  <thead className="bg-pearl text-[10px] uppercase font-bold text-abyss border-b border-abyss/15">
                    <tr>
                      <th className="p-4">No. Pesanan</th>
                      <th className="p-4">Nama Pelanggan</th>
                      <th className="p-4">Total Biaya</th>
                      <th className="p-4">Status Pesanan</th>
                      <th className="p-4">Waktu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-abyss/10">
                    {summary?.recentOrders?.map((ord: any) => (
                      <tr key={ord.id} className="hover:bg-pearl/60">
                        <td className="p-4 font-bold text-abyss">{ord.orderNumber}</td>
                        <td className="p-4">{ord.customerName}</td>
                        <td className="p-4 font-bold text-abyss">
                          Rp {ord.totalAmount.toLocaleString('id-ID')}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                              ord.status === 'PAID' || ord.status === 'DELIVERED'
                                ? 'bg-abyss text-white'
                                : ord.status === 'PENDING_PAYMENT'
                                ? 'bg-coral-soft text-coral border border-coral/30'
                                : 'bg-abyss-soft text-abyss'
                            }`}
                          >
                            {ord.status}
                          </span>
                        </td>
                        <td className="p-4 text-abyss-muted">
                          {new Date(ord.createdAt).toLocaleDateString('id-ID')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Social Media & Marketing Assistant Tab */}
        {activeTab === 'social' && (
          <div className="space-y-8">
            <div className="pb-4 border-b border-abyss/15">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-coral">
                Pemasaran &amp; Konten
              </div>
              <h1 className="font-heading font-extrabold text-2xl text-abyss mt-1">
                Social Media &amp; AI Copywriting
              </h1>
              <p className="text-xs text-abyss-muted mt-1">
                Buat materi promosi strain Guppy dengan AI Copywriting dan jadwalkan publikasi ke Instagram, Facebook, dan TikTok.
              </p>
            </div>

            {/* AI Copywriting Assistant Card */}
            <div className="bg-pearl-surface rounded-2xl border border-abyss/15 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <PenTool className="w-5 h-5 text-coral" />
                <h3 className="font-heading font-bold text-base text-abyss">
                  AI Copywriting Generator
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-abyss mb-1">
                    Nama Strain / Topik
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl focus:outline-none focus:border-coral"
                    placeholder="Contoh: Albino Full Red / Tips Perawatan"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-abyss mb-1">
                    Gaya Bahasa / Sudut Pandang
                  </label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value as any)}
                    className="w-full px-3.5 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl focus:outline-none focus:border-coral"
                  >
                    <option value="promo_exclusive">Promo Stok Eksklusif (Hobbyist)</option>
                    <option value="educational">Edukasi Perawatan &amp; Parameter Air</option>
                    <option value="contest_breeder">Spesifikasi Calon Indukan Kontes</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleGenerateCaption}
                disabled={generatingCaption}
                className="px-5 py-2.5 rounded-xl bg-abyss text-white text-xs font-bold hover:bg-coral transition-colors flex items-center gap-2"
              >
                <PenTool className="w-4 h-4" />
                {generatingCaption ? 'Menyusun Konten...' : 'Buat Draf Caption'}
              </button>
            </div>

            {/* Post Scheduler Form */}
            <div className="bg-pearl-surface rounded-2xl border border-abyss/15 p-6 space-y-4">
              <h3 className="font-heading font-bold text-base text-abyss">
                Buat / Jadwalkan Postingan
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-abyss mb-1">Pilih Platform</label>
                  <select
                    value={selectedPlatform}
                    onChange={(e) => setSelectedPlatform(e.target.value as any)}
                    className="w-full px-3.5 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl"
                  >
                    <option value="INSTAGRAM">Instagram</option>
                    <option value="FACEBOOK">Facebook Page</option>
                    <option value="TIKTOK">TikTok</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-abyss mb-1">
                    Waktu Publikasi (Opsional untuk Jadwal)
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-abyss mb-1">Teks Caption</label>
                <textarea
                  rows={4}
                  value={postCaption}
                  onChange={(e) => setPostCaption(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl focus:outline-none focus:border-coral"
                  placeholder="Tulis caption atau gunakan hasil generate AI di atas..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-abyss mb-1">Hashtag</label>
                <input
                  type="text"
                  value={postHashtags}
                  onChange={(e) => setPostHashtags(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-abyss/20 text-xs bg-pearl focus:outline-none focus:border-coral"
                  placeholder="#GuppyHub #GuppyIndonesia"
                />
              </div>

              <button
                onClick={handleSaveSocialPost}
                className="px-6 py-2.5 rounded-xl bg-coral text-white text-xs font-bold hover:bg-coral-hover transition-colors flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                {scheduleTime ? 'Simpan Jadwal Postingan' : 'Simpan sebagai Draf'}
              </button>
            </div>

            {/* List of Scheduled & Created Posts */}
            <div className="bg-pearl-surface rounded-2xl border border-abyss/15 overflow-hidden">
              <div className="p-4 border-b border-abyss/15">
                <h3 className="font-heading font-bold text-sm text-abyss">
                  Riwayat &amp; Jadwal Konten
                </h3>
              </div>
              <table className="w-full text-left text-xs text-abyss-muted">
                <thead className="bg-pearl text-[10px] uppercase font-bold text-abyss border-b border-abyss/15">
                  <tr>
                    <th className="p-4">Platform</th>
                    <th className="p-4">Caption Preview</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Waktu Terjadwal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-abyss/10">
                  {socialPosts.map((post) => (
                    <tr key={post.id} className="hover:bg-pearl/60">
                      <td className="p-4 font-bold text-abyss">{post.platform}</td>
                      <td className="p-4 max-w-xs truncate">{post.caption}</td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                            post.status === 'PUBLISHED'
                              ? 'bg-abyss text-white'
                              : post.status === 'SCHEDULED'
                              ? 'bg-coral-soft text-coral border border-coral/30'
                              : 'bg-abyss-soft text-abyss'
                          }`}
                        >
                          {post.status}
                        </span>
                      </td>
                      <td className="p-4 text-abyss-muted">
                        {post.scheduledTime ? new Date(post.scheduledTime).toLocaleString('id-ID') : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="pb-4 border-b border-abyss/15">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-coral">
                Transaksi &amp; Pengiriman
              </div>
              <h1 className="font-heading font-extrabold text-2xl text-abyss mt-1">
                Manajemen Pesanan Toko
              </h1>
              <p className="text-xs text-abyss-muted mt-1">
                Ubah status pesanan dan pantau pengiriman ikan hidup.
              </p>
            </div>

            <div className="bg-pearl-surface rounded-2xl border border-abyss/15 overflow-hidden">
              <table className="w-full text-left text-xs text-abyss-muted">
                <thead className="bg-pearl text-[10px] uppercase font-bold text-abyss border-b border-abyss/15">
                  <tr>
                    <th className="p-4">Pesanan</th>
                    <th className="p-4">Pelanggan &amp; Alamat</th>
                    <th className="p-4">Ikan Dipesan</th>
                    <th className="p-4">Total Biaya</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-abyss/10">
                  {allOrders.map((ord: any) => (
                    <tr key={ord.id} className="hover:bg-pearl/60">
                      <td className="p-4">
                        <div className="font-bold text-abyss">{ord.orderNumber}</div>
                        <div className="text-[10px] text-abyss-muted">
                          {new Date(ord.createdAt).toLocaleDateString('id-ID')}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-abyss">{ord.address?.recipientName}</div>
                        <div className="text-[11px] text-abyss-muted">
                          {ord.address?.city}, {ord.address?.province}
                        </div>
                        <div className="text-[10px] text-abyss-muted">{ord.address?.phone}</div>
                      </td>
                      <td className="p-4">
                        {ord.items?.map((item: any) => (
                          <div key={item.id} className="text-[11px] text-abyss">
                            {item.quantity}x {item.productName}
                          </div>
                        ))}
                      </td>
                      <td className="p-4 font-bold text-abyss">
                        Rp {Number(ord.totalAmount).toLocaleString('id-ID')}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                            ord.status === 'PAID' || ord.status === 'DELIVERED'
                              ? 'bg-abyss text-white'
                              : ord.status === 'PENDING_PAYMENT' || ord.status === 'CANCELLED'
                              ? 'bg-coral-soft text-coral border border-coral/30'
                              : 'bg-abyss-soft text-abyss'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <select
                          value={ord.status}
                          onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border border-abyss/20 text-xs bg-pearl text-abyss font-semibold focus:outline-none focus:border-coral"
                        >
                          <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
                          <option value="PAID">PAID</option>
                          <option value="PROCESSING">PROCESSING</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="pb-4 border-b border-abyss/15">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-coral">
                Inventori Spesimen
              </div>
              <h1 className="font-heading font-extrabold text-2xl text-abyss mt-1">
                Katalog Produk &amp; Stok
              </h1>
              <p className="text-xs text-abyss-muted mt-1">
                Daftar indukan dan strain ikan Guppy yang aktif dijual.
              </p>
            </div>

            <div className="bg-pearl-surface rounded-2xl border border-abyss/15 overflow-hidden">
              <table className="w-full text-left text-xs text-abyss-muted">
                <thead className="bg-pearl text-[10px] uppercase font-bold text-abyss border-b border-abyss/15">
                  <tr>
                    <th className="p-4">Nama Ikan</th>
                    <th className="p-4">Strain</th>
                    <th className="p-4">Format</th>
                    <th className="p-4">Harga</th>
                    <th className="p-4">Stok</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-abyss/10">
                  {allProducts.map((prod: any) => (
                    <tr key={prod.id} className="hover:bg-pearl/60">
                      <td className="p-4 font-bold text-abyss">{prod.name}</td>
                      <td className="p-4">{prod.strain}</td>
                      <td className="p-4">{prod.gender || 'Show Pair'}</td>
                      <td className="p-4 font-bold text-abyss">
                        Rp {Number(prod.price).toLocaleString('id-ID')}
                      </td>
                      <td className="p-4">
                        <span className={`font-bold ${prod.stock <= 2 ? 'text-coral' : 'text-abyss'}`}>
                          {prod.stock}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase bg-abyss text-white">
                          Aktif
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Customers Tab */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="pb-4 border-b border-abyss/15">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-coral">
                Komunitas Pembeli
              </div>
              <h1 className="font-heading font-extrabold text-2xl text-abyss mt-1">
                Daftar Pelanggan
              </h1>
              <p className="text-xs text-abyss-muted mt-1">
                Pelanggan terdaftar dan riwayat interaksi mereka.
              </p>
            </div>

            <div className="bg-pearl-surface rounded-2xl border border-abyss/15 overflow-hidden">
              <table className="w-full text-left text-xs text-abyss-muted">
                <thead className="bg-pearl text-[10px] uppercase font-bold text-abyss border-b border-abyss/15">
                  <tr>
                    <th className="p-4">Nama Pelanggan</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">No. WhatsApp</th>
                    <th className="p-4">Total Pesanan</th>
                    <th className="p-4">Pemeriksaan AI</th>
                    <th className="p-4">Terdaftar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-abyss/10">
                  {customers.map((c: any) => (
                    <tr key={c.id} className="hover:bg-pearl/60">
                      <td className="p-4 font-bold text-abyss">{c.fullName}</td>
                      <td className="p-4">{c.email}</td>
                      <td className="p-4">{c.phoneNumber || '-'}</td>
                      <td className="p-4 font-bold text-abyss">{c._count?.orders || 0}</td>
                      <td className="p-4 font-bold text-abyss">{c._count?.aiAnalyses || 0}</td>
                      <td className="p-4 text-abyss-muted">
                        {new Date(c.createdAt).toLocaleDateString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
