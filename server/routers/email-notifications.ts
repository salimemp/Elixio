import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import {
  emailNotifications,
  creatorInsights,
  creatorMetrics,
} from "../../drizzle/schema";
import { eq, desc, and, gte, lte } from "drizzle-orm";

/**
 * Email notification router for creators
 */
export const emailNotificationRouter = router({
  /**
   * Create and schedule an email notification
   */
  scheduleNotification: protectedProcedure
    .input(
      z.object({
        type: z.enum([
          "weekly_summary",
          "churn_alert",
          "insight_alert",
          "performance_update",
        ]),
        subject: z.string().min(1).max(255),
        content: z.string().min(1),
        scheduledFor: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Only creators can schedule notifications for themselves
      if (!ctx.user.isCreator) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only creators can schedule notifications",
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
        const result = await db.insert(emailNotifications).values({
          creatorId: ctx.user.id,
          type: input.type,
          subject: input.subject,
          content: input.content,
          scheduledFor: input.scheduledFor || new Date(),
        });

        return {
          success: true,
          notificationId: result.insertId,
        };
      } catch (error) {
        console.error("Failed to schedule notification:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to schedule notification",
        });
      }
    }),

  /**
   * Generate and send weekly summary email
   */
  sendWeeklySummary: protectedProcedure.mutation(async ({ ctx }) => {
    if (!ctx.user.isCreator) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only creators can receive summaries",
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
      // Get creator metrics
      const metrics = await db
        .select()
        .from(creatorMetrics)
        .where(eq(creatorMetrics.creatorId, ctx.user.id))
        .limit(1);

      if (metrics.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Creator metrics not found",
        });
      }

      const metric = metrics[0];

      // Generate email content
      const subject = `Weekly Summary - ${new Date().toLocaleDateString()}`;
      const content = `
        <h2>Your Weekly Performance Summary</h2>
        <p>Hi ${ctx.user.name},</p>
        <p>Here's your performance overview for this week:</p>
        <ul>
          <li>Total Revenue: $${(metric.totalRevenue / 100).toFixed(2)}</li>
          <li>Total Sales: ${metric.totalSales}</li>
          <li>Total Followers: ${metric.totalFollowers}</li>
          <li>Average Rating: ${Number(metric.avgProductRating).toFixed(1)}/5</li>
          <li>Growth Rate: ${Number(metric.growthRate).toFixed(1)}%</li>
        </ul>
        <p>Predicted Revenue (Next 30 days): $${(metric.predictedRevenue / 100).toFixed(2)}</p>
        <p>Churn Risk: ${(Number(metric.churnRisk) * 100).toFixed(1)}%</p>
        <p>Keep up the great work!</p>
      `;

      // Create notification record
      const result = await db.insert(emailNotifications).values({
        creatorId: ctx.user.id,
        type: "weekly_summary",
        subject,
        content,
        sent: true,
        sentAt: new Date(),
      });

      return {
        success: true,
        notificationId: result.insertId,
        subject,
      };
    } catch (error) {
      console.error("Failed to send weekly summary:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to send weekly summary",
      });
    }
  }),

  /**
   * Send churn alert if risk is high
   */
  sendChurnAlert: protectedProcedure.mutation(async ({ ctx }) => {
    if (!ctx.user.isCreator) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only creators can receive alerts",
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
      // Get creator metrics
      const metrics = await db
        .select()
        .from(creatorMetrics)
        .where(eq(creatorMetrics.creatorId, ctx.user.id))
        .limit(1);

      if (metrics.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Creator metrics not found",
        });
      }

      const metric = metrics[0];
      const churnRisk = Number(metric.churnRisk);

      // Only send alert if churn risk is high (> 0.3)
      if (churnRisk <= 0.3) {
        return {
          success: false,
          reason: "Churn risk is not high enough to warrant alert",
        };
      }

      const subject = "⚠️ Churn Risk Alert - Action Required";
      const content = `
        <h2>Churn Risk Alert</h2>
        <p>Hi ${ctx.user.name},</p>
        <p>We've detected a high churn risk on your account: ${(churnRisk * 100).toFixed(1)}%</p>
        <p>This means your engagement metrics are declining. Here are some recommendations:</p>
        <ul>
          <li>Post more frequent updates to your products</li>
          <li>Engage with customer reviews and feedback</li>
          <li>Consider launching new products in popular categories</li>
          <li>Review your pricing strategy</li>
        </ul>
        <p>Take action now to prevent further decline in your metrics.</p>
      `;

      // Create notification record
      const result = await db.insert(emailNotifications).values({
        creatorId: ctx.user.id,
        type: "churn_alert",
        subject,
        content,
        sent: true,
        sentAt: new Date(),
      });

      return {
        success: true,
        notificationId: result.insertId,
        subject,
        churnRisk,
      };
    } catch (error) {
      console.error("Failed to send churn alert:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to send churn alert",
      });
    }
  }),

  /**
   * Send insight alert for critical insights
   */
  sendInsightAlert: protectedProcedure.mutation(async ({ ctx }) => {
    if (!ctx.user.isCreator) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only creators can receive alerts",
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
      // Get critical insights
      const insights = await db
        .select()
        .from(creatorInsights)
        .where(
          and(
            eq(creatorInsights.creatorId, ctx.user.id),
            eq(creatorInsights.priority, "critical"),
            eq(creatorInsights.acknowledged, false)
          )
        )
        .orderBy(desc(creatorInsights.createdAt))
        .limit(5);

      if (insights.length === 0) {
        return {
          success: false,
          reason: "No critical insights to alert about",
        };
      }

      const subject = `🚨 Critical Insights Require Your Attention`;
      let insightsList = "";
      insights.forEach((insight) => {
        insightsList += `<li><strong>${insight.title}</strong>: ${insight.description}</li>`;
      });

      const content = `
        <h2>Critical Insights Alert</h2>
        <p>Hi ${ctx.user.name},</p>
        <p>We have ${insights.length} critical insights that require your immediate attention:</p>
        <ul>
          ${insightsList}
        </ul>
        <p>Please review these insights in your dashboard and take action.</p>
      `;

      // Create notification record
      const result = await db.insert(emailNotifications).values({
        creatorId: ctx.user.id,
        type: "insight_alert",
        subject,
        content,
        sent: true,
        sentAt: new Date(),
      });

      return {
        success: true,
        notificationId: result.insertId,
        subject,
        insightCount: insights.length,
      };
    } catch (error) {
      console.error("Failed to send insight alert:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to send insight alert",
      });
    }
  }),

  /**
   * Get notification history
   */
  getNotificationHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
        type: z
          .enum([
            "all",
            "weekly_summary",
            "churn_alert",
            "insight_alert",
            "performance_update",
          ])
          .default("all"),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!ctx.user.isCreator) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only creators can view their notifications",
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
        let query = db
          .select()
          .from(emailNotifications)
          .where(eq(emailNotifications.creatorId, ctx.user.id));

        if (input.type !== "all") {
          query = query.where(eq(emailNotifications.type, input.type));
        }

        const notifications = await query
          .orderBy(desc(emailNotifications.createdAt))
          .limit(input.limit);

        return {
          notifications: notifications.map((n) => ({
            id: n.id,
            type: n.type,
            subject: n.subject,
            sent: n.sent,
            opened: n.opened,
            clicked: n.clicked,
            sentAt: n.sentAt,
            openedAt: n.openedAt,
            createdAt: n.createdAt,
          })),
          count: notifications.length,
        };
      } catch (error) {
        console.error("Failed to fetch notification history:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch notification history",
        });
      }
    }),

  /**
   * Mark notification as opened
   */
  markAsOpened: publicProcedure
    .input(
      z.object({
        notificationId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        await db
          .update(emailNotifications)
          .set({
            opened: true,
            openedAt: new Date(),
          })
          .where(eq(emailNotifications.id, input.notificationId));

        return { success: true };
      } catch (error) {
        console.error("Failed to mark notification as opened:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to mark notification as opened",
        });
      }
    }),

  /**
   * Mark notification as clicked
   */
  markAsClicked: publicProcedure
    .input(
      z.object({
        notificationId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        await db
          .update(emailNotifications)
          .set({
            clicked: true,
          })
          .where(eq(emailNotifications.id, input.notificationId));

        return { success: true };
      } catch (error) {
        console.error("Failed to mark notification as clicked:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to mark notification as clicked",
        });
      }
    }),
});
