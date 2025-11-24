import { useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, DollarSign, Users, ShoppingCart, Eye, AlertCircle } from 'lucide-react';

/**
 * Analytics Dashboard Component
 * Displays comprehensive product, creator, and buyer analytics
 */

interface DashboardMetrics {
  totalRevenue: number;
  totalSales: number;
  avgOrderValue: number;
  conversionRate: number;
  totalViews: number;
  totalUsers: number;
}

interface ProductPerformance {
  productId: string;
  productName: string;
  views: number;
  purchases: number;
  revenue: number;
  conversionRate: number;
  rating: number;
}

interface CreatorEarnings {
  creatorId: string;
  creatorName: string;
  period: string;
  totalEarnings: number;
  totalSales: number;
  topProduct: string;
}

interface BuyerBehavior {
  buyerId: string;
  buyerName: string;
  totalPurchases: number;
  totalSpent: number;
  avgOrderValue: number;
  favoriteCategory: string;
}

export function AnalyticsDashboard() {
  const [period, setPeriod] = useState('30'); // days
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalRevenue: 125000,
    totalSales: 1250,
    avgOrderValue: 100,
    conversionRate: 3.5,
    totalViews: 35000,
    totalUsers: 5000,
  });

  // Mock data for charts
  const revenueData = [
    { date: 'Jan 1', revenue: 4000, sales: 40 },
    { date: 'Jan 2', revenue: 3000, sales: 30 },
    { date: 'Jan 3', revenue: 2000, sales: 20 },
    { date: 'Jan 4', revenue: 2780, sales: 28 },
    { date: 'Jan 5', revenue: 1890, sales: 19 },
    { date: 'Jan 6', revenue: 2390, sales: 24 },
    { date: 'Jan 7', revenue: 3490, sales: 35 },
  ];

  const productPerformance: ProductPerformance[] = [
    {
      productId: '1',
      productName: 'Premium Template',
      views: 5000,
      purchases: 250,
      revenue: 25000,
      conversionRate: 5,
      rating: 4.8,
    },
    {
      productId: '2',
      productName: 'Design Pack',
      views: 4500,
      purchases: 180,
      revenue: 18000,
      conversionRate: 4,
      rating: 4.6,
    },
    {
      productId: '3',
      productName: 'Icon Set',
      views: 3200,
      purchases: 160,
      revenue: 16000,
      conversionRate: 5,
      rating: 4.7,
    },
  ];

  const creatorEarnings: CreatorEarnings[] = [
    {
      creatorId: '1',
      creatorName: 'Alex Designer',
      period: 'Monthly',
      totalEarnings: 15000,
      totalSales: 300,
      topProduct: 'Premium Template',
    },
    {
      creatorId: '2',
      creatorName: 'Sarah Creative',
      period: 'Monthly',
      totalEarnings: 12000,
      totalSales: 240,
      topProduct: 'Design Pack',
    },
    {
      creatorId: '3',
      creatorName: 'Mike Illustrator',
      period: 'Monthly',
      totalEarnings: 9000,
      totalSales: 180,
      topProduct: 'Icon Set',
    },
  ];

  const buyerBehavior: BuyerBehavior[] = [
    {
      buyerId: '1',
      buyerName: 'John Developer',
      totalPurchases: 15,
      totalSpent: 1500,
      avgOrderValue: 100,
      favoriteCategory: 'Templates',
    },
    {
      buyerId: '2',
      buyerName: 'Emma Designer',
      totalPurchases: 12,
      totalSpent: 1200,
      avgOrderValue: 100,
      favoriteCategory: 'Design Assets',
    },
    {
      buyerId: '3',
      buyerName: 'David Marketer',
      totalPurchases: 8,
      totalSpent: 800,
      avgOrderValue: 100,
      favoriteCategory: 'Marketing Tools',
    },
  ];

  const conversionFunnelData = [
    { stage: 'Views', value: 35000 },
    { stage: 'Clicks', value: 8750 },
    { stage: 'Add to Cart', value: 2625 },
    { stage: 'Purchases', value: 1250 },
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-2">Track your marketplace performance and insights</p>
        </div>

        {/* Period Selector */}
        <div className="mb-6 flex gap-2">
          {['7', '30', '90'].map((days) => (
            <Button
              key={days}
              variant={period === days ? 'default' : 'outline'}
              onClick={() => setPeriod(days)}
            >
              Last {days} days
            </Button>
          ))}
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${(metrics.totalRevenue / 1000).toFixed(1)}K</div>
              <p className="text-xs text-gray-500 mt-1">+12% from last period</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
              <ShoppingCart className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.totalSales.toLocaleString()}</div>
              <p className="text-xs text-gray-500 mt-1">+8% from last period</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
              <TrendingUp className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${metrics.avgOrderValue}</div>
              <p className="text-xs text-gray-500 mt-1">Stable</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
              <AlertCircle className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.conversionRate}%</div>
              <p className="text-xs text-gray-500 mt-1">+0.5% from last period</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-cyan-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(metrics.totalViews / 1000).toFixed(1)}K</div>
              <p className="text-xs text-gray-500 mt-1">+15% from last period</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <Users className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.totalUsers.toLocaleString()}</div>
              <p className="text-xs text-gray-500 mt-1">+10% from last period</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <Tabs defaultValue="revenue" className="space-y-6">
          <TabsList>
            <TabsTrigger value="revenue">Revenue Trend</TabsTrigger>
            <TabsTrigger value="conversion">Conversion Funnel</TabsTrigger>
            <TabsTrigger value="products">Product Performance</TabsTrigger>
          </TabsList>

          <TabsContent value="revenue">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trend</CardTitle>
                <CardDescription>Daily revenue and sales over the selected period</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" stroke="#3b82f6" />
                    <Line type="monotone" dataKey="sales" stroke="#10b981" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="conversion">
            <Card>
              <CardHeader>
                <CardTitle>Conversion Funnel</CardTitle>
                <CardDescription>User journey from views to purchases</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={conversionFunnelData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ stage, value }) => `${stage}: ${value.toLocaleString()}`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {COLORS.map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="products">
            <Card>
              <CardHeader>
                <CardTitle>Product Performance</CardTitle>
                <CardDescription>Top performing products by revenue</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={productPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="productName" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="revenue" fill="#3b82f6" />
                    <Bar dataKey="purchases" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle>Top Products</CardTitle>
              <CardDescription>Best performing products this period</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {productPerformance.map((product) => (
                  <div key={product.productId} className="flex items-center justify-between pb-4 border-b last:border-0">
                    <div>
                      <p className="font-medium text-sm">{product.productName}</p>
                      <p className="text-xs text-gray-500">{product.purchases} purchases</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${product.revenue.toLocaleString()}</p>
                      <p className="text-xs text-green-600">{product.conversionRate}% conversion</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top Creators */}
          <Card>
            <CardHeader>
              <CardTitle>Top Creators</CardTitle>
              <CardDescription>Highest earning creators this period</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {creatorEarnings.map((creator) => (
                  <div key={creator.creatorId} className="flex items-center justify-between pb-4 border-b last:border-0">
                    <div>
                      <p className="font-medium text-sm">{creator.creatorName}</p>
                      <p className="text-xs text-gray-500">{creator.totalSales} sales</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${creator.totalEarnings.toLocaleString()}</p>
                      <p className="text-xs text-green-600">{creator.topProduct}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Buyer Behavior */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Top Buyers</CardTitle>
            <CardDescription>Most active and valuable buyers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium">Buyer</th>
                    <th className="px-4 py-2 text-left font-medium">Purchases</th>
                    <th className="px-4 py-2 text-left font-medium">Total Spent</th>
                    <th className="px-4 py-2 text-left font-medium">Avg Order</th>
                    <th className="px-4 py-2 text-left font-medium">Favorite</th>
                  </tr>
                </thead>
                <tbody>
                  {buyerBehavior.map((buyer) => (
                    <tr key={buyer.buyerId} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3">{buyer.buyerName}</td>
                      <td className="px-4 py-3">{buyer.totalPurchases}</td>
                      <td className="px-4 py-3">${buyer.totalSpent.toLocaleString()}</td>
                      <td className="px-4 py-3">${buyer.avgOrderValue}</td>
                      <td className="px-4 py-3">{buyer.favoriteCategory}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default AnalyticsDashboard;
