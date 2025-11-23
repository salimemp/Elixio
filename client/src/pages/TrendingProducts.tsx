import { useState, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TrendingUp, Star, ShoppingCart, Filter } from "lucide-react";
import { useTranslation } from "react-i18next";

interface TrendingProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  trendScore: number;
  salesCount: number;
  rating: number;
  reviewCount: number;
  momentum: number;
  creatorName: string;
  image?: string;
}

// Mock data - in production, this would come from tRPC
const MOCK_TRENDING_PRODUCTS: TrendingProduct[] = [
  {
    id: "prod1",
    name: "Advanced UI Design System",
    category: "design",
    price: 49.99,
    trendScore: 0.95,
    salesCount: 2500,
    rating: 4.8,
    reviewCount: 450,
    momentum: 0.92,
    creatorName: "Design Pro Studio",
  },
  {
    id: "prod2",
    name: "Complete Web Development Course",
    category: "education",
    price: 79.99,
    trendScore: 0.92,
    salesCount: 3200,
    rating: 4.9,
    reviewCount: 680,
    momentum: 0.88,
    creatorName: "Code Academy",
  },
  {
    id: "prod3",
    name: "Photography Presets Bundle",
    category: "photography",
    price: 29.99,
    trendScore: 0.89,
    salesCount: 1800,
    rating: 4.7,
    reviewCount: 320,
    momentum: 0.85,
    creatorName: "Photo Masters",
  },
  {
    id: "prod4",
    name: "Music Production Templates",
    category: "music",
    price: 39.99,
    trendScore: 0.87,
    salesCount: 1500,
    rating: 4.6,
    reviewCount: 280,
    momentum: 0.82,
    creatorName: "Beat Factory",
  },
  {
    id: "prod5",
    name: "Copywriting Masterclass",
    category: "education",
    price: 59.99,
    trendScore: 0.85,
    salesCount: 1200,
    rating: 4.8,
    reviewCount: 240,
    momentum: 0.80,
    creatorName: "Writing Experts",
  },
  {
    id: "prod6",
    name: "3D Model Pack - Characters",
    category: "design",
    price: 89.99,
    trendScore: 0.83,
    salesCount: 950,
    rating: 4.7,
    reviewCount: 180,
    momentum: 0.78,
    creatorName: "3D Studio Pro",
  },
  {
    id: "prod7",
    name: "Video Editing Effects Library",
    category: "video",
    price: 44.99,
    trendScore: 0.81,
    salesCount: 1100,
    rating: 4.6,
    reviewCount: 210,
    momentum: 0.76,
    creatorName: "Video Creators Hub",
  },
  {
    id: "prod8",
    name: "Brand Identity Template Kit",
    category: "design",
    price: 34.99,
    trendScore: 0.79,
    salesCount: 890,
    rating: 4.5,
    reviewCount: 160,
    momentum: 0.74,
    creatorName: "Branding Experts",
  },
];

const CATEGORIES = [
  "all",
  "design",
  "education",
  "photography",
  "music",
  "video",
  "writing",
  "software",
];

type SortOption = "trend" | "sales" | "rating" | "price-low" | "price-high";

export default function TrendingProducts() {
  const { t } = useTranslation();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("trend");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredAndSortedProducts = useMemo(() => {
    let products = MOCK_TRENDING_PRODUCTS;

    // Filter by category
    if (selectedCategory !== "all") {
      products = products.filter((p) => p.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.creatorName.toLowerCase().includes(query)
      );
    }

    // Sort
    const sorted = [...products];
    switch (sortBy) {
      case "trend":
        sorted.sort((a, b) => b.trendScore - a.trendScore);
        break;
      case "sales":
        sorted.sort((a, b) => b.salesCount - a.salesCount);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "price-low":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        sorted.sort((a, b) => b.price - a.price);
        break;
    }

    return sorted;
  }, [selectedCategory, sortBy, searchQuery]);

  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`);
  };

  const handleViewProduct = (productId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigate(`/product/${productId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-8 h-8 text-purple-400" />
            <h1 className="text-4xl font-bold text-white">
              {t("trending.title", "Trending Products")}
            </h1>
          </div>
          <p className="text-gray-300">
            {t(
              "trending.subtitle",
              "Discover the hottest digital products gaining momentum right now"
            )}
          </p>
        </div>

        {/* Filters and Search */}
        <div className="mb-8 space-y-4">
          {/* Search Bar */}
          <div>
            <Input
              type="text"
              placeholder={t("trending.search", "Search products...")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/10 border-white/20 text-white placeholder:text-gray-400"
            />
          </div>

          {/* Filters Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-purple-400" />
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder={t("trending.category", "Category")} />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/20">
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {t(`categories.${cat}`, cat.charAt(0).toUpperCase() + cat.slice(1))}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Sort Options */}
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder={t("trending.sortBy", "Sort by")} />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/20">
                  <SelectItem value="trend">
                    {t("trending.sortTrend", "Trend Score")}
                  </SelectItem>
                  <SelectItem value="sales">
                    {t("trending.sortSales", "Most Sales")}
                  </SelectItem>
                  <SelectItem value="rating">
                    {t("trending.sortRating", "Highest Rated")}
                  </SelectItem>
                  <SelectItem value="price-low">
                    {t("trending.sortPriceLow", "Price: Low to High")}
                  </SelectItem>
                  <SelectItem value="price-high">
                    {t("trending.sortPriceHigh", "Price: High to Low")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filters Display */}
          <div className="flex flex-wrap gap-2">
            {selectedCategory !== "all" && (
              <Badge
                variant="secondary"
                className="bg-purple-500/20 text-purple-300 cursor-pointer hover:bg-purple-500/30"
                onClick={() => setSelectedCategory("all")}
              >
                {t(`categories.${selectedCategory}`, selectedCategory)} ✕
              </Badge>
            )}
            {searchQuery && (
              <Badge
                variant="secondary"
                className="bg-blue-500/20 text-blue-300 cursor-pointer hover:bg-blue-500/30"
                onClick={() => setSearchQuery("")}
              >
                {t("trending.search", "Search")}: {searchQuery} ✕
              </Badge>
            )}
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6 text-gray-300">
          {t("trending.showing", "Showing")} <span className="font-semibold text-white">{filteredAndSortedProducts.length}</span> {t("trending.products", "products")}
        </div>

        {/* Products Grid */}
        {filteredAndSortedProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredAndSortedProducts.map((product) => (
              <Card
                key={product.id}
                className="bg-white/10 border-white/20 backdrop-blur-md hover:bg-white/15 transition-all cursor-pointer overflow-hidden group"
                onClick={() => handleProductClick(product.id)}
              >
                {/* Product Image Placeholder */}
                <div className="h-40 bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center group-hover:from-purple-500/30 group-hover:to-blue-500/30 transition-all">
                  <div className="text-center">
                    <div className="text-4xl mb-2">📦</div>
                    <p className="text-xs text-gray-400">{product.category}</p>
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-4 space-y-3">
                  {/* Trend Badge */}
                  <div className="flex items-center justify-between">
                    <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {(product.trendScore * 100).toFixed(0)}%
                    </Badge>
                    <Badge variant="outline" className="border-green-500/50 text-green-300">
                      {product.momentum > 0.85 ? "🔥 Hot" : "⭐ Popular"}
                    </Badge>
                  </div>

                  {/* Product Name */}
                  <h3 className="font-semibold text-white line-clamp-2 group-hover:text-purple-300 transition-colors">
                    {product.name}
                  </h3>

                  {/* Creator Name */}
                  <p className="text-sm text-gray-400">{product.creatorName}</p>

                  {/* Rating and Reviews */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.floor(product.rating)
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-600"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-400">
                      {product.rating} ({product.reviewCount})
                    </span>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 py-2 border-t border-white/10">
                    <div>
                      <p className="text-gray-500">Sales</p>
                      <p className="text-white font-semibold">{product.salesCount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Momentum</p>
                      <p className="text-white font-semibold">{(product.momentum * 100).toFixed(0)}%</p>
                    </div>
                  </div>

                  {/* Price and CTA */}
                  <div className="flex items-center justify-between pt-2 border-t border-white/10">
                    <div className="text-xl font-bold text-purple-300">
                      ${product.price.toFixed(2)}
                    </div>
                    <Button
                      size="sm"
                      className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                      onClick={(e) => handleViewProduct(product.id, e)}
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-white/10 border-white/20 backdrop-blur-md p-12 text-center">
            <p className="text-gray-400 text-lg">
              {t("trending.noProducts", "No products found matching your criteria")}
            </p>
            <Button
              variant="outline"
              className="mt-4 border-purple-500/50 text-purple-300 hover:bg-purple-500/10"
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
            >
              {t("trending.clearFilters", "Clear Filters")}
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
