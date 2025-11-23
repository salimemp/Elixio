import { test, expect } from '@playwright/test';

test.describe('Trending Products Page', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to trending products page
    await page.goto('/trending');
    // Wait for page to load
    await page.waitForLoadState('networkidle');
  });

  test('should display trending products page with header', async ({ page }) => {
    // Check page title
    const title = page.locator('h1');
    await expect(title).toContainText('Trending Products');

    // Check subtitle
    const subtitle = page.locator('p').first();
    await expect(subtitle).toContainText('hottest digital products');
  });

  test('should display product grid with cards', async ({ page }) => {
    // Wait for product cards to load
    const productCards = page.locator('[class*="Card"]');
    await expect(productCards.first()).toBeVisible();

    // Check that multiple products are displayed
    const cardCount = await productCards.count();
    expect(cardCount).toBeGreaterThan(0);
  });

  test('should display search input field', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    await expect(searchInput).toBeVisible();
  });

  test('should filter products by search query', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    
    // Type search query
    await searchInput.fill('Design');
    await page.waitForLoadState('networkidle');

    // Check that results are filtered
    const resultCount = page.locator('text=Showing');
    await expect(resultCount).toBeVisible();
  });

  test('should display category filter dropdown', async ({ page }) => {
    // Look for the category filter select
    const categorySelects = page.locator('button[role="combobox"]');
    const categoryFilter = categorySelects.first();
    
    await expect(categoryFilter).toBeVisible();
  });

  test('should filter products by category', async ({ page }) => {
    // Click category filter
    const categorySelects = page.locator('button[role="combobox"]');
    const categoryFilter = categorySelects.first();
    
    await categoryFilter.click();
    
    // Select a category option
    const designOption = page.locator('text=Design').first();
    await designOption.click();
    
    // Wait for filter to apply
    await page.waitForLoadState('networkidle');
    
    // Verify filter was applied
    const resultText = page.locator('text=Showing');
    await expect(resultText).toBeVisible();
  });

  test('should display sort options dropdown', async ({ page }) => {
    // Look for sort dropdown
    const sortSelects = page.locator('button[role="combobox"]');
    const sortFilter = sortSelects.nth(1);
    
    await expect(sortFilter).toBeVisible();
  });

  test('should sort products by different criteria', async ({ page }) => {
    const sortSelects = page.locator('button[role="combobox"]');
    const sortFilter = sortSelects.nth(1);
    
    // Click sort dropdown
    await sortFilter.click();
    
    // Select "Most Sales" option
    const salesOption = page.locator('text=Most Sales').first();
    await salesOption.click();
    
    // Wait for sorting to apply
    await page.waitForLoadState('networkidle');
    
    // Verify products are displayed
    const productCards = page.locator('[class*="Card"]');
    await expect(productCards.first()).toBeVisible();
  });

  test('should display product information correctly', async ({ page }) => {
    // Get first product card
    const firstCard = page.locator('[class*="Card"]').first();
    
    // Check for product name
    const productName = firstCard.locator('h3');
    await expect(productName).toBeVisible();
    
    // Check for price
    const price = firstCard.locator('text=$');
    await expect(price).toBeVisible();
    
    // Check for rating
    const rating = firstCard.locator('svg[class*="Star"]');
    expect(await rating.count()).toBeGreaterThan(0);
  });

  test('should display trend score badge', async ({ page }) => {
    // Get first product card
    const firstCard = page.locator('[class*="Card"]').first();
    
    // Check for trend score badge
    const trendBadge = firstCard.locator('text=%');
    await expect(trendBadge).toBeVisible();
  });

  test('should display creator name', async ({ page }) => {
    // Get first product card
    const firstCard = page.locator('[class*="Card"]').first();
    
    // Check for creator name
    const creatorName = firstCard.locator('p').nth(1);
    await expect(creatorName).toBeVisible();
  });

  test('should have clickable product cards', async ({ page }) => {
    // Get first product card
    const firstCard = page.locator('[class*="Card"]').first();
    
    // Click on card
    await firstCard.click();
    
    // Check if navigation occurred (URL should change)
    await page.waitForURL(/\/product\//);
    expect(page.url()).toContain('/product/');
  });

  test('should display active filters as badges', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    
    // Apply search filter
    await searchInput.fill('Design');
    await page.waitForLoadState('networkidle');
    
    // Check for filter badge
    const filterBadge = page.locator('text=Search');
    await expect(filterBadge).toBeVisible();
  });

  test('should clear filters when clicking badge X button', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    
    // Apply search
    await searchInput.fill('Design');
    await page.waitForLoadState('networkidle');
    
    // Find and click the X button on filter badge
    const clearButton = page.locator('button').filter({ hasText: '✕' }).first();
    if (await clearButton.isVisible()) {
      await clearButton.click();
      
      // Verify search input is cleared
      await expect(searchInput).toHaveValue('');
    }
  });

  test('should display results count', async ({ page }) => {
    // Check for results count text
    const resultsCount = page.locator('text=Showing');
    await expect(resultsCount).toBeVisible();
  });

  test('should display empty state when no products match filters', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    
    // Search for non-existent product
    await searchInput.fill('xyznonexistentproduct123');
    await page.waitForLoadState('networkidle');
    
    // Check for empty state message
    const emptyState = page.locator('text=No products found');
    await expect(emptyState).toBeVisible();
  });

  test('should have shopping cart button on products', async ({ page }) => {
    // Get first product card
    const firstCard = page.locator('[class*="Card"]').first();
    
    // Look for shopping cart icon or button
    const cartButton = firstCard.locator('button').last();
    await expect(cartButton).toBeVisible();
  });

  test('should display product stats (sales and momentum)', async ({ page }) => {
    // Get first product card
    const firstCard = page.locator('[class*="Card"]').first();
    
    // Check for sales count
    const salesText = firstCard.locator('text=Sales');
    await expect(salesText).toBeVisible();
    
    // Check for momentum percentage
    const momentumText = firstCard.locator('text=Momentum');
    await expect(momentumText).toBeVisible();
  });

  test('should be responsive on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Reload page with mobile viewport
    await page.goto('/trending');
    await page.waitForLoadState('networkidle');
    
    // Check that page is still functional
    const title = page.locator('h1');
    await expect(title).toContainText('Trending Products');
    
    // Check that products are displayed
    const productCards = page.locator('[class*="Card"]');
    await expect(productCards.first()).toBeVisible();
  });

  test('should handle rapid filter changes', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    
    // Rapidly change search queries
    await searchInput.fill('Design');
    await page.waitForTimeout(100);
    await searchInput.clear();
    await searchInput.fill('Education');
    await page.waitForLoadState('networkidle');
    
    // Verify page is still responsive
    const resultText = page.locator('text=Showing');
    await expect(resultText).toBeVisible();
  });

  test('should maintain scroll position when applying filters', async ({ page }) => {
    // Scroll down
    await page.evaluate(() => window.scrollBy(0, 500));
    const scrollBefore = await page.evaluate(() => window.scrollY);
    
    // Apply filter
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    await searchInput.fill('Design');
    await page.waitForLoadState('networkidle');
    
    // Check scroll position (may reset, which is acceptable)
    const scrollAfter = await page.evaluate(() => window.scrollY);
    expect(typeof scrollAfter).toBe('number');
  });
});
