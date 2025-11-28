import { useState, useEffect } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { useLocation } from 'wouter';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  MessageSquare,
  Shield,
  Trash2,
  User,
  Users,
  BarChart3,
  LogOut,
} from 'lucide-react';
import BatchModerationUI from '@/components/BatchModerationUI';

interface ReportedContent {
  id: string;
  type: 'thread' | 'reply' | 'review' | 'product';
  contentId: string;
  authorId: string;
  authorName: string;
  content: string;
  reportedBy: string;
  reason: string;
  severity: 'low' | 'medium' | 'high';
  status: 'pending' | 'reviewed' | 'approved' | 'removed';
  reportedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  hateSpeechScore?: number;
  toxicityScore?: number;
  spamScore?: number;
  mlConfidence?: number;
}

interface UserBehavior {
  userId: string;
  userName: string;
  email: string;
  joinDate: Date;
  totalPosts: number;
  totalReports: number;
  warningCount: number;
  status: 'active' | 'warned' | 'suspended' | 'banned';
  lastActivity: Date;
  suspensionReason?: string;
  suspensionUntil?: Date;
}

interface ModerationLog {
  id: string;
  moderatorId: string;
  moderatorName: string;
  action: 'approve' | 'remove' | 'warn' | 'suspend' | 'ban' | 'unban';
  targetId: string;
  targetType: 'content' | 'user';
  reason: string;
  timestamp: Date;
}

export default function AdminModerationPanel() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('reports');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState<ReportedContent | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserBehavior | null>(null);
  const [showBatchUI, setShowBatchUI] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user?.role !== 'admin') {
      setLocation('/');
    }
  }, [isAuthenticated, user, setLocation]);

  // Mock data with ML scores
  const reportedContents: ReportedContent[] = [
    {
      id: 'report_1',
      type: 'thread',
      contentId: 'thread_123',
      authorId: 'user_456',
      authorName: 'John Doe',
      content: 'This is inappropriate content that violates guidelines...',
      reportedBy: 'user_789',
      reason: 'Spam and harassment',
      severity: 'high',
      status: 'pending',
      reportedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      hateSpeechScore: 0.85,
      toxicityScore: 0.75,
      spamScore: 0.2,
      mlConfidence: 0.92,
    },
    {
      id: 'report_2',
      type: 'reply',
      contentId: 'reply_456',
      authorId: 'user_111',
      authorName: 'Jane Smith',
      content: 'BUY NOW! LIMITED OFFER! CLICK HERE FOR FREE MONEY!!!',
      reportedBy: 'user_222',
      reason: 'Spam',
      severity: 'medium',
      status: 'reviewed',
      reportedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      reviewedAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
      reviewedBy: 'moderator_1',
      hateSpeechScore: 0.05,
      toxicityScore: 0.1,
      spamScore: 0.95,
      mlConfidence: 0.98,
    },
  ];

  const userBehaviors: UserBehavior[] = [
    {
      userId: 'user_456',
      userName: 'John Doe',
      email: 'john@example.com',
      joinDate: new Date('2023-01-15'),
      totalPosts: 45,
      totalReports: 8,
      warningCount: 2,
      status: 'warned',
      lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      userId: 'user_999',
      userName: 'Spam Bot',
      email: 'spam@example.com',
      joinDate: new Date('2024-01-01'),
      totalPosts: 250,
      totalReports: 45,
      warningCount: 5,
      status: 'suspended',
      lastActivity: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      suspensionReason: 'Excessive spam and harassment',
      suspensionUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  ];

  const moderationLogs: ModerationLog[] = [
    {
      id: 'log_1',
      moderatorId: 'mod_1',
      moderatorName: 'Admin User',
      action: 'remove',
      targetId: 'thread_123',
      targetType: 'content',
      reason: 'Violates community guidelines',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
    },
    {
      id: 'log_2',
      moderatorId: 'mod_1',
      moderatorName: 'Admin User',
      action: 'warn',
      targetId: 'user_456',
      targetType: 'user',
      reason: 'Multiple policy violations',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
    },
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'low':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getMLScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-red-400';
    if (score >= 0.5) return 'text-yellow-400';
    return 'text-green-400';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'reviewed':
        return <Eye className="w-4 h-4" />;
      case 'approved':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'removed':
        return <Trash2 className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'reviewed':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'approved':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'removed':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getUserStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'warned':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'suspended':
        return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'banned':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-purple-400" />
            <h1 className="text-4xl font-bold text-white">Admin Moderation Panel</h1>
          </div>
          <p className="text-slate-400">Manage community content, user behavior, and enforce guidelines</p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Pending Reports</p>
                  <p className="text-3xl font-bold text-white">12</p>
                </div>
                <Flag className="w-8 h-8 text-red-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Active Users</p>
                  <p className="text-3xl font-bold text-white">1,234</p>
                </div>
                <Users className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Suspended Users</p>
                  <p className="text-3xl font-bold text-white">8</p>
                </div>
                <Ban className="w-8 h-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Moderation Actions</p>
                  <p className="text-3xl font-bold text-white">156</p>
                </div>
                <BarChart3 className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Moderation Center</CardTitle>
            <CardDescription>Review and manage reported content and user behavior</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="bg-slate-700">
                <TabsTrigger value="batch" className="text-slate-300">
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Batch Actions
                </TabsTrigger>
                <TabsTrigger value="reports" className="text-slate-300">
                  <Flag className="w-4 h-4 mr-2" />
                  Reported Content
                </TabsTrigger>
                <TabsTrigger value="users" className="text-slate-300">
                  <User className="w-4 h-4 mr-2" />
                  User Behavior
                </TabsTrigger>
                <TabsTrigger value="logs" className="text-slate-300">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Audit Logs
                </TabsTrigger>
              </TabsList>

              {/* Batch Actions Tab */}
              <TabsContent value="batch" className="mt-6">
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-4">
                  <p className="text-blue-300 text-sm">
                    Use batch actions to efficiently manage multiple flagged items. Select items and choose to approve or reject them in bulk.
                  </p>
                </div>
                <BatchModerationUI 
                  items={reportedContents.map((report, idx) => ({
                    id: idx,
                    contentId: report.contentId,
                    contentType: report.type,
                    text: report.content,
                    confidence: report.mlConfidence || 0.5,
                    hateSpeechScore: report.hateSpeechScore || 0,
                    toxicityScore: report.toxicityScore || 0,
                    spamScore: report.spamScore || 0,
                    adminAction: report.status.toUpperCase(),
                    flaggedAt: report.reportedAt,
                  }))}
                  onRefresh={() => {
                    toast.success('Batch actions updated');
                  }}
                />
              </TabsContent>

              {/* Reported Content Tab */}
              <TabsContent value="reports" className="mt-6">
                <div className="mb-6">
                  <Input
                    placeholder="Search reported content..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                  />
                </div>

                <div className="space-y-4">
                  {reportedContents.map((report) => (
                    <Card
                      key={report.id}
                      className="bg-white/10 border-purple-500/30 cursor-pointer hover:border-purple-500/60 transition"
                      onClick={() => setSelectedReport(report)}
                    >
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={`border ${getSeverityColor(report.severity)}`}>
                                {report.severity.toUpperCase()}
                              </Badge>
                              <Badge className={`border ${getStatusColor(report.status)}`}>
                                {getStatusIcon(report.status)}
                                <span className="ml-1">{report.status.toUpperCase()}</span>
                              </Badge>
                              {report.mlConfidence && (
                                <span className={`text-xs font-semibold ${getMLScoreColor(report.mlConfidence)}`}>
                                  ML: {(report.mlConfidence * 100).toFixed(0)}%
                                </span>
                              )}
                            </div>
                            <p className="text-white font-semibold mb-1">
                              {report.type.charAt(0).toUpperCase() + report.type.slice(1)} by {report.authorName}
                            </p>
                            <p className="text-purple-200 text-sm mb-2">{report.content}</p>
                            {report.hateSpeechScore !== undefined && (
                              <div className="grid grid-cols-3 gap-2 mb-2 text-xs">
                                <div className="bg-white/10 rounded p-2">
                                  <span className="text-purple-300">Hate Speech: </span>
                                  <span className={getMLScoreColor(report.hateSpeechScore)}>
                                    {(report.hateSpeechScore * 100).toFixed(0)}%
                                  </span>
                                </div>
                                <div className="bg-white/10 rounded p-2">
                                  <span className="text-purple-300">Toxicity: </span>
                                  <span className={getMLScoreColor(report.toxicityScore || 0)}>
                                    {((report.toxicityScore || 0) * 100).toFixed(0)}%
                                  </span>
                                </div>
                                <div className="bg-white/10 rounded p-2">
                                  <span className="text-purple-300">Spam: </span>
                                  <span className={getMLScoreColor(report.spamScore || 0)}>
                                    {((report.spamScore || 0) * 100).toFixed(0)}%
                                  </span>
                                </div>
                              </div>
                            )}
                            <p className="text-purple-300 text-xs">
                              Reason: {report.reason} • Reported by {report.reportedBy}
                            </p>
                          </div>
                          <Button variant="outline" size="sm" className="ml-4 border-purple-500/30 text-purple-300 hover:bg-purple-500/20">
                            Review
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* User Behavior Tab */}
              <TabsContent value="users" className="mt-6">
                <div className="mb-6">
                  <Input
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                  />
                </div>

                <div className="space-y-4">
                  {userBehaviors.map((user) => (
                    <Card
                      key={user.userId}
                      className="bg-slate-700 border-slate-600 cursor-pointer hover:border-slate-500 transition"
                      onClick={() => setSelectedUser(user)}
                    >
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <p className="text-white font-semibold">{user.userName}</p>
                              <Badge className={getUserStatusColor(user.status)}>
                                {user.status.toUpperCase()}
                              </Badge>
                            </div>
                            <p className="text-slate-400 text-sm mb-2">{user.email}</p>
                            <div className="grid grid-cols-4 gap-4 text-sm">
                              <div>
                                <p className="text-slate-400">Posts</p>
                                <p className="text-white font-semibold">{user.totalPosts}</p>
                              </div>
                              <div>
                                <p className="text-slate-400">Reports</p>
                                <p className="text-white font-semibold">{user.totalReports}</p>
                              </div>
                              <div>
                                <p className="text-slate-400">Warnings</p>
                                <p className="text-white font-semibold">{user.warningCount}</p>
                              </div>
                              <div>
                                <p className="text-slate-400">Last Active</p>
                                <p className="text-white font-semibold">
                                  {Math.floor((Date.now() - user.lastActivity.getTime()) / (60 * 60 * 1000))}h ago
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              <AlertCircle className="w-4 h-4 mr-1" />
                              Warn
                            </Button>
                            <Button variant="destructive" size="sm">
                              <Ban className="w-4 h-4 mr-1" />
                              Ban
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Audit Logs Tab */}
              <TabsContent value="logs" className="mt-6">
                <div className="space-y-4">
                  {moderationLogs.map((log) => (
                    <Card key={log.id} className="bg-slate-700 border-slate-600">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className="text-purple-400 border-purple-400">
                                {log.action.toUpperCase()}
                              </Badge>
                              <p className="text-slate-400 text-sm">
                                by {log.moderatorName} • {log.targetType}
                              </p>
                            </div>
                            <p className="text-white mb-1">{log.reason}</p>
                            <p className="text-slate-400 text-xs">
                              {log.timestamp.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
