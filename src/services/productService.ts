import { createServiceClient } from '@/services/apiClient';
import { demoAdapter } from '@/services/demoAdapter';
import type {
  CategoryInfo,
  PaginatedResponse,
  Product,
  ProductQueryParams,
  ProductReview,
} from '@/types';
import { env, isDemoAdapterEnabled } from '@/utils/env';

const productClient = createServiceClient(env.productApiUrl);

export const productService = {
  async listProducts(params: ProductQueryParams = {}): Promise<PaginatedResponse<Product>> {
    if (isDemoAdapterEnabled()) {
      return demoAdapter.queryProducts(params);
    }
    const { data } = await productClient.get<PaginatedResponse<Product>>('', { params });
    return data;
  },

  async getProductById(productId: string): Promise<Product | null> {
    if (isDemoAdapterEnabled()) {
      return demoAdapter.getProductById(productId);
    }
    const { data } = await productClient.get<Product>(`/${encodeURIComponent(productId)}`);
    return data;
  },

  async getProductReviews(productId: string): Promise<ProductReview[]> {
    if (isDemoAdapterEnabled()) {
      return demoAdapter.getProductReviews(productId);
    }
    const { data } = await productClient.get<ProductReview[]>(
      `/${encodeURIComponent(productId)}/reviews`
    );
    return data;
  },

  async getCategories(): Promise<CategoryInfo[]> {
    if (isDemoAdapterEnabled()) {
      return demoAdapter.getCategories();
    }
    const { data } = await productClient.get<CategoryInfo[]>('/categories');
    return data;
  },
};
