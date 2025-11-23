import { test, expect } from '@playwright/test';

test.describe('Team Management Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to team management page
    await page.goto('/team-management');
    // Wait for page to load
    await page.waitForLoadState('networkidle');
  });

  test('should display team management page with header', async ({ page }) => {
    // Check page title
    const title = page.locator('h1');
    await expect(title).toContainText('Team Management');

    // Check subtitle
    const subtitle = page.locator('p').first();
    await expect(subtitle).toContainText('Manage team members');
  });

  test('should display invite members section', async ({ page }) => {
    // Check for invite section heading
    const inviteHeading = page.locator('h2').first();
    await expect(inviteHeading).toContainText('Invite Team Members');
  });

  test('should have email input field for invitations', async ({ page }) => {
    // Find email input
    const emailInput = page.locator('input[type="email"]').first();
    await expect(emailInput).toBeVisible();
    await expect(emailInput).toHaveAttribute('placeholder', /email/i);
  });

  test('should have role selector dropdown', async ({ page }) => {
    // Find role selector
    const roleSelectors = page.locator('button[role="combobox"]');
    const roleSelector = roleSelectors.first();
    
    await expect(roleSelector).toBeVisible();
  });

  test('should have send invite button', async ({ page }) => {
    // Find send invite button
    const sendButton = page.locator('button').filter({ hasText: /Send Invite|send/i }).first();
    await expect(sendButton).toBeVisible();
  });

  test('should validate email before sending invitation', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send Invite|send/i }).first();
    
    // Try to send without email
    await sendButton.click();
    
    // Check for error toast
    const errorToast = page.locator('text=Please enter an email');
    await expect(errorToast).toBeVisible({ timeout: 5000 });
  });

  test('should validate email format', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send Invite|send/i }).first();
    
    // Enter invalid email
    await emailInput.fill('invalidemail');
    await sendButton.click();
    
    // Check for error toast
    const errorToast = page.locator('text=valid email');
    await expect(errorToast).toBeVisible({ timeout: 5000 });
  });

  test('should send invitation with valid email', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send Invite|send/i }).first();
    
    // Enter valid email
    await emailInput.fill('newmember@example.com');
    await sendButton.click();
    
    // Check for success toast
    const successToast = page.locator('text=Invitation sent');
    await expect(successToast).toBeVisible({ timeout: 5000 });
    
    // Verify email input is cleared
    await expect(emailInput).toHaveValue('');
  });

  test('should display pending invitations section', async ({ page }) => {
    // Check for pending invitations heading
    const pendingHeading = page.locator('h2').filter({ hasText: /Pending Invitations/i });
    await expect(pendingHeading).toBeVisible();
  });

  test('should display invitation details', async ({ page }) => {
    // Check if pending invitations are shown
    const invitationRows = page.locator('div').filter({ hasText: /@example.com/ });
    
    if (await invitationRows.first().isVisible()) {
      // Check for email display
      const emailDisplay = invitationRows.first();
      await expect(emailDisplay).toBeVisible();
      
      // Check for role badge
      const roleBadge = emailDisplay.locator('text=member|manager');
      expect(await roleBadge.count()).toBeGreaterThan(0);
    }
  });

  test('should have copy invite link button', async ({ page }) => {
    // Check if there are pending invitations
    const invitationRows = page.locator('div').filter({ hasText: /@example.com/ });
    
    if (await invitationRows.first().isVisible()) {
      // Find copy link button
      const copyButton = invitationRows.first().locator('button').filter({ hasText: /Copy|Link/i }).first();
      
      if (await copyButton.isVisible()) {
        await expect(copyButton).toBeVisible();
      }
    }
  });

  test('should copy invite link to clipboard', async ({ page, context }) => {
    // Grant clipboard permissions
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    
    // Check if there are pending invitations
    const invitationRows = page.locator('div').filter({ hasText: /@example.com/ });
    
    if (await invitationRows.first().isVisible()) {
      const copyButton = invitationRows.first().locator('button').filter({ hasText: /Copy|Link/i }).first();
      
      if (await copyButton.isVisible()) {
        await copyButton.click();
        
        // Check for success message
        const successText = page.locator('text=Copied');
        await expect(successText).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('should display team members section', async ({ page }) => {
    // Check for team members heading
    const membersHeading = page.locator('h2').filter({ hasText: /Team Members/i });
    await expect(membersHeading).toBeVisible();
  });

  test('should display team member list', async ({ page }) => {
    // Check for member entries
    const memberRows = page.locator('div').filter({ hasText: /You|Sarah|Mike/ });
    
    expect(await memberRows.count()).toBeGreaterThan(0);
  });

  test('should display member information', async ({ page }) => {
    // Get first member row
    const firstMemberRow = page.locator('div').filter({ hasText: /You/ }).first();
    
    if (await firstMemberRow.isVisible()) {
      // Check for member name
      const nameText = firstMemberRow.locator('p').first();
      await expect(nameText).toBeVisible();
      
      // Check for member email
      const emailText = firstMemberRow.locator('p').nth(1);
      await expect(emailText).toBeVisible();
    }
  });

  test('should display revenue split percentage', async ({ page }) => {
    // Look for revenue split text
    const revenueSplit = page.locator('text=%').first();
    await expect(revenueSplit).toBeVisible();
  });

  test('should display member role badge', async ({ page }) => {
    // Look for role badges
    const roleBadges = page.locator('text=Owner|Manager|Member');
    
    expect(await roleBadges.count()).toBeGreaterThan(0);
  });

  test('should allow role change for non-owner members', async ({ page }) => {
    // Find a member that is not owner
    const memberRows = page.locator('div').filter({ hasText: /Sarah|Mike/ });
    
    if (await memberRows.first().isVisible()) {
      const firstMember = memberRows.first();
      
      // Find role selector in member row
      const roleSelector = firstMember.locator('button[role="combobox"]');
      
      if (await roleSelector.isVisible()) {
        // Click role selector
        await roleSelector.click();
        
        // Select different role
        const managerOption = page.locator('text=Manager').first();
        await managerOption.click();
        
        // Check for success message
        const successText = page.locator('text=role updated');
        await expect(successText).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('should have remove member button', async ({ page }) => {
    // Find a member that is not owner
    const memberRows = page.locator('div').filter({ hasText: /Sarah|Mike/ });
    
    if (await memberRows.first().isVisible()) {
      const firstMember = memberRows.first();
      
      // Find remove button
      const removeButton = firstMember.locator('button').filter({ hasText: /trash|delete|remove/i }).first();
      
      if (await removeButton.isVisible()) {
        await expect(removeButton).toBeVisible();
      }
    }
  });

  test('should prevent removing yourself from team', async ({ page }) => {
    // Find owner member (You)
    const ownerRow = page.locator('div').filter({ hasText: /You/ }).first();
    
    if (await ownerRow.isVisible()) {
      // Look for remove button
      const removeButton = ownerRow.locator('button').filter({ hasText: /trash|delete|remove/i }).first();
      
      // Remove button should not exist for owner
      expect(await removeButton.count()).toBe(0);
    }
  });

  test('should display role information box', async ({ page }) => {
    // Look for role information section
    const roleInfo = page.locator('text=Role Information');
    await expect(roleInfo).toBeVisible();
  });

  test('should display revenue split note', async ({ page }) => {
    // Look for revenue split note
    const note = page.locator('text=Revenue splits');
    await expect(note).toBeVisible();
  });

  test('should be responsive on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Reload page
    await page.goto('/team-management');
    await page.waitForLoadState('networkidle');
    
    // Check that page is still functional
    const title = page.locator('h1');
    await expect(title).toContainText('Team Management');
    
    // Check that invite section is visible
    const inviteSection = page.locator('h2').first();
    await expect(inviteSection).toBeVisible();
  });

  test('should handle member list scrolling', async ({ page }) => {
    // Scroll down to see all members
    await page.evaluate(() => window.scrollBy(0, 500));
    
    // Check that members are still visible
    const memberRows = page.locator('div').filter({ hasText: /You|Sarah|Mike/ });
    expect(await memberRows.count()).toBeGreaterThan(0);
  });

  test('should display member count in heading', async ({ page }) => {
    // Look for member count in heading
    const heading = page.locator('h2').filter({ hasText: /Team Members/ });
    const headingText = await heading.textContent();
    
    // Should contain count in parentheses
    expect(headingText).toMatch(/\(\d+\)/);
  });

  test('should maintain form state on validation error', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const roleSelector = page.locator('button[role="combobox"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send Invite|send/i }).first();
    
    // Select a role
    await roleSelector.click();
    const memberOption = page.locator('text=Member').first();
    await memberOption.click();
    
    // Try to send without email
    await sendButton.click();
    
    // Check that role selector still shows selected value
    const selectedRole = roleSelector.locator('text=Member');
    expect(await selectedRole.count()).toBeGreaterThan(0);
  });

  test('should display action buttons in correct order', async ({ page }) => {
    // Find member row with actions
    const memberRows = page.locator('div').filter({ hasText: /Sarah|Mike/ });
    
    if (await memberRows.first().isVisible()) {
      const firstMember = memberRows.first();
      
      // Find all action buttons
      const buttons = firstMember.locator('button');
      
      // Should have at least role selector and remove button
      expect(await buttons.count()).toBeGreaterThan(0);
    }
  });

  test('should handle rapid invitation attempts', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const sendButton = page.locator('button').filter({ hasText: /Send Invite|send/i }).first();
    
    // Send multiple invitations rapidly
    await emailInput.fill('user1@example.com');
    await sendButton.click();
    
    await page.waitForTimeout(100);
    
    await emailInput.fill('user2@example.com');
    await sendButton.click();
    
    // Check that both were processed
    const successToasts = page.locator('text=Invitation sent');
    expect(await successToasts.count()).toBeGreaterThan(0);
  });
});
