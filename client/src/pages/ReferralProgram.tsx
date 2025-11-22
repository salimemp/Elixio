import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Copy, Share2, TrendingUp, Users, DollarSign, Gift, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

// Mock data
const referralStats = {
  totalReferrals: 24,
  activeReferrals: 18,
  totalEarnings: 4850,
  pendingCommissions: 1200,
  commissionRate: 10,
};

const referralsList = [
  {
    id: 1,
    name: 'Sarah Johnson',
    email: 'sarah@example.com',
    status: 'active',
    joinDate: '2024-10-15',
    referralCode: 'SARAH2024',
    totalSales: 8500,
    commissionEarned: 850,
    commissionPending: 0,
  },
  {
    id: 2,
    name: 'Mike Chen',
    email: 'mike@example.com',
    status: 'active',
    joinDate: '2024-09-20',
    referralCode: 'MIKE2024',
    totalSales: 12300,
    commissionEarned: 1230,
    commissionPending: 200,
  },
  {
    id: 3,
    name: 'Emma Davis',
    email: 'emma@example.com',
    status: 'pending',
    joinDate: '2024-11-10',
    referralCode: 'EMMA2024',
    totalSales: 0,
    commissionEarned: 0,
    commissionPending: 0,
  },
  {
    id: 4,
    name: 'James Wilson',
    email: 'james@example.com',
    status: 'active',
    joinDate: '2024-08-05',
    referralCode: 'JAMES2024',
    totalSales: 15600,
    commissionEarned: 1560,
    commissionPending: 1000,
  },
];

const commissionHistory = [
  {
    id: 1,
    referrerName: 'Sarah Johnson',
    purchaseAmount: 4500,
    commission: 450,
    status: 'paid',
    date: '2024-11-15',
  },
  {
    id: 2,
    referrerName: 'Mike Chen',
    purchaseAmount: 2300,
    commission: 230,
    status: 'paid',
    date: '2024-11-14',
  },
  {
    id: 3,
    referrerName: 'James Wilson',
    purchaseAmount: 5000,
    commission: 500,
    status: 'pending',
    date: '2024-11-20',
  },
  {
    id: 4,
    referrerName: 'Sarah Johnson',
    purchaseAmount: 2000,
    commission: 200,
    status: 'pending',
    date: '2024-11-21',
  },
];

export default function ReferralProgram() {
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [myReferralCode] = useState('CREATOR2024');
  const [loading, setLoading] = useState(false);

  const referralLink = `https://elixio.com/join?ref=${myReferralCode}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success('Referral link copied to clipboard');
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(myReferralCode);
    toast.success('Referral code copied to clipboard');
  };

  const handleSendInvite = async () => {
    if (!inviteEmail) {
      toast.error('Please enter an email address');
      return;
    }

    setLoading(true);
    try {
      // In a real app, this would call your backend
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success(`Invitation sent to ${inviteEmail}`);
      setInviteEmail('');
      setShowInviteDialog(false);
    } catch (error) {
      toast.error('Failed to send invitation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white">Referral Program</h1>
          <p className="text-purple-200">Earn commissions by referring other creators to Elixio</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-300" />
                Total Referrals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{referralStats.totalReferrals}</div>
              <p className="text-xs text-purple-300 mt-1">{referralStats.activeReferrals} active</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-green-300" />
                Total Earnings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">${referralStats.totalEarnings.toLocaleString()}</div>
              <p className="text-xs text-purple-300 mt-1">All time</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <Gift className="w-4 h-4 text-yellow-300" />
                Pending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">${referralStats.pendingCommissions}</div>
              <p className="text-xs text-purple-300 mt-1">Next payout</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-300" />
                Commission Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{referralStats.commissionRate}%</div>
              <p className="text-xs text-purple-300 mt-1">Per referral</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <Share2 className="w-4 h-4 text-pink-300" />
                Share
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                onClick={handleCopyLink}
                size="sm"
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Copy className="w-3 h-3 mr-1" />
                Copy Link
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Referral Link Section */}
        <Card className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Share2 className="w-5 h-5 text-purple-300" />
              Your Referral Link
            </CardTitle>
            <CardDescription className="text-purple-300">
              Share this link with other creators to earn commissions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={referralLink}
                readOnly
                className="bg-white/10 border-white/20 text-white"
              />
              <Button
                onClick={handleCopyLink}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <p className="text-sm text-purple-300 mb-2">Referral Code</p>
                <div className="flex gap-2">
                  <Input
                    value={myReferralCode}
                    readOnly
                    className="bg-white/10 border-white/20 text-white font-mono"
                  />
                  <Button
                    onClick={handleCopyCode}
                    variant="outline"
                    className="border-white/20 text-purple-200 hover:bg-white/10"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <Button
                onClick={() => setShowInviteDialog(true)}
                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white h-full"
              >
                <Gift className="w-4 h-4 mr-2" />
                Send Invitations
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="referrals" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-white/10 border-white/20">
            <TabsTrigger value="referrals" className="text-purple-200">
              Referrals
            </TabsTrigger>
            <TabsTrigger value="commissions" className="text-purple-200">
              Commission History
            </TabsTrigger>
          </TabsList>

          {/* Referrals Tab */}
          <TabsContent value="referrals" className="space-y-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Your Referrals</CardTitle>
                <CardDescription className="text-purple-300">
                  Manage and track your referrals
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-3 px-4 text-purple-300 font-semibold">Creator</th>
                        <th className="text-center py-3 px-4 text-purple-300 font-semibold">Status</th>
                        <th className="text-right py-3 px-4 text-purple-300 font-semibold">Total Sales</th>
                        <th className="text-right py-3 px-4 text-purple-300 font-semibold">Earned</th>
                        <th className="text-right py-3 px-4 text-purple-300 font-semibold">Pending</th>
                      </tr>
                    </thead>
                    <tbody>
                      {referralsList.map((referral) => (
                        <tr key={referral.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="py-3 px-4">
                            <div>
                              <p className="text-white font-medium">{referral.name}</p>
                              <p className="text-xs text-purple-300">{referral.email}</p>
                            </div>
                          </td>
                          <td className="text-center py-3 px-4">
                            <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                              referral.status === 'active'
                                ? 'bg-green-500/20 text-green-300'
                                : 'bg-yellow-500/20 text-yellow-300'
                            }`}>
                              {referral.status.charAt(0).toUpperCase() + referral.status.slice(1)}
                            </span>
                          </td>
                          <td className="text-right py-3 px-4 text-white">${referral.totalSales.toLocaleString()}</td>
                          <td className="text-right py-3 px-4 text-green-300 font-semibold">${referral.commissionEarned.toLocaleString()}</td>
                          <td className="text-right py-3 px-4 text-yellow-300">${referral.commissionPending.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Commission History Tab */}
          <TabsContent value="commissions" className="space-y-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Commission History</CardTitle>
                <CardDescription className="text-purple-300">
                  Track all your referral commissions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {commissionHistory.map((commission) => (
                    <div key={commission.id} className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                      <div className="space-y-1">
                        <p className="text-white font-medium">{commission.referrerName}</p>
                        <p className="text-xs text-purple-300">Purchase: ${commission.purchaseAmount.toLocaleString()}</p>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-white font-semibold">${commission.commission.toLocaleString()}</p>
                          <p className="text-xs text-purple-300">{commission.date}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          {commission.status === 'paid' ? (
                            <>
                              <CheckCircle2 className="w-5 h-5 text-green-400" />
                              <span className="text-xs text-green-300 font-semibold">Paid</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-5 h-5 text-yellow-400" />
                              <span className="text-xs text-yellow-300 font-semibold">Pending</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Program Info */}
        <Card className="bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle className="text-white">How It Works</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-600/30 text-purple-300 font-bold">1</div>
                <h4 className="text-white font-semibold">Share Your Link</h4>
                <p className="text-sm text-purple-200">Share your unique referral link with other creators</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-600/30 text-purple-300 font-bold">2</div>
                <h4 className="text-white font-semibold">They Join</h4>
                <p className="text-sm text-purple-200">When creators sign up using your link, they become your referrals</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-600/30 text-purple-300 font-bold">3</div>
                <h4 className="text-white font-semibold">Earn Commission</h4>
                <p className="text-sm text-purple-200">Earn 10% commission on all their sales for life</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Invite Dialog */}
      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent className="bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 border-white/20">
          <DialogHeader>
            <DialogTitle className="text-white">Send Referral Invitations</DialogTitle>
            <DialogDescription className="text-purple-300">
              Invite creators by email to join your referral network
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-white text-sm font-medium">Email Address</label>
              <Input
                placeholder="creator@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="bg-white/10 border-white/20 text-white"
              />
            </div>

            <Card className="bg-blue-500/20 border-blue-500/30">
              <CardContent className="pt-6 flex gap-3">
                <AlertCircle className="w-5 h-5 text-blue-300 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-200">
                  They'll receive an email with your referral link and can start earning commissions right away.
                </p>
              </CardContent>
            </Card>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowInviteDialog(false)}
              className="border-white/20 text-purple-200 hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSendInvite}
              disabled={loading}
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
            >
              Send Invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
