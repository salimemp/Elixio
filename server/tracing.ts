import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { ExpressInstrumentation } from '@opentelemetry/instrumentation-express';
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http';
import { MySQL2Instrumentation } from '@opentelemetry/instrumentation-mysql2';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';
import { trace, context, SpanStatusCode } from '@opentelemetry/api';

/**
 * OpenTelemetry Distributed Tracing Configuration
 * Enables tracing of requests across services for performance analysis
 */

const jaegerHost = process.env.JAEGER_HOST || 'localhost';
const jaegerPort = process.env.JAEGER_PORT || '4318';
const jaegerUrl = `http://${jaegerHost}:${jaegerPort}/v1/traces`;

// Create OTLP exporter for Jaeger
let traceExporter: any;
try {
  traceExporter = new OTLPTraceExporter({
    url: jaegerUrl,
  });
} catch (error) {
  console.warn('Failed to initialize OTLP exporter:', error);
}

// Create resource
const resource = resourceFromAttributes({
  [SemanticResourceAttributes.SERVICE_NAME]: 'elixio-marketplace',
  [SemanticResourceAttributes.SERVICE_VERSION]: '1.0.0',
  environment: process.env.NODE_ENV || 'development',
});

// Initialize Node SDK
export const sdk = new NodeSDK({
  resource,
  traceExporter: traceExporter || undefined,
  instrumentations: [
    new HttpInstrumentation(),
    new ExpressInstrumentation(),
    new MySQL2Instrumentation(),
  ],
});

// Start tracing
export async function startTracing() {
  try {
    if (traceExporter) {
      await sdk.start();
      console.log('✅ Tracing initialized');
    } else {
      console.warn('⚠️ Tracing not available - Jaeger not configured');
    }
  } catch (error) {
    console.error('Failed to initialize tracing:', error);
  }
}

// Stop tracing
export async function stopTracing() {
  try {
    await sdk.shutdown();
    console.log('✅ Tracing shutdown complete');
  } catch (error) {
    console.error('Failed to shutdown tracing:', error);
  }
}

/**
 * Get the tracer instance
 */
export function getTracer() {
  return trace.getTracer('elixio-marketplace', '1.0.0');
}

/**
 * Create a span for a specific operation
 */
export async function withSpan<T>(
  name: string,
  fn: (span: any) => Promise<T>,
  attributes: Record<string, any> = {}
): Promise<T> {
  const tracer = getTracer();
  const span = tracer.startSpan(name, { attributes });

  try {
    return await context.with(trace.setSpan(context.active(), span), async () => {
      return await fn(span);
    });
  } catch (error) {
    span.recordException(error as Error);
    span.setStatus({ code: SpanStatusCode.ERROR });
    throw error;
  } finally {
    span.end();
  }
}

/**
 * Trace a database query
 */
export function traceQuery(query: string, table: string = 'unknown') {
  const tracer = getTracer();
  const span = tracer.startSpan('db.query', {
    attributes: {
      'db.system': 'mysql',
      'db.statement': query,
      'db.operation': 'query',
      'db.table': table,
    },
  });

  return {
    span,
    end: (error?: Error) => {
      if (error) {
        span.recordException(error);
        span.setStatus({ code: SpanStatusCode.ERROR });
      }
      span.end();
    },
  };
}

/**
 * Trace an HTTP request
 */
export function traceHttpRequest(method: string, path: string, statusCode: number) {
  const tracer = getTracer();
  const span = tracer.startSpan('http.request', {
    attributes: {
      'http.method': method,
      'http.url': path,
      'http.status_code': statusCode,
    },
  });

  return span;
}

/**
 * Trace a cache operation
 */
export function traceCacheOperation(operation: 'get' | 'set' | 'delete', key: string, hit: boolean = false) {
  const tracer = getTracer();
  const span = tracer.startSpan(`cache.${operation}`, {
    attributes: {
      'cache.key': key,
      'cache.hit': hit,
    },
  });

  return span;
}

/**
 * Trace an API call
 */
export function traceApiCall(endpoint: string, method: string = 'GET') {
  const tracer = getTracer();
  const span = tracer.startSpan('api.call', {
    attributes: {
      'api.endpoint': endpoint,
      'api.method': method,
    },
  });

  return span;
}

/**
 * Trace a business operation
 */
export function traceBusinessOperation(operation: string, details: Record<string, any> = {}) {
  const tracer = getTracer();
  const span = tracer.startSpan(`business.${operation}`, {
    attributes: {
      'business.operation': operation,
      ...details,
    },
  });

  return span;
}

/**
 * Add event to span
 */
export function addSpanEvent(span: any, name: string, attributes: Record<string, any> = {}) {
  span.addEvent(name, attributes);
}

/**
 * Set span attribute
 */
export function setSpanAttribute(span: any, key: string, value: any) {
  span.setAttribute(key, value);
}

/**
 * Record span exception
 */
export function recordSpanException(span: any, error: Error) {
  span.recordException(error);
  span.setStatus({ code: SpanStatusCode.ERROR });
}

/**
 * Trace middleware for Express
 */
export function traceMiddleware(req: any, res: any, next: any) {
  const span = traceHttpRequest(req.method, req.path, 0);

  // Store span in request for later use
  req.span = span;

  // Intercept response
  const originalSend = res.send;
  res.send = function (data: any) {
    span.setAttribute('http.status_code', res.statusCode);
    span.setAttribute('http.response_size', JSON.stringify(data).length);
    span.end();
    return originalSend.call(this, data);
  };

  next();
}

/**
 * Get current span
 */
export function getCurrentSpan() {
  return trace.getActiveSpan();
}

/**
 * Get trace context
 */
export function getTraceContext() {
  const span = trace.getActiveSpan();
  if (!span) return null;

  const spanContext = span.spanContext();
  return {
    traceId: spanContext.traceId,
    spanId: spanContext.spanId,
    traceFlags: spanContext.traceFlags,
  };
}

/**
 * Propagate trace context to headers
 */
export function injectTraceContext(headers: Record<string, string>) {
  const span = trace.getActiveSpan();
  if (!span) return headers;

  const spanContext = span.spanContext();
  return {
    ...headers,
    'traceparent': `00-${spanContext.traceId}-${spanContext.spanId}-${spanContext.traceFlags.toString(16).padStart(2, '0')}`,
  };
}

/**
 * Extract trace context from headers
 */
export function extractTraceContext(headers: Record<string, string>) {
  const traceparent = headers['traceparent'];
  if (!traceparent) return null;

  // Parse traceparent header: 00-traceId-spanId-traceFlags
  const parts = traceparent.split('-');
  if (parts.length !== 4) return null;

  return {
    traceId: parts[1],
    spanId: parts[2],
    traceFlags: parseInt(parts[3], 16),
  };
}
