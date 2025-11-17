import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { getDb } from '../db';
import { users } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';
import {
  generateMFASecret,
  generateMFAQRCode,
  verifyMFAToken,
  validateMFASetup,
  generateBackupCodes,
  hashBackupCode,
} from '../_core/mfa';
import { createAuditLog, AuditEventType, AuditSeverity } from '../_core/auditLog';

/**
 * MFA router for multi-factor authentication management
 */
export const mfaRouter = router({
  /**
   * Get MFA status for current user
   */
  getStatus: protectedProcedure.query(async ({ ctx }) => {
    return {
      mfaEnabled: ctx.user.mfaEnabled || false,
      hasSecret: !!ctx.user.mfaSecret,
    };
  }),

  /**
   * Initialize MFA setup - generates secret and QR code
   */
  setupInit: protectedProcedure.mutation(async ({ ctx }) => {
    const { secret, encryptedSecret, otpauthUrl } = generateMFASecret(
      ctx.user.email || ctx.user.name || 'user'
    );

    // Generate QR code
    const qrCode = await generateMFAQRCode(otpauthUrl);

    // Store encrypted secret temporarily (will be confirmed after verification)
    const db = await getDb();
    if (db) {
      await db
        .update(users)
        .set({ mfaSecret: encryptedSecret })
        .where(eq(users.id, ctx.user.id));
    }

    createAuditLog(ctx.req, AuditEventType.MFA_ENABLED, AuditSeverity.INFO, {
      success: true,
      action: 'MFA setup initiated',
    });

    return {
      secret, // Plain secret for manual entry
      qrCode, // QR code data URL
      otpauthUrl,
    };
  }),

  /**
   * Verify and complete MFA setup
   */
  setupComplete: protectedProcedure
    .input(
      z.object({
        token: z.string().length(6),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) {
        throw new Error('Database not available');
      }

      // Get user's MFA secret
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, ctx.user.id))
        .limit(1);

      if (!user || !user.mfaSecret) {
        throw new Error('MFA setup not initiated');
      }

      // Verify token
      const isValid = verifyMFAToken(user.mfaSecret, input.token);

      if (!isValid) {
        createAuditLog(ctx.req, AuditEventType.MFA_VERIFY_FAILURE, AuditSeverity.WARNING, {
          success: false,
          action: 'MFA setup verification failed',
        });
        
        throw new Error('Invalid verification code');
      }

      // Enable MFA
      await db
        .update(users)
        .set({ mfaEnabled: true })
        .where(eq(users.id, ctx.user.id));

      // Generate backup codes
      const backupCodes = generateBackupCodes(10);

      createAuditLog(ctx.req, AuditEventType.MFA_ENABLED, AuditSeverity.INFO, {
        success: true,
        action: 'MFA setup completed',
      });

      return {
        success: true,
        backupCodes, // Return backup codes (user should save these)
      };
    }),

  /**
   * Verify MFA token during login or sensitive operations
   */
  verify: protectedProcedure
    .input(
      z.object({
        token: z.string().length(6),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.mfaSecret) {
        throw new Error('MFA not enabled');
      }

      const isValid = verifyMFAToken(ctx.user.mfaSecret, input.token);

      if (!isValid) {
        createAuditLog(ctx.req, AuditEventType.MFA_VERIFY_FAILURE, AuditSeverity.WARNING, {
          success: false,
          action: 'MFA verification failed',
        });
        
        throw new Error('Invalid verification code');
      }

      createAuditLog(ctx.req, AuditEventType.MFA_VERIFY_SUCCESS, AuditSeverity.INFO, {
        success: true,
        action: 'MFA verification successful',
      });

      return {
        success: true,
        verified: true,
      };
    }),

  /**
   * Disable MFA (requires current token verification)
   */
  disable: protectedProcedure
    .input(
      z.object({
        token: z.string().length(6),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) {
        throw new Error('Database not available');
      }

      if (!ctx.user.mfaSecret) {
        throw new Error('MFA not enabled');
      }

      // Verify token before disabling
      const isValid = verifyMFAToken(ctx.user.mfaSecret, input.token);

      if (!isValid) {
        createAuditLog(ctx.req, AuditEventType.MFA_VERIFY_FAILURE, AuditSeverity.WARNING, {
          success: false,
          action: 'MFA disable verification failed',
        });
        
        throw new Error('Invalid verification code');
      }

      // Disable MFA
      await db
        .update(users)
        .set({
          mfaEnabled: false,
          mfaSecret: null,
        })
        .where(eq(users.id, ctx.user.id));

      createAuditLog(ctx.req, AuditEventType.MFA_DISABLED, AuditSeverity.INFO, {
        success: true,
        action: 'MFA disabled',
      });

      return {
        success: true,
      };
    }),

  /**
   * Generate new backup codes (requires MFA verification)
   */
  regenerateBackupCodes: protectedProcedure
    .input(
      z.object({
        token: z.string().length(6),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.mfaSecret) {
        throw new Error('MFA not enabled');
      }

      // Verify token
      const isValid = verifyMFAToken(ctx.user.mfaSecret, input.token);

      if (!isValid) {
        throw new Error('Invalid verification code');
      }

      // Generate new backup codes
      const backupCodes = generateBackupCodes(10);

      createAuditLog(ctx.req, AuditEventType.ADMIN_ACTION, AuditSeverity.INFO, {
        success: true,
        action: 'MFA backup codes regenerated',
      });

      return {
        success: true,
        backupCodes,
      };
    }),
});
