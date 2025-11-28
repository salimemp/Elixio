/**
 * Cache Service
 * Provides Redis-based caching for frequently accessed analytics data
 * Falls back to in-memory cache if Redis is unavailable
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live in seconds
}

class CacheService {
  private memoryCache: Map<string, CacheEntry<any>> = new Map();
  private redisClient: any = null;
  private isRedisAvailable = false;
  private cachePrefix = 'elixio:';

  /**
   * Initialize cache service
   */
  async initialize(): Promise<void> {
    try {
      // Try to connect to Redis if available
      if (process.env.REDIS_URL) {
        try {
          // Redis client initialization would go here
          // For now, we'll use in-memory cache as fallback
          console.log('[Cache] Redis not configured, using in-memory cache');
        } catch (error) {
          console.warn('[Cache] Redis connection failed, using in-memory cache:', error);
        }
      }

      console.log('[Cache] ✅ Cache service initialized');
    } catch (error) {
      console.error('[Cache] Failed to initialize:', error);
    }
  }

  /**
   * Get cached value
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const fullKey = this.cachePrefix + key;

      // Try Redis first
      if (this.isRedisAvailable && this.redisClient) {
        try {
          const value = await this.redisClient.get(fullKey);
          if (value) {
            console.log(`[Cache] Hit (Redis): ${key}`);
            return JSON.parse(value);
          }
        } catch (error) {
          console.warn(`[Cache] Redis get failed for ${key}:`, error);
        }
      }

      // Fall back to memory cache
      const entry = this.memoryCache.get(fullKey);
      if (entry) {
        // Check if expired
        const age = (Date.now() - entry.timestamp) / 1000;
        if (age < entry.ttl) {
          console.log(`[Cache] Hit (Memory): ${key}`);
          return entry.data;
        } else {
          // Remove expired entry
          this.memoryCache.delete(fullKey);
        }
      }

      console.log(`[Cache] Miss: ${key}`);
      return null;
    } catch (error) {
      console.error(`[Cache] Error getting ${key}:`, error);
      return null;
    }
  }

  /**
   * Set cached value
   */
  async set<T>(key: string, value: T, ttlSeconds: number = 3600): Promise<void> {
    try {
      const fullKey = this.cachePrefix + key;

      // Set in Redis if available
      if (this.isRedisAvailable && this.redisClient) {
        try {
          await this.redisClient.setex(
            fullKey,
            ttlSeconds,
            JSON.stringify(value)
          );
          console.log(`[Cache] Set (Redis): ${key} (TTL: ${ttlSeconds}s)`);
        } catch (error) {
          console.warn(`[Cache] Redis set failed for ${key}:`, error);
        }
      }

      // Always set in memory cache as fallback
      this.memoryCache.set(fullKey, {
        data: value,
        timestamp: Date.now(),
        ttl: ttlSeconds,
      });

      console.log(`[Cache] Set (Memory): ${key} (TTL: ${ttlSeconds}s)`);
    } catch (error) {
      console.error(`[Cache] Error setting ${key}:`, error);
    }
  }

  /**
   * Delete cached value
   */
  async delete(key: string): Promise<void> {
    try {
      const fullKey = this.cachePrefix + key;

      // Delete from Redis if available
      if (this.isRedisAvailable && this.redisClient) {
        try {
          await this.redisClient.del(fullKey);
        } catch (error) {
          console.warn(`[Cache] Redis delete failed for ${key}:`, error);
        }
      }

      // Delete from memory cache
      this.memoryCache.delete(fullKey);
      console.log(`[Cache] Deleted: ${key}`);
    } catch (error) {
      console.error(`[Cache] Error deleting ${key}:`, error);
    }
  }

  /**
   * Clear all cached values
   */
  async clear(): Promise<void> {
    try {
      // Clear Redis if available
      if (this.isRedisAvailable && this.redisClient) {
        try {
          const keys = await this.redisClient.keys(this.cachePrefix + '*');
          if (keys.length > 0) {
            await this.redisClient.del(...keys);
          }
        } catch (error) {
          console.warn('[Cache] Redis clear failed:', error);
        }
      }

      // Clear memory cache
      this.memoryCache.clear();
      console.log('[Cache] Cache cleared');
    } catch (error) {
      console.error('[Cache] Error clearing cache:', error);
    }
  }

  /**
   * Get or set cached value (cache-aside pattern)
   */
  async getOrSet<T>(
    key: string,
    fetchFn: () => Promise<T>,
    ttlSeconds: number = 3600
  ): Promise<T> {
    try {
      // Try to get from cache
      const cached = await this.get<T>(key);
      if (cached !== null) {
        return cached;
      }

      // Not in cache, fetch the value
      console.log(`[Cache] Fetching: ${key}`);
      const value = await fetchFn();

      // Store in cache
      await this.set(key, value, ttlSeconds);

      return value;
    } catch (error) {
      console.error(`[Cache] Error in getOrSet for ${key}:`, error);
      throw error;
    }
  }

  /**
   * Cache analytics metrics
   */
  async cacheAnalyticsMetrics(
    type: 'feedback' | 'moderation' | 'creator',
    data: any,
    ttlSeconds: number = 1800 // 30 minutes
  ): Promise<void> {
    try {
      const key = `analytics:${type}:${Date.now()}`;
      await this.set(key, data, ttlSeconds);
      console.log(`[Cache] Cached analytics metrics: ${type}`);
    } catch (error) {
      console.error(`[Cache] Error caching analytics metrics:`, error);
    }
  }

  /**
   * Cache top creators
   */
  async cacheTopCreators(data: any[], ttlSeconds: number = 3600): Promise<void> {
    try {
      await this.set('top-creators', data, ttlSeconds);
      console.log('[Cache] Cached top creators');
    } catch (error) {
      console.error('[Cache] Error caching top creators:', error);
    }
  }

  /**
   * Get cached top creators
   */
  async getTopCreators(): Promise<any[] | null> {
    return this.get('top-creators');
  }

  /**
   * Cache churn risk creators
   */
  async cacheChurnRiskCreators(data: any[], ttlSeconds: number = 3600): Promise<void> {
    try {
      await this.set('churn-risk-creators', data, ttlSeconds);
      console.log('[Cache] Cached churn risk creators');
    } catch (error) {
      console.error('[Cache] Error caching churn risk creators:', error);
    }
  }

  /**
   * Get cached churn risk creators
   */
  async getChurnRiskCreators(): Promise<any[] | null> {
    return this.get('churn-risk-creators');
  }

  /**
   * Cache feedback metrics
   */
  async cacheFeedbackMetrics(data: any, ttlSeconds: number = 1800): Promise<void> {
    try {
      await this.set('feedback-metrics', data, ttlSeconds);
      console.log('[Cache] Cached feedback metrics');
    } catch (error) {
      console.error('[Cache] Error caching feedback metrics:', error);
    }
  }

  /**
   * Get cached feedback metrics
   */
  async getFeedbackMetrics(): Promise<any | null> {
    return this.get('feedback-metrics');
  }

  /**
   * Invalidate analytics cache
   */
  async invalidateAnalyticsCache(): Promise<void> {
    try {
      await this.delete('top-creators');
      await this.delete('churn-risk-creators');
      await this.delete('feedback-metrics');
      console.log('[Cache] Invalidated analytics cache');
    } catch (error) {
      console.error('[Cache] Error invalidating analytics cache:', error);
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    memoryCacheSize: number;
    redisAvailable: boolean;
    entries: number;
  } {
    return {
      memoryCacheSize: this.memoryCache.size,
      redisAvailable: this.isRedisAvailable,
      entries: this.memoryCache.size,
    };
  }

  /**
   * Clean up expired entries
   */
  async cleanup(): Promise<void> {
    try {
      const now = Date.now();
      let cleaned = 0;

      for (const [key, entry] of this.memoryCache.entries()) {
        const age = (now - entry.timestamp) / 1000;
        if (age > entry.ttl) {
          this.memoryCache.delete(key);
          cleaned++;
        }
      }

      if (cleaned > 0) {
        console.log(`[Cache] Cleaned up ${cleaned} expired entries`);
      }
    } catch (error) {
      console.error('[Cache] Error during cleanup:', error);
    }
  }
}

// Export singleton instance
export const cacheService = new CacheService();

/**
 * Initialize cache service
 */
export async function initializeCache(): Promise<void> {
  await cacheService.initialize();
}
