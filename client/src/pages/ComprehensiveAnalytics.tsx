import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, DollarSign, ShoppingCart, Eye, Target } from 'lucide-react';

/**
 * Comprehensive Analytics Dashboard
 * Displays conversion funnels, customer lifetime value, revenue forecasting, and detailed metrics
 */
export default function ComprehensiveAnalytics() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  // Mock data for conversion funnel
  const funnelData = [
    { stage: 'Visitors', count: 10000, percentage: 100 },
    { stage: 'Product Views', count: 6500, percentage: 65 },
    { stage: 'Add to Cart', count: 2100, percentage: 21 },
    { stage: 'Checkout', count: 1400, percentage: 14 },
    { stage: 'Completed', count: 980, percentage: 9.8 },
  ];

  // Mock data for revenue trends
  const revenueData = [
    { date: 'Nov 1', revenue: 2400, orders: 24 },
    { date: 'Nov 8', revenue: 3210, orders: 32 },
    { date: 'Nov 15', revenue: 2290, orders: 23 },
    { date: 'Nov 22', revenue: 2000, orders: 20 },
    { date: 'Nov 29', revenue: 2181, orders: 22 },
    { date: 'Dec 6', revenue: 2500, orders: 25 },
    { date: 'Dec 13', revenue: 2100, orders: 21 },
  ];

  // Mock data for customer segments
  const segmentData = [
    { name: 'New Customers', value: 35, fill: '#8b5cf6' },
    { name: 'Returning', value: 45, fill: '#06b6d4' },
    { name: 'VIP', value: 20, fill: '#ec4899' },
  ];

  // Mock data for product performance
  const productData = [
    { name: 'Product A', sales: 4000, revenue: 2400 },
    { name: 'Product B', sales: 3000, revenue: 1398 },
    { name: 'Product C', sales: 2000, revenue: 9800 },
    { name: 'Product D', sales: 2780, revenue: 3908 },
  ];

  // Key metrics
  const metrics = [
    {
      title: 'Total Revenue',
      value: '$16,281',
      change: '+12.5%',
      icon: DollarSign,
      color: 'text-green-500',
    },
    {
      title: 'Total Orders',
      value: '167',
      change: '+8.2%',
      icon: ShoppingCart,
      color: 'text-blue-500',
    },
    {
      title: 'Conversion Rate',
      value: '9.8%',
      change: '+2.1%',
      icon: Target,
      color: 'text-purple-500',
    },
    {
      title: 'Avg Order Value',
      value: '$97.49',
      change: '+4.3%',
      icon: TrendingUp,
      color: 'text-orange-500',
    },
    {
      title: 'Total Visitors',
      value: '10,234',
      change: '+15.3%',
      icon: Eye,
      color: 'text-cyan-500',
    },
    {
      title: 'Customer Lifetime Value',
      value: '$487.50',
      change: '+6.8%',
      icon: Users,
      color: 'text-pink-500',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Analytics Dashboard</h1>
          <p className="text-slate-400">Comprehensive insights into your business performance</p>
        </div>

        {/* Time Range Selector */}
        <div className="flex gap-2 mb-8">
          {(['7d', '30d', '90d', '1y'] as const).map(range => (
            <Button
              key={range}
              variant={timeRange === range ? 'default' : 'outline'}
              onClick={() => setTimeRange(range)}
              className="capitalize"
            >
              {range === '7d' ? 'Last 7 Days' : range === '30d' ? 'Last 30 Days' : range === '90d' ? 'Last 90 Days' : 'Last Year'}
            </Button>
          ))}
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {metrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <Card key={index} className="bg-slate-800/50 border-slate-700 backdrop-blur">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-slate-400 text-sm font-medium">{metric.title}</p>
                      <p className="text-3xl font-bold text-white mt-2">{metric.value}</p>
                      <p className={`text-sm font-semibold mt-2 ${metric.color}`}>{metric.change}</p>
                    </div>
                    <Icon className={`w-12 h-12 ${metric.color} opacity-20`} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Charts Section */}
        <Tabs defaultValue="revenue" className="space-y-6">
          <TabsList className="bg-slate-800 border-slate-700">
            <TabsTrigger value="revenue">Revenue Trends</TabsTrigger>
            <TabsTrigger value="funnel">Conversion Funnel</TabsTrigger>
            <TabsTrigger value="products">Product Performance</TabsTrigger>
            <TabsTrigger value="segments">Customer Segments</TabsTrigger>
          </TabsList>

          {/* Revenue Trends */}
          <TabsContent value="revenue">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Revenue & Orders Trend</CardTitle>
                <CardDescription>Weekly revenue and order count over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                    <XAxis dataKey="date" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: '1px solid #475569',
                        borderRadius: '8px',
                      }}
                      labelStyle={{ color: '#f1f5f9' }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      dot={{ fill: '#8b5cf6' }}
                      name="Revenue ($)"
                    />
                    <Line
                      type="monotone"
                      dataKey="orders"
                      stroke="#06b6d4"
                      strokeWidth={2}
                      dot={{ fill: '#06b6d4' }}
                      name="Orders"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Conversion Funnel */}
          <TabsContent value="funnel">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Conversion Funnel</CardTitle>
                <CardDescription>Customer journey from visitor to purchase</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {funnelData.map((stage, index) => (
                    <div key={index}>
                      <div className="flex justify-between mb-2">
                        <span className="text-slate-300 font-medium">{stage.stage}</span>
                        <span className="text-slate-400 text-sm">
                          {stage.count.toLocaleString()} ({stage.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-8 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-pink-500 h-full flex items-center justify-end pr-3 transition-all duration-500"
                          style={{ width: `${stage.percentage}%` }}
                        >
                          {stage.percentage > 15 && (
                            <span className="text-white text-sm font-semibold">{stage.percentage}%</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Product Performance */}
          <TabsContent value="products">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Product Performance</CardTitle>
                <CardDescription>Sales and revenue by product</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={productData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                    <XAxis dataKey="name" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: '1px solid #475569',
                        borderRadius: '8px',
                      }}
                      labelStyle={{ color: '#f1f5f9' }}
                    />
                    <Legend />
                    <Bar dataKey="sales" fill="#8b5cf6" name="Units Sold" />
                    <Bar dataKey="revenue" fill="#06b6d4" name="Revenue ($)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Customer Segments */}
          <TabsContent value="segments">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Customer Segments</CardTitle>
                <CardDescription>Distribution of customer types</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col lg:flex-row items-center justify-center gap-8">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={segmentData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {segmentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          border: '1px solid #475569',
                          borderRadius: '8px',
                        }}
                        labelStyle={{ color: '#f1f5f9' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-4">
                    {segmentData.map((segment, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: segment.fill }}
                        />
                        <span className="text-slate-300">
                          {segment.name}: {segment.value}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Revenue Forecast */}
        <Card className="bg-slate-800/50 border-slate-700 mt-8">
          <CardHeader>
            <CardTitle className="text-white">Revenue Forecast</CardTitle>
            <CardDescription>Projected revenue for the next 90 days based on current trends</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-700/50 rounded-lg p-6">
                <p className="text-slate-400 text-sm mb-2">Conservative Estimate</p>
                <p className="text-3xl font-bold text-blue-400">$47,200</p>
                <p className="text-slate-500 text-sm mt-2">Low confidence scenario</p>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-6 border border-purple-500/50">
                <p className="text-slate-400 text-sm mb-2">Expected Forecast</p>
                <p className="text-3xl font-bold text-purple-400">$62,450</p>
                <p className="text-slate-500 text-sm mt-2">Most likely scenario</p>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-6">
                <p className="text-slate-400 text-sm mb-2">Optimistic Estimate</p>
                <p className="text-3xl font-bold text-green-400">$78,900</p>
                <p className="text-slate-500 text-sm mt-2">High confidence scenario</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
