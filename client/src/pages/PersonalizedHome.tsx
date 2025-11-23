import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, TrendingUp, Users, ShoppingCart } from "lucide-react";
import { useState, useEffect } from "react";

interface TrendingProduct {
  id: string;
  name: string;
  price: number;
  rating: number;
  reviewCount: number;
  sales: number;
  trendScore: number;
  category: string;
  creatorId: string;
}

interface Recommendation {
  productId: string;
  name: string;
  price: number;
  rating: number;
  relevanceScore: number;
  reason: string;
}

interface RecentPurchase {
  productId: string;
  productName: string;
  buyerName: string;
  timestamp: Date;
  amount: number;
}

export default function PersonalizedHome() {
  const { user, isAuthenticated } = useAuth();
  const [trending, setTrending] = useState<TrendingProduct[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [recentPurchases, setRecentPurchases] = useState<RecentPurchase[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading personalized data
    const timer = setTimeout(() => {
      setTrending([
        {
          id: "prod1",
          name: "Digital Marketing Bundle",
          price: 49.99,
          rating: 4.8,
          reviewCount: 342,
          sales: 1250,
          trendScore: 0.92,
          category: "marketing",
          creatorId: "creator1",
        },
        {
          id: "prod3",
          name: "Web Development Course",
          price: 79.99,
          rating: 4.9,
          reviewCount: 521,
          sales: 2100,
          trendScore: 0.95,
          category: "education",
          creatorId: "creator3",
        },
      ]);

      setRecommendations([
        {
          productId: "prod4",
          name: "Advanced React Patterns",
          price: 59.99,
          rating: 4.8,
          relevanceScore: 0.94,
          reason: "Based on your interest in web development",
        },
        {
          productId: "prod5",
          name: "Figma Design System",
          price: 39.99,
          rating: 4.7,
          relevanceScore: 0.89,
          reason: "Popular with UI designers you follow",
        },
      ]);

      setRecentPurchases([
        {
          productId: "prod1",
          productName: "Digital Marketing Bundle",
          buyerName: "Alex M.",
          timestamp: new Date(Date.now() - 2 * 60000),
          amount: 49.99,
        },
        {
          productId: "prod3",
          productName: "Web Development Course",
          buyerName: "Jordan K.",
          timestamp: new Date(Date.now() - 5 * 60000),
          amount: 79.99,
        },
      ]);

      setLoading(false);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, {user?.name || "Creator"}!
          </h1>
          <p className="text-lg opacity-90">
            Discover trending products and personalized recommendations
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Trending Products Section */}
        <section className="mb-12">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-6 h-6 text-purple-600" />
            <h2 className="text-2xl font-bold">Trending Now</h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-64 rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trending.map((product) => (
                <Card
                  key={product.id}
                  className="overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="bg-gradient-to-br from-purple-100 to-pink-100 h-40 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-purple-600">
                        {Math.round(product.trendScore * 100)}
                      </div>
                      <p className="text-sm text-gray-600">Trend Score</p>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-2">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{product.rating}</span>
                      </div>
                      <span className="text-sm text-gray-600">
                        ({product.reviewCount} reviews)
                      </span>
                    </div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-bold text-purple-600">
                        ${product.price}
                      </span>
                      <span className="text-sm text-gray-600">
                        {product.sales} sold
                      </span>
                    </div>
                    <Button className="w-full">View Product</Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Personalized Recommendations */}
        <section className="mb-12">
          <div className="flex items-center gap-2 mb-6">
            <ShoppingCart className="w-6 h-6 text-purple-600" />
            <h2 className="text-2xl font-bold">Recommended For You</h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-48 rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recommendations.map((rec) => (
                <Card
                  key={rec.productId}
                  className="p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{rec.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">{rec.reason}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-purple-600">
                        ${rec.price}
                      </div>
                      <div className="flex items-center gap-1 mt-2">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-semibold">
                          {rec.rating}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                    <div
                      className="bg-purple-600 h-2 rounded-full"
                      style={{ width: `${rec.relevanceScore * 100}%` }}
                    />
                  </div>
                  <Button className="w-full">Add to Cart</Button>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Social Proof - Recent Purchases */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Users className="w-6 h-6 text-purple-600" />
            <h2 className="text-2xl font-bold">Recent Purchases</h2>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-16 rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {recentPurchases.map((purchase, idx) => (
                <Card
                  key={idx}
                  className="p-4 bg-gradient-to-r from-purple-50 to-pink-50"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">
                        {purchase.buyerName} purchased{" "}
                        <span className="text-purple-600">
                          {purchase.productName}
                        </span>
                      </p>
                      <p className="text-sm text-gray-600">
                        {formatTimeAgo(new Date(purchase.timestamp))}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-purple-600">
                        ${purchase.amount}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
