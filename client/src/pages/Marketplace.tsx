import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Search, ShoppingCart, Star, Eye } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { APP_TITLE, getLoginUrl } from "@/const";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function Marketplace() {
  const { isAuthenticated } = useAuth();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();
  
  const { data: products, isLoading } = trpc.products.list.useQuery();
  const { data: categories } = trpc.categories.list.useQuery();

  const filteredProducts = products?.filter(product => 
    product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
          <div className="hidden md:flex space-x-6 items-center">
            <LanguageSwitcher />
            <Link href="/marketplace">
              <a className="text-white hover:text-purple-300 transition-colors">Marketplace</a>
            </Link>
            {isAuthenticated && (
              <>
                <Link href="/library">
                  <a className="text-white hover:text-purple-300 transition-colors">{t('marketplace.myLibrary')}</a>
                </Link>
                <Link href="/creator/dashboard">
                  <a className="text-white hover:text-purple-300 transition-colors">{t('marketplace.creatorDashboard')}</a>
                </Link>
              </>
            )}
          </div>
          <div>
            {isAuthenticated ? (
              <Link href="/library">
                <Button className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800">
                  {t('marketplace.myLibrary')}
                </Button>
              </Link>
            ) : (
              <Button 
                onClick={() => window.location.href = getLoginUrl()}
                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
              >
                {t('common.signIn')}
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-12">
        <div className="container">
          <h1 className="text-5xl font-bold mb-6 text-center subtle-glow">
            {t('marketplace.title')}
          </h1>
          <p className="text-xl text-purple-100 text-center mb-8 max-w-2xl mx-auto">
            {t('marketplace.subtitle')}
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto glassmorphism rounded-2xl p-2">
            <div className="flex items-center">
              <Search className="w-5 h-5 text-purple-300 ml-4" />
              <Input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent border-none text-white placeholder:text-purple-300 focus-visible:ring-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <section className="pb-12">
          <div className="container">
            <div className="flex flex-wrap gap-3 justify-center">
              {categories.map((category) => (
                <button
                  key={category.id}
                  className="glass-card px-6 py-3 rounded-xl hover:bg-purple-600/30 transition-all"
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products Grid */}
      <section className="pb-20">
        <div className="container">
          {isLoading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-300"></div>
              <p className="mt-4 text-purple-200">Loading products...</p>
            </div>
          ) : filteredProducts && filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                  <Card 
                    key={product.id}
                    className="glass-card border-white/10 hover:border-purple-500/50 transition-all cursor-pointer h-full"
                    onClick={() => setLocation(`/product/${product.id}`)}
                  >
                    <CardHeader className="p-0">
                      <div className="aspect-video bg-gradient-to-br from-purple-900/50 to-indigo-900/50 rounded-t-xl flex items-center justify-center">
                        {product.coverImage ? (
                          <img 
                            src={product.coverImage} 
                            alt={product.title}
                            className="w-full h-full object-cover rounded-t-xl"
                          />
                        ) : (
                          <span className="text-4xl">📦</span>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="p-4">
                      <CardTitle className="text-lg mb-2 text-white line-clamp-1">
                        {product.title}
                      </CardTitle>
                      <CardDescription className="text-purple-200 line-clamp-2 mb-3">
                        {product.description}
                      </CardDescription>
                      <div className="flex items-center justify-between text-sm text-purple-300">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {product.viewCount}
                          </span>
                          <span className="flex items-center gap-1">
                            <ShoppingCart className="w-4 h-4" />
                            {product.purchaseCount}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="p-4 pt-0 flex items-center justify-between">
                      <span className="text-2xl font-bold text-purple-300">
                        ${(product.price / 100).toFixed(2)}
                      </span>
                      <Button 
                        size="sm"
                        className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
                      >
                        View Details
                      </Button>
                    </CardFooter>
                  </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="glassmorphism rounded-2xl p-12 max-w-md mx-auto">
                <ShoppingCart className="w-16 h-16 text-purple-300 mx-auto mb-4" />
                <h3 className="text-2xl font-bold mb-2">No Products Found</h3>
                <p className="text-purple-200">
                  {searchQuery 
                    ? "Try adjusting your search terms" 
                    : "Be the first to list a product!"}
                </p>
                {isAuthenticated && (
                  <Link href="/creator/dashboard">
                    <Button className="mt-6 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800">
                      Become a Creator
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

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
