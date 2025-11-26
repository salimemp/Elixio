import { useState } from 'react';
import { Star, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

/**
 * Review Form Component
 * Allows users to submit product/creator reviews with ratings and photos
 */

interface ReviewFormProps {
  productId?: string;
  creatorId?: string;
  onSubmit?: (review: ReviewData) => void;
  onClose?: () => void;
}

export interface ReviewData {
  rating: number;
  title: string;
  content: string;
  photos: File[];
  isRecommended: boolean;
}

export function ReviewForm({
  productId,
  creatorId,
  onSubmit,
  onClose,
}: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [isRecommended, setIsRecommended] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (photos.length + files.length > 5) {
      toast.error('Maximum 5 photos allowed');
      return;
    }
    setPhotos((prev) => [...prev, ...files]);
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    if (!title.trim()) {
      toast.error('Please enter a review title');
      return;
    }
    if (!content.trim()) {
      toast.error('Please enter your review');
      return;
    }

    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      const reviewData: ReviewData = {
        rating,
        title,
        content,
        photos,
        isRecommended,
      };

      onSubmit?.(reviewData);
      toast.success('Review submitted successfully!');
      onClose?.();
    } catch (error) {
      toast.error('Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Rating */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-3">
          Rating
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="transition"
            >
              <Star
                className={`w-8 h-8 ${
                  star <= (hoverRating || rating)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-gray-300'
                }`}
              />
            </button>
          ))}
        </div>
        <p className="text-sm text-gray-600 mt-2">
          {rating > 0 && `${rating} out of 5 stars`}
        </p>
      </div>

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">
          Review Title
        </label>
        <input
          type="text"
          placeholder="Summarize your experience..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <p className="text-xs text-gray-500 mt-1">{title.length}/100</p>
      </div>

      {/* Content */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">
          Your Review
        </label>
        <Textarea
          placeholder="Share your experience with this product/creator..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={1000}
          rows={5}
          className="w-full"
        />
        <p className="text-xs text-gray-500 mt-1">{content.length}/1000</p>
      </div>

      {/* Photos */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">
          Add Photos (Optional)
        </label>
        <div className="space-y-3">
          {photos.length < 5 && (
            <label className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-purple-400 transition">
              <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">
                Click to upload photos ({photos.length}/5)
              </p>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          )}

          {photos.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {photos.map((photo, index) => (
                <div key={index} className="relative">
                  <img
                    src={URL.createObjectURL(photo)}
                    alt={`Preview ${index}`}
                    className="w-full h-24 object-cover rounded-lg"
                  />
                  <button
                    onClick={() => handleRemovePhoto(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recommendation */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="recommend"
          checked={isRecommended}
          onChange={(e) => setIsRecommended(e.target.checked)}
          className="w-4 h-4 rounded"
        />
        <label htmlFor="recommend" className="text-sm text-gray-700">
          I recommend this product/creator to others
        </label>
      </div>

      {/* Actions */}
      <div className="flex gap-2 justify-end">
        <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit Review'}
        </Button>
      </div>
    </div>
  );
}

export default ReviewForm;
