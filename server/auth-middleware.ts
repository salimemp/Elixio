import { Request, Response, NextFunction } from 'express';
import { TRPCError } from '@trpc/server';

/**
 * Authentication Middleware
 * Enforces auth wall across all routes except landing page and onboarding
 */

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',
  '/onboarding',
  '/api/oauth/callback',
  '/api/health',
  '/api/trpc/auth.me',
  '/api/trpc/auth.logout',
];

// Routes that require authentication
const PROTECTED_ROUTES = [
  '/dashboard',
  '/analytics',
  '/community',
  '/messages',
  '/wishlist',
  '/team',
  '/creator',
  '/admin',
  '/settings',
  '/profile',
  '/api/trpc',
];

/**
 * Check if route is public
 */
export function isPublicRoute(path: string): boolean {
  return PUBLIC_ROUTES.some((route) => {
    if (route === path) return true;
    if (route.endsWith('*')) {
      const prefix = route.slice(0, -1);
      return path.startsWith(prefix);
    }
    return false;
  });
}

/**
 * Check if route requires authentication
 */
export function isProtectedRoute(path: string): boolean {
  return PROTECTED_ROUTES.some((route) => {
    if (route === path) return true;
    if (route.endsWith('*')) {
      const prefix = route.slice(0, -1);
      return path.startsWith(prefix);
    }
    return path.startsWith(route);
  });
}

/**
 * Express middleware to enforce authentication
 */
export function authEnforcementMiddleware(
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) {
  const path = req.path;

  // Allow public routes
  if (isPublicRoute(path)) {
    return next();
  }

  // Check if route requires authentication
  if (isProtectedRoute(path)) {
    // Check if user is authenticated
    if (!req.user) {
      // For API routes, return 401
      if (path.startsWith('/api')) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      // For page routes, redirect to login
      const loginUrl = `/login?redirect=${encodeURIComponent(path)}`;
      return res.redirect(loginUrl);
    }

    // Check if email is verified
    if (req.user && !req.user.emailVerified) {
      // For API routes, return 403
      if (path.startsWith('/api')) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Email verification required',
        });
      }

      // For page routes, redirect to email verification
      const verifyUrl = `/verify-email?redirect=${encodeURIComponent(path)}`;
      return res.redirect(verifyUrl);
    }
  }

  next();
}

/**
 * tRPC middleware for protected procedures
 */
export function createProtectedMiddleware() {
  return async ({ ctx, next }: any) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    if (!ctx.user.emailVerified) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Email verification required',
      });
    }

    return next({ ctx });
  };
}

/**
 * Role-based access control middleware
 */
export function createRoleMiddleware(allowedRoles: string[]) {
  return async ({ ctx, next }: any) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    if (!allowedRoles.includes(ctx.user.role)) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Insufficient permissions',
      });
    }

    return next({ ctx });
  };
}

/**
 * Email verification middleware
 */
export function createEmailVerificationMiddleware() {
  return async ({ ctx, next }: any) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    if (!ctx.user.emailVerified) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Email verification required',
      });
    }

    return next({ ctx });
  };
}

/**
 * Creator-only middleware
 */
export function createCreatorMiddleware() {
  return async ({ ctx, next }: any) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    if (ctx.user.role !== 'creator' && ctx.user.role !== 'admin') {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Creator access required',
      });
    }

    return next({ ctx });
  };
}

/**
 * Admin-only middleware
 */
export function createAdminMiddleware() {
  return async ({ ctx, next }: any) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    if (ctx.user.role !== 'admin') {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Admin access required',
      });
    }

    return next({ ctx });
  };
}

/**
 * Buyer-only middleware
 */
export function createBuyerMiddleware() {
  return async ({ ctx, next }: any) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    if (ctx.user.role !== 'buyer' && ctx.user.role !== 'admin') {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Buyer access required',
      });
    }

    return next({ ctx });
  };
}
