import { notifyOwner } from "../_core/notification";
import {
  getCreatorMetricsFromDb,
  getCreatorInsightsFromDb,
  getModerationStatsFromDb,
  getChurnRiskCreatorsFromDb,
} from "../db-analytics";

/**
 * Email Service
 * Handles sending email notifications for analytics and insights
 */

interface CreatorEmailData {
  creatorId: string;
  creatorName: string;
  email: string;
  metrics: any;
  insights: any;
}

interface AdminEmailData {
  moderationStats: any;
  topCreators: any[];
  churnRiskCreators: any[];
}

/**
 * Send weekly creator performance email
 */
export async function sendCreatorWeeklyEmail(
  creatorData: CreatorEmailData
): Promise<boolean> {
  try {
    const { creatorId, creatorName, email, metrics, insights } = creatorData;

    // Build email content
    const emailContent = `
    <h2>Weekly Performance Summary - ${creatorName}</h2>
    
    <h3>Key Metrics</h3>
    <ul>
      <li>Total Revenue: $${metrics?.totalRevenue?.toFixed(2) || "0.00"}</li>
      <li>Total Sales: ${metrics?.totalSales || 0}</li>
      <li>Average Rating: ${metrics?.avgRating?.toFixed(1) || "N/A"}/5</li>
      <li>Total Views: ${metrics?.totalViews || 0}</li>
    </ul>
    
    <h3>Insights & Recommendations</h3>
    <p>${insights?.recommendedActions || "Keep up the great work!"}</p>
    
    <h3>Churn Risk Assessment</h3>
    <p>Risk Level: ${insights?.churnRisk ? (insights.churnRisk * 100).toFixed(1) : "0"}%</p>
    ${
      insights?.churnRisk > 0.3
        ? `<p style="color: red;"><strong>⚠️ Attention Required:</strong> Your engagement is declining. Consider updating your products or running promotions.</p>`
        : ""
    }
    
    <p>Best regards,<br/>Elixio Marketplace Team</p>
    `;

    // Send notification to owner
    const success = await notifyOwner({
      title: `Weekly Report: ${creatorName}`,
      content: emailContent,
    });

    return success;
  } catch (error) {
    console.error("Error sending creator weekly email:", error);
    return false;
  }
}

/**
 * Send weekly admin moderation report
 */
export async function sendAdminModerationReport(
  adminData: AdminEmailData
): Promise<boolean> {
  try {
    const { moderationStats, topCreators, churnRiskCreators } = adminData;

    const emailContent = `
    <h2>Weekly Moderation & Analytics Report</h2>
    
    <h3>Moderation Statistics</h3>
    <ul>
      <li>Total Flagged Content: ${moderationStats?.totalFlagged || 0}</li>
      <li>Pending Review: ${moderationStats?.pending || 0}</li>
      <li>Approved: ${moderationStats?.approved || 0}</li>
      <li>Rejected: ${moderationStats?.rejected || 0}</li>
      <li>Average ML Confidence: ${moderationStats?.avgConfidence?.toFixed(2) || "N/A"}%</li>
    </ul>
    
    <h3>Top Creators by Revenue</h3>
    <ol>
      ${topCreators
        .slice(0, 5)
        .map(
          (creator, idx) =>
            `<li>${creator.creatorId}: $${creator.totalRevenue?.toFixed(2) || "0.00"}</li>`
        )
        .join("")}
    </ol>
    
    <h3>Creators at Churn Risk (>30%)</h3>
    <p>Total at risk: ${churnRiskCreators?.length || 0}</p>
    ${
      churnRiskCreators && churnRiskCreators.length > 0
        ? `
      <ul>
        ${churnRiskCreators
          .slice(0, 5)
          .map(
            (creator) =>
              `<li>Creator ${creator.creatorId}: ${(creator.churnRisk * 100).toFixed(1)}% risk</li>`
          )
          .join("")}
      </ul>
      `
        : "<p>No creators at significant risk.</p>"
    }
    
    <p>Best regards,<br/>Elixio Marketplace Team</p>
    `;

    // Send notification to owner
    const success = await notifyOwner({
      title: "Weekly Moderation & Analytics Report",
      content: emailContent,
    });

    return success;
  } catch (error) {
    console.error("Error sending admin moderation report:", error);
    return false;
  }
}

/**
 * Send critical churn alert to admin
 */
export async function sendCriticalChurnAlert(
  creatorId: string,
  creatorName: string,
  churnRisk: number
): Promise<boolean> {
  try {
    const emailContent = `
    <h2>⚠️ Critical Churn Risk Alert</h2>
    
    <p>Creator <strong>${creatorName}</strong> (ID: ${creatorId}) has a churn risk of <strong>${(churnRisk * 100).toFixed(1)}%</strong></p>
    
    <p>Recommended Actions:</p>
    <ul>
      <li>Review recent activity and engagement metrics</li>
      <li>Consider reaching out with personalized support</li>
      <li>Offer promotional opportunities or features</li>
      <li>Check for any support tickets or complaints</li>
    </ul>
    
    <p>Best regards,<br/>Elixio Marketplace Team</p>
    `;

    // Send notification to owner
    const success = await notifyOwner({
      title: `Critical Alert: High Churn Risk - ${creatorName}`,
      content: emailContent,
    });

    return success;
  } catch (error) {
    console.error("Error sending critical churn alert:", error);
    return false;
  }
}

/**
 * Send content moderation alert
 */
export async function sendModerationAlert(
  flaggedCount: number,
  highConfidenceCount: number
): Promise<boolean> {
  try {
    const emailContent = `
    <h2>Content Moderation Alert</h2>
    
    <p>New flagged content requires review:</p>
    <ul>
      <li>Total Flagged Items: ${flaggedCount}</li>
      <li>High Confidence Flags (>80%): ${highConfidenceCount}</li>
    </ul>
    
    <p><a href="https://elixio-marketplace.com/admin/moderation">Review Flagged Content</a></p>
    
    <p>Best regards,<br/>Elixio Marketplace Team</p>
    `;

    // Send notification to owner
    const success = await notifyOwner({
      title: "Content Moderation Alert",
      content: emailContent,
    });

    return success;
  } catch (error) {
    console.error("Error sending moderation alert:", error);
    return false;
  }
}

/**
 * Send recommendation feedback summary
 */
export async function sendRecommendationFeedbackSummary(
  feedbackMetrics: any
): Promise<boolean> {
  try {
    const emailContent = `
    <h2>Recommendation System Feedback Summary</h2>
    
    <p>Here's how your recommendation system is performing:</p>
    <ul>
      <li>Total Feedback: ${feedbackMetrics?.totalFeedback || 0}</li>
      <li>Helpful Rate: ${feedbackMetrics?.helpfulPercentage || "0"}%</li>
      <li>Average Relevance: ${feedbackMetrics?.avgRelevance || "0"}/5</li>
      <li>Not Helpful: ${feedbackMetrics?.notHelpfulCount || 0}</li>
    </ul>
    
    <p>Keep monitoring these metrics to improve recommendation quality!</p>
    
    <p>Best regards,<br/>Elixio Marketplace Team</p>
    `;

    // Send notification to owner
    const success = await notifyOwner({
      title: "Recommendation Feedback Summary",
      content: emailContent,
    });

    return success;
  } catch (error) {
    console.error("Error sending recommendation feedback summary:", error);
    return false;
  }
}
