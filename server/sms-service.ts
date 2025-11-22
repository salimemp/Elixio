/**
 * Twilio SMS Notification Service
 * Handles SMS alerts for sales, referrals, and security events
 */

export type SMSEventType = 'sale' | 'referral_conversion' | 'security_alert' | 'payout' | 'product_review' | 'team_invite';

export interface SMSTemplate {
  type: SMSEventType;
  message: string;
  variables: string[];
}

export interface SMSNotification {
  id: string;
  userId: string;
  phoneNumber: string;
  type: SMSEventType;
  message: string;
  status: 'pending' | 'sent' | 'failed' | 'opted_out';
  sentAt?: Date;
  failureReason?: string;
  createdAt: Date;
}

export interface UserSMSPreferences {
  userId: string;
  phoneNumber: string;
  optedIn: boolean;
  preferences: {
    sales: boolean;
    referrals: boolean;
    security: boolean;
    payouts: boolean;
    reviews: boolean;
    teamInvites: boolean;
  };
  verificationCode?: string;
  verificationCodeExpiry?: Date;
  verified: boolean;
}

class SMSService {
  private twilioAccountSid: string = process.env.TWILIO_ACCOUNT_SID || '';
  private twilioAuthToken: string = process.env.TWILIO_AUTH_TOKEN || '';
  private twilioPhoneNumber: string = process.env.TWILIO_PHONE_NUMBER || '';
  private templates: Map<SMSEventType, SMSTemplate> = new Map();
  private notifications: Map<string, SMSNotification> = new Map();
  private userPreferences: Map<string, UserSMSPreferences> = new Map();

  constructor() {
    this.initializeTemplates();
  }

  /**
   * Initialize SMS templates
   */
  private initializeTemplates(): void {
    this.templates.set('sale', {
      type: 'sale',
      message: 'Great news! You just sold {{productName}} for ${{amount}}. View your earnings: {{dashboardLink}}',
      variables: ['productName', 'amount', 'dashboardLink'],
    });

    this.templates.set('referral_conversion', {
      type: 'referral_conversion',
      message: 'Congratulations! Your referral {{referreeName}} made their first purchase. You earned ${{commission}}. {{dashboardLink}}',
      variables: ['referreeName', 'commission', 'dashboardLink'],
    });

    this.templates.set('security_alert', {
      type: 'security_alert',
      message: 'Security Alert: {{alertType}} on your Elixio account. If this wasn\'t you, secure your account: {{securityLink}}',
      variables: ['alertType', 'securityLink'],
    });

    this.templates.set('payout', {
      type: 'payout',
      message: 'Your payout of ${{amount}} has been processed and should arrive in {{days}} business days. {{bankDetails}}',
      variables: ['amount', 'days', 'bankDetails'],
    });

    this.templates.set('product_review', {
      type: 'product_review',
      message: '{{reviewerName}} left a {{stars}}-star review on {{productName}}: "{{reviewText}}" {{productLink}}',
      variables: ['reviewerName', 'stars', 'productName', 'reviewText', 'productLink'],
    });

    this.templates.set('team_invite', {
      type: 'team_invite',
      message: '{{inviterName}} invited you to join their Elixio team. Accept: {{inviteLink}}',
      variables: ['inviterName', 'inviteLink'],
    });
  }

  /**
   * Send SMS notification
   */
  async sendSMS(
    userId: string,
    phoneNumber: string,
    type: SMSEventType,
    variables: Record<string, string | number>
  ): Promise<boolean> {
    // Check user preferences
    const preferences = this.userPreferences.get(userId);
    if (!preferences || !preferences.optedIn) {
      console.log(`[SMS Service] User ${userId} has not opted in to SMS notifications`);
      return false;
    }

    // Check specific preference for this event type
    const preferenceKey = this.getPreferenceKey(type);
    if (!preferences.preferences[preferenceKey as keyof typeof preferences.preferences]) {
      console.log(`[SMS Service] User ${userId} has disabled ${type} notifications`);
      return false;
    }

    const template = this.templates.get(type);
    if (!template) {
      console.error(`[SMS Service] Template not found: ${type}`);
      return false;
    }

    const notification: SMSNotification = {
      id: `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      phoneNumber,
      type,
      message: this.renderTemplate(template.message, variables),
      status: 'pending',
      createdAt: new Date(),
    };

    try {
      // In production, would use Twilio SDK
      // const client = twilio(this.twilioAccountSid, this.twilioAuthToken);
      // await client.messages.create({
      //   body: notification.message,
      //   from: this.twilioPhoneNumber,
      //   to: phoneNumber,
      // });

      console.log(`[Twilio] Sending SMS to ${phoneNumber}: ${notification.message}`);

      notification.status = 'sent';
      notification.sentAt = new Date();
      this.notifications.set(notification.id, notification);
      return true;
    } catch (error) {
      console.error(`[SMS Service] Failed to send SMS:`, error);
      notification.status = 'failed';
      notification.failureReason = error instanceof Error ? error.message : 'Unknown error';
      this.notifications.set(notification.id, notification);
      return false;
    }
  }

  /**
   * Opt-in user for SMS notifications
   */
  async optInUser(userId: string, phoneNumber: string): Promise<string> {
    const verificationCode = this.generateVerificationCode();
    const preferences: UserSMSPreferences = {
      userId,
      phoneNumber,
      optedIn: false,
      preferences: {
        sales: true,
        referrals: true,
        security: true,
        payouts: true,
        reviews: true,
        teamInvites: true,
      },
      verificationCode,
      verificationCodeExpiry: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      verified: false,
    };

    this.userPreferences.set(userId, preferences);

    // In production, would send verification code via SMS
    console.log(`[SMS Service] Verification code for ${phoneNumber}: ${verificationCode}`);

    return verificationCode;
  }

  /**
   * Verify SMS opt-in with code
   */
  verifyOptIn(userId: string, code: string): boolean {
    const preferences = this.userPreferences.get(userId);
    if (!preferences) {
      return false;
    }

    if (preferences.verificationCode !== code) {
      return false;
    }

    if (preferences.verificationCodeExpiry && preferences.verificationCodeExpiry < new Date()) {
      return false;
    }

    preferences.verified = true;
    preferences.optedIn = true;
    preferences.verificationCode = undefined;
    preferences.verificationCodeExpiry = undefined;

    return true;
  }

  /**
   * Opt-out user from SMS notifications
   */
  optOutUser(userId: string): void {
    const preferences = this.userPreferences.get(userId);
    if (preferences) {
      preferences.optedIn = false;
    }
  }

  /**
   * Update user SMS preferences
   */
  updatePreferences(userId: string, preferences: Partial<UserSMSPreferences['preferences']>): void {
    const userPrefs = this.userPreferences.get(userId);
    if (userPrefs) {
      userPrefs.preferences = { ...userPrefs.preferences, ...preferences };
    }
  }

  /**
   * Get user SMS preferences
   */
  getUserPreferences(userId: string): UserSMSPreferences | undefined {
    return this.userPreferences.get(userId);
  }

  /**
   * Get SMS notification history
   */
  getNotificationHistory(userId: string, limit: number = 50): SMSNotification[] {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  /**
   * Get SMS statistics
   */
  getStatistics(): {
    total: number;
    sent: number;
    failed: number;
    pending: number;
    byType: Record<SMSEventType, number>;
  } {
    const notifications = Array.from(this.notifications.values());
    const stats = {
      total: notifications.length,
      sent: notifications.filter(n => n.status === 'sent').length,
      failed: notifications.filter(n => n.status === 'failed').length,
      pending: notifications.filter(n => n.status === 'pending').length,
      byType: {} as Record<SMSEventType, number>,
    };

    for (const notification of notifications) {
      stats.byType[notification.type] = (stats.byType[notification.type] || 0) + 1;
    }

    return stats;
  }

  /**
   * Get SMS template
   */
  getTemplate(type: SMSEventType): SMSTemplate | undefined {
    return this.templates.get(type);
  }

  /**
   * Update SMS template
   */
  updateTemplate(type: SMSEventType, message: string): void {
    const template = this.templates.get(type);
    if (template) {
      template.message = message;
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
   * Get preference key from event type
   */
  private getPreferenceKey(type: SMSEventType): string {
    const keyMap: Record<SMSEventType, string> = {
      sale: 'sales',
      referral_conversion: 'referrals',
      security_alert: 'security',
      payout: 'payouts',
      product_review: 'reviews',
      team_invite: 'teamInvites',
    };
    return keyMap[type];
  }

  /**
   * Generate verification code
   */
  private generateVerificationCode(): string {
    return Math.random().toString().substring(2, 8);
  }

  /**
   * Get opted-in users count
   */
  getOptedInUsersCount(): number {
    return Array.from(this.userPreferences.values()).filter(p => p.optedIn).length;
  }
}

export const smsService = new SMSService();

export default smsService;
