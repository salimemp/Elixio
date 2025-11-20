import { Request } from 'express';
import { UAParser } from 'ua-parser-js';
import geoip from 'geoip-lite';
import crypto from 'crypto';
import { getDb } from '../db';
import { sessions, InsertSession } from '../../drizzle/schema';
import { eq, and } from 'drizzle-orm';

/**
 * Session Management Module
 * Handles session creation, tracking, and revocation
 */

export interface SessionInfo {
  deviceInfo: string;
  ipAddress: string;
  location: string;
  userAgent: string;
}

/**
 * Extract device and location information from request
 */
export function extractSessionInfo(req: Request): SessionInfo {
  const userAgent = req.headers['user-agent'] || '';
  const parser = new UAParser(userAgent);
  const result = parser.getResult();
  
  // Get IP address (handle proxies)
  const ipAddress = (
    req.headers['x-forwarded-for'] as string ||
    req.headers['x-real-ip'] as string ||
    req.socket.remoteAddress ||
    ''
  ).split(',')[0].trim();
  
  // Get geolocation from IP
  const geo = geoip.lookup(ipAddress);
  const location = geo 
    ? `${geo.city || 'Unknown'}, ${geo.country || 'Unknown'}`
    : 'Unknown Location';
  
  // Format device info
  const deviceInfo = `${result.browser.name || 'Unknown Browser'} on ${result.os.name || 'Unknown OS'}`;
  
  return {
    deviceInfo,
    ipAddress,
    location,
    userAgent,
  };
}

/**
 * Create a new session for a user
 */
export async function createSession(userId: number, req: Request): Promise<string> {
  const db = await getDb();
  if (!db) {
    throw new Error('Database not available');
  }
  
  const sessionToken = crypto.randomBytes(32).toString('hex');
  const sessionInfo = extractSessionInfo(req);
  
  // Session expires in 30 days
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);
  
  const newSession: InsertSession = {
    userId,
    sessionToken,
    deviceInfo: sessionInfo.deviceInfo,
    ipAddress: sessionInfo.ipAddress,
    location: sessionInfo.location,
    userAgent: sessionInfo.userAgent,
    isActive: true,
    expiresAt,
  };
  
  await db.insert(sessions).values(newSession);
  
  return sessionToken;
}

/**
 * Get all active sessions for a user
 */
export async function getUserSessions(userId: number) {
  const db = await getDb();
  if (!db) {
    return [];
  }
  
  const now = new Date();
  const userSessions = await db
    .select()
    .from(sessions)
    .where(
      and(
        eq(sessions.userId, userId),
        eq(sessions.isActive, true)
      )
    );
  
  // Filter out expired sessions
  return userSessions.filter(session => new Date(session.expiresAt) > now);
}

/**
 * Revoke a specific session
 */
export async function revokeSession(sessionToken: string, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    return false;
  }
  
  const result = await db
    .update(sessions)
    .set({ isActive: false })
    .where(
      and(
        eq(sessions.sessionToken, sessionToken),
        eq(sessions.userId, userId)
      )
    );
  
  return true;
}

/**
 * Revoke all sessions except the current one
 */
export async function revokeAllOtherSessions(currentSessionToken: string, userId: number): Promise<number> {
  const db = await getDb();
  if (!db) {
    return 0;
  }
  
  // Get all active sessions except current
  const allSessions = await getUserSessions(userId);
  const sessionsToRevoke = allSessions.filter(s => s.sessionToken !== currentSessionToken);
  
  // Revoke each session
  for (const session of sessionsToRevoke) {
    await revokeSession(session.sessionToken, userId);
  }
  
  return sessionsToRevoke.length;
}

/**
 * Update session activity timestamp
 */
export async function updateSessionActivity(sessionToken: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    return;
  }
  
  await db
    .update(sessions)
    .set({ lastActivity: new Date() })
    .where(eq(sessions.sessionToken, sessionToken));
}

/**
 * Clean up expired sessions (run periodically)
 */
export async function cleanupExpiredSessions(): Promise<number> {
  const db = await getDb();
  if (!db) {
    return 0;
  }
  
  const now = new Date();
  const expiredSessions = await db
    .select()
    .from(sessions)
    .where(eq(sessions.isActive, true));
  
  const toDeactivate = expiredSessions.filter(s => new Date(s.expiresAt) <= now);
  
  for (const session of toDeactivate) {
    await db
      .update(sessions)
      .set({ isActive: false })
      .where(eq(sessions.id, session.id));
  }
  
  return toDeactivate.length;
}

// Run cleanup every hour
setInterval(() => {
  cleanupExpiredSessions().catch(console.error);
}, 60 * 60 * 1000);
