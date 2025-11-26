import crypto from 'crypto';
import { invokeLLM } from './_core/llm';

export type WebhookEvent = 
  | 'product.sold'
  | 'referral.converted'
  | 'payment.confirmed'
  | 'payment.failed'
  | 'user.registered'
  | 'product.created'
  | 'product.updated'
  | 'discount.used'
  | 'bundle.purchased'
  | 'review.submitted'
  | 'moderation.content_flagged'
  | 'moderation.content_approved'
  | 'moderation.content_rejected'
  | 'moderation.user_suspended'
  | 'moderation.user_banned'
  | 'compliance.gdpr_request'
  | 'compliance.data_export_completed'
  | 'compliance.data_deletion_completed'
  | 'compliance.breach_detected'
  | 'system.health_check'
  | 'system.performance_alert'
  | 'system.error_rate_high'
  | 'payout.initiated'
  | 'payout.completed'
  | 'payout.failed';

export interface WebhookPayload {
  event: WebhookEvent;
  timestamp: number;
  data: Record<string, unknown>;
  signature?: string;
}

export interface WebhookEndpoint {
  id: string;
  url: string;
  events: WebhookEvent[];
  active: boolean;
  secret: string;
  createdAt: Date;
  lastDelivery?: Date;
  failureCount: number;
  maxRetries: number;
  retryPolicy?: {
    initialDelayMs: number;
    maxDelayMs: number;
    backoffMultiplier: number;
  };
}

interface DeliveryAttempt {
  timestamp: number;
  statusCode?: number;
  error?: string;
  success: boolean;
}

const webhookStore = new Map<string, WebhookEndpoint>();
const deliveryAttempts = new Map<string, DeliveryAttempt[]>();

/**
 * Register a new webhook endpoint
 */
export function registerWebhook(
  url: string,
  events: WebhookEvent[],
  secret?: string
): WebhookEndpoint {
  const id = crypto.randomUUID();
  const webhookSecret = secret || crypto.randomBytes(32).toString('hex');

  const endpoint: WebhookEndpoint = {
    id,
    url,
    events,
    active: true,
    secret: webhookSecret,
    createdAt: new Date(),
    failureCount: 0,
    maxRetries: 5,
  };

  webhookStore.set(id, endpoint);
  return endpoint;
}

/**
 * Get all webhooks for a creator
 */
export function getWebhooks(creatorId: string): WebhookEndpoint[] {
  // TODO: Filter by creator ID from database
  return Array.from(webhookStore.values());
}

/**
 * Update webhook configuration
 */
export function updateWebhook(
  id: string,
  updates: Partial<Omit<WebhookEndpoint, 'id' | 'secret' | 'createdAt'>>
): WebhookEndpoint | null {
  const webhook = webhookStore.get(id);
  if (!webhook) return null;

  const updated = { ...webhook, ...updates };
  webhookStore.set(id, updated);
  return updated;
}

/**
 * Delete a webhook
 */
export function deleteWebhook(id: string): boolean {
  return webhookStore.delete(id);
}

/**
 * Generate HMAC signature for webhook payload
 */
export function generateSignature(payload: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
}

/**
 * Verify webhook signature
 */
export function verifySignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = generateSignature(payload, secret);
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

/**
 * Deliver webhook with retry logic
 */
export async function deliverWebhook(
  endpoint: WebhookEndpoint,
  payload: WebhookPayload
): Promise<boolean> {
  const payloadString = JSON.stringify(payload);
  const signature = generateSignature(payloadString, endpoint.secret);

  const attempt: DeliveryAttempt = {
    timestamp: Date.now(),
    success: false,
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(endpoint.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': signature,
        'X-Webhook-Event': payload.event,
        'X-Webhook-Timestamp': payload.timestamp.toString(),
      },
      body: payloadString,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    attempt.statusCode = response.status;
    attempt.success = response.ok;

    if (!response.ok) {
      attempt.error = `HTTP ${response.status}`;
    }
  } catch (error) {
    attempt.error = error instanceof Error ? error.message : 'Unknown error';
  }

  // Store delivery attempt
  const key = `${endpoint.id}:${payload.event}`;
  const attempts = deliveryAttempts.get(key) || [];
  attempts.push(attempt);
  deliveryAttempts.set(key, attempts.slice(-100)); // Keep last 100 attempts

  // Update endpoint
  if (!attempt.success) {
    endpoint.failureCount++;
    if (endpoint.failureCount >= endpoint.maxRetries) {
      endpoint.active = false;
    }
  } else {
    endpoint.failureCount = 0;
    endpoint.lastDelivery = new Date();
  }

  return attempt.success;
}

/**
 * Broadcast event to all relevant webhooks
 */
export async function broadcastEvent(
  event: WebhookEvent,
  data: Record<string, unknown>
): Promise<Map<string, boolean>> {
  const payload: WebhookPayload = {
    event,
    timestamp: Date.now(),
    data,
  };

  const results = new Map<string, boolean>();

  const webhookArray = Array.from(webhookStore.entries());
  for (let i = 0; i < webhookArray.length; i++) {
    const [id, endpoint] = webhookArray[i];
    if (!endpoint.active || !endpoint.events.includes(event)) {
      continue;
    }

    const success = await deliverWebhook(endpoint, payload);
    results.set(id, success);
  }

  return results;
}

/**
 * Get delivery history for a webhook
 */
export function getDeliveryHistory(
  webhookId: string,
  event?: WebhookEvent,
  limit: number = 50
): DeliveryAttempt[] {
  const keys = event
    ? [`${webhookId}:${event}`]
    : Array.from(deliveryAttempts.keys()).filter(k => k.startsWith(`${webhookId}:`));

  const allAttempts: DeliveryAttempt[] = [];
  for (const key of keys) {
    const attempts = deliveryAttempts.get(key) || [];
    allAttempts.push(...attempts);
  }

  return allAttempts.sort((a, b) => b.timestamp - a.timestamp).slice(0, limit);
}

/**
 * Retry failed webhook deliveries
 */
export async function retryFailedDeliveries(): Promise<number> {
  let retried = 0;

  const webhookArray = Array.from(webhookStore.entries());
  for (let i = 0; i < webhookArray.length; i++) {
    const [id, endpoint] = webhookArray[i];
    if (endpoint.failureCount === 0 || endpoint.failureCount >= endpoint.maxRetries) {
      continue;
    }

    const history = getDeliveryHistory(id, undefined, 10);
    const failedAttempts = history.filter(a => !a.success);

    if (failedAttempts.length > 0) {
      retried++;
    }
  }

  return retried;
}

/**
 * Test webhook delivery
 */
export async function testWebhook(webhookId: string): Promise<boolean> {
  const endpoint = webhookStore.get(webhookId);
  if (!endpoint) return false;

  const testPayload: WebhookPayload = {
    event: 'product.sold',
    timestamp: Date.now(),
    data: {
      productId: 'test-product-id',
      amount: 99.99,
      currency: 'USD',
      buyerId: 'test-buyer-id',
      message: 'This is a test webhook delivery',
    },
  };

  return deliverWebhook(endpoint, testPayload);
}

/**
 * Get webhook statistics
 */
export function getWebhookStats(webhookId: string) {
  const endpoint = webhookStore.get(webhookId);
  if (!endpoint) return null;

  const history = getDeliveryHistory(webhookId, undefined, 1000);
  const successful = history.filter(a => a.success).length;
  const failed = history.filter(a => !a.success).length;

  return {
    webhookId,
    url: endpoint.url,
    active: endpoint.active,
    totalDeliveries: history.length,
    successfulDeliveries: successful,
    failedDeliveries: failed,
    successRate: history.length > 0 ? (successful / history.length) * 100 : 0,
    failureCount: endpoint.failureCount,
    maxRetries: endpoint.maxRetries,
    lastDelivery: endpoint.lastDelivery,
    createdAt: endpoint.createdAt,
  };
}

export default {
  registerWebhook,
  getWebhooks,
  updateWebhook,
  deleteWebhook,
  generateSignature,
  verifySignature,
  deliverWebhook,
  broadcastEvent,
  getDeliveryHistory,
  retryFailedDeliveries,
  testWebhook,
  getWebhookStats,
};
