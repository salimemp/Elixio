import { useState, useCallback } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { AlertTriangle, CheckCircle, Loader2, Trash2 } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface FlaggedItem {
  id: string;
  contentId: string;
  contentType: string;
  mlConfidence: number;
  flagType: string;
  status: 'pending' | 'approved' | 'rejected';
}

interface BatchModerationSelectionProps {
  items: FlaggedItem[];
  onRefresh: () => void;
}

/**
 * BatchModerationSelection Component
 * Enables bulk selection and action on flagged content items
 */
export function BatchModerationSelection({
  items,
  onRefresh,
}: BatchModerationSelectionProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const batchApproveMutation = trpc.dashboards.batchApproveFlaggedContent.useMutation();
  const batchRejectMutation = trpc.dashboards.batchRejectFlaggedContent.useMutation();

  /**
   * Toggle item selection
   */
  const toggleSelection = useCallback((itemId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  }, []);

  /**
   * Select all items
   */
  const selectAll = useCallback(() => {
    setSelectedIds(new Set(items.map((item) => item.id)));
  }, [items]);

  /**
   * Deselect all items
   */
  const deselectAll = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  /**
   * Handle bulk approve
   */
  const handleBulkApprove = async () => {
    if (selectedIds.size === 0) {
      toast.error('No items selected');
      return;
    }

    setIsProcessing(true);
    try {
      const itemsArray = Array.from(selectedIds);
      const batchSize = 100;

      for (let i = 0; i < itemsArray.length; i += batchSize) {
        const batch = itemsArray.slice(i, i + batchSize);
        await batchApproveMutation.mutateAsync({
          contentIds: batch,
          adminNotes: 'Bulk approved via batch moderation',
        });

        // Update progress
        const currentProgress = Math.min(
          ((i + batchSize) / itemsArray.length) * 100,
          100
        );
        setProgress(currentProgress);
      }

      toast.success(`Approved ${selectedIds.size} items`);
      setSelectedIds(new Set());
      setProgress(0);
      onRefresh();
    } catch (error) {
      toast.error('Failed to approve items');
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Handle bulk reject
   */
  const handleBulkReject = async () => {
    if (selectedIds.size === 0) {
      toast.error('No items selected');
      return;
    }

    setIsProcessing(true);
    try {
      const itemsArray = Array.from(selectedIds);
      const batchSize = 100;

      for (let i = 0; i < itemsArray.length; i += batchSize) {
        const batch = itemsArray.slice(i, i + batchSize);
        await batchRejectMutation.mutateAsync({
          contentIds: batch,
          adminNotes: 'Bulk rejected via batch moderation',
        });

        // Update progress
        const currentProgress = Math.min(
          ((i + batchSize) / itemsArray.length) * 100,
          100
        );
        setProgress(currentProgress);
      }

      toast.success(`Rejected ${selectedIds.size} items`);
      setSelectedIds(new Set());
      setProgress(0);
      onRefresh();
    } catch (error) {
      toast.error('Failed to reject items');
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedCount = selectedIds.size;
  const totalCount = items.length;
  const isAllSelected = selectedCount === totalCount && totalCount > 0;

  return (
    <div className="space-y-4">
      {/* Selection Controls */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <Checkbox
              checked={isAllSelected}
              onCheckedChange={(checked) => {
                if (checked) {
                  selectAll();
                } else {
                  deselectAll();
                }
              }}
              aria-label="Select all items"
            />
            <span className="text-sm font-medium">
              {selectedCount} of {totalCount} selected
            </span>
          </div>
          {selectedCount > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={deselectAll}
            >
              Clear Selection
            </Button>
          )}
        </div>

        {/* Progress Indicator */}
        {isProcessing && (
          <div className="space-y-2 mb-4">
            <div className="flex items-center justify-between text-sm">
              <span>Processing...</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="default"
            onClick={handleBulkApprove}
            disabled={selectedCount === 0 || isProcessing}
            className="gap-2"
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle className="h-4 w-4" />
            )}
            Approve Selected ({selectedCount})
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={handleBulkReject}
            disabled={selectedCount === 0 || isProcessing}
            className="gap-2"
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            Reject Selected ({selectedCount})
          </Button>
        </div>
      </Card>

      {/* Items List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {items.map((item) => (
          <Card
            key={item.id}
            className={`p-3 cursor-pointer transition-colors ${
              selectedIds.has(item.id)
                ? 'bg-accent border-accent'
                : 'hover:bg-muted'
            }`}
            onClick={() => toggleSelection(item.id)}
          >
            <div className="flex items-start gap-3">
              <Checkbox
                checked={selectedIds.has(item.id)}
                onCheckedChange={() => toggleSelection(item.id)}
                onClick={(e) => e.stopPropagation()}
                className="mt-1"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium">
                    {item.contentType} #{item.contentId}
                  </span>
                  <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-700">
                    {item.flagType}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <AlertTriangle className="h-3 w-3" />
                  <span>
                    Confidence: {(item.mlConfidence * 100).toFixed(1)}%
                  </span>
                </div>
                {item.status !== 'pending' && (
                  <div className="text-xs text-muted-foreground mt-1">
                    Status: <span className="font-medium">{item.status}</span>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {items.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No flagged items to review</p>
        </Card>
      )}
    </div>
  );
}
