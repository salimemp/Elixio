import { sql } from 'drizzle-orm';
import { getDb } from './db';

/**
 * Database Query Analyzer and Optimizer
 * Provides tools for analyzing query performance and generating optimization recommendations
 */

export interface QueryAnalysis {
  query: string;
  executionTime: number;
  rowsAffected: number;
  indexUsed: boolean;
  recommendations: string[];
  severity: 'critical' | 'warning' | 'info';
}

export interface IndexRecommendation {
  table: string;
  columns: string[];
  reason: string;
  estimatedImprovement: string;
  sql: string;
}

/**
 * Analyze query performance and provide optimization recommendations
 */
export async function analyzeQuery(query: string): Promise<QueryAnalysis> {
  const db = await getDb();
  if (!db) {
    throw new Error('Database not available');
  }

  const startTime = performance.now();
  
  try {
    // Execute EXPLAIN ANALYZE to get query plan
    const explainResult = await db.execute(
      sql.raw(`EXPLAIN ANALYZE ${query}`)
    );
    
    const executionTime = performance.now() - startTime;
    
    // Parse the query plan to extract insights
    const planText = JSON.stringify(explainResult);
    const indexUsed = planText.includes('Index') || planText.includes('index');
    
    const recommendations = generateRecommendations(query, planText, executionTime);
    
    return {
      query,
      executionTime,
      rowsAffected: 0,
      indexUsed,
      recommendations,
      severity: determineSeverity(executionTime, recommendations.length),
    };
  } catch (error) {
    console.error('Query analysis error:', error);
    throw error;
  }
}

/**
 * Generate optimization recommendations based on query analysis
 */
function generateRecommendations(query: string, planText: string, executionTime: number): string[] {
  const recommendations: string[] = [];

  // Check for missing indexes
  if (query.includes('WHERE') && !planText.includes('Index')) {
    recommendations.push('Consider adding an index on the WHERE clause columns');
  }

  // Check for full table scans
  if (planText.includes('Seq Scan') || planText.includes('Sequential Scan')) {
    recommendations.push('Full table scan detected - consider adding indexes');
  }

  // Check for slow queries
  if (executionTime > 1000) {
    recommendations.push('Query execution time exceeds 1 second - consider optimization');
  }

  // Check for missing LIMIT
  if (query.toUpperCase().includes('SELECT') && !query.toUpperCase().includes('LIMIT')) {
    recommendations.push('Consider adding LIMIT clause to reduce result set');
  }

  // Check for JOIN operations
  if (query.toUpperCase().includes('JOIN')) {
    recommendations.push('Review JOIN conditions - ensure indexes exist on join columns');
  }

  // Check for subqueries
  if (query.includes('(SELECT')) {
    recommendations.push('Consider rewriting subquery as JOIN for better performance');
  }

  // Check for OR conditions
  if (query.toUpperCase().includes(' OR ')) {
    recommendations.push('OR conditions may prevent index usage - consider using IN clause');
  }

  return recommendations;
}

/**
 * Determine severity level based on performance metrics
 */
function determineSeverity(
  executionTime: number,
  recommendationCount: number
): 'critical' | 'warning' | 'info' {
  if (executionTime > 5000 || recommendationCount > 3) {
    return 'critical';
  } else if (executionTime > 1000 || recommendationCount > 1) {
    return 'warning';
  }
  return 'info';
}

/**
 * Get index recommendations for a table
 */
export function getIndexRecommendations(table: string): IndexRecommendation[] {
  const recommendations: IndexRecommendation[] = [];

  // Common index recommendations based on table
  const indexMap: Record<string, IndexRecommendation[]> = {
    users: [
      {
        table: 'users',
        columns: ['openId'],
        reason: 'Used for user lookups in authentication',
        estimatedImprovement: '50-70% faster lookups',
        sql: 'CREATE INDEX idx_users_openId ON users(openId);',
      },
      {
        table: 'users',
        columns: ['email'],
        reason: 'Used for email-based searches',
        estimatedImprovement: '40-60% faster searches',
        sql: 'CREATE INDEX idx_users_email ON users(email);',
      },
    ],
    products: [
      {
        table: 'products',
        columns: ['trend_score', 'created_at'],
        reason: 'Used for trending products queries',
        estimatedImprovement: '60-80% faster trending queries',
        sql: 'CREATE INDEX idx_products_trend_score ON products(trend_score DESC, created_at DESC);',
      },
      {
        table: 'products',
        columns: ['category'],
        reason: 'Used for category filtering',
        estimatedImprovement: '50-70% faster category queries',
        sql: 'CREATE INDEX idx_products_category ON products(category);',
      },
    ],
    team_members: [
      {
        table: 'team_members',
        columns: ['team_id', 'user_id'],
        reason: 'Used for team membership queries',
        estimatedImprovement: '70-90% faster team queries',
        sql: 'CREATE INDEX idx_team_members_team_user ON team_members(team_id, user_id);',
      },
      {
        table: 'team_members',
        columns: ['role'],
        reason: 'Used for role-based access control',
        estimatedImprovement: '50-70% faster role queries',
        sql: 'CREATE INDEX idx_team_members_role ON team_members(role);',
      },
    ],
  };

  return indexMap[table] || [];
}

/**
 * Analyze table statistics
 */
export async function analyzeTableStats(tableName: string) {
  const db = await getDb();
  if (!db) {
    throw new Error('Database not available');
  }

  try {
    // Get table size
    const sizeResult = await db.execute(
      sql.raw(`
        SELECT 
          table_name,
          ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb,
          table_rows
        FROM information_schema.tables
        WHERE table_schema = DATABASE()
        AND table_name = '${tableName}'
      `)
    );

    // Get index information
    const indexResult = await db.execute(
      sql.raw(`
        SELECT 
          table_name,
          index_name,
          column_name,
          seq_in_index
        FROM information_schema.statistics
        WHERE table_schema = DATABASE()
        AND table_name = '${tableName}'
        ORDER BY index_name, seq_in_index
      `)
    );

    return {
      table: tableName,
      size: sizeResult,
      indexes: indexResult,
    };
  } catch (error) {
    console.error('Table stats analysis error:', error);
    throw error;
  }
}

/**
 * Get slow query log
 */
export async function getSlowQueries(limit: number = 10) {
  const db = await getDb();
  if (!db) {
    throw new Error('Database not available');
  }

  try {
    // This assumes slow query log is enabled
    const slowQueries = await db.execute(
      sql.raw(`
        SELECT 
          query_time,
          lock_time,
          rows_sent,
          rows_examined,
          sql_text
        FROM mysql.slow_log
        ORDER BY query_time DESC
        LIMIT ${limit}
      `)
    );

    return slowQueries;
  } catch (error) {
    console.error('Slow query log error:', error);
    return [];
  }
}

/**
 * Generate optimization report
 */
export async function generateOptimizationReport() {
  const report = {
    timestamp: new Date().toISOString(),
    tables: [] as any[],
    recommendations: [] as IndexRecommendation[],
    slowQueries: [] as any[],
  };

  try {
    // Analyze key tables
    const tables = ['users', 'products', 'team_members'];
    
    for (const table of tables) {
      const stats = await analyzeTableStats(table);
      report.tables.push(stats);
      
      const indexRecs = getIndexRecommendations(table);
      report.recommendations.push(...indexRecs);
    }

    // Get slow queries
    report.slowQueries = await getSlowQueries(5);

    return report;
  } catch (error) {
    console.error('Optimization report error:', error);
    return report;
  }
}

/**
 * Query performance metrics
 */
export interface QueryMetrics {
  totalQueries: number;
  averageExecutionTime: number;
  slowestQuery: string;
  slowestExecutionTime: number;
  fastestQuery: string;
  fastestExecutionTime: number;
}

const queryMetrics: Map<string, { count: number; totalTime: number; times: number[] }> = new Map();

/**
 * Track query execution time
 */
export function trackQueryMetric(query: string, executionTime: number) {
  const existing = queryMetrics.get(query) || { count: 0, totalTime: 0, times: [] };
  
  existing.count++;
  existing.totalTime += executionTime;
  existing.times.push(executionTime);
  
  // Keep only last 100 samples
  if (existing.times.length > 100) {
    existing.times.shift();
  }
  
  queryMetrics.set(query, existing);
}

/**
 * Get query performance metrics
 */
export function getQueryMetrics(): QueryMetrics {
  let totalQueries = 0;
  let totalExecutionTime = 0;
  let slowestQuery = '';
  let slowestExecutionTime = 0;
  let fastestQuery = '';
  let fastestExecutionTime = Infinity;

  queryMetrics.forEach((metrics, query) => {
    totalQueries += metrics.count;
    totalExecutionTime += metrics.totalTime;

    const avgTime = metrics.totalTime / metrics.count;
    
    if (avgTime > slowestExecutionTime) {
      slowestExecutionTime = avgTime;
      slowestQuery = query;
    }

    if (avgTime < fastestExecutionTime) {
      fastestExecutionTime = avgTime;
      fastestQuery = query;
    }
  });

  return {
    totalQueries,
    averageExecutionTime: totalQueries > 0 ? totalExecutionTime / totalQueries : 0,
    slowestQuery,
    slowestExecutionTime,
    fastestQuery,
    fastestExecutionTime: fastestExecutionTime === Infinity ? 0 : fastestExecutionTime,
  };
}

/**
 * Reset query metrics
 */
export function resetQueryMetrics() {
  queryMetrics.clear();
}

/**
 * Export query metrics as JSON
 */
export function exportQueryMetrics() {
  const metrics: Record<string, any> = {};
  
  queryMetrics.forEach((data, query) => {
    metrics[query] = {
      count: data.count,
      totalTime: data.totalTime,
      averageTime: data.totalTime / data.count,
      minTime: Math.min(...data.times),
      maxTime: Math.max(...data.times),
    };
  });
  
  return metrics;
}
