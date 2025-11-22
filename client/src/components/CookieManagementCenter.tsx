import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  Cookie,
  Shield,
  BarChart3,
  Megaphone,
  Sparkles,
  Info,
  Download,
  RotateCcw,
} from 'lucide-react';

interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  personalization: boolean;
}

interface CookieManagementCenterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CookieManagementCenter({
  open,
  onOpenChange,
}: CookieManagementCenterProps) {
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true,
    analytics: false,
    marketing: false,
    personalization: false,
  });

  const [hasChanged, setHasChanged] = useState(false);

  // Load preferences from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('cookiePreferences');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setPreferences(parsed);
      } catch (e) {
        console.error('Failed to parse cookie preferences:', e);
      }
    }
  }, [open]);

  const handleToggle = (key: keyof CookiePreferences) => {
    if (key === 'necessary') return; // Necessary cookies cannot be disabled

    setPreferences(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
    setHasChanged(true);
  };

  const handleSave = () => {
    localStorage.setItem('cookiePreferences', JSON.stringify(preferences));
    localStorage.setItem('cookiePreferencesUpdatedAt', new Date().toISOString());
    toast.success('Cookie preferences saved successfully');
    onOpenChange(false);
  };

  const handleAcceptAll = () => {
    const allAccepted: CookiePreferences = {
      necessary: true,
      analytics: true,
      marketing: true,
      personalization: true,
    };
    setPreferences(allAccepted);
    localStorage.setItem('cookiePreferences', JSON.stringify(allAccepted));
    localStorage.setItem('cookiePreferencesUpdatedAt', new Date().toISOString());
    toast.success('All cookies accepted');
    onOpenChange(false);
  };

  const handleRejectAll = () => {
    const minimalPrefs: CookiePreferences = {
      necessary: true,
      analytics: false,
      marketing: false,
      personalization: false,
    };
    setPreferences(minimalPrefs);
    localStorage.setItem('cookiePreferences', JSON.stringify(minimalPrefs));
    localStorage.setItem('cookiePreferencesUpdatedAt', new Date().toISOString());
    toast.success('Non-essential cookies rejected');
    onOpenChange(false);
  };

  const handleReset = () => {
    setPreferences({
      necessary: true,
      analytics: false,
      marketing: false,
      personalization: false,
    });
    setHasChanged(true);
  };

  const cookieCategories = [
    {
      id: 'necessary',
      name: 'Necessary Cookies',
      icon: Shield,
      description:
        'Essential for platform functionality, security, and user authentication. These cookies cannot be disabled.',
      details: [
        'Session management and authentication',
        'Security and fraud prevention',
        'Load balancing and performance',
        'User preferences (language, theme)',
      ],
      enabled: true,
      required: true,
    },
    {
      id: 'analytics',
      name: 'Analytics Cookies',
      icon: BarChart3,
      description:
        'Help us understand how you use our platform to improve features and user experience.',
      details: [
        'Page views and user behavior tracking',
        'Feature usage statistics',
        'Performance monitoring',
        'Conversion tracking',
      ],
      enabled: preferences.analytics,
      required: false,
    },
    {
      id: 'marketing',
      name: 'Marketing Cookies',
      icon: Megaphone,
      description:
        'Used to deliver personalized advertisements and marketing campaigns based on your interests.',
      details: [
        'Advertising preference tracking',
        'Campaign performance measurement',
        'Retargeting and audience segmentation',
        'Social media integration',
      ],
      enabled: preferences.marketing,
      required: false,
    },
    {
      id: 'personalization',
      name: 'Personalization Cookies',
      icon: Sparkles,
      description:
        'Enable personalized content recommendations and customized user experiences.',
      details: [
        'Product recommendations',
        'Search history and preferences',
        'Content personalization',
        'User interface customization',
      ],
      enabled: preferences.personalization,
      required: false,
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 border-white/20">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cookie className="w-6 h-6 text-purple-300" />
              <DialogTitle className="text-white text-2xl">Cookie Management Center</DialogTitle>
            </div>
            <Button
              onClick={handleRejectAll}
              size="sm"
              variant="outline"
              className="border-white/20 text-purple-200 hover:bg-white/10 whitespace-nowrap"
            >
              Reject All
            </Button>
          </div>
          <DialogDescription className="text-purple-200">
            Manage your cookie preferences and control how we use data to enhance your experience
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-white/10 border-white/20">
            <TabsTrigger value="overview" className="text-purple-200">
              Overview
            </TabsTrigger>
            <TabsTrigger value="details" className="text-purple-200">
              Detailed Settings
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4 mt-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Info className="w-5 h-5 text-purple-300" />
                  About Cookies
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-purple-200">
                <p>
                  Cookies are small text files stored on your device that help us provide a better
                  experience. We use different types of cookies for different purposes.
                </p>
                <p>
                  You can control which cookies you allow us to use. However, some cookies are
                  necessary for the platform to function properly.
                </p>
                <p className="text-sm text-purple-300">
                  Last updated: {localStorage.getItem('cookiePreferencesUpdatedAt') ? new Date(localStorage.getItem('cookiePreferencesUpdatedAt')!).toLocaleDateString() : 'Never'}
                </p>
              </CardContent>
            </Card>

            {/* Quick Summary */}
            <div className="grid grid-cols-2 gap-3">
              <Card className="bg-green-500/20 border-green-500/30">
                <CardContent className="pt-4">
                  <p className="text-green-300 text-sm font-semibold">Necessary</p>
                  <p className="text-green-200 text-xs mt-1">Always enabled</p>
                </CardContent>
              </Card>
              <Card className={`border-white/20 ${preferences.analytics ? 'bg-blue-500/20 border-blue-500/30' : 'bg-white/5'}`}>
                <CardContent className="pt-4">
                  <p className={`text-sm font-semibold ${preferences.analytics ? 'text-blue-300' : 'text-purple-300'}`}>
                    Analytics
                  </p>
                  <p className={`text-xs mt-1 ${preferences.analytics ? 'text-blue-200' : 'text-purple-300'}`}>
                    {preferences.analytics ? 'Enabled' : 'Disabled'}
                  </p>
                </CardContent>
              </Card>
              <Card className={`border-white/20 ${preferences.marketing ? 'bg-purple-500/20 border-purple-500/30' : 'bg-white/5'}`}>
                <CardContent className="pt-4">
                  <p className={`text-sm font-semibold ${preferences.marketing ? 'text-purple-300' : 'text-purple-300'}`}>
                    Marketing
                  </p>
                  <p className={`text-xs mt-1 ${preferences.marketing ? 'text-purple-200' : 'text-purple-300'}`}>
                    {preferences.marketing ? 'Enabled' : 'Disabled'}
                  </p>
                </CardContent>
              </Card>
              <Card className={`border-white/20 ${preferences.personalization ? 'bg-pink-500/20 border-pink-500/30' : 'bg-white/5'}`}>
                <CardContent className="pt-4">
                  <p className={`text-sm font-semibold ${preferences.personalization ? 'text-pink-300' : 'text-purple-300'}`}>
                    Personalization
                  </p>
                  <p className={`text-xs mt-1 ${preferences.personalization ? 'text-pink-200' : 'text-purple-300'}`}>
                    {preferences.personalization ? 'Enabled' : 'Disabled'}
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Detailed Settings Tab */}
          <TabsContent value="details" className="space-y-4 mt-4">
            {cookieCategories.map(category => {
              const Icon = category.icon;
              return (
                <Card key={category.id} className="bg-white/10 border-white/20">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <Icon className="w-5 h-5 text-purple-300 mt-1" />
                        <div>
                          <CardTitle className="text-white text-lg">{category.name}</CardTitle>
                          <CardDescription className="text-purple-300 mt-1">
                            {category.description}
                          </CardDescription>
                        </div>
                      </div>
                      <Switch
                        checked={category.enabled}
                        onCheckedChange={() => handleToggle(category.id as keyof CookiePreferences)}
                        disabled={category.required}
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-purple-200">Includes:</p>
                      <ul className="space-y-1">
                        {category.details.map((detail, idx) => (
                          <li key={idx} className="text-sm text-purple-300 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-purple-400 rounded-full" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </TabsContent>
        </Tabs>

        <DialogFooter className="flex gap-2 mt-6">
          <Button
            variant="outline"
            onClick={handleReset}
            className="border-white/20 text-purple-200 hover:bg-white/10"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          <Button
            onClick={handleAcceptAll}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            Accept All
          </Button>
          <Button
            onClick={handleSave}
            disabled={!hasChanged}
            className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
          >
            Save Preferences
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
