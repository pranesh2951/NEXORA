import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Database,
  Heart,
  MapPin,
  Menu,
  Package,
  Search,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { LocationModal } from '@/components/navigation/LocationModal';
import { CATEGORIES } from '@/data/catalog';
import { telemetry } from '@/instrumentation/telemetry';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';

const SECONDARY_LINKS = [
  { label: 'All Categories', to: '/products' },
  { label: "Today's Deals", to: '/products?tag=todays_deal' },
  { label: 'Electronics', to: '/products?category=electronics' },
  { label: 'Fashion', to: '/products?category=fashion' },
  { label: 'Home & Kitchen', to: '/products?category=home-kitchen' },
  { label: 'Computers', to: '/products?category=laptops' },
  { label: 'Books', to: '/products?category=books' },
  { label: 'Grocery', to: '/products?category=grocery' },
  { label: 'Customer Support', to: '/support' },
];

export function Header() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  const session = useAuthStore((s) => s.session);
  const items = useCartStore((s) => s.items);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const deliveryLocation = useUiStore((s) => s.deliveryLocation);
  const wishlistCount = useUiStore((s) => s.wishlistIds.length);
  const demoAdapterActive = useUiStore((s) => s.demoAdapterActive);
  const setDemoAdapterActive = useUiStore((s) => s.setDemoAdapterActive);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (searchCategory !== 'all') params.set('category', searchCategory);
    telemetry.trackCustomerInteraction('search_submit', searchQuery.trim() || 'empty', {
      category: searchCategory,
    });
    navigate(`/products${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleToggleDemoAdapter = () => {
    const next = !demoAdapterActive;
    setDemoAdapterActive(next);
    void queryClient.invalidateQueries();
  };

  return (
    <>
      <header className="sticky top-0 z-40 shadow-sm">
        {/* Top Primary Bar */}
        <div className="bg-[#0b1221] text-white">
          <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-3 py-2.5 sm:px-5 lg:gap-5">
            {/* Mobile Hamburger + Logo */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <Link
                to="/"
                className="flex items-center gap-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-slate-800/70"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 font-display text-lg font-extrabold text-white shadow-xs">
                  N
                </div>
                <div className="leading-none">
                  <span className="font-display text-lg font-extrabold tracking-tight text-white">
                    NEXORA
                  </span>
                  <span className="block text-[9px] font-medium tracking-widest text-indigo-300 uppercase">
                    Commerce
                  </span>
                </div>
              </Link>
            </div>

            {/* Deliver-to selector */}
            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-slate-800/80 md:flex"
            >
              <MapPin className="h-4 w-4 shrink-0 text-amber-400" />
              <div className="leading-tight">
                <span className="block text-[10px] text-slate-400">Deliver to</span>
                <span className="block max-w-[130px] truncate text-xs font-semibold text-white">
                  {deliveryLocation.city} {deliveryLocation.postalCode}
                </span>
              </div>
            </button>

            {/* Center Search Bar */}
            <form
              onSubmit={handleSearch}
              role="search"
              className="hidden flex-1 items-center overflow-hidden rounded-lg border border-slate-700 bg-white focus-within:ring-2 focus-within:ring-amber-400 sm:flex"
            >
              <div className="relative hidden border-r border-slate-200 bg-slate-100 md:block">
                <select
                  aria-label="Search category"
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  className="h-10 appearance-none bg-transparent pr-7 pl-3 text-xs font-medium text-slate-700 focus:outline-none"
                >
                  <option value="all">All</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>

              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search electronics, laptops, home appliances, books..."
                aria-label="Search products"
                className="h-10 flex-1 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />

              <button
                type="submit"
                aria-label="Search"
                className="flex h-10 items-center justify-center bg-amber-400 px-4 text-slate-950 transition-colors hover:bg-amber-300"
              >
                <Search className="h-4 w-4 stroke-[2.5]" />
              </button>
            </form>

            {/* Right Actions */}
            <div className="ml-auto flex items-center gap-1.5 sm:ml-0 sm:gap-2">
              <Link
                to={session ? '/account' : '/login'}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-slate-800/80"
              >
                <User className="h-4 w-4 text-slate-300 sm:hidden" />
                <div className="hidden leading-tight sm:block">
                  <span className="block text-[10px] text-slate-400">
                    {session ? `Hello, ${session.user.fullName.split(' ')[0]}` : 'Hello, Sign in'}
                  </span>
                  <span className="flex items-center gap-0.5 text-xs font-semibold text-white">
                    Account & Lists
                    <ChevronDown className="h-3 w-3 text-slate-400" />
                  </span>
                </div>
              </Link>

              <Link
                to="/orders"
                className="hidden rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-slate-800/80 md:block"
              >
                <span className="block text-[10px] text-slate-400">Returns</span>
                <span className="flex items-center gap-1 text-xs font-semibold text-white">
                  <Package className="h-3.5 w-3.5 text-indigo-400" />& Orders
                </span>
              </Link>

              <Link
                to="/account?tab=wishlist"
                aria-label={`Wishlist (${wishlistCount} items)`}
                className="relative hidden rounded-lg p-2 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white xl:flex"
              >
                <Heart className="h-5 w-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-indigo-500 px-1 text-[10px] font-bold text-white">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                aria-label={`Shopping cart with ${itemCount} items`}
                className="relative flex items-center gap-1.5 rounded-lg bg-slate-800/90 px-3 py-2 text-white transition-colors hover:bg-slate-700"
              >
                <ShoppingCart className="h-5 w-5 text-amber-400" />
                <span className="text-xs font-bold">{itemCount}</span>
                <span className="hidden text-xs font-medium text-slate-200 sm:inline">Cart</span>
              </Link>
            </div>
          </div>

          {/* Mobile Search Row */}
          <div className="px-3 pb-2.5 sm:hidden">
            <form
              onSubmit={handleSearch}
              role="search"
              className="flex items-center overflow-hidden rounded-lg bg-white"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search NEXORA..."
                aria-label="Search products"
                className="h-9 flex-1 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="flex h-9 items-center justify-center bg-amber-400 px-3.5 text-slate-950"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Secondary Navigation Bar */}
        <nav
          aria-label="Primary categories"
          className="border-b border-slate-800 bg-[#151f36] text-slate-200"
        >
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-3 py-1.5 sm:px-5">
            <div className="scrollbar-thin flex items-center gap-1 overflow-x-auto text-xs font-medium">
              {SECONDARY_LINKS.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className="shrink-0 rounded-md px-2.5 py-1.5 whitespace-nowrap transition-colors hover:bg-slate-800 hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <button
              type="button"
              onClick={handleToggleDemoAdapter}
              title="Toggle between live backend APIs and explicit offline Demo Adapter"
              className={`hidden shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors lg:inline-flex ${
                demoAdapterActive
                  ? 'border-amber-400/50 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25'
                  : 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20'
              }`}
            >
              <Database className="h-3 w-3" />
              {demoAdapterActive ? 'Demo Adapter: ON' : 'Live Backend Mode'}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between bg-[#0b1221] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-amber-400" />
                <span className="text-sm font-semibold">
                  {session ? session.user.fullName : 'Welcome to NEXORA'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLocationModalOpen(true);
                }}
                className="mb-4 flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs"
              >
                <MapPin className="h-4 w-4 text-indigo-600" />
                <div>
                  <div className="text-slate-500">Deliver to</div>
                  <div className="font-semibold text-slate-900">
                    {deliveryLocation.city}, {deliveryLocation.postalCode}
                  </div>
                </div>
              </button>

              <div className="space-y-1">
                <div className="px-2 pb-1 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Shop Departments
                </div>
                {SECONDARY_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-indigo-600"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div className="mt-5 space-y-1 border-t border-slate-200 pt-4">
                <div className="px-2 pb-1 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Your Account
                </div>
                <Link
                  to={session ? '/account' : '/login'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  {session ? 'Account Profile' : 'Sign In / Register'}
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Returns & Orders
                </Link>
                <Link
                  to="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Shopping Cart ({itemCount})
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <LocationModal open={locationModalOpen} onClose={() => setLocationModalOpen(false)} />
    </>
  );
}
