import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ThumbsUp, ThumbsDown, Star, Loader2 } from "lucide-react";

interface RecommendationFeedbackModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recommendationLogId: number;
  productTitle: string;
  onFeedbackSubmitted?: () => void;
}

/**
 * Recommendation Feedback Modal Component
 * Allows users to provide feedback on recommendation relevance and helpfulness
 */
export default function RecommendationFeedbackModal({
  open,
  onOpenChange,
  recommendationLogId,
  productTitle,
  onFeedbackSubmitted,
}: RecommendationFeedbackModalProps) {
  const [helpful, setHelpful] = useState<boolean | null>(null);
  const [relevance, setRelevance] = useState<number>(3);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // tRPC mutation
  const submitFeedbackMutation = trpc.recommendationFeedback.submitFeedback.useMutation();

  // Handle feedback submission
  const handleSubmit = async () => {
    if (helpful === null) {
      toast.error("Please select if this recommendation was helpful");
      return;
    }

    setIsSubmitting(true);
    try {
      await submitFeedbackMutation.mutateAsync({
        recommendationLogId,
        helpful,
        relevance,
        comment: comment || undefined,
      });

      toast.success("Thank you for your feedback!");
      
      // Reset form
      setHelpful(null);
      setRelevance(3);
      setComment("");
      onOpenChange(false);

      // Notify parent
      if (onFeedbackSubmitted) {
        onFeedbackSubmitted();
      }
    } catch (error) {
      console.error("Failed to submit feedback:", error);
      toast.error("Failed to submit feedback. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>How helpful was this recommendation?</DialogTitle>
          <DialogDescription>
            Your feedback helps us improve recommendations for you and other users
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Product Title */}
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm font-medium text-gray-600">Recommended Product</p>
            <p className="text-sm font-semibold text-gray-900 line-clamp-2">
              {productTitle}
            </p>
          </div>

          {/* Helpful/Not Helpful Selection */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-700">Was this helpful?</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setHelpful(true)}
                className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                  helpful === true
                    ? "border-green-500 bg-green-50"
                    : "border-gray-200 bg-white hover:border-green-300"
                }`}
              >
                <ThumbsUp
                  className={`w-6 h-6 ${
                    helpful === true ? "text-green-600" : "text-gray-400"
                  }`}
                />
                <span className="text-sm font-medium">Yes, helpful</span>
              </button>

              <button
                onClick={() => setHelpful(false)}
                className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                  helpful === false
                    ? "border-red-500 bg-red-50"
                    : "border-gray-200 bg-white hover:border-red-300"
                }`}
              >
                <ThumbsDown
                  className={`w-6 h-6 ${
                    helpful === false ? "text-red-600" : "text-gray-400"
                  }`}
                />
                <span className="text-sm font-medium">Not helpful</span>
              </button>
            </div>
          </div>

          {/* Relevance Rating */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-700">
                How relevant was this recommendation?
              </p>
              <span className="text-sm font-semibold text-blue-600">
                {relevance}/5
              </span>
            </div>

            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() => setRelevance(rating)}
                  className={`p-2 rounded transition-all ${
                    relevance >= rating
                      ? "text-yellow-400"
                      : "text-gray-300 hover:text-yellow-200"
                  }`}
                >
                  <Star
                    className="w-6 h-6 fill-current"
                  />
                </button>
              ))}
            </div>

            <div className="text-xs text-gray-500 text-center">
              {relevance === 1 && "Not relevant at all"}
              {relevance === 2 && "Slightly relevant"}
              {relevance === 3 && "Moderately relevant"}
              {relevance === 4 && "Very relevant"}
              {relevance === 5 && "Extremely relevant"}
            </div>
          </div>

          {/* Optional Comment */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Additional Comments (Optional)
            </label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us more about why you found this recommendation helpful or not helpful..."
              className="resize-none"
              rows={3}
              maxLength={500}
            />
            <p className="text-xs text-gray-500 text-right">
              {comment.length}/500
            </p>
          </div>

          {/* Feedback Tips */}
          <div className="p-3 bg-gray-50 rounded-lg border">
            <p className="text-xs font-semibold text-gray-700 mb-2">💡 Tips:</p>
            <ul className="text-xs text-gray-600 space-y-1">
              <li>• Be specific about why the recommendation was or wasn't helpful</li>
              <li>• Mention if you already knew about this product</li>
              <li>• Suggest what would have been more relevant</li>
            </ul>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || helpful === null}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Feedback"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
