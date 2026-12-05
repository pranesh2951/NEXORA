import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { telemetry } from '@/instrumentation/telemetry';
import type { DeliveryLocation } from '@/types';
import { isDemoAdapterEnabled, setDemoAdapterEnabled } from '@/utils/env';

interface UiState {
  deliveryLocation: DeliveryLocation;
  wishlistIds: string[];
  recentlyViewedIds: string[];
  demoAdapterActive: boolean;
  setDeliveryLocation: (location: DeliveryLocation) => void;
  toggleWishlist: (productId: string) => boolean;
  recordRecentlyViewed: (productId: string) => void;
  setDemoAdapterActive: (enabled: boolean) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      deliveryLocation: {
        city: 'Seattle',
        postalCode: '98109',
        country: 'United States',
      },
      wishlistIds: ['nx-elec-001', 'nx-lap-001'],
      recentlyViewedIds: ['nx-elec-001', 'nx-phone-001', 'nx-home-001'],
      demoAdapterActive: isDemoAdapterEnabled(),

      setDeliveryLocation: (location) => {
        set({ deliveryLocation: location });
        telemetry.trackCustomerInteraction('update_delivery_location', location.postalCode, {
          city: location.city,
        });
      },

      toggleWishlist: (productId) => {
        const current = get().wishlistIds;
        const exists = current.includes(productId);
        const next = exists
          ? current.filter((id) => id !== productId)
          : [productId, ...current];
        set({ wishlistIds: next });
        telemetry.trackCustomerInteraction(
          exists ? 'wishlist_remove' : 'wishlist_add',
          productId
        );
        return !exists;
      },

      recordRecentlyViewed: (productId) => {
        const current = get().recentlyViewedIds.filter((id) => id !== productId);
        set({ recentlyViewedIds: [productId, ...current].slice(0, 12) });
      },

      setDemoAdapterActive: (enabled) => {
        setDemoAdapterEnabled(enabled);
        set({ demoAdapterActive: enabled });
        telemetry.trackCustomerInteraction('toggle_demo_adapter', String(enabled));
      },
    }),
    {
      name: 'nexora-ui-storage',
      partialize: (state) => ({
        deliveryLocation: state.deliveryLocation,
        wishlistIds: state.wishlistIds,
        recentlyViewedIds: state.recentlyViewedIds,
      }),
    }
  )
);
