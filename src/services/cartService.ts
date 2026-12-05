import { createServiceClient } from '@/services/apiClient';
import type { CartItem } from '@/types';
import { env, isDemoAdapterEnabled } from '@/utils/env';

const cartClient = createServiceClient(env.cartApiUrl);

export const cartService = {
  async syncCart(items: CartItem[]): Promise<{ synced: boolean; items: CartItem[] }> {
    if (isDemoAdapterEnabled()) {
      return { synced: true, items };
    }
    const { data } = await cartClient.put<{ synced: boolean; items: CartItem[] }>('', { items });
    return data;
  },

  async fetchRemoteCart(): Promise<CartItem[]> {
    if (isDemoAdapterEnabled()) {
      return [];
    }
    const { data } = await cartClient.get<{ items: CartItem[] }>('');
    return data.items;
  },
};
