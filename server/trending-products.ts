/**
 * Trending Products Algorithm
 * Calculates trending products based on sales, views, and engagement metrics
 */

export interface ProductMetrics {
  productId: string;
  sales: number;
  views: number;
  revenue: number;
  avgRating: number;
  reviewCount: number;
  wishlistCount: number;
  shareCount: number;
  addToCartCount: number;
  conversionRate: number;
  timeframe: 'day' | 'week' | 'month';
  timestamp: Date;
}

export interface TrendingProduct {
  productId: string;
  trendScore: number;
  rank: number;
  metrics: ProductMetrics;
  trend: 'rising' | 'stable' | 'falling';
  momentum: number;
}

export interface TrendingCategory {
  category: string;
  trendScore: number;
  productCount: number;
  growth: number;
}

class TrendingProductsEngine {
  private productMetrics: Map<string, ProductMetrics[]> = new Map();
  private trendingCache: Map<string, TrendingProduct[]> = new Map();
  private cacheExpiry: Map<string, number> = new Map();
  private readonly CACHE_TTL = 3600000;

  recordView(productId: string): void {
    const metrics = this.getOrCreateMetrics(productId, 'day');
    metrics.views += 1;
    this.invalidateCache();
  }

  recordSale(productId: string, revenue: number): void {
    const metrics = this.getOrCreateMetrics(productId, 'day');
    metrics.sales += 1;
    metrics.revenue += revenue;
    metrics.conversionRate = metrics.sales / Math.max(metrics.views, 1);
    this.invalidateCache();
  }

  recordAddToCart(productId: string): void {
    const metrics = this.getOrCreateMetrics(productId, 'day');
    metrics.addToCartCount += 1;
    this.invalidateCache();
  }

  recordWishlist(productId: string): void {
    const metrics = this.getOrCreateMetrics(productId, 'day');
    metrics.wishlistCount += 1;
    this.invalidateCache();
  }

  recordShare(productId: string): void {
    const metrics = this.getOrCreateMetrics(productId, 'day');
    metrics.shareCount += 1;
    this.invalidateCache();
  }

  updateRating(productId: string, newRating: number, reviewCount: number): void {
    const metrics = this.getOrCreateMetrics(productId, 'day');
    metrics.avgRating = newRating;
    metrics.reviewCount = reviewCount;
    this.invalidateCache();
  }

  private getOrCreateMetrics(productId: string, timeframe: 'day' | 'week' | 'month'): ProductMetrics {
    let metricsArray = this.productMetrics.get(productId);
    if (!metricsArray) {
      metricsArray = [];
      this.productMetrics.set(productId, metricsArray);
    }

    let metrics = metricsArray.find(m => m.timeframe === timeframe);
    if (!metrics) {
      metrics = {
        productId,
        sales: 0,
        views: 0,
        revenue: 0,
        avgRating: 0,
        reviewCount: 0,
        wishlistCount: 0,
        shareCount: 0,
        addToCartCount: 0,
        conversionRate: 0,
        timeframe,
        timestamp: new Date(),
      };
      metricsArray.push(metrics);
    }

    return metrics;
  }

  private calculateTrendScore(metrics: ProductMetrics): number {
    const weights = {
      sales: 0.3,
      conversionRate: 0.2,
      rating: 0.15,
      engagement: 0.15,
      reviews: 0.1,
      momentum: 0.1,
    };

    const normalizedSales = Math.min((metrics.sales / 100) * 100, 100);
    const normalizedConversion = metrics.conversionRate * 100;
    const normalizedRating = (metrics.avgRating / 5) * 100;
    const totalEngagement = metrics.wishlistCount + metrics.shareCount + metrics.addToCartCount;
    const normalizedEngagement = Math.min((totalEngagement / 50) * 100, 100);
    const normalizedReviews = Math.min((metrics.reviewCount / 50) * 100, 100);

    const score =
      normalizedSales * weights.sales +
      normalizedConversion * weights.conversionRate +
      normalizedRating * weights.rating +
      normalizedEngagement * weights.engagement +
      normalizedReviews * weights.reviews;

    return Math.round(score);
  }

  private calculateMomentum(productId: string): number {
    const metricsArray = this.productMetrics.get(productId);
    if (!metricsArray || metricsArray.length < 2) return 0;

    const dayMetrics = metricsArray.find(m => m.timeframe === 'day');
    const weekMetrics = metricsArray.find(m => m.timeframe === 'week');

    if (!dayMetrics || !weekMetrics) return 0;

    const dayScore = this.calculateTrendScore(dayMetrics);
    const weekScore = this.calculateTrendScore(weekMetrics);

    return ((dayScore - weekScore) / weekScore) * 100;
  }

  getTrendingProducts(timeframe: 'day' | 'week' | 'month' = 'week', limit: number = 10): TrendingProduct[] {
    const cacheKey = `trending_${timeframe}`;
    const cached = this.trendingCache.get(cacheKey);

    if (cached && (this.cacheExpiry.get(cacheKey) ?? 0) > Date.now()) {
      return cached.slice(0, limit);
    }

    const trendingProducts: TrendingProduct[] = [];

    for (const [productId, metricsArray] of Array.from(this.productMetrics.entries())) {
      const metrics = metricsArray.find((m: ProductMetrics) => m.timeframe === timeframe);
      if (!metrics) continue;

      const trendScore = this.calculateTrendScore(metrics);
      const momentum = this.calculateMomentum(productId);

      let trend: 'rising' | 'stable' | 'falling';
      if (momentum > 10) trend = 'rising';
      else if (momentum < -10) trend = 'falling';
      else trend = 'stable';

      trendingProducts.push({
        productId,
        trendScore,
        rank: 0,
        metrics,
        trend,
        momentum,
      });
    }

    trendingProducts.sort((a, b) => b.trendScore - a.trendScore);

    trendingProducts.forEach((p, i) => {
      p.rank = i + 1;
    });

    this.trendingCache.set(cacheKey, trendingProducts);
    this.cacheExpiry.set(cacheKey, Date.now() + this.CACHE_TTL);

    return trendingProducts.slice(0, limit);
  }

  getTrendingCategories(limit: number = 10): TrendingCategory[] {
    const categoryMetrics: Map<string, { score: number; productCount: number; growth: number }> = new Map();

    for (const [, metricsArray] of Array.from(this.productMetrics.entries())) {
      const dayMetrics = metricsArray.find((m: ProductMetrics) => m.timeframe === 'day');
      if (!dayMetrics) continue;

      const category = 'General';
      const score = this.calculateTrendScore(dayMetrics);
      const current = categoryMetrics.get(category) || { score: 0, productCount: 0, growth: 0 };

      current.score += score;
      current.productCount += 1;
      categoryMetrics.set(category, current);
    }

    const trending: TrendingCategory[] = Array.from(categoryMetrics.entries()).map(([category, data]) => ({
      category,
      trendScore: Math.round(data.score / data.productCount),
      productCount: data.productCount,
      growth: data.growth,
    }));

    trending.sort((a, b) => b.trendScore - a.trendScore);
    return trending.slice(0, limit);
  }

  getRisingProducts(limit: number = 10): TrendingProduct[] {
    const products = this.getTrendingProducts('week', 100);
    return products.filter(p => p.trend === 'rising').slice(0, limit);
  }

  getNewArrivals(limit: number = 10): TrendingProduct[] {
    return this.getTrendingProducts('day', limit);
  }

  getBestsellers(limit: number = 10): TrendingProduct[] {
    const products = this.getTrendingProducts('month', 100);
    return products.sort((a, b) => b.metrics.sales - a.metrics.sales).slice(0, limit);
  }

  private invalidateCache(): void {
    this.trendingCache.clear();
    this.cacheExpiry.clear();
  }

  getProductMetrics(productId: string, timeframe: 'day' | 'week' | 'month'): ProductMetrics | undefined {
    const metricsArray = this.productMetrics.get(productId);
    return metricsArray?.find(m => m.timeframe === timeframe);
  }
}

export const trendingProductsEngine = new TrendingProductsEngine();

export default trendingProductsEngine;
