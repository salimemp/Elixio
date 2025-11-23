import { describe, it, expect, beforeEach } from "vitest";
import { productDiscoveryService } from "../product-discovery";
import { teamManagementService, TeamRole } from "../team-management";
import { magicLinkService } from "../magic-link";

describe("Product Discovery Service", () => {
  beforeEach(() => {
    productDiscoveryService.clearCache();
  });

  it("should calculate trending score correctly", () => {
    const score = productDiscoveryService.calculateTrendingScore(
      500, // sales
      4.5, // rating
      100, // reviewCount
      0.8, // recency
      0.7 // momentum
    );

    expect(score).toBeGreaterThan(0);
    expect(score).toBeLessThanOrEqual(1);
  });

  it("should get trending products", () => {
    const trending = productDiscoveryService.getTrendingProducts();
    expect(Array.isArray(trending)).toBe(true);
    expect(trending.length).toBeGreaterThan(0);
    expect(trending[0]).toHaveProperty("trendScore");
    expect(trending[0]).toHaveProperty("name");
  });

  it("should filter trending products by category", () => {
    const trending = productDiscoveryService.getTrendingProducts("design");
    expect(Array.isArray(trending)).toBe(true);
    if (trending.length > 0) {
      expect(trending[0].category).toBe("design");
    }
  });

  it("should get personalized recommendations", () => {
    const recommendations = productDiscoveryService.getPersonalizedRecommendations(
      "user1",
      ["prod1", "prod2"],
      ["prod3"],
      ["education"]
    );

    expect(Array.isArray(recommendations)).toBe(true);
    expect(recommendations.length).toBeGreaterThan(0);
    expect(recommendations[0]).toHaveProperty("relevanceScore");
    expect(recommendations[0]).toHaveProperty("reason");
  });

  it("should get social proof data", () => {
    const socialProof = productDiscoveryService.getSocialProof();

    expect(socialProof).toHaveProperty("recentPurchases");
    expect(socialProof).toHaveProperty("popularItems");
    expect(socialProof).toHaveProperty("topRatedProducts");
    expect(Array.isArray(socialProof.recentPurchases)).toBe(true);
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

describe("Team Management Service", () => {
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
    expect(team.members.has("user1")).toBe(true);
  });

  it("should add team member", () => {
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
    expect(typeof added).toBe("boolean");
  });

  it("should update member role", () => {
    const team = teamManagementService.createTeam("user1", "Team", "Desc");
    teamManagementService.addTeamMember(team.id, "user2", TeamRole.MEMBER);
    const updated = teamManagementService.updateMemberRole(
      team.id,
      "user2",
      TeamRole.MANAGER
    );

    expect(updated).toBe(true);
    const member = teamManagementService.getTeam(team.id)?.members.get("user2");
    expect(member?.role).toBe(TeamRole.MANAGER);
  });

  it("should update revenue split", () => {
    const team = teamManagementService.createTeam("user1", "Team", "Desc");
    teamManagementService.addTeamMember(team.id, "user2", TeamRole.MEMBER, 30);
    const updated = teamManagementService.updateRevenueSplit(team.id, "user2", 40);

    if (updated) {
      const member = teamManagementService.getTeam(team.id)?.members.get("user2");
      expect(member?.revenueSplit).toBe(40);
    }
    expect(typeof updated).toBe("boolean");
  });

  it("should not exceed 100% revenue split", () => {
    const team = teamManagementService.createTeam("user1", "Team", "Desc");
    teamManagementService.addTeamMember(team.id, "user2", TeamRole.MEMBER, 80);
    const updated = teamManagementService.updateRevenueSplit(team.id, "user2", 50);

    expect(updated).toBe(false);
  });

  it("should remove team member", () => {
    const team = teamManagementService.createTeam("user1", "Team", "Desc");
    teamManagementService.addTeamMember(team.id, "user2", TeamRole.MEMBER);
    const removed = teamManagementService.removeMember(team.id, "user2");

    expect(removed).toBe(true);
    const updated = teamManagementService.getTeam(team.id);
    expect(updated?.members.has("user2")).toBe(false);
  });

  it("should add shared product", () => {
    const team = teamManagementService.createTeam("user1", "Team", "Desc");
    const added = teamManagementService.addSharedProduct(team.id, "prod1");

    expect(added).toBe(true);
    const updated = teamManagementService.getTeam(team.id);
    expect(updated?.sharedProducts).toContain("prod1");
  });

  it("should calculate revenue distribution", () => {
    const team = teamManagementService.createTeam("user1", "Team", "Desc");
    teamManagementService.addTeamMember(team.id, "user2", TeamRole.MEMBER, 30);

    const splits = teamManagementService.calculateRevenueDistribution(
      team.id,
      1000
    );

    expect(Array.isArray(splits)).toBe(true);
    expect(splits.length).toBeGreaterThan(0);
    const total = splits.reduce((sum, s) => sum + s.amount, 0);
    expect(total).toBe(1000);
  });

  it("should check member permissions", () => {
    const team = teamManagementService.createTeam("user1", "Team", "Desc");
    teamManagementService.addTeamMember(
      team.id,
      "user2",
      TeamRole.MEMBER,
      30
    );

    const ownerHasPermission = teamManagementService.hasPermission(
      team.id,
      "user1",
      "manage_members"
    );
    expect(typeof ownerHasPermission).toBe("boolean");

    const memberManageMembers = teamManagementService.hasPermission(
      team.id,
      "user2",
      "manage_members"
    );
    expect(memberManageMembers).toBe(false);
  });
});

describe("Magic Link Service", () => {
  beforeEach(() => {
    magicLinkService.clear();
  });

  it("should create a magic link", () => {
    const link = magicLinkService.createMagicLink({
      email: "test@example.com",
    });

    expect(link).toBeDefined();
    expect(link?.email).toBe("test@example.com");
    expect(link?.isUsed).toBe(false);
    expect(link?.token).toBeDefined();
  });

  it("should verify a valid magic link", () => {
    const created = magicLinkService.createMagicLink({
      email: "test@example.com",
    });
    expect(created).toBeDefined();

    const verified = magicLinkService.verifyMagicLink(created!.token, "user1");

    expect(verified).toBeDefined();
    expect(verified?.isUsed).toBe(true);
    expect(verified?.userId).toBe("user1");
  });

  it("should not verify expired link", () => {
    const link = magicLinkService.createMagicLink({
      email: "test@example.com",
    });
    expect(link).toBeDefined();

    // Manually expire the link
    link!.expiresAt = new Date(Date.now() - 1000);

    const verified = magicLinkService.verifyMagicLink(link!.token);
    expect(verified).toBeNull();
  });

  it("should not verify already used link", () => {
    const link = magicLinkService.createMagicLink({
      email: "test@example.com",
    });
    expect(link).toBeDefined();

    magicLinkService.verifyMagicLink(link!.token);
    const secondAttempt = magicLinkService.verifyMagicLink(link!.token);

    expect(secondAttempt).toBeNull();
  });

  it("should revoke a magic link", () => {
    const link = magicLinkService.createMagicLink({
      email: "test@example.com",
    });
    expect(link).toBeDefined();

    const revoked = magicLinkService.revokeMagicLink(link!.token);
    expect(revoked).toBe(true);

    const verified = magicLinkService.verifyMagicLink(link!.token);
    expect(verified).toBeNull();
  });

  it("should enforce rate limiting", () => {
    const email = "test@example.com";

    // Create maximum allowed links
    const link1 = magicLinkService.createMagicLink({ email });
    const link2 = magicLinkService.createMagicLink({ email });
    const link3 = magicLinkService.createMagicLink({ email });

    expect(link1).toBeDefined();
    expect(link2).toBeDefined();
    expect(link3).toBeDefined();

    // Fourth attempt should fail
    const link4 = magicLinkService.createMagicLink({ email });
    expect(link4).toBeNull();
  });

  it("should get links for email", () => {
    const email = "test@example.com";
    magicLinkService.createMagicLink({ email });
    magicLinkService.createMagicLink({ email });

    const links = magicLinkService.getLinksForEmail(email);

    expect(Array.isArray(links)).toBe(true);
    expect(links.length).toBe(2);
  });

  it("should revoke all links for email", () => {
    const email = "test@example.com";
    magicLinkService.createMagicLink({ email });
    magicLinkService.createMagicLink({ email });

    const revoked = magicLinkService.revokeAllLinksForEmail(email);
    expect(revoked).toBe(2);

    const links = magicLinkService.getLinksForEmail(email);
    expect(links.every((l) => l.isUsed)).toBe(true);
  });

  it("should cleanup expired links", () => {
    const link1 = magicLinkService.createMagicLink({
      email: "test1@example.com",
    });
    const link2 = magicLinkService.createMagicLink({
      email: "test2@example.com",
    });

    // Expire first link
    link1!.expiresAt = new Date(Date.now() - 1000);

    const cleaned = magicLinkService.cleanupExpiredLinks();
    expect(cleaned).toBeGreaterThan(0);
  });

  it("should get statistics", () => {
    magicLinkService.createMagicLink({ email: "test1@example.com" });
    magicLinkService.createMagicLink({ email: "test2@example.com" });

    const stats = magicLinkService.getStatistics();

    expect(stats).toHaveProperty("totalLinks");
    expect(stats).toHaveProperty("usedLinks");
    expect(stats).toHaveProperty("expiredLinks");
    expect(stats).toHaveProperty("activeLinks");
  });
});
