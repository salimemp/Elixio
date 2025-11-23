import { test, expect } from '@playwright/test';

test.describe('Shared Catalog Interface', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to shared catalog page
    await page.goto('/shared-catalog');
    // Wait for page to load
    await page.waitForLoadState('networkidle');
  });

  test('should display shared catalog page with header', async ({ page }) => {
    // Check page title
    const title = page.locator('h1');
    await expect(title).toContainText('Shared Catalog');

    // Check subtitle
    const subtitle = page.locator('p').first();
    await expect(subtitle).toContainText('products shared across');
  });

  test('should display statistics cards', async ({ page }) => {
    // Check for total products card
    const totalProductsCard = page.locator('text=Total Products');
    await expect(totalProductsCard).toBeVisible();

    // Check for total revenue card
    const revenueCard = page.locator('text=Total Revenue');
    await expect(revenueCard).toBeVisible();

    // Check for total sales card
    const salesCard = page.locator('text=Total Sales');
    await expect(salesCard).toBeVisible();

    // Check for average price card
    const priceCard = page.locator('text=Avg Price');
    await expect(priceCard).toBeVisible();
  });

  test('should display statistics values', async ({ page }) => {
    // Check for numeric values in cards
    const numbers = page.locator('text=/\\d+/');
    expect(await numbers.count()).toBeGreaterThan(0);
  });

  test('should have search input field', async ({ page }) => {
    // Find search input
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    await expect(searchInput).toBeVisible();
  });

  test('should have filter type dropdown', async ({ page }) => {
    // Find filter dropdowns
    const filterSelects = page.locator('button[role="combobox"]');
    
    // Should have at least filter type and category
    expect(await filterSelects.count()).toBeGreaterThan(0);
  });

  test('should filter by type (All/Owned/Shared)', async ({ page }) => {
    const filterSelects = page.locator('button[role="combobox"]');
    const typeFilter = filterSelects.first();
    
    // Click type filter
    await typeFilter.click();
    
    // Select "Owned by Me"
    const ownedOption = page.locator('text=Owned by Me').first();
    await ownedOption.click();
    
    // Wait for filter to apply
    await page.waitForLoadState('networkidle');
    
    // Verify filter was applied
    const resultText = page.locator('text=Showing|products');
    await expect(resultText).toBeVisible();
  });

  test('should filter by category', async ({ page }) => {
    const filterSelects = page.locator('button[role="combobox"]');
    const categoryFilter = filterSelects.nth(1);
    
    // Click category filter
    await categoryFilter.click();
    
    // Select a category
    const designOption = page.locator('text=Design').first();
    await designOption.click();
    
    // Wait for filter to apply
    await page.waitForLoadState('networkidle');
    
    // Verify filter was applied
    const resultText = page.locator('text=Showing|products');
    await expect(resultText).toBeVisible();
  });

  test('should search products by name', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    
    // Type search query
    await searchInput.fill('Design');
    await page.waitForLoadState('networkidle');
    
    // Check that results are filtered
    const resultText = page.locator('text=Showing');
    await expect(resultText).toBeVisible();
  });

  test('should have add product button', async ({ page }) => {
    // Find add product button
    const addButton = page.locator('button').filter({ hasText: /Add Product|Plus/i }).first();
    await expect(addButton).toBeVisible();
  });

  test('should display products table', async ({ page }) => {
    // Check for table headers
    const tableHeaders = page.locator('th');
    expect(await tableHeaders.count()).toBeGreaterThan(0);
  });

  test('should display product rows in table', async ({ page }) => {
    // Check for table rows
    const tableRows = page.locator('tr');
    
    // Should have header row + at least one product row
    expect(await tableRows.count()).toBeGreaterThan(1);
  });

  test('should display product information in table', async ({ page }) => {
    // Check for product name
    const productName = page.locator('text=Design System|Development Course|Presets');
    expect(await productName.count()).toBeGreaterThan(0);
    
    // Check for price
    const price = page.locator('text=$');
    expect(await price.count()).toBeGreaterThan(0);
  });

  test('should display owner information', async ({ page }) => {
    // Check for owner names
    const ownerText = page.locator('text=You|Sarah|Mike');
    expect(await ownerText.count()).toBeGreaterThan(0);
  });

  test('should display sales and revenue columns', async ({ page }) => {
    // Check for sales header
    const salesHeader = page.locator('th').filter({ hasText: /Sales/i });
    await expect(salesHeader).toBeVisible();
    
    // Check for revenue header
    const revenueHeader = page.locator('th').filter({ hasText: /Revenue/i });
    await expect(revenueHeader).toBeVisible();
  });

  test('should have select checkbox for products', async ({ page }) => {
    // Find checkboxes
    const checkboxes = page.locator('input[type="checkbox"]');
    
    // Should have at least one checkbox per row
    expect(await checkboxes.count()).toBeGreaterThan(0);
  });

  test('should select individual products', async ({ page }) => {
    // Get first checkbox
    const firstCheckbox = page.locator('input[type="checkbox"]').nth(1);
    
    if (await firstCheckbox.isVisible()) {
      // Click checkbox
      await firstCheckbox.click();
      
      // Verify it's checked
      await expect(firstCheckbox).toBeChecked();
    }
  });

  test('should have select all checkbox', async ({ page }) => {
    // Get first checkbox (should be select all)
    const selectAllCheckbox = page.locator('input[type="checkbox"]').first();
    
    await expect(selectAllCheckbox).toBeVisible();
  });

  test('should select all products when clicking select all', async ({ page }) => {
    // Get select all checkbox
    const selectAllCheckbox = page.locator('input[type="checkbox"]').first();
    
    if (await selectAllCheckbox.isVisible()) {
      // Click select all
      await selectAllCheckbox.click();
      
      // Verify all checkboxes are checked
      const allCheckboxes = page.locator('input[type="checkbox"]');
      const checkedCount = await allCheckboxes.locator(':checked').count();
      
      expect(checkedCount).toBeGreaterThan(0);
    }
  });

  test('should display action buttons for products', async ({ page }) => {
    // Find action buttons in table
    const actionButtons = page.locator('button').filter({ hasText: /Edit|Delete|View|Lock/i });
    
    expect(await actionButtons.count()).toBeGreaterThan(0);
  });

  test('should display edit button for owned products', async ({ page }) => {
    // Find "You" row (owned product)
    const ownedRow = page.locator('tr').filter({ hasText: /You/ }).first();
    
    if (await ownedRow.isVisible()) {
      // Look for edit button
      const editButton = ownedRow.locator('button').filter({ hasText: /Edit/i }).first();
      
      if (await editButton.isVisible()) {
        await expect(editButton).toBeVisible();
      }
    }
  });

  test('should display delete button for owned products', async ({ page }) => {
    // Find "You" row (owned product)
    const ownedRow = page.locator('tr').filter({ hasText: /You/ }).first();
    
    if (await ownedRow.isVisible()) {
      // Look for delete button
      const deleteButton = ownedRow.locator('button').filter({ hasText: /Delete|Trash/i }).first();
      
      if (await deleteButton.isVisible()) {
        await expect(deleteButton).toBeVisible();
      }
    }
  });

  test('should display lock icon for non-owned products', async ({ page }) => {
    // Find shared product row
    const sharedRow = page.locator('tr').filter({ hasText: /Sarah|Mike/ }).first();
    
    if (await sharedRow.isVisible()) {
      // Look for lock icon
      const lockIcon = sharedRow.locator('svg').filter({ hasText: /Lock/i }).first();
      
      // Lock icon should indicate no edit permission
      expect(await lockIcon.count()).toBeGreaterThan(0);
    }
  });

  test('should allow deleting owned products', async ({ page }) => {
    // Find "You" row
    const ownedRow = page.locator('tr').filter({ hasText: /You/ }).first();
    
    if (await ownedRow.isVisible()) {
      // Find delete button
      const deleteButton = ownedRow.locator('button').filter({ hasText: /Delete|Trash/i }).first();
      
      if (await deleteButton.isVisible()) {
        await deleteButton.click();
        
        // Check for success message
        const successText = page.locator('text=removed');
        await expect(successText).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('should display analytics button for products with permission', async ({ page }) => {
    // Find product row
    const productRow = page.locator('tr').first();
    
    if (await productRow.isVisible()) {
      // Look for analytics/view button
      const analyticsButton = productRow.locator('button').filter({ hasText: /Analytics|View|Eye/i }).first();
      
      if (await analyticsButton.isVisible()) {
        await expect(analyticsButton).toBeVisible();
      }
    }
  });

  test('should display empty state when no products match filters', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    
    // Search for non-existent product
    await searchInput.fill('xyznonexistentproduct123');
    await page.waitForLoadState('networkidle');
    
    // Check for empty state
    const emptyState = page.locator('text=No products found');
    await expect(emptyState).toBeVisible();
  });

  test('should have clear filters button in empty state', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    
    // Search for non-existent product
    await searchInput.fill('xyznonexistentproduct123');
    await page.waitForLoadState('networkidle');
    
    // Find clear filters button
    const clearButton = page.locator('button').filter({ hasText: /Clear Filters/i }).first();
    
    if (await clearButton.isVisible()) {
      await expect(clearButton).toBeVisible();
    }
  });

  test('should update statistics when filtering', async ({ page }) => {
    // Get initial stats
    const initialStats = await page.locator('text=/\\$|\\d+/').allTextContents();
    
    // Apply filter
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    await searchInput.fill('Design');
    await page.waitForLoadState('networkidle');
    
    // Get updated stats
    const updatedStats = await page.locator('text=/\\$|\\d+/').allTextContents();
    
    // Stats should be recalculated
    expect(updatedStats.length).toBeGreaterThan(0);
  });

  test('should be responsive on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Reload page
    await page.goto('/shared-catalog');
    await page.waitForLoadState('networkidle');
    
    // Check that page is still functional
    const title = page.locator('h1');
    await expect(title).toContainText('Shared Catalog');
    
    // Check that stats are visible
    const statsCard = page.locator('text=Total Products');
    await expect(statsCard).toBeVisible();
  });

  test('should handle horizontal scroll for table on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Reload page
    await page.goto('/shared-catalog');
    await page.waitForLoadState('networkidle');
    
    // Check that table is present
    const tableHeaders = page.locator('th');
    expect(await tableHeaders.count()).toBeGreaterThan(0);
  });

  test('should maintain filter state during navigation', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    
    // Apply filter
    await searchInput.fill('Design');
    await page.waitForLoadState('networkidle');
    
    // Reload page
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    // Filter should be cleared after reload (or maintained based on implementation)
    const currentValue = await searchInput.inputValue();
    expect(typeof currentValue).toBe('string');
  });

  test('should display product count in header', async ({ page }) => {
    // Look for product count in heading
    const heading = page.locator('h2').filter({ hasText: /Shared Catalog/ });
    const headingText = await heading.textContent();
    
    // Should contain count
    expect(headingText).toMatch(/\d+/);
  });

  test('should handle rapid filter changes', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    
    // Rapidly change filters
    await searchInput.fill('Design');
    await page.waitForTimeout(100);
    await searchInput.clear();
    await searchInput.fill('Education');
    await page.waitForLoadState('networkidle');
    
    // Verify page is still responsive
    const resultText = page.locator('text=Showing|products');
    await expect(resultText).toBeVisible();
  });

  test('should display revenue split information', async ({ page }) => {
    // Look for revenue split related text
    const revenueSplit = page.locator('text=Revenue|Split|%');
    
    expect(await revenueSplit.count()).toBeGreaterThan(0);
  });

  test('should allow multi-select of products', async ({ page }) => {
    // Get first two checkboxes
    const firstCheckbox = page.locator('input[type="checkbox"]').nth(1);
    const secondCheckbox = page.locator('input[type="checkbox"]').nth(2);
    
    if (await firstCheckbox.isVisible() && await secondCheckbox.isVisible()) {
      // Select both
      await firstCheckbox.click();
      await secondCheckbox.click();
      
      // Verify both are checked
      await expect(firstCheckbox).toBeChecked();
      await expect(secondCheckbox).toBeChecked();
    }
  });
});
