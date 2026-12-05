import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Info,
  Loader2,
  MapPin,
  PackageCheck,
  ShieldAlert,
  Smartphone,
  Truck,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { ProductImage } from '@/components/common/ProductImage';
import { telemetry } from '@/instrumentation/telemetry';
import { orderService } from '@/services/orderService';
import { paymentService } from '@/services/paymentService';
import { useAuthStore } from '@/stores/authStore';
import { calculateCartTotals, useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import type { Order, PaymentMethod } from '@/types';
import { formatCurrency } from '@/utils/formatters';

type CheckoutStep = 1 | 2 | 3 | 4 | 5;

const STEPS: Array<{ step: CheckoutStep; label: string }> = [
  { step: 1, label: 'Customer Info' },
  { step: 2, label: 'Delivery Address' },
  { step: 3, label: 'Order Summary' },
  { step: 4, label: 'Simulated Payment' },
  { step: 5, label: 'Confirmation' },
];

export function CheckoutPage() {
  const session = useAuthStore((s) => s.session);
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const deliveryLocation = useUiStore((s) => s.deliveryLocation);

  const totals = calculateCartTotals(items);

  const [step, setStep] = useState<CheckoutStep>(1);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  // Step 1: Customer Info
  const [fullName, setFullName] = useState(session?.user.fullName || 'Alex Mercer');
  const [email, setEmail] = useState(session?.user.email || 'alex.mercer@nexora-demo.local');
  const [phone, setPhone] = useState(session?.user.phone || '+1 206-555-0194');

  // Step 2: Address
  const [addressLine1, setAddressLine1] = useState('410 Terry Ave N');
  const [addressLine2, setAddressLine2] = useState('Suite 402');
  const [city, setCity] = useState(deliveryLocation.city);
  const [stateCode, setStateCode] = useState('WA');
  const [postalCode, setPostalCode] = useState(deliveryLocation.postalCode);
  const [country, setCountry] = useState(deliveryLocation.country);

  // Step 4: Simulated Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('SIMULATED_CARD');
  const [testCardLast4, setTestCardLast4] = useState('4242');
  const [testCardExpiry, setTestCardExpiry] = useState('12/28');
  const [testUpiId, setTestUpiId] = useState('nexora.test@simupi');

  if (items.length === 0 && step !== 5) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
          <h1 className="font-display text-xl font-bold text-slate-900">Your cart is empty</h1>
          <p className="mt-2 text-sm text-slate-600">
            Add products to your cart before starting checkout.
          </p>
          <Link
            to="/products"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Browse Catalog
          </Link>
        </div>
      </div>
    );
  }

  const validateStep1 = (): boolean => {
    if (!fullName.trim() || !email.includes('@') || phone.trim().length < 7) {
      toast.error('Please enter valid customer name, email, and phone number.');
      return false;
    }
    return true;
  };

  const validateStep2 = (): boolean => {
    if (!addressLine1.trim() || !city.trim() || !stateCode.trim() || !postalCode.trim()) {
      toast.error('Please complete all required delivery address fields.');
      return false;
    }
    return true;
  };

  const handlePlaceOrder = async () => {
    setCheckoutError(null);
    setSubmitting(true);

    try {
      const draftId = `draft-${crypto.randomUUID().slice(0, 8)}`;
      const paymentResult = await paymentService.processSimulatedPayment({
        orderDraftId: draftId,
        amount: totals.grandTotal,
        currency: 'USD',
        method: paymentMethod,
        testCardLast4: paymentMethod === 'SIMULATED_CARD' ? testCardLast4 : undefined,
        testCardExpiry: paymentMethod === 'SIMULATED_CARD' ? testCardExpiry : undefined,
        testUpiId: paymentMethod === 'SIMULATED_UPI' ? testUpiId : undefined,
      });

      if (paymentResult.status === 'FAILED') {
        const reason = paymentResult.failureReason || 'Simulated payment was declined.';
        telemetry.trackCheckoutFailure('payment', reason, totals.grandTotal);
        setCheckoutError(reason);
        toast.error('Payment failed', { description: reason });
        return;
      }

      const order = await orderService.createOrder({
        customerName: fullName.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim(),
        shippingAddress: {
          label: 'Checkout Delivery',
          fullName: fullName.trim(),
          phone: phone.trim(),
          line1: addressLine1.trim(),
          line2: addressLine2.trim() || undefined,
          city: city.trim(),
          state: stateCode.trim(),
          postalCode: postalCode.trim(),
          country: country.trim(),
        },
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        })),
        paymentMethod,
        paymentTransactionId: paymentResult.transactionId,
        totals,
      });

      setConfirmedOrder(order);
      clearCart();
      setStep(5);
      toast.success('Order placed successfully!', {
        description: `Order #${order.orderNumber}`,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Backend transaction failed. Order was NOT created.';
      telemetry.trackCheckoutFailure('order_submission', message, totals.grandTotal);
      setCheckoutError(message);
      toast.error('Order submission failed', { description: message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-3 py-6 sm:px-6">
      {/* Stepper */}
      <nav aria-label="Checkout progress" className="mb-6">
        <ol className="grid grid-cols-5 gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
          {STEPS.map((s) => {
            const done = step > s.step;
            const active = step === s.step;
            return (
              <li
                key={s.step}
                className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs ${
                  active
                    ? 'bg-indigo-50 font-bold text-indigo-700'
                    : done
                      ? 'font-semibold text-emerald-700'
                      : 'text-slate-400'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {done ? '✓' : s.step}
                </span>
                <span className="hidden truncate sm:inline">{s.label}</span>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Step 5: Confirmation */}
      {step === 5 && confirmedOrder ? (
        <div className="mx-auto max-w-2xl rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="h-9 w-9 shrink-0" />
            <div>
              <h1 className="font-display text-2xl font-extrabold text-slate-900">
                Order Confirmed
              </h1>
              <p className="text-xs text-slate-600">
                Confirmation sent to {confirmedOrder.customerEmail}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-3">
            <div>
              <span className="text-slate-500">Order Number</span>
              <div className="mt-0.5 font-mono font-bold text-slate-900">
                {confirmedOrder.orderNumber}
              </div>
            </div>
            <div>
              <span className="text-slate-500">Simulated Transaction ID</span>
              <div className="mt-0.5 font-mono font-bold text-slate-900">
                {confirmedOrder.paymentTransactionId}
              </div>
            </div>
            <div>
              <span className="text-slate-500">Total Charged</span>
              <div className="mt-0.5 font-bold text-slate-900">
                {formatCurrency(confirmedOrder.totals.grandTotal)}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to={`/orders/${confirmedOrder.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <PackageCheck className="h-4 w-4" />
              Track Order Live
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Active Step Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-8">
            {checkoutError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900"
              >
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <div className="font-bold">Transaction Failed — Order Not Placed</div>
                  <p className="mt-1">{checkoutError}</p>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <h1 className="flex items-center gap-2 font-display text-xl font-extrabold text-slate-900">
                  <User className="h-5 w-5 text-indigo-600" />
                  1. Customer Information
                </h1>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => validateStep1() && setStep(2)}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Continue to Delivery Address
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h1 className="flex items-center gap-2 font-display text-xl font-extrabold text-slate-900">
                  <MapPin className="h-5 w-5 text-indigo-600" />
                  2. Delivery Address
                </h1>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Street Address
                    </label>
                    <input
                      type="text"
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Apartment / Suite (Optional)
                    </label>
                    <input
                      type="text"
                      value={addressLine2}
                      onChange={(e) => setAddressLine2(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">State</label>
                    <input
                      type="text"
                      value={stateCode}
                      onChange={(e) => setStateCode(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Country</label>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="mt-6 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => validateStep2() && setStep(3)}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Review Order Summary
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h1 className="font-display text-xl font-extrabold text-slate-900">
                  3. Review Order Summary
                </h1>
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
                  <div className="font-bold text-slate-900">Shipping To:</div>
                  <p className="mt-1">
                    {fullName} · {phone}
                    <br />
                    {addressLine1} {addressLine2 && `, ${addressLine2}`}
                    <br />
                    {city}, {stateCode} {postalCode}, {country}
                  </p>
                </div>

                <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {items.map((item) => (
                    <div key={item.productId} className="flex items-center gap-3 p-3">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        <ProductImage src={item.image} alt={item.title} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-bold text-slate-900">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Qty: {item.quantity} × {formatCurrency(item.unitPrice)}
                        </div>
                      </div>
                      <div className="text-xs font-bold text-slate-900">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Proceed to Simulated Payment
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <h1 className="font-display text-xl font-extrabold text-slate-900">
                  4. Simulated Payment
                </h1>

                <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <div>
                    <span className="font-bold">Simulation Environment Notice:</span> Never enter
                    real credit cards, bank credentials, or sensitive financial data. Use the test
                    tokens below.
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {/* Simulated Card */}
                  <label
                    className={`block cursor-pointer rounded-xl border p-4 transition-colors ${
                      paymentMethod === 'SIMULATED_CARD'
                        ? 'border-indigo-600 bg-indigo-50/40'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'SIMULATED_CARD'}
                        onChange={() => setPaymentMethod('SIMULATED_CARD')}
                      />
                      <CreditCard className="h-4 w-4 text-indigo-600" />
                      <span className="text-sm font-bold text-slate-900">
                        Simulated Credit / Debit Card
                      </span>
                    </div>

                    {paymentMethod === 'SIMULATED_CARD' && (
                      <div className="mt-3 grid grid-cols-1 gap-3 pl-7 sm:grid-cols-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600">
                            Test Card Last 4 Digits
                          </label>
                          <select
                            value={testCardLast4}
                            onChange={(e) => setTestCardLast4(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                          >
                            <option value="4242">4242 — Simulated Approval</option>
                            <option value="0002">0002 — Simulated Decline (Test Error)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600">
                            Test Expiry
                          </label>
                          <input
                            type="text"
                            value={testCardExpiry}
                            onChange={(e) => setTestCardExpiry(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                    )}
                  </label>

                  {/* Simulated UPI */}
                  <label
                    className={`block cursor-pointer rounded-xl border p-4 transition-colors ${
                      paymentMethod === 'SIMULATED_UPI'
                        ? 'border-indigo-600 bg-indigo-50/40'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'SIMULATED_UPI'}
                        onChange={() => setPaymentMethod('SIMULATED_UPI')}
                      />
                      <Smartphone className="h-4 w-4 text-indigo-600" />
                      <span className="text-sm font-bold text-slate-900">Simulated UPI</span>
                    </div>
                    {paymentMethod === 'SIMULATED_UPI' && (
                      <div className="mt-3 pl-7">
                        <label className="block text-[11px] font-semibold text-slate-600">
                          Test VPA (use fail@simupi to test failure)
                        </label>
                        <input
                          type="text"
                          value={testUpiId}
                          onChange={(e) => setTestUpiId(e.target.value)}
                          className="mt-1 w-full max-w-xs rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                    )}
                  </label>

                  {/* Cash on Delivery */}
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
                      paymentMethod === 'CASH_ON_DELIVERY'
                        ? 'border-indigo-600 bg-indigo-50/40'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'CASH_ON_DELIVERY'}
                      onChange={() => setPaymentMethod('CASH_ON_DELIVERY')}
                    />
                    <Truck className="h-4 w-4 text-indigo-600" />
                    <div>
                      <div className="text-sm font-bold text-slate-900">Cash on Delivery</div>
                      <div className="text-xs text-slate-500">
                        Pay upon physical courier handoff (simulated)
                      </div>
                    </div>
                  </label>
                </div>

                <div className="mt-6 flex justify-between">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handlePlaceOrder()}
                    className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-6 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>Place Order · {formatCurrency(totals.grandTotal)}</>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Totals Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="font-display text-base font-extrabold text-slate-900">
                Checkout Summary
              </h2>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <dt>Items ({totals.itemCount})</dt>
                  <dd className="font-semibold text-slate-900">
                    {formatCurrency(totals.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between text-slate-600">
                  <dt>Delivery</dt>
                  <dd className="font-semibold text-slate-900">
                    {totals.deliveryFee === 0 ? 'FREE' : formatCurrency(totals.deliveryFee)}
                  </dd>
                </div>
                <div className="flex justify-between text-slate-600">
                  <dt>Estimated Tax</dt>
                  <dd className="font-semibold text-slate-900">
                    {formatCurrency(totals.taxAmount)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-slate-900">
                  <dt>Order Total</dt>
                  <dd>{formatCurrency(totals.grandTotal)}</dd>
                </div>
              </dl>
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-[11px] text-slate-500">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <span>
                  Every checkout action emits OpenTelemetry traces and correlation IDs to Project
                  Sentinel.
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
