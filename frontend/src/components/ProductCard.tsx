import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { ArrowRight, ShieldCheck } from 'lucide-react';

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
    <div className="group bg-pearl-surface rounded-2xl border border-abyss/15 overflow-hidden hover:border-abyss transition-colors duration-200 flex flex-col justify-between">
      {/* Product Image Frame */}
      <div className="relative aspect-[4/3] bg-abyss-soft overflow-hidden border-b border-abyss/10">
        <img
          src={primaryImage}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Specimen Tag */}
        <div className="absolute top-3 left-3">
          {product.isUniqueIndividual ? (
            <span className="bg-abyss text-white text-[11px] font-bold px-2.5 py-1 rounded-md tracking-wide">
              Individu Unik • 1 Ekor
            </span>
          ) : (
            <span className="bg-pearl-surface text-abyss text-[11px] font-bold px-2.5 py-1 rounded-md border border-abyss/20">
              {product.gender || 'Show Pair'}
            </span>
          )}
        </div>

        {isOutOfStock && (
          <div className="absolute inset-0 bg-abyss/75 flex items-center justify-center">
            <span className="bg-coral text-white text-xs font-bold px-3.5 py-1.5 rounded-md uppercase tracking-wider">
              Habis Terjual
            </span>
          </div>
        )}
      </div>

      {/* Product Content Details */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-bold text-coral tracking-wider uppercase">
              {product.strain}
            </span>
            <span className="text-[11px] font-semibold text-abyss-muted">
              Stok: {product.stock}
            </span>
          </div>

          <Link to={`/product/${product.slug || product.id}`}>
            <h3 className="font-heading font-bold text-abyss text-base leading-snug hover:text-coral transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>

          <div className="mt-2.5 text-xs text-abyss-muted flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-abyss shrink-0" />
            <span className="truncate">{product.condition}</span>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-abyss/10 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-abyss-muted font-semibold">
              Harga Spesimen
            </div>
            <div className="font-heading font-extrabold text-base text-abyss">
              Rp {Number(product.price).toLocaleString('id-ID')}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/product/${product.slug || product.id}`}
              className="p-2.5 rounded-lg border border-abyss/20 hover:border-abyss text-abyss transition-colors"
              title="Lihat Detail Ikan"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
            {onAddToCart && !isOutOfStock && (
              <button
                onClick={() => onAddToCart(product.id)}
                className="px-3.5 py-2 rounded-lg bg-coral text-white text-xs font-bold hover:bg-coral-hover transition-colors"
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
