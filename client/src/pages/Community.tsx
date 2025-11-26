import { useState } from 'react';
import { MessageSquare, Heart, Eye, Search, Plus, Flag, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

/**
 * Community Forum & Q&A Page
 * Fosters creator-buyer engagement with forums and discussions
 */

interface ForumThread {
  id: string;
  title: string;
  author: string;
  authorImage: string;
  category: string;
  content: string;
  replies: number;
  views: number;
  likes: number;
  createdAt: Date;
  isAnswered?: boolean;
  isPinned?: boolean;
}

interface DiscussionBoard {
  id: string;
  name: string;
  description: string;
  threadCount: number;
  replyCount: number;
  lastActivity: Date;
  icon: React.ReactNode;
}

export function Community() {
  const [activeTab, setActiveTab] = useState('forums');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const boards: DiscussionBoard[] = [
    {
      id: 'general',
      name: 'General Discussion',
      description: 'General topics about the marketplace and community',
      threadCount: 342,
      replyCount: 1205,
      lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000),
      icon: <MessageSquare className="w-5 h-5" />,
    },
    {
      id: 'products',
      name: 'Product Feedback',
      description: 'Share feedback about products and features',
      threadCount: 189,
      replyCount: 654,
      lastActivity: new Date(Date.now() - 5 * 60 * 60 * 1000),
      icon: <Heart className="w-5 h-5" />,
    },
    {
      id: 'creators',
      name: 'Creator Tips',
      description: 'Tips and best practices for creators',
      threadCount: 256,
      replyCount: 892,
      lastActivity: new Date(Date.now() - 1 * 60 * 60 * 1000),
      icon: <Eye className="w-5 h-5" />,
    },
  ];

  const threads: ForumThread[] = [
    {
      id: '1',
      title: 'How to optimize product listings for better visibility?',
      author: 'Sarah Designer',
      authorImage: 'https://via.placeholder.com/40',
      category: 'Creator Tips',
      content: 'I\'ve been struggling with product visibility. What are the best practices?',
      replies: 12,
      views: 342,
      likes: 24,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      isAnswered: true,
    },
    {
      id: '2',
      title: 'New feature request: Bulk upload for products',
      author: 'John Creator',
      authorImage: 'https://via.placeholder.com/40',
      category: 'Product Feedback',
      content: 'It would be great to have bulk upload capability for creators with many products.',
      replies: 8,
      views: 156,
      likes: 18,
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
      isPinned: true,
    },
    {
      id: '3',
      title: 'Best practices for customer support',
      author: 'Emma Support',
      authorImage: 'https://via.placeholder.com/40',
      category: 'Creator Tips',
      content: 'What are your best practices for responding to customer inquiries quickly?',
      replies: 15,
      views: 289,
      likes: 31,
      createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
    },
  ];

  const qaItems = [
    {
      id: '1',
      question: 'How do I get paid for my products?',
      answer: 'Payments are processed monthly to your connected bank account.',
      votes: 45,
      views: 1203,
      answered: true,
    },
    {
      id: '2',
      question: 'What file formats are supported for uploads?',
      answer: 'We support ZIP, PDF, PSD, AI, and other common design formats.',
      votes: 32,
      views: 856,
      answered: true,
    },
    {
      id: '3',
      question: 'Can I edit my product after publishing?',
      answer: 'Yes, you can edit product details, pricing, and descriptions anytime.',
      votes: 28,
      views: 642,
      answered: true,
    },
  ];

  const filteredThreads = threads.filter((thread) => {
    const matchesSearch = thread.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || thread.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Community</h1>
              <p className="text-gray-600 mt-2">
                Connect with creators and buyers, share ideas, and get help
              </p>
            </div>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Start Discussion
            </Button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search discussions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="forums">Forums</TabsTrigger>
            <TabsTrigger value="qa">Q&A</TabsTrigger>
            <TabsTrigger value="boards">Discussion Boards</TabsTrigger>
          </TabsList>

          {/* Forums Tab */}
          <TabsContent value="forums" className="space-y-4">
            {/* Category Filter */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {['all', 'General Discussion', 'Product Feedback', 'Creator Tips'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap transition ${
                    selectedCategory === cat
                      ? 'bg-purple-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {cat === 'all' ? 'All Categories' : cat}
                </button>
              ))}
            </div>

            {/* Threads */}
            <div className="space-y-3">
              {filteredThreads.map((thread) => (
                <Card key={thread.id} className="hover:shadow-md transition cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <img
                        src={thread.authorImage}
                        alt={thread.author}
                        className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-gray-900 truncate">
                                {thread.title}
                              </h3>
                              {thread.isPinned && (
                                <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                                  Pinned
                                </Badge>
                              )}
                              {thread.isAnswered && (
                                <Badge className="bg-green-100 text-green-800 text-xs">
                                  Answered
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600">
                              by {thread.author} •{' '}
                              {Math.floor(
                                (Date.now() - thread.createdAt.getTime()) /
                                  (60 * 60 * 1000)
                              )}{' '}
                              hours ago
                            </p>
                          </div>
                          <Button variant="ghost" size="icon">
                            <Flag className="w-4 h-4" />
                          </Button>
                        </div>

                        <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                          {thread.content}
                        </p>

                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <MessageSquare className="w-4 h-4" />
                            {thread.replies} replies
                          </div>
                          <div className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {thread.views} views
                          </div>
                          <div className="flex items-center gap-1">
                            <Heart className="w-4 h-4" />
                            {thread.likes} likes
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Q&A Tab */}
          <TabsContent value="qa" className="space-y-4">
            {qaItems.map((item) => (
              <Card key={item.id} className="hover:shadow-md transition">
                <CardContent className="p-6">
                  <div className="mb-3">
                    <h3 className="font-semibold text-gray-900 mb-2">
                      {item.question}
                    </h3>
                    {item.answered && (
                      <div className="bg-green-50 border border-green-200 rounded p-3 mb-3">
                        <p className="text-sm text-green-900">{item.answer}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex gap-4">
                      <button className="flex items-center gap-1 hover:text-purple-600">
                        <Heart className="w-4 h-4" />
                        {item.votes} votes
                      </button>
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {item.views} views
                      </div>
                    </div>
                    {item.answered && (
                      <Badge className="bg-green-100 text-green-800">Answered</Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Discussion Boards Tab */}
          <TabsContent value="boards" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {boards.map((board) => (
              <Card key={board.id} className="hover:shadow-md transition cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <div className="text-purple-600">{board.icon}</div>
                  </div>
                  <CardTitle className="text-lg">{board.name}</CardTitle>
                  <CardDescription>{board.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Threads</span>
                      <span className="font-semibold text-gray-900">
                        {board.threadCount}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Replies</span>
                      <span className="font-semibold text-gray-900">
                        {board.replyCount}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Last Activity</span>
                      <span className="font-semibold text-gray-900">
                        {Math.floor(
                          (Date.now() - board.lastActivity.getTime()) /
                            (60 * 60 * 1000)
                        )}{' '}
                        hours ago
                      </span>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">
                    View Board
                  </Button>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default Community;
