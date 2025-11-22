/**
 * Team Management & Revenue Splitting System
 * Enables creator collectives and agencies to manage multiple brands
 */

export interface TeamMember {
  userId: string;
  email: string;
  name: string;
  role: 'owner' | 'manager' | 'creator' | 'viewer';
  revenueSplit: number; // percentage (0-100)
  joinedAt: Date;
  isActive: boolean;
}

export interface Team {
  id: string;
  name: string;
  description: string;
  owner: string; // userId
  members: TeamMember[];
  products: string[]; // productIds
  settings: {
    autoPayoutEnabled: boolean;
    payoutFrequency: 'weekly' | 'monthly' | 'quarterly';
    minimumPayoutAmount: number;
    taxId?: string;
    bankAccount?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface RevenueSplit {
  teamId: string;
  period: string; // YYYY-MM
  totalRevenue: number;
  splits: Record<string, { amount: number; percentage: number }>;
  status: 'pending' | 'processed' | 'paid';
  processedAt?: Date;
}

export interface SharedCatalog {
  id: string;
  teamId: string;
  name: string;
  description: string;
  products: string[]; // productIds
  accessLevel: 'private' | 'internal' | 'public';
  createdAt: Date;
  updatedAt: Date;
}

class TeamManager {
  private teams: Map<string, Team> = new Map();
  private revenueSplits: Map<string, RevenueSplit> = new Map();
  private sharedCatalogs: Map<string, SharedCatalog> = new Map();

  /**
   * Create a new team
   */
  createTeam(
    name: string,
    description: string,
    ownerId: string,
    ownerEmail: string,
    ownerName: string
  ): Team {
    const teamId = `team_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const team: Team = {
      id: teamId,
      name,
      description,
      owner: ownerId,
      members: [
        {
          userId: ownerId,
          email: ownerEmail,
          name: ownerName,
          role: 'owner',
          revenueSplit: 100,
          joinedAt: new Date(),
          isActive: true,
        },
      ],
      products: [],
      settings: {
        autoPayoutEnabled: false,
        payoutFrequency: 'monthly',
        minimumPayoutAmount: 100,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.teams.set(teamId, team);
    return team;
  }

  /**
   * Add a member to a team
   */
  addTeamMember(
    teamId: string,
    userId: string,
    email: string,
    name: string,
    role: TeamMember['role'],
    revenueSplit: number
  ): Team | null {
    const team = this.teams.get(teamId);
    if (!team) return null;

    // Validate revenue split doesn't exceed 100%
    const totalSplit = team.members.reduce((sum, m) => sum + m.revenueSplit, 0) + revenueSplit;
    if (totalSplit > 100) {
      throw new Error(`Revenue split cannot exceed 100%. Current total: ${totalSplit}%`);
    }

    const member: TeamMember = {
      userId,
      email,
      name,
      role,
      revenueSplit,
      joinedAt: new Date(),
      isActive: true,
    };

    team.members.push(member);
    team.updatedAt = new Date();

    return team;
  }

  /**
   * Update team member role and revenue split
   */
  updateTeamMember(
    teamId: string,
    userId: string,
    updates: Partial<Omit<TeamMember, 'userId' | 'email' | 'name' | 'joinedAt'>>
  ): Team | null {
    const team = this.teams.get(teamId);
    if (!team) return null;

    const member = team.members.find(m => m.userId === userId);
    if (!member) return null;

    // Validate revenue split if being updated
    if (updates.revenueSplit !== undefined) {
      const otherSplit = team.members
        .filter(m => m.userId !== userId)
        .reduce((sum, m) => sum + m.revenueSplit, 0);

      if (otherSplit + updates.revenueSplit > 100) {
        throw new Error(`Revenue split cannot exceed 100%. Current total: ${otherSplit + updates.revenueSplit}%`);
      }
    }

    Object.assign(member, updates);
    team.updatedAt = new Date();

    return team;
  }

  /**
   * Remove a team member
   */
  removeTeamMember(teamId: string, userId: string): Team | null {
    const team = this.teams.get(teamId);
    if (!team) return null;

    // Prevent removing the owner
    if (userId === team.owner) {
      throw new Error('Cannot remove team owner');
    }

    team.members = team.members.filter(m => m.userId !== userId);
    team.updatedAt = new Date();

    return team;
  }

  /**
   * Add product to team
   */
  addProductToTeam(teamId: string, productId: string): Team | null {
    const team = this.teams.get(teamId);
    if (!team) return null;

    if (!team.products.includes(productId)) {
      team.products.push(productId);
      team.updatedAt = new Date();
    }

    return team;
  }

  /**
   * Remove product from team
   */
  removeProductFromTeam(teamId: string, productId: string): Team | null {
    const team = this.teams.get(teamId);
    if (!team) return null;

    team.products = team.products.filter(p => p !== productId);
    team.updatedAt = new Date();

    return team;
  }

  /**
   * Create a shared product catalog
   */
  createSharedCatalog(
    teamId: string,
    name: string,
    description: string,
    accessLevel: SharedCatalog['accessLevel'] = 'private'
  ): SharedCatalog {
    const catalogId = `catalog_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const catalog: SharedCatalog = {
      id: catalogId,
      teamId,
      name,
      description,
      products: [],
      accessLevel,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.sharedCatalogs.set(catalogId, catalog);
    return catalog;
  }

  /**
   * Add product to shared catalog
   */
  addProductToCatalog(catalogId: string, productId: string): SharedCatalog | null {
    const catalog = this.sharedCatalogs.get(catalogId);
    if (!catalog) return null;

    if (!catalog.products.includes(productId)) {
      catalog.products.push(productId);
      catalog.updatedAt = new Date();
    }

    return catalog;
  }

  /**
   * Calculate revenue splits for a period
   */
  calculateRevenueSplit(teamId: string, totalRevenue: number, period: string): RevenueSplit {
    const team = this.teams.get(teamId);
    if (!team) {
      throw new Error(`Team ${teamId} not found`);
    }

    const splitId = `split_${teamId}_${period}`;
    const splits: Record<string, { amount: number; percentage: number }> = {};

    for (const member of team.members) {
      const amount = (totalRevenue * member.revenueSplit) / 100;
      splits[member.userId] = {
        amount,
        percentage: member.revenueSplit,
      };
    }

    const revenueSplit: RevenueSplit = {
      teamId,
      period,
      totalRevenue,
      splits,
      status: 'pending',
    };

    this.revenueSplits.set(splitId, revenueSplit);
    return revenueSplit;
  }

  /**
   * Process revenue split (mark as processed)
   */
  processRevenueSplit(teamId: string, period: string): RevenueSplit | null {
    const splitId = `split_${teamId}_${period}`;
    const split = this.revenueSplits.get(splitId);

    if (!split) return null;

    split.status = 'processed';
    split.processedAt = new Date();

    return split;
  }

  /**
   * Get team by ID
   */
  getTeam(teamId: string): Team | null {
    return this.teams.get(teamId) || null;
  }

  /**
   * Get all teams for a user
   */
  getUserTeams(userId: string): Team[] {
    return Array.from(this.teams.values()).filter(
      team => team.owner === userId || team.members.some(m => m.userId === userId)
    );
  }

  /**
   * Get team members
   */
  getTeamMembers(teamId: string): TeamMember[] {
    const team = this.teams.get(teamId);
    return team ? team.members : [];
  }

  /**
   * Get shared catalogs for a team
   */
  getTeamCatalogs(teamId: string): SharedCatalog[] {
    return Array.from(this.sharedCatalogs.values()).filter(c => c.teamId === teamId);
  }

  /**
   * Get revenue split history
   */
  getRevenueSplitHistory(teamId: string, limit: number = 12): RevenueSplit[] {
    return Array.from(this.revenueSplits.values())
      .filter(split => split.teamId === teamId)
      .sort((a, b) => b.period.localeCompare(a.period))
      .slice(0, limit);
  }

  /**
   * Update team settings
   */
  updateTeamSettings(teamId: string, settings: Partial<Team['settings']>): Team | null {
    const team = this.teams.get(teamId);
    if (!team) return null;

    team.settings = { ...team.settings, ...settings };
    team.updatedAt = new Date();

    return team;
  }

  /**
   * Check if user has permission for team action
   */
  hasPermission(teamId: string, userId: string, action: string): boolean {
    const team = this.teams.get(teamId);
    if (!team) return false;

    const member = team.members.find(m => m.userId === userId);
    if (!member) return false;

    // Owner can do anything
    if (member.role === 'owner') return true;

    // Manager can manage members and products
    if (member.role === 'manager' && ['manage_members', 'manage_products', 'view_analytics'].includes(action)) {
      return true;
    }

    // Creator can manage own products
    if (member.role === 'creator' && ['manage_products', 'view_analytics'].includes(action)) {
      return true;
    }

    // Viewer can only view
    if (member.role === 'viewer' && action === 'view_analytics') {
      return true;
    }

    return false;
  }
}

// Export singleton instance
export const teamManager = new TeamManager();

export default teamManager;
