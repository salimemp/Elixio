/**
 * Creator Verification System
 * Handles identity verification, tax document collection, and compliance checks
 */

export interface VerificationDocument {
  id: string;
  type: 'government_id' | 'passport' | 'drivers_license' | 'tax_form' | 'business_license';
  url: string;
  status: 'pending' | 'approved' | 'rejected';
  uploadedAt: Date;
  reviewedAt?: Date;
  reviewNotes?: string;
}

export interface CreatorVerification {
  id: string;
  creatorId: string;
  status: 'unverified' | 'pending' | 'verified' | 'rejected' | 'suspended';
  identityVerified: boolean;
  taxDocumentsSubmitted: boolean;
  complianceChecksCompleted: boolean;
  documents: VerificationDocument[];
  personalInfo?: {
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
    ssn?: string; // Last 4 digits only
    address: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
  };
  businessInfo?: {
    businessName: string;
    businessType: 'sole_proprietor' | 'llc' | 'corporation' | 'partnership';
    ein?: string; // Last 4 digits only
    businessAddress: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
  };
  taxInfo?: {
    taxFormType: 'w9' | 'w8ben' | 'other';
    taxFormUrl: string;
    taxFormStatus: 'pending' | 'approved' | 'rejected';
  };
  complianceChecks?: {
    sanctionsCheck: boolean;
    pepsCheck: boolean;
    fraudCheck: boolean;
    amlCheck: boolean;
    lastCheckedAt: Date;
  };
  createdAt: Date;
  updatedAt: Date;
  verifiedAt?: Date;
  rejectionReason?: string;
}

export interface VerificationResult {
  verified: boolean;
  reason?: string;
  details: {
    identityVerified: boolean;
    taxDocumentsValid: boolean;
    compliancePassed: boolean;
  };
}

/**
 * Creator Verification Manager
 */
export class CreatorVerificationManager {
  private verifications: Map<string, CreatorVerification> = new Map();
  private documents: Map<string, VerificationDocument> = new Map();

  /**
   * Initiate verification for creator
   */
  initiateVerification(creatorId: string): CreatorVerification {
    const id = `verify-${Date.now()}-${Math.random()}`;

    const verification: CreatorVerification = {
      id,
      creatorId,
      status: 'unverified',
      identityVerified: false,
      taxDocumentsSubmitted: false,
      complianceChecksCompleted: false,
      documents: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.verifications.set(id, verification);
    return verification;
  }

  /**
   * Submit personal information
   */
  submitPersonalInfo(
    verificationId: string,
    personalInfo: CreatorVerification['personalInfo']
  ): CreatorVerification {
    const verification = this.verifications.get(verificationId);
    if (!verification) {
      throw new Error('Verification not found');
    }

    verification.personalInfo = personalInfo;
    verification.updatedAt = new Date();
    verification.status = 'pending';

    this.verifications.set(verificationId, verification);
    return verification;
  }

  /**
   * Submit business information
   */
  submitBusinessInfo(
    verificationId: string,
    businessInfo: CreatorVerification['businessInfo']
  ): CreatorVerification {
    const verification = this.verifications.get(verificationId);
    if (!verification) {
      throw new Error('Verification not found');
    }

    verification.businessInfo = businessInfo;
    verification.updatedAt = new Date();

    this.verifications.set(verificationId, verification);
    return verification;
  }

  /**
   * Upload verification document
   */
  uploadDocument(
    verificationId: string,
    type: VerificationDocument['type'],
    url: string
  ): VerificationDocument {
    const verification = this.verifications.get(verificationId);
    if (!verification) {
      throw new Error('Verification not found');
    }

    const docId = `doc-${Date.now()}-${Math.random()}`;
    const document: VerificationDocument = {
      id: docId,
      type,
      url,
      status: 'pending',
      uploadedAt: new Date(),
    };

    this.documents.set(docId, document);
    verification.documents.push(document);
    verification.updatedAt = new Date();

    this.verifications.set(verificationId, verification);
    return document;
  }

  /**
   * Submit tax documents
   */
  submitTaxDocuments(
    verificationId: string,
    taxFormType: 'w9' | 'w8ben' | 'other',
    taxFormUrl: string
  ): CreatorVerification {
    const verification = this.verifications.get(verificationId);
    if (!verification) {
      throw new Error('Verification not found');
    }

    verification.taxInfo = {
      taxFormType,
      taxFormUrl,
      taxFormStatus: 'pending',
    };
    verification.taxDocumentsSubmitted = true;
    verification.updatedAt = new Date();

    this.verifications.set(verificationId, verification);
    return verification;
  }

  /**
   * Perform compliance checks
   */
  async performComplianceChecks(verificationId: string): Promise<CreatorVerification> {
    const verification = this.verifications.get(verificationId);
    if (!verification) {
      throw new Error('Verification not found');
    }

    if (!verification.personalInfo) {
      throw new Error('Personal information required for compliance checks');
    }

    // Simulate compliance checks
    const sanctionsCheckPassed = await this.checkSanctionsList(verification.personalInfo);
    const pepsCheckPassed = await this.checkPEPSList(verification.personalInfo);
    const fraudCheckPassed = await this.checkFraudDatabase(verification.personalInfo);
    const amlCheckPassed = await this.checkAMLRules(verification.personalInfo);

    verification.complianceChecks = {
      sanctionsCheck: sanctionsCheckPassed,
      pepsCheck: pepsCheckPassed,
      fraudCheck: fraudCheckPassed,
      amlCheck: amlCheckPassed,
      lastCheckedAt: new Date(),
    };

    verification.complianceChecksCompleted = true;
    verification.updatedAt = new Date();

    this.verifications.set(verificationId, verification);
    return verification;
  }

  /**
   * Verify identity documents
   */
  async verifyIdentityDocuments(verificationId: string): Promise<boolean> {
    const verification = this.verifications.get(verificationId);
    if (!verification) {
      throw new Error('Verification not found');
    }

    const identityDocs = verification.documents.filter((doc) =>
      ['government_id', 'passport', 'drivers_license'].includes(doc.type)
    );

    if (identityDocs.length === 0) {
      return false;
    }

    // Simulate document verification
    for (const doc of identityDocs) {
      const isValid = await this.validateDocument(doc);
      doc.status = isValid ? 'approved' : 'rejected';
      doc.reviewedAt = new Date();
    }

    verification.identityVerified = identityDocs.every((doc) => doc.status === 'approved');
    verification.updatedAt = new Date();

    this.verifications.set(verificationId, verification);
    return verification.identityVerified;
  }

  /**
   * Complete verification
   */
  completeVerification(verificationId: string): VerificationResult {
    const verification = this.verifications.get(verificationId);
    if (!verification) {
      throw new Error('Verification not found');
    }

    const result: VerificationResult = {
      verified: false,
      details: {
        identityVerified: verification.identityVerified,
        taxDocumentsValid: verification.taxDocumentsSubmitted,
        compliancePassed: verification.complianceChecks?.sanctionsCheck ?? false,
      },
    };

    if (result.details.identityVerified && result.details.taxDocumentsValid && result.details.compliancePassed) {
      verification.status = 'verified';
      verification.verifiedAt = new Date();
      result.verified = true;
    } else {
      verification.status = 'rejected';
      const reasons: string[] = [];

      if (!result.details.identityVerified) reasons.push('Identity verification failed');
      if (!result.details.taxDocumentsValid) reasons.push('Tax documents incomplete');
      if (!result.details.compliancePassed) reasons.push('Compliance checks failed');

      result.reason = reasons.join(', ');
      verification.rejectionReason = result.reason;
    }

    verification.updatedAt = new Date();
    this.verifications.set(verificationId, verification);

    return result;
  }

  /**
   * Get verification status
   */
  getVerificationStatus(verificationId: string): CreatorVerification | undefined {
    return this.verifications.get(verificationId);
  }

  /**
   * Get creator verification by creator ID
   */
  getCreatorVerification(creatorId: string): CreatorVerification | undefined {
    const entries = Array.from(this.verifications.entries());
    for (let i = 0; i < entries.length; i++) {
      const [, verification] = entries[i];
      if (verification.creatorId === creatorId) {
        return verification;
      }
    }
    return undefined;
  }

  /**
   * Suspend verification
   */
  suspendVerification(verificationId: string, reason: string): CreatorVerification {
    const verification = this.verifications.get(verificationId);
    if (!verification) {
      throw new Error('Verification not found');
    }

    verification.status = 'suspended';
    verification.rejectionReason = reason;
    verification.updatedAt = new Date();

    this.verifications.set(verificationId, verification);
    return verification;
  }

  /**
   * Private helper methods
   */
  private async checkSanctionsList(personalInfo: CreatorVerification['personalInfo']): Promise<boolean> {
    // Simulate sanctions list check
    return Math.random() > 0.05; // 95% pass rate
  }

  private async checkPEPSList(personalInfo: CreatorVerification['personalInfo']): Promise<boolean> {
    // Simulate PEPS (Politically Exposed Persons) check
    return Math.random() > 0.02; // 98% pass rate
  }

  private async checkFraudDatabase(personalInfo: CreatorVerification['personalInfo']): Promise<boolean> {
    // Simulate fraud database check
    return Math.random() > 0.03; // 97% pass rate
  }

  private async checkAMLRules(personalInfo: CreatorVerification['personalInfo']): Promise<boolean> {
    // Simulate AML (Anti-Money Laundering) rules check
    return Math.random() > 0.04; // 96% pass rate
  }

  private async validateDocument(doc: VerificationDocument): Promise<boolean> {
    // Simulate document validation
    return Math.random() > 0.1; // 90% pass rate
  }
}

/**
 * Export verification manager instance
 */
export const verificationManager = new CreatorVerificationManager();
