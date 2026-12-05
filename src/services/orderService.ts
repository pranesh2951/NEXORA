import { createServiceClient } from '@/services/apiClient';
import { demoAdapter } from '@/services/demoAdapter';
import type { CreateOrderRequest, Order } from '@/types';
import { env, isDemoAdapterEnabled } from '@/utils/env';

const orderClient = createServiceClient(env.orderApiUrl);

export const orderService = {
  async createOrder(request: CreateOrderRequest): Promise<Order> {
    if (isDemoAdapterEnabled()) {
      return demoAdapter.createOrder(request);
    }
    const { data } = await orderClient.post<Order>('', request);
    return data;
  },

  async listOrders(): Promise<Order[]> {
    if (isDemoAdapterEnabled()) {
      return demoAdapter.listOrders();
    }
    const { data } = await orderClient.get<Order[]>('');
    return data;
  },

  async getOrderById(orderId: string): Promise<Order | null> {
    if (isDemoAdapterEnabled()) {
      return demoAdapter.getOrderById(orderId);
    }
    const { data } = await orderClient.get<Order>(`/${encodeURIComponent(orderId)}`);
    return data;
  },
};
