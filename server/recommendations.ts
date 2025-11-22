import { invokeLLM } from './_core/llm';

interface UserProfile {
  userId: string;
  purchaseHistory: string[]; // Product IDs
  viewedProducts: string[];
  ratings: Record<string, number>; // productId -> rating
  preferences: {
    categories: string[];
    priceRange: [number, number];
    minRating: number;
  };
}

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  tags: string[];
  creatorId: string;
}

interface Recommendation {
  productId: string;
  score: number;
  reason: string;
  confidence: number;
}

/**
 * Calculate similarity between two products
 */
function calculateProductSimilarity(product1: Product, product2: Product): number {
  let similarity = 0;

  // Category similarity (40%)
  if (product1.category === product2.category) {
    similarity += 0.4;
  }

  // Price range similarity (20%)
  const priceDiff = Math.abs(product1.price - product2.price);
  const maxPrice = Math.max(product1.price, product2.price);
  const priceSimil = Math.max(0, 1 - priceDiff / (maxPrice || 1));
  similarity += priceSimil * 0.2;

  // Tag similarity (20%)
  const commonTags = product1.tags.filter(tag => product2.tags.includes(tag));
  const tagSimilarity = commonTags.length / Math.max(product1.tags.length, product2.tags.length, 1);
  similarity += tagSimilarity * 0.2;

  // Rating similarity (20%)
  const ratingDiff = Math.abs(product1.rating - product2.rating);
  const ratingSimilarity = Math.max(0, 1 - ratingDiff / 5);
  similarity += ratingSimilarity * 0.2;

  return similarity;
}

/**
 * Collaborative filtering: Find users with similar purchase history
 */
function findSimilarUsers(
  userProfile: UserProfile,
  allUsers: UserProfile[]
): UserProfile[] {
  return allUsers
    .filter(user => user.userId !== userProfile.userId)
    .map(user => {
      // Calculate Jaccard similarity
      const userPurchases = new Set(userProfile.purchaseHistory);
      const otherPurchases = new Set(user.purchaseHistory);

      const userPurchasesArray = Array.from(userPurchases);
      const otherPurchasesArray = Array.from(otherPurchases);

      const intersection = new Set(
        userPurchasesArray.filter(x => otherPurchases.has(x))
      );
      const union = new Set([...userPurchasesArray, ...otherPurchasesArray]);

      const similarity = union.size > 0 ? intersection.size / union.size : 0;

      return { user, similarity };
    })
    .filter(({ similarity }) => similarity > 0)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 10)
    .map(({ user }) => user);
}

/**
 * Get content-based recommendations
 */
export function getContentBasedRecommendations(
  userProfile: UserProfile,
  allProducts: Product[],
  limit: number = 10
): Recommendation[] {
  const purchasedProducts = allProducts.filter(p =>
    userProfile.purchaseHistory.includes(p.id)
  );

  if (purchasedProducts.length === 0) {
    return [];
  }

  const recommendations: Record<string, Recommendation> = {};

  // For each purchased product, find similar products
  for (const purchasedProduct of purchasedProducts) {
    for (const candidate of allProducts) {
      // Skip already purchased and viewed products
      if (
        userProfile.purchaseHistory.includes(candidate.id) ||
        userProfile.viewedProducts.includes(candidate.id)
      ) {
        continue;
      }

      const similarity = calculateProductSimilarity(purchasedProduct, candidate);

      if (similarity > 0.3) {
        const key = candidate.id;
        const userRating = userProfile.ratings[purchasedProduct.id] || 3;
        const score = similarity * (userRating / 5);

        if (!recommendations[key] || recommendations[key].score < score) {
          recommendations[key] = {
            productId: candidate.id,
            score,
            reason: `Similar to ${purchasedProduct.name}`,
            confidence: similarity,
          };
        }
      }
    }
  }

  return Object.values(recommendations)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Get collaborative filtering recommendations
 */
export function getCollaborativeRecommendations(
  userProfile: UserProfile,
  allUsers: UserProfile[],
  allProducts: Product[],
  limit: number = 10
): Recommendation[] {
  const similarUsers = findSimilarUsers(userProfile, allUsers);

  if (similarUsers.length === 0) {
    return [];
  }

  const recommendations: Record<string, Recommendation> = {};
  const userPurchases = new Set(userProfile.purchaseHistory);

  // Find products purchased by similar users
  for (const similarUser of similarUsers) {
    for (const productId of similarUser.purchaseHistory) {
      if (userPurchases.has(productId)) {
        continue; // Skip already purchased
      }

      const product = allProducts.find(p => p.id === productId);
      if (!product) continue;

      const key = productId;
      const score = (similarUser.ratings[productId] || 3) / 5;

      if (!recommendations[key] || recommendations[key].score < score) {
        recommendations[key] = {
          productId,
          score,
          reason: `Popular among users like you`,
          confidence: 0.7,
        };
      }
    }
  }

  return Object.values(recommendations)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Get hybrid recommendations combining multiple strategies
 */
export function getHybridRecommendations(
  userProfile: UserProfile,
  allUsers: UserProfile[],
  allProducts: Product[],
  limit: number = 10
): Recommendation[] {
  const contentBased = getContentBasedRecommendations(userProfile, allProducts, limit);
  const collaborative = getCollaborativeRecommendations(userProfile, allUsers, allProducts, limit);

  // Combine and deduplicate
  const combined: Record<string, Recommendation> = {};

  // Add content-based (60% weight)
  for (const rec of contentBased) {
    combined[rec.productId] = {
      ...rec,
      score: rec.score * 0.6,
      confidence: rec.confidence * 0.6,
    };
  }

  // Add collaborative (40% weight)
  for (const rec of collaborative) {
    if (combined[rec.productId]) {
      combined[rec.productId].score += rec.score * 0.4;
      combined[rec.productId].confidence += rec.confidence * 0.4;
      combined[rec.productId].reason += ` & ${rec.reason}`;
    } else {
      combined[rec.productId] = {
        ...rec,
        score: rec.score * 0.4,
        confidence: rec.confidence * 0.4,
      };
    }
  }

  return Object.values(combined)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Get trending recommendations based on category
 */
export function getTrendingRecommendations(
  userProfile: UserProfile,
  allProducts: Product[],
  limit: number = 10
): Recommendation[] {
  const userCategories = userProfile.preferences.categories;

  const recommendations = allProducts
    .filter(p => {
      // Filter by user's preferred categories
      if (userCategories.length > 0 && !userCategories.includes(p.category)) {
        return false;
      }

      // Filter by price range
      const [minPrice, maxPrice] = userProfile.preferences.priceRange;
      if (p.price < minPrice || p.price > maxPrice) {
        return false;
      }

      // Filter by minimum rating
      if (p.rating < userProfile.preferences.minRating) {
        return false;
      }

      // Skip already purchased
      if (userProfile.purchaseHistory.includes(p.id)) {
        return false;
      }

      return true;
    })
    .map(p => ({
      productId: p.id,
      score: p.rating * 0.7 + (p.price / 100) * 0.3, // Rating-weighted score
      reason: `Trending in ${p.category}`,
      confidence: Math.min(p.rating / 5, 1),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return recommendations;
}

/**
 * Get LLM-powered personalized recommendations
 */
export async function getLLMRecommendations(
  userProfile: UserProfile,
  allProducts: Product[],
  limit: number = 10
): Promise<Recommendation[]> {
  try {
    const purchaseHistory = userProfile.purchaseHistory
      .map(id => allProducts.find(p => p.id === id)?.name)
      .filter(Boolean)
      .join(', ');

    const prompt = `Based on a user who has purchased: "${purchaseHistory}"
    
From this list of products, recommend the top ${limit} that would be most valuable:
${allProducts.map(p => `- ${p.name} (${p.category}, $${p.price}, Rating: ${p.rating}/5)`).join('\n')}

Return a JSON array with objects containing:
- productId: the product name
- reason: why this product is recommended
- score: 0-1 confidence score`;

    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: 'You are a product recommendation expert. Provide thoughtful, personalized recommendations.',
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
                reason: { type: 'string' },
                score: { type: 'number' },
              },
              required: ['productId', 'reason', 'score'],
            },
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    if (!content) return [];

    const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
    const recs = JSON.parse(contentStr);

    return recs.map((rec: any) => ({
      productId: rec.productId,
      score: rec.score,
      reason: rec.reason,
      confidence: rec.score,
    }));
  } catch (error) {
    console.error('[Recommendations] LLM recommendation failed:', error);
    return [];
  }
}

/**
 * Get comprehensive recommendations combining all strategies
 */
export async function getComprehensiveRecommendations(
  userProfile: UserProfile,
  allUsers: UserProfile[],
  allProducts: Product[],
  limit: number = 10
): Promise<Recommendation[]> {
  // Start with hybrid approach
  const hybrid = getHybridRecommendations(userProfile, allUsers, allProducts, limit * 2);

  // If hybrid returns results, use them
  if (hybrid.length > 0) {
    return hybrid.slice(0, limit);
  }

  // Fallback to trending
  const trending = getTrendingRecommendations(userProfile, allProducts, limit);
  if (trending.length > 0) {
    return trending;
  }

  // Last resort: return top-rated products
  return allProducts
    .map(p => ({
      productId: p.id,
      score: p.rating / 5,
      reason: 'Top-rated product',
      confidence: 0.5,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export default {
  getContentBasedRecommendations,
  getCollaborativeRecommendations,
  getHybridRecommendations,
  getTrendingRecommendations,
  getLLMRecommendations,
  getComprehensiveRecommendations,
};
