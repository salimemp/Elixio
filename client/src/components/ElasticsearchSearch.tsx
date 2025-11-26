import { useState, useEffect, useCallback } from 'react';
import { Search, Loader2, AlertCircle, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

/**
 * Advanced Search Component with Elasticsearch
 * Full-text search across products, creators, and discussions
 */

interface SearchResult {
  id: string;
  type: 'product' | 'creator' | 'discussion';
  title: string;
  description: string;
  image?: string;
  author?: string;
  price?: number;
  rating?: number;
  views?: number;
  relevance: number;
}

interface SearchFilters {
  type: 'all' | 'product' | 'creator' | 'discussion';
  sortBy: 'relevance' | 'recent' | 'popular' | 'price-low' | 'price-high';
  priceRange?: [number, number];
  rating?: number;
}

export function ElasticsearchSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    type: 'all',
    sortBy: 'relevance',
  });
  const [totalResults, setTotalResults] = useState(0);

  // Debounced search function
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setTotalResults(0);
      return;
    }

    setIsSearching(true);
    try {
      // Mock API call to Elasticsearch backend
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: searchQuery,
          filters,
          limit: 20,
        }),
      });

      if (!response.ok) throw new Error('Search failed');

      const data = await response.json();
      setResults(data.results || []);
      setTotalResults(data.total || 0);
    } catch (error) {
      toast.error('Search failed. Please try again.');
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  }, [filters]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      performSearch(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, performSearch]);

  const handleClearSearch = () => {
    setQuery('');
    setResults([]);
    setTotalResults(0);
  };

  const handleFilterChange = (newFilters: Partial<SearchFilters>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    performSearch(query);
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'product':
        return '📦';
      case 'creator':
        return '👤';
      case 'discussion':
        return '💬';
      default:
        return '🔍';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'product':
        return 'bg-blue-100 text-blue-800';
      case 'creator':
        return 'bg-purple-100 text-purple-800';
      case 'discussion':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Search Bar */}
      <div className="relative mb-6">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search products, creators, discussions..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 pr-10"
            />
            {query && (
              <button
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowFilters(!showFilters)}
            className={showFilters ? 'bg-purple-50 border-purple-300' : ''}
          >
            <Filter className="w-5 h-5" />
          </Button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <Card className="absolute top-full left-0 right-0 mt-2 z-50">
            <CardContent className="p-4 space-y-4">
              {/* Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Search Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['all', 'product', 'creator', 'discussion'].map((type) => (
                    <button
                      key={type}
                      onClick={() =>
                        handleFilterChange({
                          type: type as any,
                        })
                      }
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                        filters.type === type
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                      }`}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Sort By
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) =>
                    handleFilterChange({
                      sortBy: e.target.value as any,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="relevance">Relevance</option>
                  <option value="recent">Most Recent</option>
                  <option value="popular">Most Popular</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>

              {/* Price Range Filter */}
              {filters.type === 'all' || filters.type === 'product' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Price Range
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Min"
                      className="w-1/2"
                      onChange={(e) =>
                        handleFilterChange({
                          priceRange: [
                            parseInt(e.target.value) || 0,
                            filters.priceRange?.[1] || 1000,
                          ],
                        })
                      }
                    />
                    <Input
                      type="number"
                      placeholder="Max"
                      className="w-1/2"
                      onChange={(e) =>
                        handleFilterChange({
                          priceRange: [
                            filters.priceRange?.[0] || 0,
                            parseInt(e.target.value) || 1000,
                          ],
                        })
                      }
                    />
                  </div>
                </div>
              ) : null}

              {/* Rating Filter */}
              {filters.type === 'all' || filters.type === 'product' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Minimum Rating
                  </label>
                  <select
                    value={filters.rating || 0}
                    onChange={(e) =>
                      handleFilterChange({
                        rating: parseInt(e.target.value) || undefined,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="0">Any Rating</option>
                    <option value="4">4+ Stars</option>
                    <option value="3">3+ Stars</option>
                    <option value="2">2+ Stars</option>
                  </select>
                </div>
              ) : null}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Results */}
      <div>
        {isSearching ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-purple-600 mr-2" />
            <span className="text-gray-600">Searching...</span>
          </div>
        ) : query && results.length === 0 ? (
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No results found for "{query}"</p>
            <p className="text-sm text-gray-500 mt-2">Try different keywords or adjust filters</p>
          </div>
        ) : query && results.length > 0 ? (
          <div>
            <p className="text-sm text-gray-600 mb-4">
              Found <strong>{totalResults}</strong> results
            </p>
            <div className="space-y-3">
              {results.map((result) => (
                <Card key={`${result.type}-${result.id}`} className="hover:shadow-md transition cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      {result.image && (
                        <img
                          src={result.image}
                          alt={result.title}
                          className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-lg">{getResultIcon(result.type)}</span>
                              <h3 className="font-semibold text-gray-900 truncate">
                                {result.title}
                              </h3>
                              <Badge className={getTypeColor(result.type)}>
                                {result.type}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 truncate">
                              {result.description}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="text-sm font-medium text-purple-600">
                              {(result.relevance * 100).toFixed(0)}% match
                            </div>
                          </div>
                        </div>

                        {/* Metadata */}
                        <div className="flex items-center gap-4 text-sm text-gray-600 flex-wrap">
                          {result.author && (
                            <span>By {result.author}</span>
                          )}
                          {result.price !== undefined && (
                            <span className="font-medium text-gray-900">
                              ${result.price.toFixed(2)}
                            </span>
                          )}
                          {result.rating !== undefined && (
                            <span>⭐ {result.rating.toFixed(1)}</span>
                          )}
                          {result.views !== undefined && (
                            <span>{result.views.toLocaleString()} views</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default ElasticsearchSearch;
