import { Request, Response, NextFunction } from 'express';

/**
 * Rate Limiting and DDoS Protection System
 * Implements multiple strategies to prevent abuse and DDoS attacks
 */

export interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Max requests per window
  message: string;
  statusCode: number;
  keyGenerator?: (req: Request) => string;
  skip?: (req: Request) => boolean;
  onLimitReached?: (req: Request, res: Response) => void;
}

export interface RateLimitStore {
  get(key: string): Promise<number>;
  set(key: string, value: number, windowMs: number): Promise<void>;
  increment(key: string): Promise<number>;
  reset(key: string): Promise<void>;
}

/**
 * In-memory rate limit store (for development)
 */
export class InMemoryRateLimitStore implements RateLimitStore {
  private store: Map<string, { count: number; resetTime: number }> = new Map();

  async get(key: string): Promise<number> {
    const entry = this.store.get(key);
    if (!entry) return 0;
    if (Date.now() > entry.resetTime) {
      this.store.delete(key);
      return 0;
    }
    return entry.count;
  }

  async set(key: string, value: number, windowMs: number): Promise<void> {
    this.store.set(key, {
      count: value,
      resetTime: Date.now() + windowMs,
    });
  }

  async increment(key: string): Promise<number> {
    const entry = this.store.get(key);
    if (!entry || Date.now() > entry.resetTime) {
      this.store.set(key, { count: 1, resetTime: Date.now() + 60000 });
      return 1;
    }
    entry.count++;
    return entry.count;
  }

  async reset(key: string): Promise<void> {
    this.store.delete(key);
  }
}

/**
 * Redis rate limit store (for production)
 */
export class RedisRateLimitStore implements RateLimitStore {
  constructor(private redis: any) {}

  async get(key: string): Promise<number> {
    const value = await this.redis.get(key);
    return value ? parseInt(value, 10) : 0;
  }

  async set(key: string, value: number, windowMs: number): Promise<void> {
    await this.redis.setex(key, Math.ceil(windowMs / 1000), value);
  }

  async increment(key: string): Promise<number> {
    const value = await this.redis.incr(key);
    if (value === 1) {
      await this.redis.expire(key, 60);
    }
    return value;
  }

  async reset(key: string): Promise<void> {
    await this.redis.del(key);
  }
}

/**
 * Default rate limit configurations
 */
export const RATE_LIMIT_PRESETS = {
  // Strict limits for authentication endpoints
  AUTH: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5, // 5 requests per 15 minutes
  },
  // Moderate limits for API endpoints
  API: {
    windowMs: 1 * 60 * 1000, // 1 minute
    maxRequests: 60, // 60 requests per minute
  },
  // Relaxed limits for public endpoints
  PUBLIC: {
    windowMs: 1 * 60 * 1000, // 1 minute
    maxRequests: 100, // 100 requests per minute
  },
  // Very strict limits for search to prevent enumeration
  SEARCH: {
    windowMs: 1 * 60 * 1000, // 1 minute
    maxRequests: 30, // 30 requests per minute
  },
  // Strict limits for file uploads
  UPLOAD: {
    windowMs: 1 * 60 * 1000, // 1 minute
    maxRequests: 10, // 10 requests per minute
  },
};

/**
 * Create rate limiting middleware
 */
export function createRateLimiter(
  store: RateLimitStore,
  config: RateLimitConfig
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Skip if configured
    if (config.skip && config.skip(req)) {
      return next();
    }

    // Generate key (IP + endpoint by default)
    const key = config.keyGenerator
      ? config.keyGenerator(req)
      : `rate-limit:${req.ip}:${req.path}`;

    try {
      // Get current count
      const count = await store.increment(key);

      // Set headers
      res.setHeader('X-RateLimit-Limit', config.maxRequests);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, config.maxRequests - count));
      res.setHeader('X-RateLimit-Reset', new Date(Date.now() + config.windowMs).toISOString());

      // Check if limit exceeded
      if (count > config.maxRequests) {
        // Log suspicious activity
        console.warn(`Rate limit exceeded for ${key}: ${count}/${config.maxRequests}`);

        // Call callback if provided
        if (config.onLimitReached) {
          config.onLimitReached(req, res);
        }

        // Return error
        return res.status(config.statusCode).json({
          error: config.message,
          retryAfter: Math.ceil(config.windowMs / 1000),
        });
      }

      next();
    } catch (error) {
      console.error('Rate limiting error:', error);
      // Fail open on error
      next();
    }
  };
}

/**
 * DDoS Protection Middleware
 * Detects and blocks suspicious patterns
 */
export interface DDoSConfig {
  windowMs: number;
  maxRequests: number;
  blockDurationMs: number;
  suspiciousPatterns: {
    rapidRequests: boolean;
    largePayloads: boolean;
    invalidUserAgents: boolean;
    sqlInjection: boolean;
    pathTraversal: boolean;
  };
}

export class DDoSProtection {
  private blockedIps: Map<string, number> = new Map();
  private suspiciousActivity: Map<string, number> = new Map();

  constructor(
    private store: RateLimitStore,
    private config: DDoSConfig
  ) {
    // Cleanup blocked IPs periodically
    setInterval(() => this.cleanupBlockedIps(), 60000);
  }

  private cleanupBlockedIps(): void {
    const now = Date.now();
    const entriesToDelete: string[] = [];
    this.blockedIps.forEach((unblockTime, ip) => {
      if (now > unblockTime) {
        entriesToDelete.push(ip);
      }
    });
    entriesToDelete.forEach((ip) => this.blockedIps.delete(ip));
  }

  private isBlocked(ip: string): boolean {
    const unblockTime = this.blockedIps.get(ip);
    if (!unblockTime) return false;
    if (Date.now() > unblockTime) {
      this.blockedIps.delete(ip);
      return false;
    }
    return true;
  }

  private block(ip: string): void {
    this.blockedIps.set(ip, Date.now() + this.config.blockDurationMs);
    console.warn(`IP blocked for DDoS: ${ip}`);
  }

  private detectSuspiciousPattern(req: Request): boolean {
    const ip = req.ip || '';

    // Check for invalid user agents
    if (this.config.suspiciousPatterns.invalidUserAgents) {
      const userAgent = req.get('user-agent') || '';
      if (!userAgent || userAgent.length === 0) {
        return true;
      }
    }

    // Check for SQL injection patterns
    if (this.config.suspiciousPatterns.sqlInjection) {
      const sqlPattern = /('|(--)|;|\/\*|\*\/|xp_|sp_|exec|execute|select|insert|update|delete|drop|create|alter)/i;
      if (sqlPattern.test(req.url) || sqlPattern.test(JSON.stringify(req.body))) {
        return true;
      }
    }

    // Check for path traversal
    if (this.config.suspiciousPatterns.pathTraversal) {
      if (req.url.includes('..') || req.url.includes('//')) {
        return true;
      }
    }

    // Check for large payloads
    if (this.config.suspiciousPatterns.largePayloads) {
      const contentLength = parseInt(req.get('content-length') || '0', 10);
      if (contentLength > 10 * 1024 * 1024) {
        // 10MB limit
        return true;
      }
    }

    return false;
  }

  middleware() {
    return async (req: Request, res: Response, next: NextFunction) => {
      const ip = req.ip || '';

      // Check if IP is blocked
      if (this.isBlocked(ip)) {
        return res.status(429).json({
          error: 'Too many requests. Please try again later.',
        });
      }

      // Detect suspicious patterns
      if (this.detectSuspiciousPattern(req)) {
        this.suspiciousActivity.set(ip, (this.suspiciousActivity.get(ip) || 0) + 1);

        const suspiciousCount = this.suspiciousActivity.get(ip) || 0;
        if (suspiciousCount > 5) {
          this.block(ip);
          return res.status(403).json({
            error: 'Access denied due to suspicious activity.',
          });
        }

        console.warn(`Suspicious pattern detected from ${ip}: ${suspiciousCount} occurrences`);
      }

      next();
    };
  }
}

/**
 * Adaptive rate limiting based on server load
 */
export class AdaptiveRateLimiter {
  private baseLimit: number;
  private currentLimit: number;
  private cpuThreshold: number = 80;
  private memoryThreshold: number = 85;

  constructor(baseLimit: number) {
    this.baseLimit = baseLimit;
    this.currentLimit = baseLimit;

    // Adjust limits based on system load
    setInterval(() => this.adjustLimits(), 30000);
  }

  private adjustLimits(): void {
    const cpuUsage = process.cpuUsage();
    const memUsage = process.memoryUsage();

    // Calculate memory percentage
    const memPercent = (memUsage.heapUsed / memUsage.heapTotal) * 100;

    // Adjust limits based on load
    if (memPercent > this.memoryThreshold) {
      this.currentLimit = Math.max(1, Math.floor(this.baseLimit * 0.5));
      console.warn(`High memory usage (${memPercent.toFixed(2)}%). Reducing rate limit to ${this.currentLimit}`);
    } else if (memPercent > this.memoryThreshold * 0.8) {
      this.currentLimit = Math.floor(this.baseLimit * 0.75);
    } else {
      this.currentLimit = this.baseLimit;
    }
  }

  getCurrentLimit(): number {
    return this.currentLimit;
  }
}

/**
 * Request fingerprinting for bot detection
 */
export function generateRequestFingerprint(req: Request): string {
  const components = [
    req.ip,
    req.get('user-agent'),
    req.get('accept-language'),
    req.get('accept-encoding'),
  ];

  const fingerprint = components.filter(Boolean).join('|');
  const hash = require('crypto').createHash('sha256').update(fingerprint).digest('hex');
  return hash;
}

/**
 * Bot detection middleware
 */
export function botDetectionMiddleware(req: Request, res: Response, next: NextFunction) {
  const userAgent = req.get('user-agent') || '';
  const botPatterns = [
    /bot/i,
    /crawler/i,
    /spider/i,
    /scraper/i,
    /curl/i,
    /wget/i,
  ];

  const isBot = botPatterns.some((pattern) => pattern.test(userAgent));

  if (isBot) {
    req.headers['x-is-bot'] = 'true';
    console.info(`Bot detected: ${userAgent}`);
  }

  next();
}
