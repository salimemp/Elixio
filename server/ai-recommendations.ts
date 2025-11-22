/**
 * AI-Powered Recommendation Engine
 * Uses LLM to generate personalized product recommendations
 */

import { invokeLLM } from './_core/llm';

export interface UserBehavior {
  userId: string;
  browsingHistory: Array<{ productId: string; category: string; timestamp: number }>;
  purchaseHistory: Array<{ productId: string; amount: number; timestamp: number }>;
  ratings: Record<string, number>; // productId -> rating
  searchQueries: string[];
  timeSpentOnProducts: Record<string, number>; // productId -> milliseconds
}

export interface ProductProfile {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  rating: number;
  tags: string[];
  similarProducts: string[];
}

export interface AIRecommendation {
  productId: string;
  score: number;
  reason: string;
  confidence: number;
  personalizationFactors: string[];
}

class AIRecommendationEngine {
  /**
   * Generate personalized recommendations using LLM
   */
  async generateRecommendations(
    userBehavior: UserBehavior,
    availableProducts: ProductProfile[],
    limit: number = 10
  ): Promise<AIRecommendation[]> {
    try {
      // Build user profile summary
      const recentPurchases = userBehavior.purchaseHistory
        .slice(-5)
        .map(p => availableProducts.find(prod => prod.id === p.productId)?.name)
        .filter(Boolean);

      const browsingCategoriesSet = new Set(userBehavior.browsingHistory.map(b => b.category));
      const browsingCategories = Array.from(browsingCategoriesSet);
      const averageRating = Object.values(userBehavior.ratings).length > 0
        ? Object.values(userBehavior.ratings).reduce((a, b) => a + b, 0) / Object.values(userBehavior.ratings).length
        : 0;

      const recentSearches = userBehavior.searchQueries.slice(-5).join(', ') || 'None';
      const productsListStr = availableProducts
        .slice(0, 50)
        .map(p => `- ${p.name} (${p.category}, $${p.price}, Rating: ${p.rating}/5, Tags: ${p.tags.join(', ')})`)  
        .join('\n');

      const prompt = `You are a product recommendation expert. Based on the following user profile, recommend the top ${limit} products that would be most valuable to this user.

User Profile:
- Recent Purchases: ${recentPurchases.join(', ') || 'None'}
- Interested Categories: ${browsingCategories.join(', ') || 'All'}
- Average Rating Given: ${averageRating.toFixed(1)}/5
- Search Interests: ${recentSearches}

Available Products:
${productsListStr}

Return a JSON array with objects containing:
- productId: the product name (must match exactly)
- score: 0-1 confidence score
- reason: brief explanation of why this product is recommended
- personalizationFactors: array of 2-3 factors that influenced the recommendation`;

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: 'You are a product recommendation expert. Provide thoughtful, personalized recommendations based on user behavior and preferences.',
          },
          { role: 'user', content: prompt },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'recommendations',
            strict: true,
            schema: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { type: 'string' },
                  score: { type: 'number' },
                  reason: { type: 'string' },
                  personalizationFactors: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                },
                required: ['productId', 'score', 'reason', 'personalizationFactors'],
              },
            },
          },
        },
      });

      const content = response.choices[0].message.content;
      if (!content) return [];

      const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
      const recs = JSON.parse(contentStr);

      const recsList = Array.isArray(recs) ? recs : [];
      return recsList.map((rec: any) => ({
        productId: rec.productId,
        score: Math.min(1, Math.max(0, rec.score)),
        reason: rec.reason,
        confidence: Math.min(1, Math.max(0, rec.score)),
        personalizationFactors: rec.personalizationFactors || [],
      }));
    } catch (error) {
      console.error('[AI Recommendations] LLM generation failed:', error);
      return [];
    }
  }

  /**
   * Analyze user behavior patterns
   */
  analyzeUserBehavior(behavior: UserBehavior): {
    primaryInterests: string[];
    purchasingPower: 'low' | 'medium' | 'high';
    engagementLevel: 'low' | 'medium' | 'high';
    lastActive: Date;
    preferredCategories: string[];
  } {
    const totalSpent = behavior.purchaseHistory.reduce((sum, p) => sum + p.amount, 0);
    const purchasingPower = totalSpent > 1000 ? 'high' : totalSpent > 100 ? 'medium' : 'low';

    const browsingFrequency = behavior.browsingHistory.length;
    const engagementLevel = browsingFrequency > 50 ? 'high' : browsingFrequency > 10 ? 'medium' : 'low';

    const allTimestamps = [
      ...behavior.browsingHistory.map(b => b.timestamp),
      ...behavior.purchaseHistory.map(p => p.timestamp),
    ];
    const lastActive = new Date(
      allTimestamps.length > 0 ? Math.max(...allTimestamps) : Date.now()
    );

    const categoryFrequency: Record<string, number> = {};
    for (const item of behavior.browsingHistory) {
      categoryFrequency[item.category] = (categoryFrequency[item.category] || 0) + 1;
    }

    const preferredCategoriesArray = Object.entries(categoryFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([cat]) => cat);
    const preferredCategories = preferredCategoriesArray;

    const interestsSet = new Set([
      ...behavior.searchQueries.slice(-5),
      ...preferredCategories,
    ]);
    const primaryInterests = Array.from(interestsSet).slice(0, 5);

    return {
      primaryInterests,
      purchasingPower,
      engagementLevel,
      lastActive,
      preferredCategories,
    };
  }

  /**
   * Predict next product user might want
   */
  async predictNextProduct(
    userBehavior: UserBehavior,
    availableProducts: ProductProfile[]
  ): Promise<{ productId: string; probability: number; reason: string } | null> {
    try {
      const analysis = this.analyzeUserBehavior(userBehavior);

      const recentBrowsing = userBehavior.browsingHistory
        .slice(-3)
        .map(b => b.category)
        .join(' -> ');
      const productsStr = availableProducts
        .slice(0, 30)
        .map(p => `- ${p.name} (${p.category}, $${p.price})`)
        .join('\n');

      const prompt = `Based on this user's behavior, predict what product they are most likely to purchase next.

User Analysis:
- Primary Interests: ${analysis.primaryInterests.join(', ')}
- Purchasing Power: ${analysis.purchasingPower}
- Engagement Level: ${analysis.engagementLevel}
- Preferred Categories: ${analysis.preferredCategories.join(', ')}

Recent Browsing: ${recentBrowsing}

Available Products:
${productsStr}

Return a JSON object with:
- productId: the product name (must match exactly)
- probability: 0-1 likelihood of purchase
- reason: why this product is predicted`;

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: 'You are a predictive analytics expert. Analyze user behavior and predict their next likely purchase.',
          },
          { role: 'user', content: prompt },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'prediction',
            strict: true,
            schema: {
              type: 'object',
              properties: {
                productId: { type: 'string' },
                probability: { type: 'number' },
                reason: { type: 'string' },
              },
              required: ['productId', 'probability', 'reason'],
            },
          },
        },
      });

      const content = response.choices[0].message.content;
      if (!content) return null;

      const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
      const prediction = JSON.parse(contentStr);

      return {
        productId: prediction.productId,
        probability: Math.min(1, Math.max(0, prediction.probability)),
        reason: prediction.reason,
      };
    } catch (error) {
      console.error('[AI Recommendations] Prediction failed:', error);
      return null;
    }
  }


  /**
   * Find similar users for collaborative recommendations
   */
  findSimilarUsers(
    targetUser: UserBehavior,
    allUsers: UserBehavior[],
    limit: number = 5
  ): UserBehavior[] {
    const targetAnalysis = this.analyzeUserBehavior(targetUser);
    const targetCategories = new Set(targetAnalysis.preferredCategories);

    const similarities = allUsers
      .filter(user => user.userId !== targetUser.userId)
      .map(user => {
        const userAnalysis = this.analyzeUserBehavior(user);
        const userCategories = new Set(userAnalysis.preferredCategories);

        // Calculate Jaccard similarity for categories
        const targetCategoriesArray = Array.from(targetCategories);
        const userCategoriesArray = Array.from(userCategories);
        const intersection = new Set(targetCategoriesArray.filter(x => userCategories.has(x)));
        const union = new Set([...targetCategoriesArray, ...userCategoriesArray]);

        const categorySimilarity = union.size > 0 ? intersection.size / union.size : 0;

        // Consider purchasing power similarity
        const powerMap = { low: 0, medium: 1, high: 2 };
        const powerDiff = Math.abs(powerMap[targetAnalysis.purchasingPower] - powerMap[userAnalysis.purchasingPower]);
        const powerSimilarity = 1 - powerDiff / 2;

        const totalSimilarity = (categorySimilarity * 0.7 + powerSimilarity * 0.3);

        return { user, similarity: totalSimilarity };
      })
      .filter(({ similarity }) => similarity > 0.3)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit)
      .map(({ user }) => user);

    return similarities as UserBehavior[];
  }
}

export const aiRecommendationEngine = new AIRecommendationEngine();

export default aiRecommendationEngine;
