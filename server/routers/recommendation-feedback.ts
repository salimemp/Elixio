import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import {
  recommendationFeedback,
  recommendationLogs,
} from "../../drizzle/schema";
import { eq, and, desc, avg, count } from "drizzle-orm";

/**
 * Recommendation feedback router for improving ML models
 */
export const recommendationFeedbackRouter = router({
  /**
   * Submit feedback for a recommendation
   */
  submitFeedback: protectedProcedure
    .input(
      z.object({
        recommendationLogId: z.number(),
        helpful: z.boolean(),
        relevance: z.number().min(1).max(5).optional(),
        comment: z.string().max(500).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        // Get the recommendation log to verify ownership
        const log = await db
          .select()
          .from(recommendationLogs)
          .where(eq(recommendationLogs.id, input.recommendationLogId))
          .limit(1);

        if (log.length === 0) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Recommendation log not found",
          });
        }

        const recommendation = log[0];

        // Verify the user owns this recommendation
        if (recommendation.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Cannot submit feedback for another user's recommendation",
          });
        }

        // Check if feedback already exists
        const existing = await db
          .select()
          .from(recommendationFeedback)
          .where(
            and(
              eq(recommendationFeedback.userId, ctx.user.id),
              eq(recommendationFeedback.recommendationLogId, input.recommendationLogId)
            )
          )
          .limit(1);

        if (existing.length > 0) {
          // Update existing feedback
          await db
            .update(recommendationFeedback)
            .set({
              helpful: input.helpful,
              relevance: input.relevance,
              comment: input.comment,
            })
            .where(eq(recommendationFeedback.id, existing[0].id));

          return {
            success: true,
            updated: true,
            feedbackId: existing[0].id,
          };
        }

        // Create new feedback
        const result = await db.insert(recommendationFeedback).values({
          userId: ctx.user.id,
          productId: recommendation.productId,
          recommendationLogId: input.recommendationLogId,
          helpful: input.helpful,
          relevance: input.relevance,
          comment: input.comment,
        });

        return {
          success: true,
          updated: false,
          feedbackId: (result as any)?.insertId || 0,
        };
      } catch (error) {
        console.error("Failed to submit feedback:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to submit feedback",
        });
      }
    }),

  /**
   * Get feedback for a specific recommendation
   */
  getFeedback: protectedProcedure
    .input(
      z.object({
        recommendationLogId: z.number(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        const feedback = await db
          .select()
          .from(recommendationFeedback)
          .where(
            and(
              eq(recommendationFeedback.userId, ctx.user.id),
              eq(recommendationFeedback.recommendationLogId, input.recommendationLogId)
            )
          )
          .limit(1);

        if (feedback.length === 0) {
          return null;
        }

        const fb = feedback[0];
        return {
          id: fb.id,
          helpful: fb.helpful,
          relevance: fb.relevance,
          comment: fb.comment,
          createdAt: fb.createdAt,
        };
      } catch (error) {
        console.error("Failed to fetch feedback:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch feedback",
        });
      }
    }),

  /**
   * Get user's feedback history
   */
  getFeedbackHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        const feedbacks = await db
          .select()
          .from(recommendationFeedback)
          .where(eq(recommendationFeedback.userId, ctx.user.id))
          .orderBy(desc(recommendationFeedback.createdAt))
          .limit(input.limit);

        return {
          feedbacks: feedbacks.map((fb) => ({
            id: fb.id,
            productId: fb.productId,
            helpful: fb.helpful,
            relevance: fb.relevance,
            comment: fb.comment,
            createdAt: fb.createdAt,
          })),
          count: feedbacks.length,
        };
      } catch (error) {
        console.error("Failed to fetch feedback history:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch feedback history",
        });
      }
    }),

  /**
   * Get feedback statistics for admin/analytics
   */
  getFeedbackStats: protectedProcedure.query(async ({ ctx }) => {
    // Only admins can view feedback statistics
    if (ctx.user.role !== "admin") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only admins can view feedback statistics",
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
      // Get all feedback
      const allFeedback = await db
        .select()
        .from(recommendationFeedback);

      if (allFeedback.length === 0) {
        return {
          totalFeedback: 0,
          helpfulCount: 0,
          unhelpfulCount: 0,
          helpfulPercentage: 0,
          avgRelevance: 0,
          feedbackWithComments: 0,
        };
      }

      const helpfulCount = allFeedback.filter((f) => f.helpful).length;
      const unhelpfulCount = allFeedback.filter((f) => !f.helpful).length;
      const feedbackWithComments = allFeedback.filter((f) => f.comment).length;
      const relevanceScores = allFeedback
        .filter((f) => f.relevance !== null)
        .map((f) => f.relevance as number);
      const avgRelevance =
        relevanceScores.length > 0
          ? relevanceScores.reduce((a, b) => a + b, 0) / relevanceScores.length
          : 0;

      return {
        totalFeedback: allFeedback.length,
        helpfulCount,
        unhelpfulCount,
        helpfulPercentage: (helpfulCount / allFeedback.length) * 100,
        avgRelevance: Number(avgRelevance.toFixed(2)),
        feedbackWithComments,
      };
    } catch (error) {
      console.error("Failed to fetch feedback statistics:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch feedback statistics",
      });
    }
  }),

  /**
   * Get product feedback summary
   */
  getProductFeedbackSummary: protectedProcedure
    .input(
      z.object({
        productId: z.number(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        const feedbacks = await db
          .select()
          .from(recommendationFeedback)
          .where(eq(recommendationFeedback.productId, input.productId));

        if (feedbacks.length === 0) {
          return {
            productId: input.productId,
            totalFeedback: 0,
            helpfulCount: 0,
            unhelpfulCount: 0,
            helpfulPercentage: 0,
            avgRelevance: 0,
          };
        }

        const helpfulCount = feedbacks.filter((f) => f.helpful).length;
        const unhelpfulCount = feedbacks.filter((f) => !f.helpful).length;
        const relevanceScores = feedbacks
          .filter((f) => f.relevance !== null)
          .map((f) => f.relevance as number);
        const avgRelevance =
          relevanceScores.length > 0
            ? relevanceScores.reduce((a, b) => a + b, 0) / relevanceScores.length
            : 0;

        return {
          productId: input.productId,
          totalFeedback: feedbacks.length,
          helpfulCount,
          unhelpfulCount,
          helpfulPercentage: (helpfulCount / feedbacks.length) * 100,
          avgRelevance: Number(avgRelevance.toFixed(2)),
        };
      } catch (error) {
        console.error("Failed to fetch product feedback summary:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch product feedback summary",
        });
      }
    }),

  /**
   * Get recommendation type performance based on feedback
   */
  getRecommendationTypePerformance: protectedProcedure.query(async ({ ctx }) => {
    // Only admins can view this
    if (ctx.user.role !== "admin") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only admins can view recommendation performance",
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
      // Get all feedback with recommendation logs
      const feedbacks = await db
        .select({
          recommendationType: recommendationLogs.recommendationType,
          helpful: recommendationFeedback.helpful,
          relevance: recommendationFeedback.relevance,
        })
        .from(recommendationFeedback)
        .innerJoin(
          recommendationLogs,
          eq(recommendationFeedback.recommendationLogId, recommendationLogs.id)
        );

      // Group by recommendation type
      const typePerformance: Record<string, any> = {};

      feedbacks.forEach((fb) => {
        const type = fb.recommendationType;
        if (!typePerformance[type]) {
          typePerformance[type] = {
            type,
            totalFeedback: 0,
            helpfulCount: 0,
            avgRelevance: 0,
            relevanceCount: 0,
          };
        }

        typePerformance[type].totalFeedback++;
        if (fb.helpful) {
          typePerformance[type].helpfulCount++;
        }
        if (fb.relevance !== null) {
          typePerformance[type].avgRelevance += fb.relevance;
          typePerformance[type].relevanceCount++;
        }
      });

      // Calculate percentages and averages
      const results = Object.values(typePerformance).map((perf: any) => ({
        type: perf.type,
        totalFeedback: perf.totalFeedback,
        helpfulPercentage: (perf.helpfulCount / perf.totalFeedback) * 100,
        avgRelevance:
          perf.relevanceCount > 0
            ? Number((perf.avgRelevance / perf.relevanceCount).toFixed(2))
            : 0,
      }));

      return results;
    } catch (error) {
      console.error("Failed to fetch recommendation type performance:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch recommendation type performance",
      });
    }
  }),
});
