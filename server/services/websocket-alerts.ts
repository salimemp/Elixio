import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { getHighConfidenceFlaggedContentFromDb } from '../db-analytics';

/**
 * WebSocket Alerts Service
 * Provides real-time notifications for high-confidence flagged content
 */

interface AlertSubscriber {
  userId: string;
  role: 'admin' | 'moderator' | 'user';
  socket: Socket;
}

interface FlaggedContentAlert {
  id: string;
  contentId: string;
  mlConfidence: number;
  flagType: string;
  timestamp: Date;
  priority: 'critical' | 'high' | 'medium' | 'low';
}

class WebSocketAlertsService {
  private io: SocketIOServer | null = null;
  private subscribers: Map<string, AlertSubscriber> = new Map();
  private alertQueue: FlaggedContentAlert[] = [];
  private isRunning = false;

  /**
   * Initialize WebSocket server
   */
  initialize(httpServer: HTTPServer): void {
    try {
      this.io = new SocketIOServer(httpServer, {
        cors: {
          origin: process.env.VITE_FRONTEND_URL || 'http://localhost:5173',
          methods: ['GET', 'POST'],
          credentials: true,
        },
        transports: ['websocket', 'polling'],
      });

      // Handle new connections
      this.io.on('connection', (socket: Socket) => {
        console.log(`[WebSocket] Client connected: ${socket.id}`);

        // Handle user authentication and subscription
        socket.on('subscribe', (data: { userId: string; role: string }) => {
          this.handleSubscribe(socket, data);
        });

        // Handle unsubscribe
        socket.on('unsubscribe', (data: { userId: string }) => {
          this.handleUnsubscribe(data.userId);
        });

        // Handle disconnect
        socket.on('disconnect', () => {
          console.log(`[WebSocket] Client disconnected: ${socket.id}`);
          this.handleDisconnect(socket.id);
        });

        // Handle ping/pong for keep-alive
        socket.on('ping', () => {
          socket.emit('pong');
        });
      });

      this.isRunning = true;
      console.log('[WebSocket] ✅ WebSocket server initialized');
    } catch (error) {
      console.error('[WebSocket] Failed to initialize:', error);
      throw error;
    }
  }

  /**
   * Handle user subscription to alerts
   */
  private handleSubscribe(
    socket: Socket,
    data: { userId: string; role: string }
  ): void {
    try {
      // Only admins and moderators can receive real-time alerts
      if (data.role !== 'admin' && data.role !== 'moderator') {
        socket.emit('error', 'Unauthorized: Only admins and moderators can receive alerts');
        return;
      }

      const subscriber: AlertSubscriber = {
        userId: data.userId,
        role: data.role as 'admin' | 'moderator',
        socket,
      };

      this.subscribers.set(data.userId, subscriber);
      socket.emit('subscribed', {
        message: 'Successfully subscribed to alerts',
        userId: data.userId,
      });

      console.log(
        `[WebSocket] User ${data.userId} (${data.role}) subscribed to alerts`
      );
    } catch (error) {
      console.error('[WebSocket] Error handling subscription:', error);
      socket.emit('error', 'Failed to subscribe to alerts');
    }
  }

  /**
   * Handle user unsubscription
   */
  private handleUnsubscribe(userId: string): void {
    try {
      this.subscribers.delete(userId);
      console.log(`[WebSocket] User ${userId} unsubscribed from alerts`);
    } catch (error) {
      console.error('[WebSocket] Error handling unsubscription:', error);
    }
  }

  /**
   * Handle client disconnect
   */
  private handleDisconnect(socketId: string): void {
    try {
      // Find and remove subscriber by socket ID
      for (const [userId, subscriber] of this.subscribers.entries()) {
        if (subscriber.socket.id === socketId) {
          this.subscribers.delete(userId);
          console.log(`[WebSocket] Removed subscriber ${userId} on disconnect`);
          break;
        }
      }
    } catch (error) {
      console.error('[WebSocket] Error handling disconnect:', error);
    }
  }

  /**
   * Broadcast high-confidence flagged content alert
   */
  async broadcastFlaggedContentAlert(alert: FlaggedContentAlert): Promise<void> {
    try {
      if (!this.io || this.subscribers.size === 0) {
        console.log('[WebSocket] No subscribers to notify');
        return;
      }

      console.log(
        `[WebSocket] Broadcasting alert: ${alert.contentId} (confidence: ${alert.mlConfidence})`
      );

      // Send to all admin subscribers
      for (const [userId, subscriber] of this.subscribers.entries()) {
        if (subscriber.role === 'admin' || subscriber.role === 'moderator') {
          subscriber.socket.emit('flagged-content-alert', {
            alert,
            timestamp: new Date().toISOString(),
            actionUrl: `/admin/moderation?contentId=${alert.contentId}`,
          });
        }
      }
    } catch (error) {
      console.error('[WebSocket] Failed to broadcast alert:', error);
    }
  }

  /**
   * Broadcast batch moderation completion
   */
  async broadcastBatchModerationComplete(data: {
    batchId: string;
    processed: number;
    approved: number;
    rejected: number;
  }): Promise<void> {
    try {
      if (!this.io || this.subscribers.size === 0) {
        return;
      }

      console.log(`[WebSocket] Broadcasting batch moderation complete: ${data.batchId}`);

      for (const [, subscriber] of this.subscribers.entries()) {
        subscriber.socket.emit('batch-moderation-complete', {
          ...data,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error('[WebSocket] Failed to broadcast batch completion:', error);
    }
  }

  /**
   * Broadcast creator churn alert
   */
  async broadcastCreatorChurnAlert(data: {
    creatorId: string;
    creatorName: string;
    churnRisk: number;
  }): Promise<void> {
    try {
      if (!this.io || this.subscribers.size === 0) {
        return;
      }

      console.log(`[WebSocket] Broadcasting churn alert for creator ${data.creatorId}`);

      for (const [, subscriber] of this.subscribers.entries()) {
        if (subscriber.role === 'admin') {
          subscriber.socket.emit('creator-churn-alert', {
            ...data,
            timestamp: new Date().toISOString(),
            actionUrl: `/admin/analytics?creatorId=${data.creatorId}`,
          });
        }
      }
    } catch (error) {
      console.error('[WebSocket] Failed to broadcast churn alert:', error);
    }
  }

  /**
   * Broadcast analytics update
   */
  async broadcastAnalyticsUpdate(data: {
    type: 'feedback' | 'moderation' | 'creator';
    metrics: any;
  }): Promise<void> {
    try {
      if (!this.io || this.subscribers.size === 0) {
        return;
      }

      console.log(`[WebSocket] Broadcasting analytics update: ${data.type}`);

      for (const [, subscriber] of this.subscribers.entries()) {
        subscriber.socket.emit('analytics-update', {
          ...data,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error('[WebSocket] Failed to broadcast analytics update:', error);
    }
  }

  /**
   * Get subscriber count
   */
  getSubscriberCount(): number {
    return this.subscribers.size;
  }

  /**
   * Get all subscribers
   */
  getSubscribers(): Array<{ userId: string; role: string }> {
    return Array.from(this.subscribers.values()).map((sub) => ({
      userId: sub.userId,
      role: sub.role,
    }));
  }

  /**
   * Stop WebSocket server
   */
  stop(): void {
    try {
      if (this.io) {
        this.io.close();
        console.log('[WebSocket] ✅ WebSocket server stopped');
      }
      this.isRunning = false;
    } catch (error) {
      console.error('[WebSocket] Failed to stop server:', error);
    }
  }

  /**
   * Get service status
   */
  getStatus(): {
    isRunning: boolean;
    subscriberCount: number;
    subscribers: Array<{ userId: string; role: string }>;
  } {
    return {
      isRunning: this.isRunning,
      subscriberCount: this.subscribers.size,
      subscribers: this.getSubscribers(),
    };
  }
}

// Export singleton instance
export const websocketAlertsService = new WebSocketAlertsService();

/**
 * Initialize WebSocket alerts service
 */
export function initializeWebSocketAlerts(httpServer: HTTPServer): void {
  websocketAlertsService.initialize(httpServer);
}

/**
 * Stop WebSocket alerts service
 */
export function stopWebSocketAlerts(): void {
  websocketAlertsService.stop();
}
