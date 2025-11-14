import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { 
  DollarSign, 
  ShoppingCart, 
  TrendingUp, 
  Package,
  Calendar,
  ArrowLeft
} from 'lucide-react';
import { useLocation } from 'wouter';

const COLORS = ['#8b5cf6', '#ec4899', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

export default function Analytics() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const [dateRange, setDateRange] = useState<{ start?: string; end?: string }>({});

  // Fetch analytics data
  const { data: analytics, isLoading } = trpc.analytics.getCreatorAnalytics.useQuery({
    startDate: dateRange.start,
    endDate: dateRange.end,
  });

  const { data: stats } = trpc.analytics.getCreatorStats.useQuery();

  // Set default date range to last 30 days
  const getLast30Days = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    return {
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0],
    };
  };

  const setLast30Days = () => setDateRange(getLast30Days());
  const setLast7Days = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 7);
    setDateRange({
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0],
    });
  };
  const setThisMonth = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    setDateRange({
      start: start.toISOString().split('T')[0],
      end: now.toISOString().split('T')[0],
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 p-6">
        <div className="container mx-auto">
          <div className="text-white text-center py-20">
            <div className="animate-spin w-12 h-12 border-4 border-white border-t-transparent rounded-full mx-auto"></div>
            <p className="mt-4">{t('common.loading')}</p>
          </div>
        </div>
      </div>
    );
  }

  // Format revenue data for charts
  const revenueChartData = analytics?.revenueByDate.map((item: any) => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    revenue: (item.revenue / 100).toFixed(2),
    sales: item.sales,
  })) || [];

  // Format top products data
  const topProductsData = analytics?.topProducts.map((item: any) => ({
    name: item.productName.length > 20 ? item.productName.substring(0, 20) + '...' : item.productName,
    revenue: (item.revenue / 100).toFixed(2),
    sales: item.sales,
  })) || [];

  // Format category data for pie chart
  const categoryData = analytics?.salesByCategory.map((item: any) => ({
    name: item.categoryName,
    value: item.sales,
    revenue: (item.revenue / 100).toFixed(2),
  })) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 p-6">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => setLocation('/creator-dashboard')}
              className="border-white/20 text-white hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t('common.back')}
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-white">{t('analytics.title')}</h1>
              <p className="text-purple-200">{t('analytics.subtitle')}</p>
            </div>
          </div>

          {/* Date Range Filters */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={setLast7Days}
              className="border-white/20 text-white hover:bg-white/10"
            >
              <Calendar className="w-4 h-4 mr-2" />
              {t('analytics.last7Days')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={setLast30Days}
              className="border-white/20 text-white hover:bg-white/10"
            >
              <Calendar className="w-4 h-4 mr-2" />
              {t('analytics.last30Days')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={setThisMonth}
              className="border-white/20 text-white hover:bg-white/10"
            >
              <Calendar className="w-4 h-4 mr-2" />
              {t('analytics.thisMonth')}
            </Button>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="glassmorphism border-white/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-purple-200">
                {t('analytics.totalRevenue')}
              </CardTitle>
              <DollarSign className="w-5 h-5 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                ${((analytics?.totalRevenue || 0) / 100).toFixed(2)}
              </div>
              <p className="text-xs text-purple-300 mt-1">
                {t('analytics.allTime')}: ${((stats?.totalRevenue || 0) / 100).toFixed(2)}
              </p>
            </CardContent>
          </Card>

          <Card className="glassmorphism border-white/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-purple-200">
                {t('analytics.totalSales')}
              </CardTitle>
              <ShoppingCart className="w-5 h-5 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                {analytics?.totalSales || 0}
              </div>
              <p className="text-xs text-purple-300 mt-1">
                {t('analytics.allTime')}: {stats?.totalSales || 0}
              </p>
            </CardContent>
          </Card>

          <Card className="glassmorphism border-white/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-purple-200">
                {t('analytics.avgOrderValue')}
              </CardTitle>
              <TrendingUp className="w-5 h-5 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                ${((analytics?.avgOrderValue || 0) / 100).toFixed(2)}
              </div>
              <p className="text-xs text-purple-300 mt-1">
                {t('analytics.perTransaction')}
              </p>
            </CardContent>
          </Card>

          <Card className="glassmorphism border-white/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-purple-200">
                {t('analytics.totalProducts')}
              </CardTitle>
              <Package className="w-5 h-5 text-pink-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                {stats?.totalProducts || 0}
              </div>
              <p className="text-xs text-purple-300 mt-1">
                {t('analytics.activeProducts')}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Trend Chart */}
          <Card className="glassmorphism border-white/20">
            <CardHeader>
              <CardTitle className="text-white">{t('analytics.revenueTrend')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="date" stroke="#fff" />
                  <YAxis stroke="#fff" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(0,0,0,0.8)', 
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#8b5cf6" 
                    strokeWidth={2}
                    name={t('analytics.revenue')}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Sales by Category Pie Chart */}
          <Card className="glassmorphism border-white/20">
            <CardHeader>
              <CardTitle className="text-white">{t('analytics.salesByCategory')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(0,0,0,0.8)', 
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '8px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Top Products Bar Chart */}
        <Card className="glassmorphism border-white/20">
          <CardHeader>
            <CardTitle className="text-white">{t('analytics.topProducts')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={topProductsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="#fff" angle={-45} textAnchor="end" height={100} />
                <YAxis stroke="#fff" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(0,0,0,0.8)', 
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Bar dataKey="revenue" fill="#8b5cf6" name={t('analytics.revenue')} />
                <Bar dataKey="sales" fill="#ec4899" name={t('analytics.sales')} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
