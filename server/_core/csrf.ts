import crypto from 'crypto';

/**
 * CSRF Protection Module
 * Generates and validates CSRF tokens for state-changing operations
 */

const tokenStore = new Map<string, { token: string; expiresAt: number }>();

// Clean up expired tokens every 5 minutes
setInterval(() => {
  const now = Date.now();
  const keysToDelete: string[] = [];
  tokenStore.forEach((value, key) => {
    if (value.expiresAt < now) {
      keysToDelete.push(key);
    }
  });
  keysToDelete.forEach(key => tokenStore.delete(key));
}, 5 * 60 * 1000);

/**
 * Generate CSRF token for a session
 */
export function generateCSRFToken(sessionId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + 60 * 60 * 1000; // 1 hour
  
  tokenStore.set(sessionId, { token, expiresAt });
  
  return token;
}

/**
 * Validate CSRF token
 */
export function validateCSRFToken(sessionId: string, token: string): boolean {
  const stored = tokenStore.get(sessionId);
  
  if (!stored) {
    return false;
  }
  
  if (stored.expiresAt < Date.now()) {
    tokenStore.delete(sessionId);
    return false;
  }
  
  return stored.token === token;
}

/**
 * Rotate CSRF token (generate new one after successful validation)
 */
export function rotateCSRFToken(sessionId: string): string {
  tokenStore.delete(sessionId);
  return generateCSRFToken(sessionId);
}

/**
 * Get CSRF token for session (or generate if doesn't exist)
 */
export function getCSRFToken(sessionId: string): string {
  const stored = tokenStore.get(sessionId);
  
  if (stored && stored.expiresAt > Date.now()) {
    return stored.token;
  }
  
  return generateCSRFToken(sessionId);
}

/**
 * Clear CSRF token for session
 */
export function clearCSRFToken(sessionId: string): void {
  tokenStore.delete(sessionId);
}
