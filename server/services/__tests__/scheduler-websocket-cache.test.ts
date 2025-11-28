import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { schedulerService } from '../scheduler-service';
import { websocketAlertsService } from '../websocket-alerts';
import { cacheService } from '../cache-service';

describe('Scheduler, WebSocket & Cache Services', () => {
  beforeAll(async () => {
    // Initialize services
    await cacheService.initialize();
  });

  afterAll(async () => {
    // Clean up
    await cacheService.clear();
  });

  describe('Cache Service', () => {
    it('should set and get cached values', async () => {
      const testData = { id: 1, name: 'Test Creator' };
      await cacheService.set('test-key', testData, 3600);

      const retrieved = await cacheService.get('test-key');
      expect(retrieved).toEqual(testData);
    });

    it('should return null for non-existent keys', async () => {
      const result = await cacheService.get('non-existent-key');
      expect(result).toBeNull();
    });

    it('should delete cached values', async () => {
      await cacheService.set('delete-test', { data: 'test' }, 3600);
      await cacheService.delete('delete-test');

      const result = await cacheService.get('delete-test');
      expect(result).toBeNull();
    });

    it('should implement cache-aside pattern', async () => {
      const fetchFn = vi.fn(async () => ({ id: 1, name: 'Fetched' }));

      // First call should fetch
      const result1 = await cacheService.getOrSet('aside-test', fetchFn, 3600);
      expect(result1).toEqual({ id: 1, name: 'Fetched' });
      expect(fetchFn).toHaveBeenCalledTimes(1);

      // Second call should use cache
      const result2 = await cacheService.getOrSet('aside-test', fetchFn, 3600);
      expect(result2).toEqual({ id: 1, name: 'Fetched' });
      expect(fetchFn).toHaveBeenCalledTimes(1); // Still 1, not called again
    });

    it('should cache top creators', async () => {
      const creators = [
        { id: 1, name: 'Creator 1', revenue: 1000 },
        { id: 2, name: 'Creator 2', revenue: 2000 },
      ];

      await cacheService.cacheTopCreators(creators);
      const cached = await cacheService.getTopCreators();

      expect(cached).toEqual(creators);
    });

    it('should cache churn risk creators', async () => {
      const atRisk = [
        { creatorId: '1', churnRisk: 0.8 },
        { creatorId: '2', churnRisk: 0.6 },
      ];

      await cacheService.cacheChurnRiskCreators(atRisk);
      const cached = await cacheService.getChurnRiskCreators();

      expect(cached).toEqual(atRisk);
    });

    it('should cache feedback metrics', async () => {
      const metrics = {
        totalFeedback: 100,
        helpfulCount: 75,
        avgRelevance: 4.2,
      };

      await cacheService.cacheFeedbackMetrics(metrics);
      const cached = await cacheService.getFeedbackMetrics();

      expect(cached).toEqual(metrics);
    });

    it('should invalidate analytics cache', async () => {
      const creators = [{ id: 1, name: 'Test' }];
      await cacheService.cacheTopCreators(creators);

      await cacheService.invalidateAnalyticsCache();

      const result = await cacheService.getTopCreators();
      expect(result).toBeNull();
    });

    it('should clear all cache', async () => {
      await cacheService.set('key1', { data: 1 });
      await cacheService.set('key2', { data: 2 });

      await cacheService.clear();

      const result1 = await cacheService.get('key1');
      const result2 = await cacheService.get('key2');

      expect(result1).toBeNull();
      expect(result2).toBeNull();
    });

    it('should return cache statistics', () => {
      const stats = cacheService.getStats();

      expect(stats).toHaveProperty('memoryCacheSize');
      expect(stats).toHaveProperty('redisAvailable');
      expect(stats).toHaveProperty('entries');
      expect(typeof stats.memoryCacheSize).toBe('number');
      expect(typeof stats.redisAvailable).toBe('boolean');
    });
  });

  describe('Scheduler Service', () => {
    it('should return scheduler status', () => {
      const status = schedulerService.getStatus();

      expect(status).toHaveProperty('isRunning');
      expect(status).toHaveProperty('jobCount');
      expect(status).toHaveProperty('jobs');
      expect(Array.isArray(status.jobs)).toBe(true);
    });

    it('should have scheduled jobs', () => {
      const status = schedulerService.getStatus();

      // Should have at least the jobs we scheduled
      expect(status.jobCount).toBeGreaterThan(0);
    });

    it('should include expected job names', () => {
      const status = schedulerService.getStatus();
      const jobNames = status.jobs;

      expect(jobNames).toContain('weekly-creator-emails');
      expect(jobNames).toContain('weekly-admin-report');
      expect(jobNames).toContain('daily-churn-check');
    });
  });

  describe('WebSocket Alerts Service', () => {
    it('should return WebSocket status', () => {
      const status = websocketAlertsService.getStatus();

      expect(status).toHaveProperty('isRunning');
      expect(status).toHaveProperty('subscriberCount');
      expect(status).toHaveProperty('subscribers');
      expect(Array.isArray(status.subscribers)).toBe(true);
    });

    it('should track subscribers', () => {
      const status = websocketAlertsService.getStatus();

      expect(typeof status.subscriberCount).toBe('number');
      expect(status.subscriberCount).toBeGreaterThanOrEqual(0);
    });

    it('should return subscriber list', () => {
      const subscribers = websocketAlertsService.getSubscribers();

      expect(Array.isArray(subscribers)).toBe(true);
      subscribers.forEach((sub) => {
        expect(sub).toHaveProperty('userId');
        expect(sub).toHaveProperty('role');
      });
    });
  });

  describe('Integration: Cache + Scheduler', () => {
    it('should cache scheduler results', async () => {
      const schedulerStatus = schedulerService.getStatus();
      await cacheService.set('scheduler-status', schedulerStatus, 300);

      const cached = await cacheService.get('scheduler-status');
      expect(cached).toEqual(schedulerStatus);
    });
  });

  describe('Integration: Cache + WebSocket', () => {
    it('should cache WebSocket status', async () => {
      const wsStatus = websocketAlertsService.getStatus();
      await cacheService.set('websocket-status', wsStatus, 300);

      const cached = await cacheService.get('websocket-status');
      expect(cached).toEqual(wsStatus);
    });
  });

  describe('Performance & Cleanup', () => {
    it('should handle cleanup of expired entries', async () => {
      // Set an entry with very short TTL
      await cacheService.set('short-ttl', { data: 'test' }, 1);

      // Wait for expiration
      await new Promise((resolve) => setTimeout(resolve, 1100));

      // Cleanup should remove expired entries
      await cacheService.cleanup();

      const result = await cacheService.get('short-ttl');
      expect(result).toBeNull();
    });

    it('should handle concurrent cache operations', async () => {
      const promises = [];

      for (let i = 0; i < 10; i++) {
        promises.push(
          cacheService.set(`concurrent-${i}`, { id: i }, 3600)
        );
      }

      await Promise.all(promises);

      for (let i = 0; i < 10; i++) {
        const result = await cacheService.get(`concurrent-${i}`);
        expect(result).toEqual({ id: i });
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle cache errors gracefully', async () => {
      // Should not throw even if something goes wrong
      const result = await cacheService.get('any-key');
      expect(typeof result === 'object' || result === null).toBe(true);
    });

    it('should handle set errors gracefully', async () => {
      // Should not throw
      await expect(
        cacheService.set('error-test', { data: 'test' }, 3600)
      ).resolves.not.toThrow();
    });

    it('should handle delete errors gracefully', async () => {
      // Should not throw
      await expect(
        cacheService.delete('non-existent')
      ).resolves.not.toThrow();
    });
  });
});
