/**
 * Team Invitations Service
 * Manages team member invitations with email notifications
 */

import crypto from "crypto";

export interface TeamInvitation {
  id: string;
  teamId: string;
  invitedEmail: string;
  invitedByUserId: string;
  invitedByName: string;
  role: "member" | "manager";
  status: "pending" | "accepted" | "declined" | "expired";
  token: string;
  expiresAt: Date;
  acceptedAt?: Date;
  createdAt: Date;
}

export interface InvitationStats {
  totalInvitations: number;
  pendingInvitations: number;
  acceptedInvitations: number;
  declinedInvitations: number;
  expiredInvitations: number;
}

class TeamInvitationService {
  private invitations: Map<string, TeamInvitation> = new Map();
  private emailInvitations: Map<string, string[]> = new Map(); // email -> invitation IDs

  /**
   * Create a new team invitation
   */
  createInvitation(
    teamId: string,
    invitedEmail: string,
    invitedByUserId: string,
    invitedByName: string,
    role: "member" | "manager" = "member"
  ): TeamInvitation | null {
    // Validate email
    if (!this.isValidEmail(invitedEmail)) {
      console.error("[Team Invitations] Invalid email:", invitedEmail);
      return null;
    }

    // Check if invitation already exists and is pending
    const existingInvitations = this.emailInvitations.get(invitedEmail) || [];
    const hasPendingInvitation = existingInvitations.some((id) => {
      const inv = this.invitations.get(id);
      return inv && inv.teamId === teamId && inv.status === "pending";
    });

    if (hasPendingInvitation) {
      console.error(
        "[Team Invitations] Pending invitation already exists for:",
        invitedEmail
      );
      return null;
    }

    const id = crypto.randomUUID();
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const invitation: TeamInvitation = {
      id,
      teamId,
      invitedEmail,
      invitedByUserId,
      invitedByName,
      role,
      status: "pending",
      token,
      expiresAt,
      createdAt: new Date(),
    };

    this.invitations.set(id, invitation);

    // Track by email
    if (!this.emailInvitations.has(invitedEmail)) {
      this.emailInvitations.set(invitedEmail, []);
    }
    this.emailInvitations.get(invitedEmail)!.push(id);

    console.log(
      `[Team Invitations] Created invitation for ${invitedEmail} to team ${teamId}`
    );

    return invitation;
  }

  /**
   * Accept a team invitation
   */
  acceptInvitation(token: string, userId: string): TeamInvitation | null {
    const invitation = Array.from(this.invitations.values()).find(
      (inv) => inv.token === token
    );

    if (!invitation) {
      console.error("[Team Invitations] Invitation not found");
      return null;
    }

    if (invitation.status !== "pending") {
      console.error(
        "[Team Invitations] Invitation is not pending:",
        invitation.status
      );
      return null;
    }

    if (new Date() > invitation.expiresAt) {
      invitation.status = "expired";
      console.error("[Team Invitations] Invitation has expired");
      return null;
    }

    invitation.status = "accepted";
    invitation.acceptedAt = new Date();

    console.log(
      `[Team Invitations] Accepted invitation for ${invitation.invitedEmail}`
    );

    return invitation;
  }

  /**
   * Decline a team invitation
   */
  declineInvitation(token: string): TeamInvitation | null {
    const invitation = Array.from(this.invitations.values()).find(
      (inv) => inv.token === token
    );

    if (!invitation) {
      console.error("[Team Invitations] Invitation not found");
      return null;
    }

    if (invitation.status !== "pending") {
      console.error(
        "[Team Invitations] Invitation is not pending:",
        invitation.status
      );
      return null;
    }

    invitation.status = "declined";

    console.log(
      `[Team Invitations] Declined invitation for ${invitation.invitedEmail}`
    );

    return invitation;
  }

  /**
   * Get invitations for a team
   */
  getTeamInvitations(teamId: string): TeamInvitation[] {
    return Array.from(this.invitations.values()).filter(
      (inv) => inv.teamId === teamId
    );
  }

  /**
   * Get pending invitations for a team
   */
  getPendingInvitations(teamId: string): TeamInvitation[] {
    return Array.from(this.invitations.values()).filter(
      (inv) => inv.teamId === teamId && inv.status === "pending"
    );
  }

  /**
   * Get invitations for an email
   */
  getInvitationsForEmail(email: string): TeamInvitation[] {
    const invitationIds = this.emailInvitations.get(email) || [];
    return invitationIds
      .map((id) => this.invitations.get(id))
      .filter((inv) => inv !== undefined) as TeamInvitation[];
  }

  /**
   * Resend an invitation
   */
  resendInvitation(invitationId: string): TeamInvitation | null {
    const invitation = this.invitations.get(invitationId);

    if (!invitation) {
      console.error("[Team Invitations] Invitation not found");
      return null;
    }

    if (invitation.status !== "pending") {
      console.error(
        "[Team Invitations] Can only resend pending invitations"
      );
      return null;
    }

    // Generate new token and extend expiration
    invitation.token = crypto.randomBytes(32).toString("hex");
    invitation.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    console.log(
      `[Team Invitations] Resent invitation for ${invitation.invitedEmail}`
    );

    return invitation;
  }

  /**
   * Cancel an invitation
   */
  cancelInvitation(invitationId: string): boolean {
    const invitation = this.invitations.get(invitationId);

    if (!invitation) {
      console.error("[Team Invitations] Invitation not found");
      return false;
    }

    if (invitation.status !== "pending") {
      console.error(
        "[Team Invitations] Can only cancel pending invitations"
      );
      return false;
    }

    // Remove from email tracking
    const emailInvitations = this.emailInvitations.get(invitation.invitedEmail);
    if (emailInvitations) {
      const index = emailInvitations.indexOf(invitationId);
      if (index > -1) {
        emailInvitations.splice(index, 1);
      }
    }

    // Remove invitation
    this.invitations.delete(invitationId);

    console.log(
      `[Team Invitations] Cancelled invitation for ${invitation.invitedEmail}`
    );

    return true;
  }

  /**
   * Cleanup expired invitations
   */
  cleanupExpiredInvitations(): number {
    let cleaned = 0;
    const now = new Date();

    const entries = Array.from(this.invitations.entries());
    for (const [id, invitation] of entries) {
      if (
        invitation.status === "pending" &&
        now > invitation.expiresAt
      ) {
        invitation.status = "expired";
        cleaned++;
      }
    }

    console.log(`[Team Invitations] Cleaned up ${cleaned} expired invitations`);
    return cleaned;
  }

  /**
   * Get invitation statistics
   */
  getStatistics(): InvitationStats {
    const invitations = Array.from(this.invitations.values());

    return {
      totalInvitations: invitations.length,
      pendingInvitations: invitations.filter((i) => i.status === "pending").length,
      acceptedInvitations: invitations.filter((i) => i.status === "accepted").length,
      declinedInvitations: invitations.filter((i) => i.status === "declined").length,
      expiredInvitations: invitations.filter((i) => i.status === "expired").length,
    };
  }

  /**
   * Validate email format
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Clear all invitations (for testing)
   */
  clear(): void {
    this.invitations.clear();
    this.emailInvitations.clear();
  }
}

export const teamInvitationService = new TeamInvitationService();
