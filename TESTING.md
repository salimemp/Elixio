# Testing Guide - Elixio Marketplace

This document outlines the comprehensive testing strategy for the Elixio marketplace platform, including unit tests, E2E tests, visual regression tests, and performance testing.

## Overview

The testing infrastructure consists of four main testing layers:

1. **Unit Tests** - Individual component and service testing with Vitest
2. **E2E Tests** - Full user workflow testing with Playwright
3. **Visual Regression Tests** - UI consistency across browsers and devices
4. **Performance Tests** - Lighthouse audits for performance, accessibility, and SEO

## Unit Tests

Unit tests validate individual services, utilities, and business logic.

### Running Unit Tests

```bash
# Run all unit tests
pnpm test

# Run tests for a specific file
pnpm test discovery-team-auth

# Run tests in watch mode
pnpm test --watch

# Run tests with coverage
pnpm test --coverage
```

### Test Files

- `server/__tests__/discovery-team-auth.test.ts` - Product discovery and team authentication
- `server/__tests__/trending-team-features.test.ts` - Trending products and team management

### Coverage Goals

- Statements: 80%+
- Branches: 75%+
- Functions: 80%+
- Lines: 80%+

## E2E Tests

End-to-end tests validate complete user workflows across the application.

### Running E2E Tests

```bash
# Run all E2E tests
pnpm exec playwright test

# Run tests for a specific browser
pnpm exec playwright test --project=chromium

# Run a specific test file
pnpm exec playwright test e2e/trending-products.spec.ts

# Run tests in headed mode (see browser)
pnpm exec playwright test --headed

# Run tests in debug mode
pnpm exec playwright test --debug

# View test report
pnpm exec playwright show-report
```

### Test Files

| File | Tests | Coverage |
|------|-------|----------|
| `e2e/trending-products.spec.ts` | 25 | Trending products page, filtering, sorting, search |
| `e2e/team-management.spec.ts` | 23 | Team member management, invitations, roles |
| `e2e/shared-catalog.spec.ts` | 30 | Shared product catalog, permissions, analytics |
| `e2e/team-invitations.spec.ts` | 27 | Invitation flow, acceptance, decline, expiration |
| `e2e/visual-regression.spec.ts` | 25 | Visual consistency across browsers and devices |

**Total: 130+ E2E test cases**

### Test Categories

- **Functional Tests**: User interactions, form submissions, navigation
- **Validation Tests**: Error handling, edge cases, input validation
- **Responsive Tests**: Mobile, tablet, desktop viewports
- **Accessibility Tests**: Keyboard navigation, ARIA attributes
- **Performance Tests**: Load times, interaction responsiveness

## Visual Regression Tests

Visual regression tests ensure UI consistency across browsers and prevent unintended visual changes.

### Running Visual Regression Tests

```bash
# Run visual regression tests
pnpm exec playwright test --grep @visual

# Update visual baselines (after intentional UI changes)
pnpm exec playwright test --grep @visual --update-snapshots

# Compare against baselines
pnpm exec playwright test --grep @visual
```

### Test Coverage

- Full page screenshots (desktop, tablet, mobile)
- Component screenshots (buttons, forms, cards)
- State-based screenshots (hover, focus, error states)
- Dark/light mode consistency
- Cross-browser rendering (Chromium, Firefox, WebKit)

### Managing Baselines

Visual baselines are stored in `e2e/__screenshots__/`. After intentional UI changes:

```bash
# Update all visual baselines
pnpm exec playwright test --grep @visual --update-snapshots

# Commit updated baselines
git add e2e/__screenshots__/
git commit -m "chore: update visual regression baselines"
```

## Performance Testing

Performance tests use Lighthouse to audit performance, accessibility, SEO, and best practices.

### Running Performance Tests

```bash
# Run Lighthouse tests
node scripts/lighthouse-test.js

# Run with LHCI
pnpm exec lhci autorun

# View performance report
open lighthouse-reports/report.html
```

### Performance Targets

| Metric | Target | Pages |
|--------|--------|-------|
| Performance | 80+ | All pages |
| Accessibility | 90+ | All pages |
| Best Practices | 80+ | All pages |
| SEO | 90+ | All pages |
| FCP | <1.8s | All pages |
| LCP | <4.0s | All pages |
| CLS | <0.1 | All pages |

### Core Web Vitals

The application targets Google's Core Web Vitals thresholds:

- **Largest Contentful Paint (LCP)**: < 4 seconds (good)
- **First Input Delay (FID)**: < 100 milliseconds (good)
- **Cumulative Layout Shift (CLS)**: < 0.1 (good)

## CI/CD Integration

### GitHub Actions Workflow

The `.github/workflows/e2e-tests.yml` workflow automatically runs tests on:

- Push to `main` or `develop` branches
- Pull requests to `main` or `develop` branches

### Workflow Jobs

1. **E2E Tests** (3 parallel jobs for Chromium, Firefox, WebKit)
   - Installs dependencies
   - Builds application
   - Runs E2E tests
   - Uploads test reports
   - Comments on PRs with results

2. **Visual Regression** (1 job)
   - Runs visual regression tests
   - Compares against baselines
   - Uploads visual diff reports

3. **Performance** (1 job)
   - Runs Lighthouse audits
   - Validates performance thresholds
   - Comments on PRs with metrics

4. **Test Summary** (1 job)
   - Aggregates all test results
   - Generates summary report
   - Notifies on failures

### PR Comments

The workflow automatically comments on pull requests with:

- E2E test results per browser
- Visual regression status
- Performance metrics (Lighthouse scores)

## Local Testing Workflow

### Before Committing

```bash
# 1. Run unit tests
pnpm test

# 2. Run E2E tests
pnpm exec playwright test

# 3. Run visual regression tests
pnpm exec playwright test --grep @visual

# 4. Run performance tests
node scripts/lighthouse-test.js

# 5. Fix any issues and commit
git add .
git commit -m "feat: add new feature with tests"
```

### Before Pushing

```bash
# Ensure all tests pass
pnpm test
pnpm exec playwright test
node scripts/lighthouse-test.js

# Push to remote
git push origin feature-branch
```

## Troubleshooting

### E2E Tests Failing

1. **Check server is running**: `curl http://localhost:3000`
2. **Clear Playwright cache**: `rm -rf .playwright`
3. **Reinstall browsers**: `pnpm exec playwright install`
4. **Run in debug mode**: `pnpm exec playwright test --debug`
5. **Check for timing issues**: Increase timeouts in test

### Visual Regression Mismatches

1. **Review the diff**: Check `playwright-report/` for visual differences
2. **Determine if intentional**: If UI change is intentional, update baselines
3. **Update baselines**: `pnpm exec playwright test --grep @visual --update-snapshots`
4. **Commit changes**: `git add e2e/__screenshots__/ && git commit -m "chore: update visual baselines"`

### Performance Tests Failing

1. **Check server performance**: Run `node scripts/lighthouse-test.js` locally
2. **Identify bottlenecks**: Review Lighthouse report for specific audits
3. **Optimize assets**: Compress images, minify code, optimize bundles
4. **Check network**: Lighthouse may be affected by network conditions
5. **Adjust thresholds**: If intentional regression, update `PERFORMANCE_THRESHOLDS` in script

### Playwright Browser Issues

```bash
# Reinstall all browsers
pnpm exec playwright install --with-deps

# Clear Playwright cache
rm -rf ~/.cache/ms-playwright

# Update Playwright
pnpm update @playwright/test
```

## Best Practices

### Writing E2E Tests

1. **Use meaningful test names**: Describe what is being tested
2. **Follow AAA pattern**: Arrange, Act, Assert
3. **Avoid hard waits**: Use `waitForLoadState()` instead of `waitForTimeout()`
4. **Test user flows**: Focus on realistic user interactions
5. **Keep tests independent**: Each test should be runnable in isolation
6. **Use page objects**: Abstract page interactions into helper functions

### Writing Visual Tests

1. **Mask dynamic content**: Use `mask` option for timestamps, IDs
2. **Set consistent viewport**: Use fixed viewport sizes for consistency
3. **Wait for content**: Ensure images and fonts are loaded
4. **Test key states**: Normal, hover, focus, error, loading, empty
5. **Test responsive design**: Include mobile, tablet, desktop tests
6. **Review diffs carefully**: Ensure visual changes are intentional

### Performance Testing

1. **Test in isolation**: Run performance tests separately from other tests
2. **Use consistent network**: Throttle to consistent network conditions
3. **Warm up cache**: Run tests multiple times to account for caching
4. **Monitor trends**: Track performance over time
5. **Optimize incrementally**: Focus on highest-impact optimizations
6. **Test real scenarios**: Use realistic user interactions and data

## Continuous Improvement

### Monitoring Test Health

- Review test failure trends in GitHub Actions
- Monitor performance metrics over time
- Track visual regression incidents
- Analyze E2E test flakiness

### Updating Tests

When UI changes intentionally:

1. Update E2E tests to match new functionality
2. Update visual regression baselines
3. Verify performance is not degraded
4. Document changes in commit message

### Expanding Test Coverage

Priority areas for additional testing:

1. Error scenarios and edge cases
2. Mobile-specific interactions
3. Accessibility compliance (WCAG 2.1 AA)
4. Internationalization (if applicable)
5. Security testing (OWASP Top 10)

## Resources

- [Playwright Documentation](https://playwright.dev)
- [Vitest Documentation](https://vitest.dev)
- [Lighthouse Documentation](https://developers.google.com/web/tools/lighthouse)
- [Web Vitals Guide](https://web.dev/vitals/)
- [Testing Library Best Practices](https://testing-library.com/docs/queries/about)

## Contact & Support

For testing-related questions or issues:

1. Check this documentation
2. Review test failure logs in GitHub Actions
3. Run tests locally to reproduce issues
4. Check Playwright/Vitest documentation
5. Create an issue with test failure details
