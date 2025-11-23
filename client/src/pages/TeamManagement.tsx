import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Users,
  Mail,
  UserPlus,
  Trash2,
  Shield,
  Copy,
  Check,
  AlertCircle,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "owner" | "manager" | "member";
  joinedAt: string;
  revenueSplit: number;
  status: "active" | "inactive";
}

interface TeamInvitation {
  id: string;
  email: string;
  role: "manager" | "member";
  status: "pending" | "accepted" | "declined";
  invitedAt: string;
  expiresAt: string;
  inviteLink?: string;
}

// Mock data - in production, this would come from tRPC
const MOCK_TEAM_MEMBERS: TeamMember[] = [
  {
    id: "user1",
    name: "You",
    email: "creator@example.com",
    role: "owner",
    joinedAt: "2024-01-15",
    revenueSplit: 100,
    status: "active",
  },
  {
    id: "user2",
    name: "Sarah Designer",
    email: "sarah@example.com",
    role: "manager",
    joinedAt: "2024-02-20",
    revenueSplit: 30,
    status: "active",
  },
  {
    id: "user3",
    name: "Mike Developer",
    email: "mike@example.com",
    role: "member",
    joinedAt: "2024-03-10",
    revenueSplit: 20,
    status: "active",
  },
];

const MOCK_INVITATIONS: TeamInvitation[] = [
  {
    id: "inv1",
    email: "john@example.com",
    role: "member",
    status: "pending",
    invitedAt: "2024-11-20",
    expiresAt: "2024-11-27",
    inviteLink: "https://elixio.app/invite/abc123xyz",
  },
];

const ROLE_PERMISSIONS: Record<string, string[]> = {
  owner: [
    "manage_members",
    "manage_products",
    "manage_revenue",
    "manage_settings",
    "invite_members",
  ],
  manager: ["manage_products", "manage_revenue", "invite_members"],
  member: ["manage_products"],
};

const ROLE_DESCRIPTIONS: Record<string, string> = {
  owner: "Full control over team and products",
  manager: "Can manage products and invite members",
  member: "Can manage assigned products",
};

export default function TeamManagement() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [members, setMembers] = useState<TeamMember[]>(MOCK_TEAM_MEMBERS);
  const [invitations, setInvitations] = useState<TeamInvitation[]>(MOCK_INVITATIONS);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"member" | "manager">("member");
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  const handleInviteMember = () => {
    if (!inviteEmail.trim()) {
      toast.error(t("team.emailRequired", "Please enter an email address"));
      return;
    }

    if (!inviteEmail.includes("@")) {
      toast.error(t("team.invalidEmail", "Please enter a valid email"));
      return;
    }

    // Check if already invited or member
    if (members.some((m) => m.email === inviteEmail)) {
      toast.error(t("team.alreadyMember", "User is already a team member"));
      return;
    }

    if (invitations.some((i) => i.email === inviteEmail && i.status === "pending")) {
      toast.error(t("team.alreadyInvited", "User has already been invited"));
      return;
    }

    const newInvitation: TeamInvitation = {
      id: `inv${Date.now()}`,
      email: inviteEmail,
      role: inviteRole,
      status: "pending",
      invitedAt: new Date().toISOString().split("T")[0],
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      inviteLink: `https://elixio.app/invite/${Math.random().toString(36).substr(2, 9)}`,
    };

    setInvitations([...invitations, newInvitation]);
    setInviteEmail("");
    setInviteRole("member");
    toast.success(t("team.inviteSent", "Invitation sent successfully"));
  };

  const handleCopyInviteLink = (link: string) => {
    navigator.clipboard.writeText(link);
    setCopiedLink(link);
    toast.success(t("team.linkCopied", "Invite link copied to clipboard"));
    setTimeout(() => setCopiedLink(null), 2000);
  };

  const handleRemoveMember = (memberId: string) => {
    if (memberId === "user1") {
      toast.error(t("team.cannotRemoveYourself", "You cannot remove yourself"));
      return;
    }

    setMembers(members.filter((m) => m.id !== memberId));
    toast.success(t("team.memberRemoved", "Member removed from team"));
  };

  const handleCancelInvitation = (invitationId: string) => {
    setInvitations(invitations.filter((i) => i.id !== invitationId));
    toast.success(t("team.invitationCancelled", "Invitation cancelled"));
  };

  const handleUpdateRole = (memberId: string, newRole: "owner" | "manager" | "member") => {
    if (memberId === "user1") {
      toast.error(t("team.cannotChangeOwnRole", "You cannot change your own role"));
      return;
    }

    setMembers(
      members.map((m) =>
        m.id === memberId ? { ...m, role: newRole } : m
      )
    );
    toast.success(t("team.roleUpdated", "Member role updated"));
  };

  const ownerCount = members.filter((m) => m.role === "owner").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-8 h-8 text-purple-400" />
            <h1 className="text-4xl font-bold text-white">
              {t("team.title", "Team Management")}
            </h1>
          </div>
          <p className="text-gray-300">
            {t(
              "team.subtitle",
              "Manage team members, invitations, and revenue splits"
            )}
          </p>
        </div>

        {/* Invite Section */}
        <Card className="bg-white/10 border-white/20 backdrop-blur-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-purple-400" />
            {t("team.inviteMembers", "Invite Team Members")}
          </h2>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                type="email"
                placeholder={t("team.emailPlaceholder", "Enter email address")}
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              />

              <Select value={inviteRole} onValueChange={(value) => setInviteRole(value as "member" | "manager")}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/20">
                  <SelectItem value="member">{t("team.roleMember", "Member")}</SelectItem>
                  <SelectItem value="manager">{t("team.roleManager", "Manager")}</SelectItem>
                </SelectContent>
              </Select>

              <Button
                onClick={handleInviteMember}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
              >
                {t("team.sendInvite", "Send Invite")}
              </Button>
            </div>

            {/* Role Info */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 text-sm text-blue-200">
              <p className="font-semibold mb-2">{t("team.roleInfo", "Role Information")}:</p>
              <p><strong>{t("team.roleMember", "Member")}:</strong> {ROLE_DESCRIPTIONS.member}</p>
              <p><strong>{t("team.roleManager", "Manager")}:</strong> {ROLE_DESCRIPTIONS.manager}</p>
            </div>
          </div>
        </Card>

        {/* Pending Invitations */}
        {invitations.length > 0 && (
          <Card className="bg-white/10 border-white/20 backdrop-blur-md p-6 mb-8">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 text-blue-400" />
              {t("team.pendingInvitations", "Pending Invitations")} ({invitations.filter((i) => i.status === "pending").length})
            </h2>

            <div className="space-y-3">
              {invitations.map((invitation) => (
                <div
                  key={invitation.id}
                  className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="text-white font-medium">{invitation.email}</p>
                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-400">
                      <Badge variant="outline" className="border-purple-500/50 text-purple-300">
                        {invitation.role}
                      </Badge>
                      <span>
                        {t("team.expiresOn", "Expires")}: {invitation.expiresAt}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-blue-500/50 text-blue-300 hover:bg-blue-500/10"
                      onClick={() => handleCopyInviteLink(invitation.inviteLink!)}
                    >
                      {copiedLink === invitation.inviteLink ? (
                        <>
                          <Check className="w-4 h-4 mr-1" />
                          {t("team.copied", "Copied")}
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 mr-1" />
                          {t("team.copyLink", "Copy Link")}
                        </>
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-400 hover:bg-red-500/10"
                      onClick={() => handleCancelInvitation(invitation.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Team Members */}
        <Card className="bg-white/10 border-white/20 backdrop-blur-md p-6">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-green-400" />
            {t("team.teamMembers", "Team Members")} ({members.length})
          </h2>

          <div className="space-y-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-lg"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-semibold">
                      {member.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-white font-medium">{member.name}</p>
                      <p className="text-sm text-gray-400">{member.email}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Revenue Split */}
                  <div className="text-right">
                    <p className="text-sm text-gray-400">
                      {t("team.revenueSplit", "Revenue Split")}
                    </p>
                    <p className="text-lg font-semibold text-purple-300">
                      {member.revenueSplit}%
                    </p>
                  </div>

                  {/* Role */}
                  {member.id === "user1" ? (
                    <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                      <Shield className="w-3 h-3 mr-1" />
                      {member.role.toUpperCase()}
                    </Badge>
                  ) : (
                    <Select
                      value={member.role}
                      onValueChange={(value) =>
                        handleUpdateRole(member.id, value as "owner" | "manager" | "member")
                      }
                    >
                      <SelectTrigger className="w-32 bg-white/10 border-white/20 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-white/20">
                        <SelectItem value="member">{t("team.roleMember", "Member")}</SelectItem>
                        <SelectItem value="manager">{t("team.roleManager", "Manager")}</SelectItem>
                        {ownerCount > 1 && (
                          <SelectItem value="owner">{t("team.roleOwner", "Owner")}</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  )}

                  {/* Remove Button */}
                  {member.id !== "user1" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-400 hover:bg-red-500/10"
                      onClick={() => handleRemoveMember(member.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Info Box */}
          <div className="mt-6 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-yellow-200">
              <p className="font-semibold mb-1">{t("team.note", "Note")}:</p>
              <p>
                {t(
                  "team.revenueSplitNote",
                  "Revenue splits are calculated from total team revenue. Ensure all splits do not exceed 100%."
                )}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
