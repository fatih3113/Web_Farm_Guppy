import React, { useEffect, useState } from 'react';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import { ProductCard } from '../../components/ProductCard';
import { Product } from '../../types';
import api from '../../services/api';
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

export const CatalogPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [strainFilter, setStrainFilter] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products', {
        params: {
          search: search || undefined,
          strain: strainFilter || undefined,
          sortBy,
          limit: 20,
        },
      });
      setProducts(res.data.items || []);
    } catch (err) {
      console.error('Failed to load catalog', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [strainFilter, sortBy]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="min-h-screen flex flex-col bg-aquatic-bg">
      <CustomerNavbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* Catalog Header */}
        <div className="mb-8">
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-aquatic-navy tracking-tight">
            Katalog Ikan Guppy Pilihan
          </h1>
          <p className="text-sm text-aquatic-muted mt-1">
            Temukan indukan galur murni, pair kontes, dan individu unik dengan standar karantina terjamin.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white p-4 rounded-2xl border border-aquatic-border mb-8 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-aquatic-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari strain, nama ikan, atau varian..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-aquatic-border text-sm focus:outline-none focus:border-aquatic-ocean text-aquatic-navy"
            />
          </form>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Strain Filter */}
            <select
              value={strainFilter}
              onChange={(e) => setStrainFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-aquatic-border text-xs font-medium text-aquatic-navy bg-white focus:outline-none focus:border-aquatic-ocean"
            >
              <option value="">Semua Strain</option>
              <option value="Albino Full Red">Albino Full Red (AFR)</option>
              <option value="Blue Moscow">Blue Moscow</option>
              <option value="Dumbo Ear">Dumbo Ear Platinum</option>
              <option value="Blue Grass">Blue Grass</option>
            </select>

            {/* Sorting */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2.5 rounded-xl border border-aquatic-border text-xs font-medium text-aquatic-navy bg-white focus:outline-none focus:border-aquatic-ocean"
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
              <div key={n} className="h-80 bg-aquatic-sand rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-aquatic-border p-8">
            <h3 className="font-heading font-bold text-lg text-aquatic-navy">Tidak ada ikan ditemukan</h3>
            <p className="text-xs text-aquatic-muted mt-1">
              Coba gunakan kata kunci pencarian lain atau reset filter kategori.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
