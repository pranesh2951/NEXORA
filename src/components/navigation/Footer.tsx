import { Link } from 'react-router-dom';
import { ArrowUp, ShieldCheck } from 'lucide-react';
import { useUiStore } from '@/stores/uiStore';

export function Footer() {
  const demoAdapterActive = useUiStore((s) => s.demoAdapterActive);

  return (
    <footer className="mt-12 bg-[#0b1221] text-slate-300">
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="flex w-full items-center justify-center gap-1.5 bg-[#151f36] py-3 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800"
      >
        <ArrowUp className="h-3.5 w-3.5" />
        Back to top
      </button>

      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
        <div>
          <h3 className="font-display text-sm font-bold text-white">Shop NEXORA</h3>
          <ul className="mt-3 space-y-2 text-xs">
            <li>
              <Link to="/products?tag=todays_deal" className="hover:text-white">
                Today&apos;s Deals
              </Link>
            </li>
            <li>
              <Link to="/products?category=electronics" className="hover:text-white">
                Electronics & Audio
              </Link>
            </li>
            <li>
              <Link to="/products?category=laptops" className="hover:text-white">
                Laptops & Workstations
              </Link>
            </li>
            <li>
              <Link to="/products?category=home-kitchen" className="hover:text-white">
                Home & Kitchen
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-bold text-white">Customer Account</h3>
          <ul className="mt-3 space-y-2 text-xs">
            <li>
              <Link to="/account" className="hover:text-white">
                Your Profile
              </Link>
            </li>
            <li>
              <Link to="/orders" className="hover:text-white">
                Track & Manage Orders
              </Link>
            </li>
            <li>
              <Link to="/account?tab=wishlist" className="hover:text-white">
                Saved Wishlist
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-white">
                Shopping Cart
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-bold text-white">Support & Policies</h3>
          <ul className="mt-3 space-y-2 text-xs">
            <li>
              <Link to="/support" className="hover:text-white">
                Help Centre & FAQs
              </Link>
            </li>
            <li>
              <Link to="/support?tab=contact" className="hover:text-white">
                Submit Support Ticket
              </Link>
            </li>
            <li>
              <Link to="/orders" className="hover:text-white">
                Returns & Replacements
              </Link>
            </li>
            <li>
              <Link to="/checkout" className="hover:text-white">
                Simulated Payment Notice
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 font-display text-sm font-extrabold text-white">
              N
            </div>
            <span className="font-display text-base font-extrabold text-white">NEXORA</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Everything you need. Delivered intelligently.
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 text-[11px] text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            {demoAdapterActive ? 'Demo Adapter Active' : 'Project Sentinel Telemetry Ready'}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-[11px] text-slate-500">
        © 2026 NEXORA Commerce Inc. Simulation storefront for Project Sentinel. No real payments
        are processed.
      </div>
    </footer>
  );
}
