import { createServiceClient } from '@/services/apiClient';
import type {
  Address,
  AuthSession,
  LoginRequest,
  RegisterRequest,
  UserProfile,
} from '@/types';
import { env } from '@/utils/env';

const identityClient = createServiceClient(env.identityApiUrl);

/**
 * Identity Service
 * Always communicates with the live Identity microservice.
 * Never fakes authentication when the backend is unavailable.
 */
export const identityService = {
  async login(payload: LoginRequest): Promise<AuthSession> {
    const { data } = await identityClient.post<AuthSession>('/login', payload);
    return data;
  },

  async register(payload: RegisterRequest): Promise<AuthSession> {
    const { data } = await identityClient.post<AuthSession>('/register', payload);
    return data;
  },

  async getProfile(): Promise<UserProfile> {
    const { data } = await identityClient.get<UserProfile>('/profile');
    return data;
  },

  async getSavedAddresses(): Promise<Address[]> {
    const { data } = await identityClient.get<Address[]>('/addresses');
    return data;
  },

  async addAddress(address: Omit<Address, 'id'>): Promise<Address> {
    const { data } = await identityClient.post<Address>('/addresses', address);
    return data;
  },

  async logout(): Promise<void> {
    await identityClient.post('/logout');
  },
};
