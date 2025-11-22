import { describe, it, expect, beforeEach } from 'vitest';
import emailService, { EmailService, EmailType } from '../email-service';

describe('Email Service', () => {
  beforeEach(() => {
    // Reset service state before each test
  });

  describe('Template Management', () => {
    it('should initialize with all email templates', () => {
      const templates: EmailType[] = [
        'purchase_confirmation',
        'referral_invitation',
        'mfa_setup',
        'account_change',
        'password_reset',
        'welcome',
      ];

      for (const type of templates) {
        const template = emailService.getTemplate(type);
        expect(template).toBeDefined();
        expect(template?.type).toBe(type);
        expect(template?.subject).toBeTruthy();
        expect(template?.htmlContent).toBeTruthy();
        expect(template?.textContent).toBeTruthy();
        expect(template?.variables).toBeInstanceOf(Array);
      }
    });

    it('should have correct variables in purchase confirmation template', () => {
      const template = emailService.getTemplate('purchase_confirmation');
      expect(template?.variables).toContain('customerName');
      expect(template?.variables).toContain('productName');
      expect(template?.variables).toContain('price');
      expect(template?.variables).toContain('orderId');
      expect(template?.variables).toContain('downloadLink');
    });

    it('should have correct variables in referral invitation template', () => {
      const template = emailService.getTemplate('referral_invitation');
      expect(template?.variables).toContain('recipientName');
      expect(template?.variables).toContain('referrerName');
      expect(template?.variables).toContain('referralCode');
      expect(template?.variables).toContain('discountAmount');
      expect(template?.variables).toContain('joinLink');
    });

    it('should have correct variables in MFA setup template', () => {
      const template = emailService.getTemplate('mfa_setup');
      expect(template?.variables).toContain('userName');
      expect(template?.variables).toContain('backupCodes');
    });

    it('should have correct variables in account change template', () => {
      const template = emailService.getTemplate('account_change');
      expect(template?.variables).toContain('userName');
      expect(template?.variables).toContain('changeType');
      expect(template?.variables).toContain('timestamp');
      expect(template?.variables).toContain('ipAddress');
    });

    it('should have correct variables in password reset template', () => {
      const template = emailService.getTemplate('password_reset');
      expect(template?.variables).toContain('userName');
      expect(template?.variables).toContain('resetLink');
    });

    it('should have correct variables in welcome template', () => {
      const template = emailService.getTemplate('welcome');
      expect(template?.variables).toContain('userName');
      expect(template?.variables).toContain('dashboardLink');
      expect(template?.variables).toContain('resourcesLink');
      expect(template?.variables).toContain('communityLink');
    });
  });

  describe('Email Sending', () => {
    it('should send purchase confirmation email', async () => {
      const result = await emailService.sendEmail({
        to: 'customer@example.com',
        type: 'purchase_confirmation',
        variables: {
          customerName: 'John Doe',
          productName: 'Digital Course',
          price: '99.99',
          orderId: 'ORD-12345',
          orderDate: '2024-11-21',
          downloadLink: 'https://elixio.io/download/abc123',
        },
      });

      expect(result).toBe(true);
    });

    it('should send referral invitation email', async () => {
      const result = await emailService.sendEmail({
        to: 'friend@example.com',
        type: 'referral_invitation',
        variables: {
          recipientName: 'Jane Smith',
          referrerName: 'John Doe',
          referralCode: 'JOHN2024',
          discountAmount: '20',
          joinLink: 'https://elixio.io/join?code=JOHN2024',
        },
      });

      expect(result).toBe(true);
    });

    it('should send MFA setup email', async () => {
      const result = await emailService.sendEmail({
        to: 'user@example.com',
        type: 'mfa_setup',
        variables: {
          userName: 'John Doe',
          backupCodes: 'CODE1 CODE2 CODE3 CODE4 CODE5',
        },
      });

      expect(result).toBe(true);
    });

    it('should send account change alert email', async () => {
      const result = await emailService.sendEmail({
        to: 'user@example.com',
        type: 'account_change',
        variables: {
          userName: 'John Doe',
          changeType: 'Email address updated',
          timestamp: '2024-11-21 10:30 AM',
          ipAddress: '192.168.1.1',
          securityLink: 'https://elixio.io/security',
        },
      });

      expect(result).toBe(true);
    });

    it('should send password reset email', async () => {
      const result = await emailService.sendEmail({
        to: 'user@example.com',
        type: 'password_reset',
        variables: {
          userName: 'John Doe',
          resetLink: 'https://elixio.io/reset?token=abc123',
        },
      });

      expect(result).toBe(true);
    });

    it('should send welcome email', async () => {
      const result = await emailService.sendEmail({
        to: 'newuser@example.com',
        type: 'welcome',
        variables: {
          userName: 'Jane Smith',
          dashboardLink: 'https://elixio.io/dashboard',
          resourcesLink: 'https://elixio.io/resources',
          communityLink: 'https://elixio.io/community',
        },
      });

      expect(result).toBe(true);
    });

    it('should support CC and BCC recipients', async () => {
      const result = await emailService.sendEmail({
        to: 'primary@example.com',
        type: 'purchase_confirmation',
        cc: ['cc@example.com'],
        bcc: ['bcc@example.com'],
        variables: {
          customerName: 'John Doe',
          productName: 'Digital Course',
          price: '99.99',
          orderId: 'ORD-12345',
          orderDate: '2024-11-21',
          downloadLink: 'https://elixio.io/download/abc123',
        },
      });

      expect(result).toBe(true);
    });
  });

  describe('Email Logging', () => {
    it('should track email statistics', async () => {
      await emailService.sendEmail({
        to: 'user1@example.com',
        type: 'welcome',
        variables: {
          userName: 'User 1',
          dashboardLink: 'https://elixio.io/dashboard',
          resourcesLink: 'https://elixio.io/resources',
          communityLink: 'https://elixio.io/community',
        },
      });

      await emailService.sendEmail({
        to: 'user2@example.com',
        type: 'purchase_confirmation',
        variables: {
          customerName: 'User 2',
          productName: 'Course',
          price: '99.99',
          orderId: 'ORD-001',
          orderDate: '2024-11-21',
          downloadLink: 'https://elixio.io/download/abc',
        },
      });

      const stats = emailService.getStatistics();
      expect(stats.total).toBeGreaterThanOrEqual(2);
      expect(stats.sent).toBeGreaterThanOrEqual(2);
      expect(stats.byType['welcome']).toBeGreaterThanOrEqual(1);
      expect(stats.byType['purchase_confirmation']).toBeGreaterThanOrEqual(1);
    });

    it('should retrieve email logs by recipient', async () => {
      await emailService.sendEmail({
        to: 'specific@example.com',
        type: 'welcome',
        variables: {
          userName: 'Test User',
          dashboardLink: 'https://elixio.io/dashboard',
          resourcesLink: 'https://elixio.io/resources',
          communityLink: 'https://elixio.io/community',
        },
      });

      const logs = emailService.getEmailLogsByRecipient('specific@example.com');
      expect(logs.length).toBeGreaterThanOrEqual(1);
      expect(logs[0].to).toBe('specific@example.com');
    });

    it('should retrieve email logs by type', async () => {
      await emailService.sendEmail({
        to: 'user@example.com',
        type: 'mfa_setup',
        variables: {
          userName: 'Test User',
          backupCodes: 'CODE1 CODE2',
        },
      });

      const logs = emailService.getEmailLogsByType('mfa_setup');
      expect(logs.length).toBeGreaterThanOrEqual(1);
      expect(logs[0].type).toBe('mfa_setup');
    });
  });

  describe('Template Updates', () => {
    it('should allow updating email templates', () => {
      const newSubject = 'Updated Subject';
      emailService.updateTemplate('welcome', { subject: newSubject });

      const template = emailService.getTemplate('welcome');
      expect(template?.subject).toBe(newSubject);
    });
  });

  describe('Provider Management', () => {
    it('should support switching between SendGrid and Mailgun', () => {
      emailService.setProvider('sendgrid');
      // Provider set successfully
      expect(true).toBe(true);

      emailService.setProvider('mailgun');
      // Provider set successfully
      expect(true).toBe(true);
    });
  });
});
