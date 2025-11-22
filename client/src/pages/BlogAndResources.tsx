import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, BookOpen, FileText, Users, TrendingUp, Clock, Eye } from 'lucide-react';

/**
 * Blog and Resource Center
 * Content marketing platform for attracting and educating creators
 */

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  category: string;
  tags: string[];
  publishedAt: Date;
  updatedAt: Date;
  views: number;
  readTime: number;
  featured: boolean;
  imageUrl?: string;
}

interface Resource {
  id: string;
  title: string;
  description: string;
  category: 'guide' | 'tutorial' | 'template' | 'tool' | 'case_study';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  downloadUrl?: string;
  videoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  downloads: number;
}

export default function BlogAndResources() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Mock blog posts
  const blogPosts: BlogPost[] = [
    {
      id: '1',
      title: 'Getting Started as a Digital Creator',
      excerpt: 'Learn the fundamentals of selling digital products and building your audience.',
      content: 'Full blog content here...',
      author: 'Sarah Chen',
      category: 'Getting Started',
      tags: ['beginner', 'creators', 'guide'],
      publishedAt: new Date('2024-11-15'),
      updatedAt: new Date('2024-11-15'),
      views: 1250,
      readTime: 8,
      featured: true,
      imageUrl: 'https://via.placeholder.com/600x400',
    },
    {
      id: '2',
      title: 'Pricing Strategies for Maximum Profitability',
      excerpt: 'Discover proven pricing models and strategies used by top creators.',
      content: 'Full blog content here...',
      author: 'Michael Rodriguez',
      category: 'Monetization',
      tags: ['pricing', 'strategy', 'revenue'],
      publishedAt: new Date('2024-11-12'),
      updatedAt: new Date('2024-11-12'),
      views: 890,
      readTime: 12,
      featured: true,
      imageUrl: 'https://via.placeholder.com/600x400',
    },
    {
      id: '3',
      title: 'Building Your Creator Brand',
      excerpt: 'Create a memorable brand identity that resonates with your audience.',
      content: 'Full blog content here...',
      author: 'Emma Wilson',
      category: 'Marketing',
      tags: ['branding', 'marketing', 'audience'],
      publishedAt: new Date('2024-11-10'),
      updatedAt: new Date('2024-11-10'),
      views: 645,
      readTime: 10,
      featured: false,
      imageUrl: 'https://via.placeholder.com/600x400',
    },
  ];

  // Mock resources
  const resources: Resource[] = [
    {
      id: '1',
      title: 'Digital Product Launch Checklist',
      description: 'Complete checklist for launching your first digital product successfully.',
      category: 'template',
      difficulty: 'beginner',
      downloadUrl: '#',
      createdAt: new Date('2024-11-01'),
      updatedAt: new Date('2024-11-01'),
      downloads: 2340,
    },
    {
      id: '2',
      title: 'Email Marketing for Creators',
      description: 'Learn how to build and nurture your email list to maximize sales.',
      category: 'guide',
      difficulty: 'intermediate',
      videoUrl: '#',
      createdAt: new Date('2024-10-28'),
      updatedAt: new Date('2024-10-28'),
      downloads: 1890,
    },
    {
      id: '3',
      title: 'Product Photography Masterclass',
      description: 'Professional photography techniques for showcasing your digital products.',
      category: 'tutorial',
      difficulty: 'intermediate',
      videoUrl: '#',
      createdAt: new Date('2024-10-25'),
      updatedAt: new Date('2024-10-25'),
      downloads: 1560,
    },
    {
      id: '4',
      title: 'Elixio Case Study: From 0 to $50K MRR',
      description: 'Real-world case study of a creator who scaled to $50K monthly revenue.',
      category: 'case_study',
      difficulty: 'beginner',
      downloadUrl: '#',
      createdAt: new Date('2024-10-20'),
      updatedAt: new Date('2024-10-20'),
      downloads: 3120,
    },
  ];

  const categories = ['all', 'Getting Started', 'Monetization', 'Marketing', 'Technical'];
  const resourceCategories = ['all', 'guide', 'tutorial', 'template', 'tool', 'case_study'];

  const filteredPosts = blogPosts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">Blog & Resources</h1>
          <p className="text-slate-400 text-lg">Learn from industry experts and access tools to grow your creator business</p>
        </div>

        {/* Search and Filter */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Search articles and resources..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 bg-slate-800 border-slate-700 text-white placeholder-slate-400"
            />
          </div>
        </div>

        {/* Tabs for Blog and Resources */}
        <Tabs defaultValue="blog" className="space-y-6">
          <TabsList className="bg-slate-800 border-slate-700">
            <TabsTrigger value="blog" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Blog
            </TabsTrigger>
            <TabsTrigger value="resources" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Resources
            </TabsTrigger>
          </TabsList>

          {/* Blog Tab */}
          <TabsContent value="blog" className="space-y-6">
            {/* Featured Posts */}
            <div>
              <h2 className="text-2xl font-bold text-white mb-4">Featured Articles</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredPosts.filter(p => p.featured).map(post => (
                  <Card key={post.id} className="bg-slate-800/50 border-slate-700 overflow-hidden hover:border-purple-500 transition cursor-pointer">
                    {post.imageUrl && (
                      <div className="w-full h-48 bg-slate-700 overflow-hidden">
                        <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full">{post.category}</span>
                        <span className="text-slate-400 text-xs flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {post.readTime} min read
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">{post.title}</h3>
                      <p className="text-slate-400 mb-4">{post.excerpt}</p>
                      <div className="flex items-center justify-between text-sm text-slate-500">
                        <span>By {post.author}</span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {post.views.toLocaleString()}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 flex-wrap">
              {categories.map(cat => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(cat)}
                  className="capitalize"
                >
                  {cat === 'all' ? 'All Articles' : cat}
                </Button>
              ))}
            </div>

            {/* All Posts */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-white">Latest Articles</h2>
              {filteredPosts.map(post => (
                <Card key={post.id} className="bg-slate-800/50 border-slate-700 hover:border-purple-500 transition cursor-pointer">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full">{post.category}</span>
                          <span className="text-slate-400 text-xs">{post.publishedAt.toLocaleDateString()}</span>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">{post.title}</h3>
                        <p className="text-slate-400 mb-3">{post.excerpt}</p>
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <span>By {post.author}</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {post.readTime} min
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            {post.views.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <Button variant="ghost" className="text-purple-400 hover:text-purple-300">Read →</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map(resource => (
                <Card key={resource.id} className="bg-slate-800/50 border-slate-700 hover:border-purple-500 transition cursor-pointer">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full capitalize">
                        {resource.category.replace('_', ' ')}
                      </span>
                      <span className="px-2 py-1 bg-slate-700 text-slate-300 text-xs rounded-full capitalize">
                        {resource.difficulty}
                      </span>
                    </div>
                    <CardTitle className="text-white">{resource.title}</CardTitle>
                    <CardDescription className="text-slate-400">{resource.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4 text-sm text-slate-500">
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-4 h-4" />
                        {resource.downloads.toLocaleString()} downloads
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {resource.downloadUrl && (
                        <Button variant="default" className="flex-1 bg-purple-600 hover:bg-purple-700">
                          Download
                        </Button>
                      )}
                      {resource.videoUrl && (
                        <Button variant="outline" className="flex-1">
                          Watch Video
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Newsletter Signup */}
        <Card className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border-purple-500/50 mt-12">
          <CardContent className="pt-8">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="text-3xl font-bold text-white mb-4">Stay Updated</h2>
              <p className="text-slate-300 mb-6">Get weekly tips, strategies, and resources delivered to your inbox</p>
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  className="bg-slate-800 border-slate-700 text-white placeholder-slate-400"
                />
                <Button className="bg-purple-600 hover:bg-purple-700">Subscribe</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
