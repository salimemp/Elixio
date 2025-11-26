import { useState } from 'react';
import { Send, Search, MoreVertical, Phone, Video, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

/**
 * Messages Page Component
 * Handles buyer-creator communication and messaging
 */

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderImage: string;
  content: string;
  timestamp: Date;
  isOwn: boolean;
  status: 'sent' | 'delivered' | 'read';
}

interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantImage: string;
  participantRole: 'creator' | 'buyer';
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  isOnline: boolean;
}

export function Messages() {
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: '1',
      participantId: 'creator-1',
      participantName: 'Alex Designer',
      participantImage: 'https://via.placeholder.com/50',
      participantRole: 'creator',
      lastMessage: 'Thanks for your inquiry! I can customize this template for you.',
      lastMessageTime: new Date(Date.now() - 30 * 60 * 1000),
      unreadCount: 2,
      isOnline: true,
    },
    {
      id: '2',
      participantId: 'buyer-1',
      participantName: 'Sarah Johnson',
      participantImage: 'https://via.placeholder.com/50',
      participantRole: 'buyer',
      lastMessage: 'Does this template work with WordPress?',
      lastMessageTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
      unreadCount: 0,
      isOnline: false,
    },
  ]);

  const [selectedConversation, setSelectedConversation] = useState<string>('1');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      senderId: 'creator-1',
      senderName: 'Alex Designer',
      senderImage: 'https://via.placeholder.com/50',
      content: 'Hi! Thanks for purchasing my template. How can I help?',
      timestamp: new Date(Date.now() - 60 * 60 * 1000),
      isOwn: false,
      status: 'read',
    },
    {
      id: '2',
      senderId: 'user',
      senderName: 'You',
      senderImage: 'https://via.placeholder.com/50',
      content: 'Hi! I have a few questions about customization options.',
      timestamp: new Date(Date.now() - 50 * 60 * 1000),
      isOwn: true,
      status: 'read',
    },
    {
      id: '3',
      senderId: 'creator-1',
      senderName: 'Alex Designer',
      senderImage: 'https://via.placeholder.com/50',
      content: 'Thanks for your inquiry! I can customize this template for you.',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      isOwn: false,
      status: 'read',
    },
  ]);

  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const currentConversation = conversations.find((c) => c.id === selectedConversation);

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;

    const newMessage: Message = {
      id: String(messages.length + 1),
      senderId: 'user',
      senderName: 'You',
      senderImage: 'https://via.placeholder.com/50',
      content: messageInput,
      timestamp: new Date(),
      isOwn: true,
      status: 'sent',
    };

    setMessages((prev) => [...prev, newMessage]);
    setMessageInput('');

    // Simulate typing indicator
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const replyMessage: Message = {
        id: String(messages.length + 2),
        senderId: currentConversation?.participantId || '',
        senderName: currentConversation?.participantName || '',
        senderImage: currentConversation?.participantImage || '',
        content: 'Thanks for your message! I\'ll get back to you soon.',
        timestamp: new Date(),
        isOwn: false,
        status: 'delivered',
      };
      setMessages((prev) => [...prev, replyMessage]);
    }, 1500);

    toast.success('Message sent');
  };

  const handleStartCall = () => {
    toast.info('Starting video call...');
  };

  const handleStartAudioCall = () => {
    toast.info('Starting audio call...');
  };

  const filteredConversations = conversations.filter((conv) =>
    conv.participantName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-screen flex bg-gray-50">
      {/* Conversations Sidebar */}
      <div className="w-80 border-r bg-white flex flex-col">
        {/* Header */}
        <div className="p-4 border-b">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto space-y-2 p-2">
          {filteredConversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => setSelectedConversation(conv.id)}
              className={`w-full p-3 rounded-lg text-left transition ${
                selectedConversation === conv.id
                  ? 'bg-purple-100 border-2 border-purple-500'
                  : 'hover:bg-gray-50 border-2 border-transparent'
              }`}
            >
              <div className="flex gap-3">
                <div className="relative flex-shrink-0">
                  <img
                    src={conv.participantImage}
                    alt={conv.participantName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  {conv.isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-semibold text-gray-900 truncate">
                      {conv.participantName}
                    </p>
                    {conv.unreadCount > 0 && (
                      <Badge className="bg-red-500">{conv.unreadCount}</Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 truncate">
                    {conv.lastMessage}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {Math.floor((Date.now() - conv.lastMessageTime.getTime()) / 60000)} min ago
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      {currentConversation ? (
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="bg-white border-b p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={currentConversation.participantImage}
                  alt={currentConversation.participantName}
                  className="w-10 h-10 rounded-full object-cover"
                />
                {currentConversation.isOnline && (
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white" />
                )}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  {currentConversation.participantName}
                </h3>
                <p className="text-xs text-gray-500">
                  {currentConversation.isOnline ? 'Online' : 'Offline'}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="ghost" size="icon" onClick={handleStartAudioCall}>
                <Phone className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleStartCall}>
                <Video className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon">
                <Info className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon">
                <MoreVertical className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    msg.isOwn
                      ? 'bg-purple-600 text-white rounded-br-none'
                      : 'bg-white text-gray-900 border border-gray-200 rounded-bl-none'
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                  <p
                    className={`text-xs mt-1 ${
                      msg.isOwn ? 'text-purple-100' : 'text-gray-500'
                    }`}
                  >
                    {msg.timestamp.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 px-4 py-2 rounded-lg rounded-bl-none">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Message Input */}
          <div className="bg-white border-t p-4">
            <div className="flex gap-2">
              <Input
                placeholder="Type your message..."
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!messageInput.trim()}
                className="gap-2"
              >
                <Send className="w-4 h-4" />
                Send
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <p className="text-gray-600 mb-4">Select a conversation to start messaging</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Messages;
