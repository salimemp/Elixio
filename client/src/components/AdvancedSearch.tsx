import { useState, useCallback } from 'react';
import { Search, X, ChevronDown, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

/**
 * Advanced Search and Filtering Component
 * Provides comprehensive product discovery capabilities
 */

export interface SearchFilters {
  query: string;
  category: string[];
  priceRange: [number, number];
  rating: number;
  creator: string;
  sortBy: 'relevance' | 'popularity' | 'price-low' | 'price-high' | 'newest' | 'rating';
  inStock: boolean;
}

export interface SearchResult {
  id: string;
  name: string;
  creator: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  category: string;
  downloads?: number;
}

interface AdvancedSearchProps {
  onSearch?: (filters: SearchFilters) => void;
  results?: SearchResult[];
  isLoading?: boolean;
  totalResults?: number;
}

const CATEGORIES = [
  'Templates',
  'Design Assets',
  'Icons',
  'Fonts',
  'Stock Photos',
  'Music',
  'Code Snippets',
  'Courses',
  'E-books',
  'Plugins',
];

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Most Relevant' },
  { value: 'popularity', label: 'Most Popular' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
  { value: 'rating', label: 'Highest Rated' },
];

export function AdvancedSearch({
  onSearch,
  results = [],
  isLoading = false,
  totalResults = 0,
}: AdvancedSearchProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    category: [],
    priceRange: [0, 1000],
    rating: 0,
    creator: '',
    sortBy: 'relevance',
    inStock: true,
  });

  const [showFilters, setShowFilters] = useState(true);
  const [expandedFilters, setExpandedFilters] = useState<string[]>(['category']);

  const handleQueryChange = (query: string) => {
    setFilters((prev) => ({ ...prev, query }));
  };

  const handleCategoryToggle = (category: string) => {
    setFilters((prev) => ({
      ...prev,
      category: prev.category.includes(category)
        ? prev.category.filter((c) => c !== category)
        : [...prev.category, category],
    }));
  };

  const handlePriceChange = (type: 'min' | 'max', value: number) => {
    setFilters((prev) => ({
      ...prev,
      priceRange:
        type === 'min'
          ? [Math.min(value, prev.priceRange[1]), prev.priceRange[1]]
          : [prev.priceRange[0], Math.max(value, prev.priceRange[0])],
    }));
  };

  const handleRatingChange = (rating: number) => {
    setFilters((prev) => ({ ...prev, rating: prev.rating === rating ? 0 : rating }));
  };

  const handleSortChange = (sortBy: SearchFilters['sortBy']) => {
    setFilters((prev) => ({ ...prev, sortBy }));
  };

  const handleSearch = useCallback(() => {
    onSearch?.(filters);
  }, [filters, onSearch]);

  const handleClearFilters = () => {
    setFilters({
      query: '',
      category: [],
      priceRange: [0, 1000],
      rating: 0,
      creator: '',
      sortBy: 'relevance',
      inStock: true,
    });
  };

  const toggleFilterSection = (section: string) => {
    setExpandedFilters((prev) =>
      prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]
    );
  };

  const activeFiltersCount =
    filters.category.length + (filters.query ? 1 : 0) + (filters.rating > 0 ? 1 : 0);

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder="Search products, creators, categories..."
            value={filters.query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="pl-10"
          />
        </div>
        <Button onClick={handleSearch} disabled={isLoading}>
          {isLoading ? 'Searching...' : 'Search'}
        </Button>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="gap-2"
        >
          Filters {activeFiltersCount > 0 && <Badge>{activeFiltersCount}</Badge>}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        {showFilters && (
          <div className="lg:col-span-1 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-gray-900">Filters</h3>
              {activeFiltersCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearFilters}
                  className="text-xs"
                >
                  Clear all
                </Button>
              )}
            </div>

            {/* Category Filter */}
            <div className="border rounded-lg">
              <button
                onClick={() => toggleFilterSection('category')}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50"
              >
                <span className="font-medium text-sm">Category</span>
                <ChevronDown
                  className={`w-4 h-4 transition ${
                    expandedFilters.includes('category') ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {expandedFilters.includes('category') && (
                <div className="px-4 py-3 space-y-2 border-t">
                  {CATEGORIES.map((category) => (
                    <label key={category} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.category.includes(category)}
                        onChange={() => handleCategoryToggle(category)}
                        className="w-4 h-4 rounded"
                      />
                      <span className="text-sm text-gray-700">{category}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Price Filter */}
            <div className="border rounded-lg">
              <button
                onClick={() => toggleFilterSection('price')}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50"
              >
                <span className="font-medium text-sm">Price Range</span>
                <ChevronDown
                  className={`w-4 h-4 transition ${
                    expandedFilters.includes('price') ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {expandedFilters.includes('price') && (
                <div className="px-4 py-3 space-y-3 border-t">
                  <div>
                    <label className="text-xs text-gray-600">Min: ${filters.priceRange[0]}</label>
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={filters.priceRange[0]}
                      onChange={(e) => handlePriceChange('min', parseInt(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Max: ${filters.priceRange[1]}</label>
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={filters.priceRange[1]}
                      onChange={(e) => handlePriceChange('max', parseInt(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Rating Filter */}
            <div className="border rounded-lg">
              <button
                onClick={() => toggleFilterSection('rating')}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50"
              >
                <span className="font-medium text-sm">Rating</span>
                <ChevronDown
                  className={`w-4 h-4 transition ${
                    expandedFilters.includes('rating') ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {expandedFilters.includes('rating') && (
                <div className="px-4 py-3 space-y-2 border-t">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => handleRatingChange(rating)}
                      className={`w-full text-left px-2 py-1 rounded flex items-center gap-2 transition ${
                        filters.rating === rating ? 'bg-purple-100' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex gap-0.5">
                        {Array.from({ length: rating }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">{rating}+ stars</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Creator Filter */}
            <div className="border rounded-lg">
              <button
                onClick={() => toggleFilterSection('creator')}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50"
              >
                <span className="font-medium text-sm">Creator</span>
                <ChevronDown
                  className={`w-4 h-4 transition ${
                    expandedFilters.includes('creator') ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {expandedFilters.includes('creator') && (
                <div className="px-4 py-3 border-t">
                  <Input
                    placeholder="Search creators..."
                    value={filters.creator}
                    onChange={(e) => setFilters((prev) => ({ ...prev, creator: e.target.value }))}
                    className="text-sm"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Results Section */}
        <div className={showFilters ? 'lg:col-span-3' : 'lg:col-span-4'}>
          {/* Sort Options */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-gray-600">
              {isLoading ? 'Searching...' : `${totalResults} results found`}
            </p>
            <select
              value={filters.sortBy}
              onChange={(e) => handleSortChange(e.target.value as SearchFilters['sortBy'])}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Results Grid */}
          {results.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.map((result) => (
                <Card key={result.id} className="hover:shadow-lg transition">
                  <CardContent className="p-4">
                    <div className="aspect-square bg-gray-200 rounded-lg mb-4 overflow-hidden">
                      <img
                        src={result.image}
                        alt={result.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-2">
                      <Badge className="w-fit">{result.category}</Badge>
                      <h3 className="font-semibold text-gray-900 line-clamp-2">{result.name}</h3>
                      <p className="text-sm text-gray-600">{result.creator}</p>

                      <div className="flex items-center gap-1 pt-2">
                        <div className="flex gap-0.5">
                          {Array.from({ length: Math.round(result.rating) }).map((_, i) => (
                            <Star
                              key={i}
                              className="w-3 h-3 fill-yellow-400 text-yellow-400"
                            />
                          ))}
                        </div>
                        <span className="text-xs text-gray-600">
                          ({result.reviews} reviews)
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t">
                        <span className="font-bold text-lg text-gray-900">${result.price}</span>
                        {result.downloads && (
                          <span className="text-xs text-gray-500">
                            {result.downloads.toLocaleString()} downloads
                          </span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">
                {isLoading ? 'Searching for products...' : 'No products found. Try adjusting your filters.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdvancedSearch;
