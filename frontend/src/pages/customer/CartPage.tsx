import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import { Cart } from '../../types';
import api from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';
import { Trash2, Plus, Minus, ArrowRight, AlertCircle } from 'lucide-react';

export const CartPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const { setCartCount } = useCartStore();
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);

  const fetchCart = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/cart');
      setCart(res.data);
      setCartCount(res.data?.totalQuantity || 0);
    } catch (err) {
      console.error('Failed to load cart', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/cart');
      return;
    }
    fetchCart();
  }, [isAuthenticated]);

  const updateQuantity = async (itemId: string, newQty: number) => {
    if (newQty < 1) return;
    setUpdatingId(itemId);
    setCartError(null);
    try {
      const res = await api.patch(`/cart/items/${itemId}`, { quantity: newQty });
      setCart(res.data);
      setCartCount(res.data?.totalQuantity || 0);
    } catch (err: any) {
      setCartError(err.response?.data?.error || 'Gagal mengubah jumlah ikan.');
    } finally {
      setUpdatingId(null);
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      const res = await api.delete(`/cart/items/${itemId}`);
      setCart(res.data);
      setCartCount(res.data?.totalQuantity || 0);
    } catch (err) {
      console.error('Failed to delete item', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-aquatic-bg flex flex-col">
        <CustomerNavbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center animate-pulse text-aquatic-muted">
          Memuat keranjang belanja...
        </div>
      </div>
    );
  }

  const items = cart?.items || [];

  return (
    <div className="min-h-screen flex flex-col bg-aquatic-bg">
      <CustomerNavbar cartCount={cart?.totalQuantity || 0} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-abyss mb-8">
          Keranjang Belanja Ikan
        </h1>

        {cartError && (
          <div className="mb-6 p-4 rounded-xl bg-coral-soft border border-coral/30 text-coral text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{cartError}</span>
          </div>
        )}

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-aquatic-border p-12 text-center max-w-lg mx-auto space-y-4">
            <h3 className="font-heading font-bold text-lg text-aquatic-navy">Keranjang Anda masih kosong</h3>
            <p className="text-xs text-aquatic-muted">
              Pilih ikan Guppy strain favorit Anda dari katalog untuk memulai pemesanan.
            </p>
            <Link
              to="/catalog"
              className="inline-flex px-6 py-3 rounded-xl bg-aquatic-navy text-white text-xs font-semibold hover:bg-aquatic-ocean transition-all"
            >
              Lihat Katalog Ikan
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Items List */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-aquatic-border overflow-hidden">
              <div className="divide-y divide-aquatic-border">
                {items.map((item) => (
                  <div key={item.id} className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-center justify-between">
                    <div className="flex gap-4 items-center w-full sm:w-auto">
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-aquatic-sand flex-shrink-0 border border-aquatic-border">
                        <img
                          src={item.image || 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=800&q=80'}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold text-aquatic-ocean uppercase tracking-wider">
                          {item.strain}
                        </span>
                        <h4 className="font-heading font-bold text-sm text-aquatic-navy">{item.name}</h4>
                        <div className="text-xs font-semibold text-aquatic-navy mt-1">
                          Rp {item.price.toLocaleString('id-ID')}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-0 border-aquatic-border">
                      {/* Quantity Controls */}
                      {item.isUniqueIndividual ? (
                        <span className="text-xs font-medium text-aquatic-muted">
                          1 Ekor (Spesimen Unik)
                        </span>
                      ) : (
                        <div className="flex items-center border border-aquatic-border rounded-lg bg-aquatic-sand">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1 || updatingId === item.id}
                            className="p-1.5 text-aquatic-navy hover:bg-white rounded-l-md transition-colors disabled:opacity-40"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-bold text-aquatic-navy">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.stock || updatingId === item.id}
                            className="p-1.5 text-aquatic-navy hover:bg-white rounded-r-md transition-colors disabled:opacity-40"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      <div className="font-heading font-bold text-sm text-aquatic-navy w-28 text-right">
                        Rp {item.itemSubtotal.toLocaleString('id-ID')}
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-abyss-muted hover:text-coral transition-colors p-1"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Subtotal & Checkout Summary */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-aquatic-border p-6 space-y-4">
              <h3 className="font-heading font-bold text-base text-aquatic-navy border-b border-aquatic-border pb-3">
                Ringkasan Belanja
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-aquatic-muted">
                  <span>Total Spesimen Ikan:</span>
                  <span className="font-semibold text-aquatic-navy">{cart?.totalQuantity} ekor/pair</span>
                </div>
                <div className="flex justify-between text-aquatic-muted">
                  <span>Subtotal Ikan:</span>
                  <span className="font-semibold text-aquatic-navy">Rp {cart?.subtotal.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-aquatic-muted">
                  <span>Biaya Ongkir Live Fish:</span>
                  <span className="text-aquatic-muted italic">Dihitung saat checkout</span>
                </div>
              </div>

              <div className="pt-3 border-t border-aquatic-border flex justify-between items-center">
                <span className="font-heading font-bold text-sm text-aquatic-navy">Total Sementara</span>
                <span className="font-heading font-extrabold text-lg text-aquatic-navy">
                  Rp {cart?.subtotal.toLocaleString('id-ID')}
                </span>
              </div>

              <Link
                to="/checkout"
                className="w-full py-3.5 px-4 rounded-xl bg-coral text-white hover:bg-coral-hover font-heading font-bold text-xs transition-colors flex items-center justify-center gap-2"
              >
                Lanjut ke Pengiriman &amp; Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
