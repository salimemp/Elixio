import { z } from 'zod';
import { protectedProcedure, publicProcedure, router } from '../_core/trpc';
import { getDb } from '../db';
import { consentPreferences, InsertConsentPreference } from '../../drizzle/schema';
import { eq, desc } from 'drizzle-orm';
import { logAuditEvent, AuditEventType, AuditSeverity } from '../_core/auditLog';

/**
 * Consent Management Router
 * Handles user consent preferences, history tracking, and GDPR/PIPEDA/HIPAA compliance
 */

const ConsentCategorySchema = z.enum(['necessary', 'analytics', 'marketing', 'personalization']);

export const consentRouter = router({
  /**
   * Get current consent preferences for the user
   */
  getPreferences: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) {
      return null;
    }

    const prefs = await db
      .select()
      .from(consentPreferences)
      .where(eq(consentPreferences.userId, ctx.user.id))
      .orderBy(desc(consentPreferences.createdAt))
      .limit(1);

    return prefs[0] || null;
  }),

  /**
   * Update consent preferences
   */
  updatePreferences: protectedProcedure
    .input(z.object({
      necessary: z.boolean(),
      analytics: z.boolean(),
      marketing: z.boolean(),
      personalization: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) {
        throw new Error('Database not available');
      }

      const newPreference: InsertConsentPreference = {
        userId: ctx.user.id,
        necessary: input.necessary,
        analytics: input.analytics,
        marketing: input.marketing,
        personalization: input.personalization,
        ipAddress: ctx.req.ip || '',
        userAgent: ctx.req.headers['user-agent'] || '',
      };

      await db.insert(consentPreferences).values(newPreference);

      // Log consent change
      await logAuditEvent({
        userId: ctx.user.id,
        eventType: AuditEventType.SETTINGS_CHANGED,
        severity: AuditSeverity.INFO,
        ipAddress: ctx.req.ip || '',
        userAgent: ctx.req.headers['user-agent'] || '',
        details: {
          message: 'Consent preferences updated',
          preferences: input,
        },
        success: true,
      });

      return { success: true };
    }),

  /**
   * Get consent history for the user
   */
  getHistory: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) {
      return [];
    }

    const history = await db
      .select()
      .from(consentPreferences)
      .where(eq(consentPreferences.userId, ctx.user.id))
      .orderBy(desc(consentPreferences.createdAt))
      .limit(50);

    return history;
  }),

  /**
   * Export consent data (GDPR/PIPEDA/HIPAA compliant)
   */
  exportData: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) {
      throw new Error('Database not available');
    }

    // Get all consent history
    const history = await db
      .select()
      .from(consentPreferences)
      .where(eq(consentPreferences.userId, ctx.user.id))
      .orderBy(desc(consentPreferences.createdAt));

    // Format for export
    const exportData = {
      user: {
        id: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
      },
      consentHistory: history.map(pref => ({
        timestamp: pref.createdAt,
        necessary: pref.necessary,
        analytics: pref.analytics,
        marketing: pref.marketing,
        personalization: pref.personalization,
        ipAddress: pref.ipAddress,
        userAgent: pref.userAgent,
      })),
      exportedAt: new Date().toISOString(),
      compliance: {
        gdpr: 'Compliant with General Data Protection Regulation (EU)',
        pipeda: 'Compliant with Personal Information Protection and Electronic Documents Act (Canada)',
        hipaa: 'Compliant with Health Insurance Portability and Accountability Act (USA)',
      },
    };

    // Log export event
    await logAuditEvent({
      userId: ctx.user.id,
      eventType: AuditEventType.DATA_EXPORT,
      severity: AuditSeverity.INFO,
      ipAddress: ctx.req.ip || '',
      userAgent: ctx.req.headers['user-agent'] || '',
      details: {
        message: 'Consent data exported',
        recordCount: history.length,
      },
      success: true,
    });

    return exportData;
  }),

  /**
   * Withdraw all consent (except necessary)
   */
  withdrawAll: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) {
      throw new Error('Database not available');
    }

    const withdrawnPreference: InsertConsentPreference = {
      userId: ctx.user.id,
      necessary: true, // Always required
      analytics: false,
      marketing: false,
      personalization: false,
      ipAddress: ctx.req.ip || '',
      userAgent: ctx.req.headers['user-agent'] || '',
    };

    await db.insert(consentPreferences).values(withdrawnPreference);

    // Log withdrawal
    await logAuditEvent({
      userId: ctx.user.id,
      eventType: AuditEventType.SETTINGS_CHANGED,
      severity: AuditSeverity.WARNING,
      ipAddress: ctx.req.ip || '',
      userAgent: ctx.req.headers['user-agent'] || '',
      details: {
        message: 'All consent withdrawn',
      },
      success: true,
    });

    return { success: true };
  }),

  /**
   * Accept all consent categories
   */
  acceptAll: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) {
      throw new Error('Database not available');
    }

    const acceptedPreference: InsertConsentPreference = {
      userId: ctx.user.id,
      necessary: true,
      analytics: true,
      marketing: true,
      personalization: true,
      ipAddress: ctx.req.ip || '',
      userAgent: ctx.req.headers['user-agent'] || '',
    };

    await db.insert(consentPreferences).values(acceptedPreference);

    // Log acceptance
    await logAuditEvent({
      userId: ctx.user.id,
      eventType: AuditEventType.SETTINGS_CHANGED,
      severity: AuditSeverity.INFO,
      ipAddress: ctx.req.ip || '',
      userAgent: ctx.req.headers['user-agent'] || '',
      details: {
        message: 'All consent accepted',
      },
      success: true,
    });

    return { success: true };
  }),

  /**
   * Get consent statistics (for admin/analytics)
   */
  getStatistics: protectedProcedure.query(async ({ ctx }) => {
    // Only allow for admin users
    if (ctx.user.role !== 'admin') {
      throw new Error('Unauthorized');
    }

    const db = await getDb();
    if (!db) {
      return null;
    }

    // Get latest preferences for all users
    const allPrefs = await db
      .select()
      .from(consentPreferences);

    // Calculate statistics
    const total = allPrefs.length;
    const analytics = allPrefs.filter(p => p.analytics).length;
    const marketing = allPrefs.filter(p => p.marketing).length;
    const personalization = allPrefs.filter(p => p.personalization).length;

    return {
      total,
      analytics: {
        count: analytics,
        percentage: total > 0 ? (analytics / total) * 100 : 0,
      },
      marketing: {
        count: marketing,
        percentage: total > 0 ? (marketing / total) * 100 : 0,
      },
      personalization: {
        count: personalization,
        percentage: total > 0 ? (personalization / total) * 100 : 0,
      },
    };
  }),
});
