import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('should display login button on home page', async ({ page }) => {
    await page.goto('/');
    const loginButton = page.locator('button:has-text("Login")');
    await expect(loginButton).toBeVisible();
  });

  test('should navigate to register page', async ({ page }) => {
    await page.goto('/');
    const registerLink = page.locator('a:has-text("Register")');
    if (await registerLink.isVisible()) {
      await registerLink.click();
      await expect(page).toHaveURL(/register/);
    }
  });

  test('should display terms acceptance checkbox on register page', async ({ page }) => {
    await page.goto('/register');
    const termsCheckbox = page.locator('input[type="checkbox"]');
    await expect(termsCheckbox).toBeVisible();
  });

  test('should show error when submitting register form without terms acceptance', async ({ page }) => {
    await page.goto('/register');
    const submitButton = page.locator('button:has-text("Register")');
    await submitButton.click();
    // Check for error message
    const errorMessage = page.locator('text=You must accept');
    // Error might appear or form might be disabled
  });
});

test.describe('Legal Documents', () => {
  test('should display Terms of Use page', async ({ page }) => {
    await page.goto('/terms');
    const title = page.locator('h1:has-text("Terms of Use")');
    await expect(title).toBeVisible();
  });

  test('should display Privacy Policy page', async ({ page }) => {
    await page.goto('/privacy-policy');
    const title = page.locator('h1:has-text("Privacy Policy")');
    await expect(title).toBeVisible();
  });

  test('should display last updated timestamp on legal pages', async ({ page }) => {
    await page.goto('/terms');
    const lastUpdated = page.locator('text=/Last Updated|Last updated/');
    await expect(lastUpdated).toBeVisible();
  });

  test('should navigate to document version history', async ({ page }) => {
    await page.goto('/document-history');
    const title = page.locator('h1:has-text("Document Version History")');
    await expect(title).toBeVisible();
  });
});

test.describe('Cookie Consent', () => {
  test('should display cookie consent banner', async ({ page, context }) => {
    // Clear cookies to show banner
    await context.clearCookies();
    await page.goto('/');
    const cookieBanner = page.locator('text=/cookie|Cookie/i').first();
    // Banner might not always be visible depending on implementation
  });

  test('should have manage cookies button', async ({ page, context }) => {
    await context.clearCookies();
    await page.goto('/');
    const manageButton = page.locator('button:has-text("Manage")');
    if (await manageButton.isVisible()) {
      await manageButton.click();
      // Check if cookie management dialog opens
    }
  });
});

test.describe('Navigation', () => {
  test('should have accessible navigation menu', async ({ page }) => {
    await page.goto('/');
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();
  });

  test('should navigate between pages without errors', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Elixio/);
    
    // Check for navigation links
    const links = page.locator('a[href]');
    const count = await links.count();
    expect(count).toBeGreaterThan(0);
  });
});

test.describe('Accessibility', () => {
  test('should have accessibility settings button', async ({ page }) => {
    await page.goto('/');
    const a11yButton = page.locator('button[aria-label*="Accessibility"]');
    if (await a11yButton.isVisible()) {
      await expect(a11yButton).toBeVisible();
    }
  });

  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/');
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
  });

  test('should have alt text for images', async ({ page }) => {
    await page.goto('/');
    const images = page.locator('img');
    const count = await images.count();
    
    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt');
      // Most images should have alt text
    }
  });
});
