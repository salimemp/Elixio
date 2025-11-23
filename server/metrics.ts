import { Request, Response, NextFunction } from 'express';
import { register, Counter, Histogram, Gauge } from 'prom-client';

/**
 * Prometheus Metrics Collection
 * Tracks application performance metrics for monitoring and alerting
 */

// HTTP Metrics
export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request latency in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5, 10],
});

export const httpRequestTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

export const httpRequestErrors = new Counter({
  name: 'http_request_errors_total',
  help: 'Total number of HTTP request errors',
  labelNames: ['method', 'route', 'error_type'],
});

export const httpRequestSize = new Histogram({
  name: 'http_request_size_bytes',
  help: 'HTTP request size in bytes',
  labelNames: ['method', 'route'],
  buckets: [100, 1000, 10000, 100000, 1000000],
});

export const httpResponseSize = new Histogram({
  name: 'http_response_size_bytes',
  help: 'HTTP response size in bytes',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [100, 1000, 10000, 100000, 1000000],
});

// Database Metrics
export const dbQueryDuration = new Histogram({
  name: 'db_query_duration_seconds',
  help: 'Database query latency in seconds',
  labelNames: ['query_type', 'table'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 5],
});

export const dbQueryTotal = new Counter({
  name: 'db_queries_total',
  help: 'Total number of database queries',
  labelNames: ['query_type', 'table', 'status'],
});

export const dbConnectionPoolSize = new Gauge({
  name: 'db_connection_pool_size',
  help: 'Database connection pool size',
});

export const dbActiveConnections = new Gauge({
  name: 'db_active_connections',
  help: 'Number of active database connections',
});

// Cache Metrics
export const cacheHits = new Counter({
  name: 'cache_hits_total',
  help: 'Total number of cache hits',
  labelNames: ['cache_name'],
});

export const cacheMisses = new Counter({
  name: 'cache_misses_total',
  help: 'Total number of cache misses',
  labelNames: ['cache_name'],
});

export const cacheSize = new Gauge({
  name: 'cache_size_bytes',
  help: 'Cache size in bytes',
  labelNames: ['cache_name'],
});

// Business Metrics
export const productsCreated = new Counter({
  name: 'products_created_total',
  help: 'Total number of products created',
});

export const teamsCreated = new Counter({
  name: 'teams_created_total',
  help: 'Total number of teams created',
});

export const transactionsTotal = new Counter({
  name: 'transactions_total',
  help: 'Total number of transactions',
  labelNames: ['status'],
});

export const transactionAmount = new Histogram({
  name: 'transaction_amount',
  help: 'Transaction amount in currency units',
  labelNames: ['currency'],
  buckets: [10, 50, 100, 500, 1000, 5000, 10000],
});

// System Metrics
export const activeUsers = new Gauge({
  name: 'active_users',
  help: 'Number of active users',
});

export const activeSessions = new Gauge({
  name: 'active_sessions',
  help: 'Number of active sessions',
});

export const apiLatency = new Histogram({
  name: 'api_latency_seconds',
  help: 'API endpoint latency',
  labelNames: ['endpoint'],
  buckets: [0.1, 0.5, 1, 2, 5],
});

/**
 * Express middleware for collecting HTTP metrics
 */
export function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const startTime = Date.now();
  const startHrTime = process.hrtime();

  // Get route from request
  const route = req.route?.path || req.path || 'unknown';
  const method = req.method;

  // Track request size
  const requestSize = JSON.stringify(req.body).length;
  httpRequestSize.labels(method, route).observe(requestSize);

  // Intercept response
  const originalSend = res.send;
  res.send = function (data: any) {
    // Calculate duration
    const hrTime = process.hrtime(startHrTime);
    const duration = (hrTime[0] * 1000 + hrTime[1] / 1000000) / 1000; // Convert to seconds

    // Track metrics
    const statusCode = res.statusCode;
  httpRequestDuration.labels(method, route, statusCode.toString()).observe(duration);
  httpRequestTotal.labels(method, route, statusCode.toString()).inc();

    // Track response size
    const responseSize = JSON.stringify(data).length;
    httpResponseSize.labels(method, route, statusCode.toString()).observe(responseSize);

    // Track errors
    if (statusCode >= 400) {
      const errorType = statusCode >= 500 ? 'server_error' : 'client_error';
      httpRequestErrors.labels(method, route, errorType).inc();
    }

    return originalSend.call(this, data);
  };

  next();
}

/**
 * Track database query metrics
 */
export function trackDatabaseQuery(queryType: string, table: string, duration: number, success: boolean = true) {
  dbQueryDuration.labels(queryType, table).observe(duration);
  dbQueryTotal.labels(queryType, table, success ? 'success' : 'error').inc();
}

/**
 * Track cache operations
 */
export function trackCacheHit(cacheName: string) {
  cacheHits.labels(cacheName).inc();
}

export function trackCacheMiss(cacheName: string) {
  cacheMisses.labels(cacheName).inc();
}

export function updateCacheSize(cacheName: string, sizeBytes: number) {
  cacheSize.labels(cacheName).set(sizeBytes);
}

/**
 * Track business events
 */
export function trackProductCreated() {
  productsCreated.inc();
}

export function trackTeamCreated() {
  teamsCreated.inc();
}

export function trackTransaction(status: string, amount: number, currency: string = 'USD') {
  transactionsTotal.labels(status).inc();
  transactionAmount.labels(currency).observe(amount);
}

/**
 * Update system metrics
 */
export function updateActiveUsers(count: number) {
  activeUsers.set(count);
}

export function updateActiveSessions(count: number) {
  activeSessions.set(count);
}

export function updateDatabaseConnections(active: number, poolSize: number) {
  dbActiveConnections.set(active);
  dbConnectionPoolSize.set(poolSize);
}

/**
 * Update active users and sessions
 */
export function updateSystemMetrics(users: number, sessions: number) {
  activeUsers.set(users);
  activeSessions.set(sessions);
}

/**
 * Track API endpoint latency
 */
export function trackApiLatency(endpoint: string, duration: number) {
  apiLatency.labels(endpoint).observe(duration);
}

/**
 * Get all metrics in Prometheus format
 */
export async function getMetrics(): Promise<string> {
  return register.metrics();
}

/**
 * Get metrics as JSON
 */
export async function getMetricsJson() {
  const metrics = await register.metrics();
  
  // Parse Prometheus metrics format to JSON
  const lines = metrics.split('\n');
  const metricsJson: Record<string, any> = {};

  for (const line of lines) {
    if (line.startsWith('#') || !line.trim()) continue;

    const match = line.match(/^([a-zA-Z_:][a-zA-Z0-9_:]*)\{?([^}]*)\}?\s+(.+)$/);
    if (!match) continue;

    const [, metricName, labels, value] = match;
    
    if (!metricsJson[metricName]) {
      metricsJson[metricName] = [];
    }

    metricsJson[metricName].push({
      labels: parseLabels(labels),
      value: parseFloat(value),
    });
  }

  return metricsJson;
}

/**
 * Parse Prometheus labels
 */
function parseLabels(labelString: string): Record<string, string> {
  const labels: Record<string, string> = {};
  
  if (!labelString) return labels;

  const labelRegex = /([a-zA-Z_][a-zA-Z0-9_]*)="([^"]*)"/g;
  let match;
  while ((match = labelRegex.exec(labelString)) !== null) {
    labels[match[1]] = match[2];
  }

  return labels;
}

/**
 * Reset all metrics
 */
export function resetMetrics() {
  register.resetMetrics();
}

/**
 * Get metrics summary
 */
export async function getMetricsSummary() {
  const metricsJson = await getMetricsJson();

  return {
    timestamp: new Date().toISOString(),
    http: {
      totalRequests: metricsJson.http_requests_total?.[0]?.value || 0,
      totalErrors: metricsJson.http_request_errors_total?.[0]?.value || 0,
      averageLatency: calculateAverageLatency(metricsJson.http_request_duration_seconds),
    },
    database: {
      totalQueries: metricsJson.db_queries_total?.[0]?.value || 0,
      activeConnections: metricsJson.db_active_connections?.[0]?.value || 0,
      poolSize: metricsJson.db_connection_pool_size?.[0]?.value || 0,
    },
    cache: {
      hits: metricsJson.cache_hits_total?.[0]?.value || 0,
      misses: metricsJson.cache_misses_total?.[0]?.value || 0,
      hitRate: calculateCacheHitRate(metricsJson),
    },
    business: {
      productsCreated: metricsJson.products_created_total?.[0]?.value || 0,
      teamsCreated: metricsJson.teams_created_total?.[0]?.value || 0,
      transactions: metricsJson.transactions_total?.[0]?.value || 0,
    },
    system: {
      activeUsers: metricsJson.active_users?.[0]?.value || 0,
      activeSessions: metricsJson.active_sessions?.[0]?.value || 0,
    },
  };
}

/**
 * Calculate average latency from histogram buckets
 */
function calculateAverageLatency(histogram: any[]): number {
  if (!histogram || histogram.length === 0) return 0;
  
  // Find the sum bucket
  const sumBucket = histogram.find(h => h.labels.le === '+Inf');
  const countBucket = histogram.find(h => h.labels.le === '+Inf');
  
  if (!sumBucket || !countBucket) return 0;
  
  return sumBucket.value / countBucket.value;
}

/**
 * Calculate cache hit rate
 */
function calculateCacheHitRate(metricsJson: Record<string, any>): number {
  const hits = metricsJson.cache_hits_total?.[0]?.value || 0;
  const misses = metricsJson.cache_misses_total?.[0]?.value || 0;
  const total = hits + misses;

  if (total === 0) return 0;

  return (hits / total) * 100;
}
