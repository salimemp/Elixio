import { eq, and, gte, lte } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/mysql2';
import { mysqlTable, int, varchar, timestamp, decimal, text, boolean } from 'drizzle-orm/mysql-core';

/**
 * SLA Monitoring System
 * Tracks uptime, response time, and error rate against defined SLAs
 */

// SLA Definitions Table
export const slaDefinitions = mysqlTable('sla_definitions', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  uptimeTarget: decimal('uptime_target', { precision: 5, scale: 2 }).default('99.9'), // 99.9%
  responseTimeTarget: int('response_time_target').default(500), // 500ms
  errorRateTarget: decimal('error_rate_target', { precision: 5, scale: 2 }).default('0.1'), // 0.1%
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

// SLA Metrics Table
export const slaMetrics = mysqlTable('sla_metrics', {
  id: int('id').autoincrement().primaryKey(),
  slaId: int('sla_id').notNull(),
  period: varchar('period', { length: 50 }).notNull(), // 'daily', 'weekly', 'monthly'
  date: timestamp('date').notNull(),
  uptime: decimal('uptime', { precision: 5, scale: 2 }).notNull(),
  responseTime: int('response_time').notNull(), // milliseconds
  errorRate: decimal('error_rate', { precision: 5, scale: 2 }).notNull(),
  totalRequests: int('total_requests').notNull(),
  failedRequests: int('failed_requests').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// SLA Breaches Table
export const slaBreaches = mysqlTable('sla_breaches', {
  id: int('id').autoincrement().primaryKey(),
  slaId: int('sla_id').notNull(),
  breachType: varchar('breach_type', { length: 50 }).notNull(), // 'uptime', 'response_time', 'error_rate'
  breachValue: decimal('breach_value', { precision: 10, scale: 2 }).notNull(),
  targetValue: decimal('target_value', { precision: 10, scale: 2 }).notNull(),
  severity: varchar('severity', { length: 20 }).notNull(), // 'warning', 'critical'
  resolved: boolean('resolved').default(false),
  startTime: timestamp('start_time').notNull(),
  endTime: timestamp('end_time'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * SLA Tracker Class
 */
export class SLATracker {
  private db: any;
  private metrics: Map<string, any> = new Map();

  constructor(database: any) {
    this.db = database;
  }

  /**
   * Record a request for SLA tracking
   */
  async recordRequest(
    slaId: number,
    responseTime: number,
    statusCode: number,
    endpoint: string
  ) {
    const key = `${slaId}-${new Date().toISOString().split('T')[0]}`;
    const current = this.metrics.get(key) || {
      totalRequests: 0,
      failedRequests: 0,
      totalResponseTime: 0,
      maxResponseTime: 0,
    };

    current.totalRequests++;
    if (statusCode >= 400) {
      current.failedRequests++;
    }
    current.totalResponseTime += responseTime;
    current.maxResponseTime = Math.max(current.maxResponseTime, responseTime);

    this.metrics.set(key, current);
  }

  /**
   * Calculate uptime percentage
   */
  calculateUptime(totalRequests: number, failedRequests: number): number {
    if (totalRequests === 0) return 100;
    return ((totalRequests - failedRequests) / totalRequests) * 100;
  }

  /**
   * Calculate average response time
   */
  calculateAverageResponseTime(totalResponseTime: number, totalRequests: number): number {
    if (totalRequests === 0) return 0;
    return totalResponseTime / totalRequests;
  }

  /**
   * Calculate error rate
   */
  calculateErrorRate(totalRequests: number, failedRequests: number): number {
    if (totalRequests === 0) return 0;
    return (failedRequests / totalRequests) * 100;
  }

  /**
   * Check if SLA is breached
   */
  async checkSLABreach(slaId: number) {
    try {
      // Get SLA definition
      const sla = await this.db
        .select()
        .from(slaDefinitions)
        .where(eq(slaDefinitions.id, slaId))
        .limit(1);

      if (sla.length === 0) return null;

      const sladef = sla[0];
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      // Get today's metrics
      const key = `${slaId}-${now.toISOString().split('T')[0]}`;
      const metrics = this.metrics.get(key);

      if (!metrics) return null;

      const uptime = this.calculateUptime(metrics.totalRequests, metrics.failedRequests);
      const avgResponseTime = this.calculateAverageResponseTime(
        metrics.totalResponseTime,
        metrics.totalRequests
      );
      const errorRate = this.calculateErrorRate(metrics.totalRequests, metrics.failedRequests);

      const breaches = [];

      // Check uptime breach
      if (uptime < parseFloat(sladef.uptime_target as any)) {
        breaches.push({
          type: 'uptime',
          value: uptime,
          target: sladef.uptime_target,
          severity: uptime < parseFloat(sladef.uptime_target as any) - 1 ? 'critical' : 'warning',
        });
      }

      // Check response time breach
      if (avgResponseTime > sladef.response_time_target) {
        breaches.push({
          type: 'response_time',
          value: avgResponseTime,
          target: sladef.response_time_target,
          severity: avgResponseTime > sladef.response_time_target * 2 ? 'critical' : 'warning',
        });
      }

      // Check error rate breach
      if (errorRate > parseFloat(sladef.error_rate_target as any)) {
        breaches.push({
          type: 'error_rate',
          value: errorRate,
          target: sladef.error_rate_target,
          severity: errorRate > parseFloat(sladef.error_rate_target as any) * 2 ? 'critical' : 'warning',
        });
      }

      return breaches.length > 0 ? breaches : null;
    } catch (error) {
      console.error('Error checking SLA breach:', error);
      return null;
    }
  }

  /**
   * Record SLA breach
   */
  async recordBreach(
    slaId: number,
    breachType: string,
    breachValue: number,
    targetValue: number,
    severity: string
  ) {
    try {
      await this.db.insert(slaBreaches).values({
        sla_id: slaId,
        breach_type: breachType,
        breach_value: breachValue,
        target_value: targetValue,
        severity,
        start_time: new Date(),
      });
    } catch (error) {
      console.error('Error recording SLA breach:', error);
    }
  }

  /**
   * Get SLA metrics for period
   */
  async getSLAMetrics(slaId: number, period: 'daily' | 'weekly' | 'monthly', days: number = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const metrics = await this.db
        .select()
        .from(slaMetrics)
        .where(
          and(
            eq(slaMetrics.slaId, slaId),
            eq(slaMetrics.period, period),
            gte(slaMetrics.date, startDate)
          )
        );

      return metrics;
    } catch (error) {
      console.error('Error getting SLA metrics:', error);
      return [];
    }
  }

  /**
   * Get SLA breaches
   */
  async getSLABreaches(slaId: number, unresolved: boolean = false) {
    try {
      let query = this.db
        .select()
        .from(slaBreaches)
        .where(eq(slaBreaches.slaId, slaId));

      if (unresolved) {
        query = query.where(eq(slaBreaches.resolved, false));
      }

      return await query;
    } catch (error) {
      console.error('Error getting SLA breaches:', error);
      return [];
    }
  }

  /**
   * Resolve SLA breach
   */
  async resolveBreach(breachId: number, notes: string = '') {
    try {
      await this.db
        .update(slaBreaches)
        .set({
          resolved: true,
          end_time: new Date(),
          notes,
        })
        .where(eq(slaBreaches.id, breachId));
    } catch (error) {
      console.error('Error resolving breach:', error);
    }
  }

  /**
   * Calculate SLA compliance percentage
   */
  async calculateCompliance(slaId: number, days: number = 30): Promise<number> {
    try {
      const breaches = await this.getSLABreaches(slaId);

      if (breaches.length === 0) return 100;

      // Calculate based on breach severity and duration
      let totalDowntime = 0;
      for (const breach of breaches) {
        const start = new Date(breach.start_time).getTime();
        const end = breach.end_time ? new Date(breach.end_time).getTime() : new Date().getTime();
        totalDowntime += end - start;
      }

      const totalTime = days * 24 * 60 * 60 * 1000;
      const compliance = ((totalTime - totalDowntime) / totalTime) * 100;

      return Math.max(0, Math.min(100, compliance));
    } catch (error) {
      console.error('Error calculating compliance:', error);
      return 0;
    }
  }

  /**
   * Generate SLA report
   */
  async generateReport(slaId: number, period: 'daily' | 'weekly' | 'monthly') {
    try {
      const sla = await this.db
        .select()
        .from(slaDefinitions)
        .where(eq(slaDefinitions.id, slaId))
        .limit(1);

      if (sla.length === 0) return null;

      const metrics = await this.getSLAMetrics(slaId, period, 30);
      const breaches = await this.getSLABreaches(slaId);
      const compliance = await this.calculateCompliance(slaId);

      return {
        sla: sla[0],
        period,
        metrics,
        breaches,
        compliance,
        generatedAt: new Date(),
      };
    } catch (error) {
      console.error('Error generating report:', error);
      return null;
    }
  }

  /**
   * Flush metrics to database
   */
  async flushMetrics() {
    try {
      const entries = Array.from(this.metrics.entries());
      for (const [key, metrics] of entries) {
        const [slaId, date] = key.split('-');

        const uptime = this.calculateUptime(metrics.totalRequests, metrics.failedRequests);
        const avgResponseTime = this.calculateAverageResponseTime(
          metrics.totalResponseTime,
          metrics.totalRequests
        );
        const errorRate = this.calculateErrorRate(metrics.totalRequests, metrics.failedRequests);

        await this.db.insert(slaMetrics).values({
          sla_id: parseInt(slaId),
          period: 'daily',
          date: new Date(date),
          uptime,
          response_time: avgResponseTime,
          error_rate: errorRate,
          total_requests: metrics.totalRequests,
          failed_requests: metrics.failedRequests,
        });
      }

      this.metrics.clear();
    } catch (error) {
      console.error('Error flushing metrics:', error);
    }
  }
}

/**
 * Create SLA tracker instance
 */
export function createSLATracker(db: any): SLATracker {
  return new SLATracker(db);
}
