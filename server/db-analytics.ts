import { eq, gte, lte, count, avg, sql } from "drizzle-orm";
import { getDb } from "./db";
import {
  flaggedContent,
  recommendationLogs,
  creatorMetrics,
  creatorInsights,
} from "../drizzle/schema";

/**
 * Analytics Database Helpers
 * Provides functions to query analytics data from the database
 */

/**
 * Get feedback metrics for a time period
 */
export async function getFeedbackMetricsFromDb(days: number = 30) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  try {
    // Get recommendation logs data
    const logsData = await db
      .select({
        totalCount: count(),
        helpfulCount: count(
          sql`CASE WHEN ${recommendationLogs.helpful} = true THEN 1 END`
        ),
        avgRelevance: avg(recommendationLogs.relevanceScore),
      })
      .from(recommendationLogs)
      .where(gte(recommendationLogs.createdAt, cutoffDate));

    const total = logsData[0]?.totalCount || 0;
    const helpful = logsData[0]?.helpfulCount || 0;
    const notHelpful = total - helpful;
    const avgRel = logsData[0]?.avgRelevance || 0;

    return {
      totalFeedback: total,
      helpfulCount: helpful,
      notHelpfulCount: notHelpful,
      avgRelevance: parseFloat(avgRel.toString()).toFixed(2),
      helpfulPercentage:
        total > 0 ? ((helpful / total) * 100).toFixed(1) : 0,
    };
  } catch (error) {
    console.error("Error getting feedback metrics:", error);
    throw error;
  }
}

/**
 * Get feedback trends over time
 */
export async function getFeedbackTrendsFromDb(days: number = 30) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  try {
    const trends = await db
      .select({
        date: sql<string>`DATE(${recommendationLogs.createdAt})`,
        helpful: count(
          sql`CASE WHEN ${recommendationLogs.helpful} = true THEN 1 END`
        ),
        notHelpful: count(
          sql`CASE WHEN ${recommendationLogs.helpful} = false THEN 1 END`
        ),
        avgRelevance: avg(recommendationLogs.relevanceScore),
      })
      .from(recommendationLogs)
      .where(gte(recommendationLogs.createdAt, cutoffDate))
      .groupBy(sql`DATE(${recommendationLogs.createdAt})`)
      .orderBy(sql`DATE(${recommendationLogs.createdAt})`);

    return trends.map((t) => ({
      date: new Date(t.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      helpful: t.helpful,
      notHelpful: t.notHelpful,
      avgRelevance: parseFloat(t.avgRelevance?.toString() || "0").toFixed(1),
    }));
  } catch (error) {
    console.error("Error getting feedback trends:", error);
    throw error;
  }
}

/**
 * Get feedback by recommendation type
 */
export async function getFeedbackByTypeFromDb(days: number = 30) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  try {
    const typeMetrics = await db
      .select({
        type: recommendationLogs.recommendationType,
        helpful: count(
          sql`CASE WHEN ${recommendationLogs.helpful} = true THEN 1 END`
        ),
        notHelpful: count(
          sql`CASE WHEN ${recommendationLogs.helpful} = false THEN 1 END`
        ),
        avgRelevance: avg(recommendationLogs.relevanceScore),
      })
      .from(recommendationLogs)
      .where(gte(recommendationLogs.createdAt, cutoffDate))
      .groupBy(recommendationLogs.recommendationType);

    const total = typeMetrics.reduce((sum, t) => sum + t.helpful + t.notHelpful, 0);

    return typeMetrics.map((t) => ({
      type: t.type || "Unknown",
      helpful: t.helpful,
      notHelpful: t.notHelpful,
      avgRelevance: parseFloat(t.avgRelevance?.toString() || "0").toFixed(1),
      percentage: total > 0 ? (((t.helpful + t.notHelpful) / total) * 100).toFixed(1) : 0,
    }));
  } catch (error) {
    console.error("Error getting feedback by type:", error);
    throw error;
  }
}

/**
 * Get flagged content statistics
 */
export async function getFlaggedContentStatsFromDb(days: number = 30) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  try {
    const stats = await db
      .select({
        status: flaggedContent.status,
        count: count(),
        avgConfidence: avg(flaggedContent.mlConfidence),
      })
      .from(flaggedContent)
      .where(gte(flaggedContent.flaggedAt, cutoffDate))
      .groupBy(flaggedContent.status);

    return stats.map((s) => ({
      status: s.status,
      count: s.count,
      avgConfidence: parseFloat(s.avgConfidence?.toString() || "0").toFixed(2),
    }));
  } catch (error) {
    console.error("Error getting flagged content stats:", error);
    throw error;
  }
}

/**
 * Get creator performance metrics
 */
export async function getCreatorMetricsFromDb(creatorId: string, days: number = 30) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  try {
    const metrics = await db
      .select()
      .from(creatorMetrics)
      .where(
        eq(creatorMetrics.creatorId, creatorId)
      )
      .limit(1);

    if (metrics.length === 0) {
      return null;
    }

    return metrics[0];
  } catch (error) {
    console.error("Error getting creator metrics:", error);
    throw error;
  }
}

/**
 * Get creator insights
 */
export async function getCreatorInsightsFromDb(creatorId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    const insights = await db
      .select()
      .from(creatorInsights)
      .where(eq(creatorInsights.creatorId, creatorId))
      .limit(1);

    if (insights.length === 0) {
      return null;
    }

    return insights[0];
  } catch (error) {
    console.error("Error getting creator insights:", error);
    throw error;
  }
}

/**
 * Get top creators by revenue
 */
export async function getTopCreatorsByRevenueFromDb(limit: number = 10) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    const topCreators = await db
      .select({
        creatorId: creatorMetrics.creatorId,
        totalRevenue: creatorMetrics.totalRevenue,
        totalSales: creatorMetrics.totalSales,
        avgRating: creatorMetrics.avgRating,
      })
      .from(creatorMetrics)
      .orderBy(sql`${creatorMetrics.totalRevenue} DESC`)
      .limit(limit);

    return topCreators;
  } catch (error) {
    console.error("Error getting top creators:", error);
    throw error;
  }
}

/**
 * Get creators at churn risk
 */
export async function getChurnRiskCreatorsFromDb(riskThreshold: number = 0.3) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    const atRiskCreators = await db
      .select({
        creatorId: creatorInsights.creatorId,
        churnRisk: creatorInsights.churnRisk,
        lastActivityDate: creatorInsights.lastActivityDate,
        recommendedActions: creatorInsights.recommendedActions,
      })
      .from(creatorInsights)
      .where(
        sql`${creatorInsights.churnRisk} > ${riskThreshold}`
      );

    return atRiskCreators;
  } catch (error) {
    console.error("Error getting churn risk creators:", error);
    throw error;
  }
}

/**
 * Get moderation statistics
 */
export async function getModerationStatsFromDb(days: number = 30) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  try {
    const stats = await db
      .select({
        totalFlagged: count(),
        pending: count(
          sql`CASE WHEN ${flaggedContent.status} = 'pending' THEN 1 END`
        ),
        approved: count(
          sql`CASE WHEN ${flaggedContent.status} = 'approved' THEN 1 END`
        ),
        rejected: count(
          sql`CASE WHEN ${flaggedContent.status} = 'rejected' THEN 1 END`
        ),
        avgConfidence: avg(flaggedContent.mlConfidence),
      })
      .from(flaggedContent)
      .where(gte(flaggedContent.flaggedAt, cutoffDate));

    return stats[0] || {
      totalFlagged: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      avgConfidence: 0,
    };
  } catch (error) {
    console.error("Error getting moderation stats:", error);
    throw error;
  }
}

/**
 * Get high-confidence flagged content
 */
export async function getHighConfidenceFlaggedContentFromDb(
  confidenceThreshold: number = 0.8,
  limit: number = 20
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    const highConfidence = await db
      .select()
      .from(flaggedContent)
      .where(
        sql`${flaggedContent.mlConfidence} >= ${confidenceThreshold} AND ${flaggedContent.status} = 'pending'`
      )
      .orderBy(sql`${flaggedContent.mlConfidence} DESC`)
      .limit(limit);

    return highConfidence;
  } catch (error) {
    console.error("Error getting high confidence flagged content:", error);
    throw error;
  }
}
