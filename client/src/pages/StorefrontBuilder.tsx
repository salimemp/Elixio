import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GripVertical, Trash2, Plus, Eye, Save } from 'lucide-react';

/**
 * Drag-and-Drop Storefront Builder
 * Allows creators to customize their storefront layout, colors, and featured products without coding
 */

interface StorefrontSection {
  id: string;
  type: 'hero' | 'featured' | 'categories' | 'testimonials' | 'newsletter' | 'faq';
  title: string;
  enabled: boolean;
  order: number;
  settings: Record<string, unknown>;
}

interface StorefrontTheme {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontFamily: string;
  layout: 'grid' | 'list' | 'carousel';
}

export default function StorefrontBuilder() {
  const [sections, setSections] = useState<StorefrontSection[]>([
    {
      id: '1',
      type: 'hero',
      title: 'Hero Banner',
      enabled: true,
      order: 1,
      settings: { backgroundImage: '', headline: 'Welcome to My Store', subtitle: 'Discover amazing digital products' },
    },
    {
      id: '2',
      type: 'featured',
      title: 'Featured Products',
      enabled: true,
      order: 2,
      settings: { productCount: 6, columns: 3 },
    },
    {
      id: '3',
      type: 'categories',
      title: 'Categories',
      enabled: true,
      order: 3,
      settings: { displayStyle: 'grid' },
    },
  ]);

  const [theme, setTheme] = useState<StorefrontTheme>({
    primaryColor: '#8b5cf6',
    secondaryColor: '#06b6d4',
    accentColor: '#ec4899',
    fontFamily: 'Inter',
    layout: 'grid',
  });

  const [previewMode, setPreviewMode] = useState(false);

  const addSection = (type: StorefrontSection['type']) => {
    const newSection: StorefrontSection = {
      id: `section_${Date.now()}`,
      type,
      title: type.charAt(0).toUpperCase() + type.slice(1),
      enabled: true,
      order: Math.max(...sections.map(s => s.order), 0) + 1,
      settings: {},
    };
    setSections([...sections, newSection]);
  };

  const removeSection = (id: string) => {
    setSections(sections.filter(s => s.id !== id));
  };

  const toggleSection = (id: string) => {
    setSections(
      sections.map(s =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      )
    );
  };

  const moveSection = (id: string, direction: 'up' | 'down') => {
    const index = sections.findIndex(s => s.id === id);
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === sections.length - 1)) {
      return;
    }

    const newSections = [...sections];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newSections[index], newSections[swapIndex]] = [newSections[swapIndex], newSections[index]];

    newSections.forEach((s, i) => {
      s.order = i + 1;
    });

    setSections(newSections);
  };

  const sectionIcons: Record<StorefrontSection['type'], string> = {
    hero: '🎨',
    featured: '⭐',
    categories: '📂',
    testimonials: '💬',
    newsletter: '📧',
    faq: '❓',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Storefront Builder</h1>
            <p className="text-slate-400">Customize your storefront without coding</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setPreviewMode(!previewMode)}
              className="flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              {previewMode ? 'Edit' : 'Preview'}
            </Button>
            <Button className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700">
              <Save className="w-4 h-4" />
              Save Changes
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel - Sections */}
          <div className="lg:col-span-2 space-y-6">
            {/* Theme Customization */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Theme Customization</CardTitle>
                <CardDescription>Customize colors and layout</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Primary Color</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={theme.primaryColor}
                        onChange={e => setTheme({ ...theme, primaryColor: e.target.value })}
                        className="w-12 h-12 rounded cursor-pointer"
                      />
                      <Input
                        value={theme.primaryColor}
                        onChange={e => setTheme({ ...theme, primaryColor: e.target.value })}
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Secondary Color</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={theme.secondaryColor}
                        onChange={e => setTheme({ ...theme, secondaryColor: e.target.value })}
                        className="w-12 h-12 rounded cursor-pointer"
                      />
                      <Input
                        value={theme.secondaryColor}
                        onChange={e => setTheme({ ...theme, secondaryColor: e.target.value })}
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Accent Color</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={theme.accentColor}
                        onChange={e => setTheme({ ...theme, accentColor: e.target.value })}
                        className="w-12 h-12 rounded cursor-pointer"
                      />
                      <Input
                        value={theme.accentColor}
                        onChange={e => setTheme({ ...theme, accentColor: e.target.value })}
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Layout</label>
                    <select
                      value={theme.layout}
                      onChange={e => setTheme({ ...theme, layout: e.target.value as 'grid' | 'list' | 'carousel' })}
                      className="w-full bg-slate-700 border border-slate-600 text-white rounded px-3 py-2"
                    >
                      <option value="grid">Grid</option>
                      <option value="list">List</option>
                      <option value="carousel">Carousel</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sections Management */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Page Sections</CardTitle>
                <CardDescription>Drag to reorder, toggle to show/hide</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {sections.map((section, index) => (
                  <div
                    key={section.id}
                    className="bg-slate-700/50 rounded-lg p-4 flex items-center gap-4 hover:bg-slate-700 transition"
                  >
                    <GripVertical className="w-5 h-5 text-slate-400 cursor-grab active:cursor-grabbing" />
                    <span className="text-2xl">{sectionIcons[section.type]}</span>
                    <div className="flex-1">
                      <h3 className="text-white font-semibold">{section.title}</h3>
                      <p className="text-slate-400 text-sm capitalize">{section.type}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={section.enabled}
                        onChange={() => toggleSection(section.id)}
                        className="w-4 h-4 rounded cursor-pointer"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => moveSection(section.id, 'up')}
                        disabled={index === 0}
                        className="text-slate-400 hover:text-white"
                      >
                        ↑
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => moveSection(section.id, 'down')}
                        disabled={index === sections.length - 1}
                        className="text-slate-400 hover:text-white"
                      >
                        ↓
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSection(section.id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Add Sections & Preview */}
          <div className="space-y-6">
            {/* Add Sections */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Add Sections</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {(['hero', 'featured', 'categories', 'testimonials', 'newsletter', 'faq'] as const).map(type => (
                  <Button
                    key={type}
                    variant="outline"
                    className="w-full justify-start text-left"
                    onClick={() => addSection(type)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    <span className="capitalize">{type}</span>
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Preview */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className="rounded-lg overflow-hidden border-2"
                  style={{ borderColor: theme.primaryColor }}
                >
                  <div
                    className="p-6 text-white"
                    style={{ backgroundColor: theme.primaryColor }}
                  >
                    <h2 className="text-2xl font-bold mb-2">Your Store</h2>
                    <p className="text-sm opacity-90">Layout: {theme.layout}</p>
                  </div>
                  <div className="p-6 bg-slate-700 space-y-3">
                    {sections
                      .filter(s => s.enabled)
                      .map(section => (
                        <div
                          key={section.id}
                          className="p-3 rounded bg-slate-600 text-slate-300 text-sm"
                        >
                          {sectionIcons[section.type]} {section.title}
                        </div>
                      ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
