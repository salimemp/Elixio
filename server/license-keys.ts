/**
 * Digital License Key Management System
 * Enables creators to generate and manage license keys for digital products
 */

import crypto from 'crypto';

export interface LicenseKey {
  id: string;
  key: string; // Unique license key
  productId: string;
  variantId?: string;
  purchaseId?: string; // Associated purchase
  userId?: string; // Owner of the license
  email?: string; // Email associated with license
  status: 'active' | 'inactive' | 'revoked' | 'expired';
  activationCount: number;
  maxActivations: number; // -1 for unlimited
  activatedDevices: string[]; // Device fingerprints
  createdAt: Date;
  activatedAt?: Date;
  expiresAt?: Date; // Optional expiration date
  revokedAt?: Date;
  metadata?: Record<string, unknown>;
}

export interface LicenseActivation {
  licenseKeyId: string;
  deviceId: string;
  deviceName: string;
  ipAddress: string;
  userAgent: string;
  activatedAt: Date;
  lastUsedAt: Date;
}

export interface LicenseTemplate {
  id: string;
  productId: string;
  name: string;
  maxActivations: number;
  expirationDays?: number;
  features: string[]; // Feature flags
  createdAt: Date;
}

class LicenseKeyManager {
  private licenseKeys: Map<string, LicenseKey> = new Map();
  private activations: Map<string, LicenseActivation[]> = new Map();
  private templates: Map<string, LicenseTemplate> = new Map();

  /**
   * Generate a unique license key
   */
  private generateKey(productId: string, variant: string = ''): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto.randomBytes(8).toString('hex').toUpperCase();
    const checksum = crypto
      .createHash('sha256')
      .update(`${productId}-${variant}-${timestamp}-${random}`)
      .digest('hex')
      .substring(0, 4)
      .toUpperCase();

    // Format: PROD-XXXX-XXXX-XXXX-XXXX
    return `${productId.substring(0, 4).toUpperCase()}-${timestamp.substring(0, 4)}-${random.substring(0, 4)}-${random.substring(4, 8)}-${checksum}`;
  }

  /**
   * Create a new license key
   */
  createLicenseKey(
    productId: string,
    maxActivations: number = 1,
    expirationDays?: number,
    variantId?: string,
    purchaseId?: string,
    userId?: string,
    email?: string
  ): LicenseKey {
    const licenseId = `license_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const key = this.generateKey(productId, variantId);

    const license: LicenseKey = {
      id: licenseId,
      key,
      productId,
      variantId,
      purchaseId,
      userId,
      email,
      status: 'active',
      activationCount: 0,
      maxActivations,
      activatedDevices: [],
      createdAt: new Date(),
      expiresAt: expirationDays ? new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000) : undefined,
    };

    this.licenseKeys.set(licenseId, license);
    this.activations.set(licenseId, []);
    return license;
  }

  /**
   * Get license key by key string
   */
  getLicenseByKey(key: string): LicenseKey | undefined {
    return Array.from(this.licenseKeys.values()).find(l => l.key === key);
  }

  /**
   * Get license key by ID
   */
  getLicenseById(licenseId: string): LicenseKey | undefined {
    return this.licenseKeys.get(licenseId);
  }

  /**
   * Get all licenses for a product
   */
  getProductLicenses(productId: string): LicenseKey[] {
    return Array.from(this.licenseKeys.values()).filter(l => l.productId === productId);
  }

  /**
   * Get all licenses for a user
   */
  getUserLicenses(userId: string): LicenseKey[] {
    return Array.from(this.licenseKeys.values()).filter(l => l.userId === userId);
  }

  /**
   * Validate license key
   */
  validateLicense(key: string, deviceId: string): { valid: boolean; reason?: string } {
    const license = this.getLicenseByKey(key);
    if (!license) {
      return { valid: false, reason: 'License key not found' };
    }

    if (license.status === 'revoked') {
      return { valid: false, reason: 'License has been revoked' };
    }

    if (license.status === 'expired') {
      return { valid: false, reason: 'License has expired' };
    }

    if (license.expiresAt && new Date() > license.expiresAt) {
      license.status = 'expired';
      this.licenseKeys.set(license.id, license);
      return { valid: false, reason: 'License has expired' };
    }

    if (license.maxActivations !== -1 && license.activationCount >= license.maxActivations) {
      return { valid: false, reason: 'Maximum activations reached' };
    }

    return { valid: true };
  }

  /**
   * Activate license on a device
   */
  activateLicense(
    key: string,
    deviceId: string,
    deviceName: string,
    ipAddress: string,
    userAgent: string
  ): { success: boolean; reason?: string } {
    const license = this.getLicenseByKey(key);
    if (!license) {
      return { success: false, reason: 'License key not found' };
    }

    const validation = this.validateLicense(key, deviceId);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }

    // Check if already activated on this device
    if (license.activatedDevices.includes(deviceId)) {
      return { success: true }; // Already activated
    }

    // Add device activation
    license.activatedDevices.push(deviceId);
    license.activationCount += 1;
    if (!license.activatedAt) {
      license.activatedAt = new Date();
    }

    const activation: LicenseActivation = {
      licenseKeyId: license.id,
      deviceId,
      deviceName,
      ipAddress,
      userAgent,
      activatedAt: new Date(),
      lastUsedAt: new Date(),
    };

    const activations = this.activations.get(license.id) || [];
    activations.push(activation);
    this.activations.set(license.id, activations);

    this.licenseKeys.set(license.id, license);
    return { success: true };
  }

  /**
   * Deactivate license on a device
   */
  deactivateLicense(key: string, deviceId: string): boolean {
    const license = this.getLicenseByKey(key);
    if (!license) return false;

    const index = license.activatedDevices.indexOf(deviceId);
    if (index === -1) return false;

    license.activatedDevices.splice(index, 1);
    license.activationCount = Math.max(0, license.activationCount - 1);

    const activations = this.activations.get(license.id) || [];
    const activationIndex = activations.findIndex(a => a.deviceId === deviceId);
    if (activationIndex !== -1) {
      activations.splice(activationIndex, 1);
    }

    this.activations.set(license.id, activations);
    this.licenseKeys.set(license.id, license);
    return true;
  }

  /**
   * Revoke a license
   */
  revokeLicense(licenseId: string, reason?: string): boolean {
    const license = this.licenseKeys.get(licenseId);
    if (!license) return false;

    license.status = 'revoked';
    license.revokedAt = new Date();
    if (reason) {
      license.metadata = { ...license.metadata, revocationReason: reason };
    }

    this.licenseKeys.set(licenseId, license);
    return true;
  }

  /**
   * Bulk generate license keys
   */
  bulkGenerateLicenses(
    productId: string,
    count: number,
    maxActivations: number = 1,
    expirationDays?: number
  ): LicenseKey[] {
    const licenses: LicenseKey[] = [];

    for (let i = 0; i < count; i++) {
      const license = this.createLicenseKey(productId, maxActivations, expirationDays);
      licenses.push(license);
    }

    return licenses;
  }

  /**
   * Create license template
   */
  createTemplate(
    productId: string,
    name: string,
    maxActivations: number,
    features: string[],
    expirationDays?: number
  ): LicenseTemplate {
    const templateId = `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const template: LicenseTemplate = {
      id: templateId,
      productId,
      name,
      maxActivations,
      expirationDays,
      features,
      createdAt: new Date(),
    };

    this.templates.set(templateId, template);
    return template;
  }

  /**
   * Create license from template
   */
  createFromTemplate(templateId: string, userId?: string, email?: string): LicenseKey | undefined {
    const template = this.templates.get(templateId);
    if (!template) return undefined;

    return this.createLicenseKey(
      template.productId,
      template.maxActivations,
      template.expirationDays,
      undefined,
      undefined,
      userId,
      email
    );
  }

  /**
   * Get license activations
   */
  getActivations(licenseId: string): LicenseActivation[] {
    return this.activations.get(licenseId) || [];
  }

  /**
   * Update last used timestamp
   */
  updateLastUsed(key: string, deviceId: string): boolean {
    const license = this.getLicenseByKey(key);
    if (!license) return false;

    const activations = this.activations.get(license.id) || [];
    const activation = activations.find(a => a.deviceId === deviceId);
    if (activation) {
      activation.lastUsedAt = new Date();
    }

    return true;
  }

  /**
   * Get license statistics
   */
  getLicenseStats(productId: string): {
    total: number;
    active: number;
    revoked: number;
    expired: number;
    totalActivations: number;
  } {
    const licenses = this.getProductLicenses(productId);

    return {
      total: licenses.length,
      active: licenses.filter(l => l.status === 'active').length,
      revoked: licenses.filter(l => l.status === 'revoked').length,
      expired: licenses.filter(l => l.status === 'expired').length,
      totalActivations: licenses.reduce((sum, l) => sum + l.activationCount, 0),
    };
  }
}

export const licenseKeyManager = new LicenseKeyManager();

export default licenseKeyManager;
