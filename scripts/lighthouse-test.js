#!/usr/bin/env node

const lighthouse = require('lighthouse');
const chromeLauncher = require('chrome-launcher');
const fs = require('fs');
const path = require('path');

// Configuration for Lighthouse tests
const PAGES_TO_TEST = [
  { name: 'Home', url: 'http://localhost:3000/' },
  { name: 'Trending Products', url: 'http://localhost:3000/trending' },
  { name: 'Team Management', url: 'http://localhost:3000/team-management' },
  { name: 'Shared Catalog', url: 'http://localhost:3000/shared-catalog' },
];

const LIGHTHOUSE_CONFIG = {
  logLevel: 'info',
  output: 'json',
  onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
  emulatedFormFactor: 'desktop',
};

const PERFORMANCE_THRESHOLDS = {
  performance: 80,
  accessibility: 90,
  'best-practices': 80,
  seo: 90,
};

async function launchChrome() {
  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless'] });
  return chrome;
}

async function runLighthouse(url, config) {
  const options = {
    logLevel: 'info',
    output: 'json',
    onlyCategories: config.onlyCategories,
    port: config.chromePort,
  };

  const runnerResult = await lighthouse(url, options);
  return runnerResult.lhr;
}

async function testPage(chrome, page) {
  console.log(`\n📊 Testing: ${page.name}`);
  console.log(`   URL: ${page.url}`);

  try {
    const lhr = await runLighthouse(page.url, {
      ...LIGHTHOUSE_CONFIG,
      chromePort: chrome.port,
    });

    const scores = {
      performance: Math.round(lhr.categories.performance.score * 100),
      accessibility: Math.round(lhr.categories.accessibility.score * 100),
      'best-practices': Math.round(lhr.categories['best-practices'].score * 100),
      seo: Math.round(lhr.categories.seo.score * 100),
    };

    // Check if scores meet thresholds
    let allPassed = true;
    const results = {
      page: page.name,
      url: page.url,
      timestamp: new Date().toISOString(),
      scores,
      metrics: {
        'First Contentful Paint': lhr.audits['first-contentful-paint']?.displayValue,
        'Largest Contentful Paint': lhr.audits['largest-contentful-paint']?.displayValue,
        'Cumulative Layout Shift': lhr.audits['cumulative-layout-shift']?.displayValue,
        'Total Blocking Time': lhr.audits['total-blocking-time']?.displayValue,
      },
      passed: true,
    };

    console.log('\n   Scores:');
    for (const [category, score] of Object.entries(scores)) {
      const threshold = PERFORMANCE_THRESHOLDS[category];
      const status = score >= threshold ? '✅' : '⚠️';
      console.log(`   ${status} ${category}: ${score} (threshold: ${threshold})`);

      if (score < threshold) {
        allPassed = false;
        results.passed = false;
      }
    }

    console.log('\n   Core Web Vitals:');
    for (const [metric, value] of Object.entries(results.metrics)) {
      console.log(`   📈 ${metric}: ${value}`);
    }

    return results;
  } catch (error) {
    console.error(`   ❌ Error testing ${page.name}:`, error.message);
    return {
      page: page.name,
      url: page.url,
      error: error.message,
      passed: false,
    };
  }
}

async function main() {
  console.log('🚀 Starting Lighthouse Performance Testing\n');
  console.log('═'.repeat(50));

  let chrome;
  const allResults = [];
  let allTestsPassed = true;

  try {
    // Launch Chrome
    chrome = await launchChrome();
    console.log(`✅ Chrome launched on port ${chrome.port}\n`);

    // Test each page
    for (const page of PAGES_TO_TEST) {
      const result = await testPage(chrome, page);
      allResults.push(result);

      if (!result.passed) {
        allTestsPassed = false;
      }
    }

    // Create reports directory
    const reportsDir = path.join(process.cwd(), 'lighthouse-reports');
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    // Save detailed results
    const summaryPath = path.join(reportsDir, 'summary.json');
    fs.writeFileSync(summaryPath, JSON.stringify(allResults, null, 2));
    console.log(`\n✅ Results saved to: ${summaryPath}`);

    // Generate HTML report
    const htmlReport = generateHTMLReport(allResults);
    const htmlPath = path.join(reportsDir, 'report.html');
    fs.writeFileSync(htmlPath, htmlReport);
    console.log(`✅ HTML report saved to: ${htmlPath}`);

    // Print summary
    console.log('\n' + '═'.repeat(50));
    console.log('📊 PERFORMANCE TEST SUMMARY\n');

    const passedTests = allResults.filter(r => r.passed).length;
    const totalTests = allResults.length;

    console.log(`Tests Passed: ${passedTests}/${totalTests}`);

    if (allTestsPassed) {
      console.log('✅ All performance tests passed!\n');
    } else {
      console.log('⚠️  Some performance tests failed. Check the report for details.\n');
    }

    // Calculate average scores
    const avgScores = {};
    for (const category of Object.keys(PERFORMANCE_THRESHOLDS)) {
      const scores = allResults
        .filter(r => r.scores)
        .map(r => r.scores[category])
        .filter(s => typeof s === 'number');

      if (scores.length > 0) {
        avgScores[category] = Math.round(scores.reduce((a, b) => a + b) / scores.length);
      }
    }

    console.log('Average Scores:');
    for (const [category, score] of Object.entries(avgScores)) {
      console.log(`  ${category}: ${score}`);
    }

    console.log('\n' + '═'.repeat(50) + '\n');

    // Exit with appropriate code
    process.exit(allTestsPassed ? 0 : 1);
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  } finally {
    if (chrome) {
      await chrome.kill();
    }
  }
}

function generateHTMLReport(results) {
  const timestamp = new Date().toLocaleString();

  let html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Lighthouse Performance Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      background: #f5f5f5;
      padding: 20px;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      border-radius: 8px;
      margin-bottom: 30px;
    }
    h1 { font-size: 28px; margin-bottom: 10px; }
    .timestamp { opacity: 0.9; font-size: 14px; }
    .results-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    .result-card {
      background: white;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .result-card h2 {
      font-size: 18px;
      margin-bottom: 15px;
      color: #333;
    }
    .result-card.passed {
      border-left: 4px solid #10b981;
    }
    .result-card.failed {
      border-left: 4px solid #ef4444;
    }
    .score-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin-bottom: 15px;
    }
    .score-item {
      background: #f9fafb;
      padding: 10px;
      border-radius: 4px;
      text-align: center;
    }
    .score-label { font-size: 12px; color: #666; margin-bottom: 5px; }
    .score-value {
      font-size: 24px;
      font-weight: bold;
      color: #667eea;
    }
    .score-value.good { color: #10b981; }
    .score-value.warning { color: #f59e0b; }
    .score-value.poor { color: #ef4444; }
    .metrics {
      border-top: 1px solid #e5e7eb;
      padding-top: 15px;
      font-size: 13px;
    }
    .metric-item {
      display: flex;
      justify-content: space-between;
      padding: 5px 0;
      color: #666;
    }
    .url {
      font-size: 12px;
      color: #999;
      margin-top: 10px;
      word-break: break-all;
    }
    .summary {
      background: white;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .summary h2 { margin-bottom: 15px; }
    .summary-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 15px;
    }
    .stat {
      text-align: center;
      padding: 15px;
      background: #f9fafb;
      border-radius: 4px;
    }
    .stat-value {
      font-size: 28px;
      font-weight: bold;
      color: #667eea;
    }
    .stat-label { font-size: 12px; color: #666; margin-top: 5px; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>🚀 Lighthouse Performance Report</h1>
      <div class="timestamp">Generated: ${timestamp}</div>
    </header>

    <div class="summary">
      <h2>Summary</h2>
      <div class="summary-stats">
        <div class="stat">
          <div class="stat-value">${results.filter(r => r.passed).length}/${results.length}</div>
          <div class="stat-label">Tests Passed</div>
        </div>
        <div class="stat">
          <div class="stat-value">${results.length}</div>
          <div class="stat-label">Pages Tested</div>
        </div>
      </div>
    </div>

    <div class="results-grid">
`;

  for (const result of results) {
    if (result.error) {
      html += `
      <div class="result-card failed">
        <h2>${result.page}</h2>
        <div style="color: #ef4444; font-size: 14px;">❌ Error: ${result.error}</div>
        <div class="url">${result.url}</div>
      </div>
`;
      continue;
    }

    const getScoreClass = (score) => {
      if (score >= 90) return 'good';
      if (score >= 50) return 'warning';
      return 'poor';
    };

    html += `
      <div class="result-card ${result.passed ? 'passed' : 'failed'}">
        <h2>${result.page}</h2>
        <div class="score-grid">
          <div class="score-item">
            <div class="score-label">Performance</div>
            <div class="score-value ${getScoreClass(result.scores.performance)}">${result.scores.performance}</div>
          </div>
          <div class="score-item">
            <div class="score-label">Accessibility</div>
            <div class="score-value ${getScoreClass(result.scores.accessibility)}">${result.scores.accessibility}</div>
          </div>
          <div class="score-item">
            <div class="score-label">Best Practices</div>
            <div class="score-value ${getScoreClass(result.scores['best-practices'])}">${result.scores['best-practices']}</div>
          </div>
          <div class="score-item">
            <div class="score-label">SEO</div>
            <div class="score-value ${getScoreClass(result.scores.seo)}">${result.scores.seo}</div>
          </div>
        </div>
        <div class="metrics">
          ${Object.entries(result.metrics)
            .map(([key, value]) => `<div class="metric-item"><span>${key}</span><span>${value || 'N/A'}</span></div>`)
            .join('')}
        </div>
        <div class="url">${result.url}</div>
      </div>
`;
  }

  html += `
    </div>
  </div>
</body>
</html>
`;

  return html;
}

// Run the tests
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
