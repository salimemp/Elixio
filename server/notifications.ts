import { eq, and, gte, lte, desc } from 'drizzle-orm';
import { mysqlTable, int, varchar, text, timestamp, boolean, json } from 'drizzle-orm/mysql-core';

/**
 * Notification System
 * Manages in-app and email notifications for users
 */

// Notifications Table
export const notifications = mysqlTable('notifications', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('user_id').notNull(),
  type: varchar('type', { length: 50 }).notNull(), // 'sla_breach', 'remediation', 'earnings', 'product_alert'
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  data: json('data'), // Additional context data
  read: boolean('read').default(false),
  actionUrl: varchar('action_url', { length: 500 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  readAt: timestamp('read_at'),
});

// Email Notifications Table
export const emailNotifications = mysqlTable('email_notifications', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('user_id').notNull(),
  email: varchar('email', { length: 320 }).notNull(),
  type: varchar('type', { length: 50 }).notNull(),
  subject: varchar('subject', { length: 255 }).notNull(),
  body: text('body').notNull(),
  sent: boolean('sent').default(false),
  sentAt: timestamp('sent_at'),
  failureReason: text('failure_reason'),
  retryCount: int('retry_count').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Notification Preferences Table
export const notificationPreferences = mysqlTable('notification_preferences', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('user_id').notNull().unique(),
  inAppNotifications: boolean('in_app_notifications').default(true),
  emailNotifications: boolean('email_notifications').default(true),
  slaBreachAlerts: boolean('sla_breach_alerts').default(true),
  remediationAlerts: boolean('remediation_alerts').default(true),
  earningsAlerts: boolean('earnings_alerts').default(true),
  productAlerts: boolean('product_alerts').default(true),
  dailyDigest: boolean('daily_digest').default(false),
  weeklyReport: boolean('weekly_report').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

/**
 * Notification Service
 */
export class NotificationService {
  private db: any;

  constructor(database: any) {
    this.db = database;
  }

  /**
   * Create in-app notification
   */
  async createNotification(
    userId: number,
    type: string,
    title: string,
    message: string,
    data?: any,
    actionUrl?: string
  ) {
    try {
      const result = await this.db.insert(notifications).values({
        user_id: userId,
        type,
        title,
        message,
        data: data ? JSON.stringify(data) : null,
        action_url: actionUrl,
      });

      return result;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  /**
   * Create email notification
   */
  async createEmailNotification(
    userId: number,
    email: string,
    type: string,
    subject: string,
    body: string
  ) {
    try {
      const result = await this.db.insert(emailNotifications).values({
        user_id: userId,
        email,
        type,
        subject,
        body,
      });

      return result;
    } catch (error) {
      console.error('Error creating email notification:', error);
      throw error;
    }
  }

  /**
   * Get user notifications
   */
  async getUserNotifications(userId: number, limit: number = 20, offset: number = 0) {
    try {
      const userNotifications = await this.db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, userId))
        .orderBy(desc(notifications.createdAt))
        .limit(limit)
        .offset(offset);

      return userNotifications;
    } catch (error) {
      console.error('Error getting user notifications:', error);
      return [];
    }
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(userId: number): Promise<number> {
    try {
      const result = await this.db
        .select()
        .from(notifications)
        .where(and(eq(notifications.userId, userId), eq(notifications.read, false)));

      return result.length;
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: number) {
    try {
      await this.db
        .update(notifications)
        .set({
          read: true,
          read_at: new Date(),
        })
        .where(eq(notifications.id, notificationId));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId: number) {
    try {
      await this.db
        .update(notifications)
        .set({
          read: true,
          read_at: new Date(),
        })
        .where(and(eq(notifications.userId, userId), eq(notifications.read, false)));
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId: number) {
    try {
      await this.db.delete(notifications).where(eq(notifications.id, notificationId));
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  }

  /**
   * Get notification preferences
   */
  async getPreferences(userId: number) {
    try {
      const prefs = await this.db
        .select()
        .from(notificationPreferences)
        .where(eq(notificationPreferences.userId, userId))
        .limit(1);

      if (prefs.length > 0) {
        return prefs[0];
      }

      // Create default preferences
      await this.db.insert(notificationPreferences).values({
        user_id: userId,
      });

      return {
        userId,
        inAppNotifications: true,
        emailNotifications: true,
        slaBreachAlerts: true,
        remediationAlerts: true,
        earningsAlerts: true,
        productAlerts: true,
        dailyDigest: false,
        weeklyReport: true,
      };
    } catch (error) {
      console.error('Error getting preferences:', error);
      return null;
    }
  }

  /**
   * Update notification preferences
   */
  async updatePreferences(userId: number, preferences: any) {
    try {
      const existing = await this.db
        .select()
        .from(notificationPreferences)
        .where(eq(notificationPreferences.userId, userId))
        .limit(1);

      if (existing.length > 0) {
        await this.db
          .update(notificationPreferences)
          .set(preferences)
          .where(eq(notificationPreferences.userId, userId));
      } else {
        await this.db.insert(notificationPreferences).values({
          user_id: userId,
          ...preferences,
        });
      }
    } catch (error) {
      console.error('Error updating preferences:', error);
    }
  }

  /**
   * Send SLA breach notification
   */
  async notifySLABreach(userId: number, email: string, breachType: string, value: number, target: number) {
    const prefs = await this.getPreferences(userId);

    if (prefs?.slaBreachAlerts) {
      // In-app notification
      if (prefs.inAppNotifications) {
        await this.createNotification(
          userId,
          'sla_breach',
          'SLA Breach Alert',
          `${breachType} has exceeded threshold: ${value} (target: ${target})`,
          { breachType, value, target }
        );
      }

      // Email notification
      if (prefs.emailNotifications) {
        const emailBody = `
          <h2>SLA Breach Alert</h2>
          <p>A service level agreement has been breached:</p>
          <ul>
            <li><strong>Type:</strong> ${breachType}</li>
            <li><strong>Current Value:</strong> ${value}</li>
            <li><strong>Target:</strong> ${target}</li>
          </ul>
          <p>Please log in to the dashboard to view details and take action.</p>
        `;

        await this.createEmailNotification(
          userId,
          email,
          'sla_breach',
          `SLA Breach: ${breachType}`,
          emailBody
        );
      }
    }
  }

  /**
   * Send remediation notification
   */
  async notifyRemediation(userId: number, email: string, actionName: string, status: string) {
    const prefs = await this.getPreferences(userId);

    if (prefs?.remediationAlerts) {
      // In-app notification
      if (prefs.inAppNotifications) {
        await this.createNotification(
          userId,
          'remediation',
          'Remediation Action',
          `Automated remediation action "${actionName}" has ${status}`,
          { actionName, status }
        );
      }

      // Email notification
      if (prefs.emailNotifications) {
        const emailBody = `
          <h2>Remediation Action Notification</h2>
          <p>An automated remediation action has been executed:</p>
          <ul>
            <li><strong>Action:</strong> ${actionName}</li>
            <li><strong>Status:</strong> ${status}</li>
          </ul>
          <p>Check the dashboard for more details.</p>
        `;

        await this.createEmailNotification(
          userId,
          email,
          'remediation',
          `Remediation: ${actionName} - ${status}`,
          emailBody
        );
      }
    }
  }

  /**
   * Send earnings notification
   */
  async notifyEarnings(userId: number, email: string, amount: number, period: string) {
    const prefs = await this.getPreferences(userId);

    if (prefs?.earningsAlerts) {
      // In-app notification
      if (prefs.inAppNotifications) {
        await this.createNotification(
          userId,
          'earnings',
          'Earnings Update',
          `You earned $${amount.toFixed(2)} this ${period}`,
          { amount, period },
          '/dashboard/earnings'
        );
      }

      // Email notification
      if (prefs.emailNotifications) {
        const emailBody = `
          <h2>Earnings Update</h2>
          <p>Your earnings for this ${period}:</p>
          <h3 style="color: #4CAF50;">$${amount.toFixed(2)}</h3>
          <p><a href="https://app.elixio.com/dashboard/earnings">View Earnings Dashboard</a></p>
        `;

        await this.createEmailNotification(
          userId,
          email,
          'earnings',
          `Your ${period} Earnings: $${amount.toFixed(2)}`,
          emailBody
        );
      }
    }
  }

  /**
   * Send product alert notification
   */
  async notifyProductAlert(userId: number, email: string, productName: string, alertType: string, details: string) {
    const prefs = await this.getPreferences(userId);

    if (prefs?.productAlerts) {
      // In-app notification
      if (prefs.inAppNotifications) {
        await this.createNotification(
          userId,
          'product_alert',
          `Product Alert: ${productName}`,
          `${alertType}: ${details}`,
          { productName, alertType, details }
        );
      }

      // Email notification
      if (prefs.emailNotifications) {
        const emailBody = `
          <h2>Product Alert</h2>
          <p><strong>Product:</strong> ${productName}</p>
          <p><strong>Alert Type:</strong> ${alertType}</p>
          <p><strong>Details:</strong> ${details}</p>
        `;

        await this.createEmailNotification(
          userId,
          email,
          'product_alert',
          `Alert: ${productName} - ${alertType}`,
          emailBody
        );
      }
    }
  }

  /**
   * Get pending email notifications
   */
  async getPendingEmailNotifications(limit: number = 100) {
    try {
      const pending = await this.db
        .select()
        .from(emailNotifications)
        .where(eq(emailNotifications.sent, false))
        .limit(limit);

      return pending;
    } catch (error) {
      console.error('Error getting pending emails:', error);
      return [];
    }
  }

  /**
   * Mark email as sent
   */
  async markEmailAsSent(emailId: number) {
    try {
      await this.db
        .update(emailNotifications)
        .set({
          sent: true,
          sent_at: new Date(),
        })
        .where(eq(emailNotifications.id, emailId));
    } catch (error) {
      console.error('Error marking email as sent:', error);
    }
  }

  /**
   * Mark email as failed
   */
  async markEmailAsFailed(emailId: number, reason: string) {
    try {
      const email = await this.db
        .select()
        .from(emailNotifications)
        .where(eq(emailNotifications.id, emailId))
        .limit(1);

      if (email.length > 0) {
        const retryCount = (email[0].retry_count || 0) + 1;

        await this.db
          .update(emailNotifications)
          .set({
            failure_reason: reason,
            retry_count: retryCount,
          })
          .where(eq(emailNotifications.id, emailId));
      }
    } catch (error) {
      console.error('Error marking email as failed:', error);
    }
  }
}

/**
 * Create notification service instance
 */
export function createNotificationService(db: any): NotificationService {
  return new NotificationService(db);
}
