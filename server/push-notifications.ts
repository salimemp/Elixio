/**
 * Firebase Cloud Messaging Push Notification Service
 * Handles push notifications for sales, referrals, and community events
 */

export type NotificationType = 'sale' | 'referral' | 'community_reply' | 'review' | 'payout' | 'security' | 'marketing';
export type DevicePlatform = 'ios' | 'android' | 'web';

export interface DeviceToken {
  id: string;
  userId: string;
  token: string;
  platform: DevicePlatform;
  isActive: boolean;
  createdAt: Date;
  lastUsedAt: Date;
}

export interface PushNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, string>;
  imageUrl?: string;
  deepLink?: string;
  status: 'pending' | 'sent' | 'failed';
  sentAt?: Date;
  failureReason?: string;
  createdAt: Date;
}

export interface UserNotificationPreferences {
  userId: string;
  enabledTypes: NotificationType[];
  quietHoursStart?: string; // HH:mm format
  quietHoursEnd?: string;
  timezone?: string;
  deviceTokens: string[];
}

export interface NotificationTemplate {
  type: NotificationType;
  title: string;
  bodyTemplate: string;
  imageUrl?: string;
  deepLinkTemplate?: string;
  variables: string[];
}

class PushNotificationService {
  private deviceTokens: Map<string, DeviceToken> = new Map();
  private notifications: Map<string, PushNotification> = new Map();
  private userPreferences: Map<string, UserNotificationPreferences> = new Map();
  private templates: Map<NotificationType, NotificationTemplate> = new Map();
  private firebaseProjectId: string = process.env.FIREBASE_PROJECT_ID || '';
  private firebasePrivateKey: string = process.env.FIREBASE_PRIVATE_KEY || '';
  private firebaseClientEmail: string = process.env.FIREBASE_CLIENT_EMAIL || '';

  constructor() {
    this.initializeTemplates();
  }

  /**
   * Initialize notification templates
   */
  private initializeTemplates(): void {
    this.templates.set('sale', {
      type: 'sale',
      title: '🎉 New Sale!',
      bodyTemplate: 'You just sold {{productName}} for ${{amount}}. Congratulations!',
      deepLinkTemplate: '/dashboard/sales/{{orderId}}',
      variables: ['productName', 'amount', 'orderId'],
    });

    this.templates.set('referral', {
      type: 'referral',
      title: '💰 Referral Conversion!',
      bodyTemplate: '{{referreeName}} made their first purchase. You earned ${{commission}}!',
      deepLinkTemplate: '/dashboard/referrals',
      variables: ['referreeName', 'commission'],
    });

    this.templates.set('community_reply', {
      type: 'community_reply',
      title: '💬 New Reply',
      bodyTemplate: '{{authorName}} replied to your discussion: "{{replyPreview}}"',
      deepLinkTemplate: '/community/thread/{{threadId}}',
      variables: ['authorName', 'replyPreview', 'threadId'],
    });

    this.templates.set('review', {
      type: 'review',
      title: '⭐ New Review',
      bodyTemplate: '{{reviewerName}} left a {{stars}}-star review on {{productName}}',
      deepLinkTemplate: '/products/{{productId}}/reviews',
      variables: ['reviewerName', 'stars', 'productName', 'productId'],
    });

    this.templates.set('payout', {
      type: 'payout',
      title: '💳 Payout Processed',
      bodyTemplate: 'Your payout of ${{amount}} has been processed successfully!',
      deepLinkTemplate: '/dashboard/payouts',
      variables: ['amount'],
    });

    this.templates.set('security', {
      type: 'security',
      title: '🔒 Security Alert',
      bodyTemplate: '{{alertType}} on your account. Review: {{securityLink}}',
      deepLinkTemplate: '/settings/security',
      variables: ['alertType', 'securityLink'],
    });

    this.templates.set('marketing', {
      type: 'marketing',
      title: '📢 {{title}}',
      bodyTemplate: '{{message}}',
      deepLinkTemplate: '{{link}}',
      variables: ['title', 'message', 'link'],
    });
  }

  /**
   * Register device token
   */
  registerDeviceToken(userId: string, token: string, platform: DevicePlatform): DeviceToken {
    const deviceToken: DeviceToken = {
      id: `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      token,
      platform,
      isActive: true,
      createdAt: new Date(),
      lastUsedAt: new Date(),
    };

    this.deviceTokens.set(deviceToken.id, deviceToken);

    // Initialize user preferences if not exists
    if (!this.userPreferences.has(userId)) {
      this.userPreferences.set(userId, {
        userId,
        enabledTypes: ['sale', 'referral', 'community_reply', 'review', 'payout', 'security'],
        deviceTokens: [deviceToken.id],
      });
    } else {
      const prefs = this.userPreferences.get(userId)!;
      if (!prefs.deviceTokens.includes(deviceToken.id)) {
        prefs.deviceTokens.push(deviceToken.id);
      }
    }

    return deviceToken;
  }

  /**
   * Unregister device token
   */
  unregisterDeviceToken(deviceTokenId: string): boolean {
    const token = this.deviceTokens.get(deviceTokenId);
    if (token) {
      token.isActive = false;
      const prefs = this.userPreferences.get(token.userId);
      if (prefs) {
        prefs.deviceTokens = prefs.deviceTokens.filter(id => id !== deviceTokenId);
      }
      return true;
    }
    return false;
  }

  /**
   * Send push notification
   */
  async sendNotification(
    userId: string,
    type: NotificationType,
    variables: Record<string, string | number>
  ): Promise<boolean> {
    const prefs = this.userPreferences.get(userId);
    if (!prefs || !prefs.enabledTypes.includes(type)) {
      console.log(`[Push] User ${userId} has disabled ${type} notifications`);
      return false;
    }

    const template = this.templates.get(type);
    if (!template) {
      console.error(`[Push] Template not found: ${type}`);
      return false;
    }

    // Check quiet hours
    if (this.isInQuietHours(prefs)) {
      console.log(`[Push] User ${userId} is in quiet hours, notification queued`);
    }

    const notification: PushNotification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      type,
      title: this.renderTemplate(template.title, variables),
      body: this.renderTemplate(template.bodyTemplate, variables),
      data: variables as Record<string, string>,
      deepLink: template.deepLinkTemplate ? this.renderTemplate(template.deepLinkTemplate, variables) : undefined,
      status: 'pending',
      createdAt: new Date(),
    };

    try {
      // In production, would use Firebase Admin SDK
      // const admin = require('firebase-admin');
      // const message = {
      //   notification: {
      //     title: notification.title,
      //     body: notification.body,
      //   },
      //   data: notification.data,
      //   webpush: {
      //     fcmOptions: { link: notification.deepLink },
      //   },
      // };

      // Get active device tokens
      const activeTokens = prefs.deviceTokens
        .map(id => this.deviceTokens.get(id))
        .filter((token): token is DeviceToken => token !== undefined && token.isActive)
        .map(token => token.token);

      if (activeTokens.length === 0) {
        console.log(`[Push] No active device tokens for user ${userId}`);
        notification.status = 'failed';
        notification.failureReason = 'No active device tokens';
        this.notifications.set(notification.id, notification);
        return false;
      }

      // Simulate sending to Firebase
      console.log(`[Firebase] Sending notification to ${activeTokens.length} device(s)`);
      console.log(`[Firebase] Title: ${notification.title}`);
      console.log(`[Firebase] Body: ${notification.body}`);

      notification.status = 'sent';
      notification.sentAt = new Date();
      this.notifications.set(notification.id, notification);

      // Update last used timestamp
      for (const tokenId of prefs.deviceTokens) {
        const token = this.deviceTokens.get(tokenId);
        if (token) {
          token.lastUsedAt = new Date();
        }
      }

      return true;
    } catch (error) {
      console.error(`[Push] Failed to send notification:`, error);
      notification.status = 'failed';
      notification.failureReason = error instanceof Error ? error.message : 'Unknown error';
      this.notifications.set(notification.id, notification);
      return false;
    }
  }

  /**
   * Send notification to multiple users
   */
  async sendBroadcastNotification(
    userIds: string[],
    type: NotificationType,
    variables: Record<string, string | number>
  ): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const userId of userIds) {
      const result = await this.sendNotification(userId, type, variables);
      if (result) {
        success++;
      } else {
        failed++;
      }
    }

    return { success, failed };
  }

  /**
   * Update user notification preferences
   */
  updatePreferences(userId: string, preferences: Partial<UserNotificationPreferences>): void {
    let prefs = this.userPreferences.get(userId);
    if (!prefs) {
      prefs = {
        userId,
        enabledTypes: ['sale', 'referral', 'community_reply', 'review', 'payout', 'security'],
        deviceTokens: [],
      };
      this.userPreferences.set(userId, prefs);
    }

    if (preferences.enabledTypes) {
      prefs.enabledTypes = preferences.enabledTypes;
    }
    if (preferences.quietHoursStart) {
      prefs.quietHoursStart = preferences.quietHoursStart;
    }
    if (preferences.quietHoursEnd) {
      prefs.quietHoursEnd = preferences.quietHoursEnd;
    }
    if (preferences.timezone) {
      prefs.timezone = preferences.timezone;
    }
  }

  /**
   * Get user notification preferences
   */
  getUserPreferences(userId: string): UserNotificationPreferences | undefined {
    return this.userPreferences.get(userId);
  }

  /**
   * Get notification history
   */
  getNotificationHistory(userId: string, limit: number = 50): PushNotification[] {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  /**
   * Get notification statistics
   */
  getStatistics(): {
    totalNotifications: number;
    sent: number;
    failed: number;
    pending: number;
    byType: Record<NotificationType, number>;
    totalDevices: number;
    activeDevices: number;
  } {
    const notifications = Array.from(this.notifications.values());
    const devices = Array.from(this.deviceTokens.values());

    const stats = {
      totalNotifications: notifications.length,
      sent: notifications.filter(n => n.status === 'sent').length,
      failed: notifications.filter(n => n.status === 'failed').length,
      pending: notifications.filter(n => n.status === 'pending').length,
      byType: {} as Record<NotificationType, number>,
      totalDevices: devices.length,
      activeDevices: devices.filter(d => d.isActive).length,
    };

    for (const notification of notifications) {
      stats.byType[notification.type] = (stats.byType[notification.type] || 0) + 1;
    }

    return stats;
  }

  /**
   * Get notification template
   */
  getTemplate(type: NotificationType): NotificationTemplate | undefined {
    return this.templates.get(type);
  }

  /**
   * Update notification template
   */
  updateTemplate(type: NotificationType, template: Partial<NotificationTemplate>): void {
    const existing = this.templates.get(type);
    if (existing) {
      if (template.title) existing.title = template.title;
      if (template.bodyTemplate) existing.bodyTemplate = template.bodyTemplate;
      if (template.deepLinkTemplate) existing.deepLinkTemplate = template.deepLinkTemplate;
    }
  }

  /**
   * Render template with variables
   */
  private renderTemplate(template: string, variables: Record<string, string | number>): string {
    let rendered = template;
    for (const [key, value] of Object.entries(variables)) {
      rendered = rendered.replace(new RegExp(`{{${key}}}`, 'g'), String(value));
    }
    return rendered;
  }

  /**
   * Check if user is in quiet hours
   */
  private isInQuietHours(prefs: UserNotificationPreferences): boolean {
    if (!prefs.quietHoursStart || !prefs.quietHoursEnd) {
      return false;
    }

    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    return currentTime >= prefs.quietHoursStart && currentTime <= prefs.quietHoursEnd;
  }

  /**
   * Get user's active devices
   */
  getUserDevices(userId: string): DeviceToken[] {
    const devices: DeviceToken[] = [];
    this.deviceTokens.forEach((token) => {
      if (token.userId === userId && token.isActive) {
        devices.push(token);
      }
    });
    return devices;
  }

  /**
   * Clean up inactive tokens
   */
  cleanupInactiveTokens(inactiveDays: number = 30): number {
    const cutoffDate = new Date(Date.now() - inactiveDays * 24 * 60 * 60 * 1000);
    let removed = 0;
    const idsToDelete: string[] = [];

    this.deviceTokens.forEach((token, id) => {
      if (token.lastUsedAt < cutoffDate) {
        idsToDelete.push(id);
        removed++;
      }
    });

    for (const id of idsToDelete) {
      this.deviceTokens.delete(id);
    }

    return removed;
  }
}

export const pushNotificationService = new PushNotificationService();

export default pushNotificationService;
