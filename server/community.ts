/**
 * Community Discussion Board System
 * Enables creators to share experiences, ask questions, and collaborate
 */

export type ThreadCategory = 'general' | 'tips' | 'troubleshooting' | 'showcase' | 'partnerships' | 'feedback';
export type UserBadge = 'helpful' | 'expert' | 'moderator' | 'founder' | 'ambassador' | 'power_user';

export interface DiscussionThread {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  category: ThreadCategory;
  tags: string[];
  views: number;
  replies: number;
  upvotes: number;
  downvotes: number;
  pinned: boolean;
  locked: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastReplyAt: Date;
}

export interface ThreadReply {
  id: string;
  threadId: string;
  authorId: string;
  authorName: string;
  content: string;
  upvotes: number;
  downvotes: number;
  isAnswer: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserReputation {
  userId: string;
  username: string;
  reputation: number;
  badges: UserBadge[];
  threadsCreated: number;
  repliesCreated: number;
  helpfulVotes: number;
  joinedAt: Date;
}

export interface ModerationAction {
  id: string;
  moderatorId: string;
  targetType: 'thread' | 'reply';
  targetId: string;
  action: 'delete' | 'lock' | 'pin' | 'warn' | 'suspend';
  reason: string;
  createdAt: Date;
}

class CommunityService {
  private threads: Map<string, DiscussionThread> = new Map();
  private replies: Map<string, ThreadReply> = new Map();
  private userReputation: Map<string, UserReputation> = new Map();
  private moderationLog: ModerationAction[] = [];
  private threadViews: Map<string, Set<string>> = new Map(); // threadId -> Set of userIds who viewed
  private userVotes: Map<string, Set<string>> = new Map(); // userId -> Set of threadIds/replyIds voted on

  /**
   * Create a new discussion thread
   */
  createThread(
    authorId: string,
    authorName: string,
    title: string,
    content: string,
    category: ThreadCategory,
    tags: string[]
  ): DiscussionThread {
    const thread: DiscussionThread = {
      id: `thread_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      content,
      authorId,
      authorName,
      category,
      tags,
      views: 0,
      replies: 0,
      upvotes: 0,
      downvotes: 0,
      pinned: false,
      locked: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastReplyAt: new Date(),
    };

    this.threads.set(thread.id, thread);
    this.updateUserReputation(authorId, 5); // 5 points for creating thread

    return thread;
  }

  /**
   * Reply to a thread
   */
  replyToThread(
    threadId: string,
    authorId: string,
    authorName: string,
    content: string
  ): ThreadReply | null {
    const thread = this.threads.get(threadId);
    if (!thread || thread.locked) {
      return null;
    }

    const reply: ThreadReply = {
      id: `reply_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      threadId,
      authorId,
      authorName,
      content,
      upvotes: 0,
      downvotes: 0,
      isAnswer: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.replies.set(reply.id, reply);
    thread.replies++;
    thread.lastReplyAt = new Date();
    this.updateUserReputation(authorId, 2); // 2 points for reply

    return reply;
  }

  /**
   * Upvote a thread or reply
   */
  upvote(userId: string, targetId: string, targetType: 'thread' | 'reply'): boolean {
    const voteKey = `${userId}_${targetId}`;
    if (this.userVotes.has(voteKey)) {
      return false; // Already voted
    }

    if (targetType === 'thread') {
      const thread = this.threads.get(targetId);
      if (thread) {
        thread.upvotes++;
        this.userVotes.set(voteKey, new Set([voteKey]));
        this.updateUserReputation(thread.authorId, 1); // 1 point per upvote
        return true;
      }
    } else {
      const reply = this.replies.get(targetId);
      if (reply) {
        reply.upvotes++;
        this.userVotes.set(voteKey, new Set([voteKey]));
        this.updateUserReputation(reply.authorId, 1); // 1 point per upvote
        return true;
      }
    }

    return false;
  }

  /**
   * Downvote a thread or reply
   */
  downvote(userId: string, targetId: string, targetType: 'thread' | 'reply'): boolean {
    const voteKey = `${userId}_${targetId}`;
    if (this.userVotes.has(voteKey)) {
      return false; // Already voted
    }

    if (targetType === 'thread') {
      const thread = this.threads.get(targetId);
      if (thread) {
        thread.downvotes++;
        this.userVotes.set(voteKey, new Set([voteKey]));
        return true;
      }
    } else {
      const reply = this.replies.get(targetId);
      if (reply) {
        reply.downvotes++;
        this.userVotes.set(voteKey, new Set([voteKey]));
        return true;
      }
    }

    return false;
  }

  /**
   * Mark reply as answer
   */
  markAsAnswer(threadId: string, replyId: string): boolean {
    const thread = this.threads.get(threadId);
    const reply = this.replies.get(replyId);

    if (thread && reply && reply.threadId === threadId) {
      reply.isAnswer = true;
      this.updateUserReputation(reply.authorId, 10); // 10 points for accepted answer
      return true;
    }

    return false;
  }

  /**
   * Record thread view
   */
  recordView(threadId: string, userId: string): void {
    const thread = this.threads.get(threadId);
    if (thread) {
      if (!this.threadViews.has(threadId)) {
        this.threadViews.set(threadId, new Set());
      }

      const viewers = this.threadViews.get(threadId)!;
      if (!viewers.has(userId)) {
        viewers.add(userId);
        thread.views++;
      }
    }
  }

  /**
   * Get thread with replies
   */
  getThread(threadId: string): {
    thread: DiscussionThread;
    replies: ThreadReply[];
  } | null {
    const thread = this.threads.get(threadId);
    if (!thread) {
      return null;
    }

    const threadReplies = Array.from(this.replies.values())
      .filter(r => r.threadId === threadId)
      .sort((a, b) => {
        // Sort by: answer first, then by upvotes
        if (a.isAnswer && !b.isAnswer) return -1;
        if (!a.isAnswer && b.isAnswer) return 1;
        return b.upvotes - a.upvotes;
      });

    return { thread, replies: threadReplies };
  }

  /**
   * Get threads by category
   */
  getThreadsByCategory(category: ThreadCategory, limit: number = 20): DiscussionThread[] {
    return Array.from(this.threads.values())
      .filter(t => t.category === category && !t.locked)
      .sort((a, b) => {
        // Sort by: pinned first, then by last reply time
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return b.lastReplyAt.getTime() - a.lastReplyAt.getTime();
      })
      .slice(0, limit);
  }

  /**
   * Search threads
   */
  searchThreads(query: string, limit: number = 20): DiscussionThread[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.threads.values())
      .filter(t => 
        t.title.toLowerCase().includes(lowerQuery) ||
        t.content.toLowerCase().includes(lowerQuery) ||
        t.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
      )
      .sort((a, b) => b.views - a.views)
      .slice(0, limit);
  }

  /**
   * Get user reputation
   */
  getUserReputation(userId: string): UserReputation | undefined {
    return this.userReputation.get(userId);
  }

  /**
   * Update user reputation
   */
  private updateUserReputation(userId: string, points: number): void {
    let rep = this.userReputation.get(userId);
    if (!rep) {
      rep = {
        userId,
        username: `user_${userId.substring(0, 8)}`,
        reputation: 0,
        badges: [],
        threadsCreated: 0,
        repliesCreated: 0,
        helpfulVotes: 0,
        joinedAt: new Date(),
      };
      this.userReputation.set(userId, rep);
    }

    rep.reputation += points;

    // Award badges based on reputation
    this.awardBadges(rep);
  }

  /**
   * Award badges based on reputation
   */
  private awardBadges(rep: UserReputation): void {
    if (rep.reputation >= 100 && !rep.badges.includes('helpful')) {
      rep.badges.push('helpful');
    }
    if (rep.reputation >= 500 && !rep.badges.includes('expert')) {
      rep.badges.push('expert');
    }
    if (rep.reputation >= 1000 && !rep.badges.includes('power_user')) {
      rep.badges.push('power_user');
    }
  }

  /**
   * Moderate content
   */
  moderateContent(
    moderatorId: string,
    targetType: 'thread' | 'reply',
    targetId: string,
    action: 'delete' | 'lock' | 'pin' | 'warn' | 'suspend',
    reason: string
  ): boolean {
    const modAction: ModerationAction = {
      id: `mod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      moderatorId,
      targetType,
      targetId,
      action,
      reason,
      createdAt: new Date(),
    };

    this.moderationLog.push(modAction);

    if (targetType === 'thread') {
      const thread = this.threads.get(targetId);
      if (thread) {
        if (action === 'delete') {
          this.threads.delete(targetId);
        } else if (action === 'lock') {
          thread.locked = true;
        } else if (action === 'pin') {
          thread.pinned = true;
        }
        return true;
      }
    } else {
      const reply = this.replies.get(targetId);
      if (reply) {
        if (action === 'delete') {
          this.replies.delete(targetId);
        }
        return true;
      }
    }

    return false;
  }

  /**
   * Get moderation log
   */
  getModerationLog(limit: number = 50): ModerationAction[] {
    return this.moderationLog.slice(-limit).reverse();
  }

  /**
   * Get community statistics
   */
  getStatistics(): {
    totalThreads: number;
    totalReplies: number;
    totalUsers: number;
    topContributors: UserReputation[];
    recentThreads: DiscussionThread[];
  } {
    const topContributors = Array.from(this.userReputation.values())
      .sort((a, b) => b.reputation - a.reputation)
      .slice(0, 10);

    const recentThreads = Array.from(this.threads.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 10);

    return {
      totalThreads: this.threads.size,
      totalReplies: this.replies.size,
      totalUsers: this.userReputation.size,
      topContributors,
      recentThreads,
    };
  }

  /**
   * Detect spam in content
   */
  detectSpam(content: string): boolean {
    // Simple spam detection - in production would use ML model
    const spamKeywords = ['viagra', 'casino', 'lottery', 'click here', 'buy now'];
    const lowerContent = content.toLowerCase();
    
    // Check for spam keywords
    if (spamKeywords.some(keyword => lowerContent.includes(keyword))) {
      return true;
    }

    // Check for excessive links
    const linkCount = (content.match(/https?:\/\//g) || []).length;
    if (linkCount > 3) {
      return true;
    }

    // Check for excessive caps
    const capsCount = (content.match(/[A-Z]/g) || []).length;
    if (capsCount / content.length > 0.5) {
      return true;
    }

    return false;
  }

  /**
   * Get user's contributions
   */
  getUserContributions(userId: string): {
    threads: DiscussionThread[];
    replies: ThreadReply[];
  } {
    const userThreads = Array.from(this.threads.values()).filter(t => t.authorId === userId);
    const userReplies = Array.from(this.replies.values()).filter(r => r.authorId === userId);

    return {
      threads: userThreads,
      replies: userReplies,
    };
  }
}

export const communityService = new CommunityService();

export default communityService;
