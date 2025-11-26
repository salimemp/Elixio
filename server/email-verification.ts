import crypto from 'crypto';

/**
 * Email Verification System
 * Manages email verification tokens and verification status
 */

interface VerificationToken {
  token: string;
  email: string;
  userId: string;
  expiresAt: Date;
  createdAt: Date;
  verified: boolean;
}

// In-memory storage (replace with database in production)
const verificationTokens: Map<string, VerificationToken> = new Map();
const userVerificationStatus: Map<string, boolean> = new Map();

/**
 * Generate verification token
 */
export function generateVerificationToken(
  email: string,
  userId: string,
  expirationMinutes: number = 24 * 60
): string {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + expirationMinutes * 60 * 1000);

  verificationTokens.set(token, {
    token,
    email,
    userId,
    expiresAt,
    createdAt: new Date(),
    verified: false,
  });

  return token;
}

/**
 * Verify email token
 */
export function verifyEmailToken(token: string): {
  success: boolean;
  email?: string;
  userId?: string;
  error?: string;
} {
  const tokenData = verificationTokens.get(token);

  if (!tokenData) {
    return {
      success: false,
      error: 'Invalid verification token',
    };
  }

  if (tokenData.verified) {
    return {
      success: false,
      error: 'Token already used',
    };
  }

  if (new Date() > tokenData.expiresAt) {
    verificationTokens.delete(token);
    return {
      success: false,
      error: 'Verification token expired',
    };
  }

  // Mark as verified
  tokenData.verified = true;
  userVerificationStatus.set(tokenData.userId, true);

  return {
    success: true,
    email: tokenData.email,
    userId: tokenData.userId,
  };
}

/**
 * Check if user email is verified
 */
export function isEmailVerified(userId: string): boolean {
  return userVerificationStatus.get(userId) ?? false;
}

/**
 * Mark email as verified
 */
export function markEmailAsVerified(userId: string): void {
  userVerificationStatus.set(userId, true);
}

/**
 * Get verification token data
 */
export function getVerificationTokenData(token: string): VerificationToken | null {
  return verificationTokens.get(token) ?? null;
}

/**
 * Resend verification token
 */
export function resendVerificationToken(
  email: string,
  userId: string
): string {
  // Invalidate old tokens for this email
  const tokensToDelete: string[] = [];
  verificationTokens.forEach((data, token) => {
    if (data.email === email && !data.verified) {
      tokensToDelete.push(token);
    }
  });
  tokensToDelete.forEach((token) => verificationTokens.delete(token));

  // Generate new token
  return generateVerificationToken(email, userId);
}

/**
 * Clean up expired tokens (should be called periodically)
 */
export function cleanupExpiredTokens(): number {
  let count = 0;
  const now = new Date();
  const tokensToDelete: string[] = [];

  verificationTokens.forEach((data, token) => {
    if (now > data.expiresAt && !data.verified) {
      tokensToDelete.push(token);
      count++;
    }
  });

  tokensToDelete.forEach((token) => verificationTokens.delete(token));
  return count;
}

/**
 * Get verification status for user
 */
export function getVerificationStatus(userId: string): {
  verified: boolean;
  pendingToken?: string;
  expiresAt?: Date;
} {
  const verified = isEmailVerified(userId);

  if (verified) {
    return { verified: true };
  }

  // Find pending token
  let result: any = { verified: false };
  verificationTokens.forEach((data, token) => {
    if (data.userId === userId && !data.verified) {
      result = {
        verified: false,
        pendingToken: token,
        expiresAt: data.expiresAt,
      };
    }
  });

  return result;
}

/**
 * Revoke all tokens for user
 */
export function revokeUserTokens(userId: string): void {
  const tokensToDelete: string[] = [];
  verificationTokens.forEach((data, token) => {
    if (data.userId === userId) {
      tokensToDelete.push(token);
    }
  });
  tokensToDelete.forEach((token) => verificationTokens.delete(token));
}

/**
 * Get all verification statistics
 */
export function getVerificationStats(): {
  totalTokens: number;
  verifiedUsers: number;
  pendingTokens: number;
  expiredTokens: number;
} {
  let verifiedCount = 0;
  let pendingCount = 0;
  let expiredCount = 0;
  const now = new Date();

  verificationTokens.forEach((data) => {
    if (data.verified) {
      verifiedCount++;
    } else if (now > data.expiresAt) {
      expiredCount++;
    } else {
      pendingCount++;
    }
  });

  return {
    totalTokens: verificationTokens.size,
    verifiedUsers: userVerificationStatus.size,
    pendingTokens: pendingCount,
    expiredTokens: expiredCount,
  };
}
