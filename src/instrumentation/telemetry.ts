import type {
  TelemetryEventType,
  TelemetryLogRecord,
  TelemetryMetricPoint,
  TelemetrySpan,
} from '@/types';
import { env } from '@/utils/env';

const MAX_BUFFER_SIZE = 200;

const spanBuffer: TelemetrySpan[] = [];
const logBuffer: TelemetryLogRecord[] = [];
const metricBuffer: TelemetryMetricPoint[] = [];

function randomHex(length: number): string {
  const bytes = new Uint8Array(Math.ceil(length / 2));
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, length);
}

export function generateTraceId(): string {
  return randomHex(32);
}

export function generateSpanId(): string {
  return randomHex(16);
}

export function generateCorrelationId(): string {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `corr-${randomHex(16)}`;
}

export function buildTraceparent(traceId: string, spanId: string): string {
  return `00-${traceId}-${spanId}-01`;
}

function pushBounded<T>(buffer: T[], item: T): void {
  buffer.push(item);
  if (buffer.length > MAX_BUFFER_SIZE) {
    buffer.shift();
  }
}

function nowUnixNano(): string {
  const ms = Date.now();
  return `${BigInt(ms) * 1_000_000n}`;
}

function sendOtlpPayload(endpoint: string, payload: unknown): void {
  if (!endpoint) return;
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon(endpoint, blob);
      return;
    }
    void fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {
      // Telemetry transport failure must never break storefront UX
    });
  } catch {
    // Ignore serialization errors
  }
}

function recordLog(
  severity: TelemetryLogRecord['severity'],
  eventType: TelemetryEventType,
  message: string,
  attributes: Record<string, string | number | boolean>,
  traceId = generateTraceId(),
  spanId = generateSpanId(),
  correlationId = generateCorrelationId()
): void {
  const entry: TelemetryLogRecord = {
    timestamp: new Date().toISOString(),
    severity,
    eventType,
    traceId,
    spanId,
    correlationId,
    message,
    attributes: {
      'service.name': env.serviceName,
      'deployment.environment': env.environment,
      ...attributes,
    },
  };
  pushBounded(logBuffer, entry);

  if (env.telemetryLogsEndpoint) {
    sendOtlpPayload(env.telemetryLogsEndpoint, {
      resourceLogs: [
        {
          resource: {
            attributes: [
              { key: 'service.name', value: { stringValue: env.serviceName } },
              { key: 'deployment.environment', value: { stringValue: env.environment } },
            ],
          },
          scopeLogs: [
            {
              logRecords: [
                {
                  timeUnixNano: nowUnixNano(),
                  severityText: severity,
                  body: { stringValue: message },
                  traceId,
                  spanId,
                  attributes: Object.entries(entry.attributes).map(([key, val]) => ({
                    key,
                    value: { stringValue: String(val) },
                  })),
                },
              ],
            },
          ],
        },
      ],
    });
  }
}

function recordMetric(
  name: string,
  unit: string,
  value: number,
  attributes: Record<string, string | number | boolean>
): void {
  const point: TelemetryMetricPoint = {
    name,
    unit,
    value,
    timestamp: new Date().toISOString(),
    attributes: {
      'service.name': env.serviceName,
      ...attributes,
    },
  };
  pushBounded(metricBuffer, point);

  if (env.telemetryMetricsEndpoint) {
    sendOtlpPayload(env.telemetryMetricsEndpoint, {
      resourceMetrics: [
        {
          resource: {
            attributes: [{ key: 'service.name', value: { stringValue: env.serviceName } }],
          },
          scopeMetrics: [
            {
              metrics: [
                {
                  name,
                  unit,
                  gauge: {
                    dataPoints: [
                      {
                        timeUnixNano: nowUnixNano(),
                        asDouble: value,
                      },
                    ],
                  },
                },
              ],
            },
          ],
        },
      ],
    });
  }
}

function recordSpan(span: TelemetrySpan): void {
  pushBounded(spanBuffer, span);
  if (env.telemetryTracesEndpoint) {
    sendOtlpPayload(env.telemetryTracesEndpoint, {
      resourceSpans: [
        {
          resource: {
            attributes: [
              { key: 'service.name', value: { stringValue: env.serviceName } },
              { key: 'deployment.environment', value: { stringValue: env.environment } },
            ],
          },
          scopeSpans: [
            {
              spans: [
                {
                  traceId: span.traceId,
                  spanId: span.spanId,
                  name: span.name,
                  kind: span.kind === 'CLIENT' ? 3 : 1,
                  startTimeUnixNano: span.startTimeUnixNano,
                  endTimeUnixNano: span.endTimeUnixNano,
                  status: {
                    code: span.status.code === 'OK' ? 1 : 2,
                    message: span.status.message,
                  },
                  attributes: Object.entries(span.attributes).map(([key, val]) => ({
                    key,
                    value: { stringValue: String(val) },
                  })),
                },
              ],
            },
          ],
        },
      ],
    });
  }
}

export const telemetry = {
  trackPageNavigation(path: string, title: string): void {
    const traceId = generateTraceId();
    const spanId = generateSpanId();
    const correlationId = generateCorrelationId();
    recordLog(
      'INFO',
      'page_navigation',
      `Navigated to ${path}`,
      { 'page.path': path, 'page.title': title },
      traceId,
      spanId,
      correlationId
    );
    recordMetric('nexora.web.page_views', '1', 1, { 'page.path': path });
  },

  trackApiRequest(params: {
    method: string;
    url: string;
    durationMs: number;
    statusCode: number;
    traceId: string;
    spanId: string;
    correlationId: string;
    startTimeMs: number;
  }): void {
    const startNano = `${BigInt(Math.round(params.startTimeMs)) * 1_000_000n}`;
    const endNano = `${BigInt(Math.round(params.startTimeMs + params.durationMs)) * 1_000_000n}`;

    recordSpan({
      traceId: params.traceId,
      spanId: params.spanId,
      correlationId: params.correlationId,
      name: `HTTP ${params.method.toUpperCase()} ${params.url}`,
      kind: 'CLIENT',
      startTimeUnixNano: startNano,
      endTimeUnixNano: endNano,
      durationMs: params.durationMs,
      status: { code: params.statusCode >= 400 ? 'ERROR' : 'OK' },
      attributes: {
        'http.method': params.method.toUpperCase(),
        'http.url': params.url,
        'http.status_code': params.statusCode,
        'http.duration_ms': params.durationMs,
      },
    });

    recordMetric('nexora.web.http_request_duration_ms', 'ms', params.durationMs, {
      'http.method': params.method.toUpperCase(),
      'http.status_code': params.statusCode,
    });

    recordLog(
      params.statusCode >= 400 ? 'WARN' : 'INFO',
      'api_request',
      `${params.method.toUpperCase()} ${params.url} -> ${params.statusCode} (${params.durationMs}ms)`,
      {
        'http.method': params.method.toUpperCase(),
        'http.url': params.url,
        'http.status_code': params.statusCode,
        'http.duration_ms': params.durationMs,
      },
      params.traceId,
      params.spanId,
      params.correlationId
    );
  },

  trackApiError(params: {
    method: string;
    url: string;
    statusCode: number;
    errorMessage: string;
    durationMs: number;
    traceId: string;
    spanId: string;
    correlationId: string;
    startTimeMs: number;
  }): void {
    const startNano = `${BigInt(Math.round(params.startTimeMs)) * 1_000_000n}`;
    const endNano = `${BigInt(Math.round(params.startTimeMs + params.durationMs)) * 1_000_000n}`;

    recordSpan({
      traceId: params.traceId,
      spanId: params.spanId,
      correlationId: params.correlationId,
      name: `HTTP ${params.method.toUpperCase()} ${params.url}`,
      kind: 'CLIENT',
      startTimeUnixNano: startNano,
      endTimeUnixNano: endNano,
      durationMs: params.durationMs,
      status: { code: 'ERROR', message: params.errorMessage },
      attributes: {
        'http.method': params.method.toUpperCase(),
        'http.url': params.url,
        'http.status_code': params.statusCode,
        'error.message': params.errorMessage,
      },
    });

    recordMetric('nexora.web.api_errors', '1', 1, {
      'http.method': params.method.toUpperCase(),
      'http.status_code': params.statusCode,
    });

    recordLog(
      'ERROR',
      'api_error',
      `API Error ${params.method.toUpperCase()} ${params.url}: ${params.errorMessage}`,
      {
        'http.method': params.method.toUpperCase(),
        'http.url': params.url,
        'http.status_code': params.statusCode,
        'error.message': params.errorMessage,
        'http.duration_ms': params.durationMs,
      },
      params.traceId,
      params.spanId,
      params.correlationId
    );
  },

  trackCheckoutFailure(step: string, reason: string, amount: number, correlationId?: string): void {
    const corrId = correlationId || generateCorrelationId();
    recordMetric('nexora.web.checkout_failures', '1', 1, { 'checkout.step': step });
    recordLog(
      'ERROR',
      'checkout_failure',
      `Checkout failed at step "${step}": ${reason}`,
      {
        'checkout.step': step,
        'checkout.reason': reason,
        'checkout.amount': amount,
      },
      generateTraceId(),
      generateSpanId(),
      corrId
    );
  },

  trackCartOperation(
    action: 'add' | 'remove' | 'update_qty' | 'clear',
    productId: string,
    quantity: number,
    cartItemCount: number
  ): void {
    recordMetric('nexora.web.cart_operations', '1', 1, { 'cart.action': action });
    recordLog('INFO', 'cart_operation', `Cart ${action} for product ${productId}`, {
      'cart.action': action,
      'product.id': productId,
      'cart.quantity': quantity,
      'cart.total_items': cartItemCount,
    });
  },

  trackCustomerInteraction(
    action: string,
    target: string,
    attributes: Record<string, string | number | boolean> = {}
  ): void {
    recordLog('INFO', 'customer_interaction', `${action}: ${target}`, {
      'interaction.action': action,
      'interaction.target': target,
      ...attributes,
    });
  },

  getRecentSpans(): readonly TelemetrySpan[] {
    return [...spanBuffer];
  },

  getRecentLogs(): readonly TelemetryLogRecord[] {
    return [...logBuffer];
  },

  getRecentMetrics(): readonly TelemetryMetricPoint[] {
    return [...metricBuffer];
  },
};
