import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { ProductImage } from '@/components/common/ProductImage';
import { calculateCartTotals, useCartStore } from '@/stores/cartStore';
import { formatCurrency } from '@/utils/formatters';

export function CartPage() {
  const navigate = useNavigate();
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  const totals = calculateCartTotals(items);
  const hasUnavailableItem = items.some(
    (i) => i.stockStatus === 'out_of_stock' || i.quantity > i.maxQuantity || i.quantity < 1
  );

  const handleQtyChange = (productId: string, nextQty: number) => {
    const res = updateQuantity(productId, nextQty);
    if (!res.ok && res.error) {
      toast.error(res.error);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900">
            Your NEXORA Cart is Empty
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Explore today&apos;s deals, workstations, smart home devices, and daily essentials.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/products?tag=todays_deal"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              View Today&apos;s Deals
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-3 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Shopping Cart</h1>
          <p className="text-xs text-slate-500">{totals.itemCount} item(s) saved in your cart</p>
        </div>
        <button
          type="button"
          onClick={() => {
            clearCart();
            toast('Cart cleared');
          }}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Cart Items */}
        <div className="space-y-3 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
            >
              <Link
                to={`/products/${item.productId}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
              >
                <ProductImage src={item.image} alt={item.title} />
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-indigo-600 uppercase">
                      {item.brand}
                    </span>
                    <Link
                      to={`/products/${item.productId}`}
                      className="block font-display text-sm font-bold text-slate-900 hover:text-indigo-600"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Sold by {item.sellerName} · SKU: {item.sku}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-base font-extrabold text-slate-900">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </div>
                    {item.originalPrice && item.originalPrice > item.unitPrice && (
                      <div className="text-xs text-slate-400 line-through">
                        {formatCurrency(item.originalPrice * item.quantity)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-slate-50">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={item.quantity <= 1}
                        onClick={() => handleQtyChange(item.productId, item.quantity - 1)}
                        className="p-1.5 text-slate-700 hover:bg-slate-200 disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[2rem] text-center text-xs font-bold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={item.quantity >= item.maxQuantity}
                        onClick={() => handleQtyChange(item.productId, item.quantity + 1)}
                        className="p-1.5 text-slate-700 hover:bg-slate-200 disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      Max {item.maxQuantity} available
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      removeItem(item.productId);
                      toast('Removed from cart');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="font-display text-lg font-extrabold text-slate-900">Order Summary</h2>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal ({totals.itemCount} items)</dt>
                <dd className="font-semibold text-slate-900">{formatCurrency(totals.subtotal)}</dd>
              </div>
              {totals.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Item Discounts</dt>
                  <dd className="font-semibold">-{formatCurrency(totals.discountTotal)}</dd>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <dt>Delivery Charges</dt>
                <dd className="font-semibold text-slate-900">
                  {totals.deliveryFee === 0 ? (
                    <span className="text-emerald-700">FREE</span>
                  ) : (
                    formatCurrency(totals.deliveryFee)
                  )}
                </dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Estimated Tax (8%)</dt>
                <dd className="font-semibold text-slate-900">{formatCurrency(totals.taxAmount)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
                <dt>Total</dt>
                <dd>{formatCurrency(totals.grandTotal)}</dd>
              </div>
            </dl>

            {totals.deliveryFee > 0 && (
              <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-indigo-50 p-2.5 text-xs text-indigo-800">
                <Truck className="h-4 w-4 shrink-0" />
                Add {formatCurrency(50 - totals.subtotal)} more for FREE Express Delivery.
              </p>
            )}

            <button
              type="button"
              disabled={hasUnavailableItem}
              onClick={() => navigate('/checkout')}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-slate-200"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>

            <Link
              to="/products"
              className="mt-2.5 block w-full rounded-lg border border-slate-300 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Continue Shopping
            </Link>

            <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Protected by NEXORA 30-day Buyer Guarantee</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
