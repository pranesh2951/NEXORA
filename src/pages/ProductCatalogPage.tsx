import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Filter,
  LayoutGrid,
  List,
  PackageSearch,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { BackendErrorBanner } from '@/components/common/BackendErrorBanner';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductSkeleton } from '@/components/product/ProductSkeleton';
import { CATEGORIES } from '@/data/catalog';
import { telemetry } from '@/instrumentation/telemetry';
import { productService } from '@/services/productService';
import { useUiStore } from '@/stores/uiStore';
import type { CategorySlug, Product, SortOption } from '@/types';

const PAGE_SIZE = 8;

export function ProductCatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const demoAdapterActive = useUiStore((s) => s.demoAdapterActive);

  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const query = searchParams.get('q') || '';
  const category = (searchParams.get('category') as CategorySlug | 'all') || 'all';
  const tag = (searchParams.get('tag') as Product['tags'][number] | null) || undefined;
  const sort = (searchParams.get('sort') as SortOption) || 'relevance';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const selectedBrands = useMemo(
    () => (searchParams.get('brands') ? searchParams.get('brands')!.split(',') : []),
    [searchParams]
  );
  const minPrice = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined;
  const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;
  const minRating = searchParams.get('minRating')
    ? Number(searchParams.get('minRating'))
    : undefined;
  const inStockOnly = searchParams.get('inStock') === 'true';

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      'products',
      'catalog',
      query,
      category,
      tag,
      selectedBrands,
      minPrice,
      maxPrice,
      minRating,
      inStockOnly,
      sort,
      page,
      demoAdapterActive,
    ],
    queryFn: () =>
      productService.listProducts({
        query: query || undefined,
        category,
        tag,
        brands: selectedBrands.length > 0 ? selectedBrands : undefined,
        minPrice,
        maxPrice,
        minRating,
        inStockOnly,
        sort,
        page,
        pageSize: PAGE_SIZE,
      }),
    retry: 1,
  });

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value === null || value === '') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') {
      next.set('page', '1');
    }
    setSearchParams(next);
  };

  const toggleBrand = (brand: string) => {
    const exists = selectedBrands.includes(brand);
    const nextBrands = exists
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand];
    updateParam('brands', nextBrands.length > 0 ? nextBrands.join(',') : null);
    telemetry.trackCustomerInteraction('filter_brand', brand, { active: !exists });
  };

  const clearAllFilters = () => {
    const next = new URLSearchParams();
    if (query) next.set('q', query);
    setSearchParams(next);
  };

  const activeCategoryName =
    category === 'all'
      ? 'All Departments'
      : CATEGORIES.find((c) => c.slug === category)?.name || category;

  const filterSidebar = (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase">Category</h3>
        <div className="mt-2.5 space-y-1">
          <button
            type="button"
            onClick={() => updateParam('category', null)}
            className={`block w-full rounded-md px-2.5 py-1.5 text-left text-xs ${
              category === 'all'
                ? 'bg-indigo-50 font-bold text-indigo-700'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            All Departments
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => updateParam('category', cat.slug)}
              className={`block w-full rounded-md px-2.5 py-1.5 text-left text-xs ${
                category === cat.slug
                  ? 'bg-indigo-50 font-bold text-indigo-700'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase">Availability</h3>
        <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : null)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          In Stock Only
        </label>
      </div>

      {/* Price Range */}
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase">Price Range</h3>
        <div className="mt-2.5 space-y-1.5 text-xs">
          {[
            { label: 'Any Price', min: null, max: null },
            { label: 'Under $100', min: null, max: '100' },
            { label: '$100 to $500', min: '100', max: '500' },
            { label: '$500 to $1,000', min: '500', max: '1000' },
            { label: '$1,000 & Above', min: '1000', max: null },
          ].map((preset) => {
            const active =
              (minPrice ? String(minPrice) : null) === preset.min &&
              (maxPrice ? String(maxPrice) : null) === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  if (preset.min) next.set('minPrice', preset.min);
                  else next.delete('minPrice');
                  if (preset.max) next.set('maxPrice', preset.max);
                  else next.delete('maxPrice');
                  next.set('page', '1');
                  setSearchParams(next);
                }}
                className={`block w-full rounded-md px-2.5 py-1.5 text-left ${
                  active
                    ? 'bg-indigo-50 font-bold text-indigo-700'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Customer Rating */}
      <div className="border-t border-slate-200 pt-4">
        <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase">
          Customer Rating
        </h3>
        <div className="mt-2.5 space-y-1.5 text-xs">
          {[
            { label: '4.5 Stars & Up', val: '4.5' },
            { label: '4.0 Stars & Up', val: '4.0' },
            { label: 'All Ratings', val: null },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => updateParam('minRating', opt.val)}
              className={`block w-full rounded-md px-2.5 py-1.5 text-left ${
                (minRating ? String(minRating) : null) === opt.val
                  ? 'bg-indigo-50 font-bold text-indigo-700'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      {data && data.availableBrands.length > 0 && (
        <div className="border-t border-slate-200 pt-4">
          <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase">Brand</h3>
          <div className="mt-2.5 max-h-48 space-y-1.5 overflow-y-auto pr-1 text-xs">
            {data.availableBrands.map((brand) => (
              <label key={brand} className="flex cursor-pointer items-center gap-2 text-slate-700">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                {brand}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-6 sm:px-6">
      {/* Top Result Header */}
      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-lg font-extrabold text-slate-900 sm:text-xl">
            {query ? `Search results for "${query}"` : activeCategoryName}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {data
              ? `Showing ${data.items.length} of ${data.total} verified products`
              : 'Loading catalog...'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 lg:hidden"
          >
            <Filter className="h-3.5 w-3.5" />
            Filters
          </button>

          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
            <label htmlFor="sort-select" className="text-xs font-medium text-slate-600">
              Sort:
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-600 focus:outline-none"
            >
              <option value="relevance">Relevance</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Customer Rating</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>

          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              aria-label="Grid view"
              className={`rounded-md p-1.5 ${
                layout === 'grid' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayout('list')}
              aria-label="List view"
              className={`rounded-md p-1.5 ${
                layout === 'list' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-sm font-bold text-slate-900">Filters</span>
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Reset
              </button>
            </div>
            {filterSidebar}
          </div>
        </aside>

        {/* Product Results */}
        <div className="lg:col-span-9">
          {isError && (
            <div className="mb-5">
              <BackendErrorBanner
                title="Catalog Service Error"
                message={error instanceof Error ? error.message : 'Failed to load products.'}
                onRetry={() => void refetch()}
              />
            </div>
          )}

          {isLoading ? (
            <ProductSkeleton count={8} />
          ) : data && data.items.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
              <PackageSearch className="mx-auto h-12 w-12 text-slate-300" />
              <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
                No matching products found
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Try adjusting your active filters, brand selection, or search keywords.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div
                className={
                  layout === 'grid'
                    ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'
                    : 'space-y-4'
                }
              >
                {data?.items.map((product) => (
                  <ProductCard key={product.id} product={product} layout={layout} />
                ))}
              </div>

              {/* Pagination */}
              {data && data.totalPages > 1 && (
                <nav
                  aria-label="Catalog pagination"
                  className="mt-6 flex items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', String(page - 1))}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {Array.from({ length: data.totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => updateParam('page', String(pageNum))}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                          pageNum === page
                            ? 'bg-indigo-600 text-white'
                            : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={page >= data.totalPages}
                    onClick={() => updateParam('page', String(page + 1))}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-3">
              <span className="font-display text-base font-bold text-slate-900">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{filterSidebar}</div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-3 w-full rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white"
            >
              Show Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
