import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend, Counter, Gauge } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const pageLoadTime = new Trend('page_load_time');
const apiResponseTime = new Trend('api_response_time');
const successfulRequests = new Counter('successful_requests');
const failedRequests = new Counter('failed_requests');
const activeUsers = new Gauge('active_users');

// Load test configuration
export const options = {
  stages: [
    { duration: '30s', target: 10 },   // Ramp up to 10 users
    { duration: '1m', target: 50 },    // Ramp up to 50 users
    { duration: '2m', target: 100 },   // Ramp up to 100 users
    { duration: '2m', target: 100 },   // Stay at 100 users
    { duration: '1m', target: 50 },    // Ramp down to 50 users
    { duration: '30s', target: 0 },    // Ramp down to 0 users
  ],
  thresholds: {
    'http_req_duration': ['p(95)<500', 'p(99)<1000'], // 95% of requests under 500ms
    'http_req_failed': ['rate<0.1'],                   // Error rate under 10%
    'errors': ['rate<0.1'],                             // Custom error rate under 10%
  },
};

const BASE_URL = 'http://localhost:3000';

export default function () {
  activeUsers.add(1);

  // Group 1: Home page
  group('Home Page', () => {
    const startTime = new Date();
    const res = http.get(`${BASE_URL}/`);
    const loadTime = new Date() - startTime;

    pageLoadTime.add(loadTime);

    check(res, {
      'status is 200': (r) => r.status === 200,
      'page loads in under 2s': (r) => loadTime < 2000,
      'has content': (r) => r.body.length > 0,
    }) || errorRate.add(1);

    if (res.status !== 200) {
      failedRequests.add(1);
    } else {
      successfulRequests.add(1);
    }

    sleep(1);
  });

  // Group 2: Trending Products Page
  group('Trending Products Page', () => {
    const startTime = new Date();
    const res = http.get(`${BASE_URL}/trending`);
    const loadTime = new Date() - startTime;

    pageLoadTime.add(loadTime);

    check(res, {
      'status is 200': (r) => r.status === 200,
      'page loads in under 3s': (r) => loadTime < 3000,
      'has content': (r) => r.body.length > 0,
    }) || errorRate.add(1);

    if (res.status !== 200) {
      failedRequests.add(1);
    } else {
      successfulRequests.add(1);
    }

    sleep(2);
  });

  // Group 3: Trending Products with Filters
  group('Trending Products with Filters', () => {
    const filters = [
      '?category=electronics',
      '?category=fashion',
      '?sort=trending',
      '?sort=sales',
    ];

    const filter = filters[Math.floor(Math.random() * filters.length)];
    const startTime = new Date();
    const res = http.get(`${BASE_URL}/trending${filter}`);
    const loadTime = new Date() - startTime;

    apiResponseTime.add(loadTime);

    check(res, {
      'status is 200': (r) => r.status === 200,
      'filter response in under 1s': (r) => loadTime < 1000,
    }) || errorRate.add(1);

    if (res.status !== 200) {
      failedRequests.add(1);
    } else {
      successfulRequests.add(1);
    }

    sleep(1);
  });

  // Group 4: Team Management Page
  group('Team Management Page', () => {
    const startTime = new Date();
    const res = http.get(`${BASE_URL}/team-management`);
    const loadTime = new Date() - startTime;

    pageLoadTime.add(loadTime);

    check(res, {
      'status is 200': (r) => r.status === 200,
      'page loads in under 3s': (r) => loadTime < 3000,
      'has content': (r) => r.body.length > 0,
    }) || errorRate.add(1);

    if (res.status !== 200) {
      failedRequests.add(1);
    } else {
      successfulRequests.add(1);
    }

    sleep(2);
  });

  // Group 5: Shared Catalog Page
  group('Shared Catalog Page', () => {
    const startTime = new Date();
    const res = http.get(`${BASE_URL}/shared-catalog`);
    const loadTime = new Date() - startTime;

    pageLoadTime.add(loadTime);

    check(res, {
      'status is 200': (r) => r.status === 200,
      'page loads in under 3s': (r) => loadTime < 3000,
      'has content': (r) => r.body.length > 0,
    }) || errorRate.add(1);

    if (res.status !== 200) {
      failedRequests.add(1);
    } else {
      successfulRequests.add(1);
    }

    sleep(2);
  });

  // Group 6: API Endpoints
  group('API Endpoints', () => {
    // Simulate API calls that would happen in the app
    const endpoints = [
      '/api/trpc/discovery.getTrendingProducts',
      '/api/trpc/team.getTeams',
      '/api/trpc/catalog.getSharedCatalog',
    ];

    for (const endpoint of endpoints) {
      const startTime = new Date();
      const res = http.get(`${BASE_URL}${endpoint}`);
      const responseTime = new Date() - startTime;

      apiResponseTime.add(responseTime);

      check(res, {
        'api response in under 500ms': (r) => responseTime < 500,
        'api returns data': (r) => r.status === 200 || r.status === 400,
      }) || errorRate.add(1);

      if (res.status !== 200 && res.status !== 400) {
        failedRequests.add(1);
      } else {
        successfulRequests.add(1);
      }
    }

    sleep(1);
  });

  // Group 7: Concurrent Requests
  group('Concurrent Requests', () => {
    const requests = {
      'home': `${BASE_URL}/`,
      'trending': `${BASE_URL}/trending`,
      'team': `${BASE_URL}/team-management`,
      'catalog': `${BASE_URL}/shared-catalog`,
    };

    const responses = http.batch(requests);

    for (const [name, res] of Object.entries(responses)) {
      check(res, {
        [`${name} status is 200`]: (r) => r.status === 200,
      }) || errorRate.add(1);

      if (res.status !== 200) {
        failedRequests.add(1);
      } else {
        successfulRequests.add(1);
      }
    }

    sleep(2);
  });

  activeUsers.add(-1);
}

export function handleSummary(data) {
  return {
    'stdout': textSummary(data, { indent: ' ', enableColors: true }),
    'load-test-results.json': JSON.stringify(data),
  };
}

// Custom text summary function
function textSummary(data, options = {}) {
  const indent = options.indent || '';
  const colors = options.enableColors || false;

  let summary = '\n' + '═'.repeat(60) + '\n';
  summary += 'Load Test Results Summary\n';
  summary += '═'.repeat(60) + '\n\n';

  // HTTP metrics
  if (data.metrics.http_reqs) {
    const httpReqs = data.metrics.http_reqs.values;
    summary += `Total Requests: ${httpReqs.count}\n`;
    summary += `Request Rate: ${httpReqs.rate.toFixed(2)} req/s\n\n`;
  }

  // Response times
  if (data.metrics.http_req_duration) {
    const duration = data.metrics.http_req_duration.values;
    summary += `Response Time:\n`;
    summary += `  Min: ${duration.min.toFixed(2)}ms\n`;
    summary += `  Max: ${duration.max.toFixed(2)}ms\n`;
    summary += `  Avg: ${duration.avg.toFixed(2)}ms\n`;
    summary += `  p(95): ${duration['p(95)'].toFixed(2)}ms\n`;
    summary += `  p(99): ${duration['p(99)'].toFixed(2)}ms\n\n`;
  }

  // Error rate
  if (data.metrics.http_req_failed) {
    const errorRate = data.metrics.http_req_failed.values;
    summary += `Error Rate: ${(errorRate.rate * 100).toFixed(2)}%\n\n`;
  }

  // Custom metrics
  if (data.metrics.page_load_time) {
    const pageLoad = data.metrics.page_load_time.values;
    summary += `Page Load Time:\n`;
    summary += `  Avg: ${pageLoad.avg.toFixed(2)}ms\n`;
    summary += `  p(95): ${pageLoad['p(95)'].toFixed(2)}ms\n\n`;
  }

  if (data.metrics.api_response_time) {
    const apiResponse = data.metrics.api_response_time.values;
    summary += `API Response Time:\n`;
    summary += `  Avg: ${apiResponse.avg.toFixed(2)}ms\n`;
    summary += `  p(95): ${apiResponse['p(95)'].toFixed(2)}ms\n\n`;
  }

  if (data.metrics.successful_requests) {
    summary += `Successful Requests: ${data.metrics.successful_requests.values.count}\n`;
  }

  if (data.metrics.failed_requests) {
    summary += `Failed Requests: ${data.metrics.failed_requests.values.count}\n`;
  }

  summary += '\n' + '═'.repeat(60) + '\n';

  return summary;
}
