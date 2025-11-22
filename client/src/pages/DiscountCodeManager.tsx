import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Copy, Plus, Trash2, Edit2, Eye, EyeOff, Zap, TrendingUp, Users, Calendar } from 'lucide-react';
import { toast } from 'sonner';

interface DiscountCode {
  id: string;
  code: string;
  discount: number;
  discountType: 'percentage' | 'fixed';
  maxUses: number;
  currentUses: number;
  expiryDate: string;
  status: 'active' | 'expired' | 'inactive';
  createdDate: string;
  products: string[];
  totalRevenue: number;
}

const mockCodes: DiscountCode[] = [
  {
    id: '1',
    code: 'SUMMER2024',
    discount: 20,
    discountType: 'percentage',
    maxUses: 100,
    currentUses: 67,
    expiryDate: '2024-12-31',
    status: 'active',
    createdDate: '2024-11-01',
    products: ['Template Pack 1', 'Icon Set Pro'],
    totalRevenue: 4250,
  },
  {
    id: '2',
    code: 'WELCOME15',
    discount: 15,
    discountType: 'percentage',
    maxUses: 50,
    currentUses: 45,
    expiryDate: '2024-12-15',
    status: 'active',
    createdDate: '2024-10-15',
    products: ['All Products'],
    totalRevenue: 2100,
  },
  {
    id: '3',
    code: 'FLASH10',
    discount: 10,
    discountType: 'fixed',
    maxUses: 200,
    currentUses: 189,
    expiryDate: '2024-11-25',
    status: 'expired',
    createdDate: '2024-11-10',
    products: ['Bundle Deal'],
    totalRevenue: 1890,
  },
];

export default function DiscountCodeManager() {
  const [codes, setCodes] = useState<DiscountCode[]>(mockCodes);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedCode, setSelectedCode] = useState<DiscountCode | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    discount: 10,
    discountType: 'percentage' as const,
    maxUses: 100,
    expiryDate: '',
    products: 'All Products',
  });

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(`Code "${code}" copied to clipboard`);
  };

  const handleCreateCode = () => {
    if (!formData.code.trim()) {
      toast.error('Please enter a discount code');
      return;
    }

    const newCode: DiscountCode = {
      id: Date.now().toString(),
      code: formData.code.toUpperCase(),
      discount: formData.discount,
      discountType: formData.discountType,
      maxUses: formData.maxUses,
      currentUses: 0,
      expiryDate: formData.expiryDate,
      status: 'active',
      createdDate: new Date().toISOString().split('T')[0],
      products: [formData.products],
      totalRevenue: 0,
    };

    setCodes([...codes, newCode]);
    setFormData({
      code: '',
      discount: 10,
      discountType: 'percentage',
      maxUses: 100,
      expiryDate: '',
      products: 'All Products',
    });
    setShowCreateDialog(false);
    toast.success('Discount code created successfully');
  };

  const handleDeleteCode = (id: string) => {
    setCodes(codes.filter(c => c.id !== id));
    toast.success('Discount code deleted');
  };

  const activeCodesCount = codes.filter(c => c.status === 'active').length;
  const totalRevenue = codes.reduce((sum, c) => sum + c.totalRevenue, 0);
  const totalUses = codes.reduce((sum, c) => sum + c.currentUses, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-white">Discount Code Manager</h1>
            <p className="text-purple-200">Create and manage promotional discount codes for your products</p>
          </div>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Code
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-300" />
                Active Codes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{activeCodesCount}</div>
              <p className="text-xs text-purple-300 mt-1">Ready to use</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-300" />
                Total Uses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{totalUses}</div>
              <p className="text-xs text-purple-300 mt-1">All time</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-300" />
                Revenue Generated
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">${totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-purple-300 mt-1">From discounts</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4 text-pink-300" />
                Total Codes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{codes.length}</div>
              <p className="text-xs text-purple-300 mt-1">Created</p>
            </CardContent>
          </Card>
        </div>

        {/* Codes Table */}
        <Card className="bg-white/10 border-white/20">
          <CardHeader>
            <CardTitle className="text-white">Your Discount Codes</CardTitle>
            <CardDescription className="text-purple-300">Manage all your active and inactive discount codes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-purple-300 font-semibold">Code</th>
                    <th className="text-center py-3 px-4 text-purple-300 font-semibold">Discount</th>
                    <th className="text-center py-3 px-4 text-purple-300 font-semibold">Uses</th>
                    <th className="text-center py-3 px-4 text-purple-300 font-semibold">Expires</th>
                    <th className="text-center py-3 px-4 text-purple-300 font-semibold">Revenue</th>
                    <th className="text-center py-3 px-4 text-purple-300 font-semibold">Status</th>
                    <th className="text-center py-3 px-4 text-purple-300 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {codes.map((code) => (
                    <tr key={code.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <code className="text-white font-mono font-semibold">{code.code}</code>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleCopyCode(code.code)}
                            className="h-6 w-6 p-0 text-purple-300 hover:text-purple-100"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                      <td className="text-center py-3 px-4 text-white font-semibold">
                        {code.discount}{code.discountType === 'percentage' ? '%' : '$'}
                      </td>
                      <td className="text-center py-3 px-4 text-purple-300">
                        {code.currentUses} / {code.maxUses}
                      </td>
                      <td className="text-center py-3 px-4 text-purple-300">{code.expiryDate}</td>
                      <td className="text-center py-3 px-4 text-green-300 font-semibold">
                        ${code.totalRevenue.toLocaleString()}
                      </td>
                      <td className="text-center py-3 px-4">
                        <Badge className={`${
                          code.status === 'active'
                            ? 'bg-green-500/30 text-green-300 border-green-500/50'
                            : code.status === 'expired'
                            ? 'bg-red-500/30 text-red-300 border-red-500/50'
                            : 'bg-gray-500/30 text-gray-300 border-gray-500/50'
                        } border`}>
                          {code.status.charAt(0).toUpperCase() + code.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="text-center py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-white/20 text-purple-200 hover:bg-white/10 h-8 w-8 p-0"
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-white/20 text-purple-200 hover:bg-white/10 h-8 w-8 p-0"
                            onClick={() => {
                              setSelectedCode(code);
                              setShowEditDialog(true);
                            }}
                          >
                            <Edit2 className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-500/20 text-red-300 hover:bg-red-500/10 h-8 w-8 p-0"
                            onClick={() => handleDeleteCode(code.id)}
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

      {/* Create Code Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 border-white/20">
          <DialogHeader>
            <DialogTitle className="text-white">Create Discount Code</DialogTitle>
            <DialogDescription className="text-purple-300">
              Generate a new promotional discount code for your products
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-white text-sm font-medium">Code</label>
              <Input
                placeholder="e.g., SUMMER2024"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="bg-white/10 border-white/20 text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-white text-sm font-medium">Discount Value</label>
                <Input
                  type="number"
                  value={formData.discount}
                  onChange={(e) => setFormData({ ...formData, discount: parseInt(e.target.value) })}
                  className="bg-white/10 border-white/20 text-white"
                />
              </div>

              <div className="space-y-2">
                <label className="text-white text-sm font-medium">Type</label>
                <select
                  value={formData.discountType}
                  onChange={(e) => setFormData({ ...formData, discountType: (e.target.value as any) })}
                  className="w-full bg-white/10 border border-white/20 text-white rounded-md px-3 py-2"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed ($)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-white text-sm font-medium">Max Uses</label>
              <Input
                type="number"
                value={formData.maxUses}
                onChange={(e) => setFormData({ ...formData, maxUses: parseInt(e.target.value) })}
                className="bg-white/10 border-white/20 text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-white text-sm font-medium">Expiry Date</label>
              <Input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className="bg-white/10 border-white/20 text-white"
              />
            </div>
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
              onClick={handleCreateCode}
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
            >
              Create Code
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
