import { useState } from 'react';
import { Star, MapPin, Link as LinkIcon, Mail, MessageSquare, Heart, Share2, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

/**
 * Creator Portfolio Showcase Page
 * Displays creator's profile, products, and customer testimonials
 */

interface Product {
  id: string;
  name: string;
  image: string;
  price: number;
  rating: number;
  reviews: number;
  sales: number;
}

interface Testimonial {
  id: string;
  authorName: string;
  authorImage: string;
  rating: number;
  content: string;
  productName: string;
  date: Date;
}

interface CreatorStats {
  followers: number;
  products: number;
  totalSales: number;
  averageRating: number;
  responseTime: string;
}

export function CreatorPortfolio() {
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);

  const creator = {
    id: 'creator-1',
    name: 'Alex Designer',
    title: 'Premium Web Designer & Template Creator',
    image: 'https://via.placeholder.com/200',
    coverImage: 'https://via.placeholder.com/1200x300',
    bio: 'I create beautiful, modern website templates and design resources for creative professionals. With over 5 years of experience in web design, I focus on creating templates that are both aesthetically pleasing and highly functional.',
    location: 'San Francisco, CA',
    website: 'www.alexdesigner.com',
    email: 'contact@alexdesigner.com',
    joinedDate: new Date('2019-03-15'),
    stats: {
      followers: 12450,
      products: 24,
      totalSales: 5840,
      averageRating: 4.8,
      responseTime: '< 2 hours',
    } as CreatorStats,
  };

  const products: Product[] = [
    {
      id: '1',
      name: 'Premium Website Template',
      image: 'https://via.placeholder.com/250',
      price: 49.99,
      rating: 4.8,
      reviews: 125,
      sales: 342,
    },
    {
      id: '2',
      name: 'Icon Pack Pro',
      image: 'https://via.placeholder.com/250',
      price: 29.99,
      rating: 4.6,
      reviews: 89,
      sales: 201,
    },
    {
      id: '3',
      name: 'UI Kit - Modern Design',
      image: 'https://via.placeholder.com/250',
      price: 59.99,
      rating: 4.9,
      reviews: 156,
      sales: 287,
    },
    {
      id: '4',
      name: 'Figma Design System',
      image: 'https://via.placeholder.com/250',
      price: 39.99,
      rating: 4.7,
      reviews: 98,
      sales: 215,
    },
  ];

  const testimonials: Testimonial[] = [
    {
      id: '1',
      authorName: 'Sarah Johnson',
      authorImage: 'https://via.placeholder.com/50',
      rating: 5,
      content:
        'Absolutely amazing templates! The quality is outstanding and the support is incredible. Highly recommended!',
      productName: 'Premium Website Template',
      date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    },
    {
      id: '2',
      authorName: 'Michael Chen',
      authorImage: 'https://via.placeholder.com/50',
      rating: 5,
      content:
        'Best design resources I\'ve found. Clean, modern, and exactly what I needed for my project.',
      productName: 'UI Kit - Modern Design',
      date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    },
    {
      id: '3',
      authorName: 'Emma Davis',
      authorImage: 'https://via.placeholder.com/50',
      rating: 4,
      content:
        'Great templates with excellent customization options. Saved me so much time on my project!',
      productName: 'Icon Pack Pro',
      date: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Cover Image */}
      <div className="h-48 bg-gradient-to-r from-purple-600 to-blue-600 relative">
        <img
          src={creator.coverImage}
          alt="Cover"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 -mt-24 relative z-10">
        {/* Profile Card */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <img
                  src={creator.image}
                  alt={creator.name}
                  className="w-32 h-32 rounded-full border-4 border-white object-cover shadow-lg"
                />
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                      {creator.name}
                    </h1>
                    <p className="text-lg text-gray-600 mt-1">
                      {creator.title}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setIsFavorited(!isFavorited)}
                    >
                      <Heart
                        className={`w-5 h-5 ${
                          isFavorited
                            ? 'fill-red-500 text-red-500'
                            : ''
                        }`}
                      />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="w-5 h-5" />
                    </Button>
                    <Button variant="outline" size="icon">
                      <MoreVertical className="w-5 h-5" />
                    </Button>
                  </div>
                </div>

                {/* Rating and Stats */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.round(creator.stats.averageRating) }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                    <span className="text-sm font-medium text-gray-900">
                      {creator.stats.averageRating}
                    </span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {creator.stats.followers.toLocaleString()} followers
                  </span>
                </div>

                {/* Bio */}
                <p className="text-gray-700 mb-4">{creator.bio}</p>

                {/* Contact Info */}
                <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {creator.location}
                  </div>
                  <div className="flex items-center gap-2">
                    <LinkIcon className="w-4 h-4" />
                    <a href={`https://${creator.website}`} className="text-purple-600 hover:underline">
                      {creator.website}
                    </a>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    onClick={() => setIsFollowing(!isFollowing)}
                    variant={isFollowing ? 'outline' : 'default'}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Message
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <Mail className="w-4 h-4" />
                    Contact
                  </Button>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4 md:w-48">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">
                    {creator.stats.products}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">Products</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">
                    {(creator.stats.totalSales / 1000).toFixed(1)}K
                  </p>
                  <p className="text-xs text-gray-600 mt-1">Total Sales</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">
                    {creator.stats.responseTime}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">Response Time</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">
                    {(creator.stats.followers / 1000).toFixed(1)}K
                  </p>
                  <p className="text-xs text-gray-600 mt-1">Followers</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="products" className="mb-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="products">
              Products ({creator.stats.products})
            </TabsTrigger>
            <TabsTrigger value="testimonials">
              Testimonials ({testimonials.length})
            </TabsTrigger>
            <TabsTrigger value="about">About</TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {products.map((product) => (
                <Card key={product.id} className="hover:shadow-lg transition">
                  <CardContent className="p-4">
                    <div className="mb-3 bg-gray-200 h-32 rounded-lg overflow-hidden">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm mb-2">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-1 mb-2">
                      {Array.from({ length: Math.round(product.rating) }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      ))}
                      <span className="text-xs text-gray-600">
                        ({product.reviews})
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-bold text-gray-900">
                        ${product.price}
                      </p>
                      <Badge variant="secondary" className="text-xs">
                        {product.sales} sold
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Testimonials Tab */}
          <TabsContent value="testimonials" className="mt-6 space-y-4">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.id}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-3">
                    <img
                      src={testimonial.authorImage}
                      alt={testimonial.authorName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">
                        {testimonial.authorName}
                      </p>
                      <p className="text-xs text-gray-600">
                        {Math.floor((Date.now() - testimonial.date.getTime()) / (24 * 60 * 60 * 1000))} days ago
                      </p>
                    </div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: testimonial.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-700 mb-2">{testimonial.content}</p>
                  <Badge variant="secondary" className="text-xs">
                    {testimonial.productName}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* About Tab */}
          <TabsContent value="about" className="mt-6">
            <Card>
              <CardContent className="p-6 space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">About</h3>
                  <p className="text-gray-700">{creator.bio}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Member Since
                  </h3>
                  <p className="text-gray-700">
                    {creator.joinedDate.toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                    })}
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Contact
                  </h3>
                  <p className="text-gray-700">{creator.email}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default CreatorPortfolio;
