import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '@/_core/hooks/useAuth';

/**
 * Alert Types
 */
export interface FlaggedContentAlert {
  id: string;
  contentId: string;
  mlConfidence: number;
  flagType: string;
  timestamp: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  actionUrl: string;
}

export interface BatchModerationAlert {
  batchId: string;
  processed: number;
  approved: number;
  rejected: number;
  timestamp: string;
}

export interface CreatorChurnAlert {
  creatorId: string;
  creatorName: string;
  churnRisk: number;
  timestamp: string;
  actionUrl: string;
}

export interface AnalyticsUpdateAlert {
  type: 'feedback' | 'moderation' | 'creator';
  metrics: any;
  timestamp: string;
}

export type Alert =
  | { type: 'flagged-content'; data: FlaggedContentAlert }
  | { type: 'batch-moderation'; data: BatchModerationAlert }
  | { type: 'creator-churn'; data: CreatorChurnAlert }
  | { type: 'analytics-update'; data: AnalyticsUpdateAlert };

/**
 * useAlerts Hook
 * Manages WebSocket connection and alert subscriptions
 */
export function useAlerts() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);

  /**
   * Initialize WebSocket connection
   */
  useEffect(() => {
    if (!user || (user.role !== 'admin' && user.role !== 'moderator')) {
      console.log('[useAlerts] User not authorized for alerts');
      return;
    }

    try {
      console.log('[useAlerts] Initializing WebSocket connection...');

      // Connect to WebSocket server
      const socket = io(window.location.origin, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5,
      });

      socketRef.current = socket;

      // Connection established
      socket.on('connect', () => {
        console.log('[useAlerts] Connected to WebSocket server');
        setIsConnected(true);
        setError(null);

        // Subscribe to alerts
        socket.emit('subscribe', {
          userId: user.id,
          role: user.role,
        });
      });

      // Subscription confirmed
      socket.on('subscribed', (data) => {
        console.log('[useAlerts] Subscribed to alerts:', data);
        setIsSubscribed(true);
      });

      // Flagged content alert
      socket.on('flagged-content-alert', (data: FlaggedContentAlert) => {
        console.log('[useAlerts] Received flagged content alert:', data);
        setAlerts((prev) => [
          ...prev,
          { type: 'flagged-content', data },
        ]);
      });

      // Batch moderation completion
      socket.on('batch-moderation-complete', (data: BatchModerationAlert) => {
        console.log('[useAlerts] Received batch moderation alert:', data);
        setAlerts((prev) => [
          ...prev,
          { type: 'batch-moderation', data },
        ]);
      });

      // Creator churn alert
      socket.on('creator-churn-alert', (data: CreatorChurnAlert) => {
        console.log('[useAlerts] Received creator churn alert:', data);
        setAlerts((prev) => [
          ...prev,
          { type: 'creator-churn', data },
        ]);
      });

      // Analytics update
      socket.on('analytics-update', (data: AnalyticsUpdateAlert) => {
        console.log('[useAlerts] Received analytics update:', data);
        setAlerts((prev) => [
          ...prev,
          { type: 'analytics-update', data },
        ]);
      });

      // Error handling
      socket.on('error', (error: string) => {
        console.error('[useAlerts] WebSocket error:', error);
        setError(error);
      });

      // Connection lost
      socket.on('disconnect', (reason) => {
        console.log('[useAlerts] Disconnected from WebSocket:', reason);
        setIsConnected(false);
        setIsSubscribed(false);
      });

      // Reconnection attempt
      socket.on('reconnect_attempt', () => {
        console.log('[useAlerts] Attempting to reconnect...');
      });

      // Pong response (keep-alive)
      socket.on('pong', () => {
        console.log('[useAlerts] Pong received');
      });

      return () => {
        console.log('[useAlerts] Cleaning up WebSocket connection');
        socket.disconnect();
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('[useAlerts] Failed to initialize WebSocket:', message);
      setError(message);
    }
  }, [user]);

  /**
   * Send keep-alive ping
   */
  useEffect(() => {
    if (!isConnected || !socketRef.current) return;

    const pingInterval = setInterval(() => {
      socketRef.current?.emit('ping');
    }, 30000); // Every 30 seconds

    return () => clearInterval(pingInterval);
  }, [isConnected]);

  /**
   * Clear alerts
   */
  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  /**
   * Remove specific alert
   */
  const removeAlert = useCallback((index: number) => {
    setAlerts((prev) => prev.filter((_, i) => i !== index));
  }, []);

  /**
   * Unsubscribe from alerts
   */
  const unsubscribe = useCallback(() => {
    if (socketRef.current && user) {
      socketRef.current.emit('unsubscribe', { userId: user.id });
      setIsSubscribed(false);
    }
  }, [user]);

  return {
    alerts,
    isConnected,
    isSubscribed,
    error,
    clearAlerts,
    removeAlert,
    unsubscribe,
  };
}
