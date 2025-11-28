import { useAlerts } from '@/hooks/useAlerts';
import { AlertNotification } from './AlertNotification';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, AlertCircle } from 'lucide-react';

/**
 * AlertCenter Component
 * Displays real-time alerts from WebSocket connection
 * Typically placed in the header or sidebar of admin dashboards
 */
export function AlertCenter() {
  const { alerts, isConnected, isSubscribed, error, clearAlerts, removeAlert } = useAlerts();

  if (!isConnected) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <AlertCircle className="h-4 w-4" />
        <span>Alerts disconnected</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Connection Status */}
      <div className="flex items-center gap-2 text-xs text-gray-600">
        <Bell className="h-3 w-3 text-green-600 animate-pulse" />
        <span>
          {isSubscribed ? 'Receiving alerts' : 'Connecting...'}
        </span>
      </div>

      {/* Error Display */}
      {error && (
        <Card className="border-red-200 bg-red-50 p-2">
          <p className="text-xs text-red-700">{error}</p>
        </Card>
      )}

      {/* Alerts List */}
      {alerts.length > 0 && (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {alerts.map((alert, index) => (
            <div key={index}>
              <AlertNotification
                alert={alert}
                onClose={() => removeAlert(index)}
              />
            </div>
          ))}

          {/* Clear All Button */}
          {alerts.length > 1 && (
            <Button
              size="sm"
              variant="outline"
              onClick={clearAlerts}
              className="w-full"
            >
              Clear All Alerts
            </Button>
          )}
        </div>
      )}

      {/* No Alerts State */}
      {alerts.length === 0 && isSubscribed && (
        <div className="text-center py-4">
          <Bell className="h-8 w-8 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-500">No alerts at this time</p>
        </div>
      )}
    </div>
  );
}
