import { createServiceClient } from '@/services/apiClient';
import { demoAdapter } from '@/services/demoAdapter';
import type { SimulatedPaymentRequest, SimulatedPaymentResponse } from '@/types';
import { env, isDemoAdapterEnabled } from '@/utils/env';

const paymentClient = createServiceClient(env.paymentApiUrl);

export const paymentService = {
  async processSimulatedPayment(
    request: SimulatedPaymentRequest
  ): Promise<SimulatedPaymentResponse> {
    if (isDemoAdapterEnabled()) {
      return demoAdapter.processSimulatedPayment(request);
    }
    const { data } = await paymentClient.post<SimulatedPaymentResponse>('/simulate', request);
    return data;
  },
};
