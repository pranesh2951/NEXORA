import { useState } from 'react';
import { MapPin, X } from 'lucide-react';
import { toast } from 'sonner';
import { useUiStore } from '@/stores/uiStore';

interface LocationModalProps {
  open: boolean;
  onClose: () => void;
}

const PRESET_LOCATIONS = [
  { city: 'Seattle', postalCode: '98109', country: 'United States' },
  { city: 'New York', postalCode: '10001', country: 'United States' },
  { city: 'Austin', postalCode: '78701', country: 'United States' },
  { city: 'Chicago', postalCode: '60601', country: 'United States' },
];

export function LocationModal({ open, onClose }: LocationModalProps) {
  const deliveryLocation = useUiStore((s) => s.deliveryLocation);
  const setDeliveryLocation = useUiStore((s) => s.setDeliveryLocation);

  const [city, setCity] = useState(deliveryLocation.city);
  const [postalCode, setPostalCode] = useState(deliveryLocation.postalCode);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim() || !postalCode.trim()) {
      toast.error('Please enter both city and postal code');
      return;
    }
    setDeliveryLocation({
      city: city.trim(),
      postalCode: postalCode.trim(),
      country: 'United States',
    });
    toast.success(`Delivery location updated to ${city.trim()} ${postalCode.trim()}`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <h2
            id="location-modal-title"
            className="flex items-center gap-2 font-display text-base font-bold text-slate-900"
          >
            <MapPin className="h-4 w-4 text-indigo-600" />
            Choose your delivery location
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close location modal"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <p className="text-xs text-slate-600">
            Delivery options, inventory availability, and shipping estimates update based on your
            selected destination.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {PRESET_LOCATIONS.map((loc) => (
              <button
                key={loc.postalCode}
                type="button"
                onClick={() => {
                  setDeliveryLocation(loc);
                  toast.success(`Delivering to ${loc.city}, ${loc.postalCode}`);
                  onClose();
                }}
                className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                  deliveryLocation.postalCode === loc.postalCode
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="font-semibold">{loc.city}</div>
                <div className="text-slate-500">{loc.postalCode}</div>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3 border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-700">Or enter custom destination</div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="loc-city" className="block text-[11px] font-medium text-slate-600">
                  City
                </label>
                <input
                  id="loc-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                  placeholder="Seattle"
                />
              </div>
              <div>
                <label htmlFor="loc-zip" className="block text-[11px] font-medium text-slate-600">
                  Postal Code
                </label>
                <input
                  id="loc-zip"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                  placeholder="98109"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Apply Location
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
