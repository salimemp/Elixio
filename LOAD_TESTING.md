# Load & Stress Testing Guide - Elixio Marketplace

This document provides comprehensive guidance on load testing and stress testing the Elixio marketplace platform using k6.

## Overview

Load and stress testing help validate application performance under various traffic conditions and identify bottlenecks before they impact users.

**Load Testing**: Simulates expected user load to verify performance meets requirements.

**Stress Testing**: Pushes the application beyond expected limits to find breaking points.

## Prerequisites

- Node.js 22+
- k6 installed (`pnpm add -D k6`)
- Development server running (`pnpm dev`)
- Database properly configured

## Running Load Tests

### Basic Load Test

```bash
# Start the development server
pnpm dev &

# Wait for server to start
sleep 5

# Run load test
node scripts/load-test.js
```

### Load Test Stages

The default load test uses the following stages:

| Stage | Duration | Target Users | Purpose |
|-------|----------|--------------|---------|
| 1 | 30s | 10 | Ramp up (warm up) |
| 2 | 1m | 50 | Increase load |
| 3 | 2m | 100 | Peak load |
| 4 | 2m | 100 | Sustain peak |
| 5 | 1m | 50 | Ramp down |
| 6 | 30s | 0 | Cool down |

**Total Duration**: ~7 minutes

### Load Test Results

The test generates two outputs:

1. **Console Output**: Real-time summary with key metrics
2. **JSON Report**: Detailed metrics in `load-test-results.json`

#### Key Metrics

| Metric | Target | Description |
|--------|--------|-------------|
| p(95) Response Time | < 500ms | 95% of requests complete within this time |
| p(99) Response Time | < 1000ms | 99% of requests complete within this time |
| Error Rate | < 10% | Percentage of failed requests |
| Requests/sec | Baseline | Request throughput |

### Interpreting Results

```
Response Time:
  Min: 50.23ms        # Fastest request
  Max: 2500.45ms      # Slowest request
  Avg: 350.12ms       # Average response time
  p(95): 450.00ms     # 95% of requests faster than this
  p(99): 950.00ms     # 99% of requests faster than this

Error Rate: 2.5%      # 2.5% of requests failed
```

**Good Performance**:
- p(95) < 500ms
- Error rate < 5%
- No timeout errors

**Acceptable Performance**:
- p(95) < 1000ms
- Error rate < 10%
- Few timeout errors

**Poor Performance**:
- p(95) > 1000ms
- Error rate > 10%
- Frequent timeouts

## Running Stress Tests

### Basic Stress Test

```bash
# Start the development server
pnpm dev &

# Wait for server to start
sleep 5

# Run stress test
node scripts/stress-test.js
```

### Stress Test Stages

The stress test pushes the application to its limits:

| Stage | Duration | Target Users | Purpose |
|-------|----------|--------------|---------|
| 1 | 1m | 50 | Ramp up |
| 2 | 2m | 100 | Increase |
| 3 | 3m | 200 | Stress point |
| 4 | 2m | 300 | Breaking point |
| 5 | 1m | 200 | Recovery |
| 6 | 1m | 100 | Cool down |
| 7 | 1m | 0 | Complete |

**Total Duration**: ~11 minutes

### Stress Test Thresholds

Stress tests use more lenient thresholds to identify breaking points:

- p(95) Response Time: < 1000ms
- Error Rate: < 20%

### Stress Test Results

The test generates:

1. **Console Output**: Performance assessment and recommendations
2. **JSON Report**: Detailed metrics in `stress-test-results.json`

### Performance Assessment

```
✅ Excellent: p(95) < 500ms
⚠️  Good: p(95) < 1000ms
⚠️  Fair: p(95) < 2000ms
❌ Poor: p(95) > 2000ms
```

## Custom Load Tests

### Creating a Custom Test

```javascript
// scripts/custom-load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 50 },
    { duration: '2m', target: 100 },
    { duration: '1m', target: 0 },
  ],
};

export default function () {
  // Your test code
  const res = http.get('http://localhost:3000/');
  
  check(res, {
    'status is 200': (r) => r.status === 200,
  });
  
  sleep(1);
}
```

### Running Custom Test

```bash
node scripts/custom-load-test.js
```

## Advanced Testing Scenarios

### 1. API Endpoint Testing

```javascript
group('API Performance', () => {
  const res = http.get('http://localhost:3000/api/trpc/discovery.getTrendingProducts');
  
  check(res, {
    'API responds': (r) => r.status === 200,
    'API fast': (r) => r.timings.duration < 500,
  });
});
```

### 2. Database Load Testing

```javascript
// Simulate queries that hit the database
group('Database Heavy', () => {
  for (let i = 0; i < 10; i++) {
    http.get(`http://localhost:3000/api/trpc/team.getTeams?page=${i}`);
  }
});
```

### 3. Concurrent User Simulation

```javascript
// Simulate multiple users accessing different endpoints
group('Concurrent Users', () => {
  const responses = http.batch([
    ['GET', 'http://localhost:3000/trending'],
    ['GET', 'http://localhost:3000/team-management'],
    ['GET', 'http://localhost:3000/shared-catalog'],
  ]);
  
  responses.forEach(res => {
    check(res, { 'status is 200': (r) => r.status === 200 });
  });
});
```

### 4. Ramp-up Testing

Test how the application handles gradually increasing load:

```javascript
export const options = {
  stages: [
    { duration: '5m', target: 100 },   // Slow ramp up
    { duration: '10m', target: 100 },  // Sustain
    { duration: '5m', target: 0 },     // Ramp down
  ],
};
```

### 5. Spike Testing

Test how the application handles sudden traffic spikes:

```javascript
export const options = {
  stages: [
    { duration: '1m', target: 10 },    // Normal load
    { duration: '30s', target: 500 },  // Spike!
    { duration: '1m', target: 10 },    // Back to normal
  ],
};
```

## Analyzing Results

### Using JSON Reports

```bash
# View load test results
cat load-test-results.json | jq '.metrics'

# Extract specific metrics
cat load-test-results.json | jq '.metrics.http_req_duration.values'
```

### Comparing Tests

```bash
# Run multiple tests and compare
node scripts/load-test.js > test1.json
# Make changes to application
node scripts/load-test.js > test2.json

# Compare results
diff test1.json test2.json
```

### Creating Reports

```bash
# Generate HTML report from JSON
node -e "
const fs = require('fs');
const data = JSON.parse(fs.readFileSync('load-test-results.json'));
// Generate HTML from data
"
```

## Performance Optimization Tips

### Based on Load Test Results

1. **High Response Times**
   - Check database query performance
   - Implement caching strategies
   - Optimize API endpoints
   - Use CDN for static assets

2. **High Error Rate**
   - Check server logs for errors
   - Verify database connections
   - Monitor server resources
   - Check for timeout issues

3. **Low Throughput**
   - Increase server resources
   - Implement horizontal scaling
   - Optimize code performance
   - Use load balancing

### Database Optimization

```sql
-- Add indexes for frequently queried columns
CREATE INDEX idx_trending_score ON products(trend_score DESC);
CREATE INDEX idx_team_members ON team_members(team_id);

-- Optimize queries
EXPLAIN ANALYZE SELECT * FROM products ORDER BY trend_score DESC LIMIT 20;
```

### Caching Strategies

```javascript
// Cache trending products for 5 minutes
const cachedTrending = cache.get('trending_products');
if (!cachedTrending) {
  const trending = await getTrendingProducts();
  cache.set('trending_products', trending, 300);
}
```

### Rate Limiting

```javascript
// Implement rate limiting to protect against overload
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

## CI/CD Integration

### GitHub Actions Workflow

```yaml
name: Load Testing

on:
  schedule:
    - cron: '0 2 * * *'  # Daily at 2 AM
  workflow_dispatch:

jobs:
  load-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: pnpm install
      - run: pnpm build
      - run: pnpm dev &
      - run: sleep 10
      - run: node scripts/load-test.js
      - uses: actions/upload-artifact@v4
        with:
          name: load-test-results
          path: load-test-results.json
```

## Troubleshooting

### Test Fails to Start

```bash
# Check if server is running
curl http://localhost:3000

# Check if port is in use
lsof -i :3000

# Kill existing process
pkill -f "pnpm dev"

# Start fresh
pnpm dev &
sleep 5
node scripts/load-test.js
```

### High Error Rates

1. **Check server logs**: `tail -f /tmp/dev.log`
2. **Monitor resources**: `top` or `htop`
3. **Check database**: Verify database is accessible
4. **Review application code**: Look for bottlenecks

### Memory Issues

```bash
# Increase Node.js memory limit
NODE_OPTIONS="--max-old-space-size=4096" node scripts/load-test.js

# Monitor memory usage
watch -n 1 'free -h'
```

### Timeout Issues

```javascript
// Increase timeout in test
const res = http.get('http://localhost:3000/', {
  timeout: '30s',  // 30 second timeout
});
```

## Best Practices

1. **Test in Isolation**: Run tests on a dedicated environment
2. **Warm Up**: Allow time for JIT compilation and caching
3. **Realistic Scenarios**: Simulate actual user behavior
4. **Monitor Resources**: Track CPU, memory, disk during tests
5. **Multiple Runs**: Run tests multiple times for consistency
6. **Document Results**: Keep historical data for trend analysis
7. **Gradual Load**: Ramp up gradually to identify breaking points
8. **Clean Up**: Reset database between test runs if needed

## Resources

- [k6 Documentation](https://k6.io/docs/)
- [k6 Best Practices](https://k6.io/docs/testing-guides/load-testing/)
- [Performance Testing Guide](https://en.wikipedia.org/wiki/Software_performance_testing)
- [Load Testing Tools Comparison](https://k6.io/blog/comparing-load-testing-tools/)

## Support

For load testing issues:

1. Check k6 documentation
2. Review test logs and results
3. Monitor application logs
4. Check server resources
5. Create an issue with test results and logs
