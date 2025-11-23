import { test, expect } from '@playwright/test';

test.describe('Visual Regression Tests @visual', () => {
  test.beforeEach(async ({ page }) => {
    // Set consistent viewport for visual testing
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test('trending products page - full page snapshot', async ({ page }) => {
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');
    
    // Wait for images to load
    await page.waitForTimeout(1000);
    
    // Take full page screenshot
    await expect(page).toHaveScreenshot('trending-products-full.png', {
      fullPage: true,
      mask: [
        page.locator('time'), // Mask timestamps
        page.locator('[class*="skeleton"]'), // Mask loading skeletons
      ],
    });
  });

  test('trending products page - header section', async ({ page }) => {
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');
    
    const header = page.locator('h1').first();
    await expect(header).toBeVisible();
    
    // Screenshot just the header area
    await expect(header).toHaveScreenshot('trending-header.png');
  });

  test('trending products page - product grid', async ({ page }) => {
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');
    
    // Wait for product cards to load
    const productCards = page.locator('[class*="Card"]');
    await expect(productCards.first()).toBeVisible();
    
    // Screenshot product grid area
    await expect(productCards.first()).toHaveScreenshot('product-card.png');
  });

  test('trending products page - filters section', async ({ page }) => {
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');
    
    // Find filter section
    const filterSection = page.locator('div').filter({ hasText: /Search|Filter|Category/ }).first();
    
    if (await filterSection.isVisible()) {
      await expect(filterSection).toHaveScreenshot('trending-filters.png');
    }
  });

  test('team management page - full page snapshot', async ({ page }) => {
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');
    
    await page.waitForTimeout(1000);
    
    await expect(page).toHaveScreenshot('team-management-full.png', {
      fullPage: true,
      mask: [
        page.locator('time'),
        page.locator('input[type="email"]'), // Mask email inputs
      ],
    });
  });

  test('team management page - invitation form', async ({ page }) => {
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');
    
    const inviteSection = page.locator('h2').first();
    
    if (await inviteSection.isVisible()) {
      // Get the form area
      const form = inviteSection.locator('..').first();
      await expect(form).toHaveScreenshot('team-invite-form.png');
    }
  });

  test('team management page - members list', async ({ page }) => {
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');
    
    // Find members section
    const membersSection = page.locator('h2').filter({ hasText: /Members/ });
    
    if (await membersSection.isVisible()) {
      const membersList = membersSection.locator('..').first();
      await expect(membersList).toHaveScreenshot('team-members-list.png');
    }
  });

  test('shared catalog page - full page snapshot', async ({ page }) => {
    await page.goto('/shared-catalog');
    await page.waitForLoadState('networkidle');
    
    await page.waitForTimeout(1000);
    
    await expect(page).toHaveScreenshot('shared-catalog-full.png', {
      fullPage: true,
      mask: [
        page.locator('time'),
        page.locator('[class*="skeleton"]'),
      ],
    });
  });

  test('shared catalog page - statistics cards', async ({ page }) => {
    await page.goto('/shared-catalog');
    await page.waitForLoadState('networkidle');
    
    // Find stats section
    const statsCards = page.locator('div').filter({ hasText: /Total|Revenue|Sales|Price/ }).first();
    
    if (await statsCards.isVisible()) {
      await expect(statsCards).toHaveScreenshot('catalog-stats.png');
    }
  });

  test('shared catalog page - products table', async ({ page }) => {
    await page.goto('/shared-catalog');
    await page.waitForLoadState('networkidle');
    
    // Find table
    const table = page.locator('table').first();
    
    if (await table.isVisible()) {
      await expect(table).toHaveScreenshot('catalog-table.png');
    }
  });

  test('shared catalog page - filters', async ({ page }) => {
    await page.goto('/shared-catalog');
    await page.waitForLoadState('networkidle');
    
    const filterSection = page.locator('div').filter({ hasText: /Search|Filter|Type|Category/ }).first();
    
    if (await filterSection.isVisible()) {
      await expect(filterSection).toHaveScreenshot('catalog-filters.png');
    }
  });

  test('home page - hero section', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Wait for hero content to load
    await page.waitForTimeout(1000);
    
    // Screenshot hero section
    const hero = page.locator('section').first();
    await expect(hero).toHaveScreenshot('home-hero.png');
  });

  test('home page - features section', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Scroll to features
    const features = page.locator('h2').filter({ hasText: /Feature|Benefit|Feature/ }).first();
    
    if (await features.isVisible()) {
      await features.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      
      const featureSection = features.locator('..').first();
      await expect(featureSection).toHaveScreenshot('home-features.png');
    }
  });

  test('responsive design - mobile trending page', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');
    
    await page.waitForTimeout(500);
    
    await expect(page).toHaveScreenshot('trending-mobile.png', {
      fullPage: true,
    });
  });

  test('responsive design - mobile team management', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');
    
    await page.waitForTimeout(500);
    
    await expect(page).toHaveScreenshot('team-management-mobile.png', {
      fullPage: true,
    });
  });

  test('responsive design - tablet shared catalog', async ({ page }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    
    await page.goto('/shared-catalog');
    await page.waitForLoadState('networkidle');
    
    await page.waitForTimeout(500);
    
    await expect(page).toHaveScreenshot('shared-catalog-tablet.png', {
      fullPage: true,
    });
  });

  test('dark mode - trending products', async ({ page, context }) => {
    // Set dark color scheme
    await context.emulateMedia({ colorScheme: 'dark' });
    
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');
    
    await page.waitForTimeout(500);
    
    await expect(page).toHaveScreenshot('trending-dark-mode.png', {
      fullPage: true,
    });
  });

  test('light mode - trending products', async ({ page, context }) => {
    // Set light color scheme
    await context.emulateMedia({ colorScheme: 'light' });
    
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');
    
    await page.waitForTimeout(500);
    
    await expect(page).toHaveScreenshot('trending-light-mode.png', {
      fullPage: true,
    });
  });

  test('button states - hover effects', async ({ page }) => {
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');
    
    // Find a button
    const button = page.locator('button').first();
    
    if (await button.isVisible()) {
      // Hover over button
      await button.hover();
      await page.waitForTimeout(300);
      
      await expect(button).toHaveScreenshot('button-hover.png');
    }
  });

  test('form states - focused input', async ({ page }) => {
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');
    
    // Find email input
    const emailInput = page.locator('input[type="email"]').first();
    
    if (await emailInput.isVisible()) {
      // Focus on input
      await emailInput.focus();
      await page.waitForTimeout(300);
      
      await expect(emailInput).toHaveScreenshot('input-focused.png');
    }
  });

  test('error states - validation messages', async ({ page }) => {
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');
    
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();
    
    // Try to submit without email
    await sendButton.click();
    await page.waitForTimeout(500);
    
    // Screenshot error state
    const errorMessage = page.locator('text=Please enter|valid email').first();
    
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toHaveScreenshot('validation-error.png');
    }
  });

  test('loading states - skeleton screens', async ({ page }) => {
    await page.goto('/trending');
    
    // Immediately screenshot before full load
    const skeleton = page.locator('[class*="skeleton"]').first();
    
    if (await skeleton.isVisible({ timeout: 500 })) {
      await expect(skeleton).toHaveScreenshot('skeleton-loading.png');
    }
  });

  test('empty states - no results', async ({ page }) => {
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');
    
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    
    // Search for non-existent product
    await searchInput.fill('xyznonexistentproduct123');
    await page.waitForLoadState('networkidle');
    
    // Screenshot empty state
    const emptyState = page.locator('text=No products found').first();
    
    if (await emptyState.isVisible()) {
      await expect(emptyState).toHaveScreenshot('empty-state.png');
    }
  });

  test('cross-browser consistency - chromium vs firefox', async ({ page, browserName }) => {
    if (browserName !== 'chromium' && browserName !== 'firefox') {
      test.skip();
    }
    
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');
    
    await page.waitForTimeout(500);
    
    await expect(page).toHaveScreenshot(`trending-${browserName}.png`, {
      fullPage: true,
    });
  });
});
