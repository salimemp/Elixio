import { Request } from 'express';

/**
 * Military-grade audit logging system
 * Tracks all security-relevant events for compliance and forensics
 */

export enum AuditEventType {
  // Authentication events
  LOGIN_SUCCESS = 'LOGIN_SUCCESS',
  LOGIN_FAILURE = 'LOGIN_FAILURE',
  LOGOUT = 'LOGOUT',
  PASSWORD_CHANGE = 'PASSWORD_CHANGE',
  PASSWORD_RESET_REQUEST = 'PASSWORD_RESET_REQUEST',
  PASSWORD_RESET_COMPLETE = 'PASSWORD_RESET_COMPLETE',
  MFA_ENABLED = 'MFA_ENABLED',
  MFA_DISABLED = 'MFA_DISABLED',
  MFA_VERIFY_SUCCESS = 'MFA_VERIFY_SUCCESS',
  MFA_VERIFY_FAILURE = 'MFA_VERIFY_FAILURE',
  
  // Account events
  ACCOUNT_CREATED = 'ACCOUNT_CREATED',
  ACCOUNT_UPDATED = 'ACCOUNT_UPDATED',
  ACCOUNT_DELETED = 'ACCOUNT_DELETED',
  ACCOUNT_LOCKED = 'ACCOUNT_LOCKED',
  ACCOUNT_UNLOCKED = 'ACCOUNT_UNLOCKED',
  
  // Data access events
  DATA_ACCESS = 'DATA_ACCESS',
  DATA_EXPORT = 'DATA_EXPORT',
  SENSITIVE_DATA_ACCESS = 'SENSITIVE_DATA_ACCESS',
  
  // Transaction events
  PURCHASE_CREATED = 'PURCHASE_CREATED',
  PURCHASE_COMPLETED = 'PURCHASE_COMPLETED',
  PURCHASE_FAILED = 'PURCHASE_FAILED',
  REFUND_ISSUED = 'REFUND_ISSUED',
  
  // Security events
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  IP_BLOCKED = 'IP_BLOCKED',
  BRUTE_FORCE_ATTEMPT = 'BRUTE_FORCE_ATTEMPT',
  UNAUTHORIZED_ACCESS = 'UNAUTHORIZED_ACCESS',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  
  // Admin events
  ADMIN_ACTION = 'ADMIN_ACTION',
  USER_ROLE_CHANGED = 'USER_ROLE_CHANGED',
  SETTINGS_CHANGED = 'SETTINGS_CHANGED',
  
  // File events
  FILE_UPLOAD = 'FILE_UPLOAD',
  FILE_DOWNLOAD = 'FILE_DOWNLOAD',
  FILE_DELETED = 'FILE_DELETED',
}

export enum AuditSeverity {
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  CRITICAL = 'CRITICAL',
}

interface AuditLogEntry {
  timestamp: Date;
  eventType: AuditEventType;
  severity: AuditSeverity;
  userId?: number;
  username?: string;
  ipAddress?: string;
  userAgent?: string;
  resource?: string;
  action?: string;
  details?: Record<string, any>;
  success: boolean;
  errorMessage?: string;
  requestId?: string;
}

// In-memory audit log (in production, use database or external logging service)
const auditLogs: AuditLogEntry[] = [];
const MAX_LOGS = 10000; // Keep last 10k logs in memory

/**
 * Log an audit event
 */
export function logAuditEvent(entry: Omit<AuditLogEntry, 'timestamp'>): void {
  const logEntry: AuditLogEntry = {
    ...entry,
    timestamp: new Date(),
  };
  
  // Add to in-memory log
  auditLogs.push(logEntry);
  
  // Trim if exceeds max
  if (auditLogs.length > MAX_LOGS) {
    auditLogs.shift();
  }
  
  // Log to console with color coding
  const severityColor = {
    [AuditSeverity.INFO]: '\x1b[36m', // Cyan
    [AuditSeverity.WARNING]: '\x1b[33m', // Yellow
    [AuditSeverity.ERROR]: '\x1b[31m', // Red
    [AuditSeverity.CRITICAL]: '\x1b[35m', // Magenta
  };
  
  const color = severityColor[entry.severity] || '\x1b[0m';
  const reset = '\x1b[0m';
  
  console.log(
    `${color}[AUDIT ${entry.severity}]${reset} ${entry.eventType} - ` +
    `User: ${entry.username || entry.userId || 'anonymous'} - ` +
    `IP: ${entry.ipAddress || 'unknown'} - ` +
    `Success: ${entry.success} - ` +
    `${entry.errorMessage || ''}`
  );
  
  // In production, send to external logging service (e.g., CloudWatch, Datadog, Splunk)
  if (process.env.NODE_ENV === 'production') {
    // TODO: Send to external logging service
    // await sendToLoggingService(logEntry);
  }
}

/**
 * Create audit log from Express request
 */
export function createAuditLog(
  req: Request,
  eventType: AuditEventType,
  severity: AuditSeverity,
  options: {
    success: boolean;
    resource?: string;
    action?: string;
    details?: Record<string, any>;
    errorMessage?: string;
  }
): void {
  const user = (req as any).user;
  
  logAuditEvent({
    eventType,
    severity,
    userId: user?.id,
    username: user?.name || user?.email,
    ipAddress: req.ip || req.socket.remoteAddress,
    userAgent: req.get('user-agent'),
    requestId: (req as any).id,
    ...options,
  });
}

/**
 * Get audit logs with filtering
 */
export function getAuditLogs(filters?: {
  userId?: number;
  eventType?: AuditEventType;
  severity?: AuditSeverity;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
}): AuditLogEntry[] {
  let filtered = [...auditLogs];
  
  if (filters) {
    if (filters.userId) {
      filtered = filtered.filter((log) => log.userId === filters.userId);
    }
    
    if (filters.eventType) {
      filtered = filtered.filter((log) => log.eventType === filters.eventType);
    }
    
    if (filters.severity) {
      filtered = filtered.filter((log) => log.severity === filters.severity);
    }
    
    if (filters.startDate) {
      filtered = filtered.filter((log) => log.timestamp >= filters.startDate!);
    }
    
    if (filters.endDate) {
      filtered = filtered.filter((log) => log.timestamp <= filters.endDate!);
    }
    
    if (filters.limit) {
      filtered = filtered.slice(-filters.limit);
    }
  }
  
  return filtered.reverse(); // Most recent first
}

/**
 * Get audit statistics
 */
export function getAuditStats(): {
  total: number;
  byEventType: Record<string, number>;
  bySeverity: Record<string, number>;
  recentFailures: number;
  suspiciousActivity: number;
} {
  const stats = {
    total: auditLogs.length,
    byEventType: {} as Record<string, number>,
    bySeverity: {} as Record<string, number>,
    recentFailures: 0,
    suspiciousActivity: 0,
  };
  
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  
  for (const log of auditLogs) {
    // Count by event type
    stats.byEventType[log.eventType] = (stats.byEventType[log.eventType] || 0) + 1;
    
    // Count by severity
    stats.bySeverity[log.severity] = (stats.bySeverity[log.severity] || 0) + 1;
    
    // Count recent failures
    if (!log.success && log.timestamp > oneHourAgo) {
      stats.recentFailures++;
    }
    
    // Count suspicious activity
    if (
      log.eventType === AuditEventType.SUSPICIOUS_ACTIVITY ||
      log.eventType === AuditEventType.BRUTE_FORCE_ATTEMPT ||
      log.eventType === AuditEventType.UNAUTHORIZED_ACCESS
    ) {
      stats.suspiciousActivity++;
    }
  }
  
  return stats;
}

/**
 * Detect suspicious patterns in audit logs
 */
export function detectSuspiciousActivity(userId?: number): {
  isSuspicious: boolean;
  reasons: string[];
  riskScore: number;
} {
  const result = {
    isSuspicious: false,
    reasons: [] as string[],
    riskScore: 0,
  };
  
  const recentLogs = auditLogs.filter((log) => {
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    return log.timestamp > fifteenMinutesAgo && (!userId || log.userId === userId);
  });
  
  // Check for multiple failed login attempts
  const failedLogins = recentLogs.filter(
    (log) => log.eventType === AuditEventType.LOGIN_FAILURE
  ).length;
  
  if (failedLogins >= 3) {
    result.reasons.push(`${failedLogins} failed login attempts in 15 minutes`);
    result.riskScore += failedLogins * 10;
  }
  
  // Check for rapid successive requests
  if (recentLogs.length > 100) {
    result.reasons.push(`${recentLogs.length} requests in 15 minutes (possible bot)`);
    result.riskScore += 30;
  }
  
  // Check for access from multiple IPs
  const uniqueIPs = new Set(recentLogs.map((log) => log.ipAddress).filter(Boolean));
  if (uniqueIPs.size > 3) {
    result.reasons.push(`Access from ${uniqueIPs.size} different IP addresses`);
    result.riskScore += 20;
  }
  
  // Check for unauthorized access attempts
  const unauthorizedAttempts = recentLogs.filter(
    (log) => log.eventType === AuditEventType.UNAUTHORIZED_ACCESS
  ).length;
  
  if (unauthorizedAttempts > 0) {
    result.reasons.push(`${unauthorizedAttempts} unauthorized access attempts`);
    result.riskScore += unauthorizedAttempts * 15;
  }
  
  result.isSuspicious = result.riskScore >= 50;
  
  return result;
}

/**
 * Clear old audit logs (for maintenance)
 */
export function clearOldAuditLogs(olderThan: Date): number {
  const initialLength = auditLogs.length;
  const filtered = auditLogs.filter((log) => log.timestamp > olderThan);
  auditLogs.length = 0;
  auditLogs.push(...filtered);
  return initialLength - auditLogs.length;
}
