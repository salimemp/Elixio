import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { productDiscoveryService } from "../product-discovery";
import { teamManagementService } from "../team-management";
import { teamInvitationService } from "../team-invitations";

export const trendingRouter = router({
  // Get trending products
  getTrendingProducts: publicProcedure
    .input(
      z.object({
        category: z.string().optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(({ input }) => {
      const products = productDiscoveryService.getTrendingProducts(input.category as string | undefined);
      return {
        products: products.slice(input.offset, input.offset + input.limit),
        total: products.length,
        hasMore: input.offset + input.limit < products.length,
      };
    }),

  // Get product discovery homepage
  getHomepageDiscovery: publicProcedure
    .input(
      z.object({
        userId: z.string().optional(),
        preferredCategory: z.string().optional(),
      })
    )
    .query(({ input }) => {
      return productDiscoveryService.getHomepagePersonalization(
        (input.userId || "anonymous") as string,
        (input.preferredCategory || "all") as string
      );
    }),

  // Get social proof data
  getSocialProof: publicProcedure.query(() => {
    return productDiscoveryService.getSocialProof();
  }),
});

export const teamRouter = router({
  // Get user's teams
  getMyTeams: protectedProcedure.query(({ ctx }) => {
    // In production, this would query the database
    return {
      teams: [],
      message: "Teams feature coming soon",
    };
  }),

  // Create a new team
  createTeam: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(100),
        description: z.string().max(500).optional(),
      })
    )
    .mutation(({ ctx, input }) => {
      const team = teamManagementService.createTeam(
        ctx.user.id as unknown as string,
        input.name as unknown as string,
        (input.description || "") as unknown as string
      );

      if (!team) {
        throw new Error("Failed to create team");
      }

      return {
        success: true,
        team,
      };
    }),

  // Get team details
  getTeam: protectedProcedure
    .input(z.object({ teamId: z.string() }))
    .query(({ input }) => {
      const team = teamManagementService.getTeam(input.teamId as string);

      if (!team) {
        throw new Error("Team not found");
      }

      return team;
    }),

  // Add team member
  addTeamMember: protectedProcedure
    .input(
      z.object({
        teamId: z.string(),
        userId: z.string(),
        role: z.enum(["member", "manager", "owner"]),
        revenueSplit: z.number().min(0).max(100).optional(),
      })
    )
    .mutation(({ input }) => {
      const success = teamManagementService.addTeamMember(
        input.teamId,
        input.userId,
        input.role as any,
        input.revenueSplit || 0
      );

      if (!success) {
        throw new Error("Failed to add team member");
      }

      return { success: true };
    }),

  // Update member role
  updateMemberRole: protectedProcedure
    .input(
      z.object({
        teamId: z.string(),
        memberId: z.string(),
        role: z.enum(["member", "manager", "owner"]),
      })
    )
    .mutation(({ input }) => {
      const success = teamManagementService.updateMemberRole(
        input.teamId,
        input.memberId,
        input.role as any
      );

      if (!success) {
        throw new Error("Failed to update member role");
      }

      return { success: true };
    }),

  // Update revenue split
  updateRevenueSplit: protectedProcedure
    .input(
      z.object({
        teamId: z.string(),
        memberId: z.string(),
        split: z.number().min(0).max(100),
      })
    )
    .mutation(({ input }) => {
      const success = teamManagementService.updateRevenueSplit(
        input.teamId,
        input.memberId,
        input.split
      );

      if (!success) {
        throw new Error("Failed to update revenue split");
      }

      return { success: true };
    }),

  // Remove team member
  removeTeamMember: protectedProcedure
    .input(
      z.object({
        teamId: z.string(),
        memberId: z.string(),
      })
    )
    .mutation(({ input }) => {
      const success = teamManagementService.removeMember(
        input.teamId,
        input.memberId
      );

      if (!success) {
        throw new Error("Failed to remove team member");
      }

      return { success: true };
    }),

  // Calculate revenue distribution
  calculateRevenueDistribution: protectedProcedure
    .input(
      z.object({
        teamId: z.string(),
        totalRevenue: z.number(),
      })
    )
    .query(({ input }) => {
      return teamManagementService.calculateRevenueDistribution(
        input.teamId as string,
        input.totalRevenue as number
      );
    }),
});

export const invitationRouter = router({
  // Send team invitation
  sendInvitation: protectedProcedure
    .input(
      z.object({
        teamId: z.string(),
        email: z.string().email(),
        role: z.enum(["member", "manager"]),
      })
    )
    .mutation(({ ctx, input }) => {
      const invitation = teamInvitationService.createInvitation(
        input.teamId as unknown as string,
        input.email as unknown as string,
        ctx.user.id as unknown as string,
        (ctx.user.name || "Team Owner") as unknown as string,
        input.role as "member" | "manager"
      );

      if (!invitation) {
        throw new Error("Failed to create invitation");
      }

      // TODO: Send invitation email
      return {
        success: true,
        invitation,
      };
    }),

  // Get team invitations
  getTeamInvitations: protectedProcedure
    .input(z.object({ teamId: z.string() }))
    .query(({ input }) => {
      return teamInvitationService.getTeamInvitations(input.teamId as string);
    }),

  // Get pending invitations
  getPendingInvitations: protectedProcedure
    .input(z.object({ teamId: z.string() }))
    .query(({ input }) => {
      return teamInvitationService.getPendingInvitations(input.teamId as string);
    }),

  // Accept invitation
  acceptInvitation: publicProcedure
    .input(
      z.object({
        token: z.string(),
        userId: z.string(),
      })
    )
    .mutation(({ input }) => {
      const invitation = teamInvitationService.acceptInvitation(
        input.token,
        input.userId as string
      );

      if (!invitation) {
        throw new Error("Failed to accept invitation");
      }

      return {
        success: true,
        invitation,
      };
    }),

  // Decline invitation
  declineInvitation: publicProcedure
    .input(z.object({ token: z.string() }))
    .mutation(({ input }) => {
      const invitation = teamInvitationService.declineInvitation(input.token as string);

      if (!invitation) {
        throw new Error("Failed to decline invitation");
      }

      return {
        success: true,
        invitation,
      };
    }),

  // Resend invitation
  resendInvitation: protectedProcedure
    .input(z.object({ invitationId: z.string() }))
    .mutation(({ input }) => {
      const invitation = teamInvitationService.resendInvitation(
        input.invitationId as string
      );

      if (!invitation) {
        throw new Error("Failed to resend invitation");
      }

      return {
        success: true,
        invitation,
      };
    }),

  // Cancel invitation
  cancelInvitation: protectedProcedure
    .input(z.object({ invitationId: z.string() }))
    .mutation(({ input }) => {
      const success = teamInvitationService.cancelInvitation(
        input.invitationId as string
      );

      if (!success) {
        throw new Error("Failed to cancel invitation");
      }

      return { success: true };
    }),

  // Get invitation statistics
  getStatistics: protectedProcedure.query(() => {
    return teamInvitationService.getStatistics();
  }),
});
