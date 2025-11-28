import { Alert, FlaggedContentAlert, BatchModerationAlert, CreatorChurnAlert, AnalyticsUpdateAlert } from '@/hooks/useAlerts';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, AlertTriangle, CheckCircle, TrendingDown, BarChart3 } from 'lucide-react';
import { useLocation } from 'wouter';

interface AlertNotificationProps {
  alert: Alert;
  onClose: () => void;
}

/**
 * AlertNotification Component
 * Displays different alert types with appropriate styling and actions
 */
export function AlertNotification({ alert, onClose }: AlertNotificationProps) {
  const [, setLocation] = useLocation();

  const renderFlaggedContentAlert = (data: FlaggedContentAlert) => (
    <Card className="border-l-4 border-l-red-500 bg-red-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold text-red-900">High-Confidence Content Flagged</h3>
            <p className="text-sm text-red-800 mt-1">
              Content ID: {data.contentId}
            </p>
            <p className="text-sm text-red-800">
              Confidence: {(data.mlConfidence * 100).toFixed(1)}% • Type: {data.flagType}
            </p>
            <p className="text-xs text-red-700 mt-2">
              Priority: <span className="font-semibold uppercase">{data.priority}</span>
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-red-600 hover:text-red-800 flex-shrink-0"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="mt-3 flex gap-2">
        <Button
          size="sm"
          variant="default"
          onClick={() => {
            setLocation(data.actionUrl);
            onClose();
          }}
        >
          Review Content
        </Button>
      </div>
    </Card>
  );

  const renderBatchModerationAlert = (data: BatchModerationAlert) => (
    <Card className="border-l-4 border-l-green-500 bg-green-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold text-green-900">Batch Moderation Complete</h3>
            <p className="text-sm text-green-800 mt-1">
              Processed: {data.processed} items
            </p>
            <p className="text-sm text-green-800">
              Approved: {data.approved} • Rejected: {data.rejected}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-green-600 hover:text-green-800 flex-shrink-0"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </Card>
  );

  const renderCreatorChurnAlert = (data: CreatorChurnAlert) => (
    <Card className="border-l-4 border-l-yellow-500 bg-yellow-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <TrendingDown className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold text-yellow-900">Creator Churn Risk Alert</h3>
            <p className="text-sm text-yellow-800 mt-1">
              Creator: {data.creatorName}
            </p>
            <p className="text-sm text-yellow-800">
              Churn Risk: {(data.churnRisk * 100).toFixed(1)}%
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-yellow-600 hover:text-yellow-800 flex-shrink-0"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="mt-3 flex gap-2">
        <Button
          size="sm"
          variant="default"
          onClick={() => {
            setLocation(data.actionUrl);
            onClose();
          }}
        >
          View Creator
        </Button>
      </div>
    </Card>
  );

  const renderAnalyticsUpdateAlert = (data: AnalyticsUpdateAlert) => (
    <Card className="border-l-4 border-l-blue-500 bg-blue-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <BarChart3 className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold text-blue-900">Analytics Updated</h3>
            <p className="text-sm text-blue-800 mt-1">
              Type: {data.type.charAt(0).toUpperCase() + data.type.slice(1)}
            </p>
            {data.metrics && (
              <p className="text-xs text-blue-700 mt-2">
                {Object.entries(data.metrics)
                  .slice(0, 2)
                  .map(([key, value]) => `${key}: ${value}`)
                  .join(' • ')}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-blue-600 hover:text-blue-800 flex-shrink-0"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </Card>
  );

  switch (alert.type) {
    case 'flagged-content':
      return renderFlaggedContentAlert(alert.data);
    case 'batch-moderation':
      return renderBatchModerationAlert(alert.data);
    case 'creator-churn':
      return renderCreatorChurnAlert(alert.data);
    case 'analytics-update':
      return renderAnalyticsUpdateAlert(alert.data);
    default:
      return null;
  }
}
