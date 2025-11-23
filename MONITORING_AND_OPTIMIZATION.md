# Monitoring and Optimization Guide - Elixio Marketplace

This guide provides comprehensive instructions for monitoring application performance, analyzing database queries, and optimizing the Elixio marketplace platform.

## Table of Contents

1. [Monitoring Infrastructure](#monitoring-infrastructure)
2. [Prometheus Metrics](#prometheus-metrics)
3. [Grafana Dashboards](#grafana-dashboards)
4. [Database Optimization](#database-optimization)
5. [Performance Regression Testing](#performance-regression-testing)
6. [Troubleshooting](#troubleshooting)
7. [Best Practices](#best-practices)

## Monitoring Infrastructure

### Overview

The monitoring stack consists of:

- **Prometheus**: Time-series database for metrics collection
- **Grafana**: Visualization and alerting platform
- **Node Exporter**: System metrics collection
- **MySQL Exporter**: Database metrics collection
- **Application Metrics**: Custom metrics from the Express application

### Setup

#### 1. Install Prometheus

```bash
# Download Prometheus
wget https://github.com/prometheus/prometheus/releases/download/v2.40.0/prometheus-2.40.0.linux-amd64.tar.gz
tar xvfz prometheus-2.40.0.linux-amd64.tar.gz
cd prometheus-2.40.0.linux-amd64

# Copy configuration
cp /path/to/elixio-marketplace/monitoring/prometheus.yml .

# Start Prometheus
./prometheus --config.file=prometheus.yml
```

Prometheus will be available at `http://localhost:9090`

#### 2. Install Grafana

```bash
# Using Docker (recommended)
docker run -d -p 3000:3000 \
  -e "GF_SECURITY_ADMIN_PASSWORD=admin" \
  grafana/grafana:latest

# Or install locally
wget https://dl.grafana.com/oss/release/grafana-9.0.0.linux-amd64.tar.gz
tar xvfz grafana-9.0.0.linux-amd64.tar.gz
cd grafana-9.0.0
./bin/grafana-server
```

Grafana will be available at `http://localhost:3000` (default: admin/admin)

#### 3. Configure Data Source

1. Go to Grafana → Configuration → Data Sources
2. Add Prometheus data source
3. URL: `http://localhost:9090`
4. Save and test

#### 4. Import Dashboard

1. Go to Grafana → Dashboards → Import
2. Upload `monitoring/grafana-dashboard.json`
3. Select Prometheus data source
4. Dashboard will be created

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                   Elixio Application                     │
│                   (Express + Node.js)                    │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │         Prometheus Metrics Middleware             │  │
│  │  - HTTP request metrics                           │  │
│  │  - Database query metrics                         │  │
│  │  - Cache metrics                                  │  │
│  │  - Business metrics                               │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          ↓
         /metrics endpoint (port 3000)
                          ↓
┌─────────────────────────────────────────────────────────┐
│                  Prometheus Server                       │
│                  (port 9090)                             │
│  - Scrapes metrics every 15 seconds                     │
│  - Stores time-series data                              │
│  - Evaluates alert rules                                │
└─────────────────────────────────────────────────────────┘
                          ↓
        ┌────────────────┬────────────────┐
        ↓                ↓                ↓
   ┌─────────┐    ┌──────────┐    ┌────────────┐
   │ Grafana │    │ Alerting │    │ Dashboards │
   │ (port   │    │ Manager  │    │ & Queries  │
   │ 3000)   │    │          │    │            │
   └─────────┘    └──────────┘    └────────────┘
```

## Prometheus Metrics

### Available Metrics

#### HTTP Metrics

| Metric | Type | Description |
|--------|------|-------------|
| `http_requests_total` | Counter | Total HTTP requests |
| `http_request_duration_seconds` | Histogram | Request latency |
| `http_request_errors_total` | Counter | Total request errors |
| `http_request_size_bytes` | Histogram | Request size |
| `http_response_size_bytes` | Histogram | Response size |

#### Database Metrics

| Metric | Type | Description |
|--------|------|-------------|
| `db_queries_total` | Counter | Total database queries |
| `db_query_duration_seconds` | Histogram | Query latency |
| `db_active_connections` | Gauge | Active connections |
| `db_connection_pool_size` | Gauge | Connection pool size |

#### Business Metrics

| Metric | Type | Description |
|--------|------|-------------|
| `products_created_total` | Counter | Products created |
| `teams_created_total` | Counter | Teams created |
| `transactions_total` | Counter | Total transactions |
| `transaction_amount` | Histogram | Transaction amounts |

#### System Metrics

| Metric | Type | Description |
|--------|------|-------------|
| `active_users` | Gauge | Active users |
| `active_sessions` | Gauge | Active sessions |
| `api_latency_seconds` | Histogram | API latency |

### Querying Metrics

#### PromQL Examples

```promql
# Request rate (requests per second)
rate(http_requests_total[5m])

# Error rate
rate(http_request_errors_total[5m]) / rate(http_requests_total[5m])

# P95 response time
histogram_quantile(0.95, http_request_duration_seconds)

# Average query time
avg(rate(db_query_duration_seconds_sum[5m]) / rate(db_query_duration_seconds_count[5m]))

# Database connection pool usage
db_active_connections / db_connection_pool_size

# Cache hit rate
rate(cache_hits_total[5m]) / (rate(cache_hits_total[5m]) + rate(cache_misses_total[5m]))
```

## Grafana Dashboards

### Pre-built Dashboard

The dashboard includes panels for:

1. **HTTP Request Rate**: Requests per second over time
2. **P95 Response Time**: 95th percentile response time
3. **Database Query Rate**: Queries per second
4. **Active Database Connections**: Current connection count
5. **Error Rate**: Request error rate
6. **Active Users**: Concurrent active users

### Creating Custom Panels

1. Go to Dashboard → Add Panel
2. Select Prometheus data source
3. Enter PromQL query
4. Configure visualization
5. Save dashboard

### Alert Notifications

Configure alert notifications:

1. Go to Alerting → Notification channels
2. Add channel (Email, Slack, PagerDuty, etc.)
3. Set up alert rules in `alert-rules.yml`
4. Test notifications

## Database Optimization

### Query Analysis

#### Using Query Analyzer

```typescript
import { analyzeQuery } from './server/db-optimizer';

// Analyze a query
const analysis = await analyzeQuery('SELECT * FROM products WHERE category = ?');

console.log(analysis);
// {
//   query: 'SELECT * FROM products WHERE category = ?',
//   executionTime: 125,
//   indexUsed: false,
//   recommendations: [
//     'Consider adding an index on the WHERE clause columns'
//   ],
//   severity: 'warning'
// }
```

#### Getting Index Recommendations

```typescript
import { getIndexRecommendations } from './server/db-optimizer';

const recommendations = getIndexRecommendations('products');

for (const rec of recommendations) {
  console.log(`Table: ${rec.table}`);
  console.log(`Columns: ${rec.columns.join(', ')}`);
  console.log(`Reason: ${rec.reason}`);
  console.log(`SQL: ${rec.sql}`);
}
```

### Recommended Indexes

#### Products Table

```sql
-- Trending products queries
CREATE INDEX idx_products_trend_score ON products(trend_score DESC, created_at DESC);

-- Category filtering
CREATE INDEX idx_products_category ON products(category);

-- User products
CREATE INDEX idx_products_user_id ON products(user_id);
```

#### Team Members Table

```sql
-- Team membership queries
CREATE INDEX idx_team_members_team_user ON team_members(team_id, user_id);

-- Role-based access
CREATE INDEX idx_team_members_role ON team_members(role);
```

#### Users Table

```sql
-- Authentication
CREATE INDEX idx_users_openId ON users(openId);

-- Email lookups
CREATE INDEX idx_users_email ON users(email);
```

### Query Optimization Tips

1. **Use Indexes**: Add indexes on frequently queried columns
2. **Avoid SELECT ***: Select only needed columns
3. **Use LIMIT**: Limit result sets
4. **Batch Operations**: Combine multiple queries
5. **Use JOINs**: Prefer JOINs over subqueries
6. **Add EXPLAIN**: Use EXPLAIN ANALYZE to understand query plans

### Slow Query Log

Enable slow query logging:

```sql
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 1;  -- Log queries taking > 1 second
```

View slow queries:

```typescript
import { getSlowQueries } from './server/db-optimizer';

const slowQueries = await getSlowQueries(10);
console.log(slowQueries);
```

## Performance Regression Testing

### Running Tests

```bash
# Run performance regression tests
pnpm test performance-regression

# Run specific test
pnpm test performance-regression -- --grep "Query Performance"
```

### Performance Baselines

| Metric | Baseline | Alert Threshold |
|--------|----------|-----------------|
| P95 Response Time | < 500ms | > 1000ms |
| P99 Response Time | < 1000ms | > 2000ms |
| Error Rate | < 1% | > 5% |
| Database Query Time | < 100ms | > 500ms |
| Cache Hit Rate | > 70% | < 50% |
| Connection Pool Usage | < 80% | > 95% |

### Test Coverage

The performance regression test suite includes:

- Query performance tracking
- Error rate monitoring
- Throughput validation
- Cache performance
- Connection pool management
- Response time baselines
- Percentile-based performance
- Concurrent load testing
- Memory efficiency

## Troubleshooting

### High Response Times

**Symptoms**: P95 response time > 1 second

**Diagnosis**:
1. Check database query times: `SELECT * FROM mysql.slow_log`
2. Check active connections: `SHOW PROCESSLIST`
3. Check CPU/Memory usage: `top`, `free -h`

**Solutions**:
1. Add indexes to frequently queried columns
2. Optimize slow queries
3. Increase connection pool size
4. Scale horizontally

### High Error Rate

**Symptoms**: Error rate > 5%

**Diagnosis**:
1. Check application logs
2. Check database connectivity
3. Check disk space
4. Check memory usage

**Solutions**:
1. Review error logs for patterns
2. Restart services
3. Check database health
4. Review recent deployments

### High CPU Usage

**Symptoms**: CPU > 80%

**Diagnosis**:
1. Check running processes: `top`
2. Check database load: `SHOW PROCESSLIST`
3. Check application metrics

**Solutions**:
1. Optimize slow queries
2. Add caching
3. Scale horizontally
4. Review recent code changes

### Memory Leaks

**Symptoms**: Memory usage continuously increasing

**Diagnosis**:
1. Monitor heap usage
2. Check for unclosed connections
3. Check for circular references

**Solutions**:
1. Review recent code changes
2. Add garbage collection monitoring
3. Use memory profiling tools
4. Restart services if needed

## Best Practices

### Monitoring

1. **Set Appropriate Thresholds**: Adjust alert thresholds based on your baseline
2. **Monitor Trends**: Look for gradual degradation, not just spikes
3. **Correlate Metrics**: Correlate multiple metrics to find root causes
4. **Regular Reviews**: Review metrics weekly to identify patterns
5. **Document Changes**: Document significant changes in performance

### Optimization

1. **Measure First**: Establish baselines before optimizing
2. **Profile Code**: Use profiling tools to identify bottlenecks
3. **Optimize Queries**: Focus on database query optimization
4. **Cache Aggressively**: Cache frequently accessed data
5. **Monitor Impact**: Measure the impact of each optimization

### Alerting

1. **Avoid Alert Fatigue**: Set realistic thresholds
2. **Escalation Policies**: Define escalation for critical alerts
3. **On-Call Rotation**: Establish on-call procedures
4. **Runbooks**: Create runbooks for common alerts
5. **Test Alerts**: Regularly test alert notifications

### Database

1. **Regular Backups**: Maintain regular database backups
2. **Replication**: Set up replication for high availability
3. **Connection Pooling**: Use connection pooling
4. **Query Optimization**: Continuously optimize queries
5. **Index Maintenance**: Regularly rebuild/optimize indexes

### Application

1. **Error Handling**: Implement comprehensive error handling
2. **Logging**: Log important events and errors
3. **Caching**: Implement multi-level caching
4. **Rate Limiting**: Implement rate limiting
5. **Circuit Breakers**: Use circuit breakers for external services

## Resources

- [Prometheus Documentation](https://prometheus.io/docs/)
- [Grafana Documentation](https://grafana.com/docs/)
- [MySQL Performance Tuning](https://dev.mysql.com/doc/)
- [Node.js Performance](https://nodejs.org/en/docs/guides/simple-profiling/)
- [Express Performance](https://expressjs.com/en/advanced/best-practice-performance.html)

## Support

For monitoring and optimization issues:

1. Check the troubleshooting section
2. Review application logs
3. Check Prometheus/Grafana status
4. Consult the resources section
5. Create an issue with detailed metrics and logs
