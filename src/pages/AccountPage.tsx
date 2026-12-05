import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Clock,
  Heart,
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { ProductCard } from '@/components/product/ProductCard';
import { orderService } from '@/services/orderService';
import { productService } from '@/services/productService';
import { useAuthStore } from '@/stores/authStore';
import { useUiStore } from '@/stores/uiStore';
import { formatCurrency, formatDate } from '@/utils/formatters';

type AccountTab = 'profile' | 'addresses' | 'orders' | 'wishlist' | 'recent';

export function AccountPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as AccountTab) || 'profile';

  const session = useAuthStore((s) => s.session);
  const clearSession = useAuthStore((s) => s.clearSession);

  const deliveryLocation = useUiStore((s) => s.deliveryLocation);
  const wishlistIds = useUiStore((s) => s.wishlistIds);
  const recentlyViewedIds = useUiStore((s) => s.recentlyViewedIds);
  const demoAdapterActive = useUiStore((s) => s.demoAdapterActive);

  const { data: catalogData } = useQuery({
    queryKey: ['products', 'account', demoAdapterActive],
    queryFn: () => productService.listProducts({ page: 1, pageSize: 50 }),
    retry: 1,
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['orders', 'account', demoAdapterActive],
    queryFn: () => orderService.listOrders(),
    retry: 1,
  });

  const allProducts = catalogData?.items ?? [];
  const wishlistProducts = allProducts.filter((p) => wishlistIds.includes(p.id));
  const recentProducts = recentlyViewedIds
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const tabs: Array<{ id: AccountTab; label: string; icon: React.ReactNode }> = [
    { id: 'profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
    { id: 'orders', label: 'Order History', icon: <Package className="h-4 w-4" /> },
    { id: 'addresses', label: 'Saved Addresses', icon: <MapPin className="h-4 w-4" /> },
    {
      id: 'wishlist',
      label: `Wishlist (${wishlistIds.length})`,
      icon: <Heart className="h-4 w-4" />,
    },
    {
      id: 'recent',
      label: `Recently Viewed (${recentlyViewedIds.length})`,
      icon: <Clock className="h-4 w-4" />,
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-slate-900">
              {session ? session.user.fullName : 'Guest Account'}
            </h1>
            <p className="text-xs text-slate-500">
              {session
                ? `${session.user.email} · ${session.user.membershipTier}`
                : 'Sign in to sync with live NEXORA Identity Service'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {session ? (
            <button
              type="button"
              onClick={() => {
                clearSession();
                toast('Signed out');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav className="space-y-1 rounded-xl border border-slate-200 bg-white p-2 shadow-xs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSearchParams({ tab: tab.id })}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-9">
          {activeTab === 'profile' && (
            <div>
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                Customer Profile
              </h2>
              {session ? (
                <dl className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <dt className="text-slate-500">Full Name</dt>
                    <dd className="mt-1 font-bold text-slate-900">{session.user.fullName}</dd>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <dt className="text-slate-500">Email</dt>
                    <dd className="mt-1 font-bold text-slate-900">{session.user.email}</dd>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <dt className="text-slate-500">Phone</dt>
                    <dd className="mt-1 font-bold text-slate-900">{session.user.phone || '—'}</dd>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <dt className="text-slate-500">Membership</dt>
                    <dd className="mt-1 flex items-center gap-1 font-bold text-indigo-700">
                      <ShieldCheck className="h-4 w-4" />
                      {session.user.membershipTier}
                    </dd>
                  </div>
                </dl>
              ) : (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600">
                  You are currently browsing without an authenticated Identity session.{' '}
                  <Link to="/login" className="font-semibold text-indigo-600 underline">
                    Sign in
                  </Link>{' '}
                  or{' '}
                  <Link to="/register" className="font-semibold text-indigo-600 underline">
                    create an account
                  </Link>{' '}
                  when the Identity service is running.
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div>
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                Saved Delivery Addresses
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">Active Delivery Destination</span>
                    <span className="rounded bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      Default
                    </span>
                  </div>
                  <p className="mt-2 text-slate-700">
                    {deliveryLocation.city}, {deliveryLocation.postalCode}
                    <br />
                    {deliveryLocation.country}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  Recent Orders
                </h2>
                <Link to="/orders" className="text-xs font-semibold text-indigo-600">
                  View Full Order Tracker →
                </Link>
              </div>
              {orders.length === 0 ? (
                <p className="mt-4 text-xs text-slate-500">No orders found.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {orders.map((order) => (
                    <Link
                      key={order.id}
                      to={`/orders/${order.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 text-xs transition-colors hover:border-indigo-300"
                    >
                      <div>
                        <div className="font-mono font-bold text-slate-900">
                          {order.orderNumber}
                        </div>
                        <div className="text-slate-500">
                          Placed {formatDate(order.createdAt)} · {order.items.length} item(s)
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-900">
                          {formatCurrency(order.totals.grandTotal)}
                        </div>
                        <span className="inline-block rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                          {order.currentStatus.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div>
              <h2 className="mb-4 font-display text-lg font-extrabold text-slate-900">
                Your Wishlist
              </h2>
              {wishlistProducts.length === 0 ? (
                <p className="text-xs text-slate-500">No saved items in your wishlist yet.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {wishlistProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'recent' && (
            <div>
              <h2 className="mb-4 font-display text-lg font-extrabold text-slate-900">
                Recently Viewed Products
              </h2>
              {recentProducts.length === 0 ? (
                <p className="text-xs text-slate-500">You have not viewed any products yet.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {recentProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
