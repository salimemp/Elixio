import { describe, it, expect, beforeEach } from 'vitest';
import pushNotificationService from '../push-notifications';
import moderationService from '../moderation';

describe('Push Notification Service', () => {
  beforeEach(() => {
    // Reset service state
  });

  describe('Device Token Management', () => {
    it('should register device token', () => {
      const token = pushNotificationService.registerDeviceToken('user1', 'token123', 'ios');
      expect(token).toBeDefined();
      expect(token.userId).toBe('user1');
      expect(token.token).toBe('token123');
      expect(token.platform).toBe('ios');
      expect(token.isActive).toBe(true);
    });

    it('should unregister device token', () => {
      const token = pushNotificationService.registerDeviceToken('user1', 'token123', 'ios');
      const result = pushNotificationService.unregisterDeviceToken(token.id);
      expect(result).toBe(true);
      expect(token.isActive).toBe(false);
    });

    it('should get user devices', () => {
      pushNotificationService.registerDeviceToken('user1', 'token1', 'ios');
      pushNotificationService.registerDeviceToken('user1', 'token2', 'android');
      
      const devices = pushNotificationService.getUserDevices('user1');
      expect(devices.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Notification Templates', () => {
    it('should have sale notification template', () => {
      const template = pushNotificationService.getTemplate('sale');
      expect(template).toBeDefined();
      expect(template?.title).toContain('Sale');
      expect(template?.variables).toContain('productName');
      expect(template?.variables).toContain('amount');
    });

    it('should have referral notification template', () => {
      const template = pushNotificationService.getTemplate('referral');
      expect(template).toBeDefined();
      expect(template?.variables).toContain('referreeName');
      expect(template?.variables).toContain('commission');
    });

    it('should have community reply template', () => {
      const template = pushNotificationService.getTemplate('community_reply');
      expect(template).toBeDefined();
      expect(template?.variables).toContain('authorName');
      expect(template?.variables).toContain('threadId');
    });
  });

  describe('Sending Notifications', () => {
    it('should send sale notification', async () => {
      pushNotificationService.registerDeviceToken('user1', 'token123', 'ios');
      const result = await pushNotificationService.sendNotification('user1', 'sale', {
        productName: 'Digital Course',
        amount: '99.99',
        orderId: 'order123',
      });
      expect(result).toBe(true);
    });

    it('should send referral notification', async () => {
      pushNotificationService.registerDeviceToken('user1', 'token123', 'ios');
      const result = await pushNotificationService.sendNotification('user1', 'referral', {
        referreeName: 'John Doe',
        commission: '50',
      });
      expect(result).toBe(true);
    });

    it('should respect user preferences', async () => {
      pushNotificationService.registerDeviceToken('user1', 'token123', 'ios');
      pushNotificationService.updatePreferences('user1', {
        enabledTypes: ['sale'],
      });

      const result = await pushNotificationService.sendNotification('user1', 'referral', {
        referreeName: 'John',
        commission: '50',
      });
      expect(result).toBe(false);
    });

    it('should fail if no active devices', async () => {
      const result = await pushNotificationService.sendNotification('user999', 'sale', {
        productName: 'Product',
        amount: '50',
        orderId: 'order123',
      });
      expect(result).toBe(false);
    });
  });

  describe('Notification Preferences', () => {
    it('should update user preferences', () => {
      pushNotificationService.registerDeviceToken('user1', 'token123', 'ios');
      pushNotificationService.updatePreferences('user1', {
        enabledTypes: ['sale', 'referral'],
        quietHoursStart: '22:00',
        quietHoursEnd: '08:00',
      });

      const prefs = pushNotificationService.getUserPreferences('user1');
      expect(prefs?.enabledTypes).toContain('sale');
      expect(prefs?.quietHoursStart).toBe('22:00');
    });

    it('should get user preferences', () => {
      pushNotificationService.registerDeviceToken('user1', 'token123', 'ios');
      const prefs = pushNotificationService.getUserPreferences('user1');
      expect(prefs).toBeDefined();
      expect(prefs?.userId).toBe('user1');
    });
  });

  describe('Statistics', () => {
    it('should track notification statistics', async () => {
      pushNotificationService.registerDeviceToken('user1', 'token123', 'ios');
      await pushNotificationService.sendNotification('user1', 'sale', {
        productName: 'Product',
        amount: '50',
        orderId: 'order123',
      });

      const stats = pushNotificationService.getStatistics();
      expect(stats.totalNotifications).toBeGreaterThan(0);
      expect(stats.sent).toBeGreaterThan(0);
    });
  });
});

describe('Moderation Service', () => {
  beforeEach(() => {
    // Reset service state
  });

  describe('Content Reporting', () => {
    it('should report content', () => {
      const report = moderationService.reportContent(
        'thread123',
        'thread',
        'user1',
        'Inappropriate content',
        'user2',
        'Harassment'
      );

      expect(report).toBeDefined();
      expect(report.contentId).toBe('thread123');
      expect(report.status).toBe('pending');
    });

    it('should calculate severity based on reason', () => {
      const report = moderationService.reportContent(
        'thread123',
        'thread',
        'user1',
        'Content with hate speech',
        'user2',
        'Hate speech'
      );

      expect(report.severity).toBe('critical');
    });
  });

  describe('Content Review', () => {
    it('should approve reported content', () => {
      const report = moderationService.reportContent(
        'thread123',
        'thread',
        'user1',
        'Content',
        'user2',
        'Spam'
      );

      const result = moderationService.reviewContent(report.id, 'approve', 'mod1', 'Legitimate content');
      expect(result).toBe(true);
      expect(report.status).toBe('approved');
    });

    it('should remove reported content', () => {
      const report = moderationService.reportContent(
        'thread123',
        'thread',
        'user1',
        'Inappropriate content',
        'user2',
        'Harassment'
      );

      const result = moderationService.reviewContent(report.id, 'remove', 'mod1', 'Violates guidelines');
      expect(result).toBe(true);
      expect(report.status).toBe('removed');
    });
  });

  describe('User Violations', () => {
    it('should add user violation', () => {
      const violation = moderationService.addViolation(
        'user1',
        'content_violation',
        'medium',
        'Posted inappropriate content',
        'thread123',
        'report123',
        'remove',
        'mod1',
        'Violates guidelines'
      );

      expect(violation).toBeDefined();
      expect(violation.userId).toBe('user1');
    });

    it('should get user violations', () => {
      moderationService.addViolation(
        'user1',
        'content_violation',
        'medium',
        'Posted inappropriate content',
        'thread123',
        'report123',
        'remove',
        'mod1',
        'Violates guidelines'
      );

      const violations = moderationService.getUserViolations('user1');
      expect(violations.length).toBeGreaterThan(0);
    });

    it('should count user violations', () => {
      moderationService.addViolation(
        'user1',
        'content_violation',
        'low',
        'Violation 1',
        'thread1',
        'report1',
        'remove',
        'mod1',
        'Reason'
      );

      const count = moderationService.getViolationCount('user1');
      expect(count).toBeGreaterThan(0);
    });
  });

  describe('User Suspension and Banning', () => {
    it('should suspend user', () => {
      const result = moderationService.suspendUser('user1', 'Spam behavior', 7);
      expect(result).toBe(true);
      expect(moderationService.isUserSuspended('user1')).toBe(true);
    });

    it('should ban user permanently', () => {
      const result = moderationService.banUser('user1', 'Repeated violations');
      expect(result).toBe(true);
      expect(moderationService.isUserSuspended('user1')).toBe(true);
    });

    it('should unban user', () => {
      moderationService.banUser('user1', 'Repeated violations');
      const result = moderationService.unbanUser('user1');
      expect(result).toBe(true);
      expect(moderationService.isUserSuspended('user1')).toBe(false);
    });

    it('should get suspension info', () => {
      moderationService.suspendUser('user1', 'Spam behavior', 7);
      const info = moderationService.getSuspensionInfo('user1');
      expect(info).toBeDefined();
      expect(info?.reason).toBe('Spam behavior');
    });
  });

  describe('Spam Detection', () => {
    it('should detect spam keywords', () => {
      const result = moderationService.detectSpam('Buy viagra now! Click here for casino games!');
      expect(result.isSpam).toBe(true);
      expect(result.reasons.length).toBeGreaterThan(0);
    });

    it('should detect excessive URLs', () => {
      const result = moderationService.detectSpam(
        'Check https://example1.com and https://example2.com and https://example3.com and https://example4.com'
      );
      expect(result.isSpam).toBe(true);
    });

    it('should detect excessive caps', () => {
      const result = moderationService.detectSpam('THIS IS ALL CAPS AND VERY ANNOYING');
      expect(result.isSpam).toBe(true);
    });

    it('should allow legitimate content', () => {
      const result = moderationService.detectSpam('This is a legitimate question about digital marketing.');
      expect(result.isSpam).toBe(false);
    });
  });

  describe('Moderation Logs', () => {
    it('should get moderation logs', () => {
      const report = moderationService.reportContent(
        'thread123',
        'thread',
        'user1',
        'Content',
        'user2',
        'Spam'
      );
      moderationService.reviewContent(report.id, 'remove', 'mod1', 'Violates guidelines');

      const logs = moderationService.getModerationLogs();
      expect(logs.length).toBeGreaterThan(0);
    });
  });

  describe('Pending Reports', () => {
    it('should get pending reports', () => {
      moderationService.reportContent('thread1', 'thread', 'user1', 'Content 1', 'user2', 'Spam');
      moderationService.reportContent('thread2', 'thread', 'user1', 'Content 2', 'user2', 'Spam');

      const pending = moderationService.getPendingReports();
      expect(pending.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Statistics', () => {
    it('should provide moderation statistics', () => {
      moderationService.reportContent('thread1', 'thread', 'user1', 'Content', 'user2', 'Spam');
      moderationService.suspendUser('user1', 'Spam', 7);

      const stats = moderationService.getStatistics();
      expect(stats.totalReports).toBeGreaterThan(0);
      expect(stats.suspendedUsers).toBeGreaterThan(0);
    });
  });
});
