import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import { Product } from '../../types';
import api from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';
import { ShieldCheck, Package, Droplets, ArrowLeft, ShoppingBag, CheckCircle } from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { fetchCartCount } = useCartStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [addingToCart, setAddingToCart] = useState(false);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);
        if (res.data.images && res.data.images.length > 0) {
          setSelectedImage(res.data.images[0].imageUrl);
        }
      } catch (err) {
        console.error('Failed to load product detail', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }

    setAddingToCart(true);
    setAlertMsg(null);
    try {
      await api.post('/cart/items', {
        productId: product?.id,
        quantity: 1,
      });
      await fetchCartCount(true);
      setAlertMsg({ type: 'success', text: 'Ikan berhasil ditambahkan ke keranjang belanja!' });
    } catch (err: any) {
      setAlertMsg({
        type: 'error',
        text: err.response?.data?.error || 'Gagal menambahkan ikan ke keranjang.',
      });
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
      return;
    }
    await handleAddToCart();
    navigate('/cart');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-aquatic-bg flex flex-col">
        <CustomerNavbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center animate-pulse text-aquatic-muted">
          Memuat data spesimen ikan Guppy...
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-aquatic-bg flex flex-col">
        <CustomerNavbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <h2 className="font-heading font-bold text-xl text-aquatic-navy">Ikan tidak ditemukan</h2>
          <button
            onClick={() => navigate('/catalog')}
            className="mt-4 px-4 py-2 rounded-xl bg-aquatic-navy text-white text-xs font-semibold"
          >
            Kembali ke Katalog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-aquatic-bg">
      <CustomerNavbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-aquatic-muted hover:text-aquatic-navy mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </button>

        {alertMsg && (
          <div
            className={`p-4 rounded-xl mb-6 text-xs font-semibold flex items-center gap-2 ${
              alertMsg.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            {alertMsg.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-white p-6 sm:p-10 rounded-3xl border border-aquatic-border shadow-sm">
          {/* Left: Gallery Column */}
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-aquatic-sand border border-aquatic-border relative">
              <img
                src={selectedImage || 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=800&q=80'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {product.isUniqueIndividual && (
                <div className="absolute top-4 left-4 bg-aquatic-navy/90 text-aquatic-accent text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm">
                  Spesimen Individu Unik (Hanya 1 Ekor)
                </div>
              )}
            </div>

            {/* Thumbnail selector */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImage(img.imageUrl)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                      selectedImage === img.imageUrl
                        ? 'border-aquatic-ocean ring-2 ring-aquatic-ocean/20'
                        : 'border-aquatic-border hover:border-slate-400'
                    }`}
                  >
                    <img src={img.imageUrl} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Guppy Care & Tank Requirements Accordion */}
            <div className="pt-6 border-t border-aquatic-border space-y-4">
              <h3 className="font-heading font-bold text-base text-aquatic-navy flex items-center gap-2">
                <Droplets className="w-4 h-4 text-aquatic-accent" />
                Parameter Air & Rekomendasi Perawatan Farm
              </h3>
              <p className="text-xs text-aquatic-muted leading-relaxed whitespace-pre-line">
                {product.careInfo || 'Parameter ideal: Suhu 25-27°C, pH 7.0 - 7.5. Berikan pakan berprotein tinggi 2-3 kali sehari.'}
              </p>
            </div>
          </div>

          {/* Right: Spec & Purchase Column */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-aquatic-ocean bg-aquatic-sand px-2.5 py-1 rounded-md">
                  {product.strain}
                </span>
                <span className="text-xs text-aquatic-muted font-medium">
                  {product.category?.name}
                </span>
              </div>

              <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-aquatic-navy leading-tight">
                {product.name}
              </h1>

              <div className="text-2xl sm:text-3xl font-heading font-extrabold text-aquatic-navy">
                Rp {Number(product.price).toLocaleString('id-ID')}
              </div>

              {/* Spec Badges */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-aquatic-sand border border-aquatic-border">
                  <div className="text-[10px] uppercase text-aquatic-muted font-semibold">Format Pembelian</div>
                  <div className="text-xs font-bold text-aquatic-navy mt-0.5">{product.gender || 'Pair (Sepasang)'}</div>
                </div>
                <div className="p-3 rounded-xl bg-aquatic-sand border border-aquatic-border">
                  <div className="text-[10px] uppercase text-aquatic-muted font-semibold">Umur / Size</div>
                  <div className="text-xs font-bold text-aquatic-navy mt-0.5">{product.age || '3.5 Bulan'}</div>
                </div>
              </div>

              {/* Condition & Stock info */}
              <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50 flex items-center gap-2.5 text-xs text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{product.condition}</span>
              </div>

              <div className="text-xs text-aquatic-muted flex items-center justify-between">
                <span>Ketersediaan Stok:</span>
                <span className="font-bold text-aquatic-navy">
                  {product.stock > 0 ? `${product.stock} ekor/pair tersedia` : 'Habis'}
                </span>
              </div>

              {/* Description */}
              <div className="pt-4 border-t border-aquatic-border">
                <h4 className="text-xs uppercase tracking-wider font-semibold text-aquatic-navy mb-2">Deskripsi Spesimen</h4>
                <p className="text-xs text-aquatic-muted leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>

              {/* Live Shipping Assurance */}
              <div className="p-4 rounded-2xl bg-aquatic-sand/60 border border-aquatic-border space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-aquatic-navy">
                  <Package className="w-4 h-4 text-aquatic-ocean" />
                  Standar Pengemasan Ikan Hidup
                </div>
                <p className="text-[11px] text-aquatic-muted leading-relaxed">
                  Semua pesanan dikemas menggunakan plastik tebal berlapis, oksigen murni medis 100%, dan box styrofoam padat berstandar ekspor. Garansi hidup sampai tujuan.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-6 border-t border-aquatic-border space-y-3">
              <div className="flex gap-3">
                <button
                  disabled={product.stock <= 0 || addingToCart}
                  onClick={handleAddToCart}
                  className="flex-1 py-3.5 px-4 rounded-xl border border-aquatic-navy text-aquatic-navy hover:bg-aquatic-sand font-heading font-bold text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Tambah ke Keranjang
                </button>
                <button
                  disabled={product.stock <= 0}
                  onClick={handleBuyNow}
                  className="flex-1 py-3.5 px-4 rounded-xl bg-aquatic-navy text-white hover:bg-aquatic-ocean font-heading font-bold text-xs transition-all shadow-md disabled:opacity-50"
                >
                  Beli Sekarang
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
