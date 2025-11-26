/**
 * Compliance Management System
 * Handles GDPR, HIPAA, and PIPEDA compliance requirements
 */

export interface ComplianceConfig {
  gdpr: {
    enabled: boolean;
    dataRetentionDays: number;
    requireExplicitConsent: boolean;
    allowDataExport: boolean;
    allowDataDeletion: boolean;
  };
  hipaa: {
    enabled: boolean;
    encryptionRequired: boolean;
    auditLoggingRequired: boolean;
    accessControlRequired: boolean;
    breachNotificationRequired: boolean;
  };
  pipeda: {
    enabled: boolean;
    consentRequired: boolean;
    purposeLimitation: boolean;
    dataMinimization: boolean;
    accuracyRequired: boolean;
  };
}

export interface UserConsent {
  userId: string;
  gdprConsent: boolean;
  gdprConsentDate: Date;
  marketingConsent: boolean;
  marketingConsentDate?: Date;
  analyticsConsent: boolean;
  analyticsConsentDate?: Date;
  thirdPartyConsent: boolean;
  thirdPartyConsentDate?: Date;
  consentVersion: string;
}

export interface DataProcessingAgreement {
  id: string;
  processor: string;
  dataTypes: string[];
  purpose: string;
  duration: number;
  location: string;
  subprocessors: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
  status: 'success' | 'failure';
  details: Record<string, unknown>;
}

export interface DataBreachNotification {
  id: string;
  breachDate: Date;
  discoveryDate: Date;
  affectedRecords: number;
  description: string;
  affectedDataTypes: string[];
  notificationsSent: number;
  status: 'reported' | 'investigating' | 'resolved';
}

/**
 * Default compliance configuration
 */
export const DEFAULT_COMPLIANCE_CONFIG: ComplianceConfig = {
  gdpr: {
    enabled: true,
    dataRetentionDays: 365,
    requireExplicitConsent: true,
    allowDataExport: true,
    allowDataDeletion: true,
  },
  hipaa: {
    enabled: false,
    encryptionRequired: true,
    auditLoggingRequired: true,
    accessControlRequired: true,
    breachNotificationRequired: true,
  },
  pipeda: {
    enabled: true,
    consentRequired: true,
    purposeLimitation: true,
    dataMinimization: true,
    accuracyRequired: true,
  },
};

/**
 * GDPR Compliance Manager
 */
export class GDPRComplianceManager {
  private config: ComplianceConfig;
  private consentStore: Map<string, UserConsent> = new Map();
  private auditLogs: AuditLog[] = [];

  constructor(config: ComplianceConfig = DEFAULT_COMPLIANCE_CONFIG) {
    this.config = config;
  }

  /**
   * Record user consent
   */
  recordConsent(userId: string, consent: Partial<UserConsent>): void {
    const existing = this.consentStore.get(userId);
    const updated: UserConsent = {
      userId,
      gdprConsent: consent.gdprConsent ?? existing?.gdprConsent ?? false,
      gdprConsentDate: consent.gdprConsentDate ?? existing?.gdprConsentDate ?? new Date(),
      marketingConsent: consent.marketingConsent ?? existing?.marketingConsent ?? false,
      marketingConsentDate: consent.marketingConsentDate ?? existing?.marketingConsentDate,
      analyticsConsent: consent.analyticsConsent ?? existing?.analyticsConsent ?? false,
      analyticsConsentDate: consent.analyticsConsentDate ?? existing?.analyticsConsentDate,
      thirdPartyConsent: consent.thirdPartyConsent ?? existing?.thirdPartyConsent ?? false,
      thirdPartyConsentDate: consent.thirdPartyConsentDate ?? existing?.thirdPartyConsentDate,
      consentVersion: consent.consentVersion ?? '1.0',
    };

    this.consentStore.set(userId, updated);
    this.logAuditEvent(userId, 'CONSENT_RECORDED', 'user_consent', 'success', {
      consentTypes: Object.keys(consent).filter((k) => consent[k as keyof UserConsent]),
    });
  }

  /**
   * Get user consent
   */
  getUserConsent(userId: string): UserConsent | null {
    return this.consentStore.get(userId) || null;
  }

  /**
   * Check if user has given consent for specific purpose
   */
  hasConsent(userId: string, purpose: 'marketing' | 'analytics' | 'thirdParty'): boolean {
    const consent = this.consentStore.get(userId);
    if (!consent) return false;

    switch (purpose) {
      case 'marketing':
        return consent.marketingConsent;
      case 'analytics':
        return consent.analyticsConsent;
      case 'thirdParty':
        return consent.thirdPartyConsent;
      default:
        return false;
    }
  }

  /**
   * Export user data (Right to Data Portability)
   */
  async exportUserData(userId: string): Promise<Record<string, unknown>> {
    if (!this.config.gdpr.allowDataExport) {
      throw new Error('Data export is not allowed');
    }

    this.logAuditEvent(userId, 'DATA_EXPORT_REQUESTED', 'user_data', 'success', {
      exportedAt: new Date(),
    });

    return {
      userId,
      consent: this.consentStore.get(userId),
      auditLogs: this.auditLogs.filter((log) => log.userId === userId),
      exportedAt: new Date(),
    };
  }

  /**
   * Delete user data (Right to be Forgotten)
   */
  async deleteUserData(userId: string): Promise<boolean> {
    if (!this.config.gdpr.allowDataDeletion) {
      throw new Error('Data deletion is not allowed');
    }

    this.consentStore.delete(userId);
    this.auditLogs = this.auditLogs.filter((log) => log.userId !== userId);

    this.logAuditEvent(userId, 'DATA_DELETION_COMPLETED', 'user_data', 'success', {
      deletedAt: new Date(),
    });

    return true;
  }

  /**
   * Log audit event
   */
  private logAuditEvent(
    userId: string,
    action: string,
    resource: string,
    status: 'success' | 'failure',
    details: Record<string, unknown>
  ): void {
    const log: AuditLog = {
      id: `audit-${Date.now()}-${Math.random()}`,
      userId,
      action,
      resource,
      timestamp: new Date(),
      ipAddress: '0.0.0.0', // Should be captured from request
      userAgent: '', // Should be captured from request
      status,
      details,
    };

    this.auditLogs.push(log);

    // Keep only last 10000 logs in memory
    if (this.auditLogs.length > 10000) {
      this.auditLogs = this.auditLogs.slice(-10000);
    }
  }

  /**
   * Get audit logs for user
   */
  getAuditLogs(userId: string, limit: number = 100): AuditLog[] {
    return this.auditLogs
      .filter((log) => log.userId === userId)
      .slice(-limit);
  }
}

/**
 * HIPAA Compliance Manager
 */
export class HIPAAComplianceManager {
  private config: ComplianceConfig;

  constructor(config: ComplianceConfig = DEFAULT_COMPLIANCE_CONFIG) {
    this.config = config;
  }

  /**
   * Validate HIPAA compliance requirements
   */
  validateCompliance(): {
    compliant: boolean;
    issues: string[];
  } {
    const issues: string[] = [];

    if (!this.config.hipaa.enabled) {
      return { compliant: false, issues: ['HIPAA compliance is not enabled'] };
    }

    if (!this.config.hipaa.encryptionRequired) {
      issues.push('Encryption is not enforced');
    }

    if (!this.config.hipaa.auditLoggingRequired) {
      issues.push('Audit logging is not enforced');
    }

    if (!this.config.hipaa.accessControlRequired) {
      issues.push('Access control is not enforced');
    }

    return {
      compliant: issues.length === 0,
      issues,
    };
  }

  /**
   * Generate Business Associate Agreement (BAA)
   */
  generateBAA(processor: string, dataTypes: string[]): DataProcessingAgreement {
    return {
      id: `baa-${Date.now()}`,
      processor,
      dataTypes,
      purpose: 'Healthcare data processing',
      duration: 365,
      location: 'US',
      subprocessors: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  /**
   * Report data breach
   */
  reportBreach(
    affectedRecords: number,
    description: string,
    affectedDataTypes: string[]
  ): DataBreachNotification {
    return {
      id: `breach-${Date.now()}`,
      breachDate: new Date(),
      discoveryDate: new Date(),
      affectedRecords,
      description,
      affectedDataTypes,
      notificationsSent: 0,
      status: 'reported',
    };
  }
}

/**
 * PIPEDA Compliance Manager
 */
export class PIPEDAComplianceManager {
  private config: ComplianceConfig;

  constructor(config: ComplianceConfig = DEFAULT_COMPLIANCE_CONFIG) {
    this.config = config;
  }

  /**
   * Validate PIPEDA principles
   */
  validateCompliance(): {
    compliant: boolean;
    principles: Record<string, boolean>;
  } {
    const principles = {
      accountabilityPrinciple: true,
      identificationPurposePrinciple: this.config.pipeda.purposeLimitation,
      consentPrinciple: this.config.pipeda.consentRequired,
      limitationPrinciple: this.config.pipeda.dataMinimization,
      accuracyPrinciple: this.config.pipeda.accuracyRequired,
      safeguardsPrinciple: true,
      opennessPrinciple: true,
      accessPrinciple: true,
      challengeAccuracyPrinciple: true,
    };

    const compliant = Object.values(principles).every((v) => v);

    return { compliant, principles };
  }

  /**
   * Generate privacy policy
   */
  generatePrivacyPolicy(): string {
    return `
# Privacy Policy

## Personal Information Collection
We collect personal information only with consent and for identified purposes.

## Use and Disclosure
We use personal information only for the purposes for which it was collected.

## Data Security
We implement appropriate safeguards to protect personal information.

## Access and Correction
Individuals have the right to access and correct their personal information.

## Accountability
We are accountable for our compliance with PIPEDA principles.

Generated: ${new Date().toISOString()}
    `;
  }
}

/**
 * Unified Compliance Manager
 */
export class ComplianceManager {
  private gdpr: GDPRComplianceManager;
  private hipaa: HIPAAComplianceManager;
  private pipeda: PIPEDAComplianceManager;
  private config: ComplianceConfig;

  constructor(config: ComplianceConfig = DEFAULT_COMPLIANCE_CONFIG) {
    this.config = config;
    this.gdpr = new GDPRComplianceManager(config);
    this.hipaa = new HIPAAComplianceManager(config);
    this.pipeda = new PIPEDAComplianceManager(config);
  }

  /**
   * Get compliance status
   */
  getComplianceStatus(): {
    gdpr: { enabled: boolean; compliant: boolean };
    hipaa: { enabled: boolean; compliant: boolean; issues: string[] };
    pipeda: { enabled: boolean; compliant: boolean };
  } {
    const hipaaStatus = this.hipaa.validateCompliance();
    const pipedaStatus = this.pipeda.validateCompliance();

    return {
      gdpr: {
        enabled: this.config.gdpr.enabled,
        compliant: this.config.gdpr.enabled,
      },
      hipaa: {
        enabled: this.config.hipaa.enabled,
        compliant: hipaaStatus.compliant,
        issues: hipaaStatus.issues,
      },
      pipeda: {
        enabled: this.config.pipeda.enabled,
        compliant: pipedaStatus.compliant,
      },
    };
  }

  /**
   * Get GDPR manager
   */
  getGDPRManager(): GDPRComplianceManager {
    return this.gdpr;
  }

  /**
   * Get HIPAA manager
   */
  getHIPAAManager(): HIPAAComplianceManager {
    return this.hipaa;
  }

  /**
   * Get PIPEDA manager
   */
  getPIPEDAManager(): PIPEDAComplianceManager {
    return this.pipeda;
  }
}

/**
 * Export compliance manager instance
 */
export const complianceManager = new ComplianceManager();
