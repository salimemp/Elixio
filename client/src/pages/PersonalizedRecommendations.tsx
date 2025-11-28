import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Heart, ShoppingCart, TrendingUp, Zap, MessageSquare } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import RecommendationFeedbackModal from "@/components/RecommendationFeedbackModal";

interface Recommendation {
  id: string;
  name: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  creator: string;
  score: number;
  type: "collaborative" | "content_based" | "hybrid" | "trending";
  recommendationLogId?: number;
}

export default function PersonalizedRecommendations() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [filteredRecommendations, setFilteredRecommendations] =
    useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"score" | "price" | "rating">("score");
  const [filterType, setFilterType] = useState<string>("all");
  const [wishlistItems, setWishlistItems] = useState<Set<string>>(new Set());
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [selectedRecommendationId, setSelectedRecommendationId] = useState<number | null>(null);
  const [selectedProductTitle, setSelectedProductTitle] = useState("");

  const getRecommendationsQuery = trpc.ml.getRecommendations.useQuery(
    { limit: 20 },
    { enabled: isAuthenticated }
  );

  const addToWishlistMutation = trpc.wishlist?.addToWishlist?.useMutation?.();
  const removeFromWishlistMutation =
    trpc.wishlist?.removeFromWishlist?.useMutation?.();

  const handleFeedback = (recommendationId: number, productTitle: string) => {
    setSelectedRecommendationId(recommendationId);
    setSelectedProductTitle(productTitle);
    setFeedbackModalOpen(true);
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/");
      return;
    }
  }, [isAuthenticated, setLocation]);

  useEffect(() => {
    if (getRecommendationsQuery.data?.recommendations) {
      const recs = getRecommendationsQuery.data.recommendations.map(
        (rec: any) => ({
          id: rec.product_id,
          name: `Product ${rec.product_id}`,
          price: Math.floor(Math.random() * 100) + 9.99,
          rating: Math.random() * 2 + 3.5,
          reviews: Math.floor(Math.random() * 500) + 10,
          image: `https://via.placeholder.com/300x200?text=Product`,
          creator: "Creator Name",
          score: rec.score,
          type: "hybrid" as const,
          recommendationLogId: rec.recommendation_log_id,
        })
      );
      setRecommendations(recs);
      setIsLoading(false);
    }
  }, [getRecommendationsQuery.data]);

  useEffect(() => {
    let filtered = recommendations;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (rec) =>
          rec.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          rec.creator.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by type
    if (filterType !== "all") {
      filtered = filtered.filter((rec) => rec.type === filterType);
    }

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "price":
          return a.price - b.price;
        case "rating":
          return b.rating - a.rating;
        case "score":
        default:
          return b.score - a.score;
      }
    });

    setFilteredRecommendations(sorted);
  }, [recommendations, searchTerm, sortBy, filterType]);

  const handleAddToWishlist = async (productId: string) => {
    try {
      if (wishlistItems.has(productId)) {
        await removeFromWishlistMutation?.mutateAsync?.({
          productId: parseInt(productId),
        });
        setWishlistItems((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        });
        toast.success("Removed from wishlist");
      } else {
        await addToWishlistMutation?.mutateAsync?.({
          productId: parseInt(productId),
        });
        setWishlistItems((prev) => new Set(prev).add(productId));
        toast.success("Added to wishlist");
      }
    } catch (error) {
      toast.error("Failed to update wishlist");
    }
  };

  const handleViewProduct = (productId: string) => {
    setLocation(`/product/${productId}`);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "collaborative":
        return <TrendingUp className="w-4 h-4" />;
      case "content_based":
        return <Zap className="w-4 h-4" />;
      case "hybrid":
        return <TrendingUp className="w-4 h-4" />;
      case "trending":
        return <TrendingUp className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const getTypeLabel = (type: string) => {
    return type.replace("_", " ").toUpperCase();
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Your Personalized Recommendations
          </h1>
          <p className="text-purple-200">
            Discover products tailored to your interests based on your browsing
            and purchase history
          </p>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Input
            placeholder="Search recommendations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-white/10 border-purple-500/30 text-white placeholder:text-purple-300"
          />

          <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
            <SelectTrigger className="bg-white/10 border-purple-500/30 text-white">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="score">Relevance Score</SelectItem>
              <SelectItem value="price">Price (Low to High)</SelectItem>
              <SelectItem value="rating">Rating (High to Low)</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="bg-white/10 border-purple-500/30 text-white">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="collaborative">Collaborative</SelectItem>
              <SelectItem value="content_based">Content-Based</SelectItem>
              <SelectItem value="hybrid">Hybrid</SelectItem>
              <SelectItem value="trending">Trending</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            className="border-purple-500/30 text-white hover:bg-purple-500/20"
            onClick={() => {
              setSearchTerm("");
              setSortBy("score");
              setFilterType("all");
            }}
          >
            Reset Filters
          </Button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
          </div>
        )}

        {/* Recommendations Grid */}
        {!isLoading && filteredRecommendations.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredRecommendations.map((rec) => (
              <Card
                key={rec.id}
                className="bg-white/10 border-purple-500/30 hover:border-purple-500/60 transition-all duration-300 overflow-hidden group cursor-pointer flex flex-col"
              >
                {/* Image */}
                <div className="relative h-40 bg-gradient-to-br from-purple-500/20 to-pink-500/20 overflow-hidden">
                  <img
                    src={rec.image}
                    alt={rec.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute top-2 right-2 bg-black/50 backdrop-blur px-2 py-1 rounded-full flex items-center gap-1">
                    <span className="text-xs text-purple-300">
                      {getTypeIcon(rec.type)}
                    </span>
                    <span className="text-xs text-purple-300">
                      {getTypeLabel(rec.type)}
                    </span>
                  </div>
                  <div className="absolute top-2 left-2 bg-black/50 backdrop-blur px-2 py-1 rounded-full">
                    <span className="text-xs font-semibold text-purple-300">
                      {(rec.score * 100).toFixed(0)}% Match
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-semibold text-white mb-2 line-clamp-2">
                    {rec.name}
                  </h3>

                  <p className="text-sm text-purple-300 mb-3">{rec.creator}</p>

                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-3">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <span
                          key={i}
                          className={`text-xs ${
                            i < Math.floor(rec.rating)
                              ? "text-yellow-400"
                              : "text-gray-600"
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <span className="text-xs text-purple-300">
                      ({rec.reviews})
                    </span>
                  </div>

                  {/* Price */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-lg font-bold text-white">
                      ${rec.price.toFixed(2)}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 mt-auto">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
                        onClick={() => handleViewProduct(rec.id)}
                      >
                        <ShoppingCart className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className={`border-purple-500/30 ${
                          wishlistItems.has(rec.id)
                            ? "bg-red-500/20 border-red-500/30"
                            : "hover:bg-purple-500/20"
                        }`}
                        onClick={() => handleAddToWishlist(rec.id)}
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            wishlistItems.has(rec.id)
                              ? "fill-red-400 text-red-400"
                              : "text-purple-300"
                          }`}
                        />
                      </Button>
                    </div>
                    {rec.recommendationLogId && (
                      <Button
                        onClick={() => handleFeedback(rec.recommendationLogId!, rec.name)}
                        variant="ghost"
                        size="sm"
                        className="w-full text-blue-400 hover:text-blue-300 hover:bg-blue-500/20"
                      >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Give Feedback
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredRecommendations.length === 0 && (
          <div className="text-center py-12">
            <p className="text-purple-300 mb-4">
              {searchTerm || filterType !== "all"
                ? "No recommendations match your filters"
                : "No recommendations available yet"}
            </p>
            {(searchTerm || filterType !== "all") && (
              <Button
                variant="outline"
                className="border-purple-500/30 text-purple-300 hover:bg-purple-500/20"
                onClick={() => {
                  setSearchTerm("");
                  setSortBy("score");
                  setFilterType("all");
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        )}

        {/* Stats */}
        {!isLoading && recommendations.length > 0 && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-white/10 border-purple-500/30 p-6">
              <h3 className="text-purple-300 text-sm font-semibold mb-2">
                Total Recommendations
              </h3>
              <p className="text-3xl font-bold text-white">
                {recommendations.length}
              </p>
            </Card>

            <Card className="bg-white/10 border-purple-500/30 p-6">
              <h3 className="text-purple-300 text-sm font-semibold mb-2">
                Average Match Score
              </h3>
              <p className="text-3xl font-bold text-white">
                {(
                  (recommendations.reduce((sum, r) => sum + r.score, 0) /
                    recommendations.length) *
                  100
                ).toFixed(0)}
                %
              </p>
            </Card>

            <Card className="bg-white/10 border-purple-500/30 p-6">
              <h3 className="text-purple-300 text-sm font-semibold mb-2">
                Wishlist Items
              </h3>
              <p className="text-3xl font-bold text-white">
                {wishlistItems.size}
              </p>
            </Card>
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {selectedRecommendationId && (
        <RecommendationFeedbackModal
          open={feedbackModalOpen}
          onOpenChange={setFeedbackModalOpen}
          recommendationLogId={selectedRecommendationId}
          productTitle={selectedProductTitle}
          onFeedbackSubmitted={() => {
            toast.success("Thank you for your feedback!");
          }}
        />
      )}
    </div>
  );
}
