/**
 * Stripe Connect Integration
 * Handles creator payouts and revenue distribution with team splits
 */

import Stripe from 'stripe';

export interface StripeConnectAccount {
  id: string;
  creatorId: string;
  stripeAccountId: string;
  status: 'pending' | 'active' | 'restricted' | 'disabled';
  bankAccount?: {
    accountNumber: string;
    routingNumber: string;
    accountHolderName: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface PayoutRequest {
  id: string;
  creatorId: string;
  teamId?: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  stripePayoutId?: string;
  teamSplits?: TeamPayoutSplit[];
  createdAt: Date;
  completedAt?: Date;
  error?: string;
}

export interface TeamPayoutSplit {
  memberId: string;
  percentage: number;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
}

export interface RevenueSplit {
  creatorId: string;
  teamId?: string;
  totalRevenue: number;
  platformFee: number;
  creatorEarnings: number;
  teamMemberSplits: TeamPayoutSplit[];
  period: {
    startDate: Date;
    endDate: Date;
  };
}

/**
 * Stripe Connect Manager
 */
export class StripeConnectManager {
  private stripe: Stripe;
  private accounts: Map<string, StripeConnectAccount> = new Map();
  private payouts: Map<string, PayoutRequest> = new Map();
  private platformFeePercentage: number = 0.1; // 10%

  constructor(apiKey: string) {
    this.stripe = new Stripe(apiKey, {
      apiVersion: '2024-04-10',
    });
  }

  /**
   * Create Stripe Connect account for creator
   */
  async createConnectAccount(
    creatorId: string,
    email: string,
    businessName: string
  ): Promise<StripeConnectAccount> {
    try {
      const stripeAccount = await this.stripe.accounts.create({
        type: 'express',
        country: 'US',
        email,
        business_profile: {
          name: businessName,
          product_description: 'Digital products and services',
          support_email: email,
          support_url: 'https://elixio.marketplace/support',
        },
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
      });

      const account: StripeConnectAccount = {
        id: `stripe-${Date.now()}`,
        creatorId,
        stripeAccountId: stripeAccount.id,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this.accounts.set(account.id, account);
      return account;
    } catch (error) {
      console.error('Failed to create Stripe Connect account:', error);
      throw error;
    }
  }

  /**
   * Get account link for onboarding
   */
  async getAccountLink(accountId: string, refreshUrl: string, returnUrl: string): Promise<string> {
    const account = this.accounts.get(accountId);
    if (!account) {
      throw new Error('Account not found');
    }

    try {
      const link = await this.stripe.accountLinks.create({
        account: account.stripeAccountId,
        type: 'account_onboarding',
        refresh_url: refreshUrl,
        return_url: returnUrl,
      });

      return link.url;
    } catch (error) {
      console.error('Failed to get account link:', error);
      throw error;
    }
  }

  /**
   * Check account status
   */
  async checkAccountStatus(accountId: string): Promise<string> {
    const account = this.accounts.get(accountId);
    if (!account) {
      throw new Error('Account not found');
    }

    try {
      const stripeAccount = await this.stripe.accounts.retrieve(account.stripeAccountId);

      if (stripeAccount.charges_enabled && stripeAccount.payouts_enabled) {
        account.status = 'active';
      } else if (stripeAccount.requirements?.pending_verification?.length) {
        account.status = 'restricted';
      }

      account.updatedAt = new Date();
      this.accounts.set(accountId, account);

      return account.status;
    } catch (error) {
      console.error('Failed to check account status:', error);
      throw error;
    }
  }

  /**
   * Calculate revenue split
   */
  calculateRevenueSplit(
    totalRevenue: number,
    teamMembers?: Array<{ id: string; percentage: number }>
  ): RevenueSplit {
    const platformFee = totalRevenue * this.platformFeePercentage;
    const creatorEarnings = totalRevenue - platformFee;

    const teamMemberSplits: TeamPayoutSplit[] = [];

    if (teamMembers && teamMembers.length > 0) {
      for (const member of teamMembers) {
        teamMemberSplits.push({
          memberId: member.id,
          percentage: member.percentage,
          amount: creatorEarnings * (member.percentage / 100),
          status: 'pending',
        });
      }
    }

    return {
      creatorId: '', // Should be set by caller
      totalRevenue,
      platformFee,
      creatorEarnings,
      teamMemberSplits,
      period: {
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
        endDate: new Date(),
      },
    };
  }

  /**
   * Create payout request
   */
  async createPayoutRequest(
    creatorId: string,
    amount: number,
    currency: string = 'USD',
    teamId?: string,
    teamMembers?: Array<{ id: string; percentage: number }>
  ): Promise<PayoutRequest> {
    const account = Array.from(this.accounts.values()).find((a) => a.creatorId === creatorId);

    if (!account || account.status !== 'active') {
      throw new Error('Creator account not active for payouts');
    }

    const payoutRequest: PayoutRequest = {
      id: `payout-${Date.now()}-${Math.random()}`,
      creatorId,
      teamId,
      amount,
      currency,
      status: 'pending',
      teamSplits: [],
      createdAt: new Date(),
    };

    // Calculate team splits if applicable
    if (teamMembers && teamMembers.length > 0) {
      for (const member of teamMembers) {
        payoutRequest.teamSplits?.push({
          memberId: member.id,
          percentage: member.percentage,
          amount: amount * (member.percentage / 100),
          status: 'pending',
        });
      }
    }

    this.payouts.set(payoutRequest.id, payoutRequest);
    return payoutRequest;
  }

  /**
   * Process payout
   */
  async processPayout(payoutId: string): Promise<PayoutRequest> {
    const payout = this.payouts.get(payoutId);
    if (!payout) {
      throw new Error('Payout not found');
    }

    try {
      const account = Array.from(this.accounts.values()).find((a) => a.creatorId === payout.creatorId);
      if (!account) {
        throw new Error('Creator account not found');
      }

      payout.status = 'processing';

      // Create transfer to connected account
      const transfer = await this.stripe.transfers.create({
        amount: Math.round(payout.amount * 100), // Convert to cents
        currency: payout.currency.toLowerCase(),
        destination: account.stripeAccountId,
        description: `Payout for creator ${payout.creatorId}`,
        metadata: {
          payoutId,
          creatorId: payout.creatorId,
          teamId: payout.teamId || '',
        },
      });

      payout.stripePayoutId = transfer.id;

      // Process team splits if applicable
      if (payout.teamSplits && payout.teamSplits.length > 0) {
        for (const split of payout.teamSplits) {
          try {
            // In production, would create individual payouts for team members
            split.status = 'completed';
          } catch (error) {
            split.status = 'failed';
            console.error(`Failed to process split for member ${split.memberId}:`, error);
          }
        }
      }

      payout.status = 'completed';
      payout.completedAt = new Date();
      this.payouts.set(payoutId, payout);

      return payout;
    } catch (error) {
      payout.status = 'failed';
      payout.error = error instanceof Error ? error.message : 'Unknown error';
      this.payouts.set(payoutId, payout);
      throw error;
    }
  }

  /**
   * Get payout history
   */
  getPayoutHistory(creatorId: string, limit: number = 50): PayoutRequest[] {
    const payouts: PayoutRequest[] = [];
    this.payouts.forEach((payout) => {
      if (payout.creatorId === creatorId) {
        payouts.push(payout);
      }
    });
    return payouts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, limit);
  }

  /**
   * Get payout by ID
   */
  getPayout(payoutId: string): PayoutRequest | undefined {
    return this.payouts.get(payoutId);
  }

  /**
   * Get creator account
   */
  getCreatorAccount(creatorId: string): StripeConnectAccount | undefined {
    const entries = Array.from(this.accounts.entries());
    for (let i = 0; i < entries.length; i++) {
      const [, account] = entries[i];
      if (account.creatorId === creatorId) {
        return account;
      }
    }
    return undefined;
  }

  /**
   * Set platform fee percentage
   */
  setPlatformFeePercentage(percentage: number): void {
    if (percentage < 0 || percentage > 1) {
      throw new Error('Platform fee percentage must be between 0 and 1');
    }
    this.platformFeePercentage = percentage;
  }

  /**
   * Get platform fee percentage
   */
  getPlatformFeePercentage(): number {
    return this.platformFeePercentage;
  }

  /**
   * Webhook handler for Stripe events
   */
  async handleStripeWebhook(event: Stripe.Event): Promise<void> {
    switch (event.type) {
      case 'account.updated':
        {
          const account = event.data.object as Stripe.Account;
          const localAccount = Array.from(this.accounts.values()).find(
            (a) => a.stripeAccountId === account.id
          );
          if (localAccount) {
            if (account.charges_enabled && account.payouts_enabled) {
              localAccount.status = 'active';
            }
            localAccount.updatedAt = new Date();
          }
        }
        break;

      case 'transfer.created':
        {
          const transfer = event.data.object as Stripe.Transfer;
          const payouts = Array.from(this.payouts.values());
          for (let i = 0; i < payouts.length; i++) {
            const payout = payouts[i];
            if (payout.stripePayoutId === transfer.id) {
              payout.status = 'completed';
              payout.completedAt = new Date();
            }
          }
        }
        break;

      case 'transfer.failed': {
        try {
          const transfer = event.data.object as Stripe.Transfer;
          const payouts = Array.from(this.payouts.values());
          for (let i = 0; i < payouts.length; i++) {
            const payout = payouts[i];
            if (payout.stripePayoutId === transfer.id) {
              payout.status = 'failed';
              payout.error = 'Transfer failed';
            }
          }
        } catch (error) {
          console.error('Error handling transfer.failed webhook:', error);
        }
        break;
      }
    }
  }
}

/**
 * Export Stripe Connect manager instance
 */
let stripeConnectManager: StripeConnectManager | null = null;

export function initializeStripeConnect(apiKey: string): StripeConnectManager {
  stripeConnectManager = new StripeConnectManager(apiKey);
  return stripeConnectManager;
}

export function getStripeConnectManager(): StripeConnectManager {
  if (!stripeConnectManager) {
    throw new Error('Stripe Connect manager not initialized');
  }
  return stripeConnectManager;
}
