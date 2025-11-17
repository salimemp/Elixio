import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { encrypt, decrypt } from './encryption';

/**
 * Multi-Factor Authentication (MFA) module using TOTP
 * Provides enterprise-grade 2FA functionality
 */

const APP_NAME = 'Elixio Marketplace';

/**
 * Generate MFA secret for a user
 */
export function generateMFASecret(userEmail: string): {
  secret: string;
  encryptedSecret: string;
  otpauthUrl: string;
} {
  const secret = speakeasy.generateSecret({
    name: `${APP_NAME} (${userEmail})`,
    issuer: APP_NAME,
    length: 32,
  });
  
  return {
    secret: secret.base32,
    encryptedSecret: encrypt(secret.base32),
    otpauthUrl: secret.otpauth_url || '',
  };
}

/**
 * Generate QR code for MFA setup
 */
export async function generateMFAQRCode(otpauthUrl: string): Promise<string> {
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl, {
      width: 300,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });
    
    return qrCodeDataUrl;
  } catch (error) {
    console.error('Failed to generate QR code:', error);
    throw new Error('Failed to generate QR code');
  }
}

/**
 * Verify TOTP token
 */
export function verifyMFAToken(encryptedSecret: string, token: string): boolean {
  try {
    const secret = decrypt(encryptedSecret);
    
    const verified = speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2, // Allow 2 time steps before and after (60 seconds tolerance)
    });
    
    return verified;
  } catch (error) {
    console.error('MFA verification error:', error);
    return false;
  }
}

/**
 * Generate backup codes for MFA recovery
 */
export function generateBackupCodes(count: number = 10): string[] {
  const codes: string[] = [];
  
  for (let i = 0; i < count; i++) {
    // Generate 8-character alphanumeric code
    const code = Array.from({ length: 8 }, () => {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Exclude similar-looking characters
      return chars[Math.floor(Math.random() * chars.length)];
    }).join('');
    
    // Format as XXXX-XXXX
    codes.push(`${code.slice(0, 4)}-${code.slice(4)}`);
  }
  
  return codes;
}

/**
 * Hash backup code for storage
 */
export function hashBackupCode(code: string): string {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(code.replace('-', '')).digest('hex');
}

/**
 * Verify backup code
 */
export function verifyBackupCode(code: string, hashedCode: string): boolean {
  const hash = hashBackupCode(code);
  return hash === hashedCode;
}

/**
 * Get current TOTP token (for testing)
 */
export function getCurrentToken(encryptedSecret: string): string {
  try {
    const secret = decrypt(encryptedSecret);
    
    return speakeasy.totp({
      secret,
      encoding: 'base32',
    });
  } catch (error) {
    console.error('Failed to get current token:', error);
    return '';
  }
}

/**
 * Validate MFA setup by requiring user to verify a token
 */
export function validateMFASetup(secret: string, token: string): boolean {
  return speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token,
    window: 2,
  });
}

/**
 * Get time remaining until next token
 */
export function getTimeRemaining(): number {
  const epoch = Math.floor(Date.now() / 1000);
  const timeStep = 30; // TOTP time step in seconds
  const remaining = timeStep - (epoch % timeStep);
  return remaining;
}

/**
 * Check if MFA is required for user
 */
export function isMFARequired(user: { mfaEnabled: boolean }): boolean {
  return user.mfaEnabled === true;
}

/**
 * Generate MFA challenge for login
 */
export interface MFAChallenge {
  challengeId: string;
  expiresAt: Date;
  userId: number;
}

const activeChallenges = new Map<string, MFAChallenge>();

export function createMFAChallenge(userId: number): MFAChallenge {
  const crypto = require('crypto');
  const challengeId = crypto.randomBytes(32).toString('hex');
  
  const challenge: MFAChallenge = {
    challengeId,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
    userId,
  };
  
  activeChallenges.set(challengeId, challenge);
  
  // Clean up expired challenges
  setTimeout(() => {
    activeChallenges.delete(challengeId);
  }, 5 * 60 * 1000);
  
  return challenge;
}

export function verifyMFAChallenge(challengeId: string): MFAChallenge | null {
  const challenge = activeChallenges.get(challengeId);
  
  if (!challenge) {
    return null;
  }
  
  if (challenge.expiresAt < new Date()) {
    activeChallenges.delete(challengeId);
    return null;
  }
  
  return challenge;
}

export function completeMFAChallenge(challengeId: string): boolean {
  const challenge = activeChallenges.get(challengeId);
  
  if (!challenge) {
    return false;
  }
  
  activeChallenges.delete(challengeId);
  return true;
}
