/**
 * NLP Sentiment Analysis Tool
 * Analyzes customer reviews and provides sentiment insights
 */

import { invokeLLM } from './_core/llm';

export interface ReviewAnalysis {
  reviewId: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  sentimentScore: number; // -1 to 1
  confidence: number; // 0 to 1
  keyTopics: string[];
  emotions: string[];
  suggestions: string[];
}

export interface SentimentSummary {
  totalReviews: number;
  averageSentiment: number;
  positivePercentage: number;
  negativePercentage: number;
  neutralPercentage: number;
  topPositiveTopics: string[];
  topNegativeTopics: string[];
  commonEmotions: string[];
  actionItems: string[];
}

export interface ReviewInsight {
  theme: string;
  frequency: number;
  sentiment: 'positive' | 'negative';
  examples: string[];
  impact: 'high' | 'medium' | 'low';
}

class SentimentAnalysisEngine {
  /**
   * Analyze sentiment of a single review
   */
  async analyzeReview(reviewId: string, reviewText: string): Promise<ReviewAnalysis> {
    try {
      const prompt = `Analyze this customer review and provide detailed sentiment analysis.

Review: "${reviewText}"

Provide a JSON response with:
- sentiment: 'positive', 'negative', or 'neutral'
- sentimentScore: -1 (very negative) to 1 (very positive)
- confidence: 0-1 confidence in the analysis
- keyTopics: array of 2-4 main topics mentioned
- emotions: array of detected emotions (e.g., 'happy', 'frustrated', 'satisfied')
- suggestions: array of 1-2 actionable suggestions based on the review`;

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: 'You are an expert in sentiment analysis and natural language processing. Provide detailed, accurate sentiment analysis of customer reviews.',
          },
          { role: 'user', content: prompt },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'review_analysis',
            strict: true,
            schema: {
              type: 'object',
              properties: {
                sentiment: { type: 'string', enum: ['positive', 'negative', 'neutral'] },
                sentimentScore: { type: 'number' },
                confidence: { type: 'number' },
                keyTopics: {
                  type: 'array',
                  items: { type: 'string' },
                },
                emotions: {
                  type: 'array',
                  items: { type: 'string' },
                },
                suggestions: {
                  type: 'array',
                  items: { type: 'string' },
                },
              },
              required: ['sentiment', 'sentimentScore', 'confidence', 'keyTopics', 'emotions', 'suggestions'],
            },
          },
        },
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error('No response from LLM');
      }

      const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
      const analysis = JSON.parse(contentStr);

      return {
        reviewId,
        sentiment: analysis.sentiment,
        sentimentScore: Math.min(1, Math.max(-1, analysis.sentimentScore)),
        confidence: Math.min(1, Math.max(0, analysis.confidence)),
        keyTopics: analysis.keyTopics || [],
        emotions: analysis.emotions || [],
        suggestions: analysis.suggestions || [],
      };
    } catch (error) {
      console.error('[Sentiment Analysis] Review analysis failed:', error);
      throw error;
    }
  }

  /**
   * Batch analyze multiple reviews
   */
  async analyzeReviews(reviews: Array<{ id: string; text: string }>): Promise<ReviewAnalysis[]> {
    const analyses: ReviewAnalysis[] = [];

    for (const review of reviews) {
      try {
        const analysis = await this.analyzeReview(review.id, review.text);
        analyses.push(analysis);
      } catch (error) {
        console.error(`Failed to analyze review ${review.id}:`, error);
      }
    }

    return analyses;
  }

  /**
   * Generate sentiment summary from multiple reviews
   */
  generateSummary(analyses: ReviewAnalysis[]): SentimentSummary {
    if (analyses.length === 0) {
      return {
        totalReviews: 0,
        averageSentiment: 0,
        positivePercentage: 0,
        negativePercentage: 0,
        neutralPercentage: 0,
        topPositiveTopics: [],
        topNegativeTopics: [],
        commonEmotions: [],
        actionItems: [],
      };
    }

    // Count sentiments
    const sentimentCounts = {
      positive: analyses.filter(a => a.sentiment === 'positive').length,
      negative: analyses.filter(a => a.sentiment === 'negative').length,
      neutral: analyses.filter(a => a.sentiment === 'neutral').length,
    };

    // Calculate percentages
    const total = analyses.length;
    const positivePercentage = (sentimentCounts.positive / total) * 100;
    const negativePercentage = (sentimentCounts.negative / total) * 100;
    const neutralPercentage = (sentimentCounts.neutral / total) * 100;

    // Calculate average sentiment score
    const averageSentiment = analyses.reduce((sum, a) => sum + a.sentimentScore, 0) / total;

    // Extract top topics
    const topicFrequency: Record<string, { positive: number; negative: number }> = {};

    for (const analysis of analyses) {
      for (const topic of analysis.keyTopics) {
        if (!topicFrequency[topic]) {
          topicFrequency[topic] = { positive: 0, negative: 0 };
        }
        if (analysis.sentiment === 'positive') {
          topicFrequency[topic].positive += 1;
        } else if (analysis.sentiment === 'negative') {
          topicFrequency[topic].negative += 1;
        }
      }
    }

    const topPositiveTopics = Object.entries(topicFrequency)
      .sort((a, b) => b[1].positive - a[1].positive)
      .slice(0, 3)
      .map(([topic]) => topic);

    const topNegativeTopics = Object.entries(topicFrequency)
      .sort((a, b) => b[1].negative - a[1].negative)
      .slice(0, 3)
      .map(([topic]) => topic);

    // Extract common emotions
    const emotionFrequency: Record<string, number> = {};

    for (const analysis of analyses) {
      for (const emotion of analysis.emotions) {
        emotionFrequency[emotion] = (emotionFrequency[emotion] || 0) + 1;
      }
    }

    const commonEmotions = Object.entries(emotionFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([emotion]) => emotion);

    // Collect action items
    const actionItems = analyses
      .flatMap(a => a.suggestions)
      .filter((item, index, self) => self.indexOf(item) === index)
      .slice(0, 5);

    return {
      totalReviews: total,
      averageSentiment,
      positivePercentage,
      negativePercentage,
      neutralPercentage,
      topPositiveTopics,
      topNegativeTopics,
      commonEmotions,
      actionItems,
    };
  }

  /**
   * Identify key themes and insights from reviews
   */
  async identifyThemes(analyses: ReviewAnalysis[]): Promise<ReviewInsight[]> {
    try {
      // Group topics by sentiment
      const positiveTopics: Record<string, string[]> = {};
      const negativeTopics: Record<string, string[]> = {};

      for (const analysis of analyses) {
        for (const topic of analysis.keyTopics) {
          if (analysis.sentiment === 'positive') {
            if (!positiveTopics[topic]) positiveTopics[topic] = [];
            positiveTopics[topic].push(analysis.reviewId);
          } else if (analysis.sentiment === 'negative') {
            if (!negativeTopics[topic]) negativeTopics[topic] = [];
            negativeTopics[topic].push(analysis.reviewId);
          }
        }
      }

      const insights: ReviewInsight[] = [];

      // Create insights from positive topics
      for (const [topic, reviewIds] of Object.entries(positiveTopics)) {
        const frequency = reviewIds.length;
        const impact = frequency > 5 ? 'high' : frequency > 2 ? 'medium' : 'low';

        insights.push({
          theme: topic,
          frequency,
          sentiment: 'positive',
          examples: reviewIds.slice(0, 2),
          impact,
        });
      }

      // Create insights from negative topics
      for (const [topic, reviewIds] of Object.entries(negativeTopics)) {
        const frequency = reviewIds.length;
        const impact = frequency > 3 ? 'high' : frequency > 1 ? 'medium' : 'low';

        insights.push({
          theme: topic,
          frequency,
          sentiment: 'negative',
          examples: reviewIds.slice(0, 2),
          impact,
        });
      }

      // Sort by frequency
      insights.sort((a, b) => b.frequency - a.frequency);

      return insights;
    } catch (error) {
      console.error('[Sentiment Analysis] Theme identification failed:', error);
      return [];
    }
  }

  /**
   * Generate improvement recommendations based on sentiment analysis
   */
  async generateRecommendations(summary: SentimentSummary, productName: string): Promise<string[]> {
    try {
      const prompt = `Based on this sentiment analysis of customer reviews for "${productName}", provide 3-5 specific improvement recommendations.

Sentiment Summary:
- Positive: ${summary.positivePercentage.toFixed(1)}%
- Negative: ${summary.negativePercentage.toFixed(1)}%
- Neutral: ${summary.neutralPercentage.toFixed(1)}%
- Average Sentiment Score: ${summary.averageSentiment.toFixed(2)}/1.0

Top Positive Topics: ${summary.topPositiveTopics.join(', ') || 'None'}
Top Negative Topics: ${summary.topNegativeTopics.join(', ') || 'None'}
Common Emotions: ${summary.commonEmotions.join(', ') || 'None'}

Provide specific, actionable recommendations that address the negative topics and amplify the positive ones.`;

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: 'You are a product improvement consultant. Provide specific, actionable recommendations based on customer sentiment.',
          },
          { role: 'user', content: prompt },
        ],
      });

      const content = response.choices[0].message.content;
      const contentStr = typeof content === 'string' ? content : JSON.stringify(content);

      // Parse recommendations from response
      const recommendations = contentStr
        .split('\n')
        .filter(line => line.trim().length > 0 && !line.startsWith('Based on'))
        .slice(0, 5);

      return recommendations;
    } catch (error) {
      console.error('[Sentiment Analysis] Recommendation generation failed:', error);
      return [];
    }
  }

  /**
   * Detect sentiment trends over time
   */
  detectTrends(
    analyses: ReviewAnalysis[],
    timeData: Array<{ analysis: ReviewAnalysis; timestamp: number }>
  ): {
    trend: 'improving' | 'declining' | 'stable';
    trendStrength: number; // 0-1
    recentAverage: number;
    previousAverage: number;
  } {
    if (timeData.length < 2) {
      return {
        trend: 'stable',
        trendStrength: 0,
        recentAverage: 0,
        previousAverage: 0,
      };
    }

    // Split into recent and previous periods
    const midpoint = Math.floor(timeData.length / 2);
    const previousData = timeData.slice(0, midpoint);
    const recentData = timeData.slice(midpoint);

    const previousAverage = previousData.reduce((sum, d) => sum + d.analysis.sentimentScore, 0) / previousData.length;
    const recentAverage = recentData.reduce((sum, d) => sum + d.analysis.sentimentScore, 0) / recentData.length;

    const difference = recentAverage - previousAverage;
    const trendStrength = Math.abs(difference) / 2; // Normalize to 0-1

    let trend: 'improving' | 'declining' | 'stable' = 'stable';
    if (difference > 0.1) trend = 'improving';
    else if (difference < -0.1) trend = 'declining';

    return {
      trend,
      trendStrength: Math.min(1, trendStrength),
      recentAverage,
      previousAverage,
    };
  }
}

export const sentimentAnalysisEngine = new SentimentAnalysisEngine();

export default sentimentAnalysisEngine;
