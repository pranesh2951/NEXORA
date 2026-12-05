import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Flame,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
  Zap,
} from 'lucide-react';
import { BackendErrorBanner } from '@/components/common/BackendErrorBanner';
import { ProductImage } from '@/components/common/ProductImage';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductSkeleton } from '@/components/product/ProductSkeleton';
import { CATEGORIES } from '@/data/catalog';
import { productService } from '@/services/productService';
import { useUiStore } from '@/stores/uiStore';
import type { Product } from '@/types';

interface ProductSectionProps {
  title: string;
  subtitle?: string;
  viewAllTo: string;
  products: Product[];
  badge?: React.ReactNode;
}

function ProductSection({
  title,
  subtitle,
  viewAllTo,
  products,
  badge,
}: ProductSectionProps) {
  if (products.length === 0) return null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            {badge}
            <h2 className="font-display text-lg font-extrabold text-slate-900 sm:text-xl">
              {title}
            </h2>
          </div>
          {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
        </div>
        <Link
          to={viewAllTo}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          See all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export function HomePage() {
  const recentlyViewedIds = useUiStore((s) => s.recentlyViewedIds);
  const demoAdapterActive = useUiStore((s) => s.demoAdapterActive);

  const {
    data: catalogData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['products', 'home', demoAdapterActive],
    queryFn: () => productService.listProducts({ page: 1, pageSize: 50 }),
    retry: 1,
  });

  const allProducts = catalogData?.items ?? [];

  const todaysDeals = allProducts.filter((p) => p.tags.includes('todays_deal'));
  const bestSellers = allProducts.filter((p) => p.tags.includes('best_seller'));
  const recommended = allProducts.filter((p) => p.tags.includes('recommended'));
  const trendingElectronics = allProducts.filter(
    (p) =>
      p.tags.includes('trending') &&
      (p.category === 'electronics' || p.category === 'smartphones' || p.category === 'laptops')
  );
  const newArrivals = allProducts.filter((p) => p.tags.includes('new_arrival'));
  const limitedOffers = allProducts.filter((p) => p.tags.includes('limited_offer'));
  const recentlyViewed = recentlyViewedIds
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div className="pb-10">
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-[#0b1221] via-[#151f36] to-[#1e1b4b] text-white">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:py-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
              <Zap className="h-3.5 w-3.5" />
              Winter Flagship Event · Up to 25% Off
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Everything you need.
              <span className="block text-indigo-300">Delivered intelligently.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Shop curated enterprise workstations, flagship 5G devices, precision home appliances,
              and daily essentials with verified inventory and real-time order tracking.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/products?tag=todays_deal"
                className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition-colors hover:bg-amber-300"
              >
                Shop Today&apos;s Deals
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/60 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
              >
                Browse Full Catalog
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-3 gap-4 border-t border-slate-700/60 pt-5 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-amber-400" />
                <span>Free delivery over $50</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>30-day verified returns</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-indigo-300" />
                <span>Live order telemetry</span>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <Link
              to="/products/nx-lap-001"
              className="group relative overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900/60 p-3 transition-colors hover:border-indigo-400"
            >
              <div className="aspect-[4/3] overflow-hidden rounded-lg bg-slate-800">
                <ProductImage
                  src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80"
                  alt="ZenithBook Pro 16"
                  priority
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="mt-2.5">
                <span className="text-[10px] font-bold tracking-wider text-amber-300 uppercase">
                  Workstations
                </span>
                <div className="truncate text-xs font-semibold text-white">
                  ZenithBook Pro 16&quot; M4 Max
                </div>
              </div>
            </Link>

            <Link
              to="/products/nx-elec-001"
              className="group relative overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900/60 p-3 transition-colors hover:border-indigo-400"
            >
              <div className="aspect-[4/3] overflow-hidden rounded-lg bg-slate-800">
                <ProductImage
                  src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80"
                  alt="AetherSound Studio Pro"
                  priority
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="mt-2.5">
                <span className="text-[10px] font-bold tracking-wider text-indigo-300 uppercase">
                  20% Off Deal
                </span>
                <div className="truncate text-xs font-semibold text-white">
                  AetherSound Studio Pro ANC
                </div>
              </div>
            </Link>

            <Link
              to="/products/nx-home-001"
              className="group col-span-2 flex items-center gap-4 overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900/70 p-3 transition-colors hover:border-indigo-400"
            >
              <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-800">
                <ProductImage
                  src="https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=500&q=80"
                  alt="BaristaCraft Espresso"
                  priority
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
                  Home & Kitchen Highlight
                </span>
                <div className="truncate text-sm font-bold text-white">
                  BaristaCraft Dual-Boiler Espresso Machine
                </div>
                <div className="mt-0.5 text-xs text-slate-300">
                  Save $150 · Free Express Delivery
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-white" />
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-6 max-w-[1440px] space-y-6 px-3 sm:px-6">
        {isError && (
          <BackendErrorBanner
            title="Product Catalog Service Unavailable"
            message={
              error instanceof Error
                ? error.message
                : 'Unable to connect to the NEXORA Product microservice.'
            }
            onRetry={() => void refetch()}
          />
        )}

        {/* 10 Category Navigation Tiles */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-slate-900 sm:text-xl">
              Shop by Category
            </h2>
            <Link
              to="/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              All departments <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={`/products?category=${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition-all hover:border-indigo-300 hover:bg-white hover:shadow-sm"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-200">
                  <ProductImage
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-2.5">
                  <div className="text-xs font-bold text-slate-900 group-hover:text-indigo-600">
                    {cat.name}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-500">
                    {cat.description}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {isLoading ? (
          <div className="space-y-6">
            <ProductSkeleton count={4} />
            <ProductSkeleton count={4} />
          </div>
        ) : (
          <>
            <ProductSection
              title="Today's Deals"
              subtitle="Verified price drops updated daily across top departments"
              viewAllTo="/products?tag=todays_deal"
              products={todaysDeals}
              badge={<Tag className="h-5 w-5 text-rose-600" />}
            />

            <ProductSection
              title="Best Sellers"
              subtitle="Most purchased items by NEXORA customers this week"
              viewAllTo="/products?tag=best_seller"
              products={bestSellers}
              badge={<Flame className="h-5 w-5 text-amber-500" />}
            />

            <ProductSection
              title="Trending Electronics"
              subtitle="Flagship audio, smartphones, and workstation hardware"
              viewAllTo="/products?category=electronics"
              products={trendingElectronics}
              badge={<Zap className="h-5 w-5 text-indigo-600" />}
            />

            <ProductSection
              title="Recommended for You"
              subtitle="Selected based on high ratings and verified fulfillment"
              viewAllTo="/products?tag=recommended"
              products={recommended}
              badge={<Sparkles className="h-5 w-5 text-indigo-600" />}
            />

            {recentlyViewed.length > 0 && (
              <ProductSection
                title="Recently Viewed"
                subtitle="Pick up where you left off"
                viewAllTo="/account?tab=recent"
                products={recentlyViewed}
                badge={<Clock className="h-5 w-5 text-slate-600" />}
              />
            )}

            <ProductSection
              title="New Arrivals"
              subtitle="Latest releases added to the NEXORA catalog"
              viewAllTo="/products?tag=new_arrival"
              products={newArrivals}
            />

            <ProductSection
              title="Limited-Time Offers"
              subtitle="Short-window promotions while inventory lasts"
              viewAllTo="/products?tag=limited_offer"
              products={limitedOffers}
            />
          </>
        )}
      </div>
    </div>
  );
}
