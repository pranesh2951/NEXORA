import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Package, Truck } from 'lucide-react';
import { BackendErrorBanner } from '@/components/common/BackendErrorBanner';
import { ProductImage } from '@/components/common/ProductImage';
import { orderService } from '@/services/orderService';
import { useUiStore } from '@/stores/uiStore';
import { formatCurrency, formatDate } from '@/utils/formatters';

export function OrdersPage() {
  const demoAdapterActive = useUiStore((s) => s.demoAdapterActive);

  const {
    data: orders = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['orders', 'list', demoAdapterActive],
    queryFn: () => orderService.listOrders(),
    retry: 1,
  });

  return (
    <div className="mx-auto max-w-[1200px] px-3 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Your Orders</h1>
          <p className="text-xs text-slate-500">
            Track shipments, inspect order timelines, and manage returns
          </p>
        </div>
        <Link
          to="/support"
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Order Support
        </Link>
      </div>

      {isError && (
        <div className="mb-5">
          <BackendErrorBanner
            title="Order Service Unavailable"
            message={error instanceof Error ? error.message : 'Unable to fetch order history.'}
            onRetry={() => void refetch()}
          />
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="skeleton-shimmer h-36 rounded-2xl border border-slate-200" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <Package className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">No orders yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Orders placed through NEXORA Checkout appear here with live tracking timelines.
          </p>
          <Link
            to="/products"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs">
                <div className="flex flex-wrap gap-6">
                  <div>
                    <span className="text-slate-500 uppercase">Order Placed</span>
                    <div className="font-semibold text-slate-900">
                      {formatDate(order.createdAt)}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase">Total</span>
                    <div className="font-bold text-slate-900">
                      {formatCurrency(order.totals.grandTotal)}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase">Ship To</span>
                    <div className="font-semibold text-slate-900">
                      {order.shippingAddress.city}, {order.shippingAddress.state}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-slate-500">ORDER #</span>
                  <span className="ml-1 font-mono font-bold text-slate-900">
                    {order.orderNumber}
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-indigo-600" />
                    <span className="text-sm font-bold text-slate-900">
                      {order.currentStatus.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs text-slate-500">
                      · Est. delivery {order.estimatedDeliveryDate}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {order.items.map((item) => (
                      <div key={item.productId} className="flex items-center gap-2.5">
                        <div className="h-12 w-12 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                          <ProductImage src={item.image} alt={item.title} />
                        </div>
                        <div className="max-w-[220px]">
                          <div className="truncate text-xs font-semibold text-slate-900">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-500">Qty: {item.quantity}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  to={`/orders/${order.id}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  View Timeline & Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
