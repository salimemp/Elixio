import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { 
  Shield, 
  Download, 
  History, 
  CheckCircle2, 
  XCircle,
  Info,
  Lock,
  Eye,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import { useLocation } from 'wouter';

export default function ConsentManagement() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();

  const { data: preferences, isLoading } = trpc.consent.getPreferences.useQuery();
  const { data: history } = trpc.consent.getHistory.useQuery();
  
  const [localPrefs, setLocalPrefs] = useState({
    necessary: true,
    analytics: false,
    marketing: false,
    personalization: false,
  });

  // Update local state when preferences load
  useState(() => {
    if (preferences) {
      setLocalPrefs({
        necessary: preferences.necessary,
        analytics: preferences.analytics,
        marketing: preferences.marketing,
        personalization: preferences.personalization,
      });
    }
  });

  const updateMutation = trpc.consent.updatePreferences.useMutation({
    onSuccess: () => {
      utils.consent.getPreferences.invalidate();
      utils.consent.getHistory.invalidate();
      toast.success(t('consent.updateSuccess') || 'Preferences updated successfully');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const acceptAllMutation = trpc.consent.acceptAll.useMutation({
    onSuccess: () => {
      utils.consent.getPreferences.invalidate();
      utils.consent.getHistory.invalidate();
      setLocalPrefs({
        necessary: true,
        analytics: true,
        marketing: true,
        personalization: true,
      });
      toast.success(t('consent.acceptAllSuccess') || 'All preferences accepted');
    },
  });

  const withdrawAllMutation = trpc.consent.withdrawAll.useMutation({
    onSuccess: () => {
      utils.consent.getPreferences.invalidate();
      utils.consent.getHistory.invalidate();
      setLocalPrefs({
        necessary: true,
        analytics: false,
        marketing: false,
        personalization: false,
      });
      toast.success(t('consent.withdrawAllSuccess') || 'All consent withdrawn');
    },
  });

  const exportMutation = trpc.consent.exportData.useQuery(undefined, {
    enabled: false,
  });

  const handleSave = () => {
    updateMutation.mutate(localPrefs);
  };

  const handleExport = async () => {
    const data = await exportMutation.refetch();
    if (data.data) {
      const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `consent-data-${new Date().toISOString()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(t('consent.exportSuccess') || 'Data exported successfully');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 py-12 px-4">
      <div className="container max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="w-12 h-12 text-purple-300" />
            <h1 className="text-4xl font-bold text-white">
              {t('consent.title') || 'Privacy & Consent Management'}
            </h1>
          </div>
          <p className="text-purple-200 text-lg">
            {t('consent.subtitle') || 'Control how we use your data and manage your privacy preferences'}
          </p>
        </div>

        <Tabs defaultValue="preferences" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="preferences">{t('consent.preferencesTab') || 'Preferences'}</TabsTrigger>
            <TabsTrigger value="history">{t('consent.historyTab') || 'History'}</TabsTrigger>
          </TabsList>

          {/* Preferences Tab */}
          <TabsContent value="preferences" className="space-y-6">
            {/* Quick Actions */}
            <Card className="bg-white/10 backdrop-blur-lg border-white/20">
              <CardHeader>
                <CardTitle className="text-white">{t('consent.quickActions') || 'Quick Actions'}</CardTitle>
                <CardDescription className="text-purple-200">
                  {t('consent.quickActionsDesc') || 'Quickly accept or decline all optional cookies'}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex gap-4">
                <Button
                  onClick={() => acceptAllMutation.mutate()}
                  disabled={acceptAllMutation.isPending}
                  className="flex-1"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  {t('consent.acceptAll') || 'Accept All'}
                </Button>
                <Button
                  onClick={() => withdrawAllMutation.mutate()}
                  disabled={withdrawAllMutation.isPending}
                  variant="outline"
                  className="flex-1"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  {t('consent.declineAll') || 'Decline All'}
                </Button>
              </CardContent>
            </Card>

            {/* Necessary Cookies */}
            <Card className="bg-white/10 backdrop-blur-lg border-white/20">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Lock className="w-6 h-6 text-purple-300" />
                    <div>
                      <CardTitle className="text-white">{t('consent.necessary') || 'Necessary Cookies'}</CardTitle>
                      <CardDescription className="text-purple-200">
                        {t('consent.necessaryDesc') || 'Required for the platform to function properly'}
                      </CardDescription>
                    </div>
                  </div>
                  <Switch checked={true} disabled />
                </div>
              </CardHeader>
              <CardContent className="text-purple-100 text-sm">
                <p>{t('consent.necessaryInfo') || 'These cookies are essential for authentication, security, and core functionality. They cannot be disabled.'}</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Authentication and session management</li>
                  <li>Security and fraud prevention</li>
                  <li>Load balancing and performance</li>
                  <li>CSRF protection</li>
                </ul>
              </CardContent>
            </Card>

            {/* Analytics Cookies */}
            <Card className="bg-white/10 backdrop-blur-lg border-white/20">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-6 h-6 text-purple-300" />
                    <div>
                      <CardTitle className="text-white">{t('consent.analytics') || 'Analytics Cookies'}</CardTitle>
                      <CardDescription className="text-purple-200">
                        {t('consent.analyticsDesc') || 'Help us understand how you use the platform'}
                      </CardDescription>
                    </div>
                  </div>
                  <Switch
                    checked={localPrefs.analytics}
                    onCheckedChange={(checked) => setLocalPrefs({ ...localPrefs, analytics: checked })}
                  />
                </div>
              </CardHeader>
              <CardContent className="text-purple-100 text-sm">
                <p>{t('consent.analyticsInfo') || 'We use analytics to improve user experience and platform performance.'}</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Page views and navigation patterns</li>
                  <li>Feature usage statistics</li>
                  <li>Performance metrics</li>
                  <li>Error tracking and debugging</li>
                </ul>
              </CardContent>
            </Card>

            {/* Marketing Cookies */}
            <Card className="bg-white/10 backdrop-blur-lg border-white/20">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Eye className="w-6 h-6 text-purple-300" />
                    <div>
                      <CardTitle className="text-white">{t('consent.marketing') || 'Marketing Cookies'}</CardTitle>
                      <CardDescription className="text-purple-200">
                        {t('consent.marketingDesc') || 'Show you relevant ads and promotions'}
                      </CardDescription>
                    </div>
                  </div>
                  <Switch
                    checked={localPrefs.marketing}
                    onCheckedChange={(checked) => setLocalPrefs({ ...localPrefs, marketing: checked })}
                  />
                </div>
              </CardHeader>
              <CardContent className="text-purple-100 text-sm">
                <p>{t('consent.marketingInfo') || 'Marketing cookies help us show you relevant content and measure campaign effectiveness.'}</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Targeted advertising</li>
                  <li>Campaign tracking</li>
                  <li>Conversion measurement</li>
                  <li>Retargeting</li>
                </ul>
              </CardContent>
            </Card>

            {/* Personalization Cookies */}
            <Card className="bg-white/10 backdrop-blur-lg border-white/20">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-6 h-6 text-purple-300" />
                    <div>
                      <CardTitle className="text-white">{t('consent.personalization') || 'Personalization Cookies'}</CardTitle>
                      <CardDescription className="text-purple-200">
                        {t('consent.personalizationDesc') || 'Customize your experience on the platform'}
                      </CardDescription>
                    </div>
                  </div>
                  <Switch
                    checked={localPrefs.personalization}
                    onCheckedChange={(checked) => setLocalPrefs({ ...localPrefs, personalization: checked })}
                  />
                </div>
              </CardHeader>
              <CardContent className="text-purple-100 text-sm">
                <p>{t('consent.personalizationInfo') || 'Personalization cookies remember your preferences and provide tailored recommendations.'}</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Product recommendations</li>
                  <li>Customized content</li>
                  <li>Language and theme preferences</li>
                  <li>Saved searches and filters</li>
                </ul>
              </CardContent>
            </Card>

            {/* Save Button */}
            <div className="flex gap-4">
              <Button
                onClick={handleSave}
                disabled={updateMutation.isPending}
                className="flex-1"
                size="lg"
              >
                {updateMutation.isPending ? 'Saving...' : (t('consent.savePreferences') || 'Save Preferences')}
              </Button>
              <Button
                onClick={handleExport}
                variant="outline"
                size="lg"
              >
                <Download className="w-4 h-4 mr-2" />
                {t('consent.exportData') || 'Export Data'}
              </Button>
            </div>

            {/* Compliance Info */}
            <Card className="bg-white/5 backdrop-blur-lg border-white/10">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Info className="w-5 h-5 text-purple-300" />
                  <CardTitle className="text-white text-lg">{t('consent.complianceTitle') || 'Compliance Information'}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="text-purple-100 text-sm space-y-2">
                <p>✓ <strong>GDPR Compliant:</strong> General Data Protection Regulation (EU)</p>
                <p>✓ <strong>PIPEDA Compliant:</strong> Personal Information Protection and Electronic Documents Act (Canada)</p>
                <p>✓ <strong>HIPAA Compliant:</strong> Health Insurance Portability and Accountability Act (USA)</p>
                <p>✓ <strong>CCPA Compliant:</strong> California Consumer Privacy Act</p>
                <p className="mt-4">
                  For more information, please read our{' '}
                  <button onClick={() => setLocation('/privacy-policy')} className="text-purple-300 underline">
                    Privacy Policy
                  </button>
                  {' '}and{' '}
                  <button onClick={() => setLocation('/terms')} className="text-purple-300 underline">
                    Terms of Use
                  </button>.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card className="bg-white/10 backdrop-blur-lg border-white/20">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <History className="w-6 h-6 text-purple-300" />
                  <CardTitle className="text-white">{t('consent.consentHistory') || 'Consent History'}</CardTitle>
                </div>
                <CardDescription className="text-purple-200">
                  {t('consent.historyDesc') || 'View all changes to your consent preferences'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {history && history.length > 0 ? (
                  <div className="space-y-4">
                    {history.map((record, index) => (
                      <div
                        key={record.id}
                        className="p-4 bg-white/5 rounded-lg border border-white/10"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-purple-200 text-sm">
                            {new Date(record.createdAt).toLocaleString()}
                          </span>
                          {index === 0 && (
                            <span className="text-xs bg-purple-500 text-white px-2 py-1 rounded">
                              Current
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="flex items-center gap-2">
                            {record.analytics ? (
                              <CheckCircle2 className="w-4 h-4 text-green-400" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-400" />
                            )}
                            <span className="text-white">Analytics</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {record.marketing ? (
                              <CheckCircle2 className="w-4 h-4 text-green-400" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-400" />
                            )}
                            <span className="text-white">Marketing</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {record.personalization ? (
                              <CheckCircle2 className="w-4 h-4 text-green-400" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-400" />
                            )}
                            <span className="text-white">Personalization</span>
                          </div>
                        </div>
                        <div className="mt-2 text-xs text-purple-300">
                          IP: {record.ipAddress}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-purple-200 text-center py-8">
                    {t('consent.noHistory') || 'No consent history available'}
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
