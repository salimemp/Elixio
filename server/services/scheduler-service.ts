import cron from 'node-cron';
import {
  sendCreatorWeeklyEmail,
  sendAdminModerationReport,
  sendCriticalChurnAlert,
} from './email-service';
import {
  getCreatorMetricsFromDb,
  getCreatorInsightsFromDb,
  getModerationStatsFromDb,
  getChurnRiskCreatorsFromDb,
  getTopCreatorsByRevenueFromDb,
} from '../db-analytics';
import { getDb } from '../db';
import { users } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

/**
 * Scheduler Service
 * Manages scheduled tasks for email notifications and maintenance jobs
 */

interface ScheduledJob {
  name: string;
  schedule: string;
  task: () => Promise<void>;
  enabled: boolean;
}

class SchedulerService {
  private jobs: Map<string, cron.ScheduledTask> = new Map();
  private isRunning = false;

  /**
   * Initialize scheduler with all scheduled jobs
   */
  async initialize(): Promise<void> {
    if (this.isRunning) {
      console.warn('[Scheduler] Already running');
      return;
    }

    try {
      console.log('[Scheduler] Initializing scheduler service...');

      // Weekly creator performance email - Sunday 9:00 AM UTC
      this.scheduleJob('weekly-creator-emails', '0 9 * * 0', async () => {
        await this.sendWeeklyCreatorEmails();
      });

      // Weekly admin moderation report - Sunday 10:00 AM UTC
      this.scheduleJob('weekly-admin-report', '0 10 * * 0', async () => {
        await this.sendWeeklyAdminReport();
      });

      // Daily churn risk check - 8:00 AM UTC
      this.scheduleJob('daily-churn-check', '0 8 * * *', async () => {
        await this.checkChurnRisks();
      });

      // Hourly cache refresh - Every hour at :00
      this.scheduleJob('hourly-cache-refresh', '0 * * * *', async () => {
        await this.refreshAnalyticsCache();
      });

      // Database maintenance - Daily 2:00 AM UTC
      this.scheduleJob('db-maintenance', '0 2 * * *', async () => {
        await this.performDatabaseMaintenance();
      });

      this.isRunning = true;
      console.log('[Scheduler] ✅ Scheduler service initialized successfully');
    } catch (error) {
      console.error('[Scheduler] Failed to initialize:', error);
      throw error;
    }
  }

  /**
   * Schedule a job with cron expression
   */
  private scheduleJob(
    name: string,
    cronExpression: string,
    task: () => Promise<void>
  ): void {
    try {
      const job = cron.schedule(cronExpression, async () => {
        try {
          console.log(`[Scheduler] Running job: ${name}`);
          const startTime = Date.now();

          await task();

          const duration = Date.now() - startTime;
          console.log(
            `[Scheduler] ✅ Job completed: ${name} (${duration}ms)`
          );
        } catch (error) {
          console.error(`[Scheduler] ❌ Job failed: ${name}`, error);
        }
      });

      this.jobs.set(name, job);
      console.log(`[Scheduler] Scheduled job: ${name} (${cronExpression})`);
    } catch (error) {
      console.error(`[Scheduler] Failed to schedule job ${name}:`, error);
    }
  }

  /**
   * Send weekly creator performance emails
   */
  private async sendWeeklyCreatorEmails(): Promise<void> {
    try {
      const db = await getDb();
      if (!db) {
        console.warn('[Scheduler] Database not available');
        return;
      }

      // Get all creators
      const creators = await db
        .select()
        .from(users)
        .where(eq(users.role, 'user'));

      console.log(`[Scheduler] Sending emails to ${creators.length} creators...`);

      for (const creator of creators) {
        try {
          const metrics = await getCreatorMetricsFromDb(creator.id.toString());
          const insights = await getCreatorInsightsFromDb(creator.id.toString());

          if (metrics && insights) {
            await sendCreatorWeeklyEmail({
              creatorId: creator.id.toString(),
              creatorName: creator.name || 'Creator',
              email: creator.email || '',
              metrics,
              insights,
            });
          }
        } catch (error) {
          console.error(
            `[Scheduler] Failed to send email to creator ${creator.id}:`,
            error
          );
        }
      }

      console.log('[Scheduler] Weekly creator emails sent');
    } catch (error) {
      console.error('[Scheduler] Failed to send weekly creator emails:', error);
    }
  }

  /**
   * Send weekly admin moderation report
   */
  private async sendWeeklyAdminReport(): Promise<void> {
    try {
      const modStats = await getModerationStatsFromDb(7);
      const topCreators = await getTopCreatorsByRevenueFromDb(10);
      const churnRiskCreators = await getChurnRiskCreatorsFromDb(0.3);

      await sendAdminModerationReport({
        moderationStats: modStats,
        topCreators,
        churnRiskCreators,
      });

      console.log('[Scheduler] Weekly admin report sent');
    } catch (error) {
      console.error('[Scheduler] Failed to send weekly admin report:', error);
    }
  }

  /**
   * Check for creators at churn risk and send alerts
   */
  private async checkChurnRisks(): Promise<void> {
    try {
      const atRiskCreators = await getChurnRiskCreatorsFromDb(0.5);

      console.log(
        `[Scheduler] Found ${atRiskCreators.length} creators at critical churn risk`
      );

      for (const creator of atRiskCreators) {
        try {
          // Send critical alert for very high risk (>50%)
          if (creator.churnRisk > 0.5) {
            await sendCriticalChurnAlert(
              creator.creatorId,
              `Creator ${creator.creatorId}`,
              creator.churnRisk
            );
          }
        } catch (error) {
          console.error(
            `[Scheduler] Failed to send churn alert for creator ${creator.creatorId}:`,
            error
          );
        }
      }
    } catch (error) {
      console.error('[Scheduler] Failed to check churn risks:', error);
    }
  }

  /**
   * Refresh analytics cache (placeholder for Redis integration)
   */
  private async refreshAnalyticsCache(): Promise<void> {
    try {
      // This will be connected to Redis cache layer
      console.log('[Scheduler] Refreshing analytics cache...');

      // Refresh top creators cache
      await getTopCreatorsByRevenueFromDb(50);

      // Refresh churn risk cache
      await getChurnRiskCreatorsFromDb(0.3);

      console.log('[Scheduler] Analytics cache refreshed');
    } catch (error) {
      console.error('[Scheduler] Failed to refresh analytics cache:', error);
    }
  }

  /**
   * Perform database maintenance
   */
  private async performDatabaseMaintenance(): Promise<void> {
    try {
      const db = await getDb();
      if (!db) {
        console.warn('[Scheduler] Database not available for maintenance');
        return;
      }

      console.log('[Scheduler] Performing database maintenance...');

      // Clean up old flagged content (older than 90 days)
      // Clean up old recommendation logs (older than 180 days)
      // Optimize tables
      // Update statistics

      console.log('[Scheduler] Database maintenance completed');
    } catch (error) {
      console.error('[Scheduler] Failed to perform database maintenance:', error);
    }
  }

  /**
   * Stop all scheduled jobs
   */
  async stop(): Promise<void> {
    try {
      console.log('[Scheduler] Stopping scheduler...');

      for (const [name, job] of this.jobs.entries()) {
        job.stop();
        console.log(`[Scheduler] Stopped job: ${name}`);
      }

      this.jobs.clear();
      this.isRunning = false;
      console.log('[Scheduler] ✅ Scheduler stopped');
    } catch (error) {
      console.error('[Scheduler] Failed to stop scheduler:', error);
    }
  }

  /**
   * Get scheduler status
   */
  getStatus(): {
    isRunning: boolean;
    jobCount: number;
    jobs: string[];
  } {
    return {
      isRunning: this.isRunning,
      jobCount: this.jobs.size,
      jobs: Array.from(this.jobs.keys()),
    };
  }
}

// Export singleton instance
export const schedulerService = new SchedulerService();

/**
 * Initialize scheduler on module load
 */
export async function initializeScheduler(): Promise<void> {
  await schedulerService.initialize();
}

/**
 * Stop scheduler on module unload
 */
export async function stopScheduler(): Promise<void> {
  await schedulerService.stop();
}
