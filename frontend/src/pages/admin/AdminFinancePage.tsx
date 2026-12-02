import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Fish,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

type TxType = 'INCOME' | 'EXPENSE';

interface Tx {
  id: string;
  type: TxType;
  category: string;
  amount: number;
  description: string;
  note?: string | null;
  transactionDate: string;
  createdBy?: string | null;
}

interface FormState {
  type: TxType;
  transactionDate: string;
  category: string;
  amount: string; // digit saja, diformat saat ditampilkan
  description: string;
  note: string;
}

const INCOME_CATEGORIES = [
  'Penjualan Langsung / Offline',
  'Penjualan Indukan',
  'Penjualan Bibit / Anakan',
  'Hadiah Lomba / Kontes',
  'Pemasukan Lainnya',
];

const EXPENSE_CATEGORIES = [
  'Pakan',
  'Obat & Vitamin',
  'Listrik & Air',
  'Peralatan & Aquarium',
  'Packing & Oksigen',
  'Ongkos Kirim',
  'Gaji / Upah',
  'Iklan & Promosi',
  'Sewa Tempat',
  'Pengeluaran Lainnya',
];

// ------------------------------------------------------------------ helpers

const rupiah = (n: number) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
const pad = (n: number) => String(n).padStart(2, '0');
const toDateStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const monthRange = (offset = 0): [string, string] => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const end = new Date(now.getFullYear(), now.getMonth() + offset + 1, 0);
  return [toDateStr(start), toDateStr(end)];
};

const formatDateId = (s: string) =>
  new Date(s + 'T00:00:00').toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const formatMonth = (m: string) =>
  new Date(m + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });

const compactNumber = (v: number) => {
  const abs = Math.abs(v);
  if (abs >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)}M`;
  if (abs >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}jt`;
  if (abs >= 1_000) return `${Math.round(v / 1_000)}rb`;
  return String(v);
};

const errorText = (err: any, fallback: string) => {
  const e = err?.response?.data?.error;
  if (Array.isArray(e)) return e.join(', ');
  return e || fallback;
};

const emptyForm = (): FormState => ({
  type: 'EXPENSE',
  transactionDate: toDateStr(new Date()),
  category: '',
  amount: '',
  description: '',
  note: '',
});

const PRESETS: Array<{ label: string; range: () => [string, string] }> = [
  { label: 'Bulan Ini', range: () => monthRange(0) },
  { label: 'Bulan Lalu', range: () => monthRange(-1) },
  { label: '3 Bulan', range: () => [monthRange(-2)[0], monthRange(0)[1]] },
  {
    label: 'Tahun Ini',
    range: () => {
      const y = new Date().getFullYear();
      return [`${y}-01-01`, `${y}-12-31`];
    },
  },
  { label: 'Semua', range: () => ['', ''] },
];

// ------------------------------------------------------------------ sub component

const CategoryBars: React.FC<{
  title: string;
  rows: Array<{ category: string; total: number }>;
  barClass: string;
}> = ({ title, rows, barClass }) => {
  const max = rows[0]?.total || 1;
  return (
    <div>
      <h4 className="text-[11px] font-bold uppercase text-slate-500 mb-3">{title}</h4>
      {rows.length === 0 ? (
        <p className="text-xs text-slate-400">Belum ada data.</p>
      ) : (
        <div className="space-y-2.5">
          {rows.slice(0, 6).map((r) => (
            <div key={r.category}>
              <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                <span className="truncate pr-2">{r.category}</span>
                <span className="font-semibold text-slate-900">{rupiah(r.total)}</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${barClass}`}
                  style={{ width: `${Math.max(4, (r.total / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ page

export const AdminFinancePage: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  // filter
  const [[startDate, endDate], setRange] = useState<[string, string]>(monthRange(0));
  const [activePreset, setActivePreset] = useState('Bulan Ini');
  const [typeFilter, setTypeFilter] = useState<'ALL' | TxType>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [includeOnline, setIncludeOnline] = useState(true);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  // data
  const [summary, setSummary] = useState<any>(null);
  const [list, setList] = useState<{
    items: Tx[];
    total: number;
    totalPages: number;
    totals: { income: number; expense: number };
  }>({ items: [], total: 0, totalPages: 1, totals: { income: 0, expense: 0 } });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') navigate('/login');
  }, [user, navigate]);

  // debounce pencarian
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const buildListParams = (extra: Record<string, any> = {}) => {
    const p: Record<string, any> = { ...extra };
    if (startDate) p.startDate = startDate;
    if (endDate) p.endDate = endDate;
    if (typeFilter !== 'ALL') p.type = typeFilter;
    if (search) p.search = search;
    return p;
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const summaryParams: Record<string, any> = { includeOnline: String(includeOnline) };
        if (startDate) summaryParams.startDate = startDate;
        if (endDate) summaryParams.endDate = endDate;

        const [sumRes, listRes] = await Promise.all([
          api.get('/finance/summary', { params: summaryParams }),
          api.get('/finance/transactions', { params: buildListParams({ page, limit: 15 }) }),
        ]);

        if (cancelled) return;
        setSummary(sumRes.data);
        setList(listRes.data);
      } catch (err: any) {
        if (!cancelled) setLoadError(errorText(err, 'Gagal memuat data keuangan.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate, typeFilter, search, includeOnline, page, reloadKey]);

  // ------------------------------------------------------------ actions

  const applyPreset = (label: string, range: () => [string, string]) => {
    setActivePreset(label);
    setRange(range());
    setPage(1);
  };

  const openCreate = (type: TxType = 'EXPENSE') => {
    setEditingId(null);
    setForm({ ...emptyForm(), type });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (tx: Tx) => {
    setEditingId(tx.id);
    setForm({
      type: tx.type,
      transactionDate: tx.transactionDate,
      category: tx.category,
      amount: String(Math.round(tx.amount)),
      description: tx.description,
      note: tx.note || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const amount = Number(form.amount);
    if (!form.transactionDate) return setFormError('Tanggal wajib diisi.');
    if (!form.category.trim()) return setFormError('Kategori wajib diisi.');
    if (!form.description.trim()) return setFormError('Keterangan wajib diisi.');
    if (!amount || amount <= 0) return setFormError('Jumlah harus lebih dari 0.');

    const payload = {
      type: form.type,
      transactionDate: form.transactionDate,
      category: form.category.trim(),
      amount,
      description: form.description.trim(),
      note: form.note.trim(),
    };

    setSaving(true);
    try {
      if (editingId) {
        await api.patch(`/finance/transactions/${editingId}`, payload);
      } else {
        await api.post('/finance/transactions', payload);
      }
      setModalOpen(false);
      setReloadKey((k) => k + 1);
    } catch (err: any) {
      setFormError(errorText(err, 'Gagal menyimpan transaksi.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tx: Tx) => {
    const ok = window.confirm(
      `Hapus transaksi "${tx.description}" sebesar ${rupiah(tx.amount)}? Tindakan ini tidak bisa dibatalkan.`,
    );
    if (!ok) return;
    try {
      await api.delete(`/finance/transactions/${tx.id}`);
      // jika item terakhir di halaman dihapus, mundur satu halaman
      if (list.items.length === 1 && page > 1) setPage(page - 1);
      else setReloadKey((k) => k + 1);
    } catch (err: any) {
      alert(errorText(err, 'Gagal menghapus transaksi.'));
    }
  };

  const exportCsv = async () => {
    try {
      const res = await api.get('/finance/transactions/export', { params: buildListParams() });
      const rows: Tx[] = res.data || [];
      const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const header = ['Tanggal', 'Jenis', 'Kategori', 'Keterangan', 'Catatan', 'Jumlah', 'Dicatat Oleh'];
      const lines = rows.map((r) =>
        [
          r.transactionDate,
          r.type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran',
          r.category,
          r.description,
          r.note,
          r.amount,
          r.createdBy,
        ]
          .map(esc)
          .join(','),
      );
      const csv = '\uFEFF' + [header.map(esc).join(','), ...lines].join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `keuangan-${startDate || 'awal'}_${endDate || 'sekarang'}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(errorText(err, 'Gagal mengekspor data.'));
    }
  };

  // ------------------------------------------------------------ derived

  const categorySuggestions = form.type === 'INCOME' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const net = summary?.netProfit ?? 0;
  const chartData = (summary?.monthly || []).map((m: any) => ({
    name: formatMonth(m.month),
    Pemasukan: m.income,
    Pengeluaran: m.expense,
  }));

  // ------------------------------------------------------------ render

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-aquatic-accent flex items-center justify-center">
              <Fish className="w-5 h-5 text-aquatic-navy" />
            </div>
            <div>
              <div className="font-heading font-extrabold text-sm">GuppyHub Admin</div>
              <div className="text-[10px] text-slate-400">Pencatatan Keuangan</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Link
              to="/admin"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Dashboard
            </Link>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-red-400 hover:bg-red-950/30 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Title + actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading font-extrabold text-2xl text-slate-900">
              Pemasukan & Pengeluaran
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Catat transaksi keuangan farm dan pantau laba rugi per periode.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={exportCsv}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-4 h-4" />
              Ekspor CSV
            </button>
            <button
              onClick={() => openCreate('INCOME')}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
            >
              <Plus className="w-4 h-4" />
              Pemasukan
            </button>
            <button
              onClick={() => openCreate('EXPENSE')}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
            >
              <Plus className="w-4 h-4" />
              Pengeluaran
            </button>
          </div>
        </div>

        {/* Filter */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => applyPreset(p.label, p.range)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors ${
                  activePreset === p.label
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">Dari tanggal</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setRange([e.target.value, endDate]);
                  setActivePreset('');
                  setPage(1);
                }}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-aquatic-accent"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">Sampai tanggal</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setRange([startDate, e.target.value]);
                  setActivePreset('');
                  setPage(1);
                }}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-aquatic-accent"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">Jenis (tabel)</span>
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value as 'ALL' | TxType);
                  setPage(1);
                }}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-aquatic-accent"
              >
                <option value="ALL">Semua transaksi</option>
                <option value="INCOME">Pemasukan saja</option>
                <option value="EXPENSE">Pengeluaran saja</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">Cari (tabel)</span>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Keterangan, kategori, catatan"
                  className="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-aquatic-accent"
                />
              </div>
            </label>
          </div>

          <label className="flex items-start gap-2 text-[11px] text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={includeOnline}
              onChange={(e) => setIncludeOnline(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              Sertakan pendapatan otomatis dari pesanan toko online (status dibayar sampai selesai,
              dihitung dari total pesanan termasuk ongkir dan packing). Matikan jika penjualan online
              sudah Anda catat manual agar tidak terhitung dua kali.
            </span>
          </label>
        </div>

        {loadError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-4">
            {loadError}
          </div>
        )}

        {/* Summary cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Total Pemasukan</div>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="font-heading font-extrabold text-xl text-emerald-700 mt-2">
              {rupiah(summary?.totalIncome || 0)}
            </div>
            {summary?.includeOnline && (
              <div className="text-[10px] text-slate-400 mt-1">
                Manual {rupiah(summary?.manualIncome || 0)} · Online {rupiah(summary?.onlineRevenue || 0)}
              </div>
            )}
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Total Pengeluaran</div>
              <TrendingDown className="w-4 h-4 text-rose-600" />
            </div>
            <div className="font-heading font-extrabold text-xl text-rose-700 mt-2">
              {rupiah(summary?.totalExpense || 0)}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">
                {net >= 0 ? 'Laba Bersih' : 'Rugi'}
              </div>
              <Wallet className="w-4 h-4 text-slate-500" />
            </div>
            <div
              className={`font-heading font-extrabold text-xl mt-2 ${
                net >= 0 ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {net < 0 ? '- ' : ''}
              {rupiah(Math.abs(net))}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Transaksi Tercatat</div>
            <div className="font-heading font-extrabold text-xl text-slate-900 mt-2">
              {summary?.transactionCount || 0}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">Hanya catatan manual</div>
          </div>
        </div>

        {/* Chart + category breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-heading font-bold text-sm text-slate-900 mb-4">
              Pemasukan vs Pengeluaran per Bulan
            </h3>
            {chartData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-xs text-slate-400">
                Belum ada data pada periode ini.
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={compactNumber} width={48} />
                    <Tooltip formatter={(v: number) => rupiah(v)} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="Pemasukan" fill="#059669" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Pengeluaran" fill="#E11D48" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-6">
            <CategoryBars
              title="Pemasukan per kategori"
              rows={summary?.incomeByCategory || []}
              barClass="bg-emerald-500"
            />
            <CategoryBars
              title="Pengeluaran per kategori"
              rows={summary?.expenseByCategory || []}
              barClass="bg-rose-500"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading font-bold text-sm text-slate-900">Riwayat Transaksi</h3>
            <div className="text-[11px] text-slate-500">
              Sesuai filter: pemasukan{' '}
              <span className="font-semibold text-emerald-700">{rupiah(list.totals.income)}</span> ·
              pengeluaran{' '}
              <span className="font-semibold text-rose-700">{rupiah(list.totals.expense)}</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-200">
                <tr>
                  <th className="p-4">Tanggal</th>
                  <th className="p-4">Jenis</th>
                  <th className="p-4">Kategori</th>
                  <th className="p-4">Keterangan</th>
                  <th className="p-4 text-right">Jumlah</th>
                  <th className="p-4">Dicatat Oleh</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && list.items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      Memuat data keuangan...
                    </td>
                  </tr>
                ) : list.items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      Belum ada transaksi pada filter ini. Klik "Pemasukan" atau "Pengeluaran" untuk mencatat.
                    </td>
                  </tr>
                ) : (
                  list.items.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50">
                      <td className="p-4 whitespace-nowrap">{formatDateId(tx.transactionDate)}</td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            tx.type === 'INCOME'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {tx.type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran'}
                        </span>
                      </td>
                      <td className="p-4">{tx.category}</td>
                      <td className="p-4 max-w-xs">
                        <div className="font-semibold text-slate-900">{tx.description}</div>
                        {tx.note && <div className="text-[10px] text-slate-400 mt-0.5">{tx.note}</div>}
                      </td>
                      <td
                        className={`p-4 text-right font-bold whitespace-nowrap ${
                          tx.type === 'INCOME' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {tx.type === 'INCOME' ? '+' : '-'} {rupiah(tx.amount)}
                      </td>
                      <td className="p-4">{tx.createdBy || '-'}</td>
                      <td className="p-4">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => openEdit(tx)}
                            title="Ubah"
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(tx)}
                            title="Hapus"
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
            <span>
              {list.total} transaksi · Halaman {page} dari {list.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 font-semibold disabled:opacity-40 hover:bg-slate-50"
              >
                Sebelumnya
              </button>
              <button
                disabled={page >= list.totalPages}
                onClick={() => setPage(page + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 font-semibold disabled:opacity-40 hover:bg-slate-50"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Modal tambah / ubah */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-heading font-bold text-sm text-slate-900">
                {editingId ? 'Ubah Transaksi' : 'Catat Transaksi Baru'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, type: 'INCOME' })}
                  className={`py-2.5 rounded-xl font-semibold border transition-colors ${
                    form.type === 'INCOME'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Pemasukan
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, type: 'EXPENSE' })}
                  className={`py-2.5 rounded-xl font-semibold border transition-colors ${
                    form.type === 'EXPENSE'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Pengeluaran
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Tanggal</span>
                  <input
                    type="date"
                    value={form.transactionDate}
                    onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-aquatic-accent"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Jumlah (Rp)</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={form.amount ? Number(form.amount).toLocaleString('id-ID') : ''}
                    onChange={(e) => setForm({ ...form, amount: e.target.value.replace(/\D/g, '') })}
                    placeholder="0"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-aquatic-accent"
                  />
                </label>
              </div>

              <label className="space-y-1 block">
                <span className="text-[10px] font-bold uppercase text-slate-400">Kategori</span>
                <input
                  type="text"
                  list="finance-category-list"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Pilih dari daftar atau ketik sendiri"
                  maxLength={60}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-aquatic-accent"
                />
                <datalist id="finance-category-list">
                  {categorySuggestions.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </label>

              <label className="space-y-1 block">
                <span className="text-[10px] font-bold uppercase text-slate-400">Keterangan</span>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Contoh: Beli pakan artemia 5 kaleng"
                  maxLength={200}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-aquatic-accent"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[10px] font-bold uppercase text-slate-400">Catatan (opsional)</span>
                <textarea
                  rows={2}
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  maxLength={1000}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-aquatic-accent"
                />
              </label>

              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3">{formError}</div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Transaksi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFinancePage;