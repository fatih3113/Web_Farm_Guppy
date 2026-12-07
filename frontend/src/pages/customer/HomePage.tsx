import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import { ProductCard } from '../../components/ProductCard';
import { GuppyLogo } from '../../components/GuppyLogo';
import { Product } from '../../types';
import api from '../../services/api';
import { ArrowRight, ShieldCheck, Thermometer, Droplets, Activity } from 'lucide-react';

const HERO_IMAGE =
  'https://down-id.img.susercontent.com/file/id-11134207-822wl-mlqxvn3wrt385c';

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
    <div className="min-h-screen flex flex-col bg-pearl text-abyss">
      <CustomerNavbar />

      {/* Hero Section — Editorial Breeder & Aquarium Specimen Showcase */}
      <section className="bg-pearl-surface border-b border-abyss/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Narrative */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-coral">
                <span className="w-8 h-[2px] bg-coral inline-block" />
                <span>Galur Murni &amp; Strain Grade Kontes</span>
              </div>

              <h1 className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-[3.4rem] text-abyss tracking-tight leading-[1.1]">
                Koleksi Guppy Pilihan dengan Standar Perawatan Aquarium Tertinggi.
              </h1>

              <p className="text-base sm:text-lg text-abyss-muted max-w-xl leading-relaxed">
                Setiap indukan dan individu Guppy di GuppyHub diseleksi dari galur murni, melewati
                karantina 7 hari, dikemas dengan oksigen medis murni bergaransi hidup, serta
                didukung pemeriksaan kesehatan visual berbasis AI.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/catalog"
                  className="px-6 py-3.5 rounded-xl bg-coral text-white font-heading font-bold text-sm hover:bg-coral-hover transition-colors flex items-center gap-2"
                >
                  Jelajahi Katalog Ikan
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/ai-health"
                  className="px-6 py-3.5 rounded-xl border border-abyss/25 text-abyss font-heading font-bold text-sm hover:bg-abyss-soft transition-colors flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-coral" />
                  Cek Kesehatan AI
                </Link>
              </div>

              {/* Breeder Trust Metrics */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-abyss/15 max-w-lg">
                <div>
                  <div className="font-heading font-extrabold text-2xl text-abyss">
                    100<span className="text-coral">%</span>
                  </div>
                  <div className="text-xs text-abyss-muted mt-0.5 font-medium">
                    Garansi Ikan Hidup (DOA)
                  </div>
                </div>
                <div>
                  <div className="font-heading font-extrabold text-2xl text-abyss">7 Hari</div>
                  <div className="text-xs text-abyss-muted mt-0.5 font-medium">
                    Karantina &amp; Aklimatisasi
                  </div>
                </div>
                <div>
                  <div className="font-heading font-extrabold text-2xl text-abyss">Pure Line</div>
                  <div className="text-xs text-abyss-muted mt-0.5 font-medium">
                    Genetik Terpelihara
                  </div>
                </div>
              </div>
            </div>

            {/* Right Specimen Frame */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border-2 border-abyss bg-abyss">
                <div className="aspect-[4/4] relative overflow-hidden">
                  <img
                    src={HERO_IMAGE}
                    alt="Albino Full Red Guppy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute top-4 left-4 bg-abyss/90 text-white text-[11px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-md border border-white/15">
                    Spesimen Unggulan
                  </div>
                </div>

                {/* Aquarium Spec Strip */}
                <div className="p-6 text-white space-y-4">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-coral">
                      Albino Full Red (AFR)
                    </div>
                    <p className="text-xs text-white/80 mt-1 leading-relaxed">
                      Gradasi merah solid menyeluruh hingga kepala, dorsal tegak, dan ekor delta simetris.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/15 text-[11px]">
                    <div className="flex items-center gap-1.5 text-white/90">
                      <Droplets className="w-3.5 h-3.5 text-coral shrink-0" />
                      <span>pH 6.8–7.4</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-white/90">
                      <Thermometer className="w-3.5 h-3.5 text-coral shrink-0" />
                      <span>26–28 °C</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-white/90">
                      <Activity className="w-3.5 h-3.5 text-coral shrink-0" />
                      <span>Delta Tail</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Breeder Standards Index (Editorial 01 / 02 / 03 — No generic SaaS icon boxes) */}
      <section className="py-16 bg-pearl border-b border-abyss/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-pearl-surface p-7 rounded-2xl border border-abyss/15 border-t-4 border-t-abyss space-y-2.5">
              <div className="font-heading font-extrabold text-xs tracking-widest text-coral uppercase">
                01 / Pengiriman Fauna Hidup
              </div>
              <h3 className="font-heading font-bold text-lg text-abyss">
                Kemasan Oksigen Medis &amp; Validasi Rute
              </h3>
              <p className="text-sm text-abyss-muted leading-relaxed">
                Box styrofoam berinsulasi dengan oksigen murni serta validasi durasi transit kota tujuan agar ikan tiba bugar.
              </p>
            </div>

            <div className="bg-pearl-surface p-7 rounded-2xl border border-abyss/15 border-t-4 border-t-coral space-y-2.5">
              <div className="font-heading font-extrabold text-xs tracking-widest text-coral uppercase">
                02 / Inspeksi Kesehatan Visual
              </div>
              <h3 className="font-heading font-bold text-lg text-abyss">
                AI Health Screening Sirip &amp; Sisik
              </h3>
              <p className="text-sm text-abyss-muted leading-relaxed">
                Deteksi dini indikasi Fin Rot, White Spot (Ich), maupun jamur sisik dari foto akuarium Anda beserta saran karantina.
              </p>
            </div>

            <div className="bg-pearl-surface p-7 rounded-2xl border border-abyss/15 border-t-4 border-t-abyss space-y-2.5">
              <div className="font-heading font-extrabold text-xs tracking-widest text-coral uppercase">
                03 / Transparansi Spesimen
              </div>
              <h3 className="font-heading font-bold text-lg text-abyss">
                Foto Asli Tank Farm Tanpa Manipulasi
              </h3>
              <p className="text-sm text-abyss-muted leading-relaxed">
                Tersedia format Pair, Trio, dan Individu Unik (WYSIWYG) dengan pencahayaan akuarium natural tanpa filter berlebihan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collection Section */}
      <section className="py-20 bg-pearl-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-abyss/15">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-coral">
                Katalog Unggulan
              </span>
              <h2 className="font-heading font-extrabold text-3xl text-abyss mt-1">
                Koleksi Strain Guppy Terbaru
              </h2>
            </div>
            <Link
              to="/catalog"
              className="mt-4 md:mt-0 text-sm font-bold text-abyss hover:text-coral flex items-center gap-1.5 transition-colors"
            >
              Lihat Semua Koleksi
              <ArrowRight className="w-4 h-4 text-coral" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-80 bg-abyss-soft rounded-2xl animate-pulse" />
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

      {/* AI Guppy Health Lab Section */}
      <section className="py-16 fish-scale-bg text-white border-t border-abyss">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-abyss border border-white/15 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-coral">
                Laboratorium Kesehatan Ikan AI
              </div>
              <h3 className="font-heading font-extrabold text-2xl sm:text-3xl tracking-tight text-white">
                Deteksi Dini Penyakit Sirip &amp; Kulit Guppy Anda
              </h3>
              <p className="text-sm text-white/75 leading-relaxed max-w-2xl">
                Unggah foto ikan Guppy dari akuarium Anda. Sistem computer vision kami membantu
                memeriksa gejala awal dan memberikan panduan tindakan karantina yang terukur.
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
                <span className="px-3 py-1 rounded-md bg-white/10 text-white border border-white/15">
                  Fin Rot (Busuk Sirip)
                </span>
                <span className="px-3 py-1 rounded-md bg-white/10 text-white border border-white/15">
                  White Spot (Ich)
                </span>
                <span className="px-3 py-1 rounded-md bg-white/10 text-white border border-white/15">
                  Velvet &amp; Jamur
                </span>
                <span className="px-3 py-1 rounded-md bg-white/10 text-white border border-white/15">
                  Kondisi Sehat
                </span>
              </div>
            </div>

            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                to="/ai-health"
                className="px-6 py-4 rounded-xl bg-coral text-white font-heading font-bold text-sm hover:bg-coral-hover transition-colors whitespace-nowrap flex items-center gap-2"
              >
                Mulai Pemeriksaan AI
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-abyss text-white/70 border-t border-white/10 text-xs py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-white font-heading font-extrabold text-lg">
              <GuppyLogo className="w-8 h-6" variant="light" />
              <span>
                Guppy<span className="text-coral">Hub</span>
              </span>
            </div>
            <p className="text-white/65 leading-relaxed">
              Platform e-commerce dan manajemen budidaya ikan hias Guppy galur murni di Indonesia.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Navigasi</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/catalog" className="hover:text-coral transition-colors">
                  Katalog Ikan
                </Link>
              </li>
              <li>
                <Link to="/ai-health" className="hover:text-coral transition-colors">
                  Cek Kesehatan AI
                </Link>
              </li>
              <li>
                <Link to="/guppy-care" className="hover:text-coral transition-colors">
                  Panduan Perawatan
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Garansi &amp; Pengiriman</h4>
            <ul className="space-y-2">
              <li>Garansi 100% Dead on Arrival (DOA)</li>
              <li>Pengemasan Oksigen Medis Murni</li>
              <li>Validasi Ekspedisi Khusus Hewan</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Hubungi Farm</h4>
            <p className="leading-relaxed">
              WhatsApp Support: +62 812-3456-7890
              <br />
              Email: contact@guppyhub.id
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-white/10 text-center text-white/50">
          © {new Date().getFullYear()} GuppyHub. Seluruh Hak Cipta Dilindungi.
        </div>
      </footer>
    </div>
  );
};
