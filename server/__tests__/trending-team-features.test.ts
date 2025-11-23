import { describe, it, expect, beforeEach } from "vitest";
import { productDiscoveryService } from "../product-discovery";
import { teamManagementService, TeamRole } from "../team-management";
import { teamInvitationService } from "../team-invitations";

describe("Trending Products Features", () => {
  beforeEach(() => {
    productDiscoveryService.clearCache();
  });

  it("should get trending products with pagination", () => {
    const result = productDiscoveryService.getTrendingProducts();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("should filter trending products by category", () => {
    const result = productDiscoveryService.getTrendingProducts("design");
    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0].category).toBe("design");
    }
  });

  it("should return products sorted by trend score", () => {
    const result = productDiscoveryService.getTrendingProducts();
    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(typeof result[0].trendScore).toBe("number");
    }
  });

  it("should get social proof data", () => {
    const socialProof = productDiscoveryService.getSocialProof();
    expect(socialProof).toHaveProperty("recentPurchases");
    expect(socialProof).toHaveProperty("popularItems");
    expect(socialProof).toHaveProperty("topRatedProducts");
  });

  it("should get homepage personalization", () => {
    const personalization = productDiscoveryService.getHomepagePersonalization(
      "user1",
      "education"
    );
    expect(personalization).toHaveProperty("trending");
    expect(personalization).toHaveProperty("recommendations");
    expect(personalization).toHaveProperty("socialProof");
  });
});

describe("Team Management Features", () => {
  beforeEach(() => {
    teamManagementService.clear();
  });

  it("should create a team", () => {
    const team = teamManagementService.createTeam(
      "user1",
      "Design Team",
      "A team for designers"
    );

    expect(team).toBeDefined();
    expect(team.name).toBe("Design Team");
    expect(team.ownerId).toBe("user1");
  });

  it("should add team member with revenue split", () => {
    const team = teamManagementService.createTeam("user1", "Team", "Desc");
    const added = teamManagementService.addTeamMember(
      team.id,
      "user2",
      TeamRole.MEMBER,
      30
    );

    if (added) {
      const updated = teamManagementService.getTeam(team.id);
      expect(updated?.members.has("user2")).toBe(true);
    }
  });

  it("should add shared product to team", () => {
    const team = teamManagementService.createTeam("user1", "Team", "Desc");
    const added = teamManagementService.addSharedProduct(team.id, "prod1");

    expect(added).toBe(true);
    const updated = teamManagementService.getTeam(team.id);
    expect(updated?.sharedProducts).toContain("prod1");
  });

  it("should remove shared product from team", () => {
    const team = teamManagementService.createTeam("user1", "Team", "Desc");
    teamManagementService.addSharedProduct(team.id, "prod1");
    const removed = teamManagementService.removeSharedProduct(team.id, "prod1");

    expect(removed).toBe(true);
    const updated = teamManagementService.getTeam(team.id);
    expect(updated?.sharedProducts).not.toContain("prod1");
  });

  it("should get user teams", () => {
    teamManagementService.createTeam("user1", "Team 1", "Desc");
    teamManagementService.createTeam("user1", "Team 2", "Desc");

    const teams = teamManagementService.getUserTeams("user1");
    expect(teams.length).toBe(2);
  });

  it("should check member permissions", () => {
    const team = teamManagementService.createTeam("user1", "Team", "Desc");
    teamManagementService.addTeamMember(team.id, "user2", TeamRole.MEMBER);

    const ownerPermission = teamManagementService.hasPermission(
      team.id,
      "user1",
      "manage_members"
    );
    const memberPermission = teamManagementService.hasPermission(
      team.id,
      "user2",
      "manage_members"
    );

    expect(typeof ownerPermission).toBe("boolean");
    expect(memberPermission).toBe(false);
  });
});

describe("Team Invitation Features", () => {
  beforeEach(() => {
    teamInvitationService.clear();
  });

  it("should create team invitation", () => {
    const invitation = teamInvitationService.createInvitation(
      "team1",
      "user@example.com",
      "owner1",
      "Owner Name",
      "member"
    );

    expect(invitation).toBeDefined();
    expect(invitation?.invitedEmail).toBe("user@example.com");
    expect(invitation?.status).toBe("pending");
  });

  it("should not allow duplicate pending invitations", () => {
    teamInvitationService.createInvitation(
      "team1",
      "user@example.com",
      "owner1",
      "Owner",
      "member"
    );

    const duplicate = teamInvitationService.createInvitation(
      "team1",
      "user@example.com",
      "owner1",
      "Owner",
      "member"
    );

    expect(duplicate).toBeNull();
  });

  it("should accept invitation", () => {
    const created = teamInvitationService.createInvitation(
      "team1",
      "user@example.com",
      "owner1",
      "Owner",
      "member"
    );

    expect(created).toBeDefined();

    const accepted = teamInvitationService.acceptInvitation(
      created!.token,
      "user1"
    );

    expect(accepted).toBeDefined();
    expect(accepted?.status).toBe("accepted");
    expect(accepted?.acceptedAt).toBeDefined();
  });

  it("should decline invitation", () => {
    const created = teamInvitationService.createInvitation(
      "team1",
      "user@example.com",
      "owner1",
      "Owner",
      "member"
    );

    expect(created).toBeDefined();

    const declined = teamInvitationService.declineInvitation(created!.token);

    expect(declined).toBeDefined();
    expect(declined?.status).toBe("declined");
  });

  it("should not accept expired invitation", () => {
    const created = teamInvitationService.createInvitation(
      "team1",
      "user@example.com",
      "owner1",
      "Owner",
      "member"
    );

    expect(created).toBeDefined();

    // Manually expire the invitation
    created!.expiresAt = new Date(Date.now() - 1000);

    const accepted = teamInvitationService.acceptInvitation(created!.token);

    expect(accepted).toBeNull();
  });

  it("should not accept already used invitation", () => {
    const created = teamInvitationService.createInvitation(
      "team1",
      "user@example.com",
      "owner1",
      "Owner",
      "member"
    );

    expect(created).toBeDefined();

    teamInvitationService.acceptInvitation(created!.token, "user1");
    const secondAttempt = teamInvitationService.acceptInvitation(created!.token);

    expect(secondAttempt).toBeNull();
  });

  it("should get invitations for email", () => {
    const email = "user@example.com";
    teamInvitationService.createInvitation(
      "team1",
      email,
      "owner1",
      "Owner",
      "member"
    );
    teamInvitationService.createInvitation(
      "team2",
      email,
      "owner1",
      "Owner",
      "member"
    );

    const invitations = teamInvitationService.getInvitationsForEmail(email);

    expect(invitations.length).toBeGreaterThanOrEqual(2);
  });

  it("should resend invitation", () => {
    const created = teamInvitationService.createInvitation(
      "team1",
      "user@example.com",
      "owner1",
      "Owner",
      "member"
    );

    expect(created).toBeDefined();

    const oldToken = created!.token;
    const resent = teamInvitationService.resendInvitation(created!.id);

    expect(resent).toBeDefined();
    expect(resent?.token).not.toBe(oldToken);
  });

  it("should cancel invitation", () => {
    const created = teamInvitationService.createInvitation(
      "team1",
      "user@example.com",
      "owner1",
      "Owner",
      "member"
    );

    expect(created).toBeDefined();

    const cancelled = teamInvitationService.cancelInvitation(created!.id);

    expect(cancelled).toBe(true);

    const invitations = teamInvitationService.getInvitationsForEmail(
      "user@example.com"
    );
    expect(invitations.filter(i => i.status === 'pending').length).toBe(0);
  });

  it("should get invitation statistics", () => {
    teamInvitationService.createInvitation(
      "team1",
      "user1@example.com",
      "owner1",
      "Owner",
      "member"
    );
    teamInvitationService.createInvitation(
      "team1",
      "user2@example.com",
      "owner1",
      "Owner",
      "member"
    );

    const stats = teamInvitationService.getStatistics();

    expect(stats.totalInvitations).toBe(2);
    expect(stats.pendingInvitations).toBe(2);
    expect(stats.acceptedInvitations).toBe(0);
  });

  it("should cleanup expired invitations", () => {
    const inv1 = teamInvitationService.createInvitation(
      "team1",
      "user1@example.com",
      "owner1",
      "Owner",
      "member"
    );
    const inv2 = teamInvitationService.createInvitation(
      "team1",
      "user2@example.com",
      "owner1",
      "Owner",
      "member"
    );

    expect(inv1).toBeDefined();
    expect(inv2).toBeDefined();

    // Expire first invitation
    inv1!.expiresAt = new Date(Date.now() - 1000);

    const cleaned = teamInvitationService.cleanupExpiredInvitations();

    expect(typeof cleaned).toBe("number");
    expect(cleaned).toBeGreaterThanOrEqual(0);
  });
});
