import { MeiliSearch } from 'meilisearch';

interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  rating: number;
  reviewCount: number;
  creatorId: string;
  creatorName: string;
  tags: string[];
  downloads: number;
  createdAt: string;
  updatedAt: string;
}

interface SearchFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  tags?: string[];
}

interface SearchResult {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  rating: number;
  reviewCount: number;
  creatorName: string;
}

interface SearchResponse {
  results: SearchResult[];
  total: number;
  limit: number;
  offset: number;
  processingTimeMs: number;
}

// Initialize Meilisearch client
const meilisearch = new MeiliSearch({
  host: process.env.MEILISEARCH_URL || 'http://localhost:7700',
  apiKey: process.env.MEILISEARCH_API_KEY || 'masterKey',
});

/**
 * Initialize search index
 */
export async function initializeSearchIndex(): Promise<void> {
  try {
    const index = meilisearch.index('products');

    // Configure searchable attributes
    await index.updateSearchableAttributes([
      'name',
      'description',
      'category',
      'tags',
      'creatorName',
    ]);

    // Configure filterable attributes
    await index.updateFilterableAttributes([
      'category',
      'price',
      'rating',
      'creatorId',
      'tags',
    ]);

    // Configure sortable attributes
    await index.updateSortableAttributes([
      'price',
      'rating',
      'downloads',
      'createdAt',
      'reviewCount',
    ]);

    console.log('[Search] Meilisearch index initialized');
  } catch (error) {
    console.error('[Search] Failed to initialize index:', error);
  }
}

/**
 * Index a product for search
 */
export async function indexProduct(product: Product): Promise<void> {
  try {
    const index = meilisearch.index('products');
    await index.addDocuments([product], { primaryKey: 'id' });
  } catch (error) {
    console.error('[Search] Failed to index product:', error);
  }
}

/**
 * Bulk index products
 */
export async function bulkIndexProducts(products: Product[]): Promise<void> {
  try {
    const index = meilisearch.index('products');
    await index.addDocuments(products, { primaryKey: 'id' });
  } catch (error) {
    console.error('[Search] Failed to bulk index products:', error);
  }
}

/**
 * Search products with filters
 */
export async function searchProducts(
  query: string,
  filters?: SearchFilters,
  limit: number = 20,
  offset: number = 0
): Promise<SearchResponse> {
  try {
    const index = meilisearch.index('products');

    // Build filter string
    let filterString = '';
    if (filters) {
      const conditions: string[] = [];

      if (filters.category) {
        conditions.push(`category = "${filters.category}"`);
      }

      if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        if (filters.minPrice !== undefined && filters.maxPrice !== undefined) {
          conditions.push(`price >= ${filters.minPrice} AND price <= ${filters.maxPrice}`);
        } else if (filters.minPrice !== undefined) {
          conditions.push(`price >= ${filters.minPrice}`);
        } else if (filters.maxPrice !== undefined) {
          conditions.push(`price <= ${filters.maxPrice}`);
        }
      }

      if (filters.minRating !== undefined) {
        conditions.push(`rating >= ${filters.minRating}`);
      }

      if (filters.tags && filters.tags.length > 0) {
        const tagConditions = filters.tags.map(tag => `tags = "${tag}"`).join(' OR ');
        conditions.push(`(${tagConditions})`);
      }

      filterString = conditions.join(' AND ');
    }

    const searchParams: any = {
      limit,
      offset,
      attributesToRetrieve: [
        'id',
        'name',
        'description',
        'category',
        'price',
        'rating',
        'reviewCount',
        'creatorName',
      ],
    };

    if (filterString) {
      searchParams.filter = filterString;
    }

    const results = await index.search(query, searchParams);

    return {
      results: results.hits as SearchResult[],
      total: results.estimatedTotalHits || 0,
      limit,
      offset,
      processingTimeMs: results.processingTimeMs || 0,
    };
  } catch (error) {
    console.error('[Search] Search failed:', error);
    return {
      results: [],
      total: 0,
      limit,
      offset,
      processingTimeMs: 0,
    };
  }
}

/**
 * Get product suggestions
 */
export async function getProductSuggestions(
  query: string,
  limit: number = 10
): Promise<string[]> {
  try {
    const index = meilisearch.index('products');
    const results = await index.search(query, {
      limit,
      attributesToRetrieve: ['name'],
    });

    return results.hits.map((hit: any) => hit.name);
  } catch (error) {
    console.error('[Search] Failed to get suggestions:', error);
    return [];
  }
}

/**
 * Get trending products
 */
export async function getTrendingProducts(limit: number = 10): Promise<SearchResult[]> {
  try {
    const index = meilisearch.index('products');
    const results = await index.search('', {
      limit,
      sort: ['downloads:desc'],
      attributesToRetrieve: [
        'id',
        'name',
        'description',
        'category',
        'price',
        'rating',
        'reviewCount',
        'creatorName',
      ],
    });

    return results.hits as SearchResult[];
  } catch (error) {
    console.error('[Search] Failed to get trending products:', error);
    return [];
  }
}

/**
 * Get top-rated products
 */
export async function getTopRatedProducts(limit: number = 10): Promise<SearchResult[]> {
  try {
    const index = meilisearch.index('products');
    const results = await index.search('', {
      limit,
      filter: 'rating >= 4.0',
      sort: ['rating:desc'],
      attributesToRetrieve: [
        'id',
        'name',
        'description',
        'category',
        'price',
        'rating',
        'reviewCount',
        'creatorName',
      ],
    });

    return results.hits as SearchResult[];
  } catch (error) {
    console.error('[Search] Failed to get top-rated products:', error);
    return [];
  }
}

/**
 * Get products by category
 */
export async function getProductsByCategory(
  category: string,
  limit: number = 20,
  offset: number = 0
): Promise<SearchResponse> {
  return searchProducts('', { category }, limit, offset);
}

/**
 * Update product in search index
 */
export async function updateProduct(product: Product): Promise<void> {
  try {
    const index = meilisearch.index('products');
    await index.updateDocuments([product], { primaryKey: 'id' });
  } catch (error) {
    console.error('[Search] Failed to update product:', error);
  }
}

/**
 * Delete product from search index
 */
export async function deleteProduct(productId: string): Promise<void> {
  try {
    const index = meilisearch.index('products');
    await index.deleteDocument(productId);
  } catch (error) {
    console.error('[Search] Failed to delete product:', error);
  }
}

/**
 * Clear search index
 */
export async function clearSearchIndex(): Promise<void> {
  try {
    const index = meilisearch.index('products');
    await index.deleteAllDocuments();
    console.log('[Search] Search index cleared');
  } catch (error) {
    console.error('[Search] Failed to clear search index:', error);
  }
}

/**
 * Get search index stats
 */
export async function getSearchStats(): Promise<any> {
  try {
    const index = meilisearch.index('products');
    const stats = await index.getStats();
    return stats;
  } catch (error) {
    console.error('[Search] Failed to get search stats:', error);
    return null;
  }
}

export default {
  initializeSearchIndex,
  indexProduct,
  bulkIndexProducts,
  searchProducts,
  getProductSuggestions,
  getTrendingProducts,
  getTopRatedProducts,
  getProductsByCategory,
  updateProduct,
  deleteProduct,
  clearSearchIndex,
  getSearchStats,
};
