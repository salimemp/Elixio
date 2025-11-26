/**
 * ML API Router
 * tRPC endpoints for ML model predictions and recommendations
 */

import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import {
  mlApiClient,
  getPersonalizedRecommendations,
  checkTransactionFraudRisk,
  moderateUserContent,
  getCreatorPerformanceInsights,
} from "../ml-api";
import { TRPCError } from "@trpc/server";

export const mlRouter = router({
  /**
   * Get personalized product recommendations
   */
  getRecommendations: protectedProcedure
    .input(
      z.object({
        limit: z.number().int().min(1).max(50).default(10),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const recommendations = await getPersonalizedRecommendations(ctx.user.id, input.limit);

        return {
          success: true,
          recommendations,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error("Error getting recommendations:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get recommendations",
        });
      }
    }),

  /**
   * Check fraud risk for a transaction
   */
  checkFraudRisk: protectedProcedure
    .input(
      z.object({
        transactionId: z.string(),
        amount: z.number().positive(),
        merchantId: z.string(),
        location: z.string(),
        deviceId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const fraudResult = await checkTransactionFraudRisk(
          input.transactionId,
          input.amount,
          input.merchantId,
          ctx.user.id,
          input.location,
          input.deviceId
        );

        return {
          success: true,
          ...fraudResult,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error("Error checking fraud risk:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to check fraud risk",
        });
      }
    }),

  /**
   * Moderate user-generated content
   */
  moderateContent: protectedProcedure
    .input(
      z.object({
        contentId: z.string(),
        text: z.string().min(1).max(5000),
        contentType: z.enum(["review", "comment", "message", "forum_post"]).default("review"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const moderation = await moderateUserContent(input.contentId, input.text, input.contentType);

        return {
          success: true,
          ...moderation,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error("Error moderating content:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to moderate content",
        });
      }
    }),

  /**
   * Get creator performance insights
   */
  getCreatorInsights: protectedProcedure
    .input(
      z.object({
        creatorId: z.string(),
        metrics: z.record(z.number()),
      })
    )
    .query(async ({ input }) => {
      try {
        const insights = await getCreatorPerformanceInsights(input.creatorId, input.metrics);

        return {
          success: true,
          ...insights,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error("Error getting creator insights:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get creator insights",
        });
      }
    }),

  /**
   * Batch get recommendations for multiple users
   */
  batchGetRecommendations: publicProcedure
    .input(
      z.object({
        requests: z.array(
          z.object({
            user_id: z.string(),
            n_recommendations: z.number().int().min(1).max(50).default(10),
          })
        ),
      })
    )
    .query(async ({ input }) => {
      try {
        const results = await mlApiClient.batchGetRecommendations(input.requests);

        return {
          success: true,
          results,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error("Error in batch recommendations:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get batch recommendations",
        });
      }
    }),

  /**
   * Batch moderate content
   */
  batchModerateContent: publicProcedure
    .input(
      z.object({
        requests: z.array(
          z.object({
            content_id: z.string(),
            text: z.string().min(1).max(5000),
            content_type: z.string().default("review"),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const results = await mlApiClient.batchModerateContent(input.requests);

        return {
          success: true,
          results,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error("Error in batch moderation:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to moderate batch content",
        });
      }
    }),

  /**
   * Check ML server health
   */
  healthCheck: publicProcedure.query(async () => {
    try {
      const health = await mlApiClient.healthCheck();

      return {
        success: true,
        ...health,
      };
    } catch (error) {
      console.error("Error checking ML server health:", error);
      return {
        success: false,
        status: "unhealthy",
        error: "ML server is unavailable",
      };
    }
  }),

  /**
   * Get model statistics
   */
  getModelStats: publicProcedure
    .input(
      z.object({
        modelName: z.enum(["recommendation", "fraud_detection", "content_moderation", "creator_performance"]),
      })
    )
    .query(async ({ input }) => {
      try {
        const stats = await mlApiClient.getModelStats(input.modelName);

        return {
          success: true,
          stats,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error("Error getting model stats:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get model statistics",
        });
      }
    }),

  /**
   * Reload all ML models (admin only)
   */
  reloadModels: protectedProcedure.mutation(async ({ ctx }) => {
    // Check if user is admin
    if (ctx.user.role !== "admin") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only admins can reload models",
      });
    }

    try {
      const result = await mlApiClient.reloadModels();

      return {
        success: true,
        ...result,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error("Error reloading models:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to reload models",
      });
    }
  }),
});
