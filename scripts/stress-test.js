import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

// Custom metrics for stress testing
const errorRate = new Rate('errors');
const responseTime = new Trend('response_time');
const successfulRequests = new Counter('successful_requests');
const failedRequests = new Counter('failed_requests');

// Stress test configuration - aggressive load
export const options = {
  stages: [
    { duration: '1m', target: 50 },    // Ramp up to 50 users
    { duration: '2m', target: 100 },   // Ramp up to 100 users
    { duration: '3m', target: 200 },   // Ramp up to 200 users (stress point)
    { duration: '2m', target: 300 },   // Push to 300 users (breaking point)
    { duration: '1m', target: 200 },   // Back to 200
    { duration: '1m', target: 100 },   // Back to 100
    { duration: '1m', target: 0 },     // Ramp down
  ],
  thresholds: {
    'http_req_duration': ['p(95)<1000', 'p(99)<2000'], // More lenient under stress
    'http_req_failed': ['rate<0.2'],                    // Allow 20% error rate under stress
    'errors': ['rate<0.2'],
  },
};

const BASE_URL = 'http://localhost:3000';

export default function () {
  // Stress test: rapid requests to trending products
  group('Stress Test - Trending Products', () => {
    const startTime = new Date();
    const res = http.get(`${BASE_URL}/trending`);
    const loadTime = new Date() - startTime;

    responseTime.add(loadTime);

    check(res, {
      'status is 200': (r) => r.status === 200,
      'response received': (r) => r.body.length > 0,
    }) || errorRate.add(1);

    if (res.status !== 200) {
      failedRequests.add(1);
    } else {
      successfulRequests.add(1);
    }
  });

  // Minimal sleep to maximize concurrency
  sleep(0.1);

  // Stress test: API endpoints
  group('Stress Test - API Endpoints', () => {
    const endpoints = [
      '/api/trpc/discovery.getTrendingProducts',
      '/api/trpc/team.getTeams',
    ];

    for (const endpoint of endpoints) {
      const startTime = new Date();
      const res = http.get(`${BASE_URL}${endpoint}`);
      const loadTime = new Date() - startTime;

      responseTime.add(loadTime);

      check(res, {
        'api responds': (r) => r.status === 200 || r.status === 400,
      }) || errorRate.add(1);

      if (res.status !== 200 && res.status !== 400) {
        failedRequests.add(1);
      } else {
        successfulRequests.add(1);
      }
    }
  });

  sleep(0.1);

  // Stress test: Multiple pages
  group('Stress Test - Multiple Pages', () => {
    const pages = [
      '/team-management',
      '/shared-catalog',
    ];

    for (const page of pages) {
      const startTime = new Date();
      const res = http.get(`${BASE_URL}${page}`);
      const loadTime = new Date() - startTime;

      responseTime.add(loadTime);

      check(res, {
        'page loads': (r) => r.status === 200,
      }) || errorRate.add(1);

      if (res.status !== 200) {
        failedRequests.add(1);
      } else {
        successfulRequests.add(1);
      }
    }
  });

  sleep(0.1);
}

export function handleSummary(data) {
  return {
    'stdout': generateStressSummary(data),
    'stress-test-results.json': JSON.stringify(data),
  };
}

function generateStressSummary(data) {
  let summary = '\n' + '═'.repeat(70) + '\n';
  summary += 'STRESS TEST RESULTS\n';
  summary += '═'.repeat(70) + '\n\n';

  // Overall metrics
  if (data.metrics.http_reqs) {
    const httpReqs = data.metrics.http_reqs.values;
    summary += `Total Requests: ${httpReqs.count}\n`;
    summary += `Request Rate: ${httpReqs.rate.toFixed(2)} req/s\n\n`;
  }

  // Response time analysis
  if (data.metrics.http_req_duration) {
    const duration = data.metrics.http_req_duration.values;
    summary += `Response Time Analysis:\n`;
    summary += `  Minimum: ${duration.min.toFixed(2)}ms\n`;
    summary += `  Maximum: ${duration.max.toFixed(2)}ms\n`;
    summary += `  Average: ${duration.avg.toFixed(2)}ms\n`;
    summary += `  p(50): ${duration['p(50)'].toFixed(2)}ms\n`;
    summary += `  p(75): ${duration['p(75)'].toFixed(2)}ms\n`;
    summary += `  p(90): ${duration['p(90)'].toFixed(2)}ms\n`;
    summary += `  p(95): ${duration['p(95)'].toFixed(2)}ms\n`;
    summary += `  p(99): ${duration['p(99)'].toFixed(2)}ms\n\n`;
  }

  // Error analysis
  if (data.metrics.http_req_failed) {
    const failed = data.metrics.http_req_failed.values;
    const errorPercentage = (failed.rate * 100).toFixed(2);
    summary += `Error Analysis:\n`;
    summary += `  Error Rate: ${errorPercentage}%\n`;
    summary += `  Failed Requests: ${failed.count}\n\n`;
  }

  // Success metrics
  if (data.metrics.successful_requests && data.metrics.failed_requests) {
    const successful = data.metrics.successful_requests.values.count;
    const failed = data.metrics.failed_requests.values.count;
    const total = successful + failed;
    summary += `Request Success Rate: ${((successful / total) * 100).toFixed(2)}%\n`;
    summary += `  Successful: ${successful}\n`;
    summary += `  Failed: ${failed}\n\n`;
  }

  // Performance assessment
  summary += 'Performance Assessment:\n';
  if (data.metrics.http_req_duration) {
    const p95 = data.metrics.http_req_duration.values['p(95)'];
    if (p95 < 500) {
      summary += '  ✅ Excellent: p(95) < 500ms\n';
    } else if (p95 < 1000) {
      summary += '  ⚠️  Good: p(95) < 1000ms\n';
    } else if (p95 < 2000) {
      summary += '  ⚠️  Fair: p(95) < 2000ms\n';
    } else {
      summary += '  ❌ Poor: p(95) > 2000ms\n';
    }
  }

  if (data.metrics.http_req_failed) {
    const errorRate = data.metrics.http_req_failed.values.rate;
    if (errorRate < 0.01) {
      summary += '  ✅ Excellent: Error rate < 1%\n';
    } else if (errorRate < 0.05) {
      summary += '  ⚠️  Good: Error rate < 5%\n';
    } else if (errorRate < 0.1) {
      summary += '  ⚠️  Fair: Error rate < 10%\n';
    } else {
      summary += '  ❌ Poor: Error rate > 10%\n';
    }
  }

  summary += '\n' + '═'.repeat(70) + '\n';
  summary += 'Recommendations:\n';
  summary += '- Monitor server resources (CPU, memory, disk) during tests\n';
  summary += '- Check database connection pool limits\n';
  summary += '- Review application logs for errors\n';
  summary += '- Consider caching strategies for high-traffic scenarios\n';
  summary += '- Implement rate limiting to protect against DDoS\n';
  summary += '═'.repeat(70) + '\n\n';

  return summary;
}
