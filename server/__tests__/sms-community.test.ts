import { describe, it, expect, beforeEach } from 'vitest';
import smsService from '../sms-service';
import communityService from '../community.ts';

describe('SMS Service', () => {
  beforeEach(() => {
    // Reset service state
  });

  describe('SMS Templates', () => {
    it('should have all SMS templates initialized', () => {
      const templates = ['sale', 'referral_conversion', 'security_alert', 'payout', 'product_review', 'team_invite'];
      
      for (const type of templates) {
        const template = smsService.getTemplate(type as any);
        expect(template).toBeDefined();
        expect(template?.message).toBeTruthy();
        expect(template?.variables).toBeInstanceOf(Array);
      }
    });

    it('should have correct variables in sale template', () => {
      const template = smsService.getTemplate('sale');
      expect(template?.variables).toContain('productName');
      expect(template?.variables).toContain('amount');
      expect(template?.variables).toContain('dashboardLink');
    });

    it('should have correct variables in referral conversion template', () => {
      const template = smsService.getTemplate('referral_conversion');
      expect(template?.variables).toContain('referreeName');
      expect(template?.variables).toContain('commission');
      expect(template?.variables).toContain('dashboardLink');
    });

    it('should have correct variables in security alert template', () => {
      const template = smsService.getTemplate('security_alert');
      expect(template?.variables).toContain('alertType');
      expect(template?.variables).toContain('securityLink');
    });
  });

  describe('SMS Opt-in and Preferences', () => {
    it('should opt-in user and generate verification code', async () => {
      const code = await smsService.optInUser('user123', '+1234567890');
      expect(code).toBeTruthy();
      expect(code).toHaveLength(6);
    });

    it('should verify opt-in with correct code', async () => {
      const code = await smsService.optInUser('user456', '+1234567890');
      const verified = smsService.verifyOptIn('user456', code);
      expect(verified).toBe(true);
    });

    it('should reject opt-in with incorrect code', async () => {
      await smsService.optInUser('user789', '+1234567890');
      const verified = smsService.verifyOptIn('user789', 'wrongcode');
      expect(verified).toBe(false);
    });

    it('should opt-out user from SMS notifications', () => {
      smsService.optOutUser('user123');
      const prefs = smsService.getUserPreferences('user123');
      expect(prefs?.optedIn).toBe(false);
    });

    it('should update user SMS preferences', async () => {
      await smsService.optInUser('user999', '+1234567890');
      smsService.verifyOptIn('user999', (await smsService.optInUser('user999', '+1234567890')));
      
      smsService.updatePreferences('user999', {
        sales: false,
        referrals: true,
      });

      const prefs = smsService.getUserPreferences('user999');
      expect(prefs?.preferences.sales).toBe(false);
      expect(prefs?.preferences.referrals).toBe(true);
    });
  });

  describe('SMS Sending', () => {
    it('should send sale notification SMS', async () => {
      await smsService.optInUser('user111', '+1234567890');
      smsService.verifyOptIn('user111', (await smsService.optInUser('user111', '+1234567890')));
      
      const result = await smsService.sendSMS('user111', '+1234567890', 'sale', {
        productName: 'Digital Course',
        amount: '99.99',
        dashboardLink: 'https://elixio.io/dashboard',
      });

      expect(result).toBe(true);
    });

    it('should respect user opt-out preference', async () => {
      smsService.optOutUser('user222');
      
      const result = await smsService.sendSMS('user222', '+1234567890', 'sale', {
        productName: 'Product',
        amount: '50',
        dashboardLink: 'https://elixio.io/dashboard',
      });

      expect(result).toBe(false);
    });

    it('should respect individual notification preferences', async () => {
      await smsService.optInUser('user333', '+1234567890');
      smsService.verifyOptIn('user333', (await smsService.optInUser('user333', '+1234567890')));
      smsService.updatePreferences('user333', { sales: false });

      const result = await smsService.sendSMS('user333', '+1234567890', 'sale', {
        productName: 'Product',
        amount: '50',
        dashboardLink: 'https://elixio.io/dashboard',
      });

      expect(result).toBe(false);
    });
  });

  describe('SMS Statistics', () => {
    it('should track SMS statistics', async () => {
      await smsService.optInUser('user444', '+1234567890');
      smsService.verifyOptIn('user444', (await smsService.optInUser('user444', '+1234567890')));
      
      await smsService.sendSMS('user444', '+1234567890', 'sale', {
        productName: 'Product',
        amount: '50',
        dashboardLink: 'https://elixio.io/dashboard',
      });

      const stats = smsService.getStatistics();
      expect(stats.total).toBeGreaterThanOrEqual(1);
      expect(stats.sent).toBeGreaterThanOrEqual(1);
    });
  });
});

describe('Community Service', () => {
  beforeEach(() => {
    // Reset service state
  });

  describe('Thread Management', () => {
    it('should create a new discussion thread', () => {
      const thread = communityService.createThread(
        'user1',
        'John Doe',
        'How to increase sales?',
        'I want to know the best strategies...',
        'tips',
        ['sales', 'marketing']
      );

      expect(thread).toBeDefined();
      expect(thread.title).toBe('How to increase sales?');
      expect(thread.authorId).toBe('user1');
      expect(thread.category).toBe('tips');
      expect(thread.tags).toContain('sales');
    });

    it('should reply to a thread', () => {
      const thread = communityService.createThread(
        'user1',
        'John Doe',
        'Test Thread',
        'Test content',
        'general',
        []
      );

      const reply = communityService.replyToThread(
        thread.id,
        'user2',
        'Jane Smith',
        'Great question!'
      );

      expect(reply).toBeDefined();
      expect(reply?.content).toBe('Great question!');
      expect(reply?.authorId).toBe('user2');
    });

    it('should not allow replies to locked threads', () => {
      const thread = communityService.createThread(
        'user1',
        'John Doe',
        'Test Thread',
        'Test content',
        'general',
        []
      );

      // Lock the thread (simulated)
      const threadData = communityService.getThread(thread.id);
      if (threadData) {
        threadData.thread.locked = true;
      }

      const reply = communityService.replyToThread(
        thread.id,
        'user2',
        'Jane Smith',
        'This should fail'
      );

      expect(reply).toBeNull();
    });

    it('should get thread with replies', () => {
      const thread = communityService.createThread(
        'user1',
        'John Doe',
        'Test Thread',
        'Test content',
        'general',
        []
      );

      communityService.replyToThread(thread.id, 'user2', 'Jane Smith', 'Reply 1');
      communityService.replyToThread(thread.id, 'user3', 'Bob Johnson', 'Reply 2');

      const result = communityService.getThread(thread.id);
      expect(result).toBeDefined();
      expect(result?.replies).toHaveLength(2);
    });
  });

  describe('Voting System', () => {
    it('should upvote a thread', () => {
      const thread = communityService.createThread(
        'user1',
        'John Doe',
        'Test Thread',
        'Test content',
        'general',
        []
      );

      const upvoted = communityService.upvote('user2', thread.id, 'thread');
      expect(upvoted).toBe(true);
      expect(thread.upvotes).toBe(1);
    });

    it('should not allow duplicate votes', () => {
      const thread = communityService.createThread(
        'user1',
        'John Doe',
        'Test Thread',
        'Test content',
        'general',
        []
      );

      communityService.upvote('user2', thread.id, 'thread');
      const secondVote = communityService.upvote('user2', thread.id, 'thread');
      
      expect(secondVote).toBe(false);
    });

    it('should downvote a thread', () => {
      const thread = communityService.createThread(
        'user1',
        'John Doe',
        'Test Thread',
        'Test content',
        'general',
        []
      );

      const downvoted = communityService.downvote('user2', thread.id, 'thread');
      expect(downvoted).toBe(true);
      expect(thread.downvotes).toBe(1);
    });
  });

  describe('User Reputation', () => {
    it('should track user reputation', () => {
      communityService.createThread(
        'user1',
        'John Doe',
        'Test Thread',
        'Test content',
        'general',
        []
      );

      const rep = communityService.getUserReputation('user1');
      expect(rep).toBeDefined();
      expect(rep?.reputation).toBeGreaterThan(0);
    });

    it('should award badges based on reputation', () => {
      // Create multiple threads to build reputation
      for (let i = 0; i < 25; i++) {
        communityService.createThread(
          'user1',
          'John Doe',
          `Thread ${i}`,
          'Content',
          'general',
          []
        );
      }

      const rep = communityService.getUserReputation('user1');
      expect(rep?.badges.length).toBeGreaterThan(0);
    });
  });

  describe('Search and Filtering', () => {
    it('should get threads by category', () => {
      communityService.createThread('user1', 'John', 'Tips Thread', 'Content', 'tips', []);
      communityService.createThread('user2', 'Jane', 'General Thread', 'Content', 'general', []);

      const tipThreads = communityService.getThreadsByCategory('tips');
      expect(tipThreads.length).toBeGreaterThan(0);
      expect(tipThreads[0].category).toBe('tips');
    });

    it('should search threads by title', () => {
      communityService.createThread(
        'user1',
        'John',
        'How to optimize sales',
        'Content',
        'tips',
        ['sales']
      );

      const results = communityService.searchThreads('optimize');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].title).toContain('optimize');
    });

    it('should search threads by tags', () => {
      communityService.createThread(
        'user1',
        'John',
        'Test Thread',
        'Content',
        'general',
        ['marketing', 'growth']
      );

      const results = communityService.searchThreads('marketing');
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('Spam Detection', () => {
    it('should detect spam keywords', () => {
      const spamContent = 'Buy viagra now! Click here for casino games!';
      const isSpam = communityService.detectSpam(spamContent);
      expect(isSpam).toBe(true);
    });

    it('should detect excessive links', () => {
      const spamContent = 'Check out https://example1.com and https://example2.com and https://example3.com and https://example4.com';
      const isSpam = communityService.detectSpam(spamContent);
      expect(isSpam).toBe(true);
    });

    it('should detect excessive caps', () => {
      const spamContent = 'THIS IS ALL CAPS AND VERY ANNOYING TO READ';
      const isSpam = communityService.detectSpam(spamContent);
      expect(isSpam).toBe(true);
    });

    it('should allow legitimate content', () => {
      const legitimateContent = 'This is a great question about digital marketing strategies.';
      const isSpam = communityService.detectSpam(legitimateContent);
      expect(isSpam).toBe(false);
    });
  });

  describe('Community Statistics', () => {
    it('should provide community statistics', () => {
      communityService.createThread('user1', 'John', 'Thread 1', 'Content', 'general', []);
      communityService.createThread('user2', 'Jane', 'Thread 2', 'Content', 'tips', []);

      const stats = communityService.getStatistics();
      expect(stats.totalThreads).toBeGreaterThanOrEqual(2);
      expect(stats.totalUsers).toBeGreaterThanOrEqual(2);
    });

    it('should track top contributors', () => {
      communityService.createThread('user1', 'John', 'Thread 1', 'Content', 'general', []);
      communityService.createThread('user1', 'John', 'Thread 2', 'Content', 'general', []);

      const stats = communityService.getStatistics();
      expect(stats.topContributors.length).toBeGreaterThan(0);
    });
  });

  describe('User Contributions', () => {
    it('should get user contributions', () => {
      const thread = communityService.createThread('user1', 'John', 'My Thread', 'Content', 'general', []);
      communityService.replyToThread(thread.id, 'user1', 'John', 'My Reply');

      const contributions = communityService.getUserContributions('user1');
      expect(contributions.threads.length).toBeGreaterThan(0);
      expect(contributions.replies.length).toBeGreaterThan(0);
    });
  });
});
