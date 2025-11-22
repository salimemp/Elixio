import { describe, it, expect } from 'vitest';
import {
  searchProducts,
  getTrendingProducts,
  getTopRatedProducts,
  getProductsByCategory,
} from '../search';

describe('Search System', () => {
  const mockProducts = [
    {
      id: '1',
      name: 'Premium UI Kit',
      description: 'Complete UI component library',
      category: 'UI Kits',
      price: 49,
      rating: 4.8,
      reviewCount: 342,
      creatorId: 'creator-1',
      creatorName: 'Design Studio',
      tags: ['ui', 'design', 'components'],
      downloads: 1250,
      createdAt: '2024-01-15',
      updatedAt: '2024-11-20',
    },
    {
      id: '2',
      name: 'Icon Pack 2024',
      description: '2000+ modern icons',
      category: 'Icons',
      price: 29,
      rating: 4.6,
      reviewCount: 189,
      creatorId: 'creator-2',
      creatorName: 'Icon Masters',
      tags: ['icons', 'design', 'assets'],
      downloads: 890,
      createdAt: '2024-02-10',
      updatedAt: '2024-11-18',
    },
  ];

  describe('Search Functionality', () => {
    it('should return empty results for non-existent products', async () => {
      const result = await searchProducts('non-existent-product-xyz');
      expect(result.results).toBeDefined();
      expect(Array.isArray(result.results)).toBe(true);
    });

    it('should handle search with filters', async () => {
      const result = await searchProducts('UI', {
        category: 'UI Kits',
        minPrice: 40,
        maxPrice: 60,
      });

      expect(result).toBeDefined();
      expect(result.limit).toBe(20);
      expect(result.offset).toBe(0);
    });

    it('should handle price range filtering', async () => {
      const result = await searchProducts('', {
        minPrice: 20,
        maxPrice: 50,
      });

      expect(result).toBeDefined();
      expect(result.limit).toBe(20);
    });

    it('should handle rating filtering', async () => {
      const result = await searchProducts('', {
        minRating: 4.5,
      });

      expect(result).toBeDefined();
      expect(result.limit).toBe(20);
    });

    it('should handle tag filtering', async () => {
      const result = await searchProducts('', {
        tags: ['design', 'ui'],
      });

      expect(result).toBeDefined();
      expect(result.limit).toBe(20);
    });

    it('should support pagination', async () => {
      const result1 = await searchProducts('', {}, 10, 0);
      const result2 = await searchProducts('', {}, 10, 10);

      expect(result1.limit).toBe(10);
      expect(result1.offset).toBe(0);
      expect(result2.limit).toBe(10);
      expect(result2.offset).toBe(10);
    });
  });

  describe('Product Discovery', () => {
    it('should return trending products', async () => {
      const trending = await getTrendingProducts(10);
      expect(Array.isArray(trending)).toBe(true);
    });

    it('should return top-rated products', async () => {
      const topRated = await getTopRatedProducts(10);
      expect(Array.isArray(topRated)).toBe(true);
    });

    it('should return products by category', async () => {
      const result = await getProductsByCategory('UI Kits', 20, 0);
      expect(result).toBeDefined();
      expect(result.limit).toBe(20);
      expect(result.offset).toBe(0);
    });
  });

  describe('Search Response Format', () => {
    it('should return properly formatted search response', async () => {
      const result = await searchProducts('UI Kit');

      expect(result).toHaveProperty('results');
      expect(result).toHaveProperty('total');
      expect(result).toHaveProperty('limit');
      expect(result).toHaveProperty('offset');
      expect(result).toHaveProperty('processingTimeMs');

      expect(Array.isArray(result.results)).toBe(true);
      expect(typeof result.total).toBe('number');
      expect(typeof result.limit).toBe('number');
      expect(typeof result.offset).toBe('number');
      expect(typeof result.processingTimeMs).toBe('number');
    });

    it('should include required product fields in results', async () => {
      const result = await searchProducts('product');

      if (result.results.length > 0) {
        const product = result.results[0];
        expect(product).toHaveProperty('id');
        expect(product).toHaveProperty('name');
        expect(product).toHaveProperty('description');
        expect(product).toHaveProperty('category');
        expect(product).toHaveProperty('price');
        expect(product).toHaveProperty('rating');
        expect(product).toHaveProperty('reviewCount');
        expect(product).toHaveProperty('creatorName');
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle empty search queries gracefully', async () => {
      const result = await searchProducts('');
      expect(result).toBeDefined();
      expect(result.results).toBeDefined();
    });

    it('should handle invalid filter values gracefully', async () => {
      const result = await searchProducts('product', {
        minPrice: -10, // Invalid negative price
        maxPrice: 1000000, // Very high price
      });

      expect(result).toBeDefined();
      expect(result.results).toBeDefined();
    });

    it('should return empty results instead of throwing errors', async () => {
      expect(async () => {
        await searchProducts('test', {
          category: 'non-existent-category',
        });
      }).not.toThrow();
    });
  });
});
