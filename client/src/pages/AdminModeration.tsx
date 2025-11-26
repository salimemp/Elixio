import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, XCircle, Clock, Eye, Trash2, Ban, CheckCheck } from 'lucide-react';

/**
 * Admin Moderation Dashboard
 * Manage flagged content, user accounts, and platform health
 */

interface FlaggedContent {
  id: string;
  type: 'product' | 'review' | 'comment' | 'message';
  title: string;
  content: string;
  reporter: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  flagCount: number;
}

interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'creator' | 'admin';
  status: 'active' | 'suspended' | 'banned';
  violations: number;
  joinedAt: string;
  lastActive: string;
}

interface PlatformMetrics {
  totalUsers: number;
  activeCreators: number;
  flaggedContent: number;
  suspendedAccounts: number;
  bannedAccounts: number;
  avgResponseTime: number;
  systemHealth: number;
}

export default function AdminModeration() {
  const [activeTab, setActiveTab] = useState('overview');
  const [flaggedContent, setFlaggedContent] = useState<FlaggedContent[]>([
    {
      id: '1',
      type: 'product',
      title: 'Suspicious Product Listing',
      content: 'Product appears to be counterfeit...',
      reporter: 'user123',
      reason: 'Counterfeit/Fake',
      status: 'pending',
      createdAt: '2024-11-26T10:30:00Z',
      flagCount: 3,
    },
    {
      id: '2',
      type: 'review',
      title: 'Inappropriate Review',
      content: 'This review contains offensive language...',
      reporter: 'user456',
      reason: 'Offensive Content',
      status: 'pending',
      createdAt: '2024-11-26T09:15:00Z',
      flagCount: 2,
    },
  ]);

  const [users, setUsers] = useState<UserAccount[]>([
    {
      id: 'user1',
      name: 'John Doe',
      email: 'john@example.com',
      role: 'creator',
      status: 'active',
      violations: 0,
      joinedAt: '2024-01-15',
      lastActive: '2024-11-26',
    },
    {
      id: 'user2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      role: 'user',
      status: 'suspended',
      violations: 2,
      joinedAt: '2024-03-20',
      lastActive: '2024-11-20',
    },
  ]);

  const [metrics, setMetrics] = useState<PlatformMetrics>({
    totalUsers: 15234,
    activeCreators: 3421,
    flaggedContent: 47,
    suspendedAccounts: 12,
    bannedAccounts: 3,
    avgResponseTime: 245,
    systemHealth: 98,
  });

  const [searchQuery, setSearchQuery] = useState('');

  const approveFlaggedContent = (id: string) => {
    setFlaggedContent((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'approved' } : item
      )
    );
  };

  const rejectFlaggedContent = (id: string) => {
    setFlaggedContent((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'rejected' } : item
      )
    );
  };

  const suspendUser = (id: string) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id ? { ...user, status: 'suspended' } : user
      )
    );
  };

  const banUser = (id: string) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id ? { ...user, status: 'banned' } : user
      )
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'suspended':
        return 'bg-orange-100 text-orange-800';
      case 'banned':
        return 'bg-red-100 text-red-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Moderation Dashboard</h1>
          <p className="text-gray-600">Manage flagged content, user accounts, and monitor platform health</p>
        </div>

        {/* Metrics Overview */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Users</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{metrics.totalUsers.toLocaleString()}</div>
                <p className="text-xs text-gray-500 mt-1">+234 this month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Active Creators</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{metrics.activeCreators.toLocaleString()}</div>
                <p className="text-xs text-gray-500 mt-1">+89 this month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Flagged Content</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-600">{metrics.flaggedContent}</div>
                <p className="text-xs text-gray-500 mt-1">Pending review</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">System Health</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{metrics.systemHealth}%</div>
                <p className="text-xs text-gray-500 mt-1">All systems operational</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="flagged">Flagged Content</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Platform Statistics</CardTitle>
                <CardDescription>Key metrics and health indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Suspended Accounts</p>
                    <p className="text-2xl font-bold text-orange-600">{metrics.suspendedAccounts}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Banned Accounts</p>
                    <p className="text-2xl font-bold text-red-600">{metrics.bannedAccounts}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Avg Response Time</p>
                    <p className="text-2xl font-bold text-blue-600">{metrics.avgResponseTime}ms</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Uptime</p>
                    <p className="text-2xl font-bold text-green-600">99.9%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Flagged Content Tab */}
          <TabsContent value="flagged" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Flagged Content</CardTitle>
                <CardDescription>Review and moderate reported content</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {flaggedContent.map((item) => (
                    <div
                      key={item.id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900">{item.title}</h3>
                            <Badge className={getStatusColor(item.status)}>
                              {item.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{item.content}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>Type: {item.type}</span>
                            <span>Reason: {item.reason}</span>
                            <span>Flags: {item.flagCount}</span>
                            <span>Reporter: {item.reporter}</span>
                          </div>
                        </div>
                      </div>

                      {item.status === 'pending' && (
                        <div className="flex gap-2 mt-4">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-green-600 hover:text-green-700"
                            onClick={() => approveFlaggedContent(item.id)}
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => rejectFlaggedContent(item.id)}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Remove
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-blue-600 hover:text-blue-700"
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Manage user accounts and enforce policies</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <Input
                    placeholder="Search users by name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="space-y-3">
                  {users.map((user) => (
                    <div
                      key={user.id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900">{user.name}</h3>
                            <Badge className={getStatusColor(user.status)}>
                              {user.status}
                            </Badge>
                            <Badge variant="outline">{user.role}</Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{user.email}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>Joined: {user.joinedAt}</span>
                            <span>Last Active: {user.lastActive}</span>
                            <span className={user.violations > 0 ? 'text-red-600' : ''}>
                              Violations: {user.violations}
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          {user.status === 'active' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-orange-600 hover:text-orange-700"
                                onClick={() => suspendUser(user.id)}
                              >
                                <Clock className="w-4 h-4 mr-1" />
                                Suspend
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600 hover:text-red-700"
                                onClick={() => banUser(user.id)}
                              >
                                <Ban className="w-4 h-4 mr-1" />
                                Ban
                              </Button>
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

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Moderation Reports</CardTitle>
                <CardDescription>Summary of moderation actions and trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-gray-600">Content Removed</p>
                      <p className="text-3xl font-bold text-blue-600">342</p>
                      <p className="text-xs text-gray-500 mt-1">This month</p>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg">
                      <p className="text-sm text-gray-600">Users Warned</p>
                      <p className="text-3xl font-bold text-orange-600">89</p>
                      <p className="text-xs text-gray-500 mt-1">This month</p>
                    </div>
                    <div className="p-4 bg-red-50 rounded-lg">
                      <p className="text-sm text-gray-600">Users Suspended</p>
                      <p className="text-3xl font-bold text-red-600">12</p>
                      <p className="text-xs text-gray-500 mt-1">This month</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="text-sm text-gray-600">Appeals Resolved</p>
                      <p className="text-3xl font-bold text-green-600">34</p>
                      <p className="text-xs text-gray-500 mt-1">This month</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
