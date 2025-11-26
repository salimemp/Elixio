import { useState } from 'react';
import { Star, ThumbsUp, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

/**
 * Reviews List Component
 * Displays product/creator reviews with ratings and photos
 */

interface Review {
  id: string;
  authorName: string;
  authorImage: string;
  rating: number;
  title: string;
  content: string;
  photos: string[];
  isRecommended: boolean;
  helpfulCount: number;
  createdAt: Date;
  verified: boolean;
}

interface ReviewsListProps {
  reviews: Review[];
  averageRating?: number;
  totalReviews?: number;
  ratingDistribution?: Record<number, number>;
  onWriteReview?: () => void;
}

export function ReviewsList({
  reviews,
  averageRating = 4.5,
  totalReviews = 0,
  ratingDistribution = {},
  onWriteReview,
}: ReviewsListProps) {
  const [sortBy, setSortBy] = useState<'helpful' | 'recent' | 'rating'>('helpful');
  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [helpfulReviews, setHelpfulReviews] = useState<Set<string>>(new Set());

  const filteredReviews = reviews
    .filter((r) => !filterRating || r.rating === filterRating)
    .sort((a, b) => {
      if (sortBy === 'helpful') return b.helpfulCount - a.helpfulCount;
      if (sortBy === 'recent') return b.createdAt.getTime() - a.createdAt.getTime();
      return b.rating - a.rating;
    });

  const handleHelpful = (reviewId: string) => {
    setHelpfulReviews((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(reviewId)) {
        newSet.delete(reviewId);
      } else {
        newSet.add(reviewId);
      }
      return newSet;
    });
    toast.success('Thank you for your feedback!');
  };

  return (
    <div className="space-y-8">
      {/* Summary */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Average Rating */}
          <div>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-bold text-gray-900">
                {averageRating.toFixed(1)}
              </span>
              <div className="flex gap-0.5">
                {Array.from({ length: Math.round(averageRating) }).map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Based on {totalReviews} reviews
            </p>
            <Button onClick={onWriteReview} className="w-full">
              Write a Review
            </Button>
          </div>

          {/* Rating Distribution */}
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = ratingDistribution[star] || 0;
              const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setFilterRating(filterRating === star ? null : star)
                    }
                    className={`text-sm font-medium w-12 text-right transition ${
                      filterRating === star
                        ? 'text-purple-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {star} ★
                  </button>
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-400 transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-12 text-right">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters and Sort */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {filterRating && (
            <Badge
              variant="secondary"
              className="cursor-pointer"
              onClick={() => setFilterRating(null)}
            >
              {filterRating} ★ ✕
            </Badge>
          )}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="helpful">Most Helpful</option>
          <option value="recent">Most Recent</option>
          <option value="rating">Highest Rating</option>
        </select>
      </div>

      {/* Reviews */}
      <div className="space-y-6">
        {filteredReviews.length > 0 ? (
          filteredReviews.map((review) => (
            <div key={review.id} className="border-b pb-6 last:border-b-0">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <img
                    src={review.authorImage}
                    alt={review.authorName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900">
                        {review.authorName}
                      </p>
                      {review.verified && (
                        <Badge className="bg-green-100 text-green-800 text-xs">
                          Verified Purchase
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      {Math.floor(
                        (Date.now() - review.createdAt.getTime()) /
                          (24 * 60 * 60 * 1000)
                      )}{' '}
                      days ago
                    </p>
                  </div>
                </div>

                {/* Rating */}
                <div className="flex gap-0.5">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
              </div>

              {/* Title and Content */}
              <div className="mb-3">
                <h4 className="font-semibold text-gray-900 mb-1">
                  {review.title}
                </h4>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {review.content}
                </p>
              </div>

              {/* Photos */}
              {review.photos.length > 0 && (
                <div className="flex gap-2 mb-3 overflow-x-auto">
                  {review.photos.map((photo, idx) => (
                    <img
                      key={idx}
                      src={photo}
                      alt={`Review photo ${idx}`}
                      className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                    />
                  ))}
                </div>
              )}

              {/* Recommendation Badge */}
              {review.isRecommended && (
                <Badge className="mb-3 bg-green-100 text-green-800">
                  ✓ Recommended
                </Badge>
              )}

              {/* Actions */}
              <div className="flex items-center gap-4">
                <button
                  onClick={() => handleHelpful(review.id)}
                  className={`flex items-center gap-1 text-sm transition ${
                    helpfulReviews.has(review.id)
                      ? 'text-purple-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <ThumbsUp className="w-4 h-4" />
                  Helpful ({review.helpfulCount})
                </button>
                <button className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
                  <Flag className="w-4 h-4" />
                  Report
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">No reviews yet</p>
            <Button onClick={onWriteReview}>Be the first to review</Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReviewsList;
