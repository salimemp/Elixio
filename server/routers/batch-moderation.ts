import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import {
  batchModerationActions,
  flaggedContent,
} from "../../drizzle/schema";
import { eq, inArray, desc } from "drizzle-orm";

/**
 * Batch moderation router for handling bulk content actions
 */
export const batchModerationRouter = router({
  /**
   * Create a batch moderation action
   */
  createBatchAction: protectedProcedure
    .input(
      z.object({
        contentIds: z.array(z.number()).min(1).max(1000),
        action: z.enum(["APPROVE", "REJECT"]),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Only admins can create batch actions
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can create batch moderation actions",
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        // Create batch action record
        const result = await db.insert(batchModerationActions).values({
          adminId: ctx.user.id,
          action: input.action,
          contentIds: JSON.stringify(input.contentIds),
          totalItems: input.contentIds.length,
          status: "PENDING",
          notes: input.notes,
        });

        return {
          success: true,
          batchId: result.insertId,
          totalItems: input.contentIds.length,
        };
      } catch (error) {
        console.error("Failed to create batch moderation action:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create batch moderation action",
        });
      }
    }),

  /**
   * Execute a batch moderation action
   */
  executeBatchAction: protectedProcedure
    .input(
      z.object({
        batchId: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Only admins can execute batch actions
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can execute batch moderation actions",
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        // Get batch action
        const batch = await db
          .select()
          .from(batchModerationActions)
          .where(eq(batchModerationActions.id, input.batchId))
          .limit(1);

        if (batch.length === 0) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Batch action not found",
          });
        }

        const batchAction = batch[0];
        const contentIds = JSON.parse(batchAction.contentIds) as number[];

        // Update batch status to PROCESSING
        await db
          .update(batchModerationActions)
          .set({ status: "PROCESSING" })
          .where(eq(batchModerationActions.id, input.batchId));

        try {
          // Apply action to all flagged content items
          const adminAction =
            batchAction.action === "APPROVE" ? "APPROVED" : "REJECTED";

          await db
            .update(flaggedContent)
            .set({
              adminAction: adminAction,
              reviewedBy: ctx.user.id,
              reviewedAt: new Date(),
            })
            .where(inArray(flaggedContent.id, contentIds));

          // Update batch status to COMPLETED
          await db
            .update(batchModerationActions)
            .set({
              status: "COMPLETED",
              processedItems: contentIds.length,
              completedAt: new Date(),
            })
            .where(eq(batchModerationActions.id, input.batchId));

          return {
            success: true,
            processedItems: contentIds.length,
            action: adminAction,
          };
        } catch (error) {
          // Update batch status to FAILED
          await db
            .update(batchModerationActions)
            .set({ status: "FAILED" })
            .where(eq(batchModerationActions.id, input.batchId));

          throw error;
        }
      } catch (error) {
        console.error("Failed to execute batch moderation action:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to execute batch moderation action",
        });
      }
    }),

  /**
   * Get batch action history
   */
  getBatchHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
        status: z
          .enum(["all", "PENDING", "PROCESSING", "COMPLETED", "FAILED"])
          .default("all"),
      })
    )
    .query(async ({ ctx, input }) => {
      // Only admins can view batch history
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can view batch history",
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        let query = db.select().from(batchModerationActions);

        if (input.status !== "all") {
          query = query.where(
            eq(batchModerationActions.status, input.status)
          );
        }

        const batches = await query
          .orderBy(desc(batchModerationActions.createdAt))
          .limit(input.limit);

        return {
          batches: batches.map((batch) => ({
            id: batch.id,
            adminId: batch.adminId,
            action: batch.action,
            totalItems: batch.totalItems,
            processedItems: batch.processedItems,
            status: batch.status,
            notes: batch.notes,
            createdAt: batch.createdAt,
            completedAt: batch.completedAt,
            progressPercent: Math.round(
              (batch.processedItems / batch.totalItems) * 100
            ),
          })),
          count: batches.length,
        };
      } catch (error) {
        console.error("Failed to fetch batch history:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch batch history",
        });
      }
    }),

  /**
   * Cancel a batch action
   */
  cancelBatchAction: protectedProcedure
    .input(
      z.object({
        batchId: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Only admins can cancel batch actions
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can cancel batch moderation actions",
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        // Get batch action
        const batch = await db
          .select()
          .from(batchModerationActions)
          .where(eq(batchModerationActions.id, input.batchId))
          .limit(1);

        if (batch.length === 0) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Batch action not found",
          });
        }

        const batchAction = batch[0];

        // Can only cancel PENDING batches
        if (batchAction.status !== "PENDING") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Cannot cancel batch with status: ${batchAction.status}`,
          });
        }

        // Delete the batch action
        await db
          .delete(batchModerationActions)
          .where(eq(batchModerationActions.id, input.batchId));

        return { success: true };
      } catch (error) {
        console.error("Failed to cancel batch moderation action:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to cancel batch moderation action",
        });
      }
    }),

  /**
   * Get batch action details
   */
  getBatchDetails: protectedProcedure
    .input(
      z.object({
        batchId: z.number(),
      })
    )
    .query(async ({ ctx, input }) => {
      // Only admins can view batch details
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can view batch details",
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        const batch = await db
          .select()
          .from(batchModerationActions)
          .where(eq(batchModerationActions.id, input.batchId))
          .limit(1);

        if (batch.length === 0) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Batch action not found",
          });
        }

        const batchAction = batch[0];
        const contentIds = JSON.parse(batchAction.contentIds) as number[];

        // Get flagged content items in this batch
        const items = await db
          .select()
          .from(flaggedContent)
          .where(inArray(flaggedContent.id, contentIds));

        return {
          batch: {
            id: batchAction.id,
            adminId: batchAction.adminId,
            action: batchAction.action,
            totalItems: batchAction.totalItems,
            processedItems: batchAction.processedItems,
            status: batchAction.status,
            notes: batchAction.notes,
            createdAt: batchAction.createdAt,
            completedAt: batchAction.completedAt,
          },
          items: items.map((item) => ({
            id: item.id,
            contentId: item.contentId,
            contentType: item.contentType,
            text: item.text,
            confidence: Number(item.confidence),
            adminAction: item.adminAction,
            flaggedAt: item.flaggedAt,
          })),
        };
      } catch (error) {
        console.error("Failed to fetch batch details:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch batch details",
        });
      }
    }),
});
