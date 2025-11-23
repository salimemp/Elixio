/**
 * Magic Link Authentication System
 * Passwordless authentication using email-based magic links
 */

import crypto from "crypto";

export interface MagicLink {
  token: string;
  email: string;
  userId?: string;
  expiresAt: Date;
  usedAt?: Date;
  isUsed: boolean;
  ipAddress?: string;
  userAgent?: string;
}

export interface MagicLinkRequest {
  email: string;
  ipAddress?: string;
  userAgent?: string;
}

export class MagicLinkService {
  private links: Map<string, MagicLink> = new Map();
  private emailToLinks: Map<string, string[]> = new Map();
  private tokenExpiry: number = 15 * 60 * 1000; // 15 minutes
  private maxLinksPerEmail: number = 3;
  private maxAttemptsPerHour: number = 5;

  /**
   * Generate a new magic link token
   */
  private generateToken(): string {
    return crypto.randomBytes(32).toString("hex");
  }

  /**
   * Create a magic link for email
   */
  createMagicLink(request: MagicLinkRequest): MagicLink | null {
    const { email, ipAddress, userAgent } = request;

    // Check rate limiting
    const emailLinks = this.emailToLinks.get(email) || [];
    const recentLinks = emailLinks.filter((token) => {
      const link = this.links.get(token);
      return link && link.expiresAt > new Date();
    });

    if (recentLinks.length >= this.maxLinksPerEmail) {
      console.warn(
        `[Magic Link] Too many active links for email: ${email}`
      );
      return null;
    }

    const token = this.generateToken();
    const expiresAt = new Date(Date.now() + this.tokenExpiry);

    const magicLink: MagicLink = {
      token,
      email,
      expiresAt,
      isUsed: false,
      ipAddress,
      userAgent,
    };

    this.links.set(token, magicLink);

    if (!this.emailToLinks.has(email)) {
      this.emailToLinks.set(email, []);
    }
    this.emailToLinks.get(email)!.push(token);

    console.log(
      `[Magic Link] Generated magic link for ${email} (expires in 15 minutes)`
    );
    return magicLink;
  }

  /**
   * Verify and consume a magic link
   */
  verifyMagicLink(token: string, userId?: string): MagicLink | null {
    const magicLink = this.links.get(token);

    if (!magicLink) {
      console.warn(`[Magic Link] Invalid token`);
      return null;
    }

    if (magicLink.isUsed) {
      console.warn(`[Magic Link] Token already used`);
      return null;
    }

    if (magicLink.expiresAt < new Date()) {
      console.warn(`[Magic Link] Token expired`);
      return null;
    }

    // Mark as used
    magicLink.isUsed = true;
    magicLink.usedAt = new Date();
    if (userId) {
      magicLink.userId = userId;
    }

    console.log(
      `[Magic Link] Successfully verified magic link for ${magicLink.email}`
    );
    return magicLink;
  }

  /**
   * Get magic link by token
   */
  getMagicLink(token: string): MagicLink | null {
    const link = this.links.get(token);
    return link || null;
  }

  /**
   * Get all magic links for an email
   */
  getLinksForEmail(email: string): MagicLink[] {
    const tokens = this.emailToLinks.get(email) || [];
    return tokens
      .map((token) => this.links.get(token))
      .filter((link) => link !== undefined) as MagicLink[];
  }

  /**
   * Revoke a magic link
   */
  revokeMagicLink(token: string): boolean {
    const magicLink = this.links.get(token);
    if (!magicLink) return false;

    magicLink.isUsed = true;
    console.log(`[Magic Link] Revoked magic link for ${magicLink.email}`);
    return true;
  }

  /**
   * Revoke all links for an email
   */
  revokeAllLinksForEmail(email: string): number {
    const tokens = this.emailToLinks.get(email) || [];
    let revokedCount = 0;

    for (const token of tokens) {
      const link = this.links.get(token);
      if (link && !link.isUsed) {
        link.isUsed = true;
        revokedCount++;
      }
    }

    console.log(
      `[Magic Link] Revoked ${revokedCount} magic links for ${email}`
    );
    return revokedCount;
  }

  /**
   * Clean up expired links
   */
  cleanupExpiredLinks(): number {
    let cleanedCount = 0;
    const now = new Date();

    for (const [token, link] of Array.from(this.links)) {
      if (link.expiresAt < now && !link.isUsed) {
        this.links.delete(token);
        cleanedCount++;
      }
    }

    console.log(`[Magic Link] Cleaned up ${cleanedCount} expired links`);
    return cleanedCount;
  }

  /**
   * Get statistics
   */
  getStatistics() {
    let totalLinks = 0;
    let usedLinks = 0;
    let expiredLinks = 0;
    const now = new Date();

    for (const link of Array.from(this.links.values())) {
      totalLinks++;
      if (link.isUsed) usedLinks++;
      if (link.expiresAt < now) expiredLinks++;
    }

    return {
      totalLinks,
      usedLinks,
      expiredLinks,
      activeLinks: totalLinks - usedLinks - expiredLinks,
    };
  }

  /**
   * Clear all data (for testing)
   */
  clear(): void {
    this.links.clear();
    this.emailToLinks.clear();
  }
}

export const magicLinkService = new MagicLinkService();
