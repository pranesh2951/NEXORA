import { createServiceClient } from '@/services/apiClient';
import { demoAdapter } from '@/services/demoAdapter';
import type { SupportTicketRequest, SupportTicketResponse } from '@/types';
import { env, isDemoAdapterEnabled } from '@/utils/env';

const supportClient = createServiceClient(env.supportApiUrl);

export const supportService = {
  async submitTicket(request: SupportTicketRequest): Promise<SupportTicketResponse> {
    if (isDemoAdapterEnabled()) {
      return demoAdapter.submitSupportTicket(request);
    }
    const { data } = await supportClient.post<SupportTicketResponse>('/tickets', request);
    return data;
  },
};
