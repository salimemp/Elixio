import rateLimit from 'express-rate-limit';
import { RateLimiterMemory, RateLimiterRes } from 'rate-limiter-flexible';
import { Request, Response, NextFunction } from 'express';

/**
 * Military-grade rate limiting with multiple strategies
 */

// General API rate limiter (100 requests per 15 minutes per IP)
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for health check endpoints
    return req.path === '/health' || req.path === '/api/health';
  },
});

// Strict rate limiter for authentication endpoints (5 attempts per 15 minutes)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many login attempts, please try again after 15 minutes.',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful logins
});

// Payment/purchase rate limiter (10 purchases per hour)
export const purchaseLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: 'Too many purchase attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Advanced rate limiter using rate-limiter-flexible for more control
const rateLimiterMemory = new RateLimiterMemory({
  points: 50, // Number of points
  duration: 60, // Per 60 seconds
  blockDuration: 60 * 15, // Block for 15 minutes if consumed more than points
});

/**
 * Advanced rate limiting middleware with user-based tracking
 */
export const advancedRateLimiter = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Use user ID if authenticated, otherwise use IP
    const key = (req as any).user?.id?.toString() || req.ip || 'unknown';
    
    await rateLimiterMemory.consume(key, 1);
    next();
  } catch (rejRes) {
    const error = rejRes as RateLimiterRes;
    const retryAfter = Math.ceil(error.msBeforeNext / 1000);
    
    res.set('Retry-After', String(retryAfter));
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Rate limit exceeded. Please try again later.',
      retryAfter,
    });
  }
};

// Brute force protection for specific endpoints
const bruteForceProtection = new RateLimiterMemory({
  points: 3, // 3 attempts
  duration: 60 * 30, // Per 30 minutes
  blockDuration: 60 * 60 * 2, // Block for 2 hours
});

/**
 * Brute force protection middleware
 * Use this for sensitive endpoints like password reset, account deletion
 */
export const bruteForceLimiter = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const key = `brute_${req.ip}_${req.path}`;
    await bruteForceProtection.consume(key, 1);
    next();
  } catch (rejRes) {
    const error = rejRes as RateLimiterRes;
    const retryAfter = Math.ceil(error.msBeforeNext / 1000);
    
    res.set('Retry-After', String(retryAfter));
    res.status(429).json({
      error: 'Too Many Attempts',
      message: 'Too many failed attempts. Your access has been temporarily blocked.',
      retryAfter,
      blockedUntil: new Date(Date.now() + error.msBeforeNext).toISOString(),
    });
  }
};

// Per-user rate limiter for expensive operations
const expensiveOperationLimiter = new RateLimiterMemory({
  points: 5, // 5 operations
  duration: 60 * 60, // Per hour
  blockDuration: 60 * 60, // Block for 1 hour
});

/**
 * Rate limiter for expensive operations (file uploads, AI processing, etc.)
 */
export const expensiveOpLimiter = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const key = `expensive_${userId}`;
    await expensiveOperationLimiter.consume(key, 1);
    next();
  } catch (rejRes) {
    const error = rejRes as RateLimiterRes;
    const retryAfter = Math.ceil(error.msBeforeNext / 1000);
    
    res.status(429).json({
      error: 'Operation Limit Reached',
      message: 'You have reached the limit for this operation. Please try again later.',
      retryAfter,
    });
  }
};

/**
 * Dynamic rate limiter based on user role
 */
export const dynamicRateLimiter = (
  adminPoints: number = 1000,
  userPoints: number = 100,
  guestPoints: number = 20
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    const role = user?.role || 'guest';
    
    let points = guestPoints;
    if (role === 'admin') points = adminPoints;
    else if (role === 'user') points = userPoints;
    
    const limiter = new RateLimiterMemory({
      points,
      duration: 60,
      blockDuration: 60 * 5,
    });
    
    try {
      const key = user?.id?.toString() || req.ip || 'unknown';
      await limiter.consume(key, 1);
      next();
    } catch (rejRes) {
      const error = rejRes as RateLimiterRes;
      res.status(429).json({
        error: 'Rate Limit Exceeded',
        message: `Rate limit exceeded for ${role} role.`,
        retryAfter: Math.ceil(error.msBeforeNext / 1000),
      });
    }
  };
};
