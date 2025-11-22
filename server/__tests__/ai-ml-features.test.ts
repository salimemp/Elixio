import { describe, it, expect, beforeEach } from 'vitest';
import analyticsEngine, { AnalyticsEvent } from '../analytics';
import { teamManager } from '../teams';
import { aiRecommendationEngine } from '../ai-recommendations';
import type { UserBehavior, ProductProfile } from '../ai-recommendations';
import { predictiveAnalyticsEngine } from '../predictive-analytics';
import type { SalesData } from '../predictive-analytics';
import { sentimentAnalysisEngine } from '../sentiment-analysis';
import type { ReviewAnalysis } from '../sentiment-analysis';

describe('AI/ML & Analytics Features', () => {
  beforeEach(() => {
    analyticsEngine.clearEvents();
  });

  describe('Analytics Engine', () => {
    it('should track analytics events', () => {
      const event: AnalyticsEvent = {
        type: 'purchase',
        userId: 'user-1',
        productId: 'product-1',
        timestamp: Date.now(),
        metadata: { amount: 99.99 },
      };

      analyticsEngine.trackEvent(event);
      const events = analyticsEngine.getEvents();

      expect(events.length).toBe(1);
      expect(events[0].type).toBe('purchase');
    });

    it('should calculate conversion funnel', () => {
      const now = Date.now();

      analyticsEngine.trackEvent({
        type: 'view',
        userId: 'user-1',
        productId: 'product-1',
        timestamp: now,
      });

      analyticsEngine.trackEvent({
        type: 'add_to_cart',
        userId: 'user-1',
        productId: 'product-1',
        timestamp: now + 1000,
      });

      analyticsEngine.trackEvent({
        type: 'purchase',
        userId: 'user-1',
        productId: 'product-1',
        timestamp: now + 2000,
        metadata: { amount: 99.99 },
      });

      const funnel = analyticsEngine.getConversionFunnel();

      expect(funnel.views).toBe(1);
      expect(funnel.addToCart).toBe(1);
      expect(funnel.purchases).toBe(1);
      expect(funnel.conversionRate).toBeGreaterThan(0);
    });

    it('should calculate revenue trends', () => {
      const now = Date.now();

      analyticsEngine.trackEvent({
        type: 'purchase',
        userId: 'user-1',
        productId: 'product-1',
        timestamp: now,
        metadata: { amount: 100 },
      });

      const trends = analyticsEngine.getRevenueTrends(7);

      expect(Array.isArray(trends)).toBe(true);
      expect(trends.length).toBeGreaterThan(0);
    });

    it('should calculate customer metrics', () => {
      const now = Date.now();

      analyticsEngine.trackEvent({
        type: 'purchase',
        userId: 'user-1',
        productId: 'product-1',
        timestamp: now,
        metadata: { amount: 100 },
      });

      analyticsEngine.trackEvent({
        type: 'purchase',
        userId: 'user-2',
        productId: 'product-1',
        timestamp: now,
        metadata: { amount: 150 },
      });

      const metrics = analyticsEngine.getCustomerMetrics();

      expect(metrics.totalCustomers).toBe(2);
      expect(metrics.customerLifetimeValue).toBeGreaterThan(0);
    });
  });

  describe('Team Management', () => {
    it('should create a team', () => {
      const team = teamManager.createTeam('Design Studio', 'A creative design team', 'user-1', 'user1@example.com', 'User One');

      expect(team.name).toBe('Design Studio');
      expect(team.owner).toBe('user-1');
      expect(team.members.length).toBe(1);
      expect(team.members[0].role).toBe('owner');
    });

    it('should add team members', () => {
      const team = teamManager.createTeam('Design Studio', 'A creative design team', 'user-1', 'user1@example.com', 'User One');
      // Owner starts with 100%, so we need to adjust owner split first
      const updated = teamManager.updateTeamMember(team.id, 'user-1', { revenueSplit: 80 });
      if (updated) {
        const withMember = teamManager.addTeamMember(team.id, 'user-2', 'user2@example.com', 'User Two', 'creator', 20);
        expect(withMember?.members.length).toBe(2);
        expect(withMember?.members[1].revenueSplit).toBe(20);
      }
    });

    it('should validate revenue split total', () => {
      const team = teamManager.createTeam('Design Studio', 'A creative design team', 'user-1', 'user1@example.com', 'User One');
      teamManager.updateTeamMember(team.id, 'user-1', { revenueSplit: 50 });
      teamManager.addTeamMember(team.id, 'user-2', 'user2@example.com', 'User Two', 'creator', 30);

      expect(() => {
        teamManager.addTeamMember(team.id, 'user-3', 'user3@example.com', 'User Three', 'creator', 25);
      }).toThrow();
    });

    it('should calculate revenue splits', () => {
      const team = teamManager.createTeam('Design Studio', 'A creative design team', 'user-1', 'user1@example.com', 'User One');
      teamManager.updateTeamMember(team.id, 'user-1', { revenueSplit: 80 });
      teamManager.addTeamMember(team.id, 'user-2', 'user2@example.com', 'User Two', 'creator', 20);

      const split = teamManager.calculateRevenueSplit(team.id, 1000, '2024-11');

      expect(split.totalRevenue).toBe(1000);
      expect(split.splits['user-1'].amount).toBe(800);
      expect(split.splits['user-2'].amount).toBe(200);
    });

    it('should check permissions', () => {
      const team = teamManager.createTeam('Design Studio', 'A creative design team', 'user-1', 'user1@example.com', 'User One');
      teamManager.updateTeamMember(team.id, 'user-1', { revenueSplit: 95 });
      teamManager.addTeamMember(team.id, 'user-2', 'user2@example.com', 'User Two', 'viewer', 5);

      expect(teamManager.hasPermission(team.id, 'user-1', 'manage_members')).toBe(true);
      expect(teamManager.hasPermission(team.id, 'user-2', 'manage_members')).toBe(false);
      expect(teamManager.hasPermission(team.id, 'user-2', 'view_analytics')).toBe(true);
    });
  });

  describe('AI Recommendation Engine', () => {
    it('should analyze user behavior', () => {
      const userBehavior: UserBehavior = {
        userId: 'user-1',
        browsingHistory: [
          { productId: 'p1', category: 'UI Kits', timestamp: Date.now() },
          { productId: 'p2', category: 'Icons', timestamp: Date.now() },
        ],
        purchaseHistory: [
          { productId: 'p1', amount: 49, timestamp: Date.now() },
        ],
        ratings: { p1: 5, p2: 4 },
        searchQueries: ['ui design', 'icons'],
        timeSpentOnProducts: { p1: 3600000, p2: 1800000 },
      };

      const analysis = aiRecommendationEngine.analyzeUserBehavior(userBehavior);

      expect(analysis.primaryInterests.length).toBeGreaterThan(0);
      expect(['low', 'medium', 'high']).toContain(analysis.purchasingPower);
      expect(['low', 'medium', 'high']).toContain(analysis.engagementLevel);
    });

    it('should find similar users', () => {
      const user1: UserBehavior = {
        userId: 'user-1',
        browsingHistory: [
          { productId: 'p1', category: 'UI Kits', timestamp: Date.now() },
          { productId: 'p2', category: 'Icons', timestamp: Date.now() },
        ],
        purchaseHistory: [{ productId: 'p1', amount: 49, timestamp: Date.now() }],
        ratings: { p1: 5 },
        searchQueries: ['ui design'],
        timeSpentOnProducts: { p1: 3600000 },
      };

      const user2: UserBehavior = {
        userId: 'user-2',
        browsingHistory: [
          { productId: 'p1', category: 'UI Kits', timestamp: Date.now() },
        ],
        purchaseHistory: [{ productId: 'p1', amount: 49, timestamp: Date.now() }],
        ratings: { p1: 4 },
        searchQueries: ['design'],
        timeSpentOnProducts: { p1: 3600000 },
      };

      const similar = aiRecommendationEngine.findSimilarUsers(user1, [user2], 5);

      expect(Array.isArray(similar)).toBe(true);
    });
  });

  describe('Predictive Analytics', () => {
    it('should analyze sales velocity', () => {
      const salesData: SalesData[] = [
        { date: '2024-11-15', revenue: 1000, orders: 5, averageOrderValue: 200, conversionRate: 0.05 },
        { date: '2024-11-16', revenue: 1200, orders: 6, averageOrderValue: 200, conversionRate: 0.06 },
        { date: '2024-11-17', revenue: 1400, orders: 7, averageOrderValue: 200, conversionRate: 0.07 },
      ];

      const velocity = predictiveAnalyticsEngine.analyzeSalesVelocity(salesData);

      expect(velocity.currentVelocity).toBeGreaterThan(0);
      expect(velocity.projectedGrowth).toBeGreaterThan(0);
    });

    it('should identify seasonal patterns', () => {
      const salesData: SalesData[] = Array.from({ length: 90 }, (_, i) => {
        const month = Math.floor(i / 30);
        const seasonalFactor = month === 11 ? 1.5 : 1; // Higher in December

        return {
          date: new Date(2024, month, (i % 30) + 1).toISOString().split('T')[0],
          revenue: 1000 * seasonalFactor,
          orders: 5,
          averageOrderValue: 200,
          conversionRate: 0.05,
        };
      });

      const patterns = predictiveAnalyticsEngine.identifySeasonalPatterns(salesData);

      expect(typeof patterns.seasonalIndex).toBe('number');
      expect(Array.isArray(patterns.peakMonths)).toBe(true);
    });
  });

  describe('Sentiment Analysis', () => {
    it('should have sentiment analysis engine methods', () => {
      expect(typeof sentimentAnalysisEngine.analyzeReview).toBe('function');
      expect(typeof sentimentAnalysisEngine.analyzeReviews).toBe('function');
      expect(typeof sentimentAnalysisEngine.generateSummary).toBe('function');
      expect(typeof sentimentAnalysisEngine.identifyThemes).toBe('function');
    });

    it('should generate sentiment summary', () => {
      const analyses = [
        {
          reviewId: 'r1',
          sentiment: 'positive' as const,
          sentimentScore: 0.8,
          confidence: 0.95,
          keyTopics: ['quality', 'value'],
          emotions: ['happy', 'satisfied'],
          suggestions: ['Keep up the good work'],
        },
        {
          reviewId: 'r2',
          sentiment: 'negative' as const,
          sentimentScore: -0.6,
          confidence: 0.9,
          keyTopics: ['shipping', 'support'],
          emotions: ['frustrated'],
          suggestions: ['Improve shipping speed'],
        },
      ];

      const summary = sentimentAnalysisEngine.generateSummary(analyses);

      expect(summary.totalReviews).toBe(2);
      expect(summary.positivePercentage).toBe(50);
      expect(summary.negativePercentage).toBe(50);
      expect(summary.averageSentiment).toBeCloseTo(0.1, 1);
    });

    it('should detect sentiment trends', () => {
      const analyses = [
        {
          reviewId: 'r1',
          sentiment: 'negative' as const,
          sentimentScore: -0.5,
          confidence: 0.9,
          keyTopics: ['quality'],
          emotions: ['frustrated'],
          suggestions: [],
        },
        {
          reviewId: 'r2',
          sentiment: 'positive' as const,
          sentimentScore: 0.7,
          confidence: 0.95,
          keyTopics: ['quality'],
          emotions: ['happy'],
          suggestions: [],
        },
      ];

      const timeData = [
        { analysis: analyses[0], timestamp: Date.now() - 86400000 },
        { analysis: analyses[1], timestamp: Date.now() },
      ];

      const trends = sentimentAnalysisEngine.detectTrends(analyses, timeData);

      expect(['improving', 'declining', 'stable']).toContain(trends.trend);
      expect(trends.trendStrength).toBeGreaterThanOrEqual(0);
      expect(trends.trendStrength).toBeLessThanOrEqual(1);
    });
  });
});
