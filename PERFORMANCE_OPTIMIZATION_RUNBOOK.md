# Performance Optimization Runbook - Elixio Marketplace

This runbook provides step-by-step procedures for responding to performance alerts and implementing optimization strategies.

## Table of Contents

1. [Alert Response Procedures](#alert-response-procedures)
2. [Performance Degradation Playbook](#performance-degradation-playbook)
3. [Database Optimization](#database-optimization)
4. [Caching Strategies](#caching-strategies)
5. [Load Handling](#load-handling)
6. [Incident Response](#incident-response)

## Alert Response Procedures

### High Error Rate Alert (> 5%)

**Alert**: `HighErrorRate` or `CriticalErrorRate`

**Immediate Actions (0-5 minutes)**:

1. Check application logs for error patterns
   ```bash
   # SSH to production server
   ssh prod-server
   
   # View recent errors
   tail -f /var/log/elixio-app/error.log | grep -i error
   ```

2. Check application health
   ```bash
   curl -s http://localhost:3000/health | jq .
   ```

3. Verify database connectivity
   ```bash
   mysql -h db-host -u user -p -e "SELECT 1;"
   ```

4. Check system resources
   ```bash
   # CPU usage
   top -b -n 1 | head -20
   
   # Memory usage
   free -h
   
   # Disk space
   df -h
   ```

**Investigation (5-15 minutes)**:

1. Identify error type from logs
   - Database connection errors → Check database
   - Timeout errors → Check slow queries
   - Authentication errors → Check OAuth service
   - External API errors → Check third-party services

2. Check Grafana dashboard
   - Go to http://grafana.example.com/d/elixio-marketplace
   - Look at "Error Rate" panel
   - Correlate with other metrics (response time, database queries)

3. Review recent deployments
   ```bash
   git log --oneline -10
   git diff HEAD~1 HEAD
   ```

**Resolution**:

- **If recent deployment**: Rollback immediately
  ```bash
  git revert HEAD
  pnpm build
  systemctl restart elixio-app
  ```

- **If database issue**: Check connection pool
  ```sql
  SHOW PROCESSLIST;
  SHOW STATUS LIKE 'Threads%';
  ```

- **If external service**: Check service status
  ```bash
  curl -I https://oauth.service.com/health
  ```

### High Response Time Alert (P95 > 1 second)

**Alert**: `HighResponseTime` or `CriticalResponseTime`

**Immediate Actions (0-5 minutes)**:

1. Check which endpoints are slow
   ```bash
   # From Grafana or Prometheus
   # Query: histogram_quantile(0.95, http_request_duration_seconds{endpoint=~".*"})
   ```

2. Check database query times
   ```bash
   # Enable slow query log
   SET GLOBAL slow_query_log = 'ON';
   SET GLOBAL long_query_time = 0.5;
   
   # View slow queries
   SELECT * FROM mysql.slow_log ORDER BY start_time DESC LIMIT 10;
   ```

3. Check active connections
   ```bash
   SHOW PROCESSLIST;
   ```

**Investigation (5-15 minutes)**:

1. Identify slow endpoint
   - Check request logs
   - Look at Jaeger traces
   - Identify bottleneck (database, external API, computation)

2. Analyze database queries
   ```sql
   -- Find slow queries
   SELECT * FROM mysql.slow_log 
   WHERE query_time > 1 
   ORDER BY query_time DESC 
   LIMIT 5;
   
   -- Analyze query plan
   EXPLAIN SELECT ...;
   ```

3. Check cache hit rate
   ```bash
   # Query Prometheus
   # cache_hits_total / (cache_hits_total + cache_misses_total)
   ```

**Resolution**:

- **If database query is slow**:
  1. Analyze query plan: `EXPLAIN SELECT ...;`
  2. Add missing indexes
  3. Optimize query logic
  4. Consider query caching

- **If cache hit rate is low**:
  1. Increase cache TTL
  2. Pre-warm cache on startup
  3. Implement cache warming job

- **If external API is slow**:
  1. Add timeout
  2. Implement retry logic with backoff
  3. Cache responses
  4. Consider fallback

### High Database Query Time Alert

**Alert**: `HighDatabaseQueryTime`

**Immediate Actions (0-5 minutes)**:

1. Identify slow queries
   ```sql
   SELECT * FROM mysql.slow_log 
   ORDER BY query_time DESC 
   LIMIT 5;
   ```

2. Kill long-running queries if necessary
   ```sql
   SHOW PROCESSLIST;
   KILL QUERY <process_id>;
   ```

3. Check table locks
   ```sql
   SHOW OPEN TABLES WHERE In_use > 0;
   ```

**Investigation (5-15 minutes)**:

1. Analyze query execution plan
   ```sql
   EXPLAIN SELECT ...;
   ```

2. Check table statistics
   ```sql
   ANALYZE TABLE table_name;
   ```

3. Look for missing indexes
   ```sql
   -- Check for full table scans
   SELECT * FROM mysql.slow_log 
   WHERE sql_text LIKE '%SELECT%' 
   AND sql_text NOT LIKE '%USING%' 
   LIMIT 10;
   ```

**Resolution**:

1. Add missing indexes
   ```sql
   CREATE INDEX idx_name ON table(column);
   ```

2. Optimize query
   - Use JOINs instead of subqueries
   - Add WHERE clauses
   - Limit result sets
   - Use covering indexes

3. Update table statistics
   ```sql
   ANALYZE TABLE table_name;
   ```

### Database Connection Pool Exhausted

**Alert**: `DatabaseConnectionPoolExhausted` or `DatabaseConnectionPoolCritical`

**Immediate Actions (0-5 minutes)**:

1. Check active connections
   ```sql
   SHOW PROCESSLIST;
   SHOW STATUS LIKE 'Threads%';
   ```

2. Identify long-running connections
   ```sql
   SELECT * FROM INFORMATION_SCHEMA.PROCESSLIST 
   WHERE TIME > 300;
   ```

3. Kill idle connections if necessary
   ```sql
   KILL QUERY <process_id>;
   ```

**Investigation (5-15 minutes)**:

1. Check connection pool configuration
   ```bash
   # Check max_connections
   SHOW VARIABLES LIKE 'max_connections';
   ```

2. Look for connection leaks
   - Check application logs for unclosed connections
   - Review recent code changes

3. Check for long transactions
   ```sql
   SELECT * FROM INFORMATION_SCHEMA.PROCESSLIST 
   WHERE COMMAND != 'Sleep';
   ```

**Resolution**:

1. Increase connection pool size (if safe)
   ```sql
   SET GLOBAL max_connections = 1000;
   ```

2. Fix connection leaks in application code
   - Ensure connections are closed after use
   - Use connection pooling library
   - Add connection timeouts

3. Optimize long-running queries
   - Break into smaller queries
   - Add indexes
   - Implement caching

## Performance Degradation Playbook

### Scenario: Gradual Performance Degradation

**Symptoms**: Response times slowly increasing over hours/days

**Investigation Steps**:

1. Check for memory leaks
   ```bash
   # Monitor memory usage
   watch -n 1 'ps aux | grep node'
   ```

2. Check for connection pool issues
   ```sql
   SHOW STATUS LIKE 'Threads%';
   ```

3. Check for index fragmentation
   ```sql
   SELECT * FROM INFORMATION_SCHEMA.STATISTICS 
   WHERE TABLE_SCHEMA = 'elixio' 
   AND SEQ_IN_INDEX = 1;
   ```

4. Review query logs for pattern changes
   ```sql
   SELECT query_time, sql_text FROM mysql.slow_log 
   ORDER BY start_time DESC 
   LIMIT 100;
   ```

**Resolution**:

1. Restart application if memory leak detected
   ```bash
   systemctl restart elixio-app
   ```

2. Rebuild fragmented indexes
   ```sql
   OPTIMIZE TABLE table_name;
   ```

3. Clear caches if needed
   ```bash
   redis-cli FLUSHALL
   ```

4. Review and optimize slow queries

### Scenario: Sudden Performance Spike

**Symptoms**: Sudden increase in response times and error rate

**Investigation Steps**:

1. Check for traffic spike
   ```bash
   # Query Prometheus
   # rate(http_requests_total[5m])
   ```

2. Check for deployment
   ```bash
   git log --oneline -5
   ```

3. Check for external service issues
   ```bash
   curl -I https://external-service.com/health
   ```

4. Check system resources
   ```bash
   top -b -n 1
   free -h
   df -h
   ```

**Resolution**:

- **If traffic spike**: Scale horizontally or implement rate limiting
- **If recent deployment**: Rollback
- **If external service down**: Implement fallback or circuit breaker
- **If resource exhausted**: Scale up or optimize

## Database Optimization

### Adding Indexes

**Identify missing indexes**:

```sql
-- Find full table scans
SELECT * FROM mysql.slow_log 
WHERE sql_text NOT LIKE '%USING%' 
LIMIT 10;

-- Analyze query
EXPLAIN SELECT ...;
```

**Add index**:

```sql
-- Single column index
CREATE INDEX idx_column ON table(column);

-- Composite index
CREATE INDEX idx_columns ON table(col1, col2);

-- Unique index
CREATE UNIQUE INDEX idx_unique ON table(column);
```

**Verify index usage**:

```sql
-- Check index statistics
SELECT * FROM INFORMATION_SCHEMA.STATISTICS 
WHERE TABLE_NAME = 'table_name';

-- Check index size
SELECT 
  INDEX_NAME,
  STAT_NAME,
  STAT_VALUE
FROM INFORMATION_SCHEMA.INNODB_STATS
WHERE TABLE_NAME = 'table_name';
```

### Query Optimization

**Before optimization**:

```sql
EXPLAIN SELECT * FROM products 
WHERE category = 'electronics' 
AND price > 100;
```

**Optimization techniques**:

1. **Add indexes**
   ```sql
   CREATE INDEX idx_category_price ON products(category, price);
   ```

2. **Use covering index**
   ```sql
   CREATE INDEX idx_covering ON products(category, price, name);
   ```

3. **Rewrite query**
   ```sql
   -- Before
   SELECT * FROM products WHERE id IN (SELECT product_id FROM reviews WHERE rating > 4);
   
   -- After
   SELECT p.* FROM products p 
   JOIN reviews r ON p.id = r.product_id 
   WHERE r.rating > 4;
   ```

## Caching Strategies

### Cache Warming

Implement cache warming on application startup:

```typescript
async function warmCache() {
  // Pre-load frequently accessed data
  const trending = await getTrendingProducts();
  await cache.set('trending-products', trending, 3600);
  
  const categories = await getCategories();
  await cache.set('categories', categories, 86400);
}
```

### Cache Invalidation

Implement proper cache invalidation:

```typescript
// Invalidate on update
async function updateProduct(id: string, data: any) {
  await db.updateProduct(id, data);
  await cache.delete(`product:${id}`);
  await cache.delete('trending-products');
}
```

### Cache Monitoring

Monitor cache effectiveness:

```bash
# Query cache hit rate
# cache_hits_total / (cache_hits_total + cache_misses_total)

# Monitor from Prometheus
curl -s 'http://prometheus:9090/api/v1/query?query=cache_hit_rate'
```

## Load Handling

### Horizontal Scaling

When experiencing high load:

1. Add more application instances
   ```bash
   # Using Docker
   docker run -d -p 3001:3000 elixio-app
   docker run -d -p 3002:3000 elixio-app
   ```

2. Update load balancer
   ```nginx
   upstream elixio {
     server localhost:3000;
     server localhost:3001;
     server localhost:3002;
   }
   ```

### Rate Limiting

Implement rate limiting:

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### Circuit Breaker

Implement circuit breaker for external services:

```typescript
import CircuitBreaker from 'opossum';

const breaker = new CircuitBreaker(async () => {
  return await externalService.call();
}, {
  timeout: 3000,
  errorThresholdPercentage: 50,
  resetTimeout: 30000,
});

breaker.fallback(() => ({ cached: true }));
```

## Incident Response

### Escalation Procedure

1. **P1 (Critical)**: Error rate > 10% or response time > 5s
   - Immediate notification to on-call engineer
   - Engage team lead
   - Consider rollback

2. **P2 (High)**: Error rate > 5% or response time > 2s
   - Notify on-call engineer
   - Investigate within 15 minutes
   - Implement fix or rollback

3. **P3 (Medium)**: Error rate > 1% or response time > 1s
   - Log incident
   - Investigate during business hours
   - Plan optimization

### Rollback Procedure

```bash
# Identify last good commit
git log --oneline -10

# Revert to previous version
git revert HEAD

# Rebuild and deploy
pnpm build
systemctl restart elixio-app

# Verify
curl http://localhost:3000/health
```

### Post-Incident Review

1. Document incident
   - Time of occurrence
   - Impact (users affected, duration)
   - Root cause
   - Resolution steps

2. Identify prevention measures
   - Add monitoring/alerting
   - Improve testing
   - Optimize code/database

3. Schedule follow-up
   - Implement prevention measures
   - Update runbooks
   - Train team

## Best Practices

1. **Monitor Proactively**: Set up alerts before issues occur
2. **Test Regularly**: Load test before peak seasons
3. **Document Changes**: Keep runbooks updated
4. **Automate Responses**: Use automation for common issues
5. **Communicate**: Keep team informed during incidents
6. **Review Regularly**: Update runbooks based on incidents

## Resources

- [MySQL Performance Tuning](https://dev.mysql.com/doc/)
- [Node.js Performance](https://nodejs.org/en/docs/guides/simple-profiling/)
- [Express Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
- [Prometheus Alerting](https://prometheus.io/docs/alerting/latest/overview/)
- [Jaeger Tracing](https://www.jaegertracing.io/docs/)

## Contact

- **On-Call Engineer**: [Contact Info]
- **Team Lead**: [Contact Info]
- **Escalation**: [Contact Info]
