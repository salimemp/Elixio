import { describe, it, expect, beforeEach } from 'vitest';
import {
  registerWebhook,
  generateSignature,
  verifySignature,
  getWebhooks,
  updateWebhook,
  deleteWebhook,
  getWebhookStats,
} from '../webhooks';

describe('Webhook System', () => {
  beforeEach(() => {
    // Clear webhooks before each test
  });

  describe('Webhook Registration', () => {
    it('should register a new webhook with default secret', () => {
      const webhook = registerWebhook(
        'https://example.com/webhook',
        ['product.sold', 'referral.converted']
      );

      expect(webhook).toBeDefined();
      expect(webhook.url).toBe('https://example.com/webhook');
      expect(webhook.events).toContain('product.sold');
      expect(webhook.events).toContain('referral.converted');
      expect(webhook.active).toBe(true);
      expect(webhook.secret).toBeDefined();
      expect(webhook.secret.length).toBeGreaterThan(0);
    });

    it('should register a webhook with custom secret', () => {
      const customSecret = 'my-custom-secret-key';
      const webhook = registerWebhook(
        'https://example.com/webhook',
        ['product.sold'],
        customSecret
      );

      expect(webhook.secret).toBe(customSecret);
    });

    it('should generate unique webhook IDs', () => {
      const webhook1 = registerWebhook('https://example.com/webhook1', ['product.sold']);
      const webhook2 = registerWebhook('https://example.com/webhook2', ['product.sold']);

      expect(webhook1.id).not.toBe(webhook2.id);
    });
  });

  describe('Signature Generation and Verification', () => {
    it('should generate consistent signatures', () => {
      const payload = JSON.stringify({ event: 'product.sold', data: { id: '123' } });
      const secret = 'test-secret';

      const sig1 = generateSignature(payload, secret);
      const sig2 = generateSignature(payload, secret);

      expect(sig1).toBe(sig2);
    });

    it('should verify valid signatures', () => {
      const payload = JSON.stringify({ event: 'product.sold' });
      const secret = 'test-secret';
      const signature = generateSignature(payload, secret);

      const isValid = verifySignature(payload, signature, secret);
      expect(isValid).toBe(true);
    });

    it('should reject invalid signatures', () => {
      const payload = JSON.stringify({ event: 'product.sold' });
      const secret = 'test-secret';
      const invalidSignature = 'invalid-signature-value';

      const isValid = verifySignature(payload, invalidSignature, secret);
      expect(isValid).toBe(false);
    });

    it('should reject signatures with wrong secret', () => {
      const payload = JSON.stringify({ event: 'product.sold' });
      const secret1 = 'secret-1';
      const secret2 = 'secret-2';
      const signature = generateSignature(payload, secret1);

      const isValid = verifySignature(payload, signature, secret2);
      expect(isValid).toBe(false);
    });
  });

  describe('Webhook Management', () => {
    it('should retrieve registered webhooks', () => {
      registerWebhook('https://example.com/webhook1', ['product.sold']);
      registerWebhook('https://example.com/webhook2', ['referral.converted']);

      const webhooks = getWebhooks('creator-123');
      expect(webhooks.length).toBeGreaterThanOrEqual(2);
    });

    it('should update webhook configuration', () => {
      const webhook = registerWebhook('https://example.com/webhook', ['product.sold']);

      const updated = updateWebhook(webhook.id, {
        active: false,
        events: ['product.sold', 'referral.converted'],
      });

      expect(updated).toBeDefined();
      expect(updated?.active).toBe(false);
      expect(updated?.events).toContain('referral.converted');
    });

    it('should delete webhooks', () => {
      const webhook = registerWebhook('https://example.com/webhook', ['product.sold']);
      const deleted = deleteWebhook(webhook.id);

      expect(deleted).toBe(true);
    });

    it('should return false when deleting non-existent webhook', () => {
      const deleted = deleteWebhook('non-existent-id');
      expect(deleted).toBe(false);
    });
  });

  describe('Webhook Statistics', () => {
    it('should return stats for registered webhook', () => {
      const webhook = registerWebhook('https://example.com/webhook', ['product.sold']);
      const stats = getWebhookStats(webhook.id);

      expect(stats).toBeDefined();
      expect(stats?.webhookId).toBe(webhook.id);
      expect(stats?.url).toBe('https://example.com/webhook');
      expect(stats?.active).toBe(true);
      expect(stats?.totalDeliveries).toBe(0);
      expect(stats?.successRate).toBe(0);
    });

    it('should return null for non-existent webhook', () => {
      const stats = getWebhookStats('non-existent-id');
      expect(stats).toBeNull();
    });
  });
});
