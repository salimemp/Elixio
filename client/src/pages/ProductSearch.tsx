import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Star, Search, Filter, X, Grid, List } from 'lucide-react';
import { toast } from 'sonner';

interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  rating: number;
  reviewCount: number;
  creatorName: string;
  image?: string;
}

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Premium UI Kit',
    description: 'Complete UI component library with 500+ components',
    category: 'UI Kits',
    price: 49,
    rating: 4.8,
    reviewCount: 342,
    creatorName: 'Design Studio Pro',
  },
  {
    id: '2',
    name: 'Icon Pack 2024',
    description: '2000+ modern icons in multiple formats',
    category: 'Icons',
    price: 29,
    rating: 4.6,
    reviewCount: 189,
    creatorName: 'Icon Masters',
  },
  {
    id: '3',
    name: 'Typography Guide',
    description: 'Complete typography system with fonts and guidelines',
    category: 'Typography',
    price: 39,
    rating: 4.5,
    reviewCount: 127,
    creatorName: 'Font Experts',
  },
  {
    id: '4',
    name: 'Color Palette Generator',
    description: 'AI-powered color palette generator tool',
    category: 'Tools',
    price: 19,
    rating: 4.3,
    reviewCount: 95,
    creatorName: 'Color Lab',
  },
  {
    id: '5',
    name: 'Design System Template',
    description: 'Production-ready design system template',
    category: 'Design Systems',
    price: 79,
    rating: 4.9,
    reviewCount: 256,
    creatorName: 'System Designers',
  },
];

const categories = ['UI Kits', 'Icons', 'Typography', 'Tools', 'Design Systems', 'Templates'];

export default function ProductSearch() {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(true);
  const [priceRange, setPriceRange] = useState([0, 100]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState<'relevance' | 'price-low' | 'price-high' | 'rating' | 'newest'>('relevance');

  const filteredProducts = mockProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(product.category);
    const matchesRating = product.rating >= minRating;

    return matchesSearch && matchesPrice && matchesCategory && matchesRating;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'newest':
        return 0; // Would use createdAt in real implementation
      default:
        return 0;
    }
  });

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setPriceRange([0, 100]);
    setSelectedCategories([]);
    setMinRating(0);
    setSortBy('relevance');
  };

  const activeFiltersCount = (
    (searchQuery ? 1 : 0) +
    (selectedCategories.length > 0 ? 1 : 0) +
    (priceRange[0] > 0 || priceRange[1] < 100 ? 1 : 0) +
    (minRating > 0 ? 1 : 0)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white">Discover Products</h1>
          <p className="text-purple-200">Search and filter from thousands of digital assets</p>
        </div>

        {/* Search Bar */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-5 h-5 text-purple-300" />
            <Input
              placeholder="Search products, creators, categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white/10 border-white/20 text-white text-lg"
            />
          </div>
          <Button
            onClick={() => setShowFilters(!showFilters)}
            className="bg-white/10 border border-white/20 text-purple-200 hover:bg-white/20"
          >
            <Filter className="w-5 h-5 mr-2" />
            Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
          </Button>
        </div>

        <div className="flex gap-6">
          {/* Filters Sidebar */}
          {showFilters && (
            <div className="w-64 space-y-6">
              <Card className="bg-white/10 border-white/20 sticky top-6">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white text-lg">Filters</CardTitle>
                    {activeFiltersCount > 0 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleClearFilters}
                        className="text-purple-300 hover:text-purple-100 h-6 px-2"
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Price Range */}
                  <div className="space-y-3">
                    <h3 className="text-white font-semibold text-sm">Price Range</h3>
                    <Slider
                      value={priceRange}
                      onValueChange={setPriceRange}
                      min={0}
                      max={100}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-purple-300">
                      <span>${priceRange[0]}</span>
                      <span>${priceRange[1]}</span>
                    </div>
                  </div>

                  {/* Categories */}
                  <div className="space-y-3">
                    <h3 className="text-white font-semibold text-sm">Categories</h3>
                    <div className="space-y-2">
                      {categories.map(category => (
                        <div key={category} className="flex items-center gap-2">
                          <Checkbox
                            checked={selectedCategories.includes(category)}
                            onCheckedChange={() => handleCategoryToggle(category)}
                            className="border-white/20"
                          />
                          <label className="text-purple-200 text-sm cursor-pointer">
                            {category}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Rating */}
                  <div className="space-y-3">
                    <h3 className="text-white font-semibold text-sm">Minimum Rating</h3>
                    <div className="space-y-2">
                      {[0, 3, 3.5, 4, 4.5].map(rating => (
                        <button
                          key={rating}
                          onClick={() => setMinRating(rating)}
                          className={`w-full text-left px-3 py-2 rounded text-sm transition-colors ${
                            minRating === rating
                              ? 'bg-purple-600 text-white'
                              : 'bg-white/5 text-purple-200 hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className="flex gap-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < Math.floor(rating)
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-gray-400'
                                  }`}
                                />
                              ))}
                            </div>
                            <span>{rating === 0 ? 'All' : `${rating}+`}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Products Grid */}
          <div className="flex-1 space-y-4">
            {/* Controls */}
            <div className="flex items-center justify-between">
              <p className="text-purple-200 text-sm">
                Showing {sortedProducts.length} products
              </p>
              <div className="flex items-center gap-4">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-white/10 border border-white/20 text-white rounded px-3 py-2 text-sm"
                >
                  <option value="relevance">Relevance</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                  <option value="newest">Newest</option>
                </select>

                <div className="flex gap-2 border border-white/20 rounded p-1">
                  <Button
                    size="sm"
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    onClick={() => setViewMode('grid')}
                    className="h-8 w-8 p-0"
                  >
                    <Grid className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    onClick={() => setViewMode('list')}
                    className="h-8 w-8 p-0"
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Products */}
            {sortedProducts.length === 0 ? (
              <Card className="bg-white/10 border-white/20">
                <CardContent className="py-12 text-center">
                  <p className="text-purple-300 text-lg">No products found matching your filters</p>
                  <Button
                    onClick={handleClearFilters}
                    className="mt-4 bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    Clear Filters
                  </Button>
                </CardContent>
              </Card>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sortedProducts.map(product => (
                  <Card key={product.id} className="bg-white/10 border-white/20 hover:bg-white/15 transition-colors cursor-pointer">
                    <CardContent className="p-4 space-y-3">
                      <div>
                        <h3 className="text-white font-semibold line-clamp-2">{product.name}</h3>
                        <p className="text-purple-300 text-xs mt-1">{product.creatorName}</p>
                      </div>

                      <p className="text-purple-200 text-sm line-clamp-2">{product.description}</p>

                      <div className="flex items-center justify-between pt-2 border-t border-white/10">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-white font-semibold text-sm">{product.rating}</span>
                          <span className="text-purple-300 text-xs">({product.reviewCount})</span>
                        </div>
                        <Badge className="bg-purple-600/30 text-purple-300 border-purple-500/50 border">
                          {product.category}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <span className="text-white font-bold text-lg">${product.price}</span>
                        <Button className="bg-purple-600 hover:bg-purple-700 text-white h-8 px-3 text-sm">
                          View
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {sortedProducts.map(product => (
                  <Card key={product.id} className="bg-white/10 border-white/20 hover:bg-white/15 transition-colors cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="text-white font-semibold">{product.name}</h3>
                          <p className="text-purple-300 text-sm">{product.description}</p>
                          <div className="flex items-center gap-4 mt-2">
                            <Badge className="bg-purple-600/30 text-purple-300 border-purple-500/50 border text-xs">
                              {product.category}
                            </Badge>
                            <span className="text-purple-300 text-xs">{product.creatorName}</span>
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              <span className="text-white text-xs font-semibold">{product.rating}</span>
                              <span className="text-purple-300 text-xs">({product.reviewCount})</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right space-y-2">
                          <div className="text-white font-bold text-xl">${product.price}</div>
                          <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                            View
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
