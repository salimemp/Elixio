import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import {
  recommendationLogs,
  flaggedContent,
  creatorMetrics,
  creatorInsights,
} from "../../drizzle/schema";
import { eq, and, desc, limit } from "drizzle-orm";

/**
 * Dashboard router for ML-powered features
 * Handles recommendations, moderation, and creator insights
 */
export const dashboardRouter = router({
  /**
   * Get personalized product recommendations for a user
   */
  recommendations: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        type: z
          .enum(["all", "collaborative", "content_based", "hybrid", "trending"])
          .default("all"),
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
        let query = db
          .select()
          .from(recommendationLogs)
          .where(eq(recommendationLogs.userId, ctx.user.id));

        if (input.type !== "all") {
          query = query.where(
            eq(recommendationLogs.recommendationType, input.type as any)
          );
        }

        const logs = await query
          .orderBy(desc(recommendationLogs.score))
          .limit(input.limit);

        return {
          recommendations: logs.map((log) => ({
            product_id: log.productId,
            score: Number(log.score),
            type: log.recommendationType,
            viewed: log.viewed,
            clicked: log.clicked,
            purchased: log.purchased,
          })),
          count: logs.length,
        };
      } catch (error) {
        console.error("Failed to fetch recommendations:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch recommendations",
        });
      }
    }),

  /**
   * Track recommendation impression/interaction
   */
  trackRecommendation: protectedProcedure
    .input(
      z.object({
        productId: z.number(),
        action: z.enum(["view", "click", "purchase"]),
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
        // Find existing log
        const existing = await db
          .select()
          .from(recommendationLogs)
          .where(
            and(
              eq(recommendationLogs.userId, ctx.user.id),
              eq(recommendationLogs.productId, input.productId)
            )
          )
          .limit(1);

        if (existing.length > 0) {
          // Update existing log
          const log = existing[0];
          const updates: any = {};

          if (input.action === "view") {
            updates.viewed = true;
          } else if (input.action === "click") {
            updates.clicked = true;
            updates.clickedAt = new Date();
          } else if (input.action === "purchase") {
            updates.purchased = true;
            updates.purchasedAt = new Date();
          }

          await db
            .update(recommendationLogs)
            .set(updates)
            .where(eq(recommendationLogs.id, log.id));
        }

        return { success: true };
      } catch (error) {
        console.error("Failed to track recommendation:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to track recommendation",
        });
      }
    }),

  /**
   * Get flagged content for admin review
   */
  flaggedContent: protectedProcedure
    .input(
      z.object({
        status: z.enum(["all", "PENDING", "APPROVED", "REJECTED"]).default("all"),
        type: z
          .enum(["all", "review", "comment", "message", "forum_post"])
          .default("all"),
        limit: z.number().min(1).max(100).default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      // Only admins can access moderation
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can access moderation panel",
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
        let query = db.select().from(flaggedContent);

        if (input.status !== "all") {
          query = query.where(eq(flaggedContent.adminAction, input.status));
        }

        if (input.type !== "all") {
          query = query.where(eq(flaggedContent.contentType, input.type as any));
        }

        const items = await query
          .orderBy(desc(flaggedContent.flaggedAt))
          .limit(input.limit);

        // Calculate stats
        const allItems = await db.select().from(flaggedContent);
        const stats = {
          total: allItems.length,
          pending: allItems.filter((i) => i.adminAction === "PENDING").length,
          approved: allItems.filter((i) => i.adminAction === "APPROVED").length,
          rejected: allItems.filter((i) => i.adminAction === "REJECTED").length,
          avgConfidence:
            allItems.reduce((sum, i) => sum + Number(i.confidence), 0) /
            allItems.length,
        };

        return {
          items: items.map((item) => ({
            id: item.id,
            contentId: item.contentId,
            contentType: item.contentType,
            text: item.text,
            userId: item.userId,
            moderationAction: item.moderationAction,
            confidence: Number(item.confidence),
            hateSpeechScore: Number(item.hateSpeechScore || 0),
            toxicityScore: Number(item.toxicityScore || 0),
            spamScore: Number(item.spamScore || 0),
            adminAction: item.adminAction,
            flaggedAt: item.flaggedAt,
            reviewedAt: item.reviewedAt,
          })),
          stats,
        };
      } catch (error) {
        console.error("Failed to fetch flagged content:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch flagged content",
        });
      }
    }),

  /**
   * Update flagged content status
   */
  updateFlaggedContent: protectedProcedure
    .input(
      z.object({
        contentId: z.number(),
        action: z.enum(["APPROVED", "REJECTED"]),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Only admins can moderate
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can moderate content",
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
        await db
          .update(flaggedContent)
          .set({
            adminAction: input.action,
            adminNotes: input.notes,
            reviewedBy: ctx.user.id,
            reviewedAt: new Date(),
          })
          .where(eq(flaggedContent.id, input.contentId));

        return { success: true };
      } catch (error) {
        console.error("Failed to update flagged content:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update flagged content",
        });
      }
    }),

  /**
   * Get creator performance metrics
   */
  creatorMetrics: protectedProcedure.query(async ({ ctx }) => {
    // Only creators can access their metrics
    if (!ctx.user.isCreator) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only creators can access performance metrics",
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
      const metrics = await db
        .select()
        .from(creatorMetrics)
        .where(eq(creatorMetrics.creatorId, ctx.user.id))
        .limit(1);

      if (metrics.length === 0) {
        // Return default metrics if none exist
        return {
          totalProducts: 0,
          totalFollowers: 0,
          avgProductRating: 0,
          totalRevenue: 0,
          totalSales: 0,
          predictedRevenue: 0,
          predictedEngagement: 0,
          growthRate: 0,
          churnRisk: 0,
          conversionRate: 0,
          avgOrderValue: 0,
        };
      }

      const metric = metrics[0];
      return {
        totalProducts: metric.totalProducts,
        totalFollowers: metric.totalFollowers,
        avgProductRating: Number(metric.avgProductRating || 0),
        totalRevenue: metric.totalRevenue,
        totalSales: metric.totalSales,
        predictedRevenue: metric.predictedRevenue,
        predictedEngagement: metric.predictedEngagement,
        growthRate: Number(metric.growthRate || 0),
        churnRisk: Number(metric.churnRisk || 0),
        conversionRate: Number(metric.conversionRate || 0),
        avgOrderValue: metric.avgOrderValue,
      };
    } catch (error) {
      console.error("Failed to fetch creator metrics:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch creator metrics",
      });
    }
  }),

  /**
   * Get actionable insights for creator
   */
  creatorInsights: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(20).default(10),
      })
    )
    .query(async ({ ctx, input }) => {
      // Only creators can access their insights
      if (!ctx.user.isCreator) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only creators can access insights",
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
        const insights = await db
          .select()
          .from(creatorInsights)
          .where(eq(creatorInsights.creatorId, ctx.user.id))
          .orderBy(desc(creatorInsights.createdAt))
          .limit(input.limit);

        return {
          insights: insights.map((insight) => ({
            id: insight.id.toString(),
            type: insight.insightType,
            title: insight.title,
            description: insight.description,
            actionItems: insight.actionItems
              ? JSON.parse(insight.actionItems)
              : [],
            priority: insight.priority,
            estimatedImpact: insight.estimatedImpact,
            acknowledged: insight.acknowledged,
            createdAt: insight.createdAt,
          })),
          count: insights.length,
        };
      } catch (error) {
        console.error("Failed to fetch creator insights:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch creator insights",
        });
      }
    }),

  /**
   * Acknowledge an insight
   */
  acknowledgeInsight: protectedProcedure
    .input(
      z.object({
        insightId: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user.isCreator) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only creators can acknowledge insights",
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
        await db
          .update(creatorInsights)
          .set({
            acknowledged: true,
            acknowledgedAt: new Date(),
          })
          .where(
            and(
              eq(creatorInsights.id, input.insightId),
              eq(creatorInsights.creatorId, ctx.user.id)
            )
          );

        return { success: true };
      } catch (error) {
        console.error("Failed to acknowledge insight:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to acknowledge insight",
        });
      }
    }),

  /**
   * Get moderation statistics
   */
  moderationStats: protectedProcedure.query(async ({ ctx }) => {
    // Only admins can access stats
    if (ctx.user.role !== "admin") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only admins can access moderation stats",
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
      const allItems = await db.select().from(flaggedContent);

      const stats = {
        total: allItems.length,
        pending: allItems.filter((i) => i.adminAction === "PENDING").length,
        approved: allItems.filter((i) => i.adminAction === "APPROVED").length,
        rejected: allItems.filter((i) => i.adminAction === "REJECTED").length,
        avgConfidence:
          allItems.length > 0
            ? allItems.reduce((sum, i) => sum + Number(i.confidence), 0) /
              allItems.length
            : 0,
        byType: {
          review: allItems.filter((i) => i.contentType === "review").length,
          comment: allItems.filter((i) => i.contentType === "comment").length,
          message: allItems.filter((i) => i.contentType === "message").length,
          forum_post: allItems.filter((i) => i.contentType === "forum_post")
            .length,
        },
      };

      return stats;
    } catch (error) {
      console.error("Failed to fetch moderation stats:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch moderation stats",
      });
    }
  }),
});
