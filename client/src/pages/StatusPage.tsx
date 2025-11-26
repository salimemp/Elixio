import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, AlertCircle, XCircle, Clock } from 'lucide-react';

interface ComponentStatus {
  name: string;
  status: 'operational' | 'degraded' | 'down';
  uptime: number;
  lastIncident?: {
    date: Date;
    duration: number;
    description: string;
  };
}

interface StatusMetrics {
  overallStatus: 'operational' | 'degraded' | 'down';
  uptime: number;
  avgResponseTime: number;
  components: ComponentStatus[];
  incidents: Array<{
    id: string;
    title: string;
    status: 'investigating' | 'identified' | 'monitoring' | 'resolved';
    startTime: Date;
    endTime?: Date;
    impact: 'minor' | 'major' | 'critical';
    updates: Array<{
      timestamp: Date;
      message: string;
    }>;
  }>;
}

export default function StatusPage() {
  const [metrics, setMetrics] = useState<StatusMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch status metrics
    const fetchMetrics = async () => {
      try {
        const response = await fetch('/api/status/metrics');
        const data = await response.json();
        setMetrics(data);
      } catch (error) {
        console.error('Failed to fetch status metrics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();

    // Poll for updates every 60 seconds
    const interval = setInterval(fetchMetrics, 60000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-2">Elixio Status</h1>
            <p className="text-muted-foreground">Platform Health & Uptime</p>
          </div>
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-muted rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20 py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-2">Elixio Status</h1>
          <p className="text-muted-foreground">Unable to load status information</p>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'degraded':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'down':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational':
        return 'bg-green-100 text-green-800';
      case 'degraded':
        return 'bg-yellow-100 text-yellow-800';
      case 'down':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical':
        return 'bg-red-100 text-red-800';
      case 'major':
        return 'bg-orange-100 text-orange-800';
      case 'minor':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-2">Elixio Status</h1>
          <p className="text-muted-foreground mb-6">Real-time platform health and uptime monitoring</p>

          {/* Overall Status Card */}
          <Card className="mb-8 border-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(metrics.overallStatus)}
                  <div className="text-left">
                    <CardTitle>
                      {metrics.overallStatus === 'operational'
                        ? 'All Systems Operational'
                        : metrics.overallStatus === 'degraded'
                          ? 'Degraded Performance'
                          : 'System Down'}
                    </CardTitle>
                    <CardDescription>Last updated: {new Date().toLocaleTimeString()}</CardDescription>
                  </div>
                </div>
                <Badge className={getStatusColor(metrics.overallStatus)}>
                  {metrics.overallStatus.toUpperCase()}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-left">
                  <p className="text-sm text-muted-foreground">30-day Uptime</p>
                  <p className="text-2xl font-bold">{metrics.uptime.toFixed(2)}%</p>
                </div>
                <div className="text-left">
                  <p className="text-sm text-muted-foreground">Avg Response Time</p>
                  <p className="text-2xl font-bold">{metrics.avgResponseTime}ms</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Components Status */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-4">Component Status</h2>
          <div className="space-y-3">
            {metrics.components.map((component) => (
              <Card key={component.name}>
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      {getStatusIcon(component.status)}
                      <div className="text-left">
                        <p className="font-medium">{component.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {component.uptime.toFixed(2)}% uptime
                        </p>
                      </div>
                    </div>
                    <Badge className={getStatusColor(component.status)}>
                      {component.status.toUpperCase()}
                    </Badge>
                  </div>
                  {component.lastIncident && (
                    <div className="mt-3 pt-3 border-t text-sm text-muted-foreground">
                      <p>
                        Last incident: {component.lastIncident.date.toLocaleDateString()} (
                        {Math.round(component.lastIncident.duration / 60)} minutes)
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Incidents */}
        {metrics.incidents.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-4">Recent Incidents</h2>
            <div className="space-y-4">
              {metrics.incidents.map((incident) => (
                <Card key={incident.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {incident.title}
                          <Badge className={getImpactColor(incident.impact)}>
                            {incident.impact.toUpperCase()}
                          </Badge>
                        </CardTitle>
                        <CardDescription>
                          Started: {incident.startTime.toLocaleString()}
                          {incident.endTime && ` • Resolved: ${incident.endTime.toLocaleString()}`}
                        </CardDescription>
                      </div>
                      <Badge
                        variant={
                          incident.status === 'resolved'
                            ? 'default'
                            : incident.status === 'monitoring'
                              ? 'secondary'
                              : 'destructive'
                        }
                      >
                        {incident.status.toUpperCase()}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {incident.updates.map((update, idx) => (
                        <div key={idx} className="border-l-2 border-muted pl-4 py-2">
                          <p className="text-sm font-medium">{update.timestamp.toLocaleString()}</p>
                          <p className="text-sm text-muted-foreground">{update.message}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground border-t pt-8">
          <p>
            Subscribe to updates:{' '}
            <a href="/api/status/subscribe" className="text-primary hover:underline">
              RSS Feed
            </a>
            {' • '}
            <a href="mailto:status@elixio.win" className="text-primary hover:underline">
              Email Alerts
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
