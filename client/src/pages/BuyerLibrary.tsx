import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Download, ShoppingBag, ArrowLeft } from "lucide-react";
import { Link, useLocation } from "wouter";
import { getLoginUrl } from "@/const";
import { useTranslation } from "react-i18next";

export default function BuyerLibrary() {
  const { isAuthenticated, loading } = useAuth();
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  
  const { data: purchases, isLoading } = trpc.purchases.myPurchases.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-purple text-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-300"></div>
          <p className="mt-4 text-purple-200">Loading library...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-purple text-white flex items-center justify-center">
        <div className="text-center glassmorphism p-12 rounded-2xl max-w-md">
          <ShoppingBag className="w-16 h-16 text-purple-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
          <p className="text-purple-200 mb-6">
            Please sign in to view your purchased products
          </p>
          <Button 
            onClick={() => window.location.href = getLoginUrl()}
            className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
          >
            Sign In
          </Button>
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
          <div className="flex items-center gap-4">
            <Link href="/marketplace">
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Marketplace
              </Button>
            </Link>
            <Link href="/creator/dashboard">
              <Button className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800">
                Creator Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="pt-32 pb-20">
        <div className="container">
          <div className="mb-12">
            <h1 className="text-5xl font-bold mb-4 subtle-glow">My Library</h1>
            <p className="text-xl text-purple-100">
              Access all your purchased digital products
            </p>
          </div>

          {purchases && purchases.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {purchases.map((purchase) => (
                <Card key={purchase.id} className="glass-card border-white/10 h-full flex flex-col">
                  <CardHeader className="p-0">
                    <div className="aspect-video bg-gradient-to-br from-purple-900/50 to-indigo-900/50 rounded-t-xl flex items-center justify-center">
                      <span className="text-4xl">📦</span>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 flex-1">
                    <CardTitle className="text-lg mb-2 text-white">
                      Product #{purchase.productId}
                    </CardTitle>
                    <CardDescription className="text-purple-200 mb-3">
                      Purchased on {new Date(purchase.purchasedAt).toLocaleDateString()}
                    </CardDescription>
                    <div className="text-sm text-purple-300">
                      <p>Downloads: {purchase.downloadCount} / {purchase.maxDownloads}</p>
                      <p className="mt-1">Amount: ${(purchase.amount / 100).toFixed(2)}</p>
                    </div>
                  </CardContent>
                  <CardFooter className="p-4 pt-0">
                    <Button 
                      className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
                      onClick={() => setLocation(`/product/${purchase.productId}`)}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      View Product
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="glassmorphism rounded-2xl p-12 max-w-md mx-auto">
                <ShoppingBag className="w-16 h-16 text-purple-300 mx-auto mb-4" />
                <h3 className="text-2xl font-bold mb-2">No Purchases Yet</h3>
                <p className="text-purple-200 mb-6">
                  Start exploring the marketplace to find amazing digital products
                </p>
                <Link href="/marketplace">
                  <Button className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800">
                    Browse Marketplace
                  </Button>
                </Link>
              </div>
            </div>
          )}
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
