import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { getUserSessions, revokeSession, revokeAllOtherSessions } from '../_core/sessionManager';
import { logAuditEvent, AuditEventType, AuditSeverity } from '../_core/auditLog';

/**
 * Session Management Router
 * Handles user session viewing and revocation
 */

export const sessionsRouter = router({
  /**
   * Get all active sessions for the current user
   */
  getUserSessions: protectedProcedure.query(async ({ ctx }) => {
    const sessions = await getUserSessions(ctx.user.id);
    
    // Don't expose full session tokens to client
    return sessions.map(session => ({
      id: session.id,
      deviceInfo: session.deviceInfo,
      ipAddress: session.ipAddress,
      location: session.location,
      lastActivity: session.lastActivity,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
      // Partial token for identification (last 8 chars)
      tokenPreview: session.sessionToken.slice(-8),
    }));
  }),

  /**
   * Revoke a specific session
   */
  revokeSession: protectedProcedure
    .input(z.object({
      sessionId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Get the session to revoke
      const userSessions = await getUserSessions(ctx.user.id);
      const sessionToRevoke = userSessions.find(s => s.id === input.sessionId);
      
      if (!sessionToRevoke) {
        throw new Error('Session not found');
      }
      
      const success = await revokeSession(sessionToRevoke.sessionToken, ctx.user.id);
      
      if (success) {
        await logAuditEvent({
          userId: ctx.user.id,
          eventType: AuditEventType.LOGOUT,
          severity: AuditSeverity.INFO,
          ipAddress: sessionToRevoke.ipAddress || '',
          userAgent: sessionToRevoke.userAgent || '',
          details: { message: `Revoked session from ${sessionToRevoke.deviceInfo} at ${sessionToRevoke.location}` },
          success: true,
        });
      }
      
      return { success };
    }),

  /**
   * Revoke all other sessions (keep current session only)
   */
  revokeAllOtherSessions: protectedProcedure.mutation(async ({ ctx }) => {
    // Get current session token from cookie or header
    const currentSessionToken = ctx.req.cookies?.sessionToken || '';
    
    const revokedCount = await revokeAllOtherSessions(currentSessionToken, ctx.user.id);
    
    await logAuditEvent({
      userId: ctx.user.id,
      eventType: AuditEventType.LOGOUT,
      severity: AuditSeverity.WARNING,
      ipAddress: ctx.req.ip || '',
      userAgent: ctx.req.headers['user-agent'] || '',
      details: { message: `Revoked ${revokedCount} other sessions` },
      success: true,
    });
    
    return { revokedCount };
  }),
});
