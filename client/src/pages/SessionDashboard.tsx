import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { Loader2, Monitor, Smartphone, Tablet, MapPin, Clock, Shield, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { APP_TITLE, getLoginUrl } from '@/const';
import { Link } from 'wouter';

/**
 * Session Management Dashboard
 * Displays all active user sessions with device info and revocation controls
 */

export default function SessionDashboard() {
  const { t } = useTranslation();
  const { user, loading: authLoading } = useAuth();
  const [revokingId, setRevokingId] = useState<number | null>(null);
  
  const { data: sessions, isLoading, refetch } = trpc.sessions.getUserSessions.useQuery(
    undefined,
    { enabled: !!user }
  );
  
  const revokeSessionMutation = trpc.sessions.revokeSession.useMutation({
    onSuccess: () => {
      toast.success(t('sessions.revokeSuccess') || 'Session revoked successfully');
      refetch();
      setRevokingId(null);
    },
    onError: (error) => {
      toast.error(t('sessions.revokeError') || 'Failed to revoke session');
      console.error('Revoke error:', error);
      setRevokingId(null);
    },
  });
  
  const revokeAllMutation = trpc.sessions.revokeAllOtherSessions.useMutation({
    onSuccess: (data) => {
      toast.success(
        t('sessions.revokeAllSuccess', { count: data.revokedCount }) ||
        `Revoked ${data.revokedCount} other sessions`
      );
      refetch();
    },
    onError: (error) => {
      toast.error(t('sessions.revokeAllError') || 'Failed to revoke sessions');
      console.error('Revoke all error:', error);
    },
  });

  const handleRevokeSession = (sessionId: number) => {
    if (confirm(t('sessions.confirmRevoke') || 'Are you sure you want to revoke this session?')) {
      setRevokingId(sessionId);
      revokeSessionMutation.mutate({ sessionId });
    }
  };

  const handleRevokeAll = () => {
    if (
      confirm(
        t('sessions.confirmRevokeAll') ||
        'Are you sure you want to revoke all other sessions? You will remain logged in on this device.'
      )
    ) {
      revokeAllMutation.mutate();
    }
  };

  const getDeviceIcon = (deviceInfo: string) => {
    const lower = deviceInfo.toLowerCase();
    if (lower.includes('mobile') || lower.includes('android') || lower.includes('iphone')) {
      return <Smartphone className="w-5 h-5" />;
    } else if (lower.includes('tablet') || lower.includes('ipad')) {
      return <Tablet className="w-5 h-5" />;
    }
    return <Monitor className="w-5 h-5" />;
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isCurrentSession = (session: any) => {
    // Simple heuristic: most recent activity is likely current session
    if (!sessions || sessions.length === 0) return false;
    const mostRecent = sessions.reduce((prev, current) =>
      new Date(current.lastActivity) > new Date(prev.lastActivity) ? current : prev
    );
    return session.id === mostRecent.id;
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 p-4">
        <Card className="p-8 max-w-md w-full text-center bg-card/50 backdrop-blur-sm border-border/50">
          <Shield className="w-16 h-16 mx-auto mb-4 text-primary" />
          <h2 className="text-2xl font-bold mb-2">{t('sessions.loginRequired') || 'Login Required'}</h2>
          <p className="text-muted-foreground mb-6">
            {t('sessions.loginRequiredDesc') || 'Please log in to view your active sessions'}
          </p>
          <Button asChild className="w-full">
            <a href={getLoginUrl()}>{t('common.login') || 'Login'}</a>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-white">
            {APP_TITLE}
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/marketplace">
              <Button variant="ghost" className="text-white hover:text-white/80">
                {t('nav.marketplace') || 'Marketplace'}
              </Button>
            </Link>
            <Link href="/creator-dashboard">
              <Button variant="ghost" className="text-white hover:text-white/80">
                {t('nav.dashboard') || 'Dashboard'}
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                {t('sessions.title') || 'Active Sessions'}
              </h1>
              <p className="text-white/70">
                {t('sessions.description') || 'Manage your active sessions and revoke access from devices'}
              </p>
            </div>
            {sessions && sessions.length > 1 && (
              <Button
                onClick={handleRevokeAll}
                variant="destructive"
                disabled={revokeAllMutation.isPending}
              >
                {revokeAllMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t('sessions.revoking') || 'Revoking...'}
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    {t('sessions.revokeAll') || 'Revoke All Others'}
                  </>
                )}
              </Button>
            )}
          </div>

          {/* Sessions List */}
          {!sessions || sessions.length === 0 ? (
            <Card className="p-8 text-center bg-card/50 backdrop-blur-sm border-border/50">
              <Shield className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                {t('sessions.noSessions') || 'No active sessions found'}
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {sessions.map((session) => {
                const isCurrent = isCurrentSession(session);
                
                return (
                  <Card
                    key={session.id}
                    className={`p-6 bg-card/50 backdrop-blur-sm border-border/50 ${
                      isCurrent ? 'ring-2 ring-primary' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4 flex-1">
                        <div className="text-primary mt-1">
                          {getDeviceIcon(session.deviceInfo || 'Unknown')}
                        </div>
                        
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-lg">
                              {session.deviceInfo}
                            </h3>
                            {isCurrent && (
                              <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">
                                {t('sessions.currentSession') || 'Current Session'}
                              </span>
                            )}
                          </div>
                          
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              <span>{session.location || 'Unknown'}</span>
                              <span className="text-xs">({session.ipAddress || 'Unknown'})</span>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span>
                                {t('sessions.lastActive') || 'Last active'}:{' '}
                                {formatDate(session.lastActivity)}
                              </span>
                            </div>
                            
                            <div className="text-xs">
                              {t('sessions.created') || 'Created'}: {formatDate(session.createdAt)}
                              {' • '}
                              {t('sessions.expires') || 'Expires'}: {formatDate(session.expiresAt)}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <Button
                        onClick={() => handleRevokeSession(session.id)}
                        variant="destructive"
                        size="sm"
                        disabled={revokingId === session.id || isCurrent}
                      >
                        {revokingId === session.id ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            {t('sessions.revoking') || 'Revoking...'}
                          </>
                        ) : (
                          t('sessions.revoke') || 'Revoke'
                        )}
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Security Tips */}
          <Card className="p-6 bg-accent/20 backdrop-blur-sm border-accent/50">
            <div className="flex gap-4">
              <Shield className="w-6 h-6 text-accent-foreground flex-shrink-0" />
              <div className="space-y-2">
                <h3 className="font-semibold text-accent-foreground">
                  {t('sessions.securityTips') || 'Security Tips'}
                </h3>
                <ul className="text-sm text-accent-foreground/80 space-y-1 list-disc list-inside">
                  <li>{t('sessions.tip1') || 'Regularly review your active sessions'}</li>
                  <li>{t('sessions.tip2') || 'Revoke sessions from devices you no longer use'}</li>
                  <li>{t('sessions.tip3') || 'If you see suspicious activity, revoke all sessions and change your password'}</li>
                  <li>{t('sessions.tip4') || 'Sessions expire after 30 days of inactivity'}</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
