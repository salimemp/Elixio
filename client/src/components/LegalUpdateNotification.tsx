import { useState, useEffect } from 'react';
import { AlertCircle, X, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

interface LegalUpdate {
  id: string;
  type: 'terms' | 'privacy' | 'cookie';
  title: string;
  description: string;
  effectiveDate: string;
  documentUrl: string;
  priority: 'low' | 'medium' | 'high';
}

const recentUpdates: LegalUpdate[] = [
  {
    id: 'update-001',
    type: 'privacy',
    title: 'Privacy Policy Updated',
    description: 'We have updated our Privacy Policy to include enhanced data protection measures and improved transparency about data usage.',
    effectiveDate: 'December 1, 2024',
    documentUrl: '/privacy-policy',
    priority: 'high',
  },
  {
    id: 'update-002',
    type: 'terms',
    title: 'Terms of Use Clarification',
    description: 'Minor clarifications have been made to our Terms of Use regarding dispute resolution procedures.',
    effectiveDate: 'November 28, 2024',
    documentUrl: '/terms',
    priority: 'medium',
  },
];

export default function LegalUpdateNotification() {
  const [notifications, setNotifications] = useState<LegalUpdate[]>([]);
  const [dismissedNotifications, setDismissedNotifications] = useState<Set<string>>(new Set());
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    // Load dismissed notifications from localStorage
    const stored = localStorage.getItem('dismissedLegalNotifications');
    if (stored) {
      try {
        setDismissedNotifications(new Set(JSON.parse(stored)));
      } catch (e) {
        console.error('Failed to parse dismissed notifications:', e);
      }
    }

    // Filter out dismissed notifications
    const activeNotifications = recentUpdates.filter(
      (update) => !dismissedNotifications.has(update.id)
    );
    setNotifications(activeNotifications);
  }, []);

  const handleDismiss = (id: string) => {
    const newDismissed = new Set(dismissedNotifications);
    newDismissed.add(id);
    setDismissedNotifications(newDismissed);
    localStorage.setItem('dismissedLegalNotifications', JSON.stringify(Array.from(newDismissed)));

    // Remove from notifications
    setNotifications(notifications.filter((n) => n.id !== id));

    // Adjust current index if needed
    if (currentIndex >= notifications.length - 1) {
      setCurrentIndex(Math.max(0, notifications.length - 2));
    }
  };

  const handleDismissAll = () => {
    const newDismissed = new Set(dismissedNotifications);
    notifications.forEach((n) => newDismissed.add(n.id));
    setDismissedNotifications(newDismissed);
    localStorage.setItem('dismissedLegalNotifications', JSON.stringify(Array.from(newDismissed)));
    setNotifications([]);
  };

  if (notifications.length === 0) {
    return null;
  }

  const currentNotification = notifications[currentIndex];
  const priorityColors = {
    low: 'bg-blue-500/20 border-blue-500/30 text-blue-200',
    medium: 'bg-yellow-500/20 border-yellow-500/30 text-yellow-200',
    high: 'bg-red-500/20 border-red-500/30 text-red-200',
  };

  const priorityTextColors = {
    low: 'text-blue-300',
    medium: 'text-yellow-300',
    high: 'text-red-300',
  };

  return (
    <div className={`fixed top-0 left-0 right-0 z-50 border-b ${priorityColors[currentNotification.priority]}`}>
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-start gap-4">
        {/* Icon */}
        <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${priorityTextColors[currentNotification.priority]}`} />

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white mb-1">{currentNotification.title}</h3>
          <p className="text-sm opacity-90 mb-3">{currentNotification.description}</p>
          <div className="flex items-center gap-2 text-xs opacity-75">
            <span>Effective: {currentNotification.effectiveDate}</span>
            {notifications.length > 1 && (
              <span>• {currentIndex + 1} of {notifications.length}</span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <Link href={currentNotification.documentUrl}>
            <Button
              size="sm"
              variant="outline"
              className="border-current text-current hover:bg-white/10"
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              View
            </Button>
          </Link>

          {notifications.length > 1 && (
            <Button
              size="sm"
              variant="outline"
              className="border-current text-current hover:bg-white/10"
              onClick={() => setCurrentIndex((currentIndex + 1) % notifications.length)}
            >
              Next
            </Button>
          )}

          <Button
            size="sm"
            variant="outline"
            className="border-current text-current hover:bg-white/10"
            onClick={() => handleDismiss(currentNotification.id)}
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      </div>

      {/* Progress indicator for multiple notifications */}
      {notifications.length > 1 && (
        <div className="h-1 bg-white/10">
          <div
            className="h-full bg-white/30 transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / notifications.length) * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}
