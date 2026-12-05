import { Link } from 'react-router-dom';
import { Check, Heart, ShoppingCart, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { ProductImage } from '@/components/common/ProductImage';
import { RatingStars } from '@/components/common/RatingStars';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import type { Product } from '@/types';
import { formatCurrency } from '@/utils/formatters';

interface ProductCardProps {
  product: Product;
  layout?: 'grid' | 'list';
}

export function ProductCard({ product, layout = 'grid' }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const cartQty = useCartStore(
    (s) => s.items.find((i) => i.productId === product.id)?.quantity ?? 0
  );
  const isWishlisted = useUiStore((s) => s.wishlistIds.includes(product.id));
  const toggleWishlist = useUiStore((s) => s.toggleWishlist);

  const isOutOfStock = product.stockStatus === 'out_of_stock' || product.stockQuantity <= 0;

  const handleAddToCart = () => {
    const result = addItem(product, 1);
    if (result.ok) {
      toast.success('Added to cart', {
        description: product.title,
      });
    } else {
      toast.error('Cannot add item', {
        description: result.error,
      });
    }
  };

  const handleWishlist = () => {
    const added = toggleWishlist(product.id);
    toast(added ? 'Saved to Wishlist' : 'Removed from Wishlist', {
      description: product.title,
    });
  };

  const availabilityBadge = isOutOfStock ? (
    <span className="inline-flex items-center rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700">
      Out of stock
    </span>
  ) : product.stockStatus === 'low_stock' ? (
    <span className="inline-flex items-center rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
      Only {product.stockQuantity} left
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700">
      <Check className="h-3 w-3" /> In stock
    </span>
  );

  if (layout === 'list') {
    return (
      <article className="group flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-md sm:flex-row">
        <Link
          to={`/products/${product.id}`}
          className="relative h-48 w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-44 sm:w-48"
        >
          <ProductImage
            src={product.images[0]}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {product.discountPercent && product.discountPercent > 0 && (
            <span className="absolute top-2 left-2 rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white">
              -{product.discountPercent}%
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-3">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
                  {product.brand}
                </span>
                <Link
                  to={`/products/${product.id}`}
                  className="mt-0.5 block font-display text-base font-bold text-slate-900 hover:text-indigo-600"
                >
                  {product.title}
                </Link>
              </div>
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <Heart
                  className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`}
                />
              </button>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
              {availabilityBadge}
            </div>

            <p className="mt-2 line-clamp-2 text-sm text-slate-600">
              {product.shortDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-xl font-extrabold text-slate-900">
                  {formatCurrency(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-xs text-slate-400 line-through">
                    {formatCurrency(product.originalPrice)}
                  </span>
                )}
              </div>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                <Truck className="h-3.5 w-3.5 text-indigo-600" />
                Free delivery in {product.deliveryEstimateDays} days
              </p>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              <ShoppingCart className="h-4 w-4" />
              {isOutOfStock ? 'Unavailable' : cartQty > 0 ? `Add More (${cartQty})` : 'Add to Cart'}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <Link to={`/products/${product.id}`} className="block h-full w-full">
          <ProductImage
            src={product.images[0]}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        {product.discountPercent && product.discountPercent > 0 && (
          <span className="absolute top-2.5 left-2.5 rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
            -{product.discountPercent}% OFF
          </span>
        )}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2.5 right-2.5 rounded-full bg-white/90 p-1.5 text-slate-600 shadow-xs backdrop-blur-xs transition-colors hover:bg-white hover:text-rose-600"
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
              {product.brand}
            </span>
            {availabilityBadge}
          </div>

          <Link
            to={`/products/${product.id}`}
            className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-slate-900 transition-colors hover:text-indigo-600"
          >
            {product.title}
          </Link>

          <div className="mt-1.5">
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
          </div>
        </div>

        <div className="mt-3 border-t border-slate-100 pt-3">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-extrabold text-slate-900">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-slate-400 line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Delivery in {product.deliveryEstimateDays}d · {product.seller.name}
          </p>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {isOutOfStock
              ? 'Out of Stock'
              : cartQty > 0
                ? `In Cart (${cartQty}) · Add`
                : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
