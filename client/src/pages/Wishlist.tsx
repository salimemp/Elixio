import { useState } from 'react';
import { Heart, Trash2, ShoppingCart, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

/**
 * Wishlist Page Component
 * Displays user's saved products and creators
 */

interface WishlistItem {
  id: string;
  name: string;
  creator: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  reviews: number;
  savedAt: Date;
}

interface CreatorFavorite {
  id: string;
  name: string;
  image: string;
  productCount: number;
  followers: number;
  rating: number;
}

export function Wishlist() {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([
    {
      id: '1',
      name: 'Premium Website Template',
      creator: 'Alex Designer',
      price: 49.99,
      image: 'https://via.placeholder.com/200',
      category: 'Templates',
      rating: 4.8,
      reviews: 125,
      savedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      id: '2',
      name: 'Icon Pack Pro',
      creator: 'Icon Masters',
      price: 29.99,
      image: 'https://via.placeholder.com/200',
      category: 'Icons',
      rating: 4.6,
      reviews: 89,
      savedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
  ]);

  const [favoriteCreators, setFavoriteCreators] = useState<CreatorFavorite[]>([
    {
      id: '1',
      name: 'Alex Designer',
      image: 'https://via.placeholder.com/100',
      productCount: 24,
      followers: 1250,
      rating: 4.8,
    },
    {
      id: '2',
      name: 'Creative Studio',
      image: 'https://via.placeholder.com/100',
      productCount: 18,
      followers: 890,
      rating: 4.7,
    },
  ]);

  const [activeTab, setActiveTab] = useState<'products' | 'creators'>('products');

  const handleRemoveItem = (id: string) => {
    setWishlistItems((prev) => prev.filter((item) => item.id !== id));
    toast.success('Removed from wishlist');
  };

  const handleRemoveCreator = (id: string) => {
    setFavoriteCreators((prev) => prev.filter((creator) => creator.id !== id));
    toast.success('Unfollowed creator');
  };

  const handleAddToCart = (item: WishlistItem) => {
    toast.success(`Added "${item.name}" to cart`);
  };

  const handleShare = (item: WishlistItem) => {
    const url = `${window.location.origin}/products/${item.id}`;
    navigator.clipboard.writeText(url);
    toast.success('Link copied to clipboard');
  };

  const handleVisitCreator = (creatorId: string) => {
    window.location.href = `/creator/${creatorId}`;
  };

  const totalValue = wishlistItems.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 flex items-center gap-3">
            <Heart className="w-8 h-8 fill-red-500 text-red-500" />
            My Wishlist
          </h1>
          <p className="text-gray-600 mt-2">
            {wishlistItems.length} products saved • ${totalValue.toFixed(2)} total value
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b">
          <button
            onClick={() => setActiveTab('products')}
            className={`pb-4 px-2 font-medium transition ${
              activeTab === 'products'
                ? 'text-purple-600 border-b-2 border-purple-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Saved Products ({wishlistItems.length})
          </button>
          <button
            onClick={() => setActiveTab('creators')}
            className={`pb-4 px-2 font-medium transition ${
              activeTab === 'creators'
                ? 'text-purple-600 border-b-2 border-purple-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Favorite Creators ({favoriteCreators.length})
          </button>
        </div>

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            {wishlistItems.length > 0 ? (
              <>
                {wishlistItems.map((item) => (
                  <Card key={item.id} className="hover:shadow-md transition">
                    <CardContent className="p-6">
                      <div className="flex gap-6">
                        {/* Product Image */}
                        <div className="w-32 h-32 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Product Info */}
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <Badge className="mb-2">{item.category}</Badge>
                              <h3 className="text-lg font-semibold text-gray-900">
                                {item.name}
                              </h3>
                              <p className="text-sm text-gray-600 mt-1">
                                by {item.creator}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold text-gray-900">
                                ${item.price.toFixed(2)}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                Saved {Math.floor((Date.now() - item.savedAt.getTime()) / (24 * 60 * 60 * 1000))} days ago
                              </p>
                            </div>
                          </div>

                          {/* Rating */}
                          <div className="flex items-center gap-2 mb-4">
                            <div className="flex gap-0.5">
                              {Array.from({ length: Math.round(item.rating) }).map((_, i) => (
                                <span key={i} className="text-yellow-400">
                                  ★
                                </span>
                              ))}
                            </div>
                            <span className="text-sm text-gray-600">
                              {item.rating} ({item.reviews} reviews)
                            </span>
                          </div>

                          {/* Actions */}
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleAddToCart(item)}
                              className="gap-2"
                            >
                              <ShoppingCart className="w-4 h-4" />
                              Add to Cart
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => handleShare(item)}
                              className="gap-2"
                            >
                              <Share2 className="w-4 h-4" />
                              Share
                            </Button>
                            <Button
                              variant="ghost"
                              onClick={() => handleRemoveItem(item.id)}
                              className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {/* Summary Card */}
                <Card className="bg-purple-50 border-purple-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Total value of wishlist</p>
                        <p className="text-3xl font-bold text-purple-600">
                          ${totalValue.toFixed(2)}
                        </p>
                      </div>
                      <Button className="gap-2">
                        <ShoppingCart className="w-4 h-4" />
                        Add All to Cart
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <div className="text-center py-12">
                <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">Your wishlist is empty</p>
                <Button>Start Exploring</Button>
              </div>
            )}
          </div>
        )}

        {/* Creators Tab */}
        {activeTab === 'creators' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoriteCreators.length > 0 ? (
              favoriteCreators.map((creator) => (
                <Card key={creator.id} className="hover:shadow-md transition">
                  <CardContent className="p-6 text-center">
                    <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-4 overflow-hidden">
                      <img
                        src={creator.image}
                        alt={creator.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900">
                      {creator.name}
                    </h3>

                    <div className="flex items-center justify-center gap-1 my-2">
                      {Array.from({ length: Math.round(creator.rating) }).map((_, i) => (
                        <span key={i} className="text-yellow-400">
                          ★
                        </span>
                      ))}
                      <span className="text-sm text-gray-600">
                        {creator.rating}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 my-4 text-sm">
                      <div className="bg-gray-50 p-2 rounded">
                        <p className="text-gray-600">Products</p>
                        <p className="font-semibold">{creator.productCount}</p>
                      </div>
                      <div className="bg-gray-50 p-2 rounded">
                        <p className="text-gray-600">Followers</p>
                        <p className="font-semibold">
                          {(creator.followers / 1000).toFixed(1)}K
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => handleVisitCreator(creator.id)}
                      >
                        Visit Store
                      </Button>
                      <Button
                        variant="ghost"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleRemoveCreator(creator.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">
                  You haven't followed any creators yet
                </p>
                <Button>Explore Creators</Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Wishlist;
