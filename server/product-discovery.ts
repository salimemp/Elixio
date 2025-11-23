/**
 * Enhanced Product Discovery Service
 * Provides trending algorithms, personalized recommendations, and social proof features
 */

export interface TrendingProduct {
  id: string;
  name: string;
  price: number;
  rating: number;
  reviewCount: number;
  sales: number;
  trendScore: number;
  category: string;
  creatorId: string;
  image?: string;
}

export interface SocialProof {
  recentPurchases: Array<{
    productId: string;
    productName: string;
    buyerName: string;
    timestamp: Date;
    amount: number;
  }>;
  popularItems: TrendingProduct[];
  topRatedProducts: TrendingProduct[];
}

export interface PersonalizedRecommendation {
  productId: string;
  name: string;
  price: number;
  rating: number;
  relevanceScore: number;
  reason: string;
}

export class ProductDiscoveryService {
  private trendingCache: Map<string, TrendingProduct[]> = new Map();
  private socialProofCache: Map<string, SocialProof> = new Map();
  private lastCacheUpdate: number = 0;
  private cacheExpiry: number = 5 * 60 * 1000; // 5 minutes

  /**
   * Calculate trending score for a product based on multiple factors
   */
  calculateTrendingScore(
    sales: number,
    rating: number,
    reviewCount: number,
    recency: number,
    momentum: number
  ): number {
    const weights = {
      sales: 0.3,
      rating: 0.25,
      reviews: 0.2,
      recency: 0.15,
      momentum: 0.1,
    };

    // Normalize values (0-1 scale)
    const normalizedSales = Math.min(sales / 1000, 1);
    const normalizedRating = rating / 5;
    const normalizedReviews = Math.min(reviewCount / 500, 1);
    const normalizedRecency = recency; // Already 0-1
    const normalizedMomentum = momentum; // Already 0-1

    return (
      normalizedSales * weights.sales +
      normalizedRating * weights.rating +
      normalizedReviews * weights.reviews +
      normalizedRecency * weights.recency +
      normalizedMomentum * weights.momentum
    );
  }

  /**
   * Get trending products with caching
   */
  getTrendingProducts(category?: string): TrendingProduct[] {
    const cacheKey = category || 'all';
    const now = Date.now();

    // Return cached results if still valid
    if (
      this.trendingCache.has(cacheKey) &&
      now - this.lastCacheUpdate < this.cacheExpiry
    ) {
      return this.trendingCache.get(cacheKey) || [];
    }

    // In production, this would query the database
    const mockProducts: TrendingProduct[] = [
      {
        id: 'prod1',
        name: 'Digital Marketing Bundle',
        price: 49.99,
        rating: 4.8,
        reviewCount: 342,
        sales: 1250,
        trendScore: 0.92,
        category: 'marketing',
        creatorId: 'creator1',
      },
      {
        id: 'prod2',
        name: 'UI Design Kit',
        price: 29.99,
        rating: 4.7,
        reviewCount: 289,
        sales: 980,
        trendScore: 0.88,
        category: 'design',
        creatorId: 'creator2',
      },
      {
        id: 'prod3',
        name: 'Web Development Course',
        price: 79.99,
        rating: 4.9,
        reviewCount: 521,
        sales: 2100,
        trendScore: 0.95,
        category: 'education',
        creatorId: 'creator3',
      },
    ];

    const filtered = category
      ? mockProducts.filter((p) => p.category === category)
      : mockProducts;

    this.trendingCache.set(cacheKey, filtered);
    this.lastCacheUpdate = now;

    return filtered;
  }

  /**
   * Get personalized recommendations for a user
   */
  getPersonalizedRecommendations(
    userId: string,
    browsingHistory: string[],
    purchaseHistory: string[],
    preferences: string[]
  ): PersonalizedRecommendation[] {
    // Calculate user interests based on browsing and purchase history
    const userInterests = new Map<string, number>();

    // Weight browsing history
    for (const productId of browsingHistory) {
      const current = userInterests.get(productId) || 0;
      userInterests.set(productId, current + 1);
    }

    // Weight purchase history higher
    for (const productId of purchaseHistory) {
      const current = userInterests.get(productId) || 0;
      userInterests.set(productId, current + 3);
    }

    // Weight explicit preferences highest
    for (const preference of preferences) {
      const current = userInterests.get(preference) || 0;
      userInterests.set(preference, current + 5);
    }

    // In production, this would use collaborative filtering and ML models
    const mockRecommendations: PersonalizedRecommendation[] = [
      {
        productId: 'prod4',
        name: 'Advanced React Patterns',
        price: 59.99,
        rating: 4.8,
        relevanceScore: 0.94,
        reason: 'Based on your interest in web development',
      },
      {
        productId: 'prod5',
        name: 'Figma Design System',
        price: 39.99,
        rating: 4.7,
        relevanceScore: 0.89,
        reason: 'Popular with UI designers you follow',
      },
      {
        productId: 'prod6',
        name: 'SEO Mastery Guide',
        price: 44.99,
        rating: 4.6,
        relevanceScore: 0.85,
        reason: 'Complements your marketing interests',
      },
    ];

    return mockRecommendations.sort(
      (a, b) => b.relevanceScore - a.relevanceScore
    );
  }

  /**
   * Get social proof data (recent purchases, popular items)
   */
  getSocialProof(category?: string): SocialProof {
    const cacheKey = `social-${category || 'all'}`;
    const now = Date.now();

    if (
      this.socialProofCache.has(cacheKey) &&
      now - this.lastCacheUpdate < this.cacheExpiry
    ) {
      return this.socialProofCache.get(cacheKey)!;
    }

    // In production, this would query the database for real data
    const socialProof: SocialProof = {
      recentPurchases: [
        {
          productId: 'prod1',
          productName: 'Digital Marketing Bundle',
          buyerName: 'Alex M.',
          timestamp: new Date(Date.now() - 2 * 60000), // 2 minutes ago
          amount: 49.99,
        },
        {
          productId: 'prod3',
          productName: 'Web Development Course',
          buyerName: 'Jordan K.',
          timestamp: new Date(Date.now() - 5 * 60000), // 5 minutes ago
          amount: 79.99,
        },
        {
          productId: 'prod2',
          productName: 'UI Design Kit',
          buyerName: 'Casey L.',
          timestamp: new Date(Date.now() - 8 * 60000), // 8 minutes ago
          amount: 29.99,
        },
      ],
      popularItems: this.getTrendingProducts(category),
      topRatedProducts: [
        {
          id: 'prod3',
          name: 'Web Development Course',
          price: 79.99,
          rating: 4.9,
          reviewCount: 521,
          sales: 2100,
          trendScore: 0.95,
          category: 'education',
          creatorId: 'creator3',
        },
        {
          id: 'prod1',
          name: 'Digital Marketing Bundle',
          price: 49.99,
          rating: 4.8,
          reviewCount: 342,
          sales: 1250,
          trendScore: 0.92,
          category: 'marketing',
          creatorId: 'creator1',
        },
      ],
    };

    this.socialProofCache.set(cacheKey, socialProof);
    return socialProof;
  }

  /**
   * Get homepage personalization data
   */
  getHomepagePersonalization(userId: string, category?: string) {
    return {
      trending: this.getTrendingProducts(category),
      recommendations: this.getPersonalizedRecommendations(
        userId,
        [],
        [],
        [category || 'all']
      ),
      socialProof: this.getSocialProof(category),
    };
  }

  /**
   * Clear cache (for testing or manual refresh)
   */
  clearCache(): void {
    this.trendingCache.clear();
    this.socialProofCache.clear();
    this.lastCacheUpdate = 0;
  }
}

export const productDiscoveryService = new ProductDiscoveryService();
