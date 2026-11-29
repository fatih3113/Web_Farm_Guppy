import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { Check, Shield, ArrowRight } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const primaryImage =
    product.images && product.images.length > 0
      ? product.images.find((img) => img.isPrimary)?.imageUrl || product.images[0].imageUrl
      : 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=800&q=80';

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="group bg-white rounded-2xl border border-aquatic-border overflow-hidden hover:border-aquatic-ocean/50 transition-all duration-300 flex flex-col justify-between">
      {/* Product Image Frame */}
      <div className="relative aspect-[4/3] bg-aquatic-sand overflow-hidden">
        <img
          src={primaryImage}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.isUniqueIndividual ? (
            <span className="bg-aquatic-navy/90 backdrop-blur-sm text-aquatic-accent text-[11px] font-semibold px-2.5 py-1 rounded-md">
              Individu Unik (1 Ekor)
            </span>
          ) : (
            <span className="bg-white/90 backdrop-blur-sm text-aquatic-ocean text-[11px] font-semibold px-2.5 py-1 rounded-md border border-aquatic-border">
              {product.gender || 'Show Pair'}
            </span>
          )}
        </div>

        {isOutOfStock && (
          <div className="absolute inset-0 bg-aquatic-navy/70 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
              Habis Terjual
            </span>
          </div>
        )}
      </div>

      {/* Product Content Details */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-[11px] font-medium text-aquatic-ocean tracking-wider uppercase mb-1">
            {product.strain}
          </div>
          <Link to={`/product/${product.slug || product.id}`}>
            <h3 className="font-heading font-bold text-aquatic-navy text-base leading-snug hover:text-aquatic-ocean transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>
          <div className="mt-2 text-xs text-aquatic-muted flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-aquatic-accent" />
            <span>{product.condition}</span>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-aquatic-border flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-aquatic-muted font-medium">Harga</div>
            <div className="font-heading font-extrabold text-base text-aquatic-navy">
              Rp {Number(product.price).toLocaleString('id-ID')}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/product/${product.slug || product.id}`}
              className="p-2.5 rounded-xl border border-aquatic-border hover:border-aquatic-ocean text-aquatic-navy hover:text-aquatic-ocean transition-all"
              title="Lihat Detail Ikan"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
            {onAddToCart && !isOutOfStock && (
              <button
                onClick={() => onAddToCart(product.id)}
                className="px-3.5 py-2 rounded-xl bg-aquatic-navy text-white text-xs font-semibold hover:bg-aquatic-ocean transition-all shadow-sm"
              >
                + Beli
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
