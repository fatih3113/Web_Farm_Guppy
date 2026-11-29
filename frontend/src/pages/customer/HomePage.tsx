import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import { ProductCard } from '../../components/ProductCard';
import { Product } from '../../types';
import api from '../../services/api';
import {
  ShieldCheck,
  PackageCheck,
  HeartPulse,
  Award,
  ArrowRight,
  Fish,
  Sparkles,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get('/products', { params: { limit: 4 } });
        setFeaturedProducts(res.data.items || []);
      } catch (err) {
        console.error('Failed to load featured products', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-aquatic-bg">
      <CustomerNavbar />

      {/* Hero Section — Editorial Art Direction */}
      <section className="relative overflow-hidden bg-white border-b border-aquatic-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Narrative */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-aquatic-sand border border-aquatic-border text-xs font-semibold text-aquatic-ocean">
                <Sparkles className="w-3.5 h-3.5 text-aquatic-accent" />
                <span>Indukan Guppy Murni & Strain Grade Kontes</span>
              </div>

              <h1 className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl text-aquatic-navy tracking-tight leading-[1.15]">
                Koleksi Strain Guppy Pilihan dengan Standar Perawatan Tertinggi.
              </h1>

              <p className="text-base sm:text-lg text-aquatic-muted max-w-xl leading-relaxed">
                GuppyHub menghadirkan spesimen ikan Guppy berkualitas tinggi dari galur murni pilihan.
                Setiap ekor melewati masa karantina ketat, dikemas khusus dengan oksigen bergaransi hidup,
                dan didukung teknologi diagnosa visual AI.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-4">
                <Link
                  to="/catalog"
                  className="px-6 py-3.5 rounded-xl bg-aquatic-navy text-white font-heading font-semibold text-sm hover:bg-aquatic-ocean transition-all shadow-md flex items-center gap-2"
                >
                  Jelajahi Katalog Ikan
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/ai-health"
                  className="px-6 py-3.5 rounded-xl border border-aquatic-border text-aquatic-navy font-heading font-semibold text-sm hover:bg-aquatic-sand transition-all flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-aquatic-accent" />
                  Cek Kesehatan AI
                </Link>
              </div>

              {/* Trust Metric Badges */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-aquatic-border max-w-lg">
                <div>
                  <div className="font-heading font-extrabold text-2xl text-aquatic-navy">100%</div>
                  <div className="text-xs text-aquatic-muted mt-0.5">Garansi Ikan Hidup (DOA)</div>
                </div>
                <div>
                  <div className="font-heading font-extrabold text-2xl text-aquatic-navy">7 Hari</div>
                  <div className="text-xs text-aquatic-muted mt-0.5">Karantina & Aklimatisasi</div>
                </div>
                <div>
                  <div className="font-heading font-extrabold text-2xl text-aquatic-navy">Pure Line</div>
                  <div className="text-xs text-aquatic-muted mt-0.5">Genetik Terpelihara</div>
                </div>
              </div>
            </div>

            {/* Right Hero Image Frame */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/5] bg-aquatic-navy">
                <img
                  src="https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=1000&q=85"
                  alt="Albino Full Red Guppy Showcase"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-aquatic-navy/80 via-transparent to-transparent flex flex-col justify-end p-8 text-white">
                  <span className="text-xs font-semibold text-aquatic-accent tracking-widest uppercase">
                    Featured Strain
                  </span>
                  <h3 className="font-heading font-bold text-xl mt-1">
                    Albino Full Red (AFR) Champion Line
                  </h3>
                  <p className="text-xs text-slate-200 mt-1">
                    Gradasi warna merah merata, dorsal tegak, dan sirip ekor delta simetris.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars Section */}
      <section className="py-16 bg-aquatic-bg border-b border-aquatic-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-aquatic-border space-y-3">
              <div className="w-12 h-12 rounded-xl bg-aquatic-sand flex items-center justify-center text-aquatic-ocean">
                <PackageCheck className="w-6 h-6 text-aquatic-accent" />
              </div>
              <h3 className="font-heading font-bold text-lg text-aquatic-navy">
                Pengiriman Ikan Hidup Khusus
              </h3>
              <p className="text-sm text-aquatic-muted leading-relaxed">
                Dikemas menggunakan box styrofoam padat beroksigen murni dengan validasi waktu transit kota tujuan demi keselamatan fauna.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-aquatic-border space-y-3">
              <div className="w-12 h-12 rounded-xl bg-aquatic-sand flex items-center justify-center text-aquatic-ocean">
                <HeartPulse className="w-6 h-6 text-aquatic-accent" />
              </div>
              <h3 className="font-heading font-bold text-lg text-aquatic-navy">
                AI Health Screening
              </h3>
              <p className="text-sm text-aquatic-muted leading-relaxed">
                Layanan computer vision untuk membantu mendeteksi indikasi visual penyakit seperti Fin Rot, Ich, dan jamur pada ikan Anda.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-aquatic-border space-y-3">
              <div className="w-12 h-12 rounded-xl bg-aquatic-sand flex items-center justify-center text-aquatic-ocean">
                <Award className="w-6 h-6 text-aquatic-accent" />
              </div>
              <h3 className="font-heading font-bold text-lg text-aquatic-navy">
                Spesimen Pilihan Farm
              </h3>
              <p className="text-sm text-aquatic-muted leading-relaxed">
                Tersedia pilihan pair, trio, maupun individu unik yang difoto secara asli tanpa manipulasi warna yang menyesatkan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collection Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-aquatic-ocean">
                Katalog Unggulan
              </span>
              <h2 className="font-heading font-extrabold text-3xl text-aquatic-navy mt-1">
                Koleksi Strain Guppy Terbaru
              </h2>
            </div>
            <Link
              to="/catalog"
              className="mt-4 md:mt-0 text-sm font-semibold text-aquatic-ocean hover:text-aquatic-navy flex items-center gap-1.5 transition-colors"
            >
              Lihat Semua Koleksi
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-80 bg-aquatic-sand rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* AI Guppy Health Teaser Banner */}
      <section className="py-16 bg-aquatic-navy text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-aquatic-navy via-aquatic-ocean/40 to-aquatic-navy border border-aquatic-ocean/30 p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <span className="px-3 py-1 rounded-full bg-aquatic-accent/20 text-aquatic-accent text-xs font-semibold uppercase tracking-wider">
                Fitur Kesehatan Digital
              </span>
              <h3 className="font-heading font-extrabold text-2xl sm:text-3xl tracking-tight">
                Deteksi Dini Kesehatan Ikan Guppy Anda dengan AI
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Cukup unggah foto ikan Guppy Anda. Algoritma computer vision kami akan memeriksa indikasi visual Fin Rot, White Spot, atau infeksi sirip dan memberikan saran pertolongan pertama secara cepat.
              </p>
            </div>
            <Link
              to="/ai-health"
              className="px-6 py-3.5 rounded-xl bg-aquatic-accent text-aquatic-navy font-heading font-bold text-sm hover:bg-white transition-all shadow-lg whitespace-nowrap"
            >
              Coba Pemeriksaan AI Sekarang
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-aquatic-navy text-slate-400 border-t border-slate-800 text-xs py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-heading font-bold text-lg">
              <Fish className="w-5 h-5 text-aquatic-accent" />
              GuppyHub
            </div>
            <p className="text-slate-400 leading-relaxed">
              Platform e-commerce dan manajemen bisnis ikan hias Guppy terpercaya di Indonesia.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Navigasi</h4>
            <ul className="space-y-2">
              <li><Link to="/catalog" className="hover:text-white transition-colors">Katalog Ikan</Link></li>
              <li><Link to="/ai-health" className="hover:text-white transition-colors">AI Health Detection</Link></li>
              <li><Link to="/guppy-care" className="hover:text-white transition-colors">Panduan Perawatan</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Garansi & Pengiriman</h4>
            <ul className="space-y-2">
              <li>Garansi 100% Dead on Arrival (DOA)</li>
              <li>Pengemasan Oksigen Medis Murni</li>
              <li>Validasi Ekspedisi Khusus Hewan</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Hubungi Farm</h4>
            <p className="leading-relaxed">
              WhatsApp Support: +62 812-3456-7890<br />
              Email: contact@guppyhub.id
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-slate-800 text-center text-slate-500">
          © {new Date().getFullYear()} GuppyHub. Hak Cipta Dilindungi Undang-Undang.
        </div>
      </footer>
    </div>
  );
};
