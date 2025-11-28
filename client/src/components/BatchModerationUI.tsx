import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, CheckCircle2, AlertCircle, Trash2 } from "lucide-react";

interface FlaggedItem {
  id: number;
  contentId: string;
  contentType: string;
  text: string;
  confidence: number;
  hateSpeechScore: number;
  toxicityScore: number;
  spamScore: number;
  adminAction: string;
  flaggedAt: Date;
}

interface BatchModerationUIProps {
  items: FlaggedItem[];
  onRefresh?: () => void;
}

/**
 * Batch Moderation UI Component
 * Allows admins to select multiple flagged items and perform bulk actions
 */
export default function BatchModerationUI({
  items,
  onRefresh,
}: BatchModerationUIProps) {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [batchAction, setBatchAction] = useState<"APPROVE" | "REJECT" | null>(
    null
  );
  const [notes, setNotes] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // tRPC mutations
  const createBatchMutation = trpc.batchModeration.createBatchAction.useMutation();
  const executeBatchMutation = trpc.batchModeration.executeBatchAction.useMutation();
  const getBatchHistoryQuery = trpc.batchModeration.getBatchHistory.useQuery({
    limit: 10,
    status: "all",
  });

  // Calculate statistics
  const stats = useMemo(() => {
    const selectedItems = items.filter((item) => selectedIds.has(item.id));
    const avgConfidence =
      selectedItems.length > 0
        ? selectedItems.reduce((sum, item) => sum + item.confidence, 0) /
          selectedItems.length
        : 0;

    return {
      totalSelected: selectedItems.length,
      avgConfidence: avgConfidence.toFixed(2),
      avgHateSpeech: (
        selectedItems.reduce((sum, item) => sum + item.hateSpeechScore, 0) /
        (selectedItems.length || 1)
      ).toFixed(2),
      avgToxicity: (
        selectedItems.reduce((sum, item) => sum + item.toxicityScore, 0) /
        (selectedItems.length || 1)
      ).toFixed(2),
      avgSpam: (
        selectedItems.reduce((sum, item) => sum + item.spamScore, 0) /
        (selectedItems.length || 1)
      ).toFixed(2),
    };
  }, [selectedIds, items]);

  // Handle checkbox changes
  const handleSelectItem = (id: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  // Select all items
  const handleSelectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map((item) => item.id)));
    }
  };

  // Create and execute batch action
  const handleBatchAction = async (action: "APPROVE" | "REJECT") => {
    if (selectedIds.size === 0) {
      toast.error("Please select at least one item");
      return;
    }

    setIsProcessing(true);
    try {
      // Create batch action
      const batchResult = await createBatchMutation.mutateAsync({
        contentIds: Array.from(selectedIds),
        action,
        notes: notes || undefined,
      });

      toast.success(`Batch created with ${batchResult.totalItems} items`);

      // Execute batch action
      const execResult = await executeBatchMutation.mutateAsync({
        batchId: batchResult.batchId,
      });

      toast.success(
        `Successfully ${action.toLowerCase()}ed ${execResult.processedItems} items`
      );

      // Reset state
      setSelectedIds(new Set());
      setBatchAction(null);
      setNotes("");

      // Refresh data
      if (onRefresh) {
        onRefresh();
      }

      // Refetch batch history
      getBatchHistoryQuery.refetch();
    } catch (error) {
      console.error("Batch action failed:", error);
      toast.error("Failed to process batch action");
    } finally {
      setIsProcessing(false);
    }
  };

  // Get severity color
  const getSeverityColor = (score: number) => {
    if (score >= 0.8) return "text-red-600 bg-red-50";
    if (score >= 0.6) return "text-orange-600 bg-orange-50";
    if (score >= 0.4) return "text-yellow-600 bg-yellow-50";
    return "text-green-600 bg-green-50";
  };

  return (
    <div className="space-y-6">
      {/* Batch Statistics */}
      {selectedIds.size > 0 && (
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-600">Selected</p>
              <p className="text-2xl font-bold text-blue-600">
                {stats.totalSelected}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Confidence</p>
              <p className="text-2xl font-bold text-blue-600">
                {stats.avgConfidence}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Hate Speech</p>
              <p className="text-2xl font-bold text-orange-600">
                {stats.avgHateSpeech}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Toxicity</p>
              <p className="text-2xl font-bold text-red-600">
                {stats.avgToxicity}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Spam</p>
              <p className="text-2xl font-bold text-yellow-600">
                {stats.avgSpam}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Batch Action Controls */}
      {selectedIds.size > 0 && (
        <Card className="p-4 border-2 border-blue-300 bg-blue-50">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Admin Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about this batch action..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => handleBatchAction("APPROVE")}
                disabled={isProcessing}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Approve ({selectedIds.size})
                  </>
                )}
              </Button>

              <Button
                onClick={() => handleBatchAction("REJECT")}
                disabled={isProcessing}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 mr-2" />
                    Reject ({selectedIds.size})
                  </>
                )}
              </Button>

              <Button
                onClick={() => setSelectedIds(new Set())}
                variant="outline"
                disabled={isProcessing}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Select All Header */}
      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
        <Checkbox
          checked={selectedIds.size === items.length && items.length > 0}
          onChange={handleSelectAll}
          id="select-all"
        />
        <label
          htmlFor="select-all"
          className="flex-1 font-medium cursor-pointer text-sm"
        >
          Select All ({items.length} items)
        </label>
        <span className="text-sm text-gray-600">
          {selectedIds.size} selected
        </span>
      </div>

      {/* Flagged Items List */}
      <div className="space-y-3">
        {items.map((item) => (
          <Card
            key={item.id}
            className={`p-4 border-l-4 transition-colors ${
              selectedIds.has(item.id)
                ? "border-l-blue-500 bg-blue-50"
                : "border-l-gray-300"
            }`}
          >
            <div className="flex gap-4">
              {/* Checkbox */}
              <div className="flex items-start pt-1">
                <Checkbox
                  checked={selectedIds.has(item.id)}
                  onChange={() => handleSelectItem(item.id)}
                  id={`item-${item.id}`}
                />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div>
                    <p className="font-medium text-sm text-gray-900">
                      {item.contentType.toUpperCase()}
                    </p>
                    <p className="text-xs text-gray-500">
                      ID: {item.contentId}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-gray-600">
                    {new Date(item.flaggedAt).toLocaleDateString()}
                  </span>
                </div>

                {/* Content Preview */}
                <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                  {item.text}
                </p>

                {/* ML Scores */}
                <div className="grid grid-cols-4 gap-2 mb-3">
                  <div className={`p-2 rounded text-center ${getSeverityColor(item.confidence)}`}>
                    <p className="text-xs font-medium">Confidence</p>
                    <p className="text-sm font-bold">
                      {(item.confidence * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div className={`p-2 rounded text-center ${getSeverityColor(item.hateSpeechScore)}`}>
                    <p className="text-xs font-medium">Hate Speech</p>
                    <p className="text-sm font-bold">
                      {(item.hateSpeechScore * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div className={`p-2 rounded text-center ${getSeverityColor(item.toxicityScore)}`}>
                    <p className="text-xs font-medium">Toxicity</p>
                    <p className="text-sm font-bold">
                      {(item.toxicityScore * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div className={`p-2 rounded text-center ${getSeverityColor(item.spamScore)}`}>
                    <p className="text-xs font-medium">Spam</p>
                    <p className="text-sm font-bold">
                      {(item.spamScore * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-gray-600">
                    Status:
                  </span>
                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded ${
                      item.adminAction === "APPROVED"
                        ? "bg-green-100 text-green-800"
                        : item.adminAction === "REJECTED"
                        ? "bg-red-100 text-red-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {item.adminAction}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {items.length === 0 && (
        <Card className="p-8 text-center">
          <AlertCircle className="w-12 h-12 mx-auto text-gray-400 mb-3" />
          <p className="text-gray-600">No flagged content to moderate</p>
        </Card>
      )}

      {/* Batch History */}
      {getBatchHistoryQuery.data && getBatchHistoryQuery.data.batches.length > 0 && (
        <Card className="p-4 border-t-2">
          <h3 className="font-semibold text-sm mb-3">Recent Batch Actions</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {getBatchHistoryQuery.data.batches.slice(0, 5).map((batch) => (
              <div
                key={batch.id}
                className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm"
              >
                <div>
                  <p className="font-medium">
                    {batch.action} - {batch.totalItems} items
                  </p>
                  <p className="text-xs text-gray-600">
                    {new Date(batch.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-gray-600">
                    {batch.progressPercent}%
                  </p>
                  <p className="text-xs text-gray-500">{batch.status}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
