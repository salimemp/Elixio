/**
 * Predictive Sales Analytics Model
 * Forecasts sales trends and helps creators with inventory management
 */

import { invokeLLM } from './_core/llm';

export interface SalesData {
  date: string;
  revenue: number;
  orders: number;
  averageOrderValue: number;
  conversionRate: number;
}

export interface SalesForecast {
  period: string;
  predictedRevenue: number;
  predictedOrders: number;
  confidence: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  seasonality: number; // 0-1, higher means more seasonal
  recommendations: string[];
}

export interface InventoryInsight {
  productId: string;
  currentStock: number;
  recommendedStock: number;
  daysToStockout: number;
  reorderUrgency: 'critical' | 'high' | 'medium' | 'low';
  reason: string;
}

class PredictiveAnalyticsEngine {
  /**
   * Forecast sales for next period using LLM
   */
  async forecastSales(
    historicalData: SalesData[],
    forecastPeriod: 'week' | 'month' | 'quarter' = 'month'
  ): Promise<SalesForecast> {
    try {
      // Calculate statistics from historical data
      const revenues = historicalData.map(d => d.revenue);
      const orders = historicalData.map(d => d.orders);

      const avgRevenue = revenues.reduce((a, b) => a + b, 0) / revenues.length;
      const avgOrders = orders.reduce((a, b) => a + b, 0) / orders.length;

      // Calculate trend
      const recentRevenue = revenues.slice(-7).reduce((a, b) => a + b, 0) / 7;
      const olderRevenue = revenues.slice(0, 7).reduce((a, b) => a + b, 0) / 7;
      const revenueTrend = ((recentRevenue - olderRevenue) / olderRevenue) * 100;

      // Calculate seasonality (variation coefficient)
      const mean = avgRevenue;
      const variance = revenues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / revenues.length;
      const stdDev = Math.sqrt(variance);
      const seasonality = stdDev / mean;

      const dataStr = historicalData
        .slice(-30)
        .map(d => `${d.date}: $${d.revenue} revenue, ${d.orders} orders`)
        .join('\n');

      const prompt = `Analyze this sales data and provide a forecast for the next ${forecastPeriod}.

Historical Sales Data (last 30 days):
${dataStr}

Summary Statistics:
- Average Daily Revenue: $${avgRevenue.toFixed(2)}
- Average Daily Orders: ${avgOrders.toFixed(0)}
- Recent Trend: ${revenueTrend > 0 ? '+' : ''}${revenueTrend.toFixed(1)}%
- Seasonality Index: ${seasonality.toFixed(2)}

Provide a JSON response with:
- predictedRevenue: estimated revenue for the period
- predictedOrders: estimated number of orders
- confidence: 0-1 confidence in the forecast
- trend: 'increasing', 'decreasing', or 'stable'
- seasonality: 0-1 seasonality factor
- recommendations: array of 3-5 actionable recommendations for the creator`;

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: 'You are a sales forecasting expert. Analyze sales patterns and provide accurate predictions with actionable insights.',
          },
          { role: 'user', content: prompt },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'forecast',
            strict: true,
            schema: {
              type: 'object',
              properties: {
                predictedRevenue: { type: 'number' },
                predictedOrders: { type: 'number' },
                confidence: { type: 'number' },
                trend: { type: 'string', enum: ['increasing', 'decreasing', 'stable'] },
                seasonality: { type: 'number' },
                recommendations: {
                  type: 'array',
                  items: { type: 'string' },
                },
              },
              required: ['predictedRevenue', 'predictedOrders', 'confidence', 'trend', 'seasonality', 'recommendations'],
            },
          },
        },
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error('No response from LLM');
      }

      const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
      const forecast = JSON.parse(contentStr);

      return {
        period: forecastPeriod,
        predictedRevenue: forecast.predictedRevenue,
        predictedOrders: forecast.predictedOrders,
        confidence: Math.min(1, Math.max(0, forecast.confidence)),
        trend: forecast.trend,
        seasonality: Math.min(1, Math.max(0, forecast.seasonality)),
        recommendations: forecast.recommendations || [],
      };
    } catch (error) {
      console.error('[Predictive Analytics] Forecast failed:', error);
      throw error;
    }
  }

  /**
   * Analyze sales velocity and predict growth
   */
  analyzeSalesVelocity(historicalData: SalesData[]): {
    currentVelocity: number;
    accelerationRate: number;
    projectedGrowth: number;
    timeToDouble: number; // days
  } {
    if (historicalData.length < 2) {
      return {
        currentVelocity: 0,
        accelerationRate: 0,
        projectedGrowth: 0,
        timeToDouble: Infinity,
      };
    }

    const revenues = historicalData.map(d => d.revenue);

    // Calculate velocity (rate of change)
    const velocities: number[] = [];
    for (let i = 1; i < revenues.length; i++) {
      velocities.push(revenues[i] - revenues[i - 1]);
    }

    const currentVelocity = velocities[velocities.length - 1];

    // Calculate acceleration (change in velocity)
    let accelerationRate = 0;
    if (velocities.length > 1) {
      const accelerations: number[] = [];
      for (let i = 1; i < velocities.length; i++) {
        accelerations.push(velocities[i] - velocities[i - 1]);
      }
      accelerationRate = accelerations.reduce((a, b) => a + b, 0) / accelerations.length;
    }

    // Project growth
    const avgRevenue = revenues.reduce((a, b) => a + b, 0) / revenues.length;
    const projectedGrowth = avgRevenue > 0 ? (currentVelocity / avgRevenue) * 100 : 0;

    // Calculate time to double
    let timeToDouble = Infinity;
    if (currentVelocity > 0) {
      const currentRevenue = revenues[revenues.length - 1];
      const dailyGrowthRate = currentVelocity / currentRevenue;
      if (dailyGrowthRate > 0) {
        timeToDouble = Math.log(2) / Math.log(1 + dailyGrowthRate);
      }
    }

    return {
      currentVelocity,
      accelerationRate,
      projectedGrowth,
      timeToDouble,
    };
  }

  /**
   * Predict inventory needs based on sales patterns
   */
  async predictInventoryNeeds(
    productId: string,
    currentStock: number,
    salesHistory: Array<{ date: string; quantity: number }>,
    leadTime: number = 7 // days to restock
  ): Promise<InventoryInsight> {
    try {
      // Calculate average daily sales
      const quantities = salesHistory.map(s => s.quantity);
      const avgDailySales = quantities.reduce((a, b) => a + b, 0) / quantities.length;
      const volatility = Math.sqrt(
        quantities.reduce((sum, val) => sum + Math.pow(val - avgDailySales, 2), 0) / quantities.length
      );

      // Calculate days to stockout
      const daysToStockout = currentStock / (avgDailySales || 1);

      // Determine reorder urgency
      let reorderUrgency: InventoryInsight['reorderUrgency'] = 'low';
      if (daysToStockout < leadTime) reorderUrgency = 'critical';
      else if (daysToStockout < leadTime * 1.5) reorderUrgency = 'high';
      else if (daysToStockout < leadTime * 2) reorderUrgency = 'medium';

      // Calculate recommended stock using safety stock formula
      const zScore = 1.65; // 95% service level
      const safetyStock = zScore * volatility * Math.sqrt(leadTime);
      const recommendedStock = Math.ceil((avgDailySales * leadTime) + safetyStock);

      const prompt = `Analyze this inventory situation and provide a recommendation.

Product: ${productId}
Current Stock: ${currentStock} units
Average Daily Sales: ${avgDailySales.toFixed(1)} units
Sales Volatility: ${volatility.toFixed(1)} units
Lead Time: ${leadTime} days
Days to Stockout: ${daysToStockout.toFixed(1)}
Recommended Stock Level: ${recommendedStock} units

Provide a brief reason for the recommendation in 1-2 sentences.`;

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: 'You are an inventory management expert. Provide clear, actionable inventory recommendations.',
          },
          { role: 'user', content: prompt },
        ],
      });

      const content = response.choices[0].message.content;
      const reason = typeof content === 'string' ? content : JSON.stringify(content);

      return {
        productId,
        currentStock,
        recommendedStock,
        daysToStockout: Math.max(0, daysToStockout),
        reorderUrgency,
        reason: reason.substring(0, 200),
      };
    } catch (error) {
      console.error('[Predictive Analytics] Inventory prediction failed:', error);
      throw error;
    }
  }

  /**
   * Identify seasonal patterns in sales
   */
  identifySeasonalPatterns(historicalData: SalesData[]): {
    isHighSeason: boolean;
    seasonalIndex: number;
    peakMonths: number[];
    lowMonths: number[];
  } {
    if (historicalData.length < 30) {
      return {
        isHighSeason: false,
        seasonalIndex: 0,
        peakMonths: [],
        lowMonths: [],
      };
    }

    // Group by month and calculate average revenue
    const monthlyRevenue: Record<number, number[]> = {};

    for (const data of historicalData) {
      const date = new Date(data.date);
      const month = date.getMonth();

      if (!monthlyRevenue[month]) {
        monthlyRevenue[month] = [];
      }
      monthlyRevenue[month].push(data.revenue);
    }

    // Calculate average revenue per month
    const monthlyAverages = Object.entries(monthlyRevenue).map(([month, revenues]) => ({
      month: parseInt(month),
      average: revenues.reduce((a, b) => a + b, 0) / revenues.length,
    }));

    const overallAverage = monthlyAverages.reduce((sum, m) => sum + m.average, 0) / monthlyAverages.length;

    // Identify peak and low months
    const peakMonths = monthlyAverages
      .filter(m => m.average > overallAverage * 1.2)
      .map(m => m.month);

    const lowMonths = monthlyAverages
      .filter(m => m.average < overallAverage * 0.8)
      .map(m => m.month);

    // Calculate seasonality index
    const currentMonth = new Date().getMonth();
    const currentMonthRevenue = monthlyRevenue[currentMonth]?.[0] || overallAverage;
    const seasonalIndex = currentMonthRevenue / overallAverage;

    return {
      isHighSeason: seasonalIndex > 1.1,
      seasonalIndex,
      peakMonths,
      lowMonths,
    };
  }

  /**
   * Generate actionable insights from sales data
   */
  async generateInsights(historicalData: SalesData[]): Promise<string[]> {
    try {
      const velocity = this.analyzeSalesVelocity(historicalData);
      const patterns = this.identifySeasonalPatterns(historicalData);

      const dataStr = historicalData
        .slice(-14)
        .map(d => `${d.date}: $${d.revenue}, ${d.orders} orders, ${(d.conversionRate * 100).toFixed(1)}% conversion`)
        .join('\n');

      const prompt = `Analyze these sales metrics and provide 3-4 specific, actionable insights for a digital product creator.

Recent Sales Data:
${dataStr}

Metrics:
- Current Sales Velocity: $${velocity.currentVelocity.toFixed(2)}/day
- Growth Rate: ${velocity.projectedGrowth.toFixed(1)}%
- Seasonality: ${patterns.isHighSeason ? 'High season' : 'Low season'} (index: ${patterns.seasonalIndex.toFixed(2)})
- Peak Months: ${patterns.peakMonths.length > 0 ? patterns.peakMonths.join(', ') : 'None identified'}

Provide specific, actionable insights that the creator can implement immediately.`;

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: 'You are a business analyst for digital product creators. Provide specific, actionable insights.',
          },
          { role: 'user', content: prompt },
        ],
      });

      const content = response.choices[0].message.content;
      const contentStr = typeof content === 'string' ? content : JSON.stringify(content);

      // Parse insights from response
      const insights = contentStr
        .split('\n')
        .filter(line => line.trim().length > 0)
        .slice(0, 4);

      return insights;
    } catch (error) {
      console.error('[Predictive Analytics] Insight generation failed:', error);
      return [];
    }
  }
}

export const predictiveAnalyticsEngine = new PredictiveAnalyticsEngine();

export default predictiveAnalyticsEngine;
