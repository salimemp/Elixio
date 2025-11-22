import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageCircle, ThumbsUp, Eye, Search, Plus, Award, TrendingUp } from 'lucide-react';

type ThreadCategory = 'general' | 'tips' | 'troubleshooting' | 'showcase' | 'partnerships' | 'feedback';

interface Thread {
  id: string;
  title: string;
  content: string;
  author: string;
  category: ThreadCategory;
  tags: string[];
  views: number;
  replies: number;
  upvotes: number;
  pinned: boolean;
  createdAt: Date;
  lastReplyAt: Date;
}

interface Reply {
  id: string;
  author: string;
  content: string;
  upvotes: number;
  isAnswer: boolean;
  createdAt: Date;
}

const categoryColors: Record<ThreadCategory, string> = {
  general: 'bg-blue-100 text-blue-800',
  tips: 'bg-green-100 text-green-800',
  troubleshooting: 'bg-red-100 text-red-800',
  showcase: 'bg-purple-100 text-purple-800',
  partnerships: 'bg-orange-100 text-orange-800',
  feedback: 'bg-pink-100 text-pink-800',
};

const categoryLabels: Record<ThreadCategory, string> = {
  general: 'General Discussion',
  tips: 'Tips & Tricks',
  troubleshooting: 'Troubleshooting',
  showcase: 'Showcase',
  partnerships: 'Partnerships',
  feedback: 'Feedback',
};

export default function CommunityForum() {
  const [selectedCategory, setSelectedCategory] = useState<ThreadCategory>('general');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedThread, setSelectedThread] = useState<string | null>(null);
  const [showNewThread, setShowNewThread] = useState(false);

  // Mock data
  const mockThreads: Thread[] = [
    {
      id: '1',
      title: 'How to optimize your product listings for better conversions?',
      content: 'I\'ve been struggling with low conversion rates on my digital products. What strategies have worked for you?',
      author: 'Sarah Chen',
      category: 'tips',
      tags: ['optimization', 'conversion', 'marketing'],
      views: 324,
      replies: 12,
      upvotes: 45,
      pinned: true,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      lastReplyAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    },
    {
      id: '2',
      title: 'Best practices for managing digital asset downloads',
      content: 'Looking for recommendations on how to handle large file downloads securely.',
      author: 'Marcus Johnson',
      category: 'troubleshooting',
      tags: ['downloads', 'security', 'files'],
      views: 156,
      replies: 8,
      upvotes: 23,
      pinned: false,
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      lastReplyAt: new Date(Date.now() - 30 * 60 * 1000),
    },
    {
      id: '3',
      title: 'Showcase: My first digital product launch!',
      content: 'Excited to share that I just launched my first online course on Elixio. Check it out and let me know what you think!',
      author: 'Emma Rodriguez',
      category: 'showcase',
      tags: ['launch', 'course', 'success'],
      views: 412,
      replies: 24,
      upvotes: 67,
      pinned: false,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      lastReplyAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
  ];

  const mockReplies: Record<string, Reply[]> = {
    '1': [
      {
        id: 'r1',
        author: 'Alex Kim',
        content: 'Great question! I found that improving product descriptions with better keywords really helped. Also, A/B testing different thumbnail images made a huge difference.',
        upvotes: 34,
        isAnswer: true,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        id: 'r2',
        author: 'Jessica Lee',
        content: 'Don\'t forget about email marketing! Building an email list from day one helped me drive repeat customers.',
        upvotes: 12,
        isAnswer: false,
        createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      },
    ],
  };

  const filteredThreads = useMemo(() => {
    return mockThreads
      .filter(t => t.category === selectedCategory)
      .filter(t => 
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      )
      .sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return b.lastReplyAt.getTime() - a.lastReplyAt.getTime();
      });
  }, [selectedCategory, searchQuery]);

  const currentThread = selectedThread ? mockThreads.find(t => t.id === selectedThread) : null;
  const currentReplies = selectedThread ? mockReplies[selectedThread] || [] : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Creator Community</h1>
          <p className="text-slate-400">Connect with other creators, share experiences, and grow together</p>
        </div>

        {!selectedThread ? (
          <>
            {/* Search and New Thread */}
            <div className="flex gap-4 mb-8">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 text-slate-500" size={20} />
                <Input
                  placeholder="Search discussions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-slate-800 border-slate-700 text-white placeholder-slate-500"
                />
              </div>
              <Button 
                onClick={() => setShowNewThread(true)}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Plus size={20} className="mr-2" />
                New Discussion
              </Button>
            </div>

            {/* Category Tabs */}
            <Tabs value={selectedCategory} onValueChange={(v) => setSelectedCategory(v as ThreadCategory)} className="mb-8">
              <TabsList className="bg-slate-800 border-slate-700">
                {Object.entries(categoryLabels).map(([key, label]) => (
                  <TabsTrigger key={key} value={key} className="text-slate-300">
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            {/* Threads List */}
            <div className="space-y-4">
              {filteredThreads.length === 0 ? (
                <Card className="bg-slate-800 border-slate-700 p-8 text-center">
                  <p className="text-slate-400">No discussions found. Be the first to start one!</p>
                </Card>
              ) : (
                filteredThreads.map((thread) => (
                  <Card
                    key={thread.id}
                    onClick={() => setSelectedThread(thread.id)}
                    className="bg-slate-800 border-slate-700 hover:border-purple-500 cursor-pointer transition-colors p-6"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {thread.pinned && (
                            <Badge className="bg-yellow-600">Pinned</Badge>
                          )}
                          <Badge className={categoryColors[thread.category]}>
                            {categoryLabels[thread.category]}
                          </Badge>
                        </div>
                        <h3 className="text-lg font-semibold text-white hover:text-purple-400">
                          {thread.title}
                        </h3>
                      </div>
                    </div>

                    <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                      {thread.content}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex gap-4 text-sm text-slate-500">
                        <span className="flex items-center gap-1">
                          <MessageCircle size={16} />
                          {thread.replies} replies
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye size={16} />
                          {thread.views} views
                        </span>
                        <span className="flex items-center gap-1">
                          <ThumbsUp size={16} />
                          {thread.upvotes} upvotes
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        <p>by {thread.author}</p>
                        <p>{Math.floor((Date.now() - thread.lastReplyAt.getTime()) / (1000 * 60))} min ago</p>
                      </div>
                    </div>

                    {thread.tags.length > 0 && (
                      <div className="flex gap-2 mt-4 flex-wrap">
                        {thread.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="border-slate-600 text-slate-400">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </Card>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            {/* Thread Detail View */}
            <Button
              variant="ghost"
              onClick={() => setSelectedThread(null)}
              className="mb-6 text-slate-400 hover:text-white"
            >
              ← Back to discussions
            </Button>

            {currentThread && (
              <>
                {/* Original Post */}
                <Card className="bg-slate-800 border-slate-700 p-8 mb-8">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <Badge className={categoryColors[currentThread.category]}>
                        {categoryLabels[currentThread.category]}
                      </Badge>
                    </div>
                    <div className="text-right text-sm text-slate-500">
                      <p className="font-semibold text-white">{currentThread.author}</p>
                      <p>{currentThread.createdAt.toLocaleDateString()}</p>
                    </div>
                  </div>

                  <h2 className="text-2xl font-bold text-white mb-4">{currentThread.title}</h2>
                  <p className="text-slate-300 mb-6">{currentThread.content}</p>

                  <div className="flex items-center gap-6 text-sm text-slate-500 mb-6">
                    <span className="flex items-center gap-2">
                      <Eye size={16} />
                      {currentThread.views} views
                    </span>
                    <span className="flex items-center gap-2">
                      <ThumbsUp size={16} />
                      {currentThread.upvotes} upvotes
                    </span>
                  </div>

                  {currentThread.tags.length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                      {currentThread.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="border-slate-600 text-slate-400">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </Card>

                {/* Replies */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white mb-4">
                    Replies ({currentReplies.length})
                  </h3>

                  {currentReplies.map((reply) => (
                    <Card key={reply.id} className="bg-slate-800 border-slate-700 p-6">
                      {reply.isAnswer && (
                        <Badge className="bg-green-600 mb-3">Accepted Answer</Badge>
                      )}
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-semibold text-white flex items-center gap-2">
                            {reply.author}
                            <Award size={16} className="text-yellow-500" />
                          </p>
                          <p className="text-sm text-slate-500">{reply.createdAt.toLocaleDateString()}</p>
                        </div>
                        <Button variant="ghost" size="sm" className="text-slate-400">
                          <ThumbsUp size={16} className="mr-1" />
                          {reply.upvotes}
                        </Button>
                      </div>
                      <p className="text-slate-300">{reply.content}</p>
                    </Card>
                  ))}
                </div>

                {/* Reply Form */}
                <Card className="bg-slate-800 border-slate-700 p-6 mt-8">
                  <h4 className="text-lg font-semibold text-white mb-4">Share your thoughts</h4>
                  <textarea
                    placeholder="Write your reply..."
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg p-3 text-white placeholder-slate-500 mb-4 focus:outline-none focus:border-purple-500"
                    rows={4}
                  />
                  <Button className="bg-purple-600 hover:bg-purple-700">Post Reply</Button>
                </Card>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
