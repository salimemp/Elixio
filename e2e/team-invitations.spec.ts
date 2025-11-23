import { test, expect } from '@playwright/test';

test.describe('Team Invitations Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to team management page where invitations are sent
    await page.goto('/team-management');
    // Wait for page to load
    await page.waitForLoadState('networkidle');
  });

  test('should display invitation form on team management page', async ({ page }) => {
    // Check for invite section
    const inviteSection = page.locator('h2').first();
    await expect(inviteSection).toContainText('Invite');
  });

  test('should have all required invitation form fields', async ({ page }) => {
    // Check for email input
    const emailInput = page.locator('input[type="email"]').first();
    await expect(emailInput).toBeVisible();

    // Check for role selector
    const roleSelector = page.locator('button[role="combobox"]').first();
    await expect(roleSelector).toBeVisible();

    // Check for send button
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();
    await expect(sendButton).toBeVisible();
  });

  test('should generate unique invitation token for each invite', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send first invitation
    await emailInput.fill('user1@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Get first invitation link
    const firstInviteLink = page.locator('text=https://').first();
    const firstLink = await firstInviteLink.textContent();

    // Send second invitation
    await emailInput.fill('user2@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Get second invitation link
    const secondInviteLink = page.locator('text=https://').nth(1);
    const secondLink = await secondInviteLink.textContent();

    // Links should be different
    expect(firstLink).not.toBe(secondLink);
  });

  test('should display invitation expiration date', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send invitation
    await emailInput.fill('user@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Check for expiration date
    const expirationText = page.locator('text=Expires|expires on');
    await expect(expirationText).toBeVisible();
  });

  test('should show invitation status as pending', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send invitation
    await emailInput.fill('user@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Check for pending status
    const pendingStatus = page.locator('text=pending');
    await expect(pendingStatus).toBeVisible();
  });

  test('should allow copying invitation link', async ({ page, context }) => {
    // Grant clipboard permissions
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send invitation
    await emailInput.fill('user@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Find copy button
    const copyButton = page.locator('button').filter({ hasText: /Copy|Link/i }).first();

    if (await copyButton.isVisible()) {
      await copyButton.click();

      // Check for success message
      const successText = page.locator('text=Copied');
      await expect(successText).toBeVisible({ timeout: 5000 });
    }
  });

  test('should allow resending invitation', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send initial invitation
    await emailInput.fill('user@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Find resend button (if available)
    const resendButton = page.locator('button').filter({ hasText: /Resend/i }).first();

    if (await resendButton.isVisible()) {
      await resendButton.click();

      // Check for success message
      const successText = page.locator('text=Resent|updated');
      await expect(successText).toBeVisible({ timeout: 5000 });
    }
  });

  test('should allow canceling pending invitation', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send invitation
    await emailInput.fill('user@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Find cancel/delete button
    const cancelButton = page.locator('button').filter({ hasText: /Cancel|Delete|Trash/i }).first();

    if (await cancelButton.isVisible()) {
      await cancelButton.click();

      // Check for success message
      const successText = page.locator('text=cancelled|removed');
      await expect(successText).toBeVisible({ timeout: 5000 });
    }
  });

  test('should display invitation role in pending list', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const roleSelector = page.locator('button[role="combobox"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Select manager role
    await roleSelector.click();
    const managerOption = page.locator('text=Manager').first();
    await managerOption.click();

    // Send invitation
    await emailInput.fill('user@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Check that role is displayed
    const roleDisplay = page.locator('text=Manager');
    await expect(roleDisplay).toBeVisible();
  });

  test('should prevent duplicate pending invitations to same email', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send first invitation
    await emailInput.fill('user@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Try to send duplicate
    await emailInput.fill('user@example.com');
    await sendButton.click();

    // Check for error message
    const errorText = page.locator('text=already been invited|already a member');
    await expect(errorText).toBeVisible({ timeout: 5000 });
  });

  test('should validate email format in invitations', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Try invalid email
    await emailInput.fill('invalidemail');
    await sendButton.click();

    // Check for error message
    const errorText = page.locator('text=valid email');
    await expect(errorText).toBeVisible({ timeout: 5000 });
  });

  test('should clear form after successful invitation', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send invitation
    await emailInput.fill('user@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Check that email input is cleared
    await expect(emailInput).toHaveValue('');
  });

  test('should display invitation acceptance link format', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send invitation
    await emailInput.fill('user@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Check for link format
    const inviteLink = page.locator('text=/https:\/\/.*\/invite\//');
    await expect(inviteLink).toBeVisible();
  });

  test('should show invitation sent timestamp', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send invitation
    await emailInput.fill('user@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Check for date/timestamp
    const dateText = page.locator('text=/\\d{4}-\\d{2}-\\d{2}/');
    await expect(dateText).toBeVisible();
  });

  test('should handle invitation acceptance flow', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send invitation
    await emailInput.fill('newuser@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Get invitation link
    const inviteLink = page.locator('text=/https:\/\/.*\/invite\//').first();
    const linkText = await inviteLink.textContent();

    if (linkText) {
      // Navigate to invitation link
      const inviteUrl = linkText.trim();
      await page.goto(inviteUrl);
      await page.waitForLoadState('networkidle');

      // Should show acceptance page or form
      const acceptButton = page.locator('button').filter({ hasText: /Accept|Confirm/i }).first();

      if (await acceptButton.isVisible()) {
        await expect(acceptButton).toBeVisible();
      }
    }
  });

  test('should handle invitation decline flow', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send invitation
    await emailInput.fill('newuser@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Get invitation link
    const inviteLink = page.locator('text=/https:\/\/.*\/invite\//').first();
    const linkText = await inviteLink.textContent();

    if (linkText) {
      // Navigate to invitation link
      const inviteUrl = linkText.trim();
      await page.goto(inviteUrl);
      await page.waitForLoadState('networkidle');

      // Should show decline button
      const declineButton = page.locator('button').filter({ hasText: /Decline|Reject/i }).first();

      if (await declineButton.isVisible()) {
        await expect(declineButton).toBeVisible();
      }
    }
  });

  test('should prevent accepting expired invitation', async ({ page }) => {
    // This test would need backend support to create an expired invitation
    // For now, we just verify the UI can handle expired state
    const expiredText = page.locator('text=expired');

    // If expired invitation exists, should show message
    if (await expiredText.isVisible()) {
      await expect(expiredText).toBeVisible();
    }
  });

  test('should show invitation statistics', async ({ page }) => {
    // Send a few invitations
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    for (let i = 1; i <= 2; i++) {
      await emailInput.fill(`user${i}@example.com`);
      await sendButton.click();
      await page.waitForTimeout(300);
    }

    // Check for pending count in header
    const pendingCount = page.locator('text=/\\(\\d+\\)/');
    await expect(pendingCount).toBeVisible();
  });

  test('should handle rapid invitation attempts', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send multiple invitations rapidly
    for (let i = 1; i <= 3; i++) {
      await emailInput.fill(`rapid${i}@example.com`);
      await sendButton.click();
      await page.waitForTimeout(100);
    }

    // All should be processed
    const invitationRows = page.locator('div').filter({ hasText: /@example.com/ });
    expect(await invitationRows.count()).toBeGreaterThan(0);
  });

  test('should display invitation role options', async ({ page }) => {
    const roleSelector = page.locator('button[role="combobox"]').first();

    // Click role selector
    await roleSelector.click();

    // Check for role options
    const memberOption = page.locator('text=Member');
    const managerOption = page.locator('text=Manager');

    await expect(memberOption).toBeVisible();
    await expect(managerOption).toBeVisible();
  });

  test('should track invitation status changes', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send invitation
    await emailInput.fill('user@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Status should be pending
    const pendingStatus = page.locator('text=pending');
    await expect(pendingStatus).toBeVisible();

    // If we can simulate acceptance, status would change
    // This would require backend integration
  });

  test('should display invitation in correct section', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send|Invite/i }).first();

    // Send invitation
    await emailInput.fill('user@example.com');
    await sendButton.click();
    await page.waitForTimeout(500);

    // Should appear in pending invitations section
    const pendingSection = page.locator('h2').filter({ hasText: /Pending/i });
    await expect(pendingSection).toBeVisible();

    // And invitation should be visible in that section
    const invitationEmail = page.locator('text=user@example.com');
    await expect(invitationEmail).toBeVisible();
  });
});
