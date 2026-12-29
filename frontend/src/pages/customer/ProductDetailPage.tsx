import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import { Product } from '../../types';
import api from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';
import {
  ShieldCheck,
  Package,
  Droplets,
  ArrowLeft,
  ShoppingBag,
  CheckCircle,
  AlertCircle,
  Star,
} from 'lucide-react';

interface ProductReview {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user?: {
    id: string;
    fullName: string;
  };
}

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

  // Reviews State
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [averageRating, setAverageRating] = useState<number>(0);
  const [totalReviews, setTotalReviews] = useState<number>(0);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadReviews = async (productId: string) => {
    try {
      const res = await api.get(`/reviews/product/${productId}`);
      setReviews(res.data.items || []);
      setAverageRating(res.data.averageRating || 0);
      setTotalReviews(res.data.total || 0);
    } catch (err) {
      console.error('Failed to load reviews', err);
    }
  };

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);
        if (res.data.images && res.data.images.length > 0) {
          setSelectedImage(res.data.images[0].imageUrl);
        }
        if (res.data?.id) {
          await loadReviews(res.data.id);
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

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product?.id) return;
    if (!isAuthenticated) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }

    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        productId: product.id,
        rating: reviewRating,
        comment: reviewComment.trim() || undefined,
      });
      setReviewComment('');
      setReviewRating(5);
      await loadReviews(product.id);
      setAlertMsg({ type: 'success', text: 'Terima kasih! Ulasan Anda telah dipublikasikan.' });
    } catch (err: any) {
      setAlertMsg({
        type: 'error',
        text: err.response?.data?.error || 'Gagal mengirim ulasan.',
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-pearl flex flex-col">
        <CustomerNavbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center animate-pulse text-abyss-muted">
          Memuat data spesimen ikan Guppy...
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-pearl flex flex-col">
        <CustomerNavbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <h2 className="font-heading font-bold text-xl text-abyss">Ikan tidak ditemukan</h2>
          <button
            onClick={() => navigate('/catalog')}
            className="mt-4 px-4 py-2 rounded-xl bg-abyss text-white text-xs font-bold"
          >
            Kembali ke Katalog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-pearl text-abyss">
      <CustomerNavbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-10">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-abyss-muted hover:text-coral mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </button>

          {alertMsg && (
            <div
              className={`p-4 rounded-xl mb-6 text-xs font-bold flex items-center justify-between gap-3 border ${
                alertMsg.type === 'success'
                  ? 'bg-abyss text-white border-abyss'
                  : 'bg-coral-soft text-coral border-coral/30'
              }`}
            >
              <div className="flex items-center gap-2">
                {alertMsg.type === 'success' ? (
                  <CheckCircle className="w-4 h-4 text-coral shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{alertMsg.text}</span>
              </div>
              {alertMsg.type === 'success' && (
                <Link
                  to="/cart"
                  className="px-3 py-1.5 rounded-lg bg-coral text-white hover:bg-coral-hover transition-colors whitespace-nowrap"
                >
                  Lihat Keranjang
                </Link>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-pearl-surface p-6 sm:p-10 rounded-2xl border border-abyss/15">
            {/* Left: Gallery Column */}
            <div className="lg:col-span-7 space-y-4">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-abyss-soft border border-abyss/15 relative">
                <img
                  src={
                    selectedImage ||
                    'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=800&q=80'
                  }
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                {product.isUniqueIndividual && (
                  <div className="absolute top-4 left-4 bg-abyss text-white text-xs font-bold px-3 py-1.5 rounded-md">
                    Spesimen Individu Unik • 1 Ekor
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
                          ? 'border-coral'
                          : 'border-abyss/15 hover:border-abyss'
                      }`}
                    >
                      <img src={img.imageUrl} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Guppy Care & Tank Requirements */}
              <div className="pt-6 border-t border-abyss/15 space-y-3">
                <h3 className="font-heading font-bold text-base text-abyss flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-coral" />
                  Parameter Air &amp; Rekomendasi Perawatan Farm
                </h3>
                <p className="text-xs text-abyss-muted leading-relaxed whitespace-pre-line">
                  {product.careInfo ||
                    'Parameter ideal: Suhu 25-27°C, pH 7.0 - 7.5. Berikan pakan berprotein tinggi 2-3 kali sehari.'}
                </p>
              </div>
            </div>

            {/* Right: Spec & Purchase Column */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-coral bg-coral-soft px-2.5 py-1 rounded-md">
                      {product.strain}
                    </span>
                    <span className="text-xs text-abyss-muted font-semibold">
                      {product.category?.name}
                    </span>
                  </div>
                  {totalReviews > 0 && (
                    <div className="flex items-center gap-1 text-xs font-bold text-abyss">
                      <Star className="w-4 h-4 fill-coral text-coral" />
                      <span>{averageRating}</span>
                      <span className="text-abyss-muted font-medium">({totalReviews})</span>
                    </div>
                  )}
                </div>

                <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-abyss leading-tight">
                  {product.name}
                </h1>

                <div className="text-2xl sm:text-3xl font-heading font-extrabold text-abyss">
                  Rp {Number(product.price).toLocaleString('id-ID')}
                </div>

                {/* Spec Badges */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-pearl border border-abyss/15">
                    <div className="text-[10px] uppercase text-abyss-muted font-bold">
                      Format Pembelian
                    </div>
                    <div className="text-xs font-bold text-abyss mt-0.5">
                      {product.gender || 'Pair (Sepasang)'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-pearl border border-abyss/15">
                    <div className="text-[10px] uppercase text-abyss-muted font-bold">
                      Umur / Size
                    </div>
                    <div className="text-xs font-bold text-abyss mt-0.5">
                      {product.age || '3.5 Bulan'}
                    </div>
                  </div>
                </div>

                {/* Condition & Stock info */}
                <div className="p-3.5 rounded-xl border border-abyss/15 bg-abyss-soft flex items-center gap-2.5 text-xs text-abyss font-medium">
                  <ShieldCheck className="w-4 h-4 text-coral flex-shrink-0" />
                  <span>{product.condition}</span>
                </div>

                <div className="text-xs text-abyss-muted flex items-center justify-between">
                  <span>Ketersediaan Stok:</span>
                  <span className="font-bold text-abyss">
                    {product.stock > 0 ? `${product.stock} ekor/pair tersedia` : 'Habis'}
                  </span>
                </div>

                {/* Description */}
                <div className="pt-4 border-t border-abyss/15">
                  <h4 className="text-xs uppercase tracking-wider font-bold text-abyss mb-2">
                    Deskripsi Spesimen
                  </h4>
                  <p className="text-xs text-abyss-muted leading-relaxed whitespace-pre-line">
                    {product.description}
                  </p>
                </div>

                {/* Live Shipping Assurance */}
                <div className="p-4 rounded-xl bg-pearl border border-abyss/15 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-abyss">
                    <Package className="w-4 h-4 text-coral" />
                    Standar Pengemasan Ikan Hidup
                  </div>
                  <p className="text-[11px] text-abyss-muted leading-relaxed">
                    Semua pesanan dikemas menggunakan plastik tebal berlapis, oksigen murni medis 100%,
                    dan box styrofoam padat berstandar ekspor. Garansi hidup sampai tujuan.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-6 border-t border-abyss/15 space-y-3">
                <div className="flex gap-3">
                  <button
                    disabled={product.stock <= 0 || addingToCart}
                    onClick={handleAddToCart}
                    className="flex-1 py-3.5 px-4 rounded-xl border border-abyss text-abyss hover:bg-abyss-soft font-heading font-bold text-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Tambah ke Keranjang
                  </button>
                  <button
                    disabled={product.stock <= 0}
                    onClick={handleBuyNow}
                    className="flex-1 py-3.5 px-4 rounded-xl bg-coral text-white hover:bg-coral-hover font-heading font-bold text-xs transition-colors disabled:opacity-50"
                  >
                    Beli Sekarang
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews & Rating Section */}
        <section className="bg-pearl-surface rounded-2xl border border-abyss/15 p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-abyss/15">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-coral">
                Testimoni Pembeli
              </div>
              <h2 className="font-heading font-extrabold text-2xl text-abyss mt-1">
                Ulasan Spesimen ({totalReviews})
              </h2>
            </div>

            {totalReviews > 0 && (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-pearl border border-abyss/15">
                <Star className="w-5 h-5 fill-coral text-coral" />
                <span className="font-heading font-extrabold text-lg text-abyss">
                  {averageRating}
                </span>
                <span className="text-xs text-abyss-muted">/ 5.0</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Write Review Form */}
            <div className="lg:col-span-5">
              <div className="p-6 rounded-2xl bg-pearl border border-abyss/15 space-y-4">
                <h3 className="font-heading font-bold text-base text-abyss">
                  Tulis Ulasan Anda
                </h3>

                {isAuthenticated ? (
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-abyss mb-2">
                        Rating Kualitas Ikan &amp; Pengemasan
                      </label>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className="p-1 transition-transform hover:scale-110"
                            aria-label={`Beri ${star} bintang`}
                          >
                            <Star
                              className={`w-6 h-6 ${
                                star <= reviewRating
                                  ? 'fill-coral text-coral'
                                  : 'text-abyss/25'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-abyss mb-1.5">
                        Komentar (Opsional)
                      </label>
                      <textarea
                        rows={3}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Bagikan kondisi ikan saat tiba, warna, atau kualitas pengemasan..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-abyss/20 text-xs bg-pearl-surface focus:outline-none focus:border-coral text-abyss"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="w-full py-3 rounded-xl bg-abyss text-white hover:bg-coral font-heading font-bold text-xs transition-colors disabled:opacity-50"
                    >
                      {submittingReview ? 'Mengirim Ulasan...' : 'Kirim Ulasan'}
                    </button>
                  </form>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-abyss-muted leading-relaxed">
                      Masuk ke akun GuppyHub Anda untuk memberikan rating dan ulasan spesimen ini.
                    </p>
                    <Link
                      to={`/login?redirect=${encodeURIComponent(window.location.pathname)}`}
                      className="inline-flex px-4 py-2.5 rounded-xl bg-coral text-white text-xs font-bold hover:bg-coral-hover transition-colors"
                    >
                      Masuk untuk Menulis Ulasan
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Reviews List */}
            <div className="lg:col-span-7 space-y-4">
              {reviews.length === 0 ? (
                <div className="p-8 rounded-2xl bg-pearl border border-abyss/15 text-center space-y-1">
                  <div className="font-heading font-bold text-sm text-abyss">
                    Belum ada ulasan untuk spesimen ini
                  </div>
                  <p className="text-xs text-abyss-muted">
                    Jadilah pembeli pertama yang membagikan pengalaman memelihara strain ini.
                  </p>
                </div>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-5 rounded-2xl bg-pearl border border-abyss/15 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-heading font-bold text-sm text-abyss">
                        {rev.user?.fullName || 'Aquarist GuppyHub'}
                      </div>
                      <div className="text-[11px] text-abyss-muted">
                        {new Date(rev.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= rev.rating ? 'fill-coral text-coral' : 'text-abyss/20'
                          }`}
                        />
                      ))}
                    </div>

                    {rev.comment && (
                      <p className="text-xs text-abyss-muted leading-relaxed pt-1">
                        {rev.comment}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
