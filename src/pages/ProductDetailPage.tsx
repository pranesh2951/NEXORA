import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { BackendErrorBanner } from '@/components/common/BackendErrorBanner';
import { ProductImage } from '@/components/common/ProductImage';
import { RatingStars } from '@/components/common/RatingStars';
import { ProductCard } from '@/components/product/ProductCard';
import { inventoryService } from '@/services/inventoryService';
import { productService } from '@/services/productService';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { formatCurrency, formatDate, getEstimatedDeliveryDate } from '@/utils/formatters';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const addItem = useCartStore((s) => s.addItem);
  const deliveryLocation = useUiStore((s) => s.deliveryLocation);
  const isWishlisted = useUiStore((s) => (id ? s.wishlistIds.includes(id) : false));
  const toggleWishlist = useUiStore((s) => s.toggleWishlist);
  const recordRecentlyViewed = useUiStore((s) => s.recordRecentlyViewed);
  const demoAdapterActive = useUiStore((s) => s.demoAdapterActive);

  const {
    data: product,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['product', id, demoAdapterActive],
    queryFn: () => productService.getProductById(id!),
    enabled: Boolean(id),
    retry: 1,
  });

  const { data: inventory } = useQuery({
    queryKey: ['inventory', id, demoAdapterActive],
    queryFn: () => inventoryService.checkStock(id!),
    enabled: Boolean(id),
    retry: 1,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', id, demoAdapterActive],
    queryFn: () => productService.getProductReviews(id!),
    enabled: Boolean(id),
    retry: 1,
  });

  const { data: relatedData } = useQuery({
    queryKey: ['related-products', product?.category, demoAdapterActive],
    queryFn: () =>
      productService.listProducts({
        category: product!.category,
        page: 1,
        pageSize: 5,
      }),
    enabled: Boolean(product?.category),
    retry: 1,
  });

  useEffect(() => {
    if (product?.id) {
      recordRecentlyViewed(product.id);
    }
  }, [product?.id, recordRecentlyViewed]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 lg:grid-cols-12">
          <div className="skeleton-shimmer aspect-square rounded-xl lg:col-span-5" />
          <div className="space-y-4 lg:col-span-7">
            <div className="skeleton-shimmer h-6 w-32 rounded" />
            <div className="skeleton-shimmer h-9 w-3/4 rounded" />
            <div className="skeleton-shimmer h-5 w-48 rounded" />
            <div className="skeleton-shimmer h-28 w-full rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
        <BackendErrorBanner
          title="Unable to Load Product Details"
          message={error instanceof Error ? error.message : 'Product service failed.'}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 text-center sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-10">
          <h1 className="font-display text-xl font-bold text-slate-900">Product Not Found</h1>
          <p className="mt-2 text-sm text-slate-500">
            The requested SKU is no longer available in the catalog.
          </p>
          <Link
            to="/products"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

  const effectiveStock = inventory?.stockQuantity ?? product.stockQuantity;
  const isOutOfStock = effectiveStock <= 0 || product.stockStatus === 'out_of_stock';
  const relatedProducts = (relatedData?.items ?? []).filter((p) => p.id !== product.id).slice(0, 4);

  const handleAddToCart = () => {
    const res = addItem(product, quantity);
    if (res.ok) {
      toast.success(`Added ${quantity} to cart`, { description: product.title });
    } else {
      toast.error('Cannot add to cart', { description: res.error });
    }
  };

  const handleBuyNow = () => {
    const res = addItem(product, quantity);
    if (res.ok) {
      navigate('/checkout');
    } else {
      toast.error('Cannot proceed to checkout', { description: res.error });
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-3 py-6 sm:px-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500">
        <Link to="/" className="hover:text-indigo-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to={`/products?category=${product.category}`} className="capitalize hover:text-indigo-600">
          {product.category.replace('-', ' & ')}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-medium text-slate-800">{product.title}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-5">
          <div className="aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <ProductImage
              src={product.images[selectedImageIdx] || product.images[0]}
              alt={product.title}
              priority
            />
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2.5 overflow-x-auto">
              {product.images.map((img, idx) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                    selectedImageIdx === idx
                      ? 'border-indigo-600 ring-2 ring-indigo-100'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <ProductImage src={img} alt={`${product.title} view ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-4">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold tracking-wider text-indigo-600 uppercase">
              {product.brand}
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">SKU: {product.sku}</span>
          </div>

          <h1 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900">
            {product.title}
          </h1>

          <div className="mt-2.5 flex items-center gap-3">
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} size="md" />
          </div>

          <div className="mt-4 border-y border-slate-100 py-4">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-3xl font-extrabold text-slate-900">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-slate-400 line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
              {product.discountPercent && product.discountPercent > 0 && (
                <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-700">
                  Save {product.discountPercent}%
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Inclusive of standard platform warranty · Taxes calculated at checkout
            </p>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-700">{product.description}</p>

          <ul className="mt-4 space-y-2">
            {product.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Buy Box */}
        <div className="lg:col-span-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="font-display text-2xl font-extrabold text-slate-900">
              {formatCurrency(product.price)}
            </div>

            <div className="mt-2 flex items-start gap-2 text-xs text-slate-700">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <div>
                <span className="font-semibold text-emerald-700">FREE delivery</span>{' '}
                <span className="font-bold">
                  {getEstimatedDeliveryDate(product.deliveryEstimateDays)}
                </span>{' '}
                to {deliveryLocation.city} {deliveryLocation.postalCode}
              </div>
            </div>

            <div className="mt-3">
              {isOutOfStock ? (
                <span className="inline-block rounded-md bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800">
                  Currently Out of Stock
                </span>
              ) : (
                <span className="inline-block rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                  In Stock ({effectiveStock} available)
                </span>
              )}
            </div>

            {!isOutOfStock && (
              <div className="mt-4">
                <label htmlFor="qty-select" className="block text-xs font-semibold text-slate-700">
                  Quantity
                </label>
                <select
                  id="qty-select"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none"
                >
                  {Array.from({ length: Math.min(10, effectiveStock) }).map((_, idx) => (
                    <option key={idx + 1} value={idx + 1}>
                      {idx + 1}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
              >
                <Zap className="h-4 w-4" />
                Buy Now
              </button>

              <button
                type="button"
                onClick={() => {
                  const added = toggleWishlist(product.id);
                  toast(added ? 'Added to Wishlist' : 'Removed from Wishlist');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Heart
                  className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`}
                />
                {isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
              </button>
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Store className="h-4 w-4 text-slate-400" />
                <span>
                  Sold by <strong className="text-slate-800">{product.seller.name}</strong> (
                  {product.seller.rating}★)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-slate-400" />
                <span>{product.returnPolicyDays}-day hassle-free return policy</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-slate-400" />
                <span>Ships from {product.seller.shipsFrom}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications + Reviews */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <h2 className="font-display text-lg font-extrabold text-slate-900">
            Technical Specifications
          </h2>
          <dl className="mt-4 divide-y divide-slate-100 text-xs">
            {product.specifications.map((spec) => (
              <div key={spec.label} className="grid grid-cols-3 gap-2 py-2.5">
                <dt className="font-semibold text-slate-500">{spec.label}</dt>
                <dd className="col-span-2 font-medium text-slate-900">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-slate-900">Customer Reviews</h2>
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} size="md" />
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {reviews.map((rev) => (
              <article key={rev.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{rev.authorName}</span>
                    {rev.verifiedPurchase && (
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400">{formatDate(rev.createdAt)}</span>
                </div>
                <div className="mt-1">
                  <RatingStars rating={rev.rating} />
                </div>
                <h3 className="mt-1.5 text-sm font-bold text-slate-900">{rev.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{rev.comment}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-4 font-display text-lg font-extrabold text-slate-900">
            Related Products
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
