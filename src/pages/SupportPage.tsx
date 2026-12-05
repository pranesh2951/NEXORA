import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Headphones,
  HelpCircle,
  Loader2,
  Package,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import { supportService } from '@/services/supportService';
import type { SupportTicketCategory, SupportTicketResponse } from '@/types';

const FAQS = [
  {
    q: 'How do I track my NEXORA order in real time?',
    a: 'Visit Returns & Orders in the top navigation and select any order to view its 8-stage fulfillment timeline, carrier tracking number, and live timestamps.',
  },
  {
    q: 'What is NEXORA’s return and replacement policy?',
    a: 'Most electronics, home appliances, and apparel qualify for 30-day hassle-free returns. Smartphones have a 15-day return window.',
  },
  {
    q: 'How does simulated payment work in this environment?',
    a: 'NEXORA Commerce is a Project Sentinel simulation storefront. Test cards (such as 4242 for approval or 0002 for decline) and test UPI IDs trigger deterministic payment service responses without touching real financial networks.',
  },
  {
    q: 'Why do I see a Backend Service Unavailable message when Demo Adapter is off?',
    a: 'When Live Backend Mode is active, NEXORA connects directly to your Project Sentinel microservices and never fabricates responses if a service is down.',
  },
];

export function SupportPage() {
  const [searchParams] = useSearchParams();
  const initialOrder = searchParams.get('order') || '';

  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<SupportTicketCategory>(
    initialOrder ? 'ORDER_ISSUE' : 'PRODUCT_INQUIRY'
  );
  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [ticketReceipt, setTicketReceipt] = useState<SupportTicketResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!name.trim() || !email.includes('@') || !subject.trim() || !message.trim()) {
      toast.error('Please complete all required support fields.');
      return;
    }

    setSubmitting(true);
    try {
      const receipt = await supportService.submitTicket({
        name: name.trim(),
        email: email.trim(),
        category,
        orderNumber: orderNumber.trim() || undefined,
        subject: subject.trim(),
        message: message.trim(),
      });
      setTicketReceipt(receipt);
      toast.success('Support request submitted', {
        description: `Ticket ID: ${receipt.ticketId}`,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to reach Customer Support service.';
      setSubmitError(msg);
      toast.error('Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-3 py-6 sm:px-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0b1221] to-[#1e1b4b] p-6 text-white sm:p-8">
        <div className="flex items-center gap-2 text-amber-300">
          <Headphones className="h-5 w-5" />
          <span className="text-xs font-bold tracking-wider uppercase">NEXORA Help Centre</span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
          How can we help you today?
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-300">
          Browse answers to common questions, check live order status, or submit a ticket to
          NEXORA Customer Support.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-slate-900 hover:bg-slate-100"
          >
            <Package className="h-4 w-4 text-indigo-600" />
            Track Your Orders
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* FAQs */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-900">
            <HelpCircle className="h-5 w-5 text-indigo-600" />
            Frequently Asked Questions
          </h2>
          <div className="mt-4 divide-y divide-slate-100">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q} className="py-3">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-2 text-left text-sm font-bold text-slate-900"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Contact Support Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <h2 className="font-display text-lg font-extrabold text-slate-900">
            Submit a Support Request
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Tickets are persisted to the NEXORA Customer Support service.
          </p>

          {ticketReceipt ? (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-xs text-emerald-950">
              <div className="flex items-center gap-2 font-bold text-emerald-800">
                <CheckCircle2 className="h-5 w-5" />
                Support Ticket Created
              </div>
              <p className="mt-2">
                Ticket Reference: <strong className="font-mono">{ticketReceipt.ticketId}</strong>
                <br />
                Estimated response time: {ticketReceipt.estimatedResponseHours} hours
              </p>
              <button
                type="button"
                onClick={() => {
                  setTicketReceipt(null);
                  setSubject('');
                  setMessage('');
                }}
                className="mt-4 rounded-lg bg-emerald-700 px-3.5 py-1.5 font-semibold text-white"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-3.5">
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Your Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SupportTicketCategory)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
                  >
                    <option value="ORDER_ISSUE">Order Issue</option>
                    <option value="SHIPPING_DELIVERY">Shipping & Delivery</option>
                    <option value="RETURNS_REFUNDS">Returns & Refunds</option>
                    <option value="PAYMENT_BILLING">Payment & Billing</option>
                    <option value="PRODUCT_INQUIRY">Product Inquiry</option>
                    <option value="ACCOUNT_ACCESS">Account Access</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Order Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="NX-2026-..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Subject</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Message</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    Submit Support Request
                  </>
                )}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
