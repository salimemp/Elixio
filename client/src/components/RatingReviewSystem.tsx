import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Star, ThumbsUp, Flag, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

interface Review {
  id: string;
  author: string;
  rating: number;
  title: string;
  content: string;
  date: string;
  helpful: number;
  verified: boolean;
  status: 'approved' | 'pending' | 'rejected';
}

interface RatingReviewSystemProps {
  productId: string;
  productName: string;
  currentRating?: number;
  totalReviews?: number;
}

const mockReviews: Review[] = [
  {
    id: '1',
    author: 'John Smith',
    rating: 5,
    title: 'Excellent product, highly recommend!',
    content: 'This product exceeded my expectations. The quality is outstanding and the support team was very helpful.',
    date: '2024-11-20',
    helpful: 24,
    verified: true,
    status: 'approved',
  },
  {
    id: '2',
    author: 'Sarah Wilson',
    rating: 4,
    title: 'Great quality with minor issues',
    content: 'Overall very satisfied with this purchase. Documentation could be more detailed but the product itself is excellent.',
    date: '2024-11-18',
    helpful: 12,
    verified: true,
    status: 'approved',
  },
  {
    id: '3',
    author: 'Mike Johnson',
    rating: 3,
    title: 'Average, expected more',
    content: 'The product works as described but nothing special. For the price, I expected better features.',
    date: '2024-11-15',
    helpful: 8,
    verified: true,
    status: 'approved',
  },
];

export default function RatingReviewSystem({
  productId,
  productName,
  currentRating = 4.2,
  totalReviews = 47,
}: RatingReviewSystemProps) {
  const [reviews, setReviews] = useState<Review[]>(mockReviews);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [newReview, setNewReview] = useState({
    title: '',
    content: '',
    rating: 5,
  });

  const ratingDistribution = {
    5: 28,
    4: 12,
    3: 5,
    2: 1,
    1: 1,
  };

  const handleSubmitReview = () => {
    if (!newReview.title.trim() || !newReview.content.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    const review: Review = {
      id: Date.now().toString(),
      author: 'Current User',
      rating: newReview.rating,
      title: newReview.title,
      content: newReview.content,
      date: new Date().toISOString().split('T')[0],
      helpful: 0,
      verified: true,
      status: 'pending',
    };

    setReviews([review, ...reviews]);
    setNewReview({ title: '', content: '', rating: 5 });
    setShowReviewDialog(false);
    toast.success('Review submitted for moderation');
  };

  const handleHelpful = (id: string) => {
    setReviews(reviews.map(r =>
      r.id === id ? { ...r, helpful: r.helpful + 1 } : r
    ));
  };

  const handleReportReview = (id: string) => {
    toast.success('Review reported for moderation');
  };

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <Card className="bg-white/10 border-white/20">
        <CardHeader>
          <CardTitle className="text-white">Customer Reviews</CardTitle>
          <CardDescription className="text-purple-300">{productName}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Overall Rating */}
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="text-5xl font-bold text-white">{currentRating}</div>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.floor(currentRating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-400'
                    }`}
                  />
                ))}
              </div>
              <p className="text-purple-300 text-sm">{totalReviews} verified reviews</p>
              <Button
                onClick={() => setShowReviewDialog(true)}
                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white mt-4"
              >
                Write a Review
              </Button>
            </div>

            {/* Rating Distribution */}
            <div className="space-y-3">
              {[5, 4, 3, 2, 1].map((rating) => (
                <div key={rating} className="flex items-center gap-3">
                  <div className="flex items-center gap-1 w-12">
                    {[...Array(rating)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    ))}
                    {[...Array(5 - rating)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 text-gray-400" />
                    ))}
                  </div>
                  <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-yellow-400 to-yellow-500"
                      style={{ width: `${(ratingDistribution[rating as keyof typeof ratingDistribution] / totalReviews) * 100}%` }}
                    />
                  </div>
                  <span className="text-purple-300 text-sm w-8 text-right">
                    {ratingDistribution[rating as keyof typeof ratingDistribution]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reviews List */}
      <Card className="bg-white/10 border-white/20">
        <CardHeader>
          <CardTitle className="text-white">Recent Reviews</CardTitle>
          <CardDescription className="text-purple-300">Sorted by most helpful</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="border border-white/10 rounded-lg p-4 space-y-3 hover:bg-white/5 transition-colors">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-white font-semibold">{review.author}</p>
                    {review.verified && (
                      <Badge className="bg-green-500/30 text-green-300 border-green-500/50 border text-xs">
                        Verified
                      </Badge>
                    )}
                    {review.status === 'pending' && (
                      <Badge className="bg-yellow-500/30 text-yellow-300 border-yellow-500/50 border text-xs">
                        Pending
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-purple-300">{review.date}</p>
                </div>

                {/* Rating */}
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < review.rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-400'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Title and Content */}
              <div className="space-y-2">
                <h4 className="text-white font-semibold">{review.title}</h4>
                <p className="text-purple-200 text-sm">{review.content}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-4 pt-2 border-t border-white/10">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleHelpful(review.id)}
                  className="text-purple-300 hover:text-purple-100 gap-1 h-8"
                >
                  <ThumbsUp className="w-3 h-3" />
                  <span className="text-xs">Helpful ({review.helpful})</span>
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleReportReview(review.id)}
                  className="text-purple-300 hover:text-purple-100 gap-1 h-8 ml-auto"
                >
                  <Flag className="w-3 h-3" />
                  <span className="text-xs">Report</span>
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent className="bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 border-white/20">
          <DialogHeader>
            <DialogTitle className="text-white">Write a Review</DialogTitle>
            <DialogDescription className="text-purple-300">
              Share your experience with {productName}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Rating */}
            <div className="space-y-2">
              <label className="text-white text-sm font-medium">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setNewReview({ ...newReview, rating })}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        rating <= newReview.rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-400'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div className="space-y-2">
              <label className="text-white text-sm font-medium">Review Title</label>
              <Input
                placeholder="Sum up your experience"
                value={newReview.title}
                onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                className="bg-white/10 border-white/20 text-white"
              />
            </div>

            {/* Content */}
            <div className="space-y-2">
              <label className="text-white text-sm font-medium">Your Review</label>
              <textarea
                placeholder="Share your detailed experience..."
                value={newReview.content}
                onChange={(e) => setNewReview({ ...newReview, content: e.target.value })}
                className="w-full bg-white/10 border border-white/20 text-white rounded-md px-3 py-2 min-h-[120px]"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowReviewDialog(false)}
              className="border-white/20 text-purple-200 hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitReview}
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
            >
              Submit Review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
