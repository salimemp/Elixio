/**
 * Content Moderation Service
 * Handles content review, user behavior tracking, and enforcement
 */

export type ContentType = 'thread' | 'reply' | 'review' | 'product' | 'comment';
export type ModerationAction = 'approve' | 'remove' | 'warn' | 'suspend' | 'ban' | 'unban';
export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface ReportedContent {
  id: string;
  contentId: string;
  contentType: ContentType;
  authorId: string;
  content: string;
  reportedBy: string;
  reason: string;
  severity: SeverityLevel;
  status: 'pending' | 'reviewed' | 'approved' | 'removed';
  reportedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  moderationNotes?: string;
}

export interface UserViolation {
  id: string;
  userId: string;
  violationType: string;
  severity: SeverityLevel;
  description: string;
  contentId?: string;
  reportId?: string;
  action: ModerationAction;
  actionTakenAt: Date;
  actionTakenBy: string;
  reason: string;
  expiresAt?: Date;
}

export interface ModerationLog {
  id: string;
  moderatorId: string;
  action: ModerationAction;
  targetId: string;
  targetType: 'content' | 'user';
  reason: string;
  timestamp: Date;
  notes?: string;
}

export interface ContentGuideline {
  id: string;
  category: string;
  rule: string;
  severity: SeverityLevel;
  keywords: string[];
  description: string;
  examples: string[];
}

class ModerationService {
  private reportedContents: Map<string, ReportedContent> = new Map();
  private userViolations: Map<string, UserViolation[]> = new Map();
  private moderationLogs: Map<string, ModerationLog> = new Map();
  private guidelines: Map<string, ContentGuideline> = new Map();
  private spamPatterns: RegExp[] = [];
  private bannedKeywords: Set<string> = new Set();
  private suspendedUsers: Map<string, { reason: string; until?: Date }> = new Map();

  constructor() {
    this.initializeGuidelines();
    this.initializeSpamPatterns();
  }

  /**
   * Initialize community guidelines
   */
  private initializeGuidelines(): void {
    this.guidelines.set('harassment', {
      id: 'guideline_1',
      category: 'Harassment',
      rule: 'No harassment, bullying, or personal attacks',
      severity: 'high',
      keywords: ['hate', 'attack', 'bully', 'harass', 'insult'],
      description: 'Content that targets individuals with harassment or bullying',
      examples: ['Personal attacks', 'Targeted harassment', 'Bullying behavior'],
    });

    this.guidelines.set('spam', {
      id: 'guideline_2',
      category: 'Spam',
      rule: 'No spam, self-promotion, or commercial solicitation',
      severity: 'medium',
      keywords: ['buy now', 'click here', 'limited offer', 'free money'],
      description: 'Repetitive, unsolicited promotional content',
      examples: ['Excessive links', 'Repeated posts', 'Commercial spam'],
    });

    this.guidelines.set('misinformation', {
      id: 'guideline_3',
      category: 'Misinformation',
      rule: 'No false or misleading information',
      severity: 'high',
      keywords: ['fake', 'hoax', 'false', 'misleading'],
      description: 'Deliberately false or misleading information',
      examples: ['False claims', 'Misleading statistics', 'Conspiracy theories'],
    });

    this.guidelines.set('adult_content', {
      id: 'guideline_4',
      category: 'Adult Content',
      rule: 'No explicit adult content',
      severity: 'critical',
      keywords: ['adult', 'explicit', 'nsfw'],
      description: 'Sexually explicit or adult content',
      examples: ['Pornographic material', 'Explicit sexual content'],
    });

    this.guidelines.set('hate_speech', {
      id: 'guideline_5',
      category: 'Hate Speech',
      rule: 'No hate speech or discrimination',
      severity: 'critical',
      keywords: ['hate', 'discriminate', 'racist', 'sexist'],
      description: 'Content promoting hatred based on identity',
      examples: ['Racial slurs', 'Discriminatory language', 'Hate speech'],
    });
  }

  /**
   * Initialize spam detection patterns
   */
  private initializeSpamPatterns(): void {
    this.spamPatterns = [
      /https?:\/\/[^\s]+/g, // URLs
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, // Emails
      /\d{10,}/g, // Phone numbers
    ];

    // Common spam keywords
    const spamKeywords = [
      'viagra', 'casino', 'lottery', 'prize', 'winner', 'congratulations',
      'click here', 'buy now', 'limited offer', 'free money', 'earn cash',
      'work from home', 'make money fast', 'guaranteed', 'no risk',
    ];
    this.bannedKeywords = new Set(spamKeywords);
  }

  /**
   * Report content
   */
  reportContent(
    contentId: string,
    contentType: ContentType,
    authorId: string,
    content: string,
    reportedBy: string,
    reason: string
  ): ReportedContent {
    const severity = this.calculateSeverity(content, reason);
    const report: ReportedContent = {
      id: `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      contentId,
      contentType,
      authorId,
      content,
      reportedBy,
      reason,
      severity,
      status: 'pending',
      reportedAt: new Date(),
    };

    this.reportedContents.set(report.id, report);
    console.log(`[Moderation] Content reported: ${report.id} (severity: ${severity})`);

    return report;
  }

  /**
   * Review reported content
   */
  reviewContent(
    reportId: string,
    decision: 'approve' | 'remove',
    moderatorId: string,
    notes?: string
  ): boolean {
    const report = this.reportedContents.get(reportId);
    if (!report) {
      console.error(`[Moderation] Report not found: ${reportId}`);
      return false;
    }

    report.status = decision === 'approve' ? 'approved' : 'removed';
    report.reviewedAt = new Date();
    report.reviewedBy = moderatorId;
    report.moderationNotes = notes;

    // Log moderation action
    this.logAction(
      moderatorId,
      decision === 'remove' ? 'remove' : 'approve',
      report.contentId,
      'content',
      notes || `Content ${decision}`
    );

    if (decision === 'remove') {
      // Add violation to user
      this.addViolation(
        report.authorId,
        'content_violation',
        report.severity,
        `${report.contentType} violates guidelines`,
        report.contentId,
        reportId,
        'remove',
        moderatorId,
        report.reason
      );
    }

    console.log(`[Moderation] Content ${decision}: ${reportId}`);
    return true;
  }

  /**
   * Add user violation
   */
  addViolation(
    userId: string,
    violationType: string,
    severity: SeverityLevel,
    description: string,
    contentId: string | undefined,
    reportId: string | undefined,
    action: ModerationAction,
    moderatorId: string,
    reason: string
  ): UserViolation {
    const violation: UserViolation = {
      id: `violation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      violationType,
      severity,
      description,
      contentId,
      reportId,
      action,
      actionTakenAt: new Date(),
      actionTakenBy: moderatorId,
      reason,
      expiresAt: this.calculateExpirationDate(severity),
    };

    if (!this.userViolations.has(userId)) {
      this.userViolations.set(userId, []);
    }
    this.userViolations.get(userId)!.push(violation);

    // Apply action based on severity
    if (severity === 'critical' || this.getViolationCount(userId) >= 3) {
      this.suspendUser(userId, reason, this.calculateSuspensionDuration(severity));
    }

    console.log(`[Moderation] Violation added for user ${userId}: ${violation.id}`);
    return violation;
  }

  /**
   * Get user violations
   */
  getUserViolations(userId: string): UserViolation[] {
    return this.userViolations.get(userId) || [];
  }

  /**
   * Get violation count
   */
  getViolationCount(userId: string): number {
    const violations = this.userViolations.get(userId) || [];
    const now = new Date();
    return violations.filter(v => !v.expiresAt || v.expiresAt > now).length;
  }

  /**
   * Suspend user
   */
  suspendUser(userId: string, reason: string, durationDays: number = 7): boolean {
    const until = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);
    this.suspendedUsers.set(userId, { reason, until });
    console.log(`[Moderation] User ${userId} suspended until ${until.toISOString()}`);
    return true;
  }

  /**
   * Ban user permanently
   */
  banUser(userId: string, reason: string): boolean {
    this.suspendedUsers.set(userId, { reason });
    console.log(`[Moderation] User ${userId} banned: ${reason}`);
    return true;
  }

  /**
   * Unban user
   */
  unbanUser(userId: string): boolean {
    this.suspendedUsers.delete(userId);
    console.log(`[Moderation] User ${userId} unbanned`);
    return true;
  }

  /**
   * Check if user is suspended
   */
  isUserSuspended(userId: string): boolean {
    const suspension = this.suspendedUsers.get(userId);
    if (!suspension) return false;
    if (!suspension.until) return true; // Permanent ban
    return suspension.until > new Date();
  }

  /**
   * Get suspension info
   */
  getSuspensionInfo(userId: string): { reason: string; until?: Date } | null {
    return this.suspendedUsers.get(userId) || null;
  }

  /**
   * Detect spam in content
   */
  detectSpam(content: string): { isSpam: boolean; reasons: string[] } {
    const reasons: string[] = [];

    // Check for excessive URLs
    const urlMatches = content.match(/https?:\/\/[^\s]+/g) || [];
    if (urlMatches.length > 3) {
      reasons.push('Excessive URLs');
    }

    // Check for banned keywords
    const lowerContent = content.toLowerCase();
    this.bannedKeywords.forEach((keyword) => {
      if (lowerContent.includes(keyword)) {
        reasons.push(`Contains spam keyword: ${keyword}`);
      }
    });

    // Check for excessive caps
    const capsRatio = (content.match(/[A-Z]/g) || []).length / content.length;
    if (capsRatio > 0.5) {
      reasons.push('Excessive capitalization');
    }

    // Check for repetition
    if (/(.)\1{9,}/.test(content)) {
      reasons.push('Excessive character repetition');
    }

    return {
      isSpam: reasons.length > 0,
      reasons,
    };
  }

  /**
   * Calculate content severity
   */
  private calculateSeverity(content: string, reason: string): SeverityLevel {
    const lowerContent = content.toLowerCase();
    const lowerReason = reason.toLowerCase();

    // Check for critical keywords
    const criticalKeywords = ['hate', 'violence', 'explicit', 'child'];
    if (criticalKeywords.some(kw => lowerContent.includes(kw) || lowerReason.includes(kw))) {
      return 'critical';
    }

    // Check for high severity
    const highKeywords = ['harassment', 'misinformation', 'threat'];
    if (highKeywords.some(kw => lowerContent.includes(kw) || lowerReason.includes(kw))) {
      return 'high';
    }

    // Check for medium severity
    const mediumKeywords = ['spam', 'promotional', 'off-topic'];
    if (mediumKeywords.some(kw => lowerContent.includes(kw) || lowerReason.includes(kw))) {
      return 'medium';
    }

    return 'low';
  }

  /**
   * Calculate expiration date for violation
   */
  private calculateExpirationDate(severity: SeverityLevel): Date {
    const now = new Date();
    switch (severity) {
      case 'critical':
        return new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000); // 1 year
      case 'high':
        return new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000); // 90 days
      case 'medium':
        return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days
      case 'low':
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days
    }
  }

  /**
   * Calculate suspension duration
   */
  private calculateSuspensionDuration(severity: SeverityLevel): number {
    switch (severity) {
      case 'critical':
        return 365; // 1 year
      case 'high':
        return 30; // 30 days
      case 'medium':
        return 7; // 7 days
      case 'low':
        return 1; // 1 day
    }
  }

  /**
   * Log moderation action
   */
  private logAction(
    moderatorId: string,
    action: ModerationAction,
    targetId: string,
    targetType: 'content' | 'user',
    reason: string,
    notes?: string
  ): void {
    const log: ModerationLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      moderatorId,
      action,
      targetId,
      targetType,
      reason,
      timestamp: new Date(),
      notes,
    };

    this.moderationLogs.set(log.id, log);
  }

  /**
   * Get moderation logs
   */
  getModerationLogs(limit: number = 100): ModerationLog[] {
    return Array.from(this.moderationLogs.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Get pending reports
   */
  getPendingReports(): ReportedContent[] {
    return Array.from(this.reportedContents.values()).filter(r => r.status === 'pending');
  }

  /**
   * Get moderation statistics
   */
  getStatistics(): {
    totalReports: number;
    pendingReports: number;
    approvedReports: number;
    removedContent: number;
    suspendedUsers: number;
    bannedUsers: number;
    violationsByType: Record<string, number>;
  } {
    const reports = Array.from(this.reportedContents.values());
    const violations = Array.from(this.userViolations.values()).flat();
    const suspensions = Array.from(this.suspendedUsers.values());

    const violationsByType: Record<string, number> = {};
    for (const violation of violations) {
      violationsByType[violation.violationType] = (violationsByType[violation.violationType] || 0) + 1;
    }

    return {
      totalReports: reports.length,
      pendingReports: reports.filter(r => r.status === 'pending').length,
      approvedReports: reports.filter(r => r.status === 'approved').length,
      removedContent: reports.filter(r => r.status === 'removed').length,
      suspendedUsers: suspensions.filter(s => s.until && s.until > new Date()).length,
      bannedUsers: suspensions.filter(s => !s.until).length,
      violationsByType,
    };
  }
}

export const moderationService = new ModerationService();

export default moderationService;
