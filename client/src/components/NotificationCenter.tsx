import { useState, useEffect } from 'react';
import { Bell, X, Check, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';

/**
 * Notification Center Component
 * Displays in-app notifications and alerts
 */

export interface Notification {
  id: number;
  type: 'sla_breach' | 'remediation' | 'earnings' | 'product_alert';
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
  actionUrl?: string;
}

interface NotificationCenterProps {
  notifications?: Notification[];
  unreadCount?: number;
  onMarkAsRead?: (id: number) => void;
  onDelete?: (id: number) => void;
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'sla_breach':
      return <AlertTriangle className="w-5 h-5 text-red-500" />;
    case 'remediation':
      return <CheckCircle className="w-5 h-5 text-blue-500" />;
    case 'earnings':
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    case 'product_alert':
      return <AlertCircle className="w-5 h-5 text-yellow-500" />;
    default:
      return <Info className="w-5 h-5 text-gray-500" />;
  }
};

const getNotificationColor = (type: string) => {
  switch (type) {
    case 'sla_breach':
      return 'bg-red-50 border-red-200';
    case 'remediation':
      return 'bg-blue-50 border-blue-200';
    case 'earnings':
      return 'bg-green-50 border-green-200';
    case 'product_alert':
      return 'bg-yellow-50 border-yellow-200';
    default:
      return 'bg-gray-50 border-gray-200';
  }
};

export function NotificationCenter({
  notifications = [],
  unreadCount = 0,
  onMarkAsRead,
  onDelete,
}: NotificationCenterProps) {
  const [open, setOpen] = useState(false);
  const [localNotifications, setLocalNotifications] = useState<Notification[]>(notifications);

  useEffect(() => {
    setLocalNotifications(notifications);
  }, [notifications]);

  const handleMarkAsRead = (id: number) => {
    setLocalNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    onMarkAsRead?.(id);
  };

  const handleDelete = (id: number) => {
    setLocalNotifications((prev) => prev.filter((n) => n.id !== id));
    onDelete?.(id);
  };

  return (
    <div className="relative">
      {/* Notification Bell Button */}
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Notifications</h3>
            <button
              onClick={() => setOpen(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <ScrollArea className="h-96">
            {localNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-8">
                <Bell className="w-12 h-12 text-gray-300 mb-2" />
                <p className="text-gray-500 text-sm">No notifications</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {localNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 hover:bg-gray-50 transition ${
                      !notification.read ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-1">
                        {getNotificationIcon(notification.type)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900 text-sm">
                            {notification.title}
                          </p>
                          {!notification.read && (
                            <span className="inline-block w-2 h-2 bg-blue-600 rounded-full"></span>
                          )}
                        </div>

                        <p className="text-gray-600 text-sm mt-1">
                          {notification.message}
                        </p>

                        <p className="text-gray-400 text-xs mt-2">
                          {new Date(notification.createdAt).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex-shrink-0 flex gap-2">
                        {!notification.read && (
                          <button
                            onClick={() => handleMarkAsRead(notification.id)}
                            className="text-gray-400 hover:text-gray-600"
                            title="Mark as read"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          onClick={() => handleDelete(notification.id)}
                          className="text-gray-400 hover:text-gray-600"
                          title="Delete"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {notification.actionUrl && (
                      <div className="mt-2">
                        <a
                          href={notification.actionUrl}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          View Details →
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <div className="p-4 border-t border-gray-200">
            <Button variant="outline" className="w-full" size="sm">
              View All Notifications
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Notification Toast Component
 * Displays temporary toast notifications
 */
export function showNotificationToast(notification: Notification) {
  const icon = getNotificationIcon(notification.type);

  switch (notification.type) {
    case 'sla_breach':
      toast.error(notification.title, {
        description: notification.message,
      });
      break;
    case 'remediation':
      toast.success(notification.title, {
        description: notification.message,
      });
      break;
    case 'earnings':
      toast.success(notification.title, {
        description: notification.message,
      });
      break;
    case 'product_alert':
      toast.warning(notification.title, {
        description: notification.message,
      });
      break;
    default:
      toast.info(notification.title, {
        description: notification.message,
      });
  }
}

/**
 * Notification Preferences Component
 */
export function NotificationPreferences() {
  const [preferences, setPreferences] = useState<Record<string, boolean>>({
    inAppNotifications: true,
    emailNotifications: true,
    slaBreachAlerts: true,
    remediationAlerts: true,
    earningsAlerts: true,
    productAlerts: true,
    dailyDigest: false,
    weeklyReport: true,
  });

  const handleToggle = (key: string) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification Preferences</CardTitle>
        <CardDescription>Manage how you receive notifications</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Notification Channels */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm">Notification Channels</h4>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences['inAppNotifications'] as boolean}
              onChange={() => handleToggle('inAppNotifications')}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm text-gray-700">In-app notifications</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences['emailNotifications'] as boolean}
              onChange={() => handleToggle('emailNotifications')}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm text-gray-700">Email notifications</span>
          </label>
        </div>

        {/* Alert Types */}
        <div className="space-y-3 pt-4 border-t">
          <h4 className="font-medium text-sm">Alert Types</h4>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences['slaBreachAlerts'] as boolean}
              onChange={() => handleToggle('slaBreachAlerts')}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm text-gray-700">SLA breach alerts</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences['remediationAlerts'] as boolean}
              onChange={() => handleToggle('remediationAlerts')}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm text-gray-700">Remediation alerts</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences['earningsAlerts'] as boolean}
              onChange={() => handleToggle('earningsAlerts')}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm text-gray-700">Earnings alerts</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences['productAlerts'] as boolean}
              onChange={() => handleToggle('productAlerts')}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm text-gray-700">Product alerts</span>
          </label>
        </div>

        {/* Digest Options */}
        <div className="space-y-3 pt-4 border-t">
          <h4 className="font-medium text-sm">Digest Options</h4>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences['dailyDigest'] as boolean}
              onChange={() => handleToggle('dailyDigest')}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm text-gray-700">Daily digest email</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences['weeklyReport'] as boolean}
              onChange={() => handleToggle('weeklyReport')}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm text-gray-700">Weekly report</span>
          </label>
        </div>

        <Button className="w-full mt-6">Save Preferences</Button>
      </CardContent>
    </Card>
  );
}
