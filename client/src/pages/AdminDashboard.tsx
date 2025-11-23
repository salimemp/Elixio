import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Users, TrendingUp, FileText, Settings, Search, Edit2, Trash2, Eye, MoreVertical, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

// Mock data for users
const mockUsers = [
  { id: 1, name: 'Sarah Johnson', email: 'sarah@example.com', role: 'creator', status: 'active', joinDate: '2024-10-15', totalSales: 8500 },
  { id: 2, name: 'Mike Chen', email: 'mike@example.com', role: 'buyer', status: 'active', joinDate: '2024-09-20', totalSpent: 2300 },
  { id: 3, name: 'Emma Davis', email: 'emma@example.com', role: 'creator', status: 'pending', joinDate: '2024-11-10', totalSales: 0 },
];

// Mock data for referrals
const mockReferrals = [
  { id: 1, referrer: 'Sarah Johnson', referred: 'Mike Chen', status: 'active', date: '2024-11-15', commission: 850 },
  { id: 2, referrer: 'James Wilson', referred: 'Emma Davis', status: 'pending', date: '2024-11-20', commission: 0 },
];

// Mock data for documents
const mockDocuments = [
  { id: 1, title: 'Terms of Use', version: '1.0.0', status: 'current', lastUpdated: '2024-11-14', author: 'Legal Team' },
  { id: 2, title: 'Privacy Policy', version: '1.0.0', status: 'current', lastUpdated: '2024-11-14', author: 'Privacy Team' },
];

export default function AdminDashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<typeof mockUsers[0] | null>(null);
  const [showUserDialog, setShowUserDialog] = useState(false);
  const [showDocumentDialog, setShowDocumentDialog] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<typeof mockDocuments[0] | null>(null);
  const [slaMetrics, setSLAMetrics] = useState({ uptime: 99.95, responseTime: 245, errorRate: 0.08, compliance: 99.8 });

  const handleDeleteUser = (id: number) => {
    toast.success('User deleted successfully');
  };

  const handleUpdateUserRole = (id: number, newRole: string) => {
    toast.success(`User role updated to ${newRole}`);
  };

  const handlePublishDocument = (id: number) => {
    toast.success('Document published successfully');
  };

  const handleAcknowledgeAlert = () => {
    toast.success('Alert acknowledged');
  };

  const handleResolveAlert = () => {
    toast.success('Alert resolved');
  };

  const filteredUsers = mockUsers.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-purple-200">Manage users, referrals, analytics, and legal documents</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-300" />
                Total Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">1,247</div>
              <p className="text-xs text-purple-300 mt-1">+12% this month</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-300" />
                Active Referrals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">342</div>
              <p className="text-xs text-purple-300 mt-1">+8% this month</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-300" />
                Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">2</div>
              <p className="text-xs text-purple-300 mt-1">All current</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <Settings className="w-4 h-4 text-pink-300" />
                Pending Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">5</div>
              <p className="text-xs text-purple-300 mt-1">Require attention</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-300" />
                SLA Compliance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">99.8%</div>
              <p className="text-xs text-green-300 mt-1">This month</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-300" />
                Active Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">2</div>
              <p className="text-xs text-yellow-300 mt-1">Require action</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="users" className="w-full">
          <TabsList className="grid w-full grid-cols-6 bg-white/10 border-white/20">
            <TabsTrigger value="users" className="text-purple-200">Users</TabsTrigger>
            <TabsTrigger value="referrals" className="text-purple-200">Referrals</TabsTrigger>
            <TabsTrigger value="analytics" className="text-purple-200">Analytics</TabsTrigger>
            <TabsTrigger value="documents" className="text-purple-200">Documents</TabsTrigger>
            <TabsTrigger value="sla" className="text-purple-200">SLA Monitoring</TabsTrigger>
            <TabsTrigger value="monitoring" className="text-purple-200">Real-time Metrics</TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white">User Management</CardTitle>
                <CardDescription className="text-purple-300">Manage platform users and their roles</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-purple-300" />
                    <Input
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 bg-white/10 border-white/20 text-white"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-3 px-4 text-purple-300 font-semibold">Name</th>
                        <th className="text-left py-3 px-4 text-purple-300 font-semibold">Role</th>
                        <th className="text-center py-3 px-4 text-purple-300 font-semibold">Status</th>
                        <th className="text-right py-3 px-4 text-purple-300 font-semibold">Join Date</th>
                        <th className="text-center py-3 px-4 text-purple-300 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user) => (
                        <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="py-3 px-4">
                            <div>
                              <p className="text-white font-medium">{user.name}</p>
                              <p className="text-xs text-purple-300">{user.email}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <Badge className="bg-purple-600/30 text-purple-300 border-purple-500/50 border">
                              {user.role}
                            </Badge>
                          </td>
                          <td className="text-center py-3 px-4">
                            <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                              user.status === 'active'
                                ? 'bg-green-500/20 text-green-300'
                                : 'bg-yellow-500/20 text-yellow-300'
                            }`}>
                              {user.status}
                            </span>
                          </td>
                          <td className="text-right py-3 px-4 text-purple-300">{user.joinDate}</td>
                          <td className="text-center py-3 px-4">
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-white/20 text-purple-200 hover:bg-white/10"
                              onClick={() => {
                                setSelectedUser(user);
                                setShowUserDialog(true);
                              }}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Referrals Tab */}
          <TabsContent value="referrals" className="space-y-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Referral Monitoring</CardTitle>
                <CardDescription className="text-purple-300">Track and manage referral program activity</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockReferrals.map((referral) => (
                    <div key={referral.id} className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                      <div className="space-y-1">
                        <p className="text-white font-medium">{referral.referrer} → {referral.referred}</p>
                        <p className="text-xs text-purple-300">{referral.date}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-white font-semibold">${referral.commission}</p>
                          <span className={`text-xs font-semibold ${
                            referral.status === 'active' ? 'text-green-300' : 'text-yellow-300'
                          }`}>
                            {referral.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Platform Analytics</CardTitle>
                <CardDescription className="text-purple-300">Key metrics and performance indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <p className="text-purple-300 text-sm font-semibold mb-2">Total Revenue</p>
                    <p className="text-white text-3xl font-bold">$124,500</p>
                    <p className="text-xs text-purple-300 mt-2">+15% from last month</p>
                  </div>

                  <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <p className="text-purple-300 text-sm font-semibold mb-2">Average Order Value</p>
                    <p className="text-white text-3xl font-bold">$245</p>
                    <p className="text-xs text-purple-300 mt-2">Across all transactions</p>
                  </div>

                  <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <p className="text-purple-300 text-sm font-semibold mb-2">Conversion Rate</p>
                    <p className="text-white text-3xl font-bold">3.2%</p>
                    <p className="text-xs text-purple-300 mt-2">Visitors to buyers</p>
                  </div>

                  <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <p className="text-purple-300 text-sm font-semibold mb-2">Customer Lifetime Value</p>
                    <p className="text-white text-3xl font-bold">$1,850</p>
                    <p className="text-xs text-purple-300 mt-2">Average per customer</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* SLA Monitoring Tab */}
          <TabsContent value="sla" className="space-y-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white">SLA Monitoring</CardTitle>
                <CardDescription className="text-purple-300">Service Level Agreement tracking and compliance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <p className="text-purple-300 text-sm font-semibold mb-2">Uptime</p>
                    <p className="text-white text-3xl font-bold">99.95%</p>
                    <p className="text-xs text-green-300 mt-2">Target: 99.9%</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <p className="text-purple-300 text-sm font-semibold mb-2">Response Time (P95)</p>
                    <p className="text-white text-3xl font-bold">245ms</p>
                    <p className="text-xs text-green-300 mt-2">Target: 500ms</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <p className="text-purple-300 text-sm font-semibold mb-2">Error Rate</p>
                    <p className="text-white text-3xl font-bold">0.08%</p>
                    <p className="text-xs text-green-300 mt-2">Target: 0.1%</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <p className="text-purple-300 text-sm font-semibold mb-2">Compliance</p>
                    <p className="text-white text-3xl font-bold">99.8%</p>
                    <p className="text-xs text-green-300 mt-2">This Month</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Real-time Metrics Tab */}
          <TabsContent value="monitoring" className="space-y-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Real-time Metrics</CardTitle>
                <CardDescription className="text-purple-300">Live system performance and alerts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                    <div>
                      <p className="text-white font-medium">High Response Time</p>
                      <p className="text-xs text-purple-300 mt-1">P95 Response Time: 1200ms (threshold: 1000ms)</p>
                    </div>
                    <Badge className="bg-yellow-500/30 text-yellow-300 border-yellow-500/50 border">Warning</Badge>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                    <div>
                      <p className="text-white font-medium">Database Connection Pool</p>
                      <p className="text-xs text-purple-300 mt-1">Usage: 85% (threshold: 80%)</p>
                    </div>
                    <Badge className="bg-yellow-500/30 text-yellow-300 border-yellow-500/50 border">Warning</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents" className="space-y-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Legal Document Management</CardTitle>
                <CardDescription className="text-purple-300">Manage and version control legal documents</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockDocuments.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                      <div className="space-y-1 flex-1">
                        <p className="text-white font-medium">{doc.title}</p>
                        <p className="text-xs text-purple-300">Version {doc.version} • Updated {doc.lastUpdated} • By {doc.author}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`${
                          doc.status === 'current'
                            ? 'bg-green-500/30 text-green-300 border-green-500/50'
                            : 'bg-gray-500/30 text-gray-300 border-gray-500/50'
                        } border`}>
                          {doc.status}
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-white/20 text-purple-200 hover:bg-white/10"
                          onClick={() => {
                            setSelectedDocument(doc);
                            setShowDocumentDialog(true);
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* User Actions Dialog */}
      <Dialog open={showUserDialog} onOpenChange={setShowUserDialog}>
        <DialogContent className="bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 border-white/20">
          <DialogHeader>
            <DialogTitle className="text-white">User Actions</DialogTitle>
            <DialogDescription className="text-purple-300">
              Manage user: {selectedUser?.name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <Button
              onClick={() => handleUpdateUserRole(selectedUser?.id || 0, 'admin')}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
            >
              Promote to Admin
            </Button>
            <Button
              onClick={() => handleDeleteUser(selectedUser?.id || 0)}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              Delete User
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowUserDialog(false)}
              className="w-full border-white/20 text-purple-200 hover:bg-white/10"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Document Management Dialog */}
      <Dialog open={showDocumentDialog} onOpenChange={setShowDocumentDialog}>
        <DialogContent className="bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 border-white/20">
          <DialogHeader>
            <DialogTitle className="text-white">Document Management</DialogTitle>
            <DialogDescription className="text-purple-300">
              Manage: {selectedDocument?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <Button
              onClick={() => handlePublishDocument(selectedDocument?.id || 0)}
              className="w-full bg-green-600 hover:bg-green-700 text-white"
            >
              Publish New Version
            </Button>
            <Button
              variant="outline"
              className="w-full border-white/20 text-purple-200 hover:bg-white/10"
            >
              View History
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowDocumentDialog(false)}
              className="w-full border-white/20 text-purple-200 hover:bg-white/10"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
