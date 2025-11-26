/**
 * ML API Integration Module
 * Integrates ML model serving with the Node.js backend
 */

import axios, { AxiosInstance } from "axios";
import { ENV } from "./_core/env";
import { getDb } from "./db";
import { eq } from "drizzle-orm";
import { products, users } from "../drizzle/schema";
import type { TRPCError } from "@trpc/server";

const ML_SERVER_URL = process.env.ML_SERVER_URL || "http://localhost:8000";

interface RecommendationResult {
  user_id: string;
  recommendations: Array<{
    product_id: string;
    score: number;
  }>;
  model_version: string;
  timestamp: string;
}

interface FraudDetectionResult {
  transaction_id: string;
  is_fraud: boolean;
  fraud_probability: number;
  risk_score: number;
  model_version: string;
  timestamp: string;
}

interface ContentModerationResult {
  content_id: string;
  action: "APPROVE" | "REJECT" | "FLAG";
  confidence: number;
  details: {
    hate_speech: Record<string, number>;
    toxicity: Record<string, number>;
    spam: Record<string, number>;
  };
  model_version: string;
  timestamp: string;
}

interface CreatorPerformanceResult {
  creator_id: string;
  predicted_revenue: number;
  predicted_engagement: number;
  growth_rate: number;
  churn_risk: number;
  model_version: string;
  timestamp: string;
}

class MLAPIClient {
  private client: AxiosInstance;

  constructor(baseURL: string = ML_SERVER_URL) {
    this.client = axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }

  /**
   * Get product recommendations for a user
   */
  async getRecommendations(
    userId: string,
    nRecommendations: number = 10
  ): Promise<RecommendationResult> {
    try {
      const response = await this.client.post<RecommendationResult>("/api/recommend", {
        user_id: userId,
        n_recommendations: nRecommendations,
      });
      return response.data;
    } catch (error) {
      console.error("Error getting recommendations:", error);
      throw error;
    }
  }

  /**
   * Detect fraudulent transactions
   */
  async detectFraud(
    transactionId: string,
    amount: number,
    merchantId: string,
    userId: string,
    location: string,
    deviceId: string
  ): Promise<FraudDetectionResult> {
    try {
      const response = await this.client.post<FraudDetectionResult>("/api/detect-fraud", {
        transaction_id: transactionId,
        amount,
        merchant_id: merchantId,
        user_id: userId,
        location,
        device_id: deviceId,
      });
      return response.data;
    } catch (error) {
      console.error("Error detecting fraud:", error);
      throw error;
    }
  }

  /**
   * Moderate user-generated content
   */
  async moderateContent(
    contentId: string,
    text: string,
    contentType: string = "review"
  ): Promise<ContentModerationResult> {
    try {
      const response = await this.client.post<ContentModerationResult>("/api/moderate-content", {
        content_id: contentId,
        text,
        content_type: contentType,
      });
      return response.data;
    } catch (error) {
      console.error("Error moderating content:", error);
      throw error;
    }
  }

  /**
   * Predict creator performance
   */
  async predictCreatorPerformance(
    creatorId: string,
    metrics: Record<string, number>
  ): Promise<CreatorPerformanceResult> {
    try {
      const response = await this.client.post<CreatorPerformanceResult>(
        "/api/predict-creator-performance",
        {
          creator_id: creatorId,
          metrics,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error predicting creator performance:", error);
      throw error;
    }
  }

  /**
   * Batch get recommendations
   */
  async batchGetRecommendations(
    requests: Array<{ user_id: string; n_recommendations: number }>
  ): Promise<RecommendationResult[]> {
    try {
      const response = await this.client.post<RecommendationResult[]>("/api/batch-recommend", requests);
      return response.data;
    } catch (error) {
      console.error("Error in batch recommendations:", error);
      throw error;
    }
  }

  /**
   * Batch moderate content
   */
  async batchModerateContent(
    requests: Array<{ content_id: string; text: string; content_type?: string }>
  ): Promise<ContentModerationResult[]> {
    try {
      const response = await this.client.post<ContentModerationResult[]>("/api/batch-moderate", requests);
      return response.data;
    } catch (error) {
      console.error("Error in batch moderation:", error);
      throw error;
    }
  }

  /**
   * Check model server health
   */
  async healthCheck(): Promise<{
    status: string;
    models: Record<string, any>;
    timestamp: string;
  }> {
    try {
      const response = await this.client.get("/health");
      return response.data;
    } catch (error) {
      console.error("Error checking ML server health:", error);
      throw error;
    }
  }

  /**
   * Reload all models
   */
  async reloadModels(): Promise<{ status: string }> {
    try {
      const response = await this.client.post("/api/reload-models");
      return response.data;
    } catch (error) {
      console.error("Error reloading models:", error);
      throw error;
    }
  }

  /**
   * Get model statistics
   */
  async getModelStats(modelName: string): Promise<Record<string, any>> {
    try {
      const response = await this.client.get(`/api/model-stats/${modelName}`);
      return response.data;
    } catch (error) {
      console.error("Error getting model stats:", error);
      throw error;
    }
  }
}

// Export singleton instance
export const mlApiClient = new MLAPIClient();

/**
 * Helper function to get personalized product recommendations
 */
export async function getPersonalizedRecommendations(
  userId: string,
  limit: number = 10
): Promise<Array<{ id: string; name: string; score: number }>> {
  try {
    const result = await mlApiClient.getRecommendations(userId, limit);

    const db = await getDb();
    if (!db) return [];

    // Fetch product details
    const productIds = result.recommendations.map((r) => r.product_id);
    const productDetails = await db
      .select()
      .from(products)
      .where(eq(products.id, productIds[0])); // Note: This is simplified, real implementation would handle multiple IDs

    return result.recommendations.map((rec) => ({
      id: rec.product_id,
      name: `Product ${rec.product_id}`,
      score: rec.score,
    }));
  } catch (error) {
    console.error("Error getting personalized recommendations:", error);
    return [];
  }
}

/**
 * Helper function to check transaction fraud risk
 */
export async function checkTransactionFraudRisk(
  transactionId: string,
  amount: number,
  merchantId: string,
  userId: string,
  location: string,
  deviceId: string
): Promise<{
  isFraud: boolean;
  riskScore: number;
  shouldBlock: boolean;
}> {
  try {
    const result = await mlApiClient.detectFraud(
      transactionId,
      amount,
      merchantId,
      userId,
      location,
      deviceId
    );

    return {
      isFraud: result.is_fraud,
      riskScore: result.risk_score,
      shouldBlock: result.is_fraud || result.risk_score > 80,
    };
  } catch (error) {
    console.error("Error checking fraud risk:", error);
    // Default to allowing transaction if ML service is down
    return {
      isFraud: false,
      riskScore: 0,
      shouldBlock: false,
    };
  }
}

/**
 * Helper function to moderate user content
 */
export async function moderateUserContent(
  contentId: string,
  text: string,
  contentType: string = "review"
): Promise<{
  approved: boolean;
  flagged: boolean;
  confidence: number;
}> {
  try {
    const result = await mlApiClient.moderateContent(contentId, text, contentType);

    return {
      approved: result.action === "APPROVE",
      flagged: result.action === "FLAG",
      confidence: result.confidence,
    };
  } catch (error) {
    console.error("Error moderating content:", error);
    // Default to approving if ML service is down
    return {
      approved: true,
      flagged: false,
      confidence: 0,
    };
  }
}

/**
 * Helper function to get creator performance insights
 */
export async function getCreatorPerformanceInsights(
  creatorId: string,
  metrics: Record<string, number>
): Promise<{
  predictedRevenue: number;
  predictedEngagement: number;
  growthRate: number;
  churnRisk: number;
}> {
  try {
    const result = await mlApiClient.predictCreatorPerformance(creatorId, metrics);

    return {
      predictedRevenue: result.predicted_revenue,
      predictedEngagement: result.predicted_engagement,
      growthRate: result.growth_rate,
      churnRisk: result.churn_risk,
    };
  } catch (error) {
    console.error("Error getting creator performance insights:", error);
    return {
      predictedRevenue: 0,
      predictedEngagement: 0,
      growthRate: 0,
      churnRisk: 0,
    };
  }
}

export default mlApiClient;
