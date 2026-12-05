import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Package,
  Truck,
  XCircle,
} from 'lucide-react';
import { BackendErrorBanner } from '@/components/common/BackendErrorBanner';
import { ProductImage } from '@/components/common/ProductImage';
import { orderService } from '@/services/orderService';
import { useUiStore } from '@/stores/uiStore';
import type { OrderStatus } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils/formatters';

const ORDER_STATUS_SEQUENCE: Array<{ status: OrderStatus; label: string }> = [
  { status: 'ORDER_PLACED', label: 'Order placed' },
  { status: 'PAYMENT_CONFIRMED', label: 'Payment confirmed' },
  { status: 'PROCESSING', label: 'Processing' },
  { status: 'PACKED', label: 'Packed' },
  { status: 'SHIPPED', label: 'Shipped' },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
  { status: 'DELIVERED', label: 'Delivered' },
];

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const demoAdapterActive = useUiStore((s) => s.demoAdapterActive);

  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['order', id, demoAdapterActive],
    queryFn: () => orderService.getOrderById(id!),
    enabled: Boolean(id),
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1100px] px-4 py-8">
        <div className="skeleton-shimmer h-64 rounded-2xl border border-slate-200" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-[1100px] px-4 py-8">
        <BackendErrorBanner
          title="Unable to Load Order Details"
          message={error instanceof Error ? error.message : 'Order service unavailable.'}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8">
          <h1 className="font-display text-lg font-bold text-slate-900">Order Not Found</h1>
          <Link to="/orders" className="mt-4 inline-block text-xs font-semibold text-indigo-600">
            ← Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  const isCancelled = order.currentStatus === 'CANCELLED';

  return (
    <div className="mx-auto max-w-[1100px] space-y-6 px-3 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All Orders
          </Link>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
            Order #{order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Placed on {formatDateTime(order.createdAt)} · Transaction {order.paymentTransactionId}
          </p>
        </div>

        <Link
          to={`/support?order=${order.orderNumber}`}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Need Help with this Order?
        </Link>
      </div>

      {/* Order Tracking Timeline */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isCancelled ? (
              <XCircle className="h-5 w-5 text-rose-600" />
            ) : (
              <Truck className="h-5 w-5 text-indigo-600" />
            )}
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              {isCancelled
                ? 'Order Cancelled'
                : `Status: ${order.currentStatus.replace(/_/g, ' ')}`}
            </h2>
          </div>
          {order.trackingNumber && (
            <span className="rounded-lg bg-slate-100 px-3 py-1 font-mono text-xs text-slate-700">
              {order.carrier}: {order.trackingNumber}
            </span>
          )}
        </div>

        <ol className="space-y-4">
          {ORDER_STATUS_SEQUENCE.map((step) => {
            const event = order.timeline.find((t) => t.status === step.status);
            const completed = Boolean(event);
            return (
              <li key={step.status} className="flex items-start gap-3">
                <div className="mt-0.5">
                  {completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-300" />
                  )}
                </div>
                <div className="flex-1 border-b border-slate-100 pb-3 last:border-none">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-sm font-bold ${
                        completed ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </span>
                    {event && (
                      <span className="font-mono text-xs text-slate-500">
                        {formatDateTime(event.timestamp)}
                      </span>
                    )}
                  </div>
                  {event && (
                    <p className="mt-0.5 text-xs text-slate-600">
                      {event.description}
                      {event.location ? ` · ${event.location}` : ''}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Items & Shipping Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
          <h2 className="mb-4 flex items-center gap-2 font-display text-base font-extrabold text-slate-900">
            <Package className="h-4 w-4 text-indigo-600" />
            Items in Shipment
          </h2>
          <div className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <div key={item.productId} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                  <ProductImage src={item.image} alt={item.title} />
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/products/${item.productId}`}
                    className="text-sm font-bold text-slate-900 hover:text-indigo-600"
                  >
                    {item.title}
                  </Link>
                  <div className="text-xs text-slate-500">
                    SKU: {item.sku} · Qty: {item.quantity} × {formatCurrency(item.unitPrice)}
                  </div>
                </div>
                <div className="text-sm font-extrabold text-slate-900">
                  {formatCurrency(item.lineTotal)}
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs shadow-xs">
            <h3 className="font-display text-sm font-extrabold text-slate-900">
              Delivery Address
            </h3>
            <p className="mt-2 leading-relaxed text-slate-600">
              <strong className="text-slate-900">{order.shippingAddress.fullName}</strong>
              <br />
              {order.shippingAddress.line1}
              {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
              {order.shippingAddress.postalCode}
              <br />
              {order.shippingAddress.country}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs shadow-xs">
            <h3 className="font-display text-sm font-extrabold text-slate-900">Payment Summary</h3>
            <dl className="mt-3 space-y-1.5">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal</dt>
                <dd>{formatCurrency(order.totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Delivery</dt>
                <dd>
                  {order.totals.deliveryFee === 0
                    ? 'FREE'
                    : formatCurrency(order.totals.deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Tax</dt>
                <dd>{formatCurrency(order.totals.taxAmount)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900">
                <dt>Grand Total</dt>
                <dd>{formatCurrency(order.totals.grandTotal)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
