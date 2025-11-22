import { describe, it, expect } from 'vitest';
import {
  getContentBasedRecommendations,
  getCollaborativeRecommendations,
  getHybridRecommendations,
  getTrendingRecommendations,
  getComprehensiveRecommendations,
} from '../recommendations';

describe('Recommendation Engine', () => {
  const mockProducts = [
    {
      id: '1',
      name: 'Premium UI Kit',
      category: 'UI Kits',
      price: 49,
      rating: 4.8,
      tags: ['ui', 'design', 'components'],
      creatorId: 'creator-1',
    },
    {
      id: '2',
      name: 'Icon Pack 2024',
      category: 'Icons',
      price: 29,
      rating: 4.6,
      tags: ['icons', 'design', 'assets'],
      creatorId: 'creator-2',
    },
    {
      id: '3',
      name: 'Typography Guide',
      category: 'Typography',
      price: 39,
      rating: 4.5,
      tags: ['typography', 'design', 'fonts'],
      creatorId: 'creator-3',
    },
    {
      id: '4',
      name: 'Color Palette Generator',
      category: 'Tools',
      price: 19,
      rating: 4.3,
      tags: ['tools', 'design', 'colors'],
      creatorId: 'creator-4',
    },
  ];

  const mockUserProfile = {
    userId: 'user-1',
    purchaseHistory: ['1', '2'],
    viewedProducts: ['3'],
    ratings: { '1': 5, '2': 4 },
    preferences: {
      categories: ['UI Kits', 'Icons', 'Typography'],
      priceRange: [0, 100] as [number, number],
      minRating: 4.0,
    },
  };

  const mockUsers = [
    {
      userId: 'user-1',
      purchaseHistory: ['1', '2'],
      viewedProducts: ['3'],
      ratings: { '1': 5, '2': 4 },
      preferences: {
        categories: ['UI Kits', 'Icons'],
        priceRange: [0, 100] as [number, number],
        minRating: 4.0,
      },
    },
    {
      userId: 'user-2',
      purchaseHistory: ['1', '3'],
      viewedProducts: ['2'],
      ratings: { '1': 4, '3': 5 },
      preferences: {
        categories: ['UI Kits', 'Typography'],
        priceRange: [0, 100] as [number, number],
        minRating: 4.0,
      },
    },
  ];

  describe('Content-Based Recommendations', () => {
    it('should return recommendations based on purchase history', () => {
      const recommendations = getContentBasedRecommendations(
        mockUserProfile,
        mockProducts,
        5
      );

      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBeLessThanOrEqual(5);
    });

    it('should not recommend already purchased products', () => {
      const recommendations = getContentBasedRecommendations(
        mockUserProfile,
        mockProducts,
        10
      );

      const purchasedIds = new Set(mockUserProfile.purchaseHistory);
      for (const rec of recommendations) {
        expect(purchasedIds.has(rec.productId)).toBe(false);
      }
    });

    it('should include recommendation reason', () => {
      const recommendations = getContentBasedRecommendations(
        mockUserProfile,
        mockProducts,
        5
      );

      for (const rec of recommendations) {
        expect(rec.reason).toBeDefined();
        expect(rec.reason.length).toBeGreaterThan(0);
      }
    });

    it('should include confidence score', () => {
      const recommendations = getContentBasedRecommendations(
        mockUserProfile,
        mockProducts,
        5
      );

      for (const rec of recommendations) {
        expect(rec.confidence).toBeGreaterThanOrEqual(0);
        expect(rec.confidence).toBeLessThanOrEqual(1);
      }
    });

    it('should return empty array if no purchase history', () => {
      const emptyUserProfile = {
        ...mockUserProfile,
        purchaseHistory: [],
      };

      const recommendations = getContentBasedRecommendations(
        emptyUserProfile,
        mockProducts,
        5
      );

      expect(recommendations.length).toBe(0);
    });
  });

  describe('Collaborative Filtering', () => {
    it('should return recommendations from similar users', () => {
      const recommendations = getCollaborativeRecommendations(
        mockUserProfile,
        mockUsers,
        mockProducts,
        5
      );

      expect(Array.isArray(recommendations)).toBe(true);
    });

    it('should not recommend already purchased products', () => {
      const recommendations = getCollaborativeRecommendations(
        mockUserProfile,
        mockUsers,
        mockProducts,
        10
      );

      const purchasedIds = new Set(mockUserProfile.purchaseHistory);
      for (const rec of recommendations) {
        expect(purchasedIds.has(rec.productId)).toBe(false);
      }
    });
  });

  describe('Hybrid Recommendations', () => {
    it('should combine content-based and collaborative filtering', () => {
      const recommendations = getHybridRecommendations(
        mockUserProfile,
        mockUsers,
        mockProducts,
        5
      );

      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBeLessThanOrEqual(5);
    });

    it('should return sorted recommendations by score', () => {
      const recommendations = getHybridRecommendations(
        mockUserProfile,
        mockUsers,
        mockProducts,
        10
      );

      for (let i = 0; i < recommendations.length - 1; i++) {
        expect(recommendations[i].score).toBeGreaterThanOrEqual(recommendations[i + 1].score);
      }
    });
  });

  describe('Trending Recommendations', () => {
    it('should return trending products based on preferences', () => {
      const recommendations = getTrendingRecommendations(mockUserProfile, mockProducts, 5);

      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBeLessThanOrEqual(5);
    });

    it('should respect category preferences', () => {
      const recommendations = getTrendingRecommendations(mockUserProfile, mockProducts, 10);

      const preferredCategories = new Set(mockUserProfile.preferences.categories);
      for (const rec of recommendations) {
        const product = mockProducts.find(p => p.id === rec.productId);
        if (preferredCategories.size > 0) {
          expect(preferredCategories.has(product?.category || '')).toBe(true);
        }
      }
    });

    it('should respect price range preferences', () => {
      const recommendations = getTrendingRecommendations(mockUserProfile, mockProducts, 10);

      const [minPrice, maxPrice] = mockUserProfile.preferences.priceRange;
      for (const rec of recommendations) {
        const product = mockProducts.find(p => p.id === rec.productId);
        expect(product?.price).toBeGreaterThanOrEqual(minPrice);
        expect(product?.price).toBeLessThanOrEqual(maxPrice);
      }
    });

    it('should respect minimum rating preference', () => {
      const recommendations = getTrendingRecommendations(mockUserProfile, mockProducts, 10);

      const minRating = mockUserProfile.preferences.minRating;
      for (const rec of recommendations) {
        const product = mockProducts.find(p => p.id === rec.productId);
        expect(product?.rating).toBeGreaterThanOrEqual(minRating);
      }
    });
  });

  describe('Comprehensive Recommendations', () => {
    it('should return comprehensive recommendations', async () => {
      const recommendations = await getComprehensiveRecommendations(
        mockUserProfile,
        mockUsers,
        mockProducts,
        5
      );

      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBeLessThanOrEqual(5);
    });

    it('should always return some recommendations', async () => {
      const recommendations = await getComprehensiveRecommendations(
        mockUserProfile,
        mockUsers,
        mockProducts,
        10
      );

      expect(recommendations.length).toBeGreaterThan(0);
    });

    it('should include recommendation metadata', async () => {
      const recommendations = await getComprehensiveRecommendations(
        mockUserProfile,
        mockUsers,
        mockProducts,
        5
      );

      for (const rec of recommendations) {
        expect(rec.productId).toBeDefined();
        expect(rec.score).toBeDefined();
        expect(rec.reason).toBeDefined();
        expect(rec.confidence).toBeDefined();
      }
    });
  });

  describe('Recommendation Quality', () => {
    it('should have reasonable score ranges', () => {
      const recommendations = getHybridRecommendations(
        mockUserProfile,
        mockUsers,
        mockProducts,
        10
      );

      for (const rec of recommendations) {
        expect(rec.score).toBeGreaterThanOrEqual(0);
        expect(rec.score).toBeLessThanOrEqual(1);
      }
    });

    it('should have confidence between 0 and 1', () => {
      const recommendations = getHybridRecommendations(
        mockUserProfile,
        mockUsers,
        mockProducts,
        10
      );

      for (const rec of recommendations) {
        expect(rec.confidence).toBeGreaterThanOrEqual(0);
        expect(rec.confidence).toBeLessThanOrEqual(1);
      }
    });
  });
});
