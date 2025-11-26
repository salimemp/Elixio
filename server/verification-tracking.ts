/**
 * Real-time Verification Status Tracking System
 * Tracks verification progress, status updates, and international documents
 */

export type VerificationStepType = 'personal_info' | 'identity_documents' | 'tax_documents' | 'compliance_checks' | 'final_review';
export type DocumentCountry = 'US' | 'CA' | 'UK' | 'AU' | 'DE' | 'FR' | 'JP' | 'IN' | 'BR' | 'MX' | 'SG' | 'HK';
export type TaxDocumentType = 'w9' | 'w8ben' | 'w8ben_e' | 'itin' | 'ita' | 'sa302' | 'ir8a' | 'cra_form' | 'abn' | 'rfc' | 'nric' | 'aadhar';
export type IdentityDocumentType = 'passport' | 'national_id' | 'drivers_license' | 'residence_permit' | 'visa' | 'work_permit';

export interface VerificationStepData {
  step: VerificationStepType;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  completedAt?: Date;
  failureReason?: string;
  retryCount: number;
  maxRetries: number;
}

export interface InternationalDocument {
  id: string;
  type: IdentityDocumentType | TaxDocumentType;
  country: DocumentCountry;
  documentNumber?: string;
  issuedAt?: Date;
  expiresAt?: Date;
  url: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  uploadedAt: Date;
  reviewedAt?: Date;
  reviewNotes?: string;
}

export interface VerificationStatusUpdate {
  id: string;
  verificationId: string;
  step: VerificationStepType;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  message: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface VerificationTrackingData {
  verificationId: string;
  creatorId: string;
  currentStep: VerificationStepType;
  overallProgress: number; // 0-100
  steps: VerificationStepData[];
  documents: InternationalDocument[];
  statusUpdates: VerificationStatusUpdate[];
  estimatedCompletionTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Verification Tracking Manager
 */
export class VerificationTrackingManager {
  private trackingData: Map<string, VerificationTrackingData> = new Map();
  private statusUpdates: Map<string, VerificationStatusUpdate[]> = new Map();

  /**
   * Initialize verification tracking
   */
  initializeTracking(verificationId: string, creatorId: string): VerificationTrackingData {
    const steps: VerificationStepData[] = [
      { step: 'personal_info', status: 'pending', retryCount: 0, maxRetries: 3 },
      { step: 'identity_documents', status: 'pending', retryCount: 0, maxRetries: 3 },
      { step: 'tax_documents', status: 'pending', retryCount: 0, maxRetries: 3 },
      { step: 'compliance_checks', status: 'pending', retryCount: 0, maxRetries: 3 },
      { step: 'final_review', status: 'pending', retryCount: 0, maxRetries: 3 },
    ];

    const tracking: VerificationTrackingData = {
      verificationId,
      creatorId,
      currentStep: 'personal_info',
      overallProgress: 0,
      steps,
      documents: [],
      statusUpdates: [],
      estimatedCompletionTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.trackingData.set(verificationId, tracking);
    this.statusUpdates.set(verificationId, []);

    return tracking;
  }

  /**
   * Update verification step status
   */
  updateStepStatus(
    verificationId: string,
    step: VerificationStepType,
    status: 'pending' | 'in_progress' | 'completed' | 'failed',
    message: string,
    metadata?: Record<string, unknown>
  ): VerificationTrackingData {
    const tracking = this.trackingData.get(verificationId);
    if (!tracking) {
      throw new Error('Verification tracking not found');
    }

    // Update step status
    const stepIndex = tracking.steps.findIndex((s) => s.step === step);
    if (stepIndex !== -1) {
      const stepData = tracking.steps[stepIndex];
      stepData.status = status;

      if (status === 'completed') {
        stepData.completedAt = new Date();
      } else if (status === 'failed') {
        stepData.retryCount++;
        if (stepData.retryCount >= stepData.maxRetries) {
          stepData.failureReason = `Max retries exceeded (${stepData.maxRetries})`;
        }
      }
    }

    // Add status update
    const update: VerificationStatusUpdate = {
      id: `update-${Date.now()}-${Math.random()}`,
      verificationId,
      step,
      status,
      message,
      timestamp: new Date(),
      metadata,
    };

    const updates = this.statusUpdates.get(verificationId) || [];
    updates.push(update);
    this.statusUpdates.set(verificationId, updates);
    tracking.statusUpdates.push(update);

    // Update overall progress
    tracking.overallProgress = this.calculateProgress(tracking.steps);
    tracking.updatedAt = new Date();

    // Move to next step if current is completed
    if (status === 'completed' && stepIndex < tracking.steps.length - 1) {
      tracking.currentStep = tracking.steps[stepIndex + 1].step;
    }

    this.trackingData.set(verificationId, tracking);

    return tracking;
  }

  /**
   * Add international document
   */
  addInternationalDocument(
    verificationId: string,
    type: IdentityDocumentType | TaxDocumentType,
    country: DocumentCountry,
    url: string,
    documentNumber?: string,
    expiresAt?: Date
  ): InternationalDocument {
    const tracking = this.trackingData.get(verificationId);
    if (!tracking) {
      throw new Error('Verification tracking not found');
    }

    const doc: InternationalDocument = {
      id: `doc-${Date.now()}-${Math.random()}`,
      type,
      country,
      documentNumber,
      url,
      status: 'pending',
      uploadedAt: new Date(),
      expiresAt,
    };

    tracking.documents.push(doc);
    tracking.updatedAt = new Date();

    this.trackingData.set(verificationId, tracking);

    return doc;
  }

  /**
   * Validate international document
   */
  validateInternationalDocument(
    verificationId: string,
    documentId: string,
    isValid: boolean,
    reviewNotes?: string
  ): InternationalDocument {
    const tracking = this.trackingData.get(verificationId);
    if (!tracking) {
      throw new Error('Verification tracking not found');
    }

    const doc = tracking.documents.find((d) => d.id === documentId);
    if (!doc) {
      throw new Error('Document not found');
    }

    doc.status = isValid ? 'approved' : 'rejected';
    doc.reviewedAt = new Date();
    doc.reviewNotes = reviewNotes;

    tracking.updatedAt = new Date();
    this.trackingData.set(verificationId, tracking);

    return doc;
  }

  /**
   * Get verification tracking status
   */
  getTrackingStatus(verificationId: string): VerificationTrackingData | undefined {
    return this.trackingData.get(verificationId);
  }

  /**
   * Get status updates for verification
   */
  getStatusUpdates(verificationId: string): VerificationStatusUpdate[] {
    return this.statusUpdates.get(verificationId) || [];
  }

  /**
   * Get creator's verification tracking
   */
  getCreatorTracking(creatorId: string): VerificationTrackingData | undefined {
    const entries = Array.from(this.trackingData.entries());
    for (let i = 0; i < entries.length; i++) {
      const [, tracking] = entries[i];
      if (tracking.creatorId === creatorId) {
        return tracking;
      }
    }
    return undefined;
  }

  /**
   * Get supported countries
   */
  getSupportedCountries(): DocumentCountry[] {
    return ['US', 'CA', 'UK', 'AU', 'DE', 'FR', 'JP', 'IN', 'BR', 'MX', 'SG', 'HK'];
  }

  /**
   * Get tax document types for country
   */
  getTaxDocumentTypesForCountry(country: DocumentCountry): TaxDocumentType[] {
    const countryDocuments: Record<DocumentCountry, TaxDocumentType[]> = {
      US: ['w9', 'w8ben', 'w8ben_e', 'itin'],
      CA: ['cra_form'],
      UK: ['sa302'],
      AU: ['abn'],
      DE: ['ita'],
      FR: ['ita'],
      JP: ['ir8a'],
      IN: ['aadhar'],
      BR: ['ita'],
      MX: ['rfc'],
      SG: ['nric'],
      HK: ['ita'],
    };

    return countryDocuments[country] || [];
  }

  /**
   * Get identity document types for country
   */
  getIdentityDocumentTypesForCountry(country: DocumentCountry): IdentityDocumentType[] {
    const countryDocuments: Record<DocumentCountry, IdentityDocumentType[]> = {
      US: ['passport', 'drivers_license', 'national_id'],
      CA: ['passport', 'drivers_license', 'national_id'],
      UK: ['passport', 'national_id', 'residence_permit'],
      AU: ['passport', 'drivers_license', 'national_id'],
      DE: ['passport', 'national_id', 'residence_permit'],
      FR: ['passport', 'national_id', 'residence_permit'],
      JP: ['passport', 'national_id', 'residence_permit'],
      IN: ['passport', 'national_id', 'visa'],
      BR: ['passport', 'national_id', 'work_permit'],
      MX: ['passport', 'national_id', 'residence_permit'],
      SG: ['passport', 'national_id', 'work_permit'],
      HK: ['passport', 'national_id', 'residence_permit'],
    };

    return countryDocuments[country] || [];
  }

  /**
   * Calculate overall progress
   */
  private calculateProgress(steps: VerificationStepData[]): number {
    if (steps.length === 0) return 0;

    const completedSteps = steps.filter((s) => s.status === 'completed').length;
    return Math.round((completedSteps / steps.length) * 100);
  }

  /**
   * Get verification timeline
   */
  getVerificationTimeline(verificationId: string): VerificationStatusUpdate[] {
    const updates = this.statusUpdates.get(verificationId) || [];
    return updates.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  /**
   * Estimate completion time
   */
  estimateCompletionTime(verificationId: string): Date {
    const tracking = this.trackingData.get(verificationId);
    if (!tracking) {
      throw new Error('Verification tracking not found');
    }

    const completedSteps = tracking.steps.filter((s) => s.status === 'completed').length;
    const remainingSteps = tracking.steps.length - completedSteps;

    // Estimate 1 day per step
    const estimatedTime = new Date();
    estimatedTime.setDate(estimatedTime.getDate() + remainingSteps);

    return estimatedTime;
  }
}

/**
 * Export tracking manager instance
 */
export const verificationTrackingManager = new VerificationTrackingManager();
