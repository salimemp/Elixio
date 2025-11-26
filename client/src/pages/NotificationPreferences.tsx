import { useState } from 'react';
import { Bell, Mail, MessageSquare, Heart, TrendingUp, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

/**
 * Notification Preferences Page
 * Allows users to customize notification settings
 */

interface NotificationSetting {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  email: boolean;
  inApp: boolean;
  push: boolean;
}

export function NotificationPreferences() {
  const [settings, setSettings] = useState<NotificationSetting[]>([
    {
      id: 'messages',
      name: 'Messages',
      description: 'Notifications for new messages from creators and buyers',
      icon: <MessageSquare className="w-5 h-5" />,
      email: true,
      inApp: true,
      push: true,
    },
    {
      id: 'wishlist',
      name: 'Wishlist Updates',
      description: 'Price drops and availability updates for wishlisted products',
      icon: <Heart className="w-5 h-5" />,
      email: true,
      inApp: true,
      push: false,
    },
    {
      id: 'new-products',
      name: 'New Products',
      description: 'New products from creators you follow',
      icon: <Package className="w-5 h-5" />,
      email: true,
      inApp: true,
      push: true,
    },
    {
      id: 'trending',
      name: 'Trending Products',
      description: 'Trending products in your favorite categories',
      icon: <TrendingUp className="w-5 h-5" />,
      email: false,
      inApp: true,
      push: false,
    },
    {
      id: 'reviews',
      name: 'Review Responses',
      description: 'Responses to reviews you\'ve written',
      icon: <Mail className="w-5 h-5" />,
      email: true,
      inApp: true,
      push: false,
    },
  ]);

  const [emailFrequency, setEmailFrequency] = useState<'instant' | 'daily' | 'weekly'>('daily');
  const [isSaving, setIsSaving] = useState(false);

  const handleToggle = (
    id: string,
    channel: 'email' | 'inApp' | 'push'
  ) => {
    setSettings((prev) =>
      prev.map((setting) =>
        setting.id === id
          ? { ...setting, [channel]: !setting[channel] }
          : setting
      )
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success('Notification preferences saved');
    } catch (error) {
      toast.error('Failed to save preferences');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUnsubscribeAll = async () => {
    if (
      confirm(
        'Are you sure you want to unsubscribe from all notifications?'
      )
    ) {
      setSettings((prev) =>
        prev.map((setting) => ({
          ...setting,
          email: false,
          inApp: false,
          push: false,
        }))
      );
      toast.success('Unsubscribed from all notifications');
    }
  };

  const activeCount = settings.reduce(
    (sum, s) => sum + (s.email ? 1 : 0) + (s.inApp ? 1 : 0) + (s.push ? 1 : 0),
    0
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Bell className="w-8 h-8 text-purple-600" />
            <h1 className="text-4xl font-bold text-gray-900">
              Notification Preferences
            </h1>
          </div>
          <p className="text-gray-600">
            Manage how you receive notifications about products, messages, and updates
          </p>
        </div>

        {/* Email Frequency */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Email Frequency</CardTitle>
            <CardDescription>
              Choose how often you want to receive email notifications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {['instant', 'daily', 'weekly'].map((freq) => (
                <label key={freq} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="frequency"
                    value={freq}
                    checked={emailFrequency === freq}
                    onChange={(e) =>
                      setEmailFrequency(e.target.value as any)
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium text-gray-900 capitalize">
                    {freq === 'instant'
                      ? 'Instant - Get notified immediately'
                      : freq === 'daily'
                      ? 'Daily - Receive a daily digest'
                      : 'Weekly - Receive a weekly summary'}
                  </span>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <div className="space-y-4 mb-8">
          {settings.map((setting) => (
            <Card key={setting.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div className="mt-1 text-purple-600">
                      {setting.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {setting.name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {setting.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Channels */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pl-9">
                  {/* Email */}
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={setting.email}
                      onChange={() => handleToggle(setting.id, 'email')}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-sm text-gray-700">Email</span>
                  </label>

                  {/* In-App */}
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={setting.inApp}
                      onChange={() => handleToggle(setting.id, 'inApp')}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-sm text-gray-700">In-App</span>
                  </label>

                  {/* Push */}
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={setting.push}
                      onChange={() => handleToggle(setting.id, 'push')}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-sm text-gray-700">Push</span>
                  </label>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Summary */}
        <Card className="bg-purple-50 border-purple-200 mb-8">
          <CardContent className="p-6">
            <p className="text-sm text-gray-700">
              You have <Badge className="mx-1">{activeCount}</Badge> active notification channels
            </p>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-3 justify-between">
          <Button
            variant="outline"
            onClick={handleUnsubscribeAll}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            Unsubscribe from All
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="gap-2"
          >
            {isSaving ? 'Saving...' : 'Save Preferences'}
          </Button>
        </div>

        {/* Info */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            💡 <strong>Tip:</strong> You can always manage individual notification settings from your account dashboard. Critical notifications (like security alerts) will always be sent regardless of these preferences.
          </p>
        </div>
      </div>
    </div>
  );
}

export default NotificationPreferences;
