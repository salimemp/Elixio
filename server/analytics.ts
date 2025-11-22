/**
 * Real-time Analytics System with WebSocket Support
 * Tracks conversion funnels, CAC, revenue trends, and more
 */

export interface AnalyticsEvent {
  type: 'view' | 'add_to_cart' | 'purchase' | 'referral' | 'review';
  userId: string;
  productId: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface ConversionFunnel {
  views: number;
  addToCart: number;
  purchases: number;
  conversionRate: number;
  cartAbandonmentRate: number;
}

export interface RevenueTrend {
  date: string;
  revenue: number;
  orders: number;
  averageOrderValue: number;
  growth: number; // percentage change from previous period
}

export interface CustomerMetrics {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  customerLifetimeValue: number;
  customerAcquisitionCost: number;
  churnRate: number;
}

export interface AnalyticsDashboard {
  period: string;
  conversionFunnel: ConversionFunnel;
  revenueTrends: RevenueTrend[];
  customerMetrics: CustomerMetrics;
  topProducts: Array<{ productId: string; revenue: number; orders: number }>;
  topReferrers: Array<{ userId: string; commissions: number; referrals: number }>;
}

class AnalyticsEngine {
  private events: AnalyticsEvent[] = [];
  private eventListeners: Set<(event: AnalyticsEvent) => void> = new Set();

  /**
   * Track an analytics event
   */
  trackEvent(event: AnalyticsEvent): void {
    this.events.push(event);

    // Notify all listeners (for WebSocket broadcasting)
    this.eventListeners.forEach(listener => listener(event));
  }

  /**
   * Subscribe to analytics events for real-time updates
   */
  onEvent(callback: (event: AnalyticsEvent) => void): () => void {
    this.eventListeners.add(callback);

    // Return unsubscribe function
    return () => {
      this.eventListeners.delete(callback);
    };
  }

  /**
   * Calculate conversion funnel for a product or time period
   */
  getConversionFunnel(productId?: string, startTime?: number, endTime?: number): ConversionFunnel {
    const filtered = this.events.filter(e => {
      if (productId && e.productId !== productId) return false;
      if (startTime && e.timestamp < startTime) return false;
      if (endTime && e.timestamp > endTime) return false;
      return true;
    });

    const views = filtered.filter(e => e.type === 'view').length;
    const addToCart = filtered.filter(e => e.type === 'add_to_cart').length;
    const purchases = filtered.filter(e => e.type === 'purchase').length;

    return {
      views,
      addToCart,
      purchases,
      conversionRate: views > 0 ? (purchases / views) * 100 : 0,
      cartAbandonmentRate: addToCart > 0 ? ((addToCart - purchases) / addToCart) * 100 : 0,
    };
  }

  /**
   * Calculate revenue trends over time
   */
  getRevenueTrends(days: number = 30): RevenueTrend[] {
    const trends: Record<string, RevenueTrend> = {};
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    // Initialize trends for each day
    for (let i = 0; i < days; i++) {
      const date = new Date(now - i * dayMs);
      const dateStr = date.toISOString().split('T')[0];
      trends[dateStr] = {
        date: dateStr,
        revenue: 0,
        orders: 0,
        averageOrderValue: 0,
        growth: 0,
      };
    }

    // Aggregate purchase events
    const purchases = this.events.filter(e => e.type === 'purchase');
    for (const purchase of purchases) {
      const date = new Date(purchase.timestamp);
      const dateStr = date.toISOString().split('T')[0];

      if (trends[dateStr]) {
        const amount = (purchase.metadata?.amount as number) || 0;
        trends[dateStr].revenue += amount;
        trends[dateStr].orders += 1;
      }
    }

    // Calculate average order value
    for (const dateStr in trends) {
      if (trends[dateStr].orders > 0) {
        trends[dateStr].averageOrderValue = trends[dateStr].revenue / trends[dateStr].orders;
      }
    }

    // Calculate growth rates
    const sortedDates = Object.keys(trends).sort();
    for (let i = 1; i < sortedDates.length; i++) {
      const current = trends[sortedDates[i]];
      const previous = trends[sortedDates[i - 1]];

      if (previous.revenue > 0) {
        current.growth = ((current.revenue - previous.revenue) / previous.revenue) * 100;
      }
    }

    return Object.values(trends).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  /**
   * Calculate customer acquisition cost
   */
  getCustomerAcquisitionCost(marketingSpend: number, newCustomers: number): number {
    return newCustomers > 0 ? marketingSpend / newCustomers : 0;
  }

  /**
   * Calculate customer lifetime value
   */
  getCustomerLifetimeValue(userId: string): number {
    const userPurchases = this.events.filter(
      e => e.type === 'purchase' && e.userId === userId
    );

    return userPurchases.reduce((total, e) => total + ((e.metadata?.amount as number) || 0), 0);
  }

  /**
   * Get customer metrics for a period
   */
  getCustomerMetrics(startTime?: number, endTime?: number): CustomerMetrics {
    const filtered = this.events.filter(e => {
      if (startTime && e.timestamp < startTime) return false;
      if (endTime && e.timestamp > endTime) return false;
      return true;
    });

    const uniqueCustomers = new Set(filtered.map(e => e.userId));
    const purchases = filtered.filter(e => e.type === 'purchase');
    const totalRevenue = purchases.reduce((sum, e) => sum + ((e.metadata?.amount as number) || 0), 0);

    return {
      totalCustomers: uniqueCustomers.size,
      newCustomers: filtered.filter(e => e.metadata?.isNew === true).length,
      returningCustomers: uniqueCustomers.size - filtered.filter(e => e.metadata?.isNew === true).length,
      customerLifetimeValue: uniqueCustomers.size > 0 ? totalRevenue / uniqueCustomers.size : 0,
      customerAcquisitionCost: 0, // Would need marketing spend data
      churnRate: 0, // Would need historical customer data
    };
  }

  /**
   * Get top performing products
   */
  getTopProducts(limit: number = 10, startTime?: number, endTime?: number): Array<{ productId: string; revenue: number; orders: number }> {
    const filtered = this.events.filter(e => {
      if (e.type !== 'purchase') return false;
      if (startTime && e.timestamp < startTime) return false;
      if (endTime && e.timestamp > endTime) return false;
      return true;
    });

    const productStats: Record<string, { revenue: number; orders: number }> = {};

    for (const event of filtered) {
      if (!productStats[event.productId]) {
        productStats[event.productId] = { revenue: 0, orders: 0 };
      }
      productStats[event.productId].revenue += (event.metadata?.amount as number) || 0;
      productStats[event.productId].orders += 1;
    }

    return Object.entries(productStats)
      .map(([productId, stats]) => ({ productId, ...stats }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, limit);
  }

  /**
   * Get complete analytics dashboard
   */
  getDashboard(period: string = 'last_30_days'): AnalyticsDashboard {
    const now = Date.now();
    let startTime = 0;

    // Calculate start time based on period
    switch (period) {
      case 'last_7_days':
        startTime = now - 7 * 24 * 60 * 60 * 1000;
        break;
      case 'last_30_days':
        startTime = now - 30 * 24 * 60 * 60 * 1000;
        break;
      case 'last_90_days':
        startTime = now - 90 * 24 * 60 * 60 * 1000;
        break;
      default:
        startTime = 0;
    }

    return {
      period,
      conversionFunnel: this.getConversionFunnel(undefined, startTime, now),
      revenueTrends: this.getRevenueTrends(30),
      customerMetrics: this.getCustomerMetrics(startTime, now),
      topProducts: this.getTopProducts(10, startTime, now),
      topReferrers: [], // Would be populated from referral data
    };
  }

  /**
   * Clear all events (for testing)
   */
  clearEvents(): void {
    this.events = [];
  }

  /**
   * Get all events
   */
  getEvents(): AnalyticsEvent[] {
    return [...this.events];
  }
}

// Export singleton instance
export const analyticsEngine = new AnalyticsEngine();

export default analyticsEngine;
