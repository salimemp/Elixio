import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Trash2, Edit2, Package, DollarSign, TrendingUp, Users } from 'lucide-react';
import { toast } from 'sonner';

interface BundleProduct {
  id: string;
  name: string;
  price: number;
}

interface ProductBundle {
  id: string;
  name: string;
  description: string;
  products: BundleProduct[];
  regularPrice: number;
  bundlePrice: number;
  discount: number;
  status: 'active' | 'inactive';
  createdDate: string;
  sales: number;
  revenue: number;
}

const availableProducts: BundleProduct[] = [
  { id: '1', name: 'UI Kit Pro', price: 49 },
  { id: '2', name: 'Icon Set', price: 29 },
  { id: '3', name: 'Typography Pack', price: 39 },
  { id: '4', name: 'Color Palette', price: 19 },
  { id: '5', name: 'Component Library', price: 59 },
  { id: '6', name: 'Design System', price: 79 },
];

const mockBundles: ProductBundle[] = [
  {
    id: '1',
    name: 'Complete Design Bundle',
    description: 'Everything you need for professional UI design',
    products: [
      { id: '1', name: 'UI Kit Pro', price: 49 },
      { id: '2', name: 'Icon Set', price: 29 },
      { id: '3', name: 'Typography Pack', price: 39 },
    ],
    regularPrice: 117,
    bundlePrice: 79,
    discount: 32,
    status: 'active',
    createdDate: '2024-11-01',
    sales: 145,
    revenue: 11455,
  },
  {
    id: '2',
    name: 'Starter Designer Pack',
    description: 'Perfect for beginners',
    products: [
      { id: '2', name: 'Icon Set', price: 29 },
      { id: '4', name: 'Color Palette', price: 19 },
    ],
    regularPrice: 48,
    bundlePrice: 35,
    discount: 27,
    status: 'active',
    createdDate: '2024-10-15',
    sales: 89,
    revenue: 3115,
  },
];

export default function ProductBundleManager() {
  const [bundles, setBundles] = useState<ProductBundle[]>(mockBundles);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    bundlePrice: 0,
  });

  const handleToggleProduct = (productId: string) => {
    setSelectedProducts(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleCreateBundle = () => {
    if (!formData.name.trim() || !formData.description.trim() || selectedProducts.length === 0) {
      toast.error('Please fill in all fields and select at least one product');
      return;
    }

    const selectedProductsData = availableProducts.filter(p => selectedProducts.includes(p.id));
    const regularPrice = selectedProductsData.reduce((sum, p) => sum + p.price, 0);
    const discount = Math.round(((regularPrice - formData.bundlePrice) / regularPrice) * 100);

    const newBundle: ProductBundle = {
      id: Date.now().toString(),
      name: formData.name,
      description: formData.description,
      products: selectedProductsData,
      regularPrice,
      bundlePrice: formData.bundlePrice,
      discount,
      status: 'active',
      createdDate: new Date().toISOString().split('T')[0],
      sales: 0,
      revenue: 0,
    };

    setBundles([...bundles, newBundle]);
    setFormData({ name: '', description: '', bundlePrice: 0 });
    setSelectedProducts([]);
    setShowCreateDialog(false);
    toast.success('Product bundle created successfully');
  };

  const handleDeleteBundle = (id: string) => {
    setBundles(bundles.filter(b => b.id !== id));
    toast.success('Bundle deleted');
  };

  const totalBundleSales = bundles.reduce((sum, b) => sum + b.sales, 0);
  const totalBundleRevenue = bundles.reduce((sum, b) => sum + b.revenue, 0);
  const activeBundles = bundles.filter(b => b.status === 'active').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-white">Product Bundle Manager</h1>
            <p className="text-purple-200">Create and manage product bundles at discounted prices</p>
          </div>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Bundle
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <Package className="w-4 h-4 text-purple-300" />
                Total Bundles
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{bundles.length}</div>
              <p className="text-xs text-purple-300 mt-1">{activeBundles} active</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-300" />
                Bundle Sales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{totalBundleSales}</div>
              <p className="text-xs text-purple-300 mt-1">All time</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-green-300" />
                Bundle Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">${totalBundleRevenue.toLocaleString()}</div>
              <p className="text-xs text-purple-300 mt-1">From bundles</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-pink-300" />
                Avg. Discount
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                {bundles.length > 0 ? Math.round(bundles.reduce((sum, b) => sum + b.discount, 0) / bundles.length) : 0}%
              </div>
              <p className="text-xs text-purple-300 mt-1">Per bundle</p>
            </CardContent>
          </Card>
        </div>

        {/* Bundles Table */}
        <Card className="bg-white/10 border-white/20">
          <CardHeader>
            <CardTitle className="text-white">Your Product Bundles</CardTitle>
            <CardDescription className="text-purple-300">Manage all your product bundles</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-purple-300 font-semibold">Bundle Name</th>
                    <th className="text-center py-3 px-4 text-purple-300 font-semibold">Products</th>
                    <th className="text-right py-3 px-4 text-purple-300 font-semibold">Regular Price</th>
                    <th className="text-right py-3 px-4 text-purple-300 font-semibold">Bundle Price</th>
                    <th className="text-center py-3 px-4 text-purple-300 font-semibold">Discount</th>
                    <th className="text-center py-3 px-4 text-purple-300 font-semibold">Sales</th>
                    <th className="text-right py-3 px-4 text-purple-300 font-semibold">Revenue</th>
                    <th className="text-center py-3 px-4 text-purple-300 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bundles.map((bundle) => (
                    <tr key={bundle.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4">
                        <div>
                          <p className="text-white font-medium">{bundle.name}</p>
                          <p className="text-xs text-purple-300">{bundle.description}</p>
                        </div>
                      </td>
                      <td className="text-center py-3 px-4 text-purple-300">{bundle.products.length}</td>
                      <td className="text-right py-3 px-4 text-purple-300">${bundle.regularPrice}</td>
                      <td className="text-right py-3 px-4 text-white font-semibold">${bundle.bundlePrice}</td>
                      <td className="text-center py-3 px-4">
                        <Badge className="bg-green-500/30 text-green-300 border-green-500/50 border">
                          {bundle.discount}% off
                        </Badge>
                      </td>
                      <td className="text-center py-3 px-4 text-white">{bundle.sales}</td>
                      <td className="text-right py-3 px-4 text-green-300 font-semibold">
                        ${bundle.revenue.toLocaleString()}
                      </td>
                      <td className="text-center py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-white/20 text-purple-200 hover:bg-white/10 h-8 w-8 p-0"
                          >
                            <Edit2 className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-500/20 text-red-300 hover:bg-red-500/10 h-8 w-8 p-0"
                            onClick={() => handleDeleteBundle(bundle.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create Bundle Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 border-white/20">
          <DialogHeader>
            <DialogTitle className="text-white">Create Product Bundle</DialogTitle>
            <DialogDescription className="text-purple-300">
              Combine multiple products into a discounted bundle
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            {/* Bundle Info */}
            <div className="space-y-2">
              <label className="text-white text-sm font-medium">Bundle Name</label>
              <Input
                placeholder="e.g., Complete Design Bundle"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-white/10 border-white/20 text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-white text-sm font-medium">Description</label>
              <Input
                placeholder="Describe what's in this bundle"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-white/10 border-white/20 text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-white text-sm font-medium">Bundle Price</label>
              <Input
                type="number"
                placeholder="0.00"
                value={formData.bundlePrice}
                onChange={(e) => setFormData({ ...formData, bundlePrice: parseFloat(e.target.value) })}
                className="bg-white/10 border-white/20 text-white"
              />
            </div>

            {/* Product Selection */}
            <div className="space-y-3">
              <label className="text-white text-sm font-medium">Select Products</label>
              <div className="space-y-2 bg-white/5 rounded-lg p-4 border border-white/10">
                {availableProducts.map((product) => (
                  <div key={product.id} className="flex items-center gap-3">
                    <Checkbox
                      checked={selectedProducts.includes(product.id)}
                      onCheckedChange={() => handleToggleProduct(product.id)}
                      className="border-white/20"
                    />
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium">{product.name}</p>
                    </div>
                    <p className="text-purple-300 text-sm">${product.price}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Price Summary */}
            {selectedProducts.length > 0 && (
              <div className="bg-purple-500/20 border border-purple-500/30 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-purple-300">Regular Price:</span>
                  <span className="text-white font-semibold">
                    ${availableProducts
                      .filter(p => selectedProducts.includes(p.id))
                      .reduce((sum, p) => sum + p.price, 0)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-purple-300">Bundle Price:</span>
                  <span className="text-white font-semibold">${formData.bundlePrice}</span>
                </div>
                <div className="border-t border-purple-500/30 pt-2 flex justify-between text-sm">
                  <span className="text-purple-300">Discount:</span>
                  <span className="text-green-300 font-semibold">
                    {Math.round(
                      ((availableProducts
                        .filter(p => selectedProducts.includes(p.id))
                        .reduce((sum, p) => sum + p.price, 0) - formData.bundlePrice) /
                        availableProducts
                          .filter(p => selectedProducts.includes(p.id))
                          .reduce((sum, p) => sum + p.price, 0)) *
                        100
                    )}%
                  </span>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateDialog(false)}
              className="border-white/20 text-purple-200 hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateBundle}
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
            >
              Create Bundle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
