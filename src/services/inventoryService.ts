import { createServiceClient } from '@/services/apiClient';
import { demoAdapter } from '@/services/demoAdapter';
import type { InventoryCheckResponse } from '@/types';
import { env, isDemoAdapterEnabled } from '@/utils/env';

const inventoryClient = createServiceClient(env.inventoryApiUrl);

export const inventoryService = {
  async checkStock(productId: string): Promise<InventoryCheckResponse> {
    if (isDemoAdapterEnabled()) {
      return demoAdapter.checkInventory(productId);
    }
    const { data } = await inventoryClient.get<InventoryCheckResponse>(
      `/${encodeURIComponent(productId)}`
    );
    return data;
  },

  async reserveStock(productId: string, quantity: number): Promise<InventoryCheckResponse> {
    if (isDemoAdapterEnabled()) {
      return demoAdapter.checkInventory(productId);
    }
    const { data } = await inventoryClient.post<InventoryCheckResponse>('/reserve', {
      productId,
      quantity,
    });
    return data;
  },
};
