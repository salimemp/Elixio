/**
 * Transactional Email Service
 * Supports SendGrid and Mailgun for purchase confirmations, referrals, and security alerts
 */

import { invokeLLM } from './_core/llm';

export type EmailProvider = 'sendgrid' | 'mailgun';
export type EmailType = 'purchase_confirmation' | 'referral_invitation' | 'mfa_setup' | 'account_change' | 'password_reset' | 'welcome';

export interface EmailTemplate {
  type: EmailType;
  subject: string;
  htmlContent: string;
  textContent: string;
  variables: string[];
}

export interface EmailPayload {
  to: string;
  type: EmailType;
  variables: Record<string, string | number>;
  cc?: string[];
  bcc?: string[];
}

export interface EmailLog {
  id: string;
  to: string;
  type: EmailType;
  status: 'pending' | 'sent' | 'failed' | 'bounced';
  sentAt?: Date;
  failureReason?: string;
  provider: EmailProvider;
}

class EmailService {
  private provider: EmailProvider = 'sendgrid';
  private sendgridApiKey: string = process.env.SENDGRID_API_KEY || '';
  private mailgunApiKey: string = process.env.MAILGUN_API_KEY || '';
  private mailgunDomain: string = process.env.MAILGUN_DOMAIN || '';
  private fromEmail: string = process.env.FROM_EMAIL || 'noreply@elixio.io';
  private emailLogs: Map<string, EmailLog> = new Map();
  private templates: Map<EmailType, EmailTemplate> = new Map();

  constructor() {
    this.initializeTemplates();
  }

  /**
   * Initialize email templates
   */
  private initializeTemplates(): void {
    this.templates.set('purchase_confirmation', {
      type: 'purchase_confirmation',
      subject: 'Your Purchase Confirmation - {{productName}}',
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #8b5cf6;">Purchase Confirmation</h1>
          <p>Hello {{customerName}},</p>
          <p>Thank you for your purchase! Here are your order details:</p>
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Product:</strong> {{productName}}</p>
            <p><strong>Price:</strong> \${{price}}</p>
            <p><strong>Order ID:</strong> {{orderId}}</p>
            <p><strong>Date:</strong> {{orderDate}}</p>
          </div>
          <p><a href="{{downloadLink}}" style="background: #8b5cf6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Download Your Product</a></p>
          <p>If you have any questions, please contact our support team.</p>
          <p>Best regards,<br>The Elixio Team</p>
        </div>
      `,
      textContent: `Purchase Confirmation\n\nHello {{customerName}},\n\nThank you for your purchase!\n\nProduct: {{productName}}\nPrice: \${{price}}\nOrder ID: {{orderId}}\nDate: {{orderDate}}\n\nDownload: {{downloadLink}}\n\nBest regards,\nThe Elixio Team`,
      variables: ['customerName', 'productName', 'price', 'orderId', 'orderDate', 'downloadLink'],
    });

    this.templates.set('referral_invitation', {
      type: 'referral_invitation',
      subject: '{{referrerName}} invited you to join Elixio',
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #8b5cf6;">You're Invited to Elixio!</h1>
          <p>Hello {{recipientName}},</p>
          <p><strong>{{referrerName}}</strong> thinks you'd be a great fit for Elixio, a digital marketplace platform for creators.</p>
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Referral Code:</strong> {{referralCode}}</p>
            <p>Use this code to get {{discountAmount}} off your first purchase!</p>
          </div>
          <p><a href="{{joinLink}}" style="background: #8b5cf6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Join Elixio Now</a></p>
          <p>Best regards,<br>The Elixio Team</p>
        </div>
      `,
      textContent: `You're Invited to Elixio!\n\nHello {{recipientName}},\n\n{{referrerName}} thinks you'd be a great fit for Elixio.\n\nReferral Code: {{referralCode}}\nDiscount: {{discountAmount}} off\n\nJoin: {{joinLink}}\n\nBest regards,\nThe Elixio Team`,
      variables: ['recipientName', 'referrerName', 'referralCode', 'discountAmount', 'joinLink'],
    });

    this.templates.set('mfa_setup', {
      type: 'mfa_setup',
      subject: 'Two-Factor Authentication Enabled',
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #8b5cf6;">Two-Factor Authentication Enabled</h1>
          <p>Hello {{userName}},</p>
          <p>Your two-factor authentication (2FA) has been successfully enabled on your Elixio account.</p>
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Backup Codes:</strong></p>
            <p>Save these codes in a safe place. You can use them to access your account if you lose access to your authenticator app.</p>
            <pre style="background: white; padding: 10px; border-radius: 4px;">{{backupCodes}}</pre>
          </div>
          <p>If you didn't enable 2FA, please contact support immediately.</p>
          <p>Best regards,<br>The Elixio Security Team</p>
        </div>
      `,
      textContent: `Two-Factor Authentication Enabled\n\nHello {{userName}},\n\nYour 2FA has been enabled.\n\nBackup Codes:\n{{backupCodes}}\n\nBest regards,\nThe Elixio Security Team`,
      variables: ['userName', 'backupCodes'],
    });

    this.templates.set('account_change', {
      type: 'account_change',
      subject: 'Account Security Alert',
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #8b5cf6;">Account Security Alert</h1>
          <p>Hello {{userName}},</p>
          <p>We detected a change to your Elixio account:</p>
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Change Type:</strong> {{changeType}}</p>
            <p><strong>Time:</strong> {{timestamp}}</p>
            <p><strong>IP Address:</strong> {{ipAddress}}</p>
          </div>
          <p>If this wasn't you, please <a href="{{securityLink}}">secure your account immediately</a>.</p>
          <p>Best regards,<br>The Elixio Security Team</p>
        </div>
      `,
      textContent: `Account Security Alert\n\nHello {{userName}},\n\nChange Type: {{changeType}}\nTime: {{timestamp}}\nIP: {{ipAddress}}\n\nIf this wasn't you, secure your account: {{securityLink}}\n\nBest regards,\nThe Elixio Security Team`,
      variables: ['userName', 'changeType', 'timestamp', 'ipAddress', 'securityLink'],
    });

    this.templates.set('password_reset', {
      type: 'password_reset',
      subject: 'Password Reset Request',
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #8b5cf6;">Password Reset Request</h1>
          <p>Hello {{userName}},</p>
          <p>We received a request to reset your password. Click the link below to proceed:</p>
          <p><a href="{{resetLink}}" style="background: #8b5cf6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Reset Password</a></p>
          <p>This link expires in 24 hours.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <p>Best regards,<br>The Elixio Team</p>
        </div>
      `,
      textContent: `Password Reset Request\n\nHello {{userName}},\n\nReset your password: {{resetLink}}\n\nThis link expires in 24 hours.\n\nBest regards,\nThe Elixio Team`,
      variables: ['userName', 'resetLink'],
    });

    this.templates.set('welcome', {
      type: 'welcome',
      subject: 'Welcome to Elixio!',
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #8b5cf6;">Welcome to Elixio!</h1>
          <p>Hello {{userName}},</p>
          <p>Welcome to the future of digital commerce. We're excited to have you on board!</p>
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3>Get Started:</h3>
            <ul>
              <li><a href="{{dashboardLink}}">Visit your dashboard</a></li>
              <li><a href="{{resourcesLink}}">Explore resources</a></li>
              <li><a href="{{communityLink}}">Join the community</a></li>
            </ul>
          </div>
          <p>Best regards,<br>The Elixio Team</p>
        </div>
      `,
      textContent: `Welcome to Elixio!\n\nHello {{userName}},\n\nWelcome! Get started:\n- Dashboard: {{dashboardLink}}\n- Resources: {{resourcesLink}}\n- Community: {{communityLink}}\n\nBest regards,\nThe Elixio Team`,
      variables: ['userName', 'dashboardLink', 'resourcesLink', 'communityLink'],
    });
  }

  /**
   * Send email using configured provider
   */
  async sendEmail(payload: EmailPayload): Promise<boolean> {
    const template = this.templates.get(payload.type);
    if (!template) {
      console.error(`[EmailService] Template not found: ${payload.type}`);
      return false;
    }

    const emailLog: EmailLog = {
      id: `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      to: payload.to,
      type: payload.type,
      status: 'pending',
      provider: this.provider,
    };

    try {
      // Render template with variables
      const subject = this.renderTemplate(template.subject, payload.variables);
      const htmlContent = this.renderTemplate(template.htmlContent, payload.variables);
      const textContent = this.renderTemplate(template.textContent, payload.variables);

      // Send via provider
      if (this.provider === 'sendgrid') {
        await this.sendViaSendGrid(payload.to, subject, htmlContent, textContent, payload.cc, payload.bcc);
      } else {
        await this.sendViaMailgun(payload.to, subject, htmlContent, textContent, payload.cc, payload.bcc);
      }

      emailLog.status = 'sent';
      emailLog.sentAt = new Date();
      this.emailLogs.set(emailLog.id, emailLog);
      return true;
    } catch (error) {
      console.error(`[EmailService] Failed to send email:`, error);
      emailLog.status = 'failed';
      emailLog.failureReason = error instanceof Error ? error.message : 'Unknown error';
      this.emailLogs.set(emailLog.id, emailLog);
      return false;
    }
  }

  /**
   * Send email via SendGrid
   */
  private async sendViaSendGrid(
    to: string,
    subject: string,
    htmlContent: string,
    textContent: string,
    cc?: string[],
    bcc?: string[]
  ): Promise<void> {
    // In production, would use @sendgrid/mail package
    console.log(`[SendGrid] Sending email to ${to}: ${subject}`);
    // await sgMail.send({ to, from: this.fromEmail, subject, html: htmlContent, text: textContent, cc, bcc });
  }

  /**
   * Send email via Mailgun
   */
  private async sendViaMailgun(
    to: string,
    subject: string,
    htmlContent: string,
    textContent: string,
    cc?: string[],
    bcc?: string[]
  ): Promise<void> {
    // In production, would use mailgun.js package
    console.log(`[Mailgun] Sending email to ${to}: ${subject}`);
    // const mg = mailgun({ apiKey: this.mailgunApiKey, domain: this.mailgunDomain });
    // await mg.messages.create(this.mailgunDomain, { to, from: this.fromEmail, subject, html: htmlContent, text: textContent, cc, bcc });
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
   * Get email log
   */
  getEmailLog(id: string): EmailLog | undefined {
    return this.emailLogs.get(id);
  }

  /**
   * Get email logs by type
   */
  getEmailLogsByType(type: EmailType): EmailLog[] {
    return Array.from(this.emailLogs.values()).filter(log => log.type === type);
  }

  /**
   * Get email logs by recipient
   */
  getEmailLogsByRecipient(to: string): EmailLog[] {
    return Array.from(this.emailLogs.values()).filter(log => log.to === to);
  }

  /**
   * Get email template
   */
  getTemplate(type: EmailType): EmailTemplate | undefined {
    return this.templates.get(type);
  }

  /**
   * Update email template
   */
  updateTemplate(type: EmailType, template: Partial<EmailTemplate>): void {
    const existing = this.templates.get(type);
    if (existing) {
      this.templates.set(type, { ...existing, ...template });
    }
  }

  /**
   * Set email provider
   */
  setProvider(provider: EmailProvider): void {
    this.provider = provider;
  }

  /**
   * Get email statistics
   */
  getStatistics(): {
    total: number;
    sent: number;
    failed: number;
    pending: number;
    byType: Record<EmailType, number>;
  } {
    const logs = Array.from(this.emailLogs.values());
    const stats = {
      total: logs.length,
      sent: logs.filter(l => l.status === 'sent').length,
      failed: logs.filter(l => l.status === 'failed').length,
      pending: logs.filter(l => l.status === 'pending').length,
      byType: {} as Record<EmailType, number>,
    };

    for (const log of logs) {
      stats.byType[log.type] = (stats.byType[log.type] || 0) + 1;
    }

    return stats;
  }
}

export const emailService = new EmailService();

export default emailService;
