import crypto from 'crypto';

/**
 * Password Policy System
 * Enforces strong password requirements and checks against known breaches
 */

export interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  specialChars: string;
  maxConsecutiveChars: number;
  preventCommonPasswords: boolean;
  checkBreachDatabase: boolean;
  expirationDays?: number;
}

export interface PasswordStrength {
  score: number; // 0-100
  level: 'very-weak' | 'weak' | 'fair' | 'good' | 'strong' | 'very-strong';
  feedback: string[];
  meetsPolicy: boolean;
}

/**
 * Default password policy
 */
export const DEFAULT_PASSWORD_POLICY: PasswordPolicy = {
  minLength: 12,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  specialChars: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  maxConsecutiveChars: 3,
  preventCommonPasswords: true,
  checkBreachDatabase: true,
  expirationDays: 90,
};

/**
 * Common weak passwords to prevent
 */
const COMMON_PASSWORDS = [
  'password',
  '123456',
  '12345678',
  'qwerty',
  'abc123',
  'monkey',
  '1234567',
  'letmein',
  'trustno1',
  'dragon',
  'baseball',
  'iloveyou',
  'master',
  'sunshine',
  'ashley',
  'bailey',
  'passw0rd',
  'shadow',
  '123123',
  '654321',
];

/**
 * Validate password against policy
 */
export function validatePassword(
  password: string,
  policy: PasswordPolicy = DEFAULT_PASSWORD_POLICY
): PasswordStrength {
  const feedback: string[] = [];
  let score = 0;

  // Check minimum length
  if (password.length < policy.minLength) {
    feedback.push(`Password must be at least ${policy.minLength} characters long`);
  } else {
    score += 20;
  }

  // Check uppercase
  if (policy.requireUppercase && !/[A-Z]/.test(password)) {
    feedback.push('Password must contain at least one uppercase letter');
  } else if (/[A-Z]/.test(password)) {
    score += 15;
  }

  // Check lowercase
  if (policy.requireLowercase && !/[a-z]/.test(password)) {
    feedback.push('Password must contain at least one lowercase letter');
  } else if (/[a-z]/.test(password)) {
    score += 15;
  }

  // Check numbers
  if (policy.requireNumbers && !/\d/.test(password)) {
    feedback.push('Password must contain at least one number');
  } else if (/\d/.test(password)) {
    score += 15;
  }

  // Check special characters
  if (policy.requireSpecialChars) {
    const specialCharRegex = new RegExp(`[${policy.specialChars.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')}]`);
    if (!specialCharRegex.test(password)) {
      feedback.push('Password must contain at least one special character');
    } else {
      score += 15;
    }
  }

  // Check consecutive characters
  if (hasConsecutiveChars(password, policy.maxConsecutiveChars)) {
    feedback.push(`Password contains more than ${policy.maxConsecutiveChars} consecutive identical characters`);
    score -= 10;
  }

  // Check common passwords
  if (policy.preventCommonPasswords && isCommonPassword(password)) {
    feedback.push('This password is too common. Please choose a more unique password');
    score = Math.max(0, score - 30);
  }

  // Bonus points for length
  if (password.length > 16) {
    score += 10;
  }
  if (password.length > 20) {
    score += 5;
  }

  // Clamp score
  score = Math.min(100, Math.max(0, score));

  // Determine level
  let level: PasswordStrength['level'];
  if (score < 20) level = 'very-weak';
  else if (score < 40) level = 'weak';
  else if (score < 60) level = 'fair';
  else if (score < 80) level = 'good';
  else if (score < 95) level = 'strong';
  else level = 'very-strong';

  const meetsPolicy =
    feedback.length === 0 &&
    password.length >= policy.minLength &&
    (!policy.requireUppercase || /[A-Z]/.test(password)) &&
    (!policy.requireLowercase || /[a-z]/.test(password)) &&
    (!policy.requireNumbers || /\d/.test(password)) &&
    (!policy.requireSpecialChars ||
      new RegExp(`[${policy.specialChars.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')}]`).test(password));

  return {
    score,
    level,
    feedback,
    meetsPolicy,
  };
}

/**
 * Check if password contains consecutive identical characters
 */
function hasConsecutiveChars(password: string, maxConsecutive: number): boolean {
  for (let i = 0; i < password.length - maxConsecutive; i++) {
    const char = password[i];
    let count = 1;
    for (let j = i + 1; j < password.length && password[j] === char; j++) {
      count++;
    }
    if (count > maxConsecutive) {
      return true;
    }
  }
  return false;
}

/**
 * Check if password is in common passwords list
 */
function isCommonPassword(password: string): boolean {
  return COMMON_PASSWORDS.includes(password.toLowerCase());
}

/**
 * Check password against HaveIBeenPwned API
 * Uses k-anonymity to avoid sending full password
 */
export async function checkPasswordBreach(password: string): Promise<{
  isBreached: boolean;
  count: number;
  message: string;
}> {
  try {
    // Hash password with SHA-1
    const hash = crypto.createHash('sha1').update(password).digest('hex').toUpperCase();
    const prefix = hash.substring(0, 5);
    const suffix = hash.substring(5);

    // Query HaveIBeenPwned API with prefix only
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: {
        'User-Agent': 'Elixio-Marketplace',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to check password breach database');
    }

    const text = await response.text();
    const lines = text.split('\r\n');

    // Check if full hash is in the response
    for (const line of lines) {
      const [hashSuffix, count] = line.split(':');
      if (hashSuffix === suffix) {
        return {
          isBreached: true,
          count: parseInt(count, 10),
          message: `This password has been found in ${count} data breaches. Please choose a different password.`,
        };
      }
    }

    return {
      isBreached: false,
      count: 0,
      message: 'Password is safe',
    };
  } catch (error) {
    console.error('Error checking password breach:', error);
    // Fail securely - don't allow password if we can't verify
    return {
      isBreached: true,
      count: 0,
      message: 'Unable to verify password safety. Please try again later.',
    };
  }
}

/**
 * Generate password strength feedback
 */
export function getPasswordFeedback(strength: PasswordStrength): string {
  if (strength.feedback.length === 0) {
    return `✅ Strong password! (${strength.score}/100)`;
  }

  return strength.feedback.join('\n');
}

/**
 * Check if password meets all requirements
 */
export function passwordMeetsRequirements(
  password: string,
  policy: PasswordPolicy = DEFAULT_PASSWORD_POLICY
): boolean {
  const strength = validatePassword(password, policy);
  return strength.meetsPolicy;
}

/**
 * Get password strength color for UI
 */
export function getPasswordStrengthColor(level: PasswordStrength['level']): string {
  switch (level) {
    case 'very-weak':
      return '#dc2626'; // red-600
    case 'weak':
      return '#f97316'; // orange-500
    case 'fair':
      return '#eab308'; // yellow-400
    case 'good':
      return '#84cc16'; // lime-400
    case 'strong':
      return '#22c55e'; // green-500
    case 'very-strong':
      return '#16a34a'; // green-600
    default:
      return '#6b7280'; // gray-500
  }
}

/**
 * Get password strength percentage
 */
export function getPasswordStrengthPercentage(level: PasswordStrength['level']): number {
  switch (level) {
    case 'very-weak':
      return 20;
    case 'weak':
      return 40;
    case 'fair':
      return 60;
    case 'good':
      return 80;
    case 'strong':
      return 90;
    case 'very-strong':
      return 100;
    default:
      return 0;
  }
}

/**
 * Generate secure random password
 */
export function generateSecurePassword(
  length: number = 16,
  policy: PasswordPolicy = DEFAULT_PASSWORD_POLICY
): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const specialChars = policy.specialChars;

  let chars = '';
  let password = '';

  if (policy.requireUppercase) chars += uppercase;
  if (policy.requireLowercase) chars += lowercase;
  if (policy.requireNumbers) chars += numbers;
  if (policy.requireSpecialChars) chars += specialChars;

  // Ensure at least one character from each required set
  if (policy.requireUppercase) password += uppercase[Math.floor(Math.random() * uppercase.length)];
  if (policy.requireLowercase) password += lowercase[Math.floor(Math.random() * lowercase.length)];
  if (policy.requireNumbers) password += numbers[Math.floor(Math.random() * numbers.length)];
  if (policy.requireSpecialChars) password += specialChars[Math.floor(Math.random() * specialChars.length)];

  // Fill remaining length with random characters
  for (let i = password.length; i < length; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }

  // Shuffle password
  return password
    .split('')
    .sort(() => Math.random() - 0.5)
    .join('');
}
