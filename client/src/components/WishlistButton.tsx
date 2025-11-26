import { useState } from 'react';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

/**
 * Wishlist Button Component
 * Allows users to add/remove products from wishlist
 */

interface WishlistButtonProps {
  productId: string;
  isWishlisted?: boolean;
  onToggle?: (productId: string, isWishlisted: boolean) => void;
  variant?: 'default' | 'icon' | 'compact';
  className?: string;
}

export function WishlistButton({
  productId,
  isWishlisted = false,
  onToggle,
  variant = 'default',
  className = '',
}: WishlistButtonProps) {
  const [isFavorited, setIsFavorited] = useState(isWishlisted);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 300));

      const newState = !isFavorited;
      setIsFavorited(newState);
      onToggle?.(productId, newState);

      toast.success(
        newState ? 'Added to wishlist' : 'Removed from wishlist'
      );
    } catch (error) {
      toast.error('Failed to update wishlist');
    } finally {
      setIsLoading(false);
    }
  };

  if (variant === 'icon') {
    return (
      <button
        onClick={handleToggle}
        disabled={isLoading}
        className={`p-2 rounded-full transition ${
          isFavorited
            ? 'bg-red-100 text-red-600 hover:bg-red-200'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        } ${className}`}
        aria-label="Add to wishlist"
      >
        <Heart
          className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`}
        />
      </button>
    );
  }

  if (variant === 'compact') {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={handleToggle}
        disabled={isLoading}
        className={`gap-2 ${className}`}
      >
        <Heart
          className={`w-4 h-4 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`}
        />
        {isFavorited ? 'Wishlisted' : 'Add to Wishlist'}
      </Button>
    );
  }

  return (
    <Button
      variant={isFavorited ? 'default' : 'outline'}
      onClick={handleToggle}
      disabled={isLoading}
      className={`gap-2 ${className}`}
    >
      <Heart
        className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`}
      />
      {isFavorited ? 'Wishlisted' : 'Add to Wishlist'}
    </Button>
  );
}

export default WishlistButton;
