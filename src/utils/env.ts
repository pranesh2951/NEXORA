const DEMO_STORAGE_KEY = 'nexora_demo_adapter_override';

export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  identityApiUrl:
    import.meta.env.VITE_IDENTITY_API_URL ||
    `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'}/identity`,
  productApiUrl:
    import.meta.env.VITE_PRODUCT_API_URL ||
    `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'}/products`,
  inventoryApiUrl:
    import.meta.env.VITE_INVENTORY_API_URL ||
    `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'}/inventory`,
  cartApiUrl:
    import.meta.env.VITE_CART_API_URL ||
    `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'}/cart`,
  orderApiUrl:
    import.meta.env.VITE_ORDER_API_URL ||
    `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'}/orders`,
  paymentApiUrl:
    import.meta.env.VITE_PAYMENT_API_URL ||
    `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'}/payments`,
  shippingApiUrl:
    import.meta.env.VITE_SHIPPING_API_URL ||
    `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'}/shipping`,
  supportApiUrl:
    import.meta.env.VITE_SUPPORT_API_URL ||
    `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'}/support`,
  telemetryTracesEndpoint: import.meta.env.VITE_TELEMETRY_ENDPOINT || '',
  telemetryMetricsEndpoint: import.meta.env.VITE_TELEMETRY_METRICS_ENDPOINT || '',
  telemetryLogsEndpoint: import.meta.env.VITE_TELEMETRY_LOGS_ENDPOINT || '',
  serviceName: import.meta.env.VITE_SERVICE_NAME || 'nexora-commerce-web',
  environment: import.meta.env.VITE_ENVIRONMENT || 'development',
  requestTimeoutMs: Number(import.meta.env.VITE_REQUEST_TIMEOUT_MS || 8000),
  defaultDemoAdapter: import.meta.env.VITE_ENABLE_DEMO_ADAPTER === 'true',
} as const;

export function isDemoAdapterEnabled(): boolean {
  try {
    const override = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (override === 'true') return true;
    if (override === 'false') return false;
  } catch {
    // Ignore storage access errors
  }
  return env.defaultDemoAdapter;
}

export function setDemoAdapterEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, String(enabled));
  } catch {
    // Ignore storage access errors
  }
}
