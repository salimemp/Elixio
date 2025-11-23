/**
 * Team Management System
 * Handles creator collectives, agencies, and revenue splitting
 */

export enum TeamRole {
  OWNER = "owner",
  MANAGER = "manager",
  MEMBER = "member",
  VIEWER = "viewer",
}

export interface TeamMember {
  userId: string;
  role: TeamRole;
  joinedAt: Date;
  revenueSplit: number; // Percentage (0-100)
  isActive: boolean;
}

export interface Team {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  members: Map<string, TeamMember>;
  sharedProducts: string[]; // Product IDs
  createdAt: Date;
  updatedAt: Date;
  settings: TeamSettings;
}

export interface TeamSettings {
  allowMemberInvites: boolean;
  requireApprovalForProducts: boolean;
  autoDistributeRevenue: boolean;
  payoutSchedule: "weekly" | "monthly" | "quarterly";
}

export interface RevenueSplit {
  memberId: string;
  memberName: string;
  percentage: number;
  amount: number;
  status: "pending" | "paid" | "failed";
}

export interface TeamRevenue {
  teamId: string;
  totalRevenue: number;
  period: string;
  splits: RevenueSplit[];
  distributedAt?: Date;
}

export class TeamManagementService {
  private teams: Map<string, Team> = new Map();
  private teamRevenue: Map<string, TeamRevenue[]> = new Map();

  /**
   * Create a new team
   */
  createTeam(
    ownerId: string,
    name: string,
    description: string
  ): Team {
    const teamId = `team_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const team: Team = {
      id: teamId,
      name,
      description,
      ownerId,
      members: new Map([
        [
          ownerId,
          {
            userId: ownerId,
            role: TeamRole.OWNER,
            joinedAt: new Date(),
            revenueSplit: 100,
            isActive: true,
          },
        ],
      ]),
      sharedProducts: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      settings: {
        allowMemberInvites: true,
        requireApprovalForProducts: false,
        autoDistributeRevenue: true,
        payoutSchedule: "monthly",
      },
    };

    this.teams.set(teamId, team);
    console.log(`[Team] Created team: ${teamId} (${name})`);
    return team;
  }

  /**
   * Add member to team
   */
  addTeamMember(
    teamId: string,
    userId: string,
    role: TeamRole = TeamRole.MEMBER,
    revenueSplit: number = 0
  ): boolean {
    const team = this.teams.get(teamId);
    if (!team) {
      console.error(`[Team] Team not found: ${teamId}`);
      return false;
    }

    if (team.members.has(userId)) {
      console.warn(`[Team] User already in team: ${userId}`);
      return false;
    }

    // Validate revenue split doesn't exceed 100%
    const totalSplit = Array.from(team.members.values()).reduce(
      (sum, m) => sum + m.revenueSplit,
      0
    );
    if (totalSplit + revenueSplit > 100) {
      console.error(
        `[Team] Revenue split exceeds 100%: ${totalSplit + revenueSplit}`
      );
      return false;
    }

    team.members.set(userId, {
      userId,
      role,
      joinedAt: new Date(),
      revenueSplit,
      isActive: true,
    });

    team.updatedAt = new Date();
    console.log(`[Team] Added member ${userId} to team ${teamId}`);
    return true;
  }

  /**
   * Update member role
   */
  updateMemberRole(
    teamId: string,
    userId: string,
    newRole: TeamRole
  ): boolean {
    const team = this.teams.get(teamId);
    if (!team) return false;

    const member = team.members.get(userId);
    if (!member) return false;

    // Owner role cannot be changed
    if (member.role === TeamRole.OWNER && newRole !== TeamRole.OWNER) {
      console.error(`[Team] Cannot change owner role`);
      return false;
    }

    member.role = newRole;
    team.updatedAt = new Date();
    console.log(`[Team] Updated ${userId} role to ${newRole} in team ${teamId}`);
    return true;
  }

  /**
   * Update revenue split for member
   */
  updateRevenueSplit(
    teamId: string,
    userId: string,
    newSplit: number
  ): boolean {
    const team = this.teams.get(teamId);
    if (!team) return false;

    const member = team.members.get(userId);
    if (!member) return false;

    const otherSplits = Array.from(team.members.values())
      .filter((m) => m.userId !== userId)
      .reduce((sum, m) => sum + m.revenueSplit, 0);

    if (otherSplits + newSplit > 100) {
      console.error(`[Team] Revenue split would exceed 100%`);
      return false;
    }

    member.revenueSplit = newSplit;
    team.updatedAt = new Date();
    console.log(
      `[Team] Updated ${userId} revenue split to ${newSplit}% in team ${teamId}`
    );
    return true;
  }

  /**
   * Remove member from team
   */
  removeMember(teamId: string, userId: string): boolean {
    const team = this.teams.get(teamId);
    if (!team) return false;

    const member = team.members.get(userId);
    if (!member) return false;

    // Cannot remove owner
    if (member.role === TeamRole.OWNER) {
      console.error(`[Team] Cannot remove team owner`);
      return false;
    }

    team.members.delete(userId);
    team.updatedAt = new Date();
    console.log(`[Team] Removed member ${userId} from team ${teamId}`);
    return true;
  }

  /**
   * Add product to shared catalog
   */
  addSharedProduct(teamId: string, productId: string): boolean {
    const team = this.teams.get(teamId);
    if (!team) return false;

    if (!team.sharedProducts.includes(productId)) {
      team.sharedProducts.push(productId);
      team.updatedAt = new Date();
      console.log(`[Team] Added product ${productId} to team ${teamId}`);
    }

    return true;
  }

  /**
   * Remove product from shared catalog
   */
  removeSharedProduct(teamId: string, productId: string): boolean {
    const team = this.teams.get(teamId);
    if (!team) return false;

    const index = team.sharedProducts.indexOf(productId);
    if (index > -1) {
      team.sharedProducts.splice(index, 1);
      team.updatedAt = new Date();
      console.log(`[Team] Removed product ${productId} from team ${teamId}`);
    }

    return true;
  }

  /**
   * Calculate revenue distribution
   */
  calculateRevenueDistribution(
    teamId: string,
    totalRevenue: number
  ): RevenueSplit[] {
    const team = this.teams.get(teamId);
    if (!team) return [];

    const splits: RevenueSplit[] = [];

    for (const member of Array.from(team.members.values())) {
      if (member.isActive && member.revenueSplit > 0) {
        const amount = (totalRevenue * member.revenueSplit) / 100;
        splits.push({
          memberId: member.userId,
          memberName: `User ${member.userId}`,
          percentage: member.revenueSplit,
          amount,
          status: "pending",
        });
      }
    }

    return splits;
  }

  /**
   * Record team revenue
   */
  recordTeamRevenue(teamId: string, totalRevenue: number): TeamRevenue {
    const team = this.teams.get(teamId);
    if (!team) throw new Error(`Team not found: ${teamId}`);

    const splits = this.calculateRevenueDistribution(teamId, totalRevenue);
    const period = new Date().toISOString().split("T")[0];

    const revenue: TeamRevenue = {
      teamId,
      totalRevenue,
      period,
      splits,
    };

    if (!this.teamRevenue.has(teamId)) {
      this.teamRevenue.set(teamId, []);
    }

    this.teamRevenue.get(teamId)!.push(revenue);
    console.log(
      `[Team] Recorded revenue for team ${teamId}: $${totalRevenue}`
    );

    return revenue;
  }

  /**
   * Get team by ID
   */
  getTeam(teamId: string): Team | undefined {
    return this.teams.get(teamId);
  }

  /**
   * Get all teams for a user
   */
  getUserTeams(userId: string): Team[] {
    const userTeams: Team[] = [];

    for (const team of Array.from(this.teams.values())) {
      if (
        team.ownerId === userId ||
        team.members.has(userId)
      ) {
        userTeams.push(team);
      }
    }

    return userTeams;
  }

  /**
   * Get team revenue history
   */
  getTeamRevenueHistory(teamId: string): TeamRevenue[] {
    return this.teamRevenue.get(teamId) || [];
  }

  /**
   * Check member permissions
   */
  hasPermission(
    teamId: string,
    userId: string,
    permission: string
  ): boolean {
    const team = this.teams.get(teamId);
    if (!team) return false;

    const member = team.members.get(userId);
    if (!member || !member.isActive) return false;

    // Owner has all permissions
    if (member.role === TeamRole.OWNER) return true;

    // Manager permissions
    if (member.role === TeamRole.MANAGER) {
      return ["manage_members", "manage_products", "view_analytics"].includes(
        permission
      );
    }

    // Member permissions
    if (member.role === TeamRole.MEMBER) {
      return ["manage_products", "view_analytics"].includes(permission);
    }

    // Viewer permissions
    return ["view_analytics"].includes(permission);
  }

  /**
   * Clear all data (for testing)
   */
  clear(): void {
    this.teams.clear();
    this.teamRevenue.clear();
  }
}

export const teamManagementService = new TeamManagementService();
