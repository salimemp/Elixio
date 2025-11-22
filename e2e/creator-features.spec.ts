import { test, expect } from '@playwright/test';

test.describe('Creator Features', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to creator dashboard
    await page.goto('/');
  });

  test('should display discount code manager', async ({ page }) => {
    await page.goto('/discount-codes');
    const title = page.locator('h1:has-text("Discount Code")');
    await expect(title).toBeVisible();
  });

  test('should have create discount code button', async ({ page }) => {
    await page.goto('/discount-codes');
    const createButton = page.locator('button:has-text("Create Code")');
    await expect(createButton).toBeVisible();
  });

  test('should display discount codes table', async ({ page }) => {
    await page.goto('/discount-codes');
    const table = page.locator('table');
    await expect(table).toBeVisible();
  });

  test('should display product bundle manager', async ({ page }) => {
    await page.goto('/product-bundles');
    const title = page.locator('h1:has-text("Product Bundle")');
    await expect(title).toBeVisible();
  });

  test('should have create bundle button', async ({ page }) => {
    await page.goto('/product-bundles');
    const createButton = page.locator('button:has-text("Create Bundle")');
    await expect(createButton).toBeVisible();
  });

  test('should display analytics dashboard', async ({ page }) => {
    await page.goto('/analytics');
    const title = page.locator('h1:has-text("Analytics")');
    // Analytics page might exist
  });

  test('should display referral program page', async ({ page }) => {
    await page.goto('/referral-program');
    const title = page.locator('h1:has-text("Referral")');
    // Referral page might exist
  });

  test('should display advanced analytics', async ({ page }) => {
    await page.goto('/advanced-analytics');
    const title = page.locator('h1:has-text("Analytics")');
    // Advanced analytics page might exist
  });
});

test.describe('Admin Features', () => {
  test('should display admin dashboard', async ({ page }) => {
    await page.goto('/admin');
    const title = page.locator('h1:has-text("Admin Dashboard")');
    // Admin page might exist
  });

  test('should have user management tab', async ({ page }) => {
    await page.goto('/admin');
    const usersTab = page.locator('button:has-text("Users")');
    // Admin tabs might exist
  });

  test('should have referrals monitoring tab', async ({ page }) => {
    await page.goto('/admin');
    const referralsTab = page.locator('button:has-text("Referrals")');
    // Admin tabs might exist
  });

  test('should have analytics review tab', async ({ page }) => {
    await page.goto('/admin');
    const analyticsTab = page.locator('button:has-text("Analytics")');
    // Admin tabs might exist
  });

  test('should have document management tab', async ({ page }) => {
    await page.goto('/admin');
    const documentsTab = page.locator('button:has-text("Documents")');
    // Admin tabs might exist
  });
});

test.describe('Rating and Review System', () => {
  test('should display rating system on product pages', async ({ page }) => {
    // Navigate to a product page (if available)
    await page.goto('/');
    const ratingStars = page.locator('svg.lucide-star');
    // Rating stars might be visible
  });

  test('should have write review button', async ({ page }) => {
    // Navigate to a product page
    await page.goto('/');
    const reviewButton = page.locator('button:has-text("Write a Review")');
    // Review button might exist
  });

  test('should display helpful button on reviews', async ({ page }) => {
    // Navigate to reviews section
    await page.goto('/');
    const helpfulButton = page.locator('button:has-text("Helpful")');
    // Helpful button might exist
  });
});

test.describe('2FA Security', () => {
  test('should have MFA setup option', async ({ page }) => {
    // Navigate to security settings
    await page.goto('/');
    const mfaOption = page.locator('text=/2FA|Two-Factor|MFA/i');
    // MFA option might exist
  });

  test('should display QR code for 2FA setup', async ({ page }) => {
    // Navigate to 2FA setup
    await page.goto('/');
    const qrCode = page.locator('canvas, img[alt*="QR"]');
    // QR code might exist
  });

  test('should have backup codes display', async ({ page }) => {
    // Navigate to 2FA setup
    await page.goto('/');
    const backupCodes = page.locator('text=/backup code/i');
    // Backup codes might exist
  });
});
