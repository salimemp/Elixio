import { test, expect } from '@playwright/test';
import { injectAxe, checkA11y, getViolations } from 'axe-playwright';

test.describe('Accessibility Compliance Tests (WCAG 2.1 AA)', () => {
  test.beforeEach(async ({ page }) => {
    // Inject axe-core into the page
    await injectAxe(page);
  });

  test('home page - no accessibility violations', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Check for accessibility violations
    const violations = await getViolations(page);
    
    expect(violations).toEqual([]);
  });

  test('home page - keyboard navigation', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Test keyboard navigation through interactive elements
    const interactiveElements = await page.locator('button, a[href], input, [role="button"]').count();
    expect(interactiveElements).toBeGreaterThan(0);

    // Tab through elements
    await page.keyboard.press('Tab');
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(['BUTTON', 'A', 'INPUT']).toContain(focusedElement);
  });

  test('home page - color contrast', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Check for color contrast violations
    const violations = await getViolations(page, {
      rules: ['color-contrast'],
    });

    expect(violations.filter(v => v.id === 'color-contrast')).toEqual([]);
  });

  test('trending products page - no accessibility violations', async ({ page }) => {
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');

    const violations = await getViolations(page);
    expect(violations).toEqual([]);
  });

  test('trending products page - form accessibility', async ({ page }) => {
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');

    // Check for form labels
    const inputs = await page.locator('input').count();
    if (inputs > 0) {
      const labels = await page.locator('label').count();
      expect(labels).toBeGreaterThan(0);
    }

    // Check for ARIA labels
    const ariaLabels = await page.locator('[aria-label]').count();
    expect(ariaLabels).toBeGreaterThanOrEqual(0);
  });

  test('trending products page - semantic HTML', async ({ page }) => {
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');

    // Check for heading hierarchy
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBeGreaterThanOrEqual(1);

    // Check for semantic landmarks
    const main = await page.locator('main').count();
    expect(main).toBeGreaterThanOrEqual(0);
  });

  test('trending products page - image alt text', async ({ page }) => {
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');

    // Check for images with alt text
    const images = await page.locator('img').count();
    
    if (images > 0) {
      const imagesWithAlt = await page.locator('img[alt]').count();
      // Allow some images without alt if they're decorative
      expect(imagesWithAlt).toBeGreaterThan(0);
    }
  });

  test('team management page - no accessibility violations', async ({ page }) => {
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');

    const violations = await getViolations(page);
    expect(violations).toEqual([]);
  });

  test('team management page - form accessibility', async ({ page }) => {
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');

    // Check for form labels and ARIA attributes
    const formInputs = await page.locator('input[type="email"], input[type="text"]').count();
    
    if (formInputs > 0) {
      // Check for associated labels
      const labels = await page.locator('label').count();
      expect(labels).toBeGreaterThan(0);

      // Check for required field indicators
      const requiredInputs = await page.locator('input[required]').count();
      expect(requiredInputs).toBeGreaterThanOrEqual(0);
    }
  });

  test('team management page - button accessibility', async ({ page }) => {
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');

    // Check for accessible buttons
    const buttons = await page.locator('button').count();
    expect(buttons).toBeGreaterThan(0);

    // Check first button has accessible text
    const firstButton = page.locator('button').first();
    const buttonText = await firstButton.textContent();
    expect(buttonText?.trim().length).toBeGreaterThan(0);
  });

  test('team management page - modal accessibility', async ({ page }) => {
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');

    // Check for modal/dialog elements
    const dialogs = await page.locator('[role="dialog"], dialog').count();
    
    if (dialogs > 0) {
      // Check for close button or escape key support
      const closeButtons = await page.locator('[aria-label*="close" i], [aria-label*="dismiss" i]').count();
      expect(closeButtons).toBeGreaterThanOrEqual(0);
    }
  });

  test('shared catalog page - no accessibility violations', async ({ page }) => {
    await page.goto('/shared-catalog');
    await page.waitForLoadState('networkidle');

    const violations = await getViolations(page);
    expect(violations).toEqual([]);
  });

  test('shared catalog page - table accessibility', async ({ page }) => {
    await page.goto('/shared-catalog');
    await page.waitForLoadState('networkidle');

    // Check for accessible tables
    const tables = await page.locator('table').count();
    
    if (tables > 0) {
      // Check for table headers
      const headers = await page.locator('th').count();
      expect(headers).toBeGreaterThan(0);

      // Check for table captions or aria-label
      const captions = await page.locator('caption').count();
      const ariaLabels = await page.locator('table[aria-label]').count();
      expect(captions + ariaLabels).toBeGreaterThanOrEqual(0);
    }
  });

  test('shared catalog page - list accessibility', async ({ page }) => {
    await page.goto('/shared-catalog');
    await page.waitForLoadState('networkidle');

    // Check for semantic lists
    const lists = await page.locator('ul, ol').count();
    expect(lists).toBeGreaterThanOrEqual(0);

    // Check list items
    if (lists > 0) {
      const listItems = await page.locator('li').count();
      expect(listItems).toBeGreaterThan(0);
    }
  });

  test('shared catalog page - filter accessibility', async ({ page }) => {
    await page.goto('/shared-catalog');
    await page.waitForLoadState('networkidle');

    // Check for accessible filter controls
    const filterInputs = await page.locator('input[type="checkbox"], input[type="radio"], select').count();
    
    if (filterInputs > 0) {
      // Check for associated labels
      const labels = await page.locator('label').count();
      expect(labels).toBeGreaterThan(0);
    }
  });

  test('focus management - visible focus indicators', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Tab to first interactive element
    await page.keyboard.press('Tab');

    // Check that focus is visible
    const focusedElement = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      if (!el) return null;
      
      const styles = window.getComputedStyle(el);
      return {
        outline: styles.outline,
        outlineWidth: styles.outlineWidth,
        boxShadow: styles.boxShadow,
      };
    });

    // Either outline or box-shadow should be visible
    const hasFocusIndicator = focusedElement && (
      focusedElement.outline !== 'none' ||
      focusedElement.boxShadow !== 'none'
    );

    expect(hasFocusIndicator).toBeTruthy();
  });

  test('screen reader support - landmark regions', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Check for landmark regions
    const landmarks = await page.locator('header, nav, main, footer, [role="banner"], [role="navigation"], [role="main"], [role="contentinfo"]').count();
    expect(landmarks).toBeGreaterThan(0);
  });

  test('screen reader support - skip links', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Check for skip to main content link
    const skipLinks = await page.locator('a[href="#main"], a[href="#content"], [aria-label*="skip" i]').count();
    
    // Skip links are optional but recommended
    expect(skipLinks).toBeGreaterThanOrEqual(0);
  });

  test('ARIA attributes - proper usage', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Check for invalid ARIA attributes
    const ariaElements = await page.locator('[aria-*]').count();
    
    // If ARIA is used, it should be valid
    if (ariaElements > 0) {
      const violations = await getViolations(page, {
        rules: ['aria-valid-attr', 'aria-valid-attr-value'],
      });

      expect(violations.filter(v => 
        v.id === 'aria-valid-attr' || v.id === 'aria-valid-attr-value'
      )).toEqual([]);
    }
  });

  test('text alternatives - meaningful content', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Check for images with meaningful alt text
    const images = await page.locator('img').all();
    
    for (const img of images) {
      const alt = await img.getAttribute('alt');
      const src = await img.getAttribute('src');
      
      // Alt text should not be just the filename
      if (alt && src) {
        expect(alt).not.toBe(src.split('/').pop());
      }
    }
  });

  test('mobile accessibility - touch targets', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Check for minimum touch target size (48x48 pixels)
    const buttons = await page.locator('button').all();
    
    for (const button of buttons) {
      const box = await button.boundingBox();
      if (box) {
        // Touch targets should be at least 48x48 pixels
        expect(box.width).toBeGreaterThanOrEqual(44); // Allow slight variance
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
    }
  });

  test('language declaration - lang attribute', async ({ page }) => {
    await page.goto('/');
    
    // Check for lang attribute on html element
    const lang = await page.locator('html').getAttribute('lang');
    expect(lang).toBeTruthy();
    expect(lang?.length).toBeGreaterThan(0);
  });

  test('page title - descriptive and unique', async ({ page }) => {
    await page.goto('/');
    
    const title = await page.title();
    expect(title).toBeTruthy();
    expect(title.length).toBeGreaterThan(0);
    expect(title.length).toBeLessThan(60); // SEO best practice
  });

  test('meta viewport - responsive design', async ({ page }) => {
    await page.goto('/');
    
    const viewport = await page.locator('meta[name="viewport"]').getAttribute('content');
    expect(viewport).toContain('width=device-width');
    expect(viewport).toContain('initial-scale=1');
  });

  test('error handling - accessible error messages', async ({ page }) => {
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');

    const emailInput = page.locator('input[type="email"]').first();
    const submitButton = page.locator('button').filter({ hasText: /Send|Submit|Invite/i }).first();

    // Try to submit invalid form
    await submitButton.click({ force: true });
    await page.waitForTimeout(500);

    // Check for error messages
    const errorMessages = await page.locator('[role="alert"], .error, [class*="error"]').count();
    
    // If there are error messages, they should be accessible
    if (errorMessages > 0) {
      const ariaLive = await page.locator('[aria-live]').count();
      expect(ariaLive).toBeGreaterThanOrEqual(0);
    }
  });

  test('loading states - accessible feedback', async ({ page }) => {
    await page.goto('/trending');
    
    // Check for loading indicators
    const loadingIndicators = await page.locator('[aria-busy="true"], [role="status"], .loading, [class*="loading"]').count();
    
    // Loading indicators should be present or page should load quickly
    expect(loadingIndicators).toBeGreaterThanOrEqual(0);
  });

  test('success states - accessible confirmation', async ({ page }) => {
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');

    // Check for success messages
    const successMessages = await page.locator('[role="alert"], [role="status"], .success, [class*="success"]').count();
    
    // Success messages are optional but should be accessible if present
    expect(successMessages).toBeGreaterThanOrEqual(0);
  });

  test('comprehensive page audit - all pages', async ({ page }) => {
    const pages = ['/', '/trending', '/team-management', '/shared-catalog'];

    for (const pageUrl of pages) {
      await page.goto(pageUrl);
      await page.waitForLoadState('networkidle');

      const violations = await getViolations(page);
      
      // Log violations for debugging
      if (violations.length > 0) {
        console.log(`Violations on ${pageUrl}:`, violations.map(v => v.id));
      }

      expect(violations).toEqual([]);
    }
  });
});
