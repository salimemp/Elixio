import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Download, Eye, ShoppingCart, Star } from "lucide-react";
import { Link, useParams, useLocation } from "wouter";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const { t } = useTranslation();
  const utils = trpc.useUtils();
  
  const productId = parseInt(id || "0");
  const { data: product, isLoading } = trpc.products.getById.useQuery({ id: productId });
  const { data: hasPurchased } = trpc.purchases.hasPurchased.useQuery(
    { productId },
    { enabled: isAuthenticated }
  );
  const { data: reviews } = trpc.reviews.getByProduct.useQuery({ productId });
  const { data: avgRating } = trpc.reviews.getAverageRating.useQuery({ productId });

  const purchaseMutation = trpc.purchases.create.useMutation({
    onSuccess: () => {
      toast.success("Purchase successful! Check your library.");
      utils.purchases.hasPurchased.invalidate();
      utils.purchases.myPurchases.invalidate();
      setLocation("/library");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handlePurchase = () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }
    purchaseMutation.mutate({ productId });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-purple text-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-300"></div>
          <p className="mt-4 text-purple-200">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-purple text-white flex items-center justify-center">
        <div className="text-center glassmorphism p-12 rounded-2xl">
          <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
          <Link href="/marketplace">
            <Button className="bg-gradient-to-r from-purple-600 to-purple-700">
              Back to Marketplace
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-purple text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glassmorphism py-4">
        <div className="container flex items-center justify-between">
          <Link href="/">
            <div className="text-3xl font-bold cursor-pointer">
              <span className="text-purple-300">Elix</span>
              <span className="text-indigo-300">io</span>
            </div>
          </Link>
          <Link href="/marketplace">
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Marketplace
            </Button>
          </Link>
        </div>
      </nav>

      <div className="pt-32 pb-20">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Product Image */}
            <div>
              <div className="glassmorphism rounded-2xl p-6 sticky top-32">
                <div className="aspect-square bg-gradient-to-br from-purple-900/50 to-indigo-900/50 rounded-xl flex items-center justify-center mb-6">
                  {product.coverImage ? (
                    <img 
                      src={product.coverImage} 
                      alt={product.title}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    <span className="text-8xl">📦</span>
                  )}
                </div>
                
                <div className="flex items-center justify-between text-sm text-purple-300 mb-6">
                  <span className="flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    {product.viewCount} views
                  </span>
                  <span className="flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4" />
                    {product.purchaseCount} sales
                  </span>
                  {avgRating && avgRating > 0 && (
                    <span className="flex items-center gap-2">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      {avgRating.toFixed(1)}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-purple-300 mb-1">Price</p>
                    <p className="text-4xl font-bold text-purple-300">
                      ${(product.price / 100).toFixed(2)}
                    </p>
                  </div>
                </div>

                {hasPurchased ? (
                  <Button 
                    className="w-full bg-green-600 hover:bg-green-700"
                    onClick={() => setLocation("/library")}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    View in Library
                  </Button>
                ) : (
                  <Button 
                    className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
                    onClick={handlePurchase}
                    disabled={purchaseMutation.isPending}
                  >
                    {purchaseMutation.isPending ? (
                      <>Processing...</>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Purchase Now
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>

            {/* Product Details */}
            <div>
              <h1 className="text-4xl font-bold mb-4 subtle-glow">{product.title}</h1>
              
              <div className="glassmorphism rounded-2xl p-6 mb-6">
                <h2 className="text-xl font-semibold mb-4">Description</h2>
                <p className="text-purple-100 whitespace-pre-wrap">{product.description}</p>
              </div>

              {product.tags && (
                <div className="glassmorphism rounded-2xl p-6 mb-6">
                  <h2 className="text-xl font-semibold mb-4">Tags</h2>
                  <div className="flex flex-wrap gap-2">
                    {JSON.parse(product.tags).map((tag: string, index: number) => (
                      <span 
                        key={index}
                        className="px-3 py-1 bg-purple-600/30 rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Reviews Section */}
              <div className="glassmorphism rounded-2xl p-6">
                <h2 className="text-xl font-semibold mb-4">
                  Reviews ({reviews?.length || 0})
                </h2>
                
                {reviews && reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <Card key={review.id} className="glass-card border-white/10">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < review.rating
                                      ? "fill-yellow-400 text-yellow-400"
                                      : "text-gray-400"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-purple-300">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {review.comment && (
                            <p className="text-purple-100">{review.comment}</p>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-purple-300 text-center py-8">
                    No reviews yet. Be the first to review this product!
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-10 border-t border-white/10">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-2xl font-bold mb-4 md:mb-0">
              <span className="text-purple-300">Elix</span>
              <span className="text-indigo-300">io</span>
            </div>
            <div className="text-purple-200 text-sm">
              © 2024 Elixio. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
