import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import {
  buildTraceparent,
  generateCorrelationId,
  generateSpanId,
  generateTraceId,
  telemetry,
} from '@/instrumentation/telemetry';
import { env } from '@/utils/env';

interface TelemetryRequestMeta {
  startTimeMs: number;
  traceId: string;
  spanId: string;
  correlationId: string;
}

const requestMetaMap = new WeakMap<object, TelemetryRequestMeta>();

export class ApiServiceError extends Error {
  readonly statusCode: number;
  readonly isNetworkError: boolean;
  readonly correlationId?: string;
  readonly endpoint: string;

  constructor(params: {
    message: string;
    statusCode: number;
    isNetworkError: boolean;
    correlationId?: string;
    endpoint: string;
  }) {
    super(params.message);
    this.name = 'ApiServiceError';
    this.statusCode = params.statusCode;
    this.isNetworkError = params.isNetworkError;
    this.correlationId = params.correlationId;
    this.endpoint = params.endpoint;
  }
}

export function createServiceClient(baseURL: string): AxiosInstance {
  const client = axios.create({
    baseURL,
    timeout: env.requestTimeoutMs,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const traceId = generateTraceId();
    const spanId = generateSpanId();
    const correlationId = generateCorrelationId();

    requestMetaMap.set(config, {
      startTimeMs: Date.now(),
      traceId,
      spanId,
      correlationId,
    });

    config.headers.set('X-Correlation-ID', correlationId);
    config.headers.set('traceparent', buildTraceparent(traceId, spanId));

    try {
      const rawAuth = window.localStorage.getItem('nexora-auth-storage');
      if (rawAuth) {
        const parsed = JSON.parse(rawAuth) as { state?: { session?: { accessToken?: string } } };
        const token = parsed.state?.session?.accessToken;
        if (token) {
          config.headers.set('Authorization', `Bearer ${token}`);
        }
      }
    } catch {
      // Ignore storage read errors
    }

    return config;
  });

  client.interceptors.response.use(
    (response) => {
      const meta = requestMetaMap.get(response.config);
      if (meta) {
        const durationMs = Math.max(1, Date.now() - meta.startTimeMs);
        telemetry.trackApiRequest({
          method: response.config.method || 'GET',
          url: `${response.config.baseURL || ''}${response.config.url || ''}`,
          durationMs,
          statusCode: response.status,
          traceId: meta.traceId,
          spanId: meta.spanId,
          correlationId: meta.correlationId,
          startTimeMs: meta.startTimeMs,
        });
      }
      return response;
    },
    (error: AxiosError<{ message?: string; error?: string }>) => {
      const config = error.config;
      const meta = config ? requestMetaMap.get(config) : undefined;
      const durationMs = meta ? Math.max(1, Date.now() - meta.startTimeMs) : 0;
      const statusCode = error.response?.status ?? 0;
      const isNetworkError = !error.response;
      const endpoint = `${config?.baseURL || baseURL}${config?.url || ''}`;

      const message = isNetworkError
        ? `Unable to reach backend service at ${endpoint}. Verify the service is running or enable the explicit Demo Adapter.`
        : error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          `Request failed with status ${statusCode}`;

      telemetry.trackApiError({
        method: config?.method || 'GET',
        url: endpoint,
        statusCode,
        errorMessage: message,
        durationMs,
        traceId: meta?.traceId || generateTraceId(),
        spanId: meta?.spanId || generateSpanId(),
        correlationId: meta?.correlationId || generateCorrelationId(),
        startTimeMs: meta?.startTimeMs || Date.now(),
      });

      return Promise.reject(
        new ApiServiceError({
          message,
          statusCode,
          isNetworkError,
          correlationId: meta?.correlationId,
          endpoint,
        })
      );
    }
  );

  return client;
}
