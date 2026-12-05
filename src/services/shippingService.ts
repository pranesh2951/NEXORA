import { createServiceClient } from '@/services/apiClient';
import type { OrderTimelineEvent } from '@/types';
import { env, isDemoAdapterEnabled } from '@/utils/env';
import { demoAdapter } from '@/services/demoAdapter';

const shippingClient = createServiceClient(env.shippingApiUrl);

export interface ShippingQuote {
  carrier: string;
  standardFee: number;
  freeThreshold: number;
  estimatedDays: number;
}

export const shippingService = {
  async getShippingQuote(postalCode: string, subtotal: number): Promise<ShippingQuote> {
    if (isDemoAdapterEnabled()) {
      const freeThreshold = 50;
      return {
        carrier: 'NEXORA Express Logistics',
        standardFee: subtotal >= freeThreshold ? 0 : 7.99,
        freeThreshold,
        estimatedDays: postalCode.startsWith('9') ? 2 : 3,
      };
    }
    const { data } = await shippingClient.get<ShippingQuote>('/quote', {
      params: { postalCode, subtotal },
    });
    return data;
  },

  async getTrackingEvents(orderId: string): Promise<OrderTimelineEvent[]> {
    if (isDemoAdapterEnabled()) {
      const order = await demoAdapter.getOrderById(orderId);
      return order?.timeline ?? [];
    }
    const { data } = await shippingClient.get<OrderTimelineEvent[]>(
      `/track/${encodeURIComponent(orderId)}`
    );
    return data;
  },
};
