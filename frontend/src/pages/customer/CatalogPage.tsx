import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import { ProductCard } from '../../components/ProductCard';
import { Product } from '../../types';
import api from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

export const CatalogPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { fetchCartCount } = useCartStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [strainFilter, setStrainFilter] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [toastMsg, setToastMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  const fetchProducts = async (targetPage = page) => {
    setLoading(true);
    try {
      const res = await api.get('/products', {
        params: {
          search: search || undefined,
          categoryId: categoryId || undefined,
          strain: strainFilter || undefined,
          sortBy,
          page: targetPage,
          limit: 12,
        },
      });
      setProducts(res.data.items || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
      setTotalItems(res.data.pagination?.total || 0);
    } catch (err) {
      console.error('Failed to load catalog', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(page);
  }, [categoryId, strainFilter, sortBy, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (page !== 1) {
      setPage(1);
    } else {
      fetchProducts(1);
    }
  };

  const handleFilterChange = (setter: React.Dispatch<React.SetStateAction<string>>, value: string) => {
    setter(value);
    setPage(1);
  };

  const handleQuickAddToCart = async (productId: string) => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/catalog');
      return;
    }

    setToastMsg(null);
    try {
      await api.post('/cart/items', { productId, quantity: 1 });
      await fetchCartCount(true);
      setToastMsg({
        type: 'success',
        text: 'Ikan berhasil ditambahkan ke keranjang belanja.',
      });
    } catch (err: any) {
      setToastMsg({
        type: 'error',
        text: err.response?.data?.error || 'Gagal menambahkan ikan ke keranjang.',
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-pearl text-abyss">
      <CustomerNavbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* Catalog Header */}
        <div className="mb-8 pb-6 border-b border-abyss/15 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-coral mb-1">
              Koleksi Farm
            </div>
            <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-abyss tracking-tight">
              Katalog Ikan Guppy Pilihan
            </h1>
            <p className="text-sm text-abyss-muted mt-1">
              Temukan indukan galur murni, pair kontes, dan individu unik dengan standar karantina terjamin.
            </p>
          </div>
          {!loading && (
            <div className="text-xs font-bold text-abyss-muted">
              Menampilkan {products.length} dari {totalItems} spesimen
            </div>
          )}
        </div>

        {/* Inline Feedback Banner */}
        {toastMsg && (
          <div
            className={`mb-6 p-4 rounded-xl border text-xs font-bold flex items-center justify-between gap-3 ${
              toastMsg.type === 'success'
                ? 'bg-abyss text-white border-abyss'
                : 'bg-coral-soft text-coral border-coral/30'
            }`}
          >
            <div className="flex items-center gap-2">
              {toastMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-coral shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{toastMsg.text}</span>
            </div>
            {toastMsg.type === 'success' && (
              <Link
                to="/cart"
                className="px-3 py-1.5 rounded-lg bg-coral text-white hover:bg-coral-hover transition-colors whitespace-nowrap"
              >
                Lihat Keranjang
              </Link>
            )}
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="bg-pearl-surface p-4 rounded-2xl border border-abyss/15 mb-8 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-abyss-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari strain, nama ikan, atau varian..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-abyss/20 text-sm focus:outline-none focus:border-coral text-abyss bg-pearl"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-abyss text-white text-xs font-bold hover:bg-coral transition-colors"
            >
              Cari
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-3">
            {categories.length > 0 && (
              <select
                value={categoryId}
                onChange={(e) => handleFilterChange(setCategoryId, e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-abyss/20 text-xs font-bold text-abyss bg-pearl-surface focus:outline-none focus:border-coral"
              >
                <option value="">Semua Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            )}

            <select
              value={strainFilter}
              onChange={(e) => handleFilterChange(setStrainFilter, e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-abyss/20 text-xs font-bold text-abyss bg-pearl-surface focus:outline-none focus:border-coral"
            >
              <option value="">Semua Strain</option>
              <option value="Albino Full Red">Albino Full Red (AFR)</option>
              <option value="Blue Moscow">Blue Moscow</option>
              <option value="Dumbo Ear">Dumbo Ear Platinum</option>
              <option value="Blue Grass">Blue Grass</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as any);
                setPage(1);
              }}
              className="px-3.5 py-2.5 rounded-xl border border-abyss/20 text-xs font-bold text-abyss bg-pearl-surface focus:outline-none focus:border-coral"
            >
              <option value="newest">Terbaru</option>
              <option value="price_asc">Harga: Rendah ke Tinggi</option>
              <option value="price_desc">Harga: Tinggi ke Rendah</option>
            </select>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="h-80 bg-abyss-soft rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-pearl-surface rounded-2xl border border-abyss/15 p-8 space-y-3">
            <h3 className="font-heading font-bold text-lg text-abyss">Tidak ada ikan ditemukan</h3>
            <p className="text-xs text-abyss-muted">
              Coba gunakan kata kunci pencarian lain atau reset filter kategori.
            </p>
            {(search || categoryId || strainFilter) && (
              <button
                onClick={() => {
                  setSearch('');
                  setCategoryId('');
                  setStrainFilter('');
                  setPage(1);
                }}
                className="px-4 py-2 rounded-xl bg-coral text-white text-xs font-bold hover:bg-coral-hover transition-colors"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleQuickAddToCart}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3.5 py-2 rounded-xl border border-abyss/20 bg-pearl-surface text-xs font-bold text-abyss hover:border-abyss disabled:opacity-40 flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Sebelumnya
                </button>
                <span className="px-4 py-2 text-xs font-bold text-abyss">
                  Halaman {page} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3.5 py-2 rounded-xl border border-abyss/20 bg-pearl-surface text-xs font-bold text-abyss hover:border-abyss disabled:opacity-40 flex items-center gap-1"
                >
                  Berikutnya
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};
